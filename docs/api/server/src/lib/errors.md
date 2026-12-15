[**Boston Circular Economy — API Reference**](../../../README.md)

***

[Boston Circular Economy — API Reference](../../../modules.md) / server/src/lib/errors

# server/src/lib/errors

Module errors.ts. Exports: ErrorCode, ErrorDetail, codeForStatus, sendError, zodDetails, ApiError.

## Classes

### ApiError

Defined in: server/src/lib/errors.ts:94

An error a route can throw for the central handler to answer in the
one schema (used where a throw is cleaner than a direct send).

#### Extends

- `Error`

#### Constructors

##### Constructor

```ts
new ApiError(
   status, 
   message, 
   details?): ApiError;
```

Defined in: server/src/lib/errors.ts:98

###### Parameters

###### status

`number`

###### message

`string`

###### details?

[`ErrorDetail`](#errordetail)[]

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

Defined in: server/src/lib/errors.ts:95

##### details?

```ts
readonly optional details?: ErrorDetail[];
```

Defined in: server/src/lib/errors.ts:96

## Interfaces

### ErrorDetail

Defined in: server/src/lib/errors.ts:39

#### Properties

##### path

```ts
path: string;
```

Defined in: server/src/lib/errors.ts:40

##### message

```ts
message: string;
```

Defined in: server/src/lib/errors.ts:41

## Type Aliases

### ErrorCode

```ts
type ErrorCode = 
  | "VALIDATION_ERROR"
  | "UNAUTHORIZED"
  | "FORBIDDEN"
  | "NOT_FOUND"
  | "CONFLICT"
  | "INTERNAL_ERROR";
```

Defined in: server/src/lib/errors.ts:31

The one error shape for every API route (S8.3, Issue #51).

Every error response has this body, whatever the route and whatever
the status:

  { "error": { "code": "VALIDATION_ERROR", "message": "...",
               "requestId": "…", "details": [{ "path": "…", "message": "…" }] } }

`code` comes from the status (one code per status, so a client can
branch on it without reading the message). `message` is plain words
for the user — the same wording the route used before, so no screen
changes its text. `details` is present only on 400 validation
failures, one entry per bad field. `requestId` is the id of this
request (see middleware/requestId.ts): the team can find the request
in the server log from it, and a user can quote it in feedback.

## Functions

### codeForStatus()

```ts
function codeForStatus(status): ErrorCode;
```

Defined in: server/src/lib/errors.ts:45

One code per status, so clients can branch on the code.

#### Parameters

##### status

`number`

#### Returns

[`ErrorCode`](#errorcode)

***

### sendError()

```ts
function sendError(
   res, 
   status, 
   message, 
   details?): void;
```

Defined in: server/src/lib/errors.ts:68

Send an error in the one schema. The request id comes from the
request (set by the request-id middleware); when a response is sent
without a request — which should not happen on a route — the id
reads 'unknown' rather than crashing the send.

#### Parameters

##### res

`Response`

##### status

`number`

##### message

`string`

##### details?

[`ErrorDetail`](#errordetail)[]

#### Returns

`void`

***

### zodDetails()

```ts
function zodDetails(issues): ErrorDetail[];
```

Defined in: server/src/lib/errors.ts:86

Turn Zod issues into the detail entries the schema carries.

#### Parameters

##### issues

`ZodIssue`[]

#### Returns

[`ErrorDetail`](#errordetail)[]
