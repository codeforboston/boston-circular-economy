# ETL

Data pipeline for collecting, normalizing, and storing circular economy locations.

## Pipeline

```mermaid
flowchart LR
    subgraph scrape["Job 1: scrape-to-local"]
        Q["Querier<br/>fetch()"] -->|RawLocation| N["Normalizer<br/>normalize()"]
        N -->|NormalizedLocation| I["DataStore<br/>write_source_snapshot()"]
    end

    subgraph merge["Job 2: merge-process-to-local"]
        R["DataStore<br/>read_source_snapshot()"] -->|NormalizedLocation| M["MergeProcessor"]
        M -->|Location, LocationProvenance| O["DataStore<br/>write_output_locations()<br/>write_location_provenance()"]
    end

    I -->|Write snapshots| DB[(Shared data store)]
    DB -->|Read snapshots| R
    O -->|Write final locations| DB

    classDef source fill:#1D9E75,stroke:#0F6E56,color:#E1F5EE
    classDef sourceTable fill:#7F77DD,stroke:#534AB7,color:#EEEDFE

    class Q,N,I,R,M,O source
    class DB sourceTable
```

Each pipeline has a **Querier** that fetches raw data from a source and a **Normalizer** that maps it to the shared schema. The **DataStore** is shared across pipelines and handles persistence. Source snapshots retain `NormalizedLocation` records; the **MergeProcessor** converts them into final `Location` records for the application.

## Choosing sources

Both jobs take a `--sources` flag. Without it, they use OpenStreetMap only.

```bash
uv run scrape-to-local
uv run merge-process-to-local
```

