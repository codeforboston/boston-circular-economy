[**Boston Circular Economy — API Reference**](../../../README.md)

***

[Boston Circular Economy — API Reference](../../../modules.md) / client/src/lib/mbta

# client/src/lib/mbta

Module mbta.ts. Exports: NearestStation, findNearestStation, getNearbyLines.

## Interfaces

### NearestStation

Defined in: [client/src/lib/mbta.ts:121](https://github.com/hwillGIT/boston-circular-economy/blob/c454a921594b0e9a6c3d5a71a7aa8244cd06d40d/client/src/lib/mbta.ts#L121)

#### Properties

##### name

```ts
name: string;
```

Defined in: [client/src/lib/mbta.ts:122](https://github.com/hwillGIT/boston-circular-economy/blob/c454a921594b0e9a6c3d5a71a7aa8244cd06d40d/client/src/lib/mbta.ts#L122)

##### line

```ts
line: string;
```

Defined in: [client/src/lib/mbta.ts:123](https://github.com/hwillGIT/boston-circular-economy/blob/c454a921594b0e9a6c3d5a71a7aa8244cd06d40d/client/src/lib/mbta.ts#L123)

##### distanceM

```ts
distanceM: number;
```

Defined in: [client/src/lib/mbta.ts:124](https://github.com/hwillGIT/boston-circular-economy/blob/c454a921594b0e9a6c3d5a71a7aa8244cd06d40d/client/src/lib/mbta.ts#L124)

##### walkMinutes

```ts
walkMinutes: number;
```

Defined in: [client/src/lib/mbta.ts:125](https://github.com/hwillGIT/boston-circular-economy/blob/c454a921594b0e9a6c3d5a71a7aa8244cd06d40d/client/src/lib/mbta.ts#L125)

## Functions

### findNearestStation()

```ts
function findNearestStation(lat, lng): NearestStation;
```

Defined in: [client/src/lib/mbta.ts:129](https://github.com/hwillGIT/boston-circular-economy/blob/c454a921594b0e9a6c3d5a71a7aa8244cd06d40d/client/src/lib/mbta.ts#L129)

Find the nearest MBTA station to a location

#### Parameters

##### lat

`number`

##### lng

`number`

#### Returns

[`NearestStation`](#neareststation)

***

### getNearbyLines()

```ts
function getNearbyLines(lat, lng): string[];
```

Defined in: [client/src/lib/mbta.ts:148](https://github.com/hwillGIT/boston-circular-economy/blob/c454a921594b0e9a6c3d5a71a7aa8244cd06d40d/client/src/lib/mbta.ts#L148)

Get all lines a location is near (within radius)

#### Parameters

##### lat

`number`

##### lng

`number`

#### Returns

`string`[]
