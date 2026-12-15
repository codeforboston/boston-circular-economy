[**Boston Circular Economy — API Reference**](../README.md)

***

[Boston Circular Economy — API Reference](../modules.md) / api/kudos

# api/kudos

Per-activity kudos API wrappers.

## Interfaces

### KudosState

Defined in: [client/src/lib/api/kudos.ts:7](https://github.com/hwillGIT/boston-circular-economy/blob/c454a921594b0e9a6c3d5a71a7aa8244cd06d40d/client/src/lib/api/kudos.ts#L7)

#### Properties

##### count

```ts
count: number;
```

Defined in: [client/src/lib/api/kudos.ts:8](https://github.com/hwillGIT/boston-circular-economy/blob/c454a921594b0e9a6c3d5a71a7aa8244cd06d40d/client/src/lib/api/kudos.ts#L8)

##### given

```ts
given: boolean;
```

Defined in: [client/src/lib/api/kudos.ts:9](https://github.com/hwillGIT/boston-circular-economy/blob/c454a921594b0e9a6c3d5a71a7aa8244cd06d40d/client/src/lib/api/kudos.ts#L9)

## Functions

### getKudos()

```ts
function getKudos(activityId): Promise<KudosState>;
```

Defined in: [client/src/lib/api/kudos.ts:13](https://github.com/hwillGIT/boston-circular-economy/blob/c454a921594b0e9a6c3d5a71a7aa8244cd06d40d/client/src/lib/api/kudos.ts#L13)

Fetches the kudos count for an activity and whether the current user gave one.

#### Parameters

##### activityId

`string` \| `number`

#### Returns

`Promise`\<[`KudosState`](#kudosstate)\>

***

### giveKudos()

```ts
function giveKudos(activityId): Promise<KudosState>;
```

Defined in: [client/src/lib/api/kudos.ts:19](https://github.com/hwillGIT/boston-circular-economy/blob/c454a921594b0e9a6c3d5a71a7aa8244cd06d40d/client/src/lib/api/kudos.ts#L19)

Gives kudos to an activity (one per user; requires a signed-in user).

#### Parameters

##### activityId

`string` \| `number`

#### Returns

`Promise`\<[`KudosState`](#kudosstate)\>

***

### removeKudos()

```ts
function removeKudos(activityId): Promise<KudosState>;
```

Defined in: [client/src/lib/api/kudos.ts:27](https://github.com/hwillGIT/boston-circular-economy/blob/c454a921594b0e9a6c3d5a71a7aa8244cd06d40d/client/src/lib/api/kudos.ts#L27)

Takes back the current user's kudos from an activity.

#### Parameters

##### activityId

`string` \| `number`

#### Returns

`Promise`\<[`KudosState`](#kudosstate)\>
