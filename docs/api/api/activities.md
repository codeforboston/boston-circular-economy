[**Boston Circular Economy — API Reference**](../README.md)

***

[Boston Circular Economy — API Reference](../modules.md) / api/activities

# api/activities

Activities and Impact Stats API resource for Boston Circular Economy.

## Type Aliases

### Client

#### NewActivityInput

```ts
type NewActivityInput = Omit<Activity, "id" | "co2_saved" | "credits">;
```

Defined in: [client/src/lib/api/activities.ts:14](https://github.com/hwillGIT/boston-circular-economy/blob/c454a921594b0e9a6c3d5a71a7aa8244cd06d40d/client/src/lib/api/activities.ts#L14)

Payload accepted when logging a new activity.
co2_saved and credits are intentionally excluded — the server derives them.

## Functions

### Client

#### getActivities()

```ts
function getActivities(): Promise<Activity[]>;
```

Defined in: [client/src/lib/api/activities.ts:25](https://github.com/hwillGIT/boston-circular-economy/blob/c454a921594b0e9a6c3d5a71a7aa8244cd06d40d/client/src/lib/api/activities.ts#L25)

Fetches all global activities from the API.

##### Returns

`Promise`\<[`Activity`](../client/src/lib/types.md#activity-1)[]\>

A promise that resolves to an array of activities.

##### Example

```ts
const activities = await getActivities();
```

***

#### logActivity()

```ts
function logActivity(activity): Promise<Activity>;
```

Defined in: [client/src/lib/api/activities.ts:38](https://github.com/hwillGIT/boston-circular-economy/blob/c454a921594b0e9a6c3d5a71a7aa8244cd06d40d/client/src/lib/api/activities.ts#L38)

Logs a new activity to the API.

##### Parameters

###### activity

[`NewActivityInput`](#newactivityinput)

The activity data to log (without the ID).

##### Returns

`Promise`\<[`Activity`](../client/src/lib/types.md#activity-1)\>

A promise that resolves to the created activity.

##### Example

```ts
const newActivity = await logActivity({ date: new Date().toISOString(), action: 'repair', item: 'Toaster', savings: 10 });
```

***

#### deleteActivity()

```ts
function deleteActivity(id): Promise<void>;
```

Defined in: [client/src/lib/api/activities.ts:51](https://github.com/hwillGIT/boston-circular-economy/blob/c454a921594b0e9a6c3d5a71a7aa8244cd06d40d/client/src/lib/api/activities.ts#L51)

Deletes an activity the user logged (e.g. logged by mistake).

##### Parameters

###### id

`string` \| `number`

The activity id to delete.

##### Returns

`Promise`\<`void`\>

***

#### getImpactStats()

```ts
function getImpactStats(): Promise<ImpactStats>;
```

Defined in: [client/src/lib/api/activities.ts:64](https://github.com/hwillGIT/boston-circular-economy/blob/c454a921594b0e9a6c3d5a71a7aa8244cd06d40d/client/src/lib/api/activities.ts#L64)

Fetches aggregated impact statistics from the API.

##### Returns

`Promise`\<[`ImpactStats`](../client/src/lib/types.md#impactstats)\>

A promise that resolves to the impact statistics.

##### Example

```ts
const stats = await getImpactStats();
```

***

#### computeImpactStats()

```ts
function computeImpactStats(activities): ImpactStats;
```

Defined in: [client/src/lib/api/activities.ts:77](https://github.com/hwillGIT/boston-circular-economy/blob/c454a921594b0e9a6c3d5a71a7aa8244cd06d40d/client/src/lib/api/activities.ts#L77)

Computes impact statistics locally from a given array of activities.

##### Parameters

###### activities

[`Activity`](../client/src/lib/types.md#activity-1)[]

The array of activities to process.

##### Returns

[`ImpactStats`](../client/src/lib/types.md#impactstats)

The computed impact statistics.

##### Example

```ts
const stats = computeImpactStats([{ items_diverted: 1, co2_prevented: 5, money_saved: 10, credits_earned: 5 }]);
```
