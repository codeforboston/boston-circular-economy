[**Boston Circular Economy — API Reference**](../README.md)

***

[Boston Circular Economy — API Reference](../modules.md) / api/feedback

# api/feedback

Feedback reports: a report about a listing or about the tool.
Intake only — the server stores the report and sends nothing anywhere.

## Interfaces

### CreateFeedbackInput

Defined in: client/src/lib/api/feedback.ts:11

#### Properties

##### kind

```ts
kind: FeedbackKind;
```

Defined in: client/src/lib/api/feedback.ts:12

##### location\_id?

```ts
optional location_id?: number;
```

Defined in: client/src/lib/api/feedback.ts:13

##### source\_page?

```ts
optional source_page?: string;
```

Defined in: client/src/lib/api/feedback.ts:14

##### category

```ts
category: string;
```

Defined in: client/src/lib/api/feedback.ts:15

##### message

```ts
message: string;
```

Defined in: client/src/lib/api/feedback.ts:16

##### contact\_email?

```ts
optional contact_email?: string;
```

Defined in: client/src/lib/api/feedback.ts:17

##### request\_id?

```ts
optional request_id?: string;
```

Defined in: client/src/lib/api/feedback.ts:20

Reference code from a failed request (S8.3), if the user has
one. The server logs it with the intake; it is not stored.

***

### FeedbackRecord

Defined in: client/src/lib/api/feedback.ts:23

#### Properties

##### id

```ts
id: number;
```

Defined in: client/src/lib/api/feedback.ts:24

##### kind

```ts
kind: FeedbackKind;
```

Defined in: client/src/lib/api/feedback.ts:25

##### status

```ts
status: string;
```

Defined in: client/src/lib/api/feedback.ts:26

##### created\_at

```ts
created_at: string;
```

Defined in: client/src/lib/api/feedback.ts:27

## Type Aliases

### FeedbackKind

```ts
type FeedbackKind = "provider" | "tool";
```

Defined in: client/src/lib/api/feedback.ts:9

## Functions

### Client

#### submitFeedback()

```ts
function submitFeedback(input): Promise<FeedbackRecord>;
```

Defined in: client/src/lib/api/feedback.ts:37

Sends a feedback report to the server.

##### Parameters

###### input

[`CreateFeedbackInput`](#createfeedbackinput)

The kind of report, its category and message, plus the
listing id for a provider report or the page for a tool report.

##### Returns

`Promise`\<[`FeedbackRecord`](#feedbackrecord)\>

A promise that resolves to the stored report's id and status.
