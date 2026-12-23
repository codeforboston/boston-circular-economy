import httpx
import pytest
from contracts.domain import DataSource

from etl.sources.google_places.querier import GooglePlacesQuerier
from etl.sources.google_places import querier as querier_module


def test_fetch_returns_raw_place(monkeypatch):
    place = {
        "id": "fake-place-123",
        "displayName": {"text": "Example Repair Shop"},
    }
    monkeypatch.setenv("GOOGLE_API_KEY", "test-key")

    def fake_post(self, url, *, json, headers):
        assert url == "https://places.googleapis.com/v1/places:searchText"
        assert json["textQuery"] == "appliance repair"
        assert json["locationBias"]["circle"]["radius"] == 10000
        assert headers["X-Goog-Api-Key"] == "test-key"
        assert "places.id" in headers["X-Goog-FieldMask"].split(",")

        return httpx.Response(
            200,
            json={"places": [place]},
            request=httpx.Request("POST", url),
        )

    monkeypatch.setattr(httpx.Client, "post", fake_post)

    querier = GooglePlacesQuerier(
        text_query="appliance repair",
        latitude=42.3601,
        longitude=-71.0589,
        radius_m=10000,
    )
    results = querier.fetch()

    assert len(results) == 1
    assert results[0].data_source == DataSource.GOOGLE_PLACES
    assert results[0].data_source_id == "fake-place-123"
    assert results[0].payload == place

def test_fetch_follows_next_page_token(monkeypatch):
    """Check that the querier sends the next page token and returns both pages."""
    monkeypatch.setenv("GOOGLE_API_KEY", "test-key")

    pages = [
        {
            "places": [{"id": "test-place-1"}],
            "nextPageToken": "test-page-2",
        },
        {
            "places": [{"id": "test-place-2"}],
        },
    ]
    sent_bodies = []

    def fake_post(self, url, *, json, headers):
        sent_bodies.append(json.copy())
        return httpx.Response(
            200,
            json=pages[len(sent_bodies) - 1],
            request=httpx.Request("POST", url),
        )

    monkeypatch.setattr(httpx.Client, "post", fake_post)

    querier = GooglePlacesQuerier(
        text_query="appliance repair",
        latitude=42.3601,
        longitude=-71.0589,
        radius_m=10000,
    )

    results = querier.fetch()

    assert len(sent_bodies) == 2
    assert "pageToken" not in sent_bodies[0]
    assert sent_bodies[1] == {**sent_bodies[0], "pageToken": "test-page-2"}
    assert [result.data_source_id for result in results] == [
        "test-place-1",
        "test-place-2",
    ]

def test_fetch_removes_duplicate_place_ids(monkeypatch):
    monkeypatch.setenv("GOOGLE_API_KEY", "test-key")

    pages = [
        {
            "places": [{"id": "test-place-1"}],
            "nextPageToken": "test-page-2",
        },
        {
            "places": [{"id": "test-place-1"}, {"id": "test-place-2"}],
        },
    ]
    sent_bodies = []

    def fake_post(self, url, *, json, headers):
        sent_bodies.append(json.copy())
        return httpx.Response(
            200,
            json=pages[len(sent_bodies) - 1],
            request=httpx.Request("POST", url),
        )

    monkeypatch.setattr(httpx.Client, "post", fake_post)

    querier = GooglePlacesQuerier(
        text_query="appliance repair",
        latitude=42.3601,
        longitude=-71.0589,
        radius_m=10000,
    )

    results = querier.fetch()

    assert len(sent_bodies) == 2
    assert "pageToken" not in sent_bodies[0]
    assert sent_bodies[1] == {**sent_bodies[0], "pageToken": "test-page-2"}
    assert [result.data_source_id for result in results] == [
        "test-place-1",
        "test-place-2",
    ]    

