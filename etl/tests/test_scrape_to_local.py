import pytest
from contracts.domain import DataSource

from etl.jobs import scrape_to_local
from etl.jobs.source_args import parse_sources


@pytest.fixture
def scraped_sources(monkeypatch, tmp_path):
    """Replace both sources with fakes, and record which ones the job fetches."""
    fetched = []

    def make_querier(source):
        class FakeQuerier:
            def fetch(self):
                fetched.append(source)
                return []

        return FakeQuerier

    class FakeNormalizer:
        def normalize(self, raw_locations):
            return []

    query_args = [{"querier": {}, "services": []}]
    monkeypatch.setenv("ETL_DATA_DIR", str(tmp_path))
    monkeypatch.setattr(scrape_to_local, "GOOGLE_PLACES_QUERY_ARGS", query_args)
    monkeypatch.setattr(scrape_to_local, "OPENSTREETMAP_QUERY_ARGS", query_args)
    monkeypatch.setattr(
        scrape_to_local, "GooglePlacesQuerier", make_querier(DataSource.GOOGLE_PLACES)
    )
    monkeypatch.setattr(
        scrape_to_local, "OpenStreetMapQuerier", make_querier(DataSource.OPENSTREETMAP)
    )
    monkeypatch.setattr(scrape_to_local, "GooglePlacesNormalizer", FakeNormalizer)
    monkeypatch.setattr(scrape_to_local, "OpenStreetMapNormalizer", FakeNormalizer)
    return fetched


def test_scrapes_only_openstreetmap_by_default(scraped_sources):
    scrape_to_local.main([])
    assert scraped_sources == [DataSource.OPENSTREETMAP]


def test_scrapes_google_places_when_included(scraped_sources):
    scrape_to_local.main(["--sources", "openstreetmap", "google_places"])
    assert set(scraped_sources) == {DataSource.OPENSTREETMAP, DataSource.GOOGLE_PLACES}


def test_unknown_source_is_rejected(capsys):
    with pytest.raises(SystemExit):
        parse_sources(["--sources", "gogle_places"])
    assert "invalid choice: 'gogle_places'" in capsys.readouterr().err
