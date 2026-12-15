[**Boston Circular Economy — API Reference**](../README.md)

***

[Boston Circular Economy — API Reference](../modules.md) / api/locations

# api/locations

Locations API resource for Boston Circular Economy.

## Interfaces

### Client

#### LocationFilters

Defined in: [client/src/lib/api/locations.ts:14](https://github.com/hwillGIT/boston-circular-economy/blob/c454a921594b0e9a6c3d5a71a7aa8244cd06d40d/client/src/lib/api/locations.ts#L14)

Optional filters for querying locations.

##### Properties

###### page?

```ts
optional page?: number;
```

Defined in: [client/src/lib/api/locations.ts:15](https://github.com/hwillGIT/boston-circular-economy/blob/c454a921594b0e9a6c3d5a71a7aa8244cd06d40d/client/src/lib/api/locations.ts#L15)

###### limit?

```ts
optional limit?: number;
```

Defined in: [client/src/lib/api/locations.ts:16](https://github.com/hwillGIT/boston-circular-economy/blob/c454a921594b0e9a6c3d5a71a7aa8244cd06d40d/client/src/lib/api/locations.ts#L16)

###### activity?

```ts
optional activity?: string;
```

Defined in: [client/src/lib/api/locations.ts:17](https://github.com/hwillGIT/boston-circular-economy/blob/c454a921594b0e9a6c3d5a71a7aa8244cd06d40d/client/src/lib/api/locations.ts#L17)

###### category?

```ts
optional category?: string;
```

Defined in: [client/src/lib/api/locations.ts:18](https://github.com/hwillGIT/boston-circular-economy/blob/c454a921594b0e9a6c3d5a71a7aa8244cd06d40d/client/src/lib/api/locations.ts#L18)

###### data\_source?

```ts
optional data_source?: string;
```

Defined in: [client/src/lib/api/locations.ts:19](https://github.com/hwillGIT/boston-circular-economy/blob/c454a921594b0e9a6c3d5a71a7aa8244cd06d40d/client/src/lib/api/locations.ts#L19)

###### zipcode?

```ts
optional zipcode?: string;
```

Defined in: [client/src/lib/api/locations.ts:21](https://github.com/hwillGIT/boston-circular-economy/blob/c454a921594b0e9a6c3d5a71a7aa8244cd06d40d/client/src/lib/api/locations.ts#L21)

Five-digit ZIP code; the server works out each location's straight-line distance from its centre. With `radius` it also filters to that radius; without one it does not filter (S3.1).

###### radius?

```ts
optional radius?: number;
```

Defined in: [client/src/lib/api/locations.ts:23](https://github.com/hwillGIT/boston-circular-economy/blob/c454a921594b0e9a6c3d5a71a7aa8244cd06d40d/client/src/lib/api/locations.ts#L23)

Search radius in miles (at most 50); requires `zipcode`.

###### service-type?

```ts
optional service-type?: string;
```

Defined in: [client/src/lib/api/locations.ts:25](https://github.com/hwillGIT/boston-circular-economy/blob/c454a921594b0e9a6c3d5a71a7aa8244cd06d40d/client/src/lib/api/locations.ts#L25)

Service type from the #75 contract: repair, reuse, or donate.

###### all?

```ts
optional all?: boolean;
```

Defined in: [client/src/lib/api/locations.ts:33](https://github.com/hwillGIT/boston-circular-economy/blob/c454a921594b0e9a6c3d5a71a7aa8244cd06d40d/client/src/lib/api/locations.ts#L33)

Return every match in one store read, no paging (S8.14). Explore
and the results page use it: they show the whole set and cap it
after their own ordering, so a per-page slice would hide providers
the page must still show (S3.1 rule). The paged cap of 100 still
applies to every other call.

## Functions

### Client

#### getLocations()

```ts
function getLocations(filters?): Promise<{
  data: Location[];
  meta: {
     page: number;
     limit: number;
     total: number;
  };
}>;
```

Defined in: [client/src/lib/api/locations.ts:44](https://github.com/hwillGIT/boston-circular-economy/blob/c454a921594b0e9a6c3d5a71a7aa8244cd06d40d/client/src/lib/api/locations.ts#L44)

Fetches a paginated list of locations based on provided filters.

##### Parameters

###### filters?

[`LocationFilters`](#locationfilters) = `{}`

The filters to apply (page, limit, activity, category, data_source).

##### Returns

`Promise`\<\{
  `data`: [`Location`](../client/src/lib/types.md#location)[];
  `meta`: \{
     `page`: `number`;
     `limit`: `number`;
     `total`: `number`;
  \};
\}\>

A promise that resolves to paginated locations and metadata.

##### Example

```ts
const { data, meta } = await getLocations({ page: 1, limit: 10, activity: 'repair' });
```

***

#### getAllLocations()

```ts
function getAllLocations(): Promise<Location[]>;
```

Defined in: [client/src/lib/api/locations.ts:80](https://github.com/hwillGIT/boston-circular-economy/blob/c454a921594b0e9a6c3d5a71a7aa8244cd06d40d/client/src/lib/api/locations.ts#L80)

Fetches all locations in one store read (S8.14). Explore needs the
whole directory for its list and its map, and paging through it was
a second query path around the store — one call with `all=true`
returns the full set, each location with its services and sources.

##### Returns

`Promise`\<[`Location`](../client/src/lib/types.md#location)[]\>

A promise that resolves to an array of all locations.

##### See

getLocations

##### Example

```ts
const allLocations = await getAllLocations();
```

***

#### getLocation()

```ts
function getLocation(id): Promise<Location>;
```

Defined in: [client/src/lib/api/locations.ts:93](https://github.com/hwillGIT/boston-circular-economy/blob/c454a921594b0e9a6c3d5a71a7aa8244cd06d40d/client/src/lib/api/locations.ts#L93)

Fetches a single location by its unique ID.

##### Parameters

###### id

`number`

The unique identifier of the location.

##### Returns

`Promise`\<[`Location`](../client/src/lib/types.md#location)\>

A promise that resolves to the normalized location.

##### Example

```ts
const location = await getLocation(123);
```

***

#### geocodeZip()

```ts
function geocodeZip(zipcode): Promise<{
  zipcode: string;
  lat: number;
  lon: number;
  count: number;
}>;
```

Defined in: [client/src/lib/api/locations.ts:109](https://github.com/hwillGIT/boston-circular-economy/blob/c454a921594b0e9a6c3d5a71a7aa8244cd06d40d/client/src/lib/api/locations.ts#L109)

Turns a five-digit ZIP into lat/lon from the server's centroid table
(S4.3) — the mean lat/lon of the locations the listings hold under
that postcode. No third-party call, no key. A ZIP the listings do
not cover is an error, not a made-up point.

##### Parameters

###### zipcode

`string`

The five-digit ZIP code.

##### Returns

`Promise`\<\{
  `zipcode`: `string`;
  `lat`: `number`;
  `lon`: `number`;
  `count`: `number`;
\}\>

A promise that resolves to the ZIP's centre and how many listed locations it is averaged from.

##### Example

```ts
const centre = await geocodeZip('02131');
```
