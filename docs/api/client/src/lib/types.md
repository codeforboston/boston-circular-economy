[**Boston Circular Economy — API Reference**](../../../README.md)

***

[Boston Circular Economy — API Reference](../../../modules.md) / client/src/lib/types

# client/src/lib/types

Module types.ts. Exports: MergedLocation, LocationRaw, Service, CostKind, tierForActivity, costKindForServices, formatLastVerified, Location.

## Interfaces

### MergedLocation

Defined in: [client/src/lib/types.ts:31](https://github.com/hwillGIT/boston-circular-economy/blob/c454a921594b0e9a6c3d5a71a7aa8244cd06d40d/client/src/lib/types.ts#L31)

A merged location as the locations API returns it (S8.7).

This is the client-side mirror of the ETL pipeline's
`MergedLocation` (`packages/contracts/src/contracts/domain.py`),
via the server's `MergedLocation`
(`server/src/types/mergedLocation.ts`): ETL model -> server
response -> this type. One place in the directory, built from one
or more sources — not one source's view of a place. It carries
`rating` / `review_count`, and its services may carry the
`recycle` activity.

The wire shape gains one field in this story: `sources`, the
full source list from S8.8 provenance (preferred source first).
Two honest limits, both recorded, not smoothed over:
- `data_source` is the preferred source (Google first) — the
  stable lookup key, not the sole origin of the place. The
  `sources` list names every source the place came from.
- `rating` / `review_count` are null for every row today: no
  dev.db row carries them. The fields are on the type so a rating
  can flow end to end once a source reports one.

#### Properties

##### id

```ts
id: number;
```

Defined in: [client/src/lib/types.ts:32](https://github.com/hwillGIT/boston-circular-economy/blob/c454a921594b0e9a6c3d5a71a7aa8244cd06d40d/client/src/lib/types.ts#L32)

##### data\_source\_id

```ts
data_source_id: string;
```

Defined in: [client/src/lib/types.ts:33](https://github.com/hwillGIT/boston-circular-economy/blob/c454a921594b0e9a6c3d5a71a7aa8244cd06d40d/client/src/lib/types.ts#L33)

##### data\_source

```ts
data_source: string;
```

Defined in: [client/src/lib/types.ts:34](https://github.com/hwillGIT/boston-circular-economy/blob/c454a921594b0e9a6c3d5a71a7aa8244cd06d40d/client/src/lib/types.ts#L34)

##### sources?

```ts
optional sources?: object[];
```

Defined in: [client/src/lib/types.ts:41](https://github.com/hwillGIT/boston-circular-economy/blob/c454a921594b0e9a6c3d5a71a7aa8244cd06d40d/client/src/lib/types.ts#L41)

Every source record this place came from (S8.8 provenance),
preferred source first, from the `location_sources` join
table. Optional: responses from a server built before S8.8
do not carry it.

###### data\_source

```ts
data_source: string;
```

###### data\_source\_id

```ts
data_source_id: string;
```

##### name

```ts
name: string;
```

Defined in: [client/src/lib/types.ts:42](https://github.com/hwillGIT/boston-circular-economy/blob/c454a921594b0e9a6c3d5a71a7aa8244cd06d40d/client/src/lib/types.ts#L42)

##### lat

```ts
lat: number;
```

Defined in: [client/src/lib/types.ts:43](https://github.com/hwillGIT/boston-circular-economy/blob/c454a921594b0e9a6c3d5a71a7aa8244cd06d40d/client/src/lib/types.ts#L43)

##### lon

```ts
lon: number;
```

Defined in: [client/src/lib/types.ts:44](https://github.com/hwillGIT/boston-circular-economy/blob/c454a921594b0e9a6c3d5a71a7aa8244cd06d40d/client/src/lib/types.ts#L44)

##### street?

```ts
optional street?: string;
```

Defined in: [client/src/lib/types.ts:45](https://github.com/hwillGIT/boston-circular-economy/blob/c454a921594b0e9a6c3d5a71a7aa8244cd06d40d/client/src/lib/types.ts#L45)

##### city?

```ts
optional city?: string;
```

Defined in: [client/src/lib/types.ts:46](https://github.com/hwillGIT/boston-circular-economy/blob/c454a921594b0e9a6c3d5a71a7aa8244cd06d40d/client/src/lib/types.ts#L46)

##### state?

```ts
optional state?: string;
```

Defined in: [client/src/lib/types.ts:47](https://github.com/hwillGIT/boston-circular-economy/blob/c454a921594b0e9a6c3d5a71a7aa8244cd06d40d/client/src/lib/types.ts#L47)

##### postcode?

```ts
optional postcode?: string;
```

Defined in: [client/src/lib/types.ts:48](https://github.com/hwillGIT/boston-circular-economy/blob/c454a921594b0e9a6c3d5a71a7aa8244cd06d40d/client/src/lib/types.ts#L48)

##### phone?

```ts
optional phone?: string;
```

Defined in: [client/src/lib/types.ts:49](https://github.com/hwillGIT/boston-circular-economy/blob/c454a921594b0e9a6c3d5a71a7aa8244cd06d40d/client/src/lib/types.ts#L49)

##### website?

```ts
optional website?: string;
```

Defined in: [client/src/lib/types.ts:50](https://github.com/hwillGIT/boston-circular-economy/blob/c454a921594b0e9a6c3d5a71a7aa8244cd06d40d/client/src/lib/types.ts#L50)

##### opening\_hours?

```ts
optional opening_hours?: string;
```

Defined in: [client/src/lib/types.ts:51](https://github.com/hwillGIT/boston-circular-economy/blob/c454a921594b0e9a6c3d5a71a7aa8244cd06d40d/client/src/lib/types.ts#L51)

##### rating?

```ts
optional rating?: number;
```

Defined in: [client/src/lib/types.ts:52](https://github.com/hwillGIT/boston-circular-economy/blob/c454a921594b0e9a6c3d5a71a7aa8244cd06d40d/client/src/lib/types.ts#L52)

##### review\_count?

```ts
optional review_count?: number;
```

Defined in: [client/src/lib/types.ts:53](https://github.com/hwillGIT/boston-circular-economy/blob/c454a921594b0e9a6c3d5a71a7aa8244cd06d40d/client/src/lib/types.ts#L53)

##### is\_active

```ts
is_active: number;
```

Defined in: [client/src/lib/types.ts:54](https://github.com/hwillGIT/boston-circular-economy/blob/c454a921594b0e9a6c3d5a71a7aa8244cd06d40d/client/src/lib/types.ts#L54)

##### created\_at

```ts
created_at: string;
```

Defined in: [client/src/lib/types.ts:55](https://github.com/hwillGIT/boston-circular-economy/blob/c454a921594b0e9a6c3d5a71a7aa8244cd06d40d/client/src/lib/types.ts#L55)

##### updated\_at

```ts
updated_at: string;
```

Defined in: [client/src/lib/types.ts:56](https://github.com/hwillGIT/boston-circular-economy/blob/c454a921594b0e9a6c3d5a71a7aa8244cd06d40d/client/src/lib/types.ts#L56)

##### last\_verified?

```ts
optional last_verified?: string;
```

Defined in: [client/src/lib/types.ts:57](https://github.com/hwillGIT/boston-circular-economy/blob/c454a921594b0e9a6c3d5a71a7aa8244cd06d40d/client/src/lib/types.ts#L57)

##### services?

```ts
optional services?: Service[];
```

Defined in: [client/src/lib/types.ts:59](https://github.com/hwillGIT/boston-circular-economy/blob/c454a921594b0e9a6c3d5a71a7aa8244cd06d40d/client/src/lib/types.ts#L59)

##### distance\_miles?

```ts
optional distance_miles?: number;
```

Defined in: [client/src/lib/types.ts:61](https://github.com/hwillGIT/boston-circular-economy/blob/c454a921594b0e9a6c3d5a71a7aa8244cd06d40d/client/src/lib/types.ts#L61)

Straight-line distance in miles from the search ZIP centre (S1.2); present on list responses sent with a ZIP code, with or without a radius (S3.1).

***

### Service

Defined in: [client/src/lib/types.ts:68](https://github.com/hwillGIT/boston-circular-economy/blob/c454a921594b0e9a6c3d5a71a7aa8244cd06d40d/client/src/lib/types.ts#L68)

Service record from the API

#### Properties

##### id

```ts
id: number;
```

Defined in: [client/src/lib/types.ts:69](https://github.com/hwillGIT/boston-circular-economy/blob/c454a921594b0e9a6c3d5a71a7aa8244cd06d40d/client/src/lib/types.ts#L69)

##### location\_id

```ts
location_id: number;
```

Defined in: [client/src/lib/types.ts:70](https://github.com/hwillGIT/boston-circular-economy/blob/c454a921594b0e9a6c3d5a71a7aa8244cd06d40d/client/src/lib/types.ts#L70)

##### activity

```ts
activity: string;
```

Defined in: [client/src/lib/types.ts:71](https://github.com/hwillGIT/boston-circular-economy/blob/c454a921594b0e9a6c3d5a71a7aa8244cd06d40d/client/src/lib/types.ts#L71)

##### item\_category

```ts
item_category: string;
```

Defined in: [client/src/lib/types.ts:72](https://github.com/hwillGIT/boston-circular-economy/blob/c454a921594b0e9a6c3d5a71a7aa8244cd06d40d/client/src/lib/types.ts#L72)

##### cost\_tier?

```ts
optional cost_tier?: string;
```

Defined in: [client/src/lib/types.ts:75](https://github.com/hwillGIT/boston-circular-economy/blob/c454a921594b0e9a6c3d5a71a7aa8244cd06d40d/client/src/lib/types.ts#L75)

Cost to the user (S4.7): 'free' | 'paid', or null when the activity
carries no cost. The server derives it from the activity.

##### description?

```ts
optional description?: string;
```

Defined in: [client/src/lib/types.ts:76](https://github.com/hwillGIT/boston-circular-economy/blob/c454a921594b0e9a6c3d5a71a7aa8244cd06d40d/client/src/lib/types.ts#L76)

***

### Location

Defined in: [client/src/lib/types.ts:142](https://github.com/hwillGIT/boston-circular-economy/blob/c454a921594b0e9a6c3d5a71a7aa8244cd06d40d/client/src/lib/types.ts#L142)

Normalized location for the UI (transformed from LocationRaw)

#### Properties

##### id

```ts
id: number;
```

Defined in: [client/src/lib/types.ts:143](https://github.com/hwillGIT/boston-circular-economy/blob/c454a921594b0e9a6c3d5a71a7aa8244cd06d40d/client/src/lib/types.ts#L143)

##### name

```ts
name: string;
```

Defined in: [client/src/lib/types.ts:144](https://github.com/hwillGIT/boston-circular-economy/blob/c454a921594b0e9a6c3d5a71a7aa8244cd06d40d/client/src/lib/types.ts#L144)

##### address

```ts
address: string;
```

Defined in: [client/src/lib/types.ts:145](https://github.com/hwillGIT/boston-circular-economy/blob/c454a921594b0e9a6c3d5a71a7aa8244cd06d40d/client/src/lib/types.ts#L145)

##### lat

```ts
lat: number;
```

Defined in: [client/src/lib/types.ts:146](https://github.com/hwillGIT/boston-circular-economy/blob/c454a921594b0e9a6c3d5a71a7aa8244cd06d40d/client/src/lib/types.ts#L146)

##### lng

```ts
lng: number;
```

Defined in: [client/src/lib/types.ts:147](https://github.com/hwillGIT/boston-circular-economy/blob/c454a921594b0e9a6c3d5a71a7aa8244cd06d40d/client/src/lib/types.ts#L147)

##### type

```ts
type: string;
```

Defined in: [client/src/lib/types.ts:148](https://github.com/hwillGIT/boston-circular-economy/blob/c454a921594b0e9a6c3d5a71a7aa8244cd06d40d/client/src/lib/types.ts#L148)

##### activities

```ts
activities: string[];
```

Defined in: [client/src/lib/types.ts:149](https://github.com/hwillGIT/boston-circular-economy/blob/c454a921594b0e9a6c3d5a71a7aa8244cd06d40d/client/src/lib/types.ts#L149)

##### cost\_tier?

```ts
optional cost_tier?: string;
```

Defined in: [client/src/lib/types.ts:150](https://github.com/hwillGIT/boston-circular-economy/blob/c454a921594b0e9a6c3d5a71a7aa8244cd06d40d/client/src/lib/types.ts#L150)

##### hours?

```ts
optional hours?: string;
```

Defined in: [client/src/lib/types.ts:151](https://github.com/hwillGIT/boston-circular-economy/blob/c454a921594b0e9a6c3d5a71a7aa8244cd06d40d/client/src/lib/types.ts#L151)

##### phone?

```ts
optional phone?: string;
```

Defined in: [client/src/lib/types.ts:152](https://github.com/hwillGIT/boston-circular-economy/blob/c454a921594b0e9a6c3d5a71a7aa8244cd06d40d/client/src/lib/types.ts#L152)

##### website?

```ts
optional website?: string;
```

Defined in: [client/src/lib/types.ts:153](https://github.com/hwillGIT/boston-circular-economy/blob/c454a921594b0e9a6c3d5a71a7aa8244cd06d40d/client/src/lib/types.ts#L153)

##### rating?

```ts
optional rating?: number;
```

Defined in: [client/src/lib/types.ts:154](https://github.com/hwillGIT/boston-circular-economy/blob/c454a921594b0e9a6c3d5a71a7aa8244cd06d40d/client/src/lib/types.ts#L154)

##### review\_count?

```ts
optional review_count?: number;
```

Defined in: [client/src/lib/types.ts:155](https://github.com/hwillGIT/boston-circular-economy/blob/c454a921594b0e9a6c3d5a71a7aa8244cd06d40d/client/src/lib/types.ts#L155)

##### description?

```ts
optional description?: string;
```

Defined in: [client/src/lib/types.ts:156](https://github.com/hwillGIT/boston-circular-economy/blob/c454a921594b0e9a6c3d5a71a7aa8244cd06d40d/client/src/lib/types.ts#L156)

##### features?

```ts
optional features?: string[];
```

Defined in: [client/src/lib/types.ts:157](https://github.com/hwillGIT/boston-circular-economy/blob/c454a921594b0e9a6c3d5a71a7aa8244cd06d40d/client/src/lib/types.ts#L157)

##### source?

```ts
optional source?: string;
```

Defined in: [client/src/lib/types.ts:158](https://github.com/hwillGIT/boston-circular-economy/blob/c454a921594b0e9a6c3d5a71a7aa8244cd06d40d/client/src/lib/types.ts#L158)

##### co2\_saved?

```ts
optional co2_saved?: number;
```

Defined in: [client/src/lib/types.ts:159](https://github.com/hwillGIT/boston-circular-economy/blob/c454a921594b0e9a6c3d5a71a7aa8244cd06d40d/client/src/lib/types.ts#L159)

##### credits?

```ts
optional credits?: number;
```

Defined in: [client/src/lib/types.ts:160](https://github.com/hwillGIT/boston-circular-economy/blob/c454a921594b0e9a6c3d5a71a7aa8244cd06d40d/client/src/lib/types.ts#L160)

##### helped\_count?

```ts
optional helped_count?: number;
```

Defined in: [client/src/lib/types.ts:161](https://github.com/hwillGIT/boston-circular-economy/blob/c454a921594b0e9a6c3d5a71a7aa8244cd06d40d/client/src/lib/types.ts#L161)

##### mbta\_line?

```ts
optional mbta_line?: string;
```

Defined in: [client/src/lib/types.ts:162](https://github.com/hwillGIT/boston-circular-economy/blob/c454a921594b0e9a6c3d5a71a7aa8244cd06d40d/client/src/lib/types.ts#L162)

##### mbta\_station?

```ts
optional mbta_station?: string;
```

Defined in: [client/src/lib/types.ts:163](https://github.com/hwillGIT/boston-circular-economy/blob/c454a921594b0e9a6c3d5a71a7aa8244cd06d40d/client/src/lib/types.ts#L163)

##### walk\_minutes?

```ts
optional walk_minutes?: number;
```

Defined in: [client/src/lib/types.ts:164](https://github.com/hwillGIT/boston-circular-economy/blob/c454a921594b0e9a6c3d5a71a7aa8244cd06d40d/client/src/lib/types.ts#L164)

##### material\_categories?

```ts
optional material_categories?: string[];
```

Defined in: [client/src/lib/types.ts:165](https://github.com/hwillGIT/boston-circular-economy/blob/c454a921594b0e9a6c3d5a71a7aa8244cd06d40d/client/src/lib/types.ts#L165)

##### services?

```ts
optional services?: Service[];
```

Defined in: [client/src/lib/types.ts:166](https://github.com/hwillGIT/boston-circular-economy/blob/c454a921594b0e9a6c3d5a71a7aa8244cd06d40d/client/src/lib/types.ts#L166)

##### last\_verified?

```ts
optional last_verified?: string;
```

Defined in: [client/src/lib/types.ts:167](https://github.com/hwillGIT/boston-circular-economy/blob/c454a921594b0e9a6c3d5a71a7aa8244cd06d40d/client/src/lib/types.ts#L167)

##### distanceMiles?

```ts
optional distanceMiles?: number;
```

Defined in: [client/src/lib/types.ts:169](https://github.com/hwillGIT/boston-circular-economy/blob/c454a921594b0e9a6c3d5a71a7aa8244cd06d40d/client/src/lib/types.ts#L169)

Straight-line distance in miles from the search ZIP centre (S1.2).

##### sources?

```ts
optional sources?: object[];
```

Defined in: [client/src/lib/types.ts:175](https://github.com/hwillGIT/boston-circular-economy/blob/c454a921594b0e9a6c3d5a71a7aa8244cd06d40d/client/src/lib/types.ts#L175)

Every source record this place came from (S8.8 provenance),
preferred source first — carried through from the store read
(S8.14), not dropped by normalization.

###### data\_source

```ts
data_source: string;
```

###### data\_source\_id

```ts
data_source_id: string;
```

***

### Activity

Defined in: [client/src/lib/types.ts:232](https://github.com/hwillGIT/boston-circular-economy/blob/c454a921594b0e9a6c3d5a71a7aa8244cd06d40d/client/src/lib/types.ts#L232)

An activity log entry

#### Properties

##### id

```ts
id: number;
```

Defined in: [client/src/lib/types.ts:233](https://github.com/hwillGIT/boston-circular-economy/blob/c454a921594b0e9a6c3d5a71a7aa8244cd06d40d/client/src/lib/types.ts#L233)

##### date

```ts
date: string;
```

Defined in: [client/src/lib/types.ts:234](https://github.com/hwillGIT/boston-circular-economy/blob/c454a921594b0e9a6c3d5a71a7aa8244cd06d40d/client/src/lib/types.ts#L234)

##### action

```ts
action: string;
```

Defined in: [client/src/lib/types.ts:235](https://github.com/hwillGIT/boston-circular-economy/blob/c454a921594b0e9a6c3d5a71a7aa8244cd06d40d/client/src/lib/types.ts#L235)

##### item

```ts
item: string;
```

Defined in: [client/src/lib/types.ts:236](https://github.com/hwillGIT/boston-circular-economy/blob/c454a921594b0e9a6c3d5a71a7aa8244cd06d40d/client/src/lib/types.ts#L236)

##### location\_id?

```ts
optional location_id?: number;
```

Defined in: [client/src/lib/types.ts:237](https://github.com/hwillGIT/boston-circular-economy/blob/c454a921594b0e9a6c3d5a71a7aa8244cd06d40d/client/src/lib/types.ts#L237)

##### location\_name?

```ts
optional location_name?: string;
```

Defined in: [client/src/lib/types.ts:238](https://github.com/hwillGIT/boston-circular-economy/blob/c454a921594b0e9a6c3d5a71a7aa8244cd06d40d/client/src/lib/types.ts#L238)

##### co2\_saved

```ts
co2_saved: number;
```

Defined in: [client/src/lib/types.ts:239](https://github.com/hwillGIT/boston-circular-economy/blob/c454a921594b0e9a6c3d5a71a7aa8244cd06d40d/client/src/lib/types.ts#L239)

##### savings

```ts
savings: number;
```

Defined in: [client/src/lib/types.ts:240](https://github.com/hwillGIT/boston-circular-economy/blob/c454a921594b0e9a6c3d5a71a7aa8244cd06d40d/client/src/lib/types.ts#L240)

##### credits

```ts
credits: number;
```

Defined in: [client/src/lib/types.ts:241](https://github.com/hwillGIT/boston-circular-economy/blob/c454a921594b0e9a6c3d5a71a7aa8244cd06d40d/client/src/lib/types.ts#L241)

##### notes?

```ts
optional notes?: string;
```

Defined in: [client/src/lib/types.ts:242](https://github.com/hwillGIT/boston-circular-economy/blob/c454a921594b0e9a6c3d5a71a7aa8244cd06d40d/client/src/lib/types.ts#L242)

***

### ImpactStats

Defined in: [client/src/lib/types.ts:246](https://github.com/hwillGIT/boston-circular-economy/blob/c454a921594b0e9a6c3d5a71a7aa8244cd06d40d/client/src/lib/types.ts#L246)

Aggregated impact statistics

#### Properties

##### items\_diverted

```ts
items_diverted: number;
```

Defined in: [client/src/lib/types.ts:247](https://github.com/hwillGIT/boston-circular-economy/blob/c454a921594b0e9a6c3d5a71a7aa8244cd06d40d/client/src/lib/types.ts#L247)

##### co2\_prevented

```ts
co2_prevented: number;
```

Defined in: [client/src/lib/types.ts:248](https://github.com/hwillGIT/boston-circular-economy/blob/c454a921594b0e9a6c3d5a71a7aa8244cd06d40d/client/src/lib/types.ts#L248)

##### money\_saved

```ts
money_saved: number;
```

Defined in: [client/src/lib/types.ts:249](https://github.com/hwillGIT/boston-circular-economy/blob/c454a921594b0e9a6c3d5a71a7aa8244cd06d40d/client/src/lib/types.ts#L249)

##### credits\_earned

```ts
credits_earned: number;
```

Defined in: [client/src/lib/types.ts:250](https://github.com/hwillGIT/boston-circular-economy/blob/c454a921594b0e9a6c3d5a71a7aa8244cd06d40d/client/src/lib/types.ts#L250)

***

### MBTALine

Defined in: [client/src/lib/types.ts:254](https://github.com/hwillGIT/boston-circular-economy/blob/c454a921594b0e9a6c3d5a71a7aa8244cd06d40d/client/src/lib/types.ts#L254)

MBTA transit line filter option

#### Properties

##### key

```ts
key: string;
```

Defined in: [client/src/lib/types.ts:255](https://github.com/hwillGIT/boston-circular-economy/blob/c454a921594b0e9a6c3d5a71a7aa8244cd06d40d/client/src/lib/types.ts#L255)

##### label

```ts
label: string;
```

Defined in: [client/src/lib/types.ts:256](https://github.com/hwillGIT/boston-circular-economy/blob/c454a921594b0e9a6c3d5a71a7aa8244cd06d40d/client/src/lib/types.ts#L256)

##### color

```ts
color: string;
```

Defined in: [client/src/lib/types.ts:257](https://github.com/hwillGIT/boston-circular-economy/blob/c454a921594b0e9a6c3d5a71a7aa8244cd06d40d/client/src/lib/types.ts#L257)

## Type Aliases

### LocationRaw

```ts
type LocationRaw = MergedLocation;
```

Defined in: [client/src/lib/types.ts:65](https://github.com/hwillGIT/boston-circular-economy/blob/c454a921594b0e9a6c3d5a71a7aa8244cd06d40d/client/src/lib/types.ts#L65)

Raw location record from the API — the old name for MergedLocation, kept so existing imports keep working.

***

### CostKind

```ts
type CostKind = "free" | "paid" | "mixed" | "unknown";
```

Defined in: [client/src/lib/types.ts:82](https://github.com/hwillGIT/boston-circular-economy/blob/c454a921594b0e9a6c3d5a71a7aa8244cd06d40d/client/src/lib/types.ts#L82)

What a provider costs, from all of its services at once (S4.7).
'mixed' means some services are free and some are paid — one colour
cannot say that, so the marker shows both.

## Variables

### MBTA\_LINES

```ts
const MBTA_LINES: MBTALine[];
```

Defined in: [client/src/lib/types.ts:260](https://github.com/hwillGIT/boston-circular-economy/blob/c454a921594b0e9a6c3d5a71a7aa8244cd06d40d/client/src/lib/types.ts#L260)

***

### MARKER\_COLORS

```ts
const MARKER_COLORS: Record<string, string>;
```

Defined in: [client/src/lib/types.ts:275](https://github.com/hwillGIT/boston-circular-economy/blob/c454a921594b0e9a6c3d5a71a7aa8244cd06d40d/client/src/lib/types.ts#L275)

Map marker colour by location type (S4.7). The colours are cost:
green is free, blue is paid, grey is cost to confirm. 'mixed' is not
a third colour — it is half green and half blue, so the dot itself
shows both costs and the meaning never rests on hue alone. Clusters
stay Fleet Charles Blue: a cluster groups providers of different
costs, so no cost colour would be true of it.

***

### MARKER\_LABELS

```ts
const MARKER_LABELS: Record<string, string>;
```

Defined in: [client/src/lib/types.ts:289](https://github.com/hwillGIT/boston-circular-economy/blob/c454a921594b0e9a6c3d5a71a7aa8244cd06d40d/client/src/lib/types.ts#L289)

Map marker labels for the legend (S4.7). Plain cost words, the same
words the results list uses for its cost groups (Free / Paid / Cost
to confirm) — "Paid / Professional" is gone, because the data holds
cost, not a provider kind, and a paid thrift shop is not a
professional repair service.

***

### ACTIVITY\_LABELS

```ts
const ACTIVITY_LABELS: Record<string, string>;
```

Defined in: [client/src/lib/types.ts:302](https://github.com/hwillGIT/boston-circular-economy/blob/c454a921594b0e9a6c3d5a71a7aa8244cd06d40d/client/src/lib/types.ts#L302)

Plain-words names for the service activities in the data, for
spoken announcements (S4.6, Issue #74): the stored values are
machine words like `repair_paid`, which a screen reader would read
as written. Unknown values fall back to the same words with the
underscores read as spaces.

***

### COST\_GROUP\_WORDS

```ts
const COST_GROUP_WORDS: Record<string, string>;
```

Defined in: [client/src/lib/types.ts:323](https://github.com/hwillGIT/boston-circular-economy/blob/c454a921594b0e9a6c3d5a71a7aa8244cd06d40d/client/src/lib/types.ts#L323)

Plain-words cost words for the results cost groups, for marker
announcements on the results map (S4.7): the marker there colours by
the option's cost group, so it announces that group's cost word.

## Functions

### tierForActivity()

```ts
function tierForActivity(activity): "free" | "paid";
```

Defined in: [client/src/lib/types.ts:89](https://github.com/hwillGIT/boston-circular-economy/blob/c454a921594b0e9a6c3d5a71a7aa8244cd06d40d/client/src/lib/types.ts#L89)

Cost of one activity, from the activity name alone. This mirrors the
server's `cost_tier` derivation in `server/src/db/migrations.ts` and
is only a fallback for responses that carry no `cost_tier` — the DB
value wins whenever it is present. Unknown activities return
undefined, which reads as "cost to confirm", never as free or paid.

#### Parameters

##### activity

`string`

#### Returns

`"free"` \| `"paid"`

***

### costKindForServices()

```ts
function costKindForServices(services): CostKind;
```

Defined in: [client/src/lib/types.ts:104](https://github.com/hwillGIT/boston-circular-economy/blob/c454a921594b0e9a6c3d5a71a7aa8244cd06d40d/client/src/lib/types.ts#L104)

Cost kind of a set of services: free when every priced service is
free, paid when every priced service is paid, mixed when both appear,
unknown when no service carries a cost — or when any service's cost
is unknown. The last clause is strict on purpose: the results page
already promises "we will not label an unknown price as free", so a
set with one unpriced service is never called free, even when the
rest are. In the current data every service carries a tier, so no
location changes kind on this clause.

#### Parameters

##### services

[`Service`](#service)[]

#### Returns

[`CostKind`](#costkind)

***

### formatLastVerified()

```ts
function formatLastVerified(lastVerified): string;
```

Defined in: [client/src/lib/types.ts:130](https://github.com/hwillGIT/boston-circular-economy/blob/c454a921594b0e9a6c3d5a71a7aa8244cd06d40d/client/src/lib/types.ts#L130)

Display text for a provider's verification date (S8.2). The line is
always shown on provider detail — a listing with no date says so
instead of hiding the line, so the reader can tell the date is
missing rather than wonder whether the page failed to load it.

A dated listing shows the plain calendar date ("October 14, 2020"),
never a relative age ("5 years ago"): a relative age goes stale
between visits and needs a reference date to mean anything, while
the plain date is exact and lets the reader judge freshness. Old
dates stay visible as they are — an old date is a fact about the
listing, not a reason to hide it. A value that is not a date at all
is shown as stored, never dropped.

#### Parameters

##### lastVerified

`string`

#### Returns

`string`

***

### normalizeLocation()

```ts
function normalizeLocation(raw): Location;
```

Defined in: [client/src/lib/types.ts:179](https://github.com/hwillGIT/boston-circular-economy/blob/c454a921594b0e9a6c3d5a71a7aa8244cd06d40d/client/src/lib/types.ts#L179)

Transform a merged API location to the UI location type

#### Parameters

##### raw

[`MergedLocation`](#mergedlocation)

#### Returns

[`Location`](#location)

***

### serviceText()

```ts
function serviceText(activities, type): string;
```

Defined in: [client/src/lib/types.ts:333](https://github.com/hwillGIT/boston-circular-economy/blob/c454a921594b0e9a6c3d5a71a7aa8244cd06d40d/client/src/lib/types.ts#L333)

Plain-words service text for one provider: its activities, then
its cost word when no activity already says it. This is the service
half of a marker announcement (S4.6): "Goodwill — donation
drop-off, free".

#### Parameters

##### activities

`string`[]

##### type

`string`

#### Returns

`string`
