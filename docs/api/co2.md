[**Boston Circular Economy — API Reference**](README.md)

***

[Boston Circular Economy — API Reference](modules.md) / co2

# co2

DISPLAY-ONLY impact estimates, mirroring the server's impact policy
(server/src/services/impactPolicy.ts). The server is the single source of
truth: these values are never sent to the API and are used only to preview
expected impact in the UI.

## Variables

### Client

#### CO2\_PER\_ACTION

```ts
const CO2_PER_ACTION: Record<string, number>;
```

Defined in: [client/src/lib/co2.ts:14](https://github.com/hwillGIT/boston-circular-economy/blob/c454a921594b0e9a6c3d5a71a7aa8244cd06d40d/client/src/lib/co2.ts#L14)

Estimated CO2 emissions prevented (in kg) for each type of action.
Mirrors the server policy for preview purposes only.

***

#### CREDITS\_PER\_ACTION

```ts
const CREDITS_PER_ACTION: Record<string, number>;
```

Defined in: [client/src/lib/co2.ts:29](https://github.com/hwillGIT/boston-circular-economy/blob/c454a921594b0e9a6c3d5a71a7aa8244cd06d40d/client/src/lib/co2.ts#L29)

Credits awarded for each type of action.
Mirrors the server policy for preview purposes only.

## Functions

### Client

#### getEquivalency()

```ts
function getEquivalency(co2Kg): string;
```

Defined in: [client/src/lib/co2.ts:47](https://github.com/hwillGIT/boston-circular-economy/blob/c454a921594b0e9a6c3d5a71a7aa8244cd06d40d/client/src/lib/co2.ts#L47)

Converts a given amount of prevented CO2 into a relatable real-world metric.

##### Parameters

###### co2Kg

`number`

The amount of CO2 prevented in kg.

##### Returns

`string`

A string describing the equivalency (e.g., phone charges).

##### Example

```ts
const desc = getEquivalency(5.2);
```

***

#### estimateImpact()

```ts
function estimateImpact(actionType): object;
```

Defined in: [client/src/lib/co2.ts:62](https://github.com/hwillGIT/boston-circular-economy/blob/c454a921594b0e9a6c3d5a71a7aa8244cd06d40d/client/src/lib/co2.ts#L62)

Estimates (display-only) the environmental impact and credits for a single action type.

##### Parameters

###### actionType

`string`

The type of action performed (e.g., 'repair', 'donate').

##### Returns

`object`

An object containing the estimated CO2 saved (kg), credits earned, and a text equivalency.

###### co2

```ts
co2: number;
```

###### credits

```ts
credits: number;
```

###### equivalency

```ts
equivalency: string;
```

##### See

getEquivalency

##### Example

```ts
const impact = estimateImpact('repair');
```

***

#### estimateMultiImpact()

```ts
function estimateMultiImpact(actionTypes): object;
```

Defined in: [client/src/lib/co2.ts:77](https://github.com/hwillGIT/boston-circular-economy/blob/c454a921594b0e9a6c3d5a71a7aa8244cd06d40d/client/src/lib/co2.ts#L77)

Estimates (display-only) the combined environmental impact and credits for multiple actions.

##### Parameters

###### actionTypes

`string`[]

An array of action types performed.

##### Returns

`object`

An object containing the aggregated CO2 saved (kg), total credits, text equivalency, and count.

###### co2

```ts
co2: number;
```

###### credits

```ts
credits: number;
```

###### equivalency

```ts
equivalency: string;
```

###### count

```ts
count: number = actionTypes.length;
```

##### See

estimateImpact

##### Example

```ts
const totalImpact = estimateMultiImpact(['repair', 'donate']);
```
