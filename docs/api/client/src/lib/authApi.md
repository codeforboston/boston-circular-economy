[**Boston Circular Economy — API Reference**](../../../README.md)

***

[Boston Circular Economy — API Reference](../../../modules.md) / client/src/lib/authApi

# client/src/lib/authApi

Module authApi.ts. Exports: AuthResponse, AuthError, getToken, setToken, clearToken.

## Interfaces

### Auth

#### AuthResponse

Defined in: [client/src/lib/authApi.ts:16](https://github.com/hwillGIT/boston-circular-economy/blob/c454a921594b0e9a6c3d5a71a7aa8244cd06d40d/client/src/lib/authApi.ts#L16)

Represents the response from authentication endpoints.

##### Properties

###### user

```ts
user: object;
```

Defined in: [client/src/lib/authApi.ts:17](https://github.com/hwillGIT/boston-circular-economy/blob/c454a921594b0e9a6c3d5a71a7aa8244cd06d40d/client/src/lib/authApi.ts#L17)

###### id

```ts
id: string;
```

###### email

```ts
email: string;
```

###### displayName

```ts
displayName: string;
```

###### role

```ts
role: string;
```

###### avatarColor

```ts
avatarColor: string;
```

###### joinedAt

```ts
joinedAt: string;
```

###### neighborhood?

```ts
optional neighborhood?: string;
```

###### verified?

```ts
optional verified?: number;
```

###### token

```ts
token: string;
```

Defined in: [client/src/lib/authApi.ts:27](https://github.com/hwillGIT/boston-circular-economy/blob/c454a921594b0e9a6c3d5a71a7aa8244cd06d40d/client/src/lib/authApi.ts#L27)

***

#### AuthError

Defined in: [client/src/lib/authApi.ts:37](https://github.com/hwillGIT/boston-circular-economy/blob/c454a921594b0e9a6c3d5a71a7aa8244cd06d40d/client/src/lib/authApi.ts#L37)

Represents an error response from authentication endpoints.
The current shape is the one error schema (S8.3): `error` is an
object with a plain-words message. The string and array shapes are
the old flat bodies, kept so an older server still reads.

##### Properties

###### error

```ts
error: 
  | string
  | object[]
  | {
  message?: string;
  details?: object[];
};
```

Defined in: [client/src/lib/authApi.ts:38](https://github.com/hwillGIT/boston-circular-economy/blob/c454a921594b0e9a6c3d5a71a7aa8244cd06d40d/client/src/lib/authApi.ts#L38)

## Functions

### Auth

#### getToken()

```ts
function getToken(): string;
```

Defined in: [client/src/lib/authApi.ts:52](https://github.com/hwillGIT/boston-circular-economy/blob/c454a921594b0e9a6c3d5a71a7aa8244cd06d40d/client/src/lib/authApi.ts#L52)

Get the stored auth token.
Retrieves the authentication token from local storage.

##### Returns

`string`

The stored token string, or null if not found.

##### Example

```ts
const token = getToken();
```

***

#### setToken()

```ts
function setToken(token): void;
```

Defined in: [client/src/lib/authApi.ts:64](https://github.com/hwillGIT/boston-circular-economy/blob/c454a921594b0e9a6c3d5a71a7aa8244cd06d40d/client/src/lib/authApi.ts#L64)

Store the auth token.
Saves the given authentication token into local storage.

##### Parameters

###### token

`string`

The authentication token to store.

##### Returns

`void`

##### Example

```ts
setToken('eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...');
```

***

#### clearToken()

```ts
function clearToken(): void;
```

Defined in: [client/src/lib/authApi.ts:75](https://github.com/hwillGIT/boston-circular-economy/blob/c454a921594b0e9a6c3d5a71a7aa8244cd06d40d/client/src/lib/authApi.ts#L75)

Clear the auth token.
Removes the authentication token from local storage, effectively logging the user out locally.

##### Returns

`void`

##### Example

```ts
clearToken();
```

***

#### loginApi()

```ts
function loginApi(email, password): Promise<AuthResponse>;
```

Defined in: [client/src/lib/authApi.ts:105](https://github.com/hwillGIT/boston-circular-economy/blob/c454a921594b0e9a6c3d5a71a7aa8244cd06d40d/client/src/lib/authApi.ts#L105)

POST /api/v1/auth/login
Authenticates a user with email and password, storing the returned token.

##### Parameters

###### email

`string`

The user's email address.

###### password

`string`

The user's password.

##### Returns

`Promise`\<[`AuthResponse`](#authresponse)\>

A promise that resolves to the authentication response containing user data and token.

##### Throws

If the login request fails or returns an error response.

##### Example

```ts
const response = await loginApi('user@example.com', 'password123');
```

***

#### registerApi()

```ts
function registerApi(
   email, 
   password, 
displayName): Promise<AuthResponse>;
```

Defined in: [client/src/lib/authApi.ts:134](https://github.com/hwillGIT/boston-circular-economy/blob/c454a921594b0e9a6c3d5a71a7aa8244cd06d40d/client/src/lib/authApi.ts#L134)

POST /api/v1/auth/register
Registers a new user and stores the returned authentication token.

##### Parameters

###### email

`string`

The user's email address.

###### password

`string`

The user's chosen password.

###### displayName

`string`

The user's display name.

##### Returns

`Promise`\<[`AuthResponse`](#authresponse)\>

A promise that resolves to the authentication response containing user data and token.

##### Throws

If the registration request fails or returns an error response.

##### Example

```ts
const response = await registerApi('user@example.com', 'password123', 'John Doe');
```

***

#### logoutApi()

```ts
function logoutApi(): Promise<void>;
```

Defined in: [client/src/lib/authApi.ts:163](https://github.com/hwillGIT/boston-circular-economy/blob/c454a921594b0e9a6c3d5a71a7aa8244cd06d40d/client/src/lib/authApi.ts#L163)

POST /api/v1/auth/logout
Logs out the current user by notifying the server and clearing the local token.

##### Returns

`Promise`\<`void`\>

A promise that resolves when the logout is complete.

##### Example

```ts
await logoutApi();
```

***

#### getMeApi()

```ts
function getMeApi(): Promise<{
  id: string;
  email: string;
  displayName: string;
  role: string;
  avatarColor: string;
  joinedAt: string;
  neighborhood?: string;
  verified?: number;
}>;
```

Defined in: [client/src/lib/authApi.ts:190](https://github.com/hwillGIT/boston-circular-economy/blob/c454a921594b0e9a6c3d5a71a7aa8244cd06d40d/client/src/lib/authApi.ts#L190)

GET /api/v1/auth/me — validate current session
Retrieves the current authenticated user's data using the stored token. Clears the token if invalid.

##### Returns

`Promise`\<\{
  `id`: `string`;
  `email`: `string`;
  `displayName`: `string`;
  `role`: `string`;
  `avatarColor`: `string`;
  `joinedAt`: `string`;
  `neighborhood?`: `string`;
  `verified?`: `number`;
\}\>

A promise that resolves to the user data, or null if not authenticated.

##### Example

```ts
const user = await getMeApi();
```

***

#### refreshApi()

```ts
function refreshApi(): Promise<string>;
```

Defined in: [client/src/lib/authApi.ts:222](https://github.com/hwillGIT/boston-circular-economy/blob/c454a921594b0e9a6c3d5a71a7aa8244cd06d40d/client/src/lib/authApi.ts#L222)

POST /api/v1/auth/refresh — rotate session token
Requests a new authentication token using the current token. Updates local storage on success.

##### Returns

`Promise`\<`string`\>

A promise that resolves to the new token string, or null if refresh fails.

##### Example

```ts
const newToken = await refreshApi();
```
