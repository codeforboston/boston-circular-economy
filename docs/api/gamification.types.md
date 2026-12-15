[**Boston Circular Economy — API Reference**](README.md)

***

[Boston Circular Economy — API Reference](modules.md) / gamification.types

# gamification.types

Gamification Domain Types

## Interfaces

### Types

#### UserStats

Defined in: [client/src/lib/types/gamification.types.ts:10](https://github.com/hwillGIT/boston-circular-economy/blob/c454a921594b0e9a6c3d5a71a7aa8244cd06d40d/client/src/lib/types/gamification.types.ts#L10)

Aggregated statistics and impact metrics for a specific user.

##### Properties

###### totalActivities

```ts
totalActivities: number;
```

Defined in: [client/src/lib/types/gamification.types.ts:11](https://github.com/hwillGIT/boston-circular-economy/blob/c454a921594b0e9a6c3d5a71a7aa8244cd06d40d/client/src/lib/types/gamification.types.ts#L11)

###### totalCo2Saved

```ts
totalCo2Saved: number;
```

Defined in: [client/src/lib/types/gamification.types.ts:12](https://github.com/hwillGIT/boston-circular-economy/blob/c454a921594b0e9a6c3d5a71a7aa8244cd06d40d/client/src/lib/types/gamification.types.ts#L12)

###### totalCredits

```ts
totalCredits: number;
```

Defined in: [client/src/lib/types/gamification.types.ts:13](https://github.com/hwillGIT/boston-circular-economy/blob/c454a921594b0e9a6c3d5a71a7aa8244cd06d40d/client/src/lib/types/gamification.types.ts#L13)

###### totalSavings

```ts
totalSavings: number;
```

Defined in: [client/src/lib/types/gamification.types.ts:14](https://github.com/hwillGIT/boston-circular-economy/blob/c454a921594b0e9a6c3d5a71a7aa8244cd06d40d/client/src/lib/types/gamification.types.ts#L14)

###### totalKudosGiven

```ts
totalKudosGiven: number;
```

Defined in: [client/src/lib/types/gamification.types.ts:15](https://github.com/hwillGIT/boston-circular-economy/blob/c454a921594b0e9a6c3d5a71a7aa8244cd06d40d/client/src/lib/types/gamification.types.ts#L15)

###### totalKudosReceived

```ts
totalKudosReceived: number;
```

Defined in: [client/src/lib/types/gamification.types.ts:16](https://github.com/hwillGIT/boston-circular-economy/blob/c454a921594b0e9a6c3d5a71a7aa8244cd06d40d/client/src/lib/types/gamification.types.ts#L16)

###### totalEndorsements

```ts
totalEndorsements: number;
```

Defined in: [client/src/lib/types/gamification.types.ts:17](https://github.com/hwillGIT/boston-circular-economy/blob/c454a921594b0e9a6c3d5a71a7aa8244cd06d40d/client/src/lib/types/gamification.types.ts#L17)

###### activeSince

```ts
activeSince: string;
```

Defined in: [client/src/lib/types/gamification.types.ts:18](https://github.com/hwillGIT/boston-circular-economy/blob/c454a921594b0e9a6c3d5a71a7aa8244cd06d40d/client/src/lib/types/gamification.types.ts#L18)

###### topCategory

```ts
topCategory: string;
```

Defined in: [client/src/lib/types/gamification.types.ts:19](https://github.com/hwillGIT/boston-circular-economy/blob/c454a921594b0e9a6c3d5a71a7aa8244cd06d40d/client/src/lib/types/gamification.types.ts#L19)

***

#### UserBadge

Defined in: [client/src/lib/types/gamification.types.ts:26](https://github.com/hwillGIT/boston-circular-economy/blob/c454a921594b0e9a6c3d5a71a7aa8244cd06d40d/client/src/lib/types/gamification.types.ts#L26)

Represents a gamification badge earned by a user.

##### Properties

###### id

```ts
id: string;
```

Defined in: [client/src/lib/types/gamification.types.ts:27](https://github.com/hwillGIT/boston-circular-economy/blob/c454a921594b0e9a6c3d5a71a7aa8244cd06d40d/client/src/lib/types/gamification.types.ts#L27)

###### name

```ts
name: string;
```

Defined in: [client/src/lib/types/gamification.types.ts:28](https://github.com/hwillGIT/boston-circular-economy/blob/c454a921594b0e9a6c3d5a71a7aa8244cd06d40d/client/src/lib/types/gamification.types.ts#L28)

###### emoji

```ts
emoji: string;
```

Defined in: [client/src/lib/types/gamification.types.ts:29](https://github.com/hwillGIT/boston-circular-economy/blob/c454a921594b0e9a6c3d5a71a7aa8244cd06d40d/client/src/lib/types/gamification.types.ts#L29)

###### description

```ts
description: string;
```

Defined in: [client/src/lib/types/gamification.types.ts:30](https://github.com/hwillGIT/boston-circular-economy/blob/c454a921594b0e9a6c3d5a71a7aa8244cd06d40d/client/src/lib/types/gamification.types.ts#L30)

###### earnedAt

```ts
earnedAt: string;
```

Defined in: [client/src/lib/types/gamification.types.ts:31](https://github.com/hwillGIT/boston-circular-economy/blob/c454a921594b0e9a6c3d5a71a7aa8244cd06d40d/client/src/lib/types/gamification.types.ts#L31)

***

#### UserStreak

Defined in: [client/src/lib/types/gamification.types.ts:38](https://github.com/hwillGIT/boston-circular-economy/blob/c454a921594b0e9a6c3d5a71a7aa8244cd06d40d/client/src/lib/types/gamification.types.ts#L38)

Tracks a user's current and longest activity streaks in weeks.

##### Properties

###### currentWeeks

```ts
currentWeeks: number;
```

Defined in: [client/src/lib/types/gamification.types.ts:39](https://github.com/hwillGIT/boston-circular-economy/blob/c454a921594b0e9a6c3d5a71a7aa8244cd06d40d/client/src/lib/types/gamification.types.ts#L39)

###### longestWeeks

```ts
longestWeeks: number;
```

Defined in: [client/src/lib/types/gamification.types.ts:40](https://github.com/hwillGIT/boston-circular-economy/blob/c454a921594b0e9a6c3d5a71a7aa8244cd06d40d/client/src/lib/types/gamification.types.ts#L40)

###### lastActivityDate

```ts
lastActivityDate: string;
```

Defined in: [client/src/lib/types/gamification.types.ts:41](https://github.com/hwillGIT/boston-circular-economy/blob/c454a921594b0e9a6c3d5a71a7aa8244cd06d40d/client/src/lib/types/gamification.types.ts#L41)

###### freezesRemaining

```ts
freezesRemaining: number;
```

Defined in: [client/src/lib/types/gamification.types.ts:42](https://github.com/hwillGIT/boston-circular-economy/blob/c454a921594b0e9a6c3d5a71a7aa8244cd06d40d/client/src/lib/types/gamification.types.ts#L42)

***

#### UserTier

Defined in: [client/src/lib/types/gamification.types.ts:55](https://github.com/hwillGIT/boston-circular-economy/blob/c454a921594b0e9a6c3d5a71a7aa8244cd06d40d/client/src/lib/types/gamification.types.ts#L55)

Represents a user's current tier status and progress towards the next tier.

##### Properties

###### current

```ts
current: TierLevel;
```

Defined in: [client/src/lib/types/gamification.types.ts:56](https://github.com/hwillGIT/boston-circular-economy/blob/c454a921594b0e9a6c3d5a71a7aa8244cd06d40d/client/src/lib/types/gamification.types.ts#L56)

###### label

```ts
label: string;
```

Defined in: [client/src/lib/types/gamification.types.ts:57](https://github.com/hwillGIT/boston-circular-economy/blob/c454a921594b0e9a6c3d5a71a7aa8244cd06d40d/client/src/lib/types/gamification.types.ts#L57)

###### emoji

```ts
emoji: string;
```

Defined in: [client/src/lib/types/gamification.types.ts:58](https://github.com/hwillGIT/boston-circular-economy/blob/c454a921594b0e9a6c3d5a71a7aa8244cd06d40d/client/src/lib/types/gamification.types.ts#L58)

###### nextTier

```ts
nextTier: TierLevel;
```

Defined in: [client/src/lib/types/gamification.types.ts:59](https://github.com/hwillGIT/boston-circular-economy/blob/c454a921594b0e9a6c3d5a71a7aa8244cd06d40d/client/src/lib/types/gamification.types.ts#L59)

###### progressPercent

```ts
progressPercent: number;
```

Defined in: [client/src/lib/types/gamification.types.ts:60](https://github.com/hwillGIT/boston-circular-economy/blob/c454a921594b0e9a6c3d5a71a7aa8244cd06d40d/client/src/lib/types/gamification.types.ts#L60)

###### creditsToNext

```ts
creditsToNext: number;
```

Defined in: [client/src/lib/types/gamification.types.ts:61](https://github.com/hwillGIT/boston-circular-economy/blob/c454a921594b0e9a6c3d5a71a7aa8244cd06d40d/client/src/lib/types/gamification.types.ts#L61)

## Type Aliases

### Types

#### TierLevel

```ts
type TierLevel = "seedling" | "sprout" | "tree" | "forest";
```

Defined in: [client/src/lib/types/gamification.types.ts:49](https://github.com/hwillGIT/boston-circular-economy/blob/c454a921594b0e9a6c3d5a71a7aa8244cd06d40d/client/src/lib/types/gamification.types.ts#L49)

Represents the progressive tier levels users can achieve through activity.

## Variables

### Types

#### TIER\_CONFIG

```ts
const TIER_CONFIG: Record<TierLevel, {
  label: string;
  emoji: string;
  minCredits: number;
}>;
```

Defined in: [client/src/lib/types/gamification.types.ts:68](https://github.com/hwillGIT/boston-circular-economy/blob/c454a921594b0e9a6c3d5a71a7aa8244cd06d40d/client/src/lib/types/gamification.types.ts#L68)

Configuration mapping each TierLevel to its display properties and credit threshold.

## Functions

### Types

#### computeTier()

```ts
function computeTier(totalCredits): UserTier;
```

Defined in: [client/src/lib/types/gamification.types.ts:84](https://github.com/hwillGIT/boston-circular-economy/blob/c454a921594b0e9a6c3d5a71a7aa8244cd06d40d/client/src/lib/types/gamification.types.ts#L84)

Computes a user's current tier and progress based on their total earned credits.

##### Parameters

###### totalCredits

`number`

The user's total accumulated credits.

##### Returns

[`UserTier`](#usertier)

The user's computed tier and progress details.

##### Example

```ts
const tierInfo = computeTier(150);
```
