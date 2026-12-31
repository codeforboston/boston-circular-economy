"""Field-level merging logic for combining locations from multiple sources."""

import uuid

from contracts.domain import (
    Address,
    Availability,
    Contact,
    DataSource,
    Location,
    LocationProvenance,
    NormalizedLocation,
    Service,
)

from etl.dtos import MatchGroup
from etl.matching import normalize_phones, normalize_street

# Source priority for most fields: prefer Google, fall back to OSM
SOURCE_PRIORITY = [DataSource.GOOGLE_PLACES, DataSource.OPENSTREETMAP]


def merge_group(group: MatchGroup) -> tuple[Location, LocationProvenance]:
    """
    Merge a MatchGroup into a single tuple[Location, LocationProvenance].

    Applies field-level merge policies:
    - Most fields: first non-empty value in SOURCE_PRIORITY order
    - lat/lon: taken as a pair from one source (Google preferred)
    - address: most complete address, filling a missing unit on agreement
    - services: union across sources, deduplicated
    - availability: prefer source with opening_hours (OSM preferred)
    - last_verified: latest date

    Args:
        group: MatchGroup containing 1-2 NormalizedLocations keyed by source.

    Returns:
        Location with the most complete data and an application-level ID.
        LocationProvenance links Location id to all of its sources' ids.
    """
    uid = str(uuid.uuid4())
    if len(group) == 1:
        loc = next(iter(group.values()))
        return Location(
            id=uid,
            **loc.model_dump(exclude={"data_source", "data_source_id"}),
        ), LocationProvenance(
            location_id=uid,
            source_to_id={loc.data_source: loc.data_source_id})

    # Get locations in priority order
    locs = [group[src] for src in SOURCE_PRIORITY if src in group]

    # name: first non-empty
    name = next((loc.name for loc in locs if loc.name), "")

    # lat/lon: taken as a pair from one source (Google preferred for accuracy)
    coords_source = locs[0]
    lat = coords_source.lat
    lon = coords_source.lon

    address = _merge_address(locs)

    # contact: merged per subfield
    contact = _merge_contact([loc.contact for loc in locs])

    # services: union across sources, deduplicated
    services = _merge_services([loc.services for loc in locs])

    # availability: prefer source with opening_hours (OSM often has better hours data)
    availability = _merge_availability([loc.availability for loc in locs])

    # last_verified: latest date
    last_verified = _merge_last_verified([loc.last_verified for loc in locs])

    return Location(
        id=uid,
        name=name,
        lat=lat,
        lon=lon,
        address=address,
        contact=contact,
        services=services,
        availability=availability,
        last_verified=last_verified,
    ), LocationProvenance(
        location_id=uid,
        source_to_id={
            data_source: info.data_source_id for data_source, info in group.items()
        },
    )


def _merge_address(locs: list[NormalizedLocation]) -> Address:
    """Choose the more complete of the two addresses. Source priority breaks ties."""

    def completeness(loc: NormalizedLocation) -> int:
        addr = loc.address
        return sum(
            1
            for field in [addr.street, addr.city, addr.state, addr.postcode]
            if field is not None
        )

    preferred, secondary = sorted(locs, key=completeness, reverse=True)
    addr, other = preferred.address, secondary.address
    if addr.unit or not other.unit:
        return addr

    # A phone or name match can group records from different buildings.
    # Require exact agreement here, even when the matching tier was fuzzy.
    if (addr.city, addr.state, addr.postcode) != (
        other.city,
        other.state,
        other.postcode,
    ):
        return addr
    street = normalize_street(addr.street, require_street_only=True)
    if not street or street != normalize_street(other.street, require_street_only=True):
        return addr

    phone, other_phone = preferred.contact.phone, secondary.contact.phone
    if (
        phone
        and other_phone
        and normalize_phones(phone).isdisjoint(normalize_phones(other_phone))
    ):
        return addr

    return addr.model_copy(update={"unit": other.unit})


def _merge_contact(contacts: list[Contact]) -> Contact:
    """Merge contacts by taking first non-empty value per subfield."""
    return Contact(
        phone=next((c.phone for c in contacts if c.phone), None),
        email=next((c.email for c in contacts if c.email), None),
        website=next((c.website for c in contacts if c.website), None),
        social=next((c.social for c in contacts if c.social), None),
    )


def _merge_services(service_lists: list[list[Service]]) -> list[Service]:
    """
    Merge services by taking the union across sources, deduplicated.

    Different sources may infer different services from their tags,
    so we want to collect all of them. Deduplicate on (activity, item_category).
    """
    seen = set()
    merged = []

    for services in service_lists:
        for service in services:
            key = (service.activity, service.item_category)
            if key not in seen:
                seen.add(key)
                merged.append(service)

    # Sort for stable output
    merged.sort(key=lambda s: (s.activity.value, s.item_category.value))

    return merged


def _merge_availability(availabilities: list[Availability]) -> Availability:
    """
    Merge availability by preferring the one with opening_hours.
    """
    # First try to find one with opening_hours
    with_hours = next((a for a in availabilities if a.opening_hours), None)
    if with_hours:
        return with_hours

    # Otherwise take the first
    return availabilities[0]


def _merge_last_verified(dates: list[str | None]) -> str | None:
    """
    Merge last_verified dates by taking the latest.

    Assumes ISO date strings that sort lexicographically.
    """
    valid_dates = [d for d in dates if d is not None]
    if not valid_dates:
        return None

    return max(valid_dates)
