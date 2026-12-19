"""Google Places query definitions."""

from contracts.domain import Activity, ItemCategory, Service

from etl.dtos import QueryArgs


SHOE_REPAIR_QUERY: QueryArgs = {
    "querier": {
        "text_query": "shoe repair",
        "latitude": 42.3601,
        "longitude": -71.0589,
        "radius_m": 10000,
    },
    "services": [
        Service(activity=Activity.REPAIR_PAID, item_category=ItemCategory.SHOES),
    ],
}

# Enable this query once the Google Places normalizer is implemented (#113).
GOOGLE_PLACES_QUERY_ARGS: list[QueryArgs] = []