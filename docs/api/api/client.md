[**Boston Circular Economy — API Reference**](../README.md)

***

[Boston Circular Economy — API Reference](../modules.md) / api/client

# api/client

Core HTTP layer for Boston Circular Economy API.

## Classes

### ApiError

Defined in: [client/src/lib/api/client.ts:26](https://github.com/hwillGIT/boston-circular-economy/blob/c454a921594b0e9a6c3d5a71a7aa8244cd06d40d/client/src/lib/api/client.ts#L26)

What a failed API call throws (S8.3). The message is the server's
plain-words message, so screens can show it as-is; `status`, `code`
and `requestId` ride along for screens that need them — the explore
error state shows the request id so a user can quote it in feedback.

#### Extends

- `Error`

#### Constructors

##### Constructor

```ts
new ApiError(
   status, 
   code, 
   message, 
   requestId): ApiError;
```

Defined in: [client/src/lib/api/client.ts:31](https://github.com/hwillGIT/boston-circular-economy/blob/c454a921594b0e9a6c3d5a71a7aa8244cd06d40d/client/src/lib/api/client.ts#L31)

###### Parameters

###### status

`number`

###### code

`string`

###### message

`string`

###### requestId

`string`

###### Returns

[`ApiError`](#apierror)

###### Overrides

```ts
Error.constructor
```

#### Properties

##### status

```ts
readonly status: number;
```

Defined in: [client/src/lib/api/client.ts:27](https://github.com/hwillGIT/boston-circular-economy/blob/c454a921594b0e9a6c3d5a71a7aa8244cd06d40d/client/src/lib/api/client.ts#L27)

##### code

```ts
readonly code: string;
```

Defined in: [client/src/lib/api/client.ts:28](https://github.com/hwillGIT/boston-circular-economy/blob/c454a921594b0e9a6c3d5a71a7aa8244cd06d40d/client/src/lib/api/client.ts#L28)

##### requestId

```ts
readonly requestId: string;
```

Defined in: [client/src/lib/api/client.ts:29](https://github.com/hwillGIT/boston-circular-economy/blob/c454a921594b0e9a6c3d5a71a7aa8244cd06d40d/client/src/lib/api/client.ts#L29)

## Interfaces

### PaginatedResponse

Defined in: [client/src/lib/api/client.ts:11](https://github.com/hwillGIT/boston-circular-economy/blob/c454a921594b0e9a6c3d5a71a7aa8244cd06d40d/client/src/lib/api/client.ts#L11)

#### Type Parameters

##### T

`T`

#### Properties

##### data

```ts
data: T[];
```

Defined in: [client/src/lib/api/client.ts:12](https://github.com/hwillGIT/boston-circular-economy/blob/c454a921594b0e9a6c3d5a71a7aa8244cd06d40d/client/src/lib/api/client.ts#L12)

##### meta

```ts
meta: object;
```

Defined in: [client/src/lib/api/client.ts:13](https://github.com/hwillGIT/boston-circular-economy/blob/c454a921594b0e9a6c3d5a71a7aa8244cd06d40d/client/src/lib/api/client.ts#L13)

###### page

```ts
page: number;
```

###### limit

```ts
limit: number;
```

###### total

```ts
total: number;
```

## Variables

### API\_BASE

```ts
const API_BASE: string;
```

Defined in: [client/src/lib/api/client.ts:6](https://github.com/hwillGIT/boston-circular-economy/blob/c454a921594b0e9a6c3d5a71a7aa8244cd06d40d/client/src/lib/api/client.ts#L6)

***

### REQUEST\_ID\_HEADER

```ts
const REQUEST_ID_HEADER: "X-Request-Id" = 'X-Request-Id';
```

Defined in: [client/src/lib/api/client.ts:9](https://github.com/hwillGIT/boston-circular-economy/blob/c454a921594b0e9a6c3d5a71a7aa8244cd06d40d/client/src/lib/api/client.ts#L9)

The header the request id travels in, both ways (S8.3).

## Functions

### Client

#### healthCheck()

```ts
function healthCheck(): Promise<boolean>;
```

Defined in: [client/src/lib/api/client.ts:105](https://github.com/hwillGIT/boston-circular-economy/blob/c454a921594b0e9a6c3d5a71a7aa8244cd06d40d/client/src/lib/api/client.ts#L105)

Checks the health of the API server by pinging the root endpoint.

##### Returns

`Promise`\<`boolean`\>

A promise that resolves to true if the API is reachable, false otherwise.

##### Example

```ts
const isHealthy = await healthCheck();
```

### Other

#### requestIdOf()

```ts
function requestIdOf(err): string;
```

Defined in: [client/src/lib/api/client.ts:41](https://github.com/hwillGIT/boston-circular-economy/blob/c454a921594b0e9a6c3d5a71a7aa8244cd06d40d/client/src/lib/api/client.ts#L41)

Pull the request id out of an unknown thrown value, or null.

##### Parameters

###### err

`unknown`

##### Returns

`string`

***

#### fetchJSON()

```ts
function fetchJSON<T>(url, options?): Promise<T>;
```

Defined in: [client/src/lib/api/client.ts:55](https://github.com/hwillGIT/boston-circular-economy/blob/c454a921594b0e9a6c3d5a71a7aa8244cd06d40d/client/src/lib/api/client.ts#L55)

##### Type Parameters

###### T

`T`

##### Parameters

###### url

`string`

###### options?

`RequestInit`

##### Returns

`Promise`\<`T`\>
