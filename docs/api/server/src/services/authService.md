[**Boston Circular Economy — API Reference**](../../../README.md)

***

[Boston Circular Economy — API Reference](../../../modules.md) / server/src/services/authService

# server/src/services/authService

Module authService.ts. Exports: hashPassword, verifyPassword, generateToken, hashToken, createSession, validateSession, revokeSession, revokeAllSessions.

## Functions

### Auth

#### hashPassword()

```ts
function hashPassword(password): string;
```

Defined in: [server/src/services/authService.ts:21](https://github.com/hwillGIT/boston-circular-economy/blob/c454a921594b0e9a6c3d5a71a7aa8244cd06d40d/server/src/services/authService.ts#L21)

Hashes a plaintext password using scrypt with a randomly generated salt.

##### Parameters

###### password

`string`

The plaintext password to hash.

##### Returns

`string`

The resulting hash string in the format "salt:derivedKey".

##### Example

```ts
const hashedPassword = hashPassword('mySecretPassword123!');
```

##### See

[verifyPassword](#verifypassword)

***

#### verifyPassword()

```ts
function verifyPassword(password, stored): boolean;
```

Defined in: [server/src/services/authService.ts:40](https://github.com/hwillGIT/boston-circular-economy/blob/c454a921594b0e9a6c3d5a71a7aa8244cd06d40d/server/src/services/authService.ts#L40)

Verifies a plaintext password against a stored hash.

##### Parameters

###### password

`string`

The plaintext password to verify.

###### stored

`string`

The stored password hash string (expected format "salt:derivedKey").

##### Returns

`boolean`

True if the password matches the hash, false otherwise.

##### Example

```ts
const isValid = verifyPassword('mySecretPassword123!', storedHash);
```

##### See

[hashPassword](#hashpassword)

***

#### generateToken()

```ts
function generateToken(): string;
```

Defined in: [server/src/services/authService.ts:57](https://github.com/hwillGIT/boston-circular-economy/blob/c454a921594b0e9a6c3d5a71a7aa8244cd06d40d/server/src/services/authService.ts#L57)

Generates a random 32-byte hexadecimal token for use as a session token.

##### Returns

`string`

A 64-character hexadecimal token string.

##### Example

```ts
const token = generateToken();
```

***

#### hashToken()

```ts
function hashToken(token): string;
```

Defined in: [server/src/services/authService.ts:72](https://github.com/hwillGIT/boston-circular-economy/blob/c454a921594b0e9a6c3d5a71a7aa8244cd06d40d/server/src/services/authService.ts#L72)

Hashes a given token using SHA-256 to securely store and verify session tokens.

##### Parameters

###### token

`string`

The raw session token to hash.

##### Returns

`string`

The SHA-256 hexadecimal hash of the token.

##### Example

```ts
const hashed = hashToken(rawToken);
```

***

#### createSession()

```ts
function createSession(
   userId, 
   token, 
   ip?, 
   userAgent?): void;
```

Defined in: [server/src/services/authService.ts:91](https://github.com/hwillGIT/boston-circular-economy/blob/c454a921594b0e9a6c3d5a71a7aa8244cd06d40d/server/src/services/authService.ts#L91)

Creates and stores a new user session in the database.
Sets the session expiration to 7 days from the current time.

##### Parameters

###### userId

`string`

The ID of the user creating the session.

###### token

`string`

The raw session token to be hashed and stored.

###### ip?

`string`

The optional IP address of the user.

###### userAgent?

`string`

The optional User-Agent string from the client.

##### Returns

`void`

##### Example

```ts
createSession('user-123', rawToken, '192.168.1.1', 'Mozilla/5.0');
```

##### See

[validateSession](#validatesession)

***

#### validateSession()

```ts
function validateSession(token): any;
```

Defined in: [server/src/services/authService.ts:122](https://github.com/hwillGIT/boston-circular-economy/blob/c454a921594b0e9a6c3d5a71a7aa8244cd06d40d/server/src/services/authService.ts#L122)

Validates a session token, updates its last active timestamp, and retrieves the associated user.
If the session is expired, it is revoked and null is returned.

##### Parameters

###### token

`string`

The raw session token to validate.

##### Returns

`any`

The associated user object if valid, or null if invalid or expired.

##### Example

```ts
const user = validateSession(rawToken);
if (user) { // handle authenticated user }
```

##### See

[revokeSession](#revokesession)

***

#### revokeSession()

```ts
function revokeSession(tokenHash): void;
```

Defined in: [server/src/services/authService.ts:171](https://github.com/hwillGIT/boston-circular-economy/blob/c454a921594b0e9a6c3d5a71a7aa8244cd06d40d/server/src/services/authService.ts#L171)

Revokes a specific session by deleting it from the database based on its token hash.

##### Parameters

###### tokenHash

`string`

The hashed session token to revoke.

##### Returns

`void`

##### Example

```ts
revokeSession(hashedToken);
```

##### See

[validateSession](#validatesession)

***

#### revokeAllSessions()

```ts
function revokeAllSessions(userId): void;
```

Defined in: [server/src/services/authService.ts:185](https://github.com/hwillGIT/boston-circular-economy/blob/c454a921594b0e9a6c3d5a71a7aa8244cd06d40d/server/src/services/authService.ts#L185)

Revokes all active sessions for a specific user by deleting them from the database.

##### Parameters

###### userId

`string`

The ID of the user whose sessions should be revoked.

##### Returns

`void`

##### Example

```ts
revokeAllSessions('user-123');
```
