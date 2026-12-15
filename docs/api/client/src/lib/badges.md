[**Boston Circular Economy — API Reference**](../../../README.md)

***

[Boston Circular Economy — API Reference](../../../modules.md) / client/src/lib/badges

# client/src/lib/badges

Module badges.ts. Exports: Badge, BADGES, getEarnedBadges, getNextBadge.

## Interfaces

### Client

#### Badge

Defined in: [client/src/lib/badges.ts:13](https://github.com/hwillGIT/boston-circular-economy/blob/c454a921594b0e9a6c3d5a71a7aa8244cd06d40d/client/src/lib/badges.ts#L13)

Represents an achievable badge for user gamification.

##### Properties

###### id

```ts
id: string;
```

Defined in: [client/src/lib/badges.ts:14](https://github.com/hwillGIT/boston-circular-economy/blob/c454a921594b0e9a6c3d5a71a7aa8244cd06d40d/client/src/lib/badges.ts#L14)

###### name

```ts
name: string;
```

Defined in: [client/src/lib/badges.ts:15](https://github.com/hwillGIT/boston-circular-economy/blob/c454a921594b0e9a6c3d5a71a7aa8244cd06d40d/client/src/lib/badges.ts#L15)

###### description

```ts
description: string;
```

Defined in: [client/src/lib/badges.ts:16](https://github.com/hwillGIT/boston-circular-economy/blob/c454a921594b0e9a6c3d5a71a7aa8244cd06d40d/client/src/lib/badges.ts#L16)

###### emoji

```ts
emoji: string;
```

Defined in: [client/src/lib/badges.ts:17](https://github.com/hwillGIT/boston-circular-economy/blob/c454a921594b0e9a6c3d5a71a7aa8244cd06d40d/client/src/lib/badges.ts#L17)

###### threshold

```ts
threshold: number;
```

Defined in: [client/src/lib/badges.ts:18](https://github.com/hwillGIT/boston-circular-economy/blob/c454a921594b0e9a6c3d5a71a7aa8244cd06d40d/client/src/lib/badges.ts#L18)

###### category

```ts
category: "items" | "streak" | "co2" | "special";
```

Defined in: [client/src/lib/badges.ts:19](https://github.com/hwillGIT/boston-circular-economy/blob/c454a921594b0e9a6c3d5a71a7aa8244cd06d40d/client/src/lib/badges.ts#L19)

## Variables

### Client

#### BADGES

```ts
const BADGES: Badge[];
```

Defined in: [client/src/lib/badges.ts:26](https://github.com/hwillGIT/boston-circular-economy/blob/c454a921594b0e9a6c3d5a71a7aa8244cd06d40d/client/src/lib/badges.ts#L26)

List of all available badges in the system with their thresholds and categories.

## Functions

### Client

#### getEarnedBadges()

```ts
function getEarnedBadges(
   items, 
   co2, 
   repairs): string[];
```

Defined in: [client/src/lib/badges.ts:120](https://github.com/hwillGIT/boston-circular-economy/blob/c454a921594b0e9a6c3d5a71a7aa8244cd06d40d/client/src/lib/badges.ts#L120)

Calculates which badges a user has earned based on their activity totals.

##### Parameters

###### items

`number`

Total items diverted by the user.

###### co2

`number`

Total CO2 prevented by the user in kg.

###### repairs

`number`

Total repair actions logged by the user.

##### Returns

`string`[]

An array of earned badge IDs.

##### See

BADGES

##### Example

```ts
const earned = getEarnedBadges(10, 55, 1);
```

***

#### getNextBadge()

```ts
function getNextBadge(
   items, 
   co2, 
   repairs): object;
```

Defined in: [client/src/lib/badges.ts:149](https://github.com/hwillGIT/boston-circular-economy/blob/c454a921594b0e9a6c3d5a71a7aa8244cd06d40d/client/src/lib/badges.ts#L149)

Determines the next closest badge a user can earn based on their current progress.

##### Parameters

###### items

`number`

Total items diverted by the user.

###### co2

`number`

Total CO2 prevented by the user in kg.

###### repairs

`number`

Total repair actions logged by the user.

##### Returns

`object`

The closest unearned badge with progress details, or null if all badges are earned.

###### badge

```ts
badge: Badge;
```

###### progress

```ts
progress: number;
```

###### total

```ts
total: number;
```

##### See

getEarnedBadges

##### Example

```ts
const next = getNextBadge(10, 55, 1);
```
