[**Boston Circular Economy — API Reference**](../../../README.md)

***

[Boston Circular Economy — API Reference](../../../modules.md) / server/src/middleware/requestLogger

# server/src/middleware/requestLogger

Module requestLogger.ts. Exports: RequestLogLine, requestLogger, logEvent, logServerError.

## Interfaces

### RequestLogLine

Defined in: server/src/middleware/requestLogger.ts:25

Structured request logs (S8.3, Issue #51): one JSON line per
request on stdout, plus one error line per failed request.

A request line carries only what the team needs to trace it:
method, path, status, duration in ms, and the request id. The
path is the full path as it arrived — no query string, so nothing
a caller put in a query param can land in the log.

What is never logged, anywhere in this module: request or response
bodies, headers (the Authorization header holds a session token),
query strings, emails, passwords, tokens, or stack traces in the
JSON lines. A 500 also prints its stack to stderr for the
developer reading the console — that stays out of the JSON log
and out of every client response.

#### Properties

##### level

```ts
level: "error" | "info";
```

Defined in: server/src/middleware/requestLogger.ts:26

##### time

```ts
time: string;
```

Defined in: server/src/middleware/requestLogger.ts:27

##### requestId

```ts
requestId: string;
```

Defined in: server/src/middleware/requestLogger.ts:28

##### method

```ts
method: string;
```

Defined in: server/src/middleware/requestLogger.ts:29

##### path

```ts
path: string;
```

Defined in: server/src/middleware/requestLogger.ts:30

##### status

```ts
status: number;
```

Defined in: server/src/middleware/requestLogger.ts:31

##### durationMs

```ts
durationMs: number;
```

Defined in: server/src/middleware/requestLogger.ts:32

##### message?

```ts
optional message?: string;
```

Defined in: server/src/middleware/requestLogger.ts:33

## Functions

### requestLogger()

```ts
function requestLogger(
   req, 
   res, 
   next): void;
```

Defined in: server/src/middleware/requestLogger.ts:41

Log one line per request when the response finishes.

#### Parameters

##### req

`Request`

##### res

`Response`

##### next

`NextFunction`

#### Returns

`void`

***

### logEvent()

```ts
function logEvent(
   req, 
   event, 
   extra): void;
```

Defined in: server/src/middleware/requestLogger.ts:70

Log one extra line for a named event on this request — for
example a feedback report that quotes another request's id, so
the team can follow the quote back to the failed request's own
lines. `extra` holds small plain values only (ids, kinds); never
bodies, emails, or tokens.

#### Parameters

##### req

`Request`

##### event

`string`

##### extra

`Record`\<`string`, `string` \| `number` \| `boolean`\>

#### Returns

`void`

***

### logServerError()

```ts
function logServerError(req, err): void;
```

Defined in: server/src/middleware/requestLogger.ts:87

Log a 500 with its message (no stack, no body) on the JSON line.

#### Parameters

##### req

`Request`

##### err

`Error`

#### Returns

`void`
