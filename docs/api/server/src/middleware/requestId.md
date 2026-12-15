[**Boston Circular Economy — API Reference**](../../../README.md)

***

[Boston Circular Economy — API Reference](../../../modules.md) / server/src/middleware/requestId

# server/src/middleware/requestId

Module requestId.ts. Exports: REQUEST_ID_HEADER, requestId.

## Variables

### REQUEST\_ID\_HEADER

```ts
const REQUEST_ID_HEADER: "X-Request-Id" = 'X-Request-Id';
```

Defined in: server/src/middleware/requestId.ts:10

The header the id travels in, both ways.

## Functions

### requestId()

```ts
function requestId(
   req, 
   res, 
   next): void;
```

Defined in: server/src/middleware/requestId.ts:29

Give every request an id (S8.3). The id is set on the request for
the log lines and the error schema, and sent back on the response
in the X-Request-Id header, so the client can read it off a failed
request and show it. A client that already sends one (a retry, a
test) keeps its id when it is well formed; otherwise a fresh UUID
is made.

#### Parameters

##### req

`Request`

##### res

`Response`

##### next

`NextFunction`

#### Returns

`void`
