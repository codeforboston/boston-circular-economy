[**Boston Circular Economy — API Reference**](../../../README.md)

***

[Boston Circular Economy — API Reference](../../../modules.md) / client/src/lib/eventRegistration

# client/src/lib/eventRegistration

## Type Aliases

### EventRegistrationProblems

```ts
type EventRegistrationProblems = object;
```

Defined in: client/src/lib/eventRegistration.ts:11

One problem per bad field, keyed by field name.

#### Properties

##### name?

```ts
optional name?: string;
```

Defined in: client/src/lib/eventRegistration.ts:12

##### email?

```ts
optional email?: string;
```

Defined in: client/src/lib/eventRegistration.ts:13

## Functions

### isEmailAddress()

```ts
function isEmailAddress(value): boolean;
```

Defined in: client/src/lib/eventRegistration.ts:17

Loose email check, same rule as the server: something before an @, a dot in the domain, no spaces.

#### Parameters

##### value

`string`

#### Returns

`boolean`

***

### validateEventRegistrationForm()

```ts
function validateEventRegistrationForm(name, email): EventRegistrationProblems;
```

Defined in: client/src/lib/eventRegistration.ts:29

Checks the two registration fields. Returns the problems found, or
an empty object when the form is ready to submit.

#### Parameters

##### name

`string`

##### email

`string`

#### Returns

[`EventRegistrationProblems`](#eventregistrationproblems)
