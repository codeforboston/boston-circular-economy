[**Boston Circular Economy — API Reference**](../../../README.md)

***

[Boston Circular Economy — API Reference](../../../modules.md) / client/src/lib/streaks

# client/src/lib/streaks

## Interfaces

### Client

#### StreakData

Defined in: [client/src/lib/streaks.ts:5](https://github.com/hwillGIT/boston-circular-economy/blob/c454a921594b0e9a6c3d5a71a7aa8244cd06d40d/client/src/lib/streaks.ts#L5)

Represents the user's activity streak data over time.

##### Properties

###### currentStreak

```ts
currentStreak: number;
```

Defined in: [client/src/lib/streaks.ts:6](https://github.com/hwillGIT/boston-circular-economy/blob/c454a921594b0e9a6c3d5a71a7aa8244cd06d40d/client/src/lib/streaks.ts#L6)

###### longestStreak

```ts
longestStreak: number;
```

Defined in: [client/src/lib/streaks.ts:7](https://github.com/hwillGIT/boston-circular-economy/blob/c454a921594b0e9a6c3d5a71a7aa8244cd06d40d/client/src/lib/streaks.ts#L7)

###### lastActiveWeek

```ts
lastActiveWeek: string;
```

Defined in: [client/src/lib/streaks.ts:8](https://github.com/hwillGIT/boston-circular-economy/blob/c454a921594b0e9a6c3d5a71a7aa8244cd06d40d/client/src/lib/streaks.ts#L8)

###### weeklyHistory

```ts
weeklyHistory: string[];
```

Defined in: [client/src/lib/streaks.ts:9](https://github.com/hwillGIT/boston-circular-economy/blob/c454a921594b0e9a6c3d5a71a7aa8244cd06d40d/client/src/lib/streaks.ts#L9)

## Functions

### Client

#### getCurrentWeek()

```ts
function getCurrentWeek(): string;
```

Defined in: [client/src/lib/streaks.ts:21](https://github.com/hwillGIT/boston-circular-economy/blob/c454a921594b0e9a6c3d5a71a7aa8244cd06d40d/client/src/lib/streaks.ts#L21)

Calculates the current week formatted as a YYYY-Www string.

##### Returns

`string`

The ISO-like week string for the current date (e.g., "2026-W30").

##### Example

```ts
const week = getCurrentWeek();
```

***

#### getStreakData()

```ts
function getStreakData(): StreakData;
```

Defined in: [client/src/lib/streaks.ts:36](https://github.com/hwillGIT/boston-circular-economy/blob/c454a921594b0e9a6c3d5a71a7aa8244cd06d40d/client/src/lib/streaks.ts#L36)

Retrieves the user's streak data from local storage.

##### Returns

[`StreakData`](#streakdata)

The parsed streak data, or a default initialized object if not found.

##### Example

```ts
const streak = getStreakData();
```

***

#### recordActivity()

```ts
function recordActivity(): StreakData;
```

Defined in: [client/src/lib/streaks.ts:58](https://github.com/hwillGIT/boston-circular-economy/blob/c454a921594b0e9a6c3d5a71a7aa8244cd06d40d/client/src/lib/streaks.ts#L58)

Records an activity for the current week, updating and saving streak data.
Extends the current streak if consecutive, or resets it if a week was missed.

##### Returns

[`StreakData`](#streakdata)

The newly updated streak data.

##### See

getStreakData

##### Example

```ts
const updatedStreak = recordActivity();
```
