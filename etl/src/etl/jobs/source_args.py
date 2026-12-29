import argparse

from contracts.domain import DataSource

# Google's terms restrict storing place details, so Google Places is opt-in for testing.
DEFAULT_SOURCES = [DataSource.OPENSTREETMAP]


def parse_sources(argv: list[str] | None = None) -> list[DataSource]:
    """Read the --sources flag shared by the ETL jobs."""
    parser = argparse.ArgumentParser()
    parser.add_argument(
        "--sources",
        nargs="+",
        choices=[source.value for source in DataSource],
        default=[source.value for source in DEFAULT_SOURCES],
        help="data sources to include (default: %(default)s)",
    )
    args = parser.parse_args(argv)
    return [DataSource(value) for value in args.sources]
