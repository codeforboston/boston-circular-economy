[**Boston Circular Economy — API Reference**](../../../README.md)

***

[Boston Circular Economy — API Reference](../../../modules.md) / client/src/lib/eventFormat

# client/src/lib/eventFormat

## Functions

### formatEventDate()

```ts
function formatEventDate(date): string;
```

Defined in: client/src/lib/eventFormat.ts:16

"2026-11-22" -> "Sunday, November 22, 2026"; null -> null.

#### Parameters

##### date

`string`

#### Returns

`string`

***

### formatEventDateShort()

```ts
function formatEventDateShort(date): object;
```

Defined in: client/src/lib/eventFormat.ts:32

"2026-11-22" -> "Nov 22" for the list date block; null -> null.

#### Parameters

##### date

`string`

#### Returns

`object`

##### month

```ts
month: string;
```

##### day

```ts
day: string;
```

***

### formatEventTime()

```ts
function formatEventTime(time): string;
```

Defined in: client/src/lib/eventFormat.ts:46

"14:30" -> "2:30 PM"; null -> null.

#### Parameters

##### time

`string`

#### Returns

`string`

***

### formatEventTimeRange()

```ts
function formatEventTimeRange(startTime, endTime): string;
```

Defined in: client/src/lib/eventFormat.ts:59

"10:00" + "14:00" -> "10:00 AM – 2:00 PM"; missing ends -> null.

#### Parameters

##### startTime

`string`

##### endTime

`string`

#### Returns

`string`

***

### formatVenue()

```ts
function formatVenue(event): string;
```

Defined in: client/src/lib/eventFormat.ts:70

Venue + address as one line; null when no venue is listed.

#### Parameters

##### event

[`EventItem`](../../../api/events.md#eventitem)

#### Returns

`string`

***

### entryRequirement()

```ts
function entryRequirement(event): string;
```

Defined in: client/src/lib/eventFormat.ts:82

The entry requirement in plain words: what a visitor must do to
get in. Booking unknown stays unknown — it is not guessed.

#### Parameters

##### event

[`EventItem`](../../../api/events.md#eventitem)

#### Returns

`string`

## References

### EventItem

Re-exports [EventItem](../../../api/events.md#eventitem)
