import pytest

from geo.zip_centroids import lookup_zip_coordinates 


def test_known_zip_returns_center():
    lat, lon = lookup_zip_coordinates("02118")
    assert lat == pytest.approx(42.33786, abs=1e-5)
    assert lon == pytest.approx(-71.069805, abs=1e-5)


def test_unknown_zip_returns_none():
    assert lookup_zip_coordinates("00000") is None