@pytest.mark.parametrize("status_code", [429, 503])
def test_fetch_retries_temporary_error(monkeypatch, status_code):
    monkeypatch.setenv("GOOGLE_API_KEY", "test-key")
    sent_bodies = []
    delays = []

    # Replace the real wait with a record of how long we would wait.
    monkeypatch.setattr(querier_module, "sleep", delays.append, raising=False)

    def fake_post(self, url, *, json, headers):
        sent_bodies.append(json.copy())
        request = httpx.Request("POST", url)

        if len(sent_bodies) == 1:
            return httpx.Response(status_code, request=request)

        return httpx.Response(
            200,
            json={"places": [{"id": "test-place-1"}]},
            request=request,
        )

    monkeypatch.setattr(httpx.Client, "post", fake_post)

    querier = GooglePlacesQuerier(
        text_query="appliance repair",
        latitude=42.3601,
        longitude=-71.0589,
        radius_m=10000,
    )

    results = querier.fetch()

    assert len(sent_bodies) == 2
    assert sent_bodies[0] == sent_bodies[1]
    assert delays == [1]
    assert [result.data_source_id for result in results] == ["test-place-1"]

@pytest.mark.parametrize(
    ("status_code", "expected_attempts", "expected_delays"),
    [
        (400, 1, []),
        (503, 3, [1, 2]),
    ],
)
def test_fetch_raises_when_request_cannot_succeed(
    monkeypatch, status_code, expected_attempts, expected_delays
):
    monkeypatch.setenv("GOOGLE_API_KEY", "test-key")
    sent_bodies = []
    delays = []
    monkeypatch.setattr(querier_module, "sleep", delays.append)

    def fake_post(self, url, *, json, headers):
        sent_bodies.append(json.copy())
        return httpx.Response(
            status_code,
            request=httpx.Request("POST", url),
        )

    monkeypatch.setattr(httpx.Client, "post", fake_post)

    querier = GooglePlacesQuerier(
        text_query="appliance repair",
        latitude=42.3601,
        longitude=-71.0589,
        radius_m=10000,
    )

    with pytest.raises(httpx.HTTPStatusError) as error:
        querier.fetch()

    assert error.value.response.status_code == status_code
    assert len(sent_bodies) == expected_attempts
    assert delays == expected_delays

def test_fetch_requires_api_key(monkeypatch):
    monkeypatch.delenv("GOOGLE_API_KEY", raising=False)

    def unexpected_post(*args, **kwargs):
        pytest.fail("No HTTP request should be sent without an API key")

    monkeypatch.setattr(httpx.Client, "post", unexpected_post)

    querier = GooglePlacesQuerier(
        text_query="appliance repair",
        latitude=42.3601,
        longitude=-71.0589,
        radius_m=10000,
    )

    with pytest.raises(RuntimeError, match="GOOGLE_API_KEY is not set"):
        querier.fetch()    

@pytest.mark.parametrize("connection_error", [httpx.ConnectError, httpx.ConnectTimeout])
def test_fetch_retries_connection_failure(monkeypatch, connection_error):
    """Retry the same request when the first connection attempt fails."""
    monkeypatch.setenv("GOOGLE_API_KEY", "test-key")
    sent_bodies = []
    delays = []
    monkeypatch.setattr(querier_module, "sleep", delays.append)

    def fake_post(self, url, *, json, headers):
        sent_bodies.append(json.copy())
        request = httpx.Request("POST", url)

        if len(sent_bodies) == 1:
            raise connection_error("Simulated connection failure", request=request)

        return httpx.Response(
            200,
            json={"places": [{"id": "test-place-1"}]},
            request=request,
        )

    monkeypatch.setattr(httpx.Client, "post", fake_post)

    querier = GooglePlacesQuerier(
        text_query="appliance repair",
        latitude=42.3601,
        longitude=-71.0589,
        radius_m=10000,
    )

    results = querier.fetch()

    assert len(sent_bodies) == 2
    assert sent_bodies[0] == sent_bodies[1]
    assert delays == [1]
    assert [result.data_source_id for result in results] == ["test-place-1"]
