[**Boston Circular Economy — API Reference**](../../../README.md)

***

[Boston Circular Economy — API Reference](../../../modules.md) / server/src/middleware/auth

# server/src/middleware/auth

Module auth.ts. Exports: authenticate, requireAuth, requireRole.

## Functions

### Auth

#### authenticate()

```ts
function authenticate(
   req, 
   _res, 
   next): void;
```

Defined in: [server/src/middleware/auth.ts:40](https://github.com/hwillGIT/boston-circular-economy/blob/c454a921594b0e9a6c3d5a71a7aa8244cd06d40d/server/src/middleware/auth.ts#L40)

Express middleware that extracts a Bearer token from the Authorization header,
validates the session, and attaches the user and token to the request object if valid.
Proceeds to the next middleware regardless of authentication success.

##### Parameters

###### req

`Request`

The Express request object.

###### \_res

`Response`

###### next

`NextFunction`

The next middleware function.

##### Returns

`void`

##### Example

```ts
app.use(authenticate);
```

##### See

[requireAuth](#requireauth)

***

#### requireAuth()

```ts
function requireAuth(
   req, 
   res, 
   next): void;
```

Defined in: [server/src/middleware/auth.ts:71](https://github.com/hwillGIT/boston-circular-economy/blob/c454a921594b0e9a6c3d5a71a7aa8244cd06d40d/server/src/middleware/auth.ts#L71)

Express middleware that enforces authentication by ensuring a user object exists on the request.
Responds with a 401 Unauthorized error if the user is not authenticated.

##### Parameters

###### req

`Request`

The Express request object.

###### res

`Response`

The Express response object.

###### next

`NextFunction`

The next middleware function.

##### Returns

`void`

##### Example

```ts
router.get('/protected', requireAuth, (req, res) => { // handle });
```

##### See

[authenticate](#authenticate)

***

#### requireRole()

```ts
function requireRole(...roles): (req, res, next) => void;
```

Defined in: [server/src/middleware/auth.ts:92](https://github.com/hwillGIT/boston-circular-economy/blob/c454a921594b0e9a6c3d5a71a7aa8244cd06d40d/server/src/middleware/auth.ts#L92)

Express middleware factory that restricts access to users with specific roles.
Responds with 401 Unauthorized if not authenticated, or 403 Forbidden if the user's role is not authorized.

##### Parameters

###### roles

...`string`[]

A list of allowed roles.

##### Returns

An Express middleware function.

(`req`, `res`, `next`) => `void`

##### Example

```ts
router.post('/admin', requireRole('admin', 'superadmin'), (req, res) => { // handle });
```

##### See

[requireAuth](#requireauth)
