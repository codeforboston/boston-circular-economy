[**Boston Circular Economy — API Reference**](../README.md)

***

[Boston Circular Economy — API Reference](../modules.md) / api/gratitude

# api/gratitude

Community gratitude feed API wrappers.

## Interfaces

### GratitudeMessage

Defined in: [client/src/lib/api/gratitude.ts:7](https://github.com/hwillGIT/boston-circular-economy/blob/c454a921594b0e9a6c3d5a71a7aa8244cd06d40d/client/src/lib/api/gratitude.ts#L7)

#### Properties

##### id

```ts
id: number;
```

Defined in: [client/src/lib/api/gratitude.ts:8](https://github.com/hwillGIT/boston-circular-economy/blob/c454a921594b0e9a6c3d5a71a7aa8244cd06d40d/client/src/lib/api/gratitude.ts#L8)

##### location\_name

```ts
location_name: string;
```

Defined in: [client/src/lib/api/gratitude.ts:9](https://github.com/hwillGIT/boston-circular-economy/blob/c454a921594b0e9a6c3d5a71a7aa8244cd06d40d/client/src/lib/api/gratitude.ts#L9)

##### activity

```ts
activity: string;
```

Defined in: [client/src/lib/api/gratitude.ts:10](https://github.com/hwillGIT/boston-circular-economy/blob/c454a921594b0e9a6c3d5a71a7aa8244cd06d40d/client/src/lib/api/gratitude.ts#L10)

##### created\_at

```ts
created_at: string;
```

Defined in: [client/src/lib/api/gratitude.ts:11](https://github.com/hwillGIT/boston-circular-economy/blob/c454a921594b0e9a6c3d5a71a7aa8244cd06d40d/client/src/lib/api/gratitude.ts#L11)

##### author\_name

```ts
author_name: string;
```

Defined in: [client/src/lib/api/gratitude.ts:12](https://github.com/hwillGIT/boston-circular-economy/blob/c454a921594b0e9a6c3d5a71a7aa8244cd06d40d/client/src/lib/api/gratitude.ts#L12)

## Functions

### listGratitude()

```ts
function listGratitude(): Promise<GratitudeMessage[]>;
```

Defined in: [client/src/lib/api/gratitude.ts:16](https://github.com/hwillGIT/boston-circular-economy/blob/c454a921594b0e9a6c3d5a71a7aa8244cd06d40d/client/src/lib/api/gratitude.ts#L16)

Fetches the latest community gratitude messages (public).

#### Returns

`Promise`\<[`GratitudeMessage`](#gratitudemessage)[]\>

***

### postGratitude()

```ts
function postGratitude(locationName, activity): Promise<GratitudeMessage>;
```

Defined in: [client/src/lib/api/gratitude.ts:22](https://github.com/hwillGIT/boston-circular-economy/blob/c454a921594b0e9a6c3d5a71a7aa8244cd06d40d/client/src/lib/api/gratitude.ts#L22)

Posts a new gratitude message (requires a signed-in user).

#### Parameters

##### locationName

`string`

##### activity

`string`

#### Returns

`Promise`\<[`GratitudeMessage`](#gratitudemessage)\>
