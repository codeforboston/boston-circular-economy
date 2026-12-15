[**Boston Circular Economy — API Reference**](../README.md)

***

[Boston Circular Economy — API Reference](../modules.md) / services/impactPolicy

# services/impactPolicy

Single source of truth for impact (CO2) and credit calculations.
All server-side derivation of co2_saved and credits must go through this module.

## Type Aliases

### ActionType

```ts
type ActionType = typeof ACTION_TYPES[number];
```

Defined in: [server/src/services/impactPolicy.ts:18](https://github.com/hwillGIT/boston-circular-economy/blob/c454a921594b0e9a6c3d5a71a7aa8244cd06d40d/server/src/services/impactPolicy.ts#L18)

## Variables

### ACTION\_TYPES

```ts
const ACTION_TYPES: readonly ["repair", "donate", "swap", "recycle", "mend", "refurbish", "compost"];
```

Defined in: [server/src/services/impactPolicy.ts:8](https://github.com/hwillGIT/boston-circular-economy/blob/c454a921594b0e9a6c3d5a71a7aa8244cd06d40d/server/src/services/impactPolicy.ts#L8)

Valid activity action types.

## Functions

### isActionType()

```ts
function isActionType(value): value is "repair" | "donate" | "swap" | "recycle" | "mend" | "refurbish" | "compost";
```

Defined in: [server/src/services/impactPolicy.ts:45](https://github.com/hwillGIT/boston-circular-economy/blob/c454a921594b0e9a6c3d5a71a7aa8244cd06d40d/server/src/services/impactPolicy.ts#L45)

Type guard: whether a string is a valid action type.

#### Parameters

##### value

`string`

#### Returns

value is "repair" \| "donate" \| "swap" \| "recycle" \| "mend" \| "refurbish" \| "compost"

***

### parseActions()

```ts
function parseActions(raw): (
  | "repair"
  | "donate"
  | "swap"
  | "recycle"
  | "mend"
  | "refurbish"
  | "compost")[];
```

Defined in: [server/src/services/impactPolicy.ts:54](https://github.com/hwillGIT/boston-circular-economy/blob/c454a921594b0e9a6c3d5a71a7aa8244cd06d40d/server/src/services/impactPolicy.ts#L54)

Parses an action field (single action or comma-separated list of actions)
into a validated, deduplicated list of action types.

#### Parameters

##### raw

`string`

#### Returns

(
  \| `"repair"`
  \| `"donate"`
  \| `"swap"`
  \| `"recycle"`
  \| `"mend"`
  \| `"refurbish"`
  \| `"compost"`)[]

The list of actions, or null if any token is invalid or the list is empty.

***

### computeImpact()

```ts
function computeImpact(actions): object;
```

Defined in: [server/src/services/impactPolicy.ts:69](https://github.com/hwillGIT/boston-circular-economy/blob/c454a921594b0e9a6c3d5a71a7aa8244cd06d40d/server/src/services/impactPolicy.ts#L69)

Computes the server-authoritative impact for a set of actions.

#### Parameters

##### actions

(
  \| `"repair"`
  \| `"donate"`
  \| `"swap"`
  \| `"recycle"`
  \| `"mend"`
  \| `"refurbish"`
  \| `"compost"`)[]

#### Returns

`object`

Total CO2 saved (kg, rounded to 1 decimal) and credits earned.

##### co2Saved

```ts
co2Saved: number;
```

##### credits

```ts
credits: number;
```
