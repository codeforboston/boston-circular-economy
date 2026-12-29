import json

import pytest
from contracts.domain import Contact, DataSource, Location, NormalizedLocation
from data_store import LocalDataStore
from etl.field_merge import merge_group
from etl.jobs.merge_process_to_local import main


@pytest.mark.parametrize("source", list(DataSource))
def test_snapshot_and_output_round_trip(tmp_path, make_location, source):
    store = LocalDataStore(tmp_path)
    normalized = make_location(data_source=source, data_source_id="same-id")
    store.write_source_snapshot(source, [normalized])
    snapshot = store.read_source_snapshot(source)
    assert snapshot == [normalized]
    assert type(snapshot[0]) is NormalizedLocation

    location, _ = merge_group({source: snapshot[0]})
    store.write_output_locations([location])
    output = store.read_output_locations()
    assert output == [location]
    assert type(output[0]) is Location
    payload = json.loads((tmp_path / "output/locations.json").read_text())
    assert payload["locations"][0]["id"] == location.id
    assert "data_source" not in payload["locations"][0]
    assert "data_source_id" not in payload["locations"][0]


def test_merge_job_writes_final_locations(tmp_path, make_location, monkeypatch):
    store = LocalDataStore(tmp_path)
    for source in DataSource:
        store.write_source_snapshot(source, [make_location(
            data_source=source, data_source_id="same-id", name="Same Business",
            lat=42.35, lon=-71.05, contact=Contact(phone="617-555-0100"),
        )])
    monkeypatch.setenv("ETL_DATA_DIR", str(tmp_path))
    main(["--sources", *[source.value for source in DataSource]])
    output = store.read_output_locations()
    assert len(output) == 1
    assert type(output[0]) is Location
    provenance = store.read_location_provenance()
    assert len(provenance) == 1
    assert provenance[0].location_id == output[0].id
    assert provenance[0].source_to_id == {source: "same-id" for source in DataSource}


def test_merge_job_reads_only_openstreetmap_by_default(tmp_path, make_location, monkeypatch):
    store = LocalDataStore(tmp_path)
    for source in DataSource:
        store.write_source_snapshot(source, [make_location(data_source=source)])
    monkeypatch.setenv("ETL_DATA_DIR", str(tmp_path))
    main([])
    provenance = store.read_location_provenance()
    assert [set(p.source_to_id) for p in provenance] == [{DataSource.OPENSTREETMAP}]


def test_merge_job_runs_without_a_google_snapshot(tmp_path, make_location, monkeypatch):
    store = LocalDataStore(tmp_path)
    store.write_source_snapshot(
        DataSource.OPENSTREETMAP, [make_location(data_source=DataSource.OPENSTREETMAP)]
    )
    monkeypatch.setenv("ETL_DATA_DIR", str(tmp_path))
    main([])
    assert len(store.read_output_locations()) == 1


def test_output_ids_distinguish_sources(tmp_path, make_location):
    store = LocalDataStore(tmp_path)
    locations = [merge_group({source: make_location(
        data_source=source, data_source_id="same-id",
    )})[0] for source in DataSource]
    store.write_output_locations(locations)
    assert len({loc.id for loc in store.read_output_locations()}) == 2

def test_merge_job_attaches_saved_service_claim(tmp_path, make_location, monkeypatch):
    from contracts.domain import Activity, ItemCategory, Service, ServiceClaim

    store = LocalDataStore(tmp_path)
    tailor = make_location(
        name="Example Tailor",
        data_source=DataSource.OPENSTREETMAP,
        data_source_id="node/123",
        services=[],
    )
    store.write_source_snapshot(DataSource.OPENSTREETMAP, [tailor])
    # On main, the merge job still expects both files. This one has no records.
    store.write_source_snapshot(DataSource.GOOGLE_PLACES, [])
    service = Service(activity=Activity.REPAIR_PAID, item_category=ItemCategory.CLOTHING)
    store.write_service_claims([
        ServiceClaim(
            data_source=tailor.data_source,
            data_source_id=tailor.data_source_id,
            activity=service.activity,
            item_category=service.item_category,
        )
    ])
    monkeypatch.setenv("ETL_DATA_DIR", str(tmp_path))

    main()

    [listing] = store.read_output_locations()
    assert listing.name == "Example Tailor"
    assert listing.services == [service]