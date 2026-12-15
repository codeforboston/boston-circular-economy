[**Boston Circular Economy — API Reference**](../README.md)

***

[Boston Circular Economy — API Reference](../modules.md) / api/registrations

# api/registrations

Provider registration requests: record a request (name + contact) for a
provider. A registration is a request recorded in the sandbox, not a live
booking — the provider still confirms by phone.

## Interfaces

### Registration

Defined in: client/src/lib/api/registrations.ts:10

#### Properties

##### id

```ts
id: number;
```

Defined in: client/src/lib/api/registrations.ts:11

##### location\_id

```ts
location_id: number;
```

Defined in: client/src/lib/api/registrations.ts:12

##### name

```ts
name: string;
```

Defined in: client/src/lib/api/registrations.ts:13

##### contact

```ts
contact: string;
```

Defined in: client/src/lib/api/registrations.ts:14

##### created\_at

```ts
created_at: string;
```

Defined in: client/src/lib/api/registrations.ts:15

***

### CreateRegistrationInput

Defined in: client/src/lib/api/registrations.ts:18

#### Properties

##### location\_id

```ts
location_id: number;
```

Defined in: client/src/lib/api/registrations.ts:19

##### name

```ts
name: string;
```

Defined in: client/src/lib/api/registrations.ts:20

##### contact

```ts
contact: string;
```

Defined in: client/src/lib/api/registrations.ts:21

## Functions

### Client

#### createRegistration()

```ts
function createRegistration(input): Promise<Registration>;
```

Defined in: client/src/lib/api/registrations.ts:33

Records a registration request for a provider.

##### Parameters

###### input

[`CreateRegistrationInput`](#createregistrationinput)

The provider id, the requester's name, and a phone number
or email address.

##### Returns

`Promise`\<[`Registration`](#registration)\>

A promise that resolves to the recorded registration.

##### Example

```ts
const registration = await createRegistration({ location_id: 12, name: 'Denise', contact: '617-555-0100' });
```

***

#### listRegistrations()

```ts
function listRegistrations(locationId): Promise<Registration[]>;
```

Defined in: client/src/lib/api/registrations.ts:49

Lists the registration requests recorded for one provider.

##### Parameters

###### locationId

`number`

The provider's location id.

##### Returns

`Promise`\<[`Registration`](#registration)[]\>

A promise that resolves to the recorded registrations.

##### Example

```ts
const requests = await listRegistrations(12);
```
