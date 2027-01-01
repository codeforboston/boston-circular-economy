import uuid

import pytest
from contracts.domain import (
    Activity,
    Address,
    Availability,
    Contact,
    DataSource,
    ItemCategory,
    Location,
    Service,
)
from etl.field_merge import merge_group


class TestMergeGroup:
    """Test field-level merging logic."""

    def test_single_source_group_becomes_location(self, make_location):
        loc = make_location(data_source_id="g1", data_source=DataSource.GOOGLE_PLACES)
        group = {DataSource.GOOGLE_PLACES: loc}

        result, provenance = merge_group(group)

        assert type(result) is Location
        assert str(uuid.UUID(result.id)) == result.id
        assert provenance.location_id == result.id
        assert provenance.source_to_id == {DataSource.GOOGLE_PLACES: "g1"}
        assert result.model_dump(exclude={"id"}) == loc.model_dump(
            exclude={"data_source", "data_source_id"}
        )

    def test_name_takes_first_non_empty(self, make_location):
        group = {
            DataSource.GOOGLE_PLACES: make_location(
                data_source=DataSource.GOOGLE_PLACES, name="Google Name"
            ),
            DataSource.OPENSTREETMAP: make_location(
                data_source=DataSource.OPENSTREETMAP, name="OSM Name"
            ),
        }

        result, _ = merge_group(group)

        # Google has priority
        assert result.name == "Google Name"

    def test_coordinates_taken_as_pair_from_google(self, make_location):
        group = {
            DataSource.GOOGLE_PLACES: make_location(
                data_source=DataSource.GOOGLE_PLACES, lat=42.3588, lon=-71.0707
            ),
            DataSource.OPENSTREETMAP: make_location(
                data_source=DataSource.OPENSTREETMAP, lat=42.3590, lon=-71.0709
            ),
        }

        result, _ = merge_group(group)

        # Should take Google's coordinates as a pair
        assert result.lat == 42.3588
        assert result.lon == -71.0707

    def test_address_taken_from_most_complete(self, make_location):
        incomplete = Address(street="100 Main St", city=None, state=None, postcode=None)
        complete = Address(
            street="100 Main St", city="Boston", state="MA", postcode="02118"
        )

        group = {
            DataSource.GOOGLE_PLACES: make_location(
                data_source=DataSource.GOOGLE_PLACES, address=incomplete
            ),
            DataSource.OPENSTREETMAP: make_location(
                data_source=DataSource.OPENSTREETMAP, address=complete
            ),
        }

        result, _ = merge_group(group)

        # Should take OSM's more complete address
        assert result.address == complete

    @pytest.mark.parametrize(
        ("google_phone", "osm_phone"),
        [
            (None, None),
            ("781-555-0182", None),
            (None, "781-555-0182"),
            ("(781) 555-0182", "781-555-0183;+1 781 555 0182"),
        ],
    )
    def test_fill_missing_unit_without_replacing_address(
        self, make_location, google_phone, osm_phone
    ):
        google = Address(
            street="339 Squire Rd", city="Revere", state="MA", postcode="02151"
        )
        osm = google.model_copy(update={"street": "339 Squire Road", "unit": "160"})
        group = {
            DataSource.OPENSTREETMAP: make_location(
                data_source=DataSource.OPENSTREETMAP,
                address=osm,
                contact=Contact(phone=osm_phone),
            ),
            DataSource.GOOGLE_PLACES: make_location(
                address=google, contact=Contact(phone=google_phone)
            ),
        }

        result, _ = merge_group(group)

        assert result.address == google.model_copy(update={"unit": "160"})
        assert google.unit is None

    @pytest.mark.parametrize(
        ("google_fields", "osm_fields", "osm_phone"),
        [
            ({"unit": "155"}, {}, None),
            ({"street": "339 Squire Rd Ste 155"}, {}, None),
            ({"street": "339 Squire Rd Floor 4"}, {}, None),
            ({"street": "339 Squire Rd Suite 210, 211"}, {}, None),
            ({}, {"street": "339 Squire Rd Rear"}, None),
            ({"street": "339 Squire Rd, Boston MA 02128"}, {}, None),
            ({}, {"street": "339 Squire Rd 02152"}, None),
            ({}, {"street": "338 Squire Rd"}, None),
            ({"street": None}, {"street": None}, None),
            ({"street": "N/A"}, {"street": "N/A"}, None),
            ({}, {"city": "Boston"}, None),
            ({}, {"state": "NH"}, None),
            ({}, {"postcode": "02150"}, None),
            ({}, {"postcode": None}, None),
            ({}, {}, "781-555-0183"),
            ({}, {}, "unlisted"),
        ],
    )
    def test_do_not_borrow_unit_when_unsafe(
        self, make_location, google_fields, osm_fields, osm_phone
    ):
        base = Address(
            street="339 Squire Rd", city="Revere", state="MA", postcode="02151"
        )
        google = base.model_copy(update=google_fields)
        osm = base.model_copy(update={"unit": "160", **osm_fields})
        group = {
            DataSource.GOOGLE_PLACES: make_location(
                address=google, contact=Contact(phone="781-555-0182")
            ),
            DataSource.OPENSTREETMAP: make_location(
                data_source=DataSource.OPENSTREETMAP,
                address=osm,
                contact=Contact(phone=osm_phone),
            ),
        }

        result, _ = merge_group(group)

        assert result.address == google

    def test_contact_merged_per_subfield(self, make_location):
        google_contact = Contact(
            phone="617-555-0100", email=None, website="https://example.com"
        )
        osm_contact = Contact(phone=None, email="info@example.com", website=None)

        group = {
            DataSource.GOOGLE_PLACES: make_location(
                data_source=DataSource.GOOGLE_PLACES, contact=google_contact
            ),
            DataSource.OPENSTREETMAP: make_location(
                data_source=DataSource.OPENSTREETMAP, contact=osm_contact
            ),
        }

        result, _ = merge_group(group)

        # Should have phone and website from Google, email from OSM
        assert result.contact.phone == "617-555-0100"
        assert result.contact.email == "info@example.com"
        assert result.contact.website == "https://example.com"

    def test_services_unioned_and_deduplicated(self, make_location):
        google_services = [
            Service(
                activity=Activity.REPAIR_PAID, item_category=ItemCategory.ELECTRONICS
            ),
            Service(
                activity=Activity.RESALE_BUY, item_category=ItemCategory.ELECTRONICS
            ),
        ]
        osm_services = [
            Service(
                activity=Activity.REPAIR_PAID, item_category=ItemCategory.ELECTRONICS
            ),  # duplicate
            Service(
                activity=Activity.DONATION_DROP, item_category=ItemCategory.CLOTHING
            ),
        ]

        group = {
            DataSource.GOOGLE_PLACES: make_location(
                data_source=DataSource.GOOGLE_PLACES, services=google_services
            ),
            DataSource.OPENSTREETMAP: make_location(
                data_source=DataSource.OPENSTREETMAP, services=osm_services
            ),
        }

        result, _ = merge_group(group)

        # Should have 3 unique services (duplicate removed)
        assert len(result.services) == 3

        # Verify each unique service is present
        service_keys = {(s.activity, s.item_category) for s in result.services}
        assert (Activity.REPAIR_PAID, ItemCategory.ELECTRONICS) in service_keys
        assert (Activity.RESALE_BUY, ItemCategory.ELECTRONICS) in service_keys
        assert (Activity.DONATION_DROP, ItemCategory.CLOTHING) in service_keys

    def test_availability_prefers_one_with_opening_hours(self, make_location):
        no_hours = Availability(opening_hours=None, is_persistent=True)
        with_hours = Availability(opening_hours="Mo-Fr 09:00-17:00", is_persistent=True)

        group = {
            DataSource.GOOGLE_PLACES: make_location(
                data_source=DataSource.GOOGLE_PLACES, availability=no_hours
            ),
            DataSource.OPENSTREETMAP: make_location(
                data_source=DataSource.OPENSTREETMAP, availability=with_hours
            ),
        }

        result, _ = merge_group(group)

        # Should take OSM's availability with hours
        assert result.availability.opening_hours == "Mo-Fr 09:00-17:00"

    def test_last_verified_takes_latest_date(self, make_location):
        group = {
            DataSource.GOOGLE_PLACES: make_location(
                data_source=DataSource.GOOGLE_PLACES, last_verified="2024-01-15"
            ),
            DataSource.OPENSTREETMAP: make_location(
                data_source=DataSource.OPENSTREETMAP, last_verified="2024-03-20"
            ),
        }

        result, _ = merge_group(group)

        # Should take the later date
        assert result.last_verified == "2024-03-20"

    def test_last_verified_handles_none(self, make_location):
        group = {
            DataSource.GOOGLE_PLACES: make_location(
                data_source=DataSource.GOOGLE_PLACES, last_verified=None
            ),
            DataSource.OPENSTREETMAP: make_location(
                data_source=DataSource.OPENSTREETMAP, last_verified="2024-03-20"
            ),
        }

        result, _ = merge_group(group)

        assert result.last_verified == "2024-03-20"

    def test_provenance_keeps_all_source_ids(self, make_location):
        group = {
            DataSource.GOOGLE_PLACES: make_location(
                data_source_id="google-123", data_source=DataSource.GOOGLE_PLACES
            ),
            DataSource.OPENSTREETMAP: make_location(
                data_source_id="osm-456", data_source=DataSource.OPENSTREETMAP
            ),
        }

        result, provenance = merge_group(group)

        assert provenance.location_id == result.id
        assert provenance.source_to_id == {
            DataSource.GOOGLE_PLACES: "google-123",
            DataSource.OPENSTREETMAP: "osm-456",
        }
        assert "data_source" not in result.model_dump()
        assert "data_source_id" not in result.model_dump()

    def test_osm_only_group_records_osm_provenance(self, make_location):
        group = {
            DataSource.OPENSTREETMAP: make_location(
                data_source_id="osm-456", data_source=DataSource.OPENSTREETMAP
            ),
        }

        result, provenance = merge_group(group)

        assert type(result) is Location
        assert provenance.location_id == result.id
        assert provenance.source_to_id == {DataSource.OPENSTREETMAP: "osm-456"}

    def test_merge_is_independent_of_group_insertion_order(self, make_location):
        google = make_location(data_source_id="g1")
        osm = make_location(data_source=DataSource.OPENSTREETMAP, data_source_id="o1")

        first, first_provenance = merge_group(
            {DataSource.OPENSTREETMAP: osm, DataSource.GOOGLE_PLACES: google}
        )
        second, second_provenance = merge_group(
            {DataSource.GOOGLE_PLACES: google, DataSource.OPENSTREETMAP: osm}
        )

        assert first.model_dump(exclude={"id"}) == second.model_dump(exclude={"id"})
        assert first_provenance.source_to_id == second_provenance.source_to_id
