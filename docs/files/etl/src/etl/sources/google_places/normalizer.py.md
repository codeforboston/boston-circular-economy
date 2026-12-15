# etl/src/etl/sources/google_places/normalizer.py

## Purpose

Map Google Places Text Search (New) payloads to NormalizedLocation.

Reads only the fields the querier's field mask asks for (S8.4, S8.7):
``id``, ``displayName``, ``location``, ``addressComponents``, ``types``,
``nationalPhoneNumber``, ``websiteUri``, ``regularOpeningHours``,
``rating``, ``userRatingCount``.
No other Google field is read here — in particular no ``reviews`` (the
normalizer needs only the rating and the count, never the review text)
and no ``formattedAddress`` or ``currentOpeningHours``.

Mapping choices (where the Google shape differs from the OSM shape,
the choice is recorded here so the matching core sees clean values):
- Name: ``displayName.text`` as-is, stripped. A place with no name
  is skipped, never given a fallback id-as-name.
- Coordinates: ``location.latitude`` / ``location.longitude`` as
  floats. A place with no coordinates, or non-numeric ones, is
  skipped — never defaulted to 0.0.
- Street: ``street_number`` long text + ``route`` long text, with the
  ``subpremise`` (unit, e.g. "Suite 405") appended when present, so
  the pulled-in ``normalize_street`` can split the unit out the same
  way it does for an OSM street line. Route keeps its long text
  ("Franklin Street"); ``normalize_street`` canonicalises the suffix.
- City: ``locality`` long text only. ``sublocality`` (a neighbourhood
  such as "Back Bay") is not a city and is not used.
- State: ``administrative_area_level_1`` short text ("MA"), the same
  two-letter shape the OSM side stores in ``addr:state``.
- Postcode: ``postal_code`` long text, kept as returned.
- Phone: the matching core's ``normalize_phones``, so a Google phone
  lands in the same E.164 shape as an OSM phone and the PHONE match
  tier can compare them. A number that does not parse becomes None,
  never an error and never raw text in the store.
- Website: ``websiteUri`` stripped of surrounding whitespace, kept
  verbatim otherwise — the same raw shape the OSM side stores from
  its ``website`` tag. Google returns no email or social handle, so
  those are always None.
- Hours: ``regularOpeningHours.weekdayDescriptions`` joined with
  "; " — the same join the older ``etl/pipelines`` Google mapper
  uses, so a Google row's opening hours read the same from either
  path. ``openNow`` is current state, not a schedule, and is ignored;
  ``periods`` is not read. No ``currentOpeningHours`` is requested
  by the mask.
- Rating: ``rating`` as a float, kept only when it is a number from 0
  to 5; ``userRatingCount`` as a non-negative whole number. A rating
  outside that range, or a count that is not a whole number, becomes
  None — bad source data must not break the merge. The two travel
  together: the merged model keeps them as a pair from one source.
- Services: assigned only from the place's ``types`` (S8.7), never
  from the query that found the place — the query is not on the
  RawLocation, and a text match is not proof the place offers the
  service, so carrying the query's activity would invent services.
  Google's type list is coarse, so the mapping is thin on purpose:
  ``tailor`` repairs clothes (``repair_paid`` / clothing) and a
  ``thrift_store`` takes donations and sells secondhand goods
  (``donation_drop`` / clothing, ``resale_buy`` / clothing — the same
  rule OSM uses for charity and second-hand shops). Every other type
  gives no service: a plain shop type (``clothing_store``,
  ``shoe_store``, ``electronics_store``, ``book_store``,
  ``furniture_store``) sells new goods, not secondhand ones; the
  repair trades Google names (``car_repair``, ``electrician``,
  ``plumber``) have no item category the model holds; and the list
  has no recycling type, so Google never yields a ``recycle``
  service — that activity comes from OSM recycling tags. A place
  with no mapped type gets an empty list, like an OSM place with no
  tag signal (S8.6).
- ``last_verified``: the fetch date (``RawLocation.fetched_at``),
  since fetching is the verification this source gets.

## Why it exists

It holds one part of the data pipeline layer in one place.
One file, one job, keeps change small and review fast.
Why not fold it into a neighbour: the seam would hide,
and two jobs in one file change for two reasons.

## Summary

- Layer: data pipeline
- Lines: 247
- Complexity: medium (38 branch words)
- Seam or schema touched: none named

## Key exports

- `_component`
- `_text`
- `_address`
- `_phone`
- `_website`
- `_opening_hours`
- `_rating`
- `_review_count`
- `_services`
- `_coords`
- `GooglePlacesNormalizer`

## Depends on

- `__future__`
- `contracts.domain`
- `etl.base.normalizer`
- `etl.dtos`
- `etl.matching`

## Depended on by

- No source file imports it by a relative path.
## Failure modes

- An import it needs is renamed: the build fails at once, in the open.
- Its exports change shape: callers on the right break first.

## Test that covers it

- No direct test file imports it.

## Change risk

- 0 file(s) depend on it. Small blast radius.

Generated by scripts/generate_file_docs.py. Do not edit by hand.
Edit the doc comment in the source, then run npm run docs:generate.
