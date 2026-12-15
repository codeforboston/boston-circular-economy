[**Boston Circular Economy — API Reference**](../../../README.md)

***

[Boston Circular Economy — API Reference](../../../modules.md) / server/src/types/mergedLocation

# server/src/types/mergedLocation

## Interfaces

### SourceRef

Defined in: server/src/types/mergedLocation.ts:34

One source record a merged location came from (S8.8). The pair
is the source's own key for the place — the same pair a
NormalizedLocation carries in the ETL pipeline.

#### Properties

##### data\_source

```ts
data_source: string;
```

Defined in: server/src/types/mergedLocation.ts:35

##### data\_source\_id

```ts
data_source_id: string;
```

Defined in: server/src/types/mergedLocation.ts:36

***

### MergedService

Defined in: server/src/types/mergedLocation.ts:43

One service on a merged location. `activity` is the ETL model's
activity set, including `recycle` (S8.7); `cost_tier` is null when
the activity carries no cost — `recycle` has none yet, so a
recycle-only place reads as "cost to confirm", never as free.

#### Properties

##### id

```ts
id: number;
```

Defined in: server/src/types/mergedLocation.ts:44

##### location\_id

```ts
location_id: number;
```

Defined in: server/src/types/mergedLocation.ts:45

##### activity

```ts
activity: string;
```

Defined in: server/src/types/mergedLocation.ts:46

##### item\_category

```ts
item_category: string;
```

Defined in: server/src/types/mergedLocation.ts:47

##### cost\_tier?

```ts
optional cost_tier?: string;
```

Defined in: server/src/types/mergedLocation.ts:51

Cost to the user (S4.7): 'free' | 'paid', or null when the
activity carries no cost. The server derives it from the
activity.

***

### MergedLocation

Defined in: server/src/types/mergedLocation.ts:54

#### Properties

##### id

```ts
id: number;
```

Defined in: server/src/types/mergedLocation.ts:55

##### data\_source

```ts
data_source: string;
```

Defined in: server/src/types/mergedLocation.ts:57

Preferred source: the lookup key, not the sole origin (see above).

##### data\_source\_id

```ts
data_source_id: string;
```

Defined in: server/src/types/mergedLocation.ts:58

##### sources

```ts
sources: SourceRef[];
```

Defined in: server/src/types/mergedLocation.ts:67

Every source record this place came from (S8.8 provenance),
preferred source first. The list comes from the
`location_sources` join table, so a merged place traces back
to each source record it was built from — a single-source
place lists one. `data_source` above is the first of these,
kept as the stable lookup key.

##### name

```ts
name: string;
```

Defined in: server/src/types/mergedLocation.ts:68

##### lat

```ts
lat: number;
```

Defined in: server/src/types/mergedLocation.ts:69

##### lon

```ts
lon: number;
```

Defined in: server/src/types/mergedLocation.ts:70

##### street?

```ts
optional street?: string;
```

Defined in: server/src/types/mergedLocation.ts:71

##### city?

```ts
optional city?: string;
```

Defined in: server/src/types/mergedLocation.ts:72

##### state?

```ts
optional state?: string;
```

Defined in: server/src/types/mergedLocation.ts:73

##### postcode?

```ts
optional postcode?: string;
```

Defined in: server/src/types/mergedLocation.ts:74

##### phone?

```ts
optional phone?: string;
```

Defined in: server/src/types/mergedLocation.ts:75

##### email?

```ts
optional email?: string;
```

Defined in: server/src/types/mergedLocation.ts:76

##### website?

```ts
optional website?: string;
```

Defined in: server/src/types/mergedLocation.ts:77

##### opening\_hours?

```ts
optional opening_hours?: string;
```

Defined in: server/src/types/mergedLocation.ts:78

##### rating?

```ts
optional rating?: number;
```

Defined in: server/src/types/mergedLocation.ts:81

Star rating from the source, 1.0–5.0 on Google; null when no
source reported one. Kept as a pair with `review_count`.

##### review\_count?

```ts
optional review_count?: number;
```

Defined in: server/src/types/mergedLocation.ts:83

How many reviews the rating rests on; null with a null rating.

##### last\_verified?

```ts
optional last_verified?: string;
```

Defined in: server/src/types/mergedLocation.ts:84

##### services

```ts
services: MergedService[];
```

Defined in: server/src/types/mergedLocation.ts:85

##### distance\_miles?

```ts
optional distance_miles?: number;
```

Defined in: server/src/types/mergedLocation.ts:88

Straight-line distance in miles from the search ZIP centre
(S1.2); present on list responses sent with a ZIP code.
