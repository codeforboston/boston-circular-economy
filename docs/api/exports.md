[**Boston Circular Economy — API Reference**](README.md)

***

[Boston Circular Economy — API Reference](modules.md) / exports

# exports

Client-side export helpers for the impact dashboard.
CSV is generated in-browser and downloaded; PDF uses a branded
print view so the browser's native "Save as PDF" produces the file.

## Functions

### exportCsv()

```ts
function exportCsv(activities, rangeKey): void;
```

Defined in: [client/src/lib/exports.ts:21](https://github.com/hwillGIT/boston-circular-economy/blob/c454a921594b0e9a6c3d5a71a7aa8244cd06d40d/client/src/lib/exports.ts#L21)

Download the given activities as a CSV file.

#### Parameters

##### activities

[`Activity`](client/src/lib/types.md#activity-1)[]

Activities to export (already filtered by date range).

##### rangeKey

`string`

Date-range key used in the filename (e.g. "30d").

#### Returns

`void`

***

### exportPdf()

```ts
function exportPdf(
   activities, 
   stats, 
   rangeLabel, 
   userName?): void;
```

Defined in: [client/src/lib/exports.ts:62](https://github.com/hwillGIT/boston-circular-economy/blob/c454a921594b0e9a6c3d5a71a7aa8244cd06d40d/client/src/lib/exports.ts#L62)

Open a branded, print-ready impact summary in a new window and trigger
the browser print dialog so the user can save it as a PDF.

#### Parameters

##### activities

[`Activity`](client/src/lib/types.md#activity-1)[]

Activities in the selected range.

##### stats

[`ImpactStats`](client/src/lib/types.md#impactstats)

Aggregated impact stats for the selected range.

##### rangeLabel

`string`

Human label for the range (e.g. "Last 30 Days").

##### userName?

`string`

Display name for the report header, if known.

#### Returns

`void`