Google Places is for testing the merge process, not for production data. [Google's policies](https://developers.google.com/maps/documentation/places/web-service/policies) restrict storing place details such as names and addresses. Keep test runs in their own folder, and delete it when you finish. Run these from `etl/`, where git ignores `data/`:

```bash
export ETL_DATA_DIR=data/google-test
uv run scrape-to-local --sources openstreetmap google_places
uv run merge-process-to-local --sources openstreetmap google_places
```

Scraping Google Places also needs `GOOGLE_API_KEY`, a working normalizer, and at least one entry in `GOOGLE_PLACES_QUERY_ARGS`.

## Adding a pipeline

1. Create a new directory under [`src/etl/sources/`](src/etl/sources/) for your source (e.g. `src/etl/sources/openstreetmap/`)
2. Implement [`BaseQuerier`](src/etl/base/querier.py) in `querier.py` — `fetch()` should return a `list[RawLocation]`, handling pagination internally
3. Implement [`BaseNormalizer`](src/etl/base/normalizer.py) in `normalizer.py` — `normalize()` should map each [`RawLocation`](src/etl/dtos.py) payload to a [`NormalizedLocation`](src/etl/dtos.py)
4. Define what to search for in `queries.py`, which exports a `list[QueryArgs]`. See [Queries](#queries) below.
5. Loop over that list in [`scrape_to_local.py`](src/etl/jobs/scrape_to_local.py) when `--sources` includes your source, building a querier from each entry
6. Add tests under [`tests/`](tests/), mirroring the source path (e.g. `tests/sources/openstreetmap/test_pipeline.py`)

See [`src/etl/sources/openstreetmap/`](src/etl/sources/openstreetmap/) for a reference implementation.

## Queries

Each source lists what to search for as a `list[QueryArgs]`. Each [`QueryArgs`](src/etl/dtos.py) entry describes one query:

- **`querier`**: source-specific constructor arguments, e.g. `tag_filters` for OpenStreetMap
- **`services`**: the services every location from this query offers

The services are set before the search runs. The querier's results alone can't always say what a place offers, but the query can. A search for tailors, for example, returns places that repair clothing.

```python
{
    "querier": {"tag_filters": ['["shop"="tailor"]', '["craft"="tailor"]']},
    "services": [
        Service(activity=Activity.REPAIR_PAID, item_category=ItemCategory.CLOTHING),
    ],
}
```

After each query, [`build_service_claims()`](src/etl/service_claims.py) creates one `ServiceClaim` per location and service, and `scrape_to_local.py` writes them with `write_service_claims()`.

A place can match more than one query. It then gets claims from each query.

Queries are split by how they find places. OpenStreetMap is laid out like this:

```
openstreetmap/
    queries.py          # combines the lists below into OPENSTREETMAP_QUERY_ARGS
    item_queries/       # find places by what they are (tags), one file per item category
        __init__.py
        clothing.py
    org_queries.py      # find places by who runs them (name, brand, operator)
```

To add a category, create `item_queries/<category>.py` and add its list to `item_queries/__init__.py`. To add an organization, add it to `org_queries.py`.

## Querier

The [`BaseQuerier`](src/etl/base/querier.py) is implemented once per pipeline and fetches raw data from a single source. You implement it per source.

Key behaviors:

- **`fetch()`** — returns a `list[RawLocation]`, handling pagination internally so the rest of the pipeline doesn't need to think about it.

## Normalizer

The [`BaseNormalizer`](src/etl/base/normalizer.py) is implemented once per pipeline and maps source-specific data to the shared schema. You implement it per source.

Key behaviors:

- **`normalize()`** — maps each `RawLocation` payload to a `NormalizedLocation`, translating source-specific field names and formats into the shared schema.
## DataStore

The [`DataStore`](../packages/data-store/src/data_store/base.py) reads and writes data for persistant storage. It is shared across all pipelines — you do not implement it per source.

Key behaviors:

- **`write_source_snapshot()`** — writes a list of `NormalizedLocation` records to the database.
  - **Update or Create** — records are keyed on `(data_source, data_source_id)`. Existing records are updated in place; new records are inserted.
  - **Source** — every record retains its `data_source` and `data_source_id`, which makes cross-source deduplication tractable later without requiring it now.
- **`write_service_claims()`** — writes a list of `ServiceClaim` records. Each claim says one location, by `(data_source, data_source_id)`, offers one service.
  - **Create, skip duplicates** — a claim has no fields beyond its identity, so writing the same claim twice keeps one copy. Claims are never deleted.
- **`read_service_claims()`** — loads all claims across all sources.
- **`write_output_locations()` / `read_output_locations()`** — persist and load final `Location` records, containing an application `id` instead of `data_source` and `data_source_id`. Source snapshots remain unchanged.

## MergeProcessor

The [`MergeProcessor`](src/etl/merge_processor.py) deduplicates and merges locations across data sources. It takes normalized location data from multiple sources and produces a unified list where duplicates have been identified and merged.

### How it works

**Stage 1: group()** — Generates and evaluates candidate location pairs:
1. **Distance gating** — only pairs within 150m are considered (prevents false matches across the city)
2. **Cascade evaluation** — applies matching rules in priority order:
   - `PHONE` tier: same phone number (most reliable)
   - `ADDRESS` tier: same house number and street name (strong signal)
   - `NAME` tier: similar business names via fuzzy matching (fallback)

**Stage 2: prioritize()** — Sorts matched pairs and performs one-to-one assignment:
1. **Sort by quality** — orders matches by tier (PHONE > ADDRESS > NAME), then distance, then ID for stability
2. **One-to-one assignment** — each location used in at most one match group (prevents contradictions)
3. **Add unmatched** — locations without matches become single-source groups

**Stage 3: merge()** — Merges each match group into a single location:
- Most fields: first non-empty value (Google → OSM priority)
- `lat`/`lon`: taken as a pair from one source (never averaged)
- `address`: most complete source (Google wins ties). Fill a missing unit from the other source only when the normalized street, city, state and postcode agree. Both street fields must be street lines only, without embedded units, floors or locality details. If both sources supply phone numbers, they must share a normalized number.
- `contact`: merged per subfield (phone from Google, email from OSM, etc.)
- `services`: union across sources, deduplicated
- `availability`: prefers source with `opening_hours`
- `last_verified`: latest date

**Output:** One `Location` per real-world business, with the most complete data from its source records. Each
`Location` has an accompanying `LocationProvenace`, which is linker table mapping `Location.id` to all of its
sources and source ids.

Rerun [`merge_process_to_local.py`](src/etl/jobs/merge_process_to_local.py) from existing source snapshots to regenerate old output with the required `Location.id`.

### Matching details

**Phone normalization** ([`phonenumbers`](https://pypi.org/project/phonenumbers/)): Handles format variations (`617-555-0100`, `(617) 555-0100`, `+1 617 555 0100`), extensions, semicolon-separated multi-value tags, and vanity numbers.

**Address normalization** ([`usaddress-scourgify`](https://pypi.org/project/usaddress-scourgify/)): Canonicalizes street suffixes (`Street` → `ST`, `Avenue` → `AVE`) and directionals. Extracts unit designators (`Apt 15`, `Ste 405`, `#15`) and compares only the identifier to handle different unit types referring to the same physical location.

**Name similarity** ([`rapidfuzz`](https://pypi.org/project/rapidfuzz/) + [`cleanco`](https://pypi.org/project/cleanco/)): Strips legal suffixes (`Inc`, `LLC`) and uses token-set matching to handle extra words (`Goodwill` vs `Goodwill Store & Donation Center`) and reordering.

**Unit veto rule**: If both locations have unit designators and they differ (e.g., `Ste 405` vs `Ste 200`), the ADDRESS tier rejects the match. This prevents merging different businesses in the same building.

### Configuration

Constants in [`matching.py`](src/etl/matching.py):
- `MAX_MATCH_DISTANCE_M = 150` — maximum distance for candidate pairs
- `NAME_SIMILARITY_THRESHOLD = 90` — token_set_ratio threshold (0-100)
- `STREET_SIMILARITY_THRESHOLD = 90` — street name fuzzy matching threshold

Source priority in [`field_merge.py`](src/etl/field_merge.py):
- `SOURCE_PRIORITY = [DataSource.GOOGLE_PLACES, DataSource.OPENSTREETMAP]`

### Example

```python
from pathlib import Path
from etl.merge_processor import MergeProcessor
from etl.local_data_store import LocalDataStore
from etl.dtos import DataSource

store = LocalDataStore(Path("data"))
locations_by_source = {
    DataSource.GOOGLE_PLACES: store.read_source_snapshot(DataSource.GOOGLE_PLACES),
    DataSource.OPENSTREETMAP: store.read_source_snapshot(DataSource.OPENSTREETMAP),
}

processor = MergeProcessor()
merged_locations, merged_location_provenance = processor.process(locations_by_source)

store.write_output_locations(merged_locations)
store.write_location_provenance(merged_location_provenance)
```

See [`src/etl/jobs/merge_process_to_local.py`](src/etl/jobs/merge_process_to_local.py) for the full job implementation.

## Testing

Tests live under [`tests/`](tests/), mirroring the layout of `src/etl/`. Run them from anywhere in the repo with:

```bash
uv run pytest
```

pytest is configured in the root [`pyproject.toml`](../pyproject.toml). Tests marked `network` hit live APIs and are skipped by default. Run them with `uv run pytest -m network`.

Shared fixtures (e.g. `make_location`, a factory for a valid `NormalizedLocation`) live in [`tests/conftest.py`](tests/conftest.py).
