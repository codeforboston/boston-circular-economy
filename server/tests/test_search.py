import pytest
from fastapi.testclient import TestClient

import api.public.router as router
from contracts.domain import Address, Availability, Contact, Location
from data_store import LocalDataStore
from main import app


client = TestClient(app)


def make_location(id: str, postcode: str) -> Location:
    return Location(
        id=id,
        name=f"Place {id}",
        lat=42.35,
        lon=-71.05,
        address=Address(postcode=postcode),
        contact=Contact(),
        services=[],
        availability=Availability(),
    )


def write_locations(data_dir, locations):
    LocalDataStore(data_dir).write_output_locations(locations)


@pytest.fixture
def data_dir(tmp_path, monkeypatch):
    # Point the router at a temporary folder instead of the real data.
    monkeypatch.setattr(router, "DATA_DIR", tmp_path)
    return tmp_path


def result_ids(response):
    return [r["id"] for r in response.json()["results"]]


def test_zip_returns_only_matching_places(data_dir):
    write_locations(data_dir, [
        make_location("1", "02118"),
        make_location("2", "02119"),
        make_location("3", "02118"),
    ])

    response = client.get("/api/v1/search", params={"zip": "02118"})

    assert response.status_code == 200
    assert result_ids(response) == ["1", "3"]


def test_no_zip_returns_everything(data_dir):
    write_locations(data_dir, [
        make_location("1", "02118"),
        make_location("2", "02119"),
        make_location("3", "02118"),
    ])

    response = client.get("/api/v1/search")

    assert response.status_code == 200
    assert result_ids(response) == ["1", "2", "3"]


def test_zip_with_no_matches_returns_empty_list(data_dir):
    write_locations(data_dir, [make_location("1", "02118")])

    response = client.get("/api/v1/search", params={"zip": "02199"})

    assert response.status_code == 200
    assert response.json() == {"results": []}


@pytest.mark.parametrize("bad_zip", ["0211", "021180", "abcde", "02118-1234"])
def test_malformed_zip_returns_422(data_dir, bad_zip):
    write_locations(data_dir, [make_location("1", "02118")])

    response = client.get("/api/v1/search", params={"zip": bad_zip})

    assert response.status_code == 422


def test_missing_data_file_returns_503(data_dir):
    # Nothing written, so the store raises FileNotFoundError.
    response = client.get("/api/v1/search", params={"zip": "02118"})

    assert response.status_code == 503
