[**Boston Circular Economy — API Reference**](../../../README.md)

***

[Boston Circular Economy — API Reference](../../../modules.md) / server/src/services/locationStore

# server/src/services/locationStore

Module locationStore.ts. Exports: ServiceType, ZipCentroid, getZipCentroids, getZipCentroid, LocationListFilters, LocationListResult, listLocations, getLocationById.

## Interfaces

### ZipCentroid

Defined in: server/src/services/locationStore.ts:188

ZIP-centroid table (S1.2, S3.1): the server's only geocoding.

A centroid is the mean lat/lon of the locations the data itself holds
under a postcode — no third-party call, no key (ADR-001). Built once
from the store at first use and cached for the life of the server;
the data does not change while the server runs. It lives in the store
now because it is a read of the store's own table, not a second query
path around it.

A ZIP with no locations under its postcode has no centroid, so the
locations route answers 400 for it (provisional, S1.2) instead of
claiming results "within N miles" of a centre it cannot work out.

#### Properties

##### zipcode

```ts
zipcode: string;
```

Defined in: server/src/services/locationStore.ts:189

##### lat

```ts
lat: number;
```

Defined in: server/src/services/locationStore.ts:190

##### lon

```ts
lon: number;
```

Defined in: server/src/services/locationStore.ts:191

##### count

```ts
count: number;
```

Defined in: server/src/services/locationStore.ts:193

How many locations the centroid is averaged from.

***

### LocationListFilters

Defined in: server/src/services/locationStore.ts:223

#### Properties

##### page?

```ts
optional page?: number;
```

Defined in: server/src/services/locationStore.ts:224

##### limit?

```ts
optional limit?: number;
```

Defined in: server/src/services/locationStore.ts:225

##### activities?

```ts
optional activities?: string[];
```

Defined in: server/src/services/locationStore.ts:227

Activities to match, as one list — a goal's whole activity set in one call (S8.14).

##### category?

```ts
optional category?: string;
```

Defined in: server/src/services/locationStore.ts:228

##### serviceType?

```ts
optional serviceType?: "repair" | "donate" | "reuse";
```

Defined in: server/src/services/locationStore.ts:229

##### zipcode?

```ts
optional zipcode?: string;
```

Defined in: server/src/services/locationStore.ts:230

##### radius?

```ts
optional radius?: number;
```

Defined in: server/src/services/locationStore.ts:232

Search radius in miles (at most 50); needs `zipcode`.

##### dataSource?

```ts
optional dataSource?: string;
```

Defined in: server/src/services/locationStore.ts:233

##### all?

```ts
optional all?: boolean;
```

Defined in: server/src/services/locationStore.ts:241

Return every match in one read, no paging. Explore and the
results page use it: they show the whole goal set and cap it
after their own ordering, so a per-page slice would hide
providers the page must still show (S3.1 rule). The paged cap
of 100 still applies to every other call.

***

### LocationListResult

Defined in: server/src/services/locationStore.ts:244

#### Properties

##### data

```ts
data: MergedLocation[];
```

Defined in: server/src/services/locationStore.ts:245

##### meta

```ts
meta: object;
```

Defined in: server/src/services/locationStore.ts:246

###### page

```ts
page: number;
```

###### limit

```ts
limit: number;
```

###### total

```ts
total: number;
```

## Type Aliases

### ServiceType

```ts
type ServiceType = keyof typeof SERVICE_TYPE_ACTIVITIES;
```

Defined in: server/src/services/locationStore.ts:69

## Variables

### MILES\_TO\_METERS

```ts
const MILES_TO_METERS: 1609.34 = 1609.34;
```

Defined in: server/src/services/locationStore.ts:44

Exact conversion: 1 mile = 1.60934 km (haversine works in metres).

## Functions

### getZipCentroids()

```ts
function getZipCentroids(): Map<string, ZipCentroid>;
```

Defined in: server/src/services/locationStore.ts:198

#### Returns

`Map`\<`string`, [`ZipCentroid`](#zipcentroid)\>

***

### getZipCentroid()

```ts
function getZipCentroid(zipcode): ZipCentroid;
```

Defined in: server/src/services/locationStore.ts:217

The centroid for a five-digit ZIP, or undefined when the data covers no locations under it.

#### Parameters

##### zipcode

`string`

#### Returns

[`ZipCentroid`](#zipcentroid)

***

### listLocations()

```ts
function listLocations(filters): LocationListResult;
```

Defined in: server/src/services/locationStore.ts:262

The one list read. One call returns one page (or the whole set with
`all`), each location with its services and its sources, and the
total in `meta`. With a ZIP the read also returns each location's
straight-line distance in miles and orders nearest first; with a
radius it also filters to that radius. A ZIP without a radius (S3.1)
computes distances and orders by them without filtering. Without a
ZIP the shape is unchanged (no distance column, no ordering).

The caller resolves the ZIP first (`getZipCentroid`); a ZIP the data
does not cover has no centroid, and the caller answers 400 for it
instead of calling this read.

#### Parameters

##### filters

[`LocationListFilters`](#locationlistfilters)

#### Returns

[`LocationListResult`](#locationlistresult)

***

### getLocationById()

```ts
function getLocationById(id): MergedLocation;
```

Defined in: server/src/services/locationStore.ts:339

The one detail read: a single location with its services and its
sources, or undefined when no location carries that id.

#### Parameters

##### id

`number`

#### Returns

[`MergedLocation`](../types/mergedLocation.md#mergedlocation)

***

### locationExists()

```ts
function locationExists(id): boolean;
```

Defined in: server/src/services/locationStore.ts:361

Whether a location with this id exists (registrations check the provider before they record one).

#### Parameters

##### id

`number`

#### Returns

`boolean`

***

### getLocationName()

```ts
function getLocationName(id): string;
```

Defined in: server/src/services/locationStore.ts:367

A location's name, or undefined when no location carries that id (activities record the name a visit was logged against).

#### Parameters

##### id

`number`

#### Returns

`string`

***

### getLocationNames()

```ts
function getLocationNames(ids): Map<number, string>;
```

Defined in: server/src/services/locationStore.ts:378

Names for a set of locations, in one read (the activities list shows
each entry's provider name). An empty set reads nothing.

#### Parameters

##### ids

`number`[]

#### Returns

`Map`\<`number`, `string`\>
