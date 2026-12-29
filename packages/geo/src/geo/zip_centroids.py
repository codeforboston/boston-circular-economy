import csv
from functools import lru_cache
from pathlib import Path

CSV_PATH = Path(__file__).parent / "data" / "ma_zcta_centroids.csv"


@lru_cache(maxsize=1)
def _centroids() -> dict[str, tuple[float, float]]:
    with open(CSV_PATH, newline="") as f:
        return {
            row["zip"]: (float(row["lat"]), float(row["lon"]))
            for row in csv.DictReader(f)
        }


def lookup_zip_coordinates(zip: str) -> tuple[float, float] | None:
    """Return (lat, lon) for a Massachusetts zip, or None if it isn't in the table."""
    return _centroids().get(zip)
