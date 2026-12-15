[**Boston Circular Economy — API Reference**](../README.md)

***

[Boston Circular Economy — API Reference](../modules.md) / api/eventRegistrations

# api/eventRegistrations

Event registrations: record a two-field (name + email) registration
for a dated event with registration open, and read it back for the
confirmation page (S6.3). Stored in the `event_registrations`
table — a separate table from provider `registrations`, which needs
a location row that events do not have.

## Interfaces

### EventRegistration

Defined in: client/src/lib/api/eventRegistrations.ts:12

#### Properties

##### id

```ts
id: number;
```

Defined in: client/src/lib/api/eventRegistrations.ts:13

##### event\_id

```ts
event_id: number;
```

Defined in: client/src/lib/api/eventRegistrations.ts:14

##### name

```ts
name: string;
```

Defined in: client/src/lib/api/eventRegistrations.ts:15

##### email

```ts
email: string;
```

Defined in: client/src/lib/api/eventRegistrations.ts:16

##### created\_at

```ts
created_at: string;
```

Defined in: client/src/lib/api/eventRegistrations.ts:17

***

### CreateEventRegistrationInput

Defined in: client/src/lib/api/eventRegistrations.ts:20

#### Properties

##### name

```ts
name: string;
```

Defined in: client/src/lib/api/eventRegistrations.ts:21

##### email

```ts
email: string;
```

Defined in: client/src/lib/api/eventRegistrations.ts:22

## Functions

### Client

#### createEventRegistration()

```ts
function createEventRegistration(eventId, input): Promise<EventRegistration>;
```

Defined in: client/src/lib/api/eventRegistrations.ts:34

Records a registration for one event.

##### Parameters

###### eventId

`number`

The event id.

###### input

[`CreateEventRegistrationInput`](#createeventregistrationinput)

The registrant's name and email address.

##### Returns

`Promise`\<[`EventRegistration`](#eventregistration)\>

A promise that resolves to the recorded registration.

##### Example

```ts
const registration = await createEventRegistration(2, { name: 'Denise', email: 'denise@example.org' });
```

***

#### getEventRegistration()

```ts
function getEventRegistration(eventId, registrationId): Promise<EventRegistration>;
```

Defined in: client/src/lib/api/eventRegistrations.ts:57

Reads one event registration back, for the confirmation page.

##### Parameters

###### eventId

`number`

The event id.

###### registrationId

`number`

The registration id.

##### Returns

`Promise`\<[`EventRegistration`](#eventregistration)\>

A promise that resolves to the recorded registration.

##### Example

```ts
const registration = await getEventRegistration(2, 1);
```
