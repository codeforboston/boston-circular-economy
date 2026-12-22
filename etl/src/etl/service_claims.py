from collections import defaultdict
from contracts.domain import Location, LocationProvenance, NormalizedLocation, Service, ServiceClaim


def build_service_claims(
    locations: list[NormalizedLocation],
    services: list[Service],
) -> list[ServiceClaim]:
    """
    Claim that every location returned by a query offers every service of that query.

    The query, not the location record, says what a place offers. A search for
    tailors, for example, returns places that repair clothing.
    """
    return [
        ServiceClaim(
            data_source=location.data_source,
            data_source_id=location.data_source_id,
            activity=service.activity,
            item_category=service.item_category,
        )
        for location in locations
        for service in services
    ]

def attach_service_claims(
    locations: list[Location],
    provenance: list[LocationProvenance],
    claims: list[ServiceClaim],
) -> None:
    """Add saved service claims to the final listings they belong to."""
    services_by_source = defaultdict(set)
    for claim in claims:
        source_key = (claim.data_source, claim.data_source_id)
        services_by_source[source_key].add((claim.activity, claim.item_category))

    locations_by_id = {location.id: location for location in locations}
    for link in provenance:
        location = locations_by_id[link.location_id]
        services = {(service.activity, service.item_category) for service in location.services}

        for source_key in link.source_to_id.items():
            services.update(services_by_source.get(source_key, ()))

        location.services = [
            Service(activity=activity, item_category=item_category)
            for activity, item_category in sorted(services)
        ]