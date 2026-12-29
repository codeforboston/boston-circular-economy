import pytest

from geo.distance import haversine_m


def test_same_point_is_zero():
    assert haversine_m(42.36, -71.06, 42.36, -71.06) == 0


def test_south_end_to_cambridge_is_about_2_point_4_miles():
    meters = haversine_m(42.33786, -71.069805, 42.362391, -71.102336)
    assert meters / 1609.344 == pytest.approx(2.37, rel=0.02)
