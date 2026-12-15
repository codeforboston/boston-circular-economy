[**Boston Circular Economy — API Reference**](README.md)

***

[Boston Circular Economy — API Reference](modules.md) / auth.types

# auth.types

Auth Domain Types

## Interfaces

### Types

#### UserPermissions

Defined in: [client/src/lib/types/auth.types.ts:88](https://github.com/hwillGIT/boston-circular-economy/blob/c454a921594b0e9a6c3d5a71a7aa8244cd06d40d/client/src/lib/types/auth.types.ts#L88)

Represents specific action capabilities granted to a user based on their role.

##### Properties

###### canLogActivity

```ts
canLogActivity: boolean;
```

Defined in: [client/src/lib/types/auth.types.ts:89](https://github.com/hwillGIT/boston-circular-economy/blob/c454a921594b0e9a6c3d5a71a7aa8244cd06d40d/client/src/lib/types/auth.types.ts#L89)

###### canSendKudos

```ts
canSendKudos: boolean;
```

Defined in: [client/src/lib/types/auth.types.ts:90](https://github.com/hwillGIT/boston-circular-economy/blob/c454a921594b0e9a6c3d5a71a7aa8244cd06d40d/client/src/lib/types/auth.types.ts#L90)

###### canEndorse

```ts
canEndorse: boolean;
```

Defined in: [client/src/lib/types/auth.types.ts:91](https://github.com/hwillGIT/boston-circular-economy/blob/c454a921594b0e9a6c3d5a71a7aa8244cd06d40d/client/src/lib/types/auth.types.ts#L91)

###### canFlag

```ts
canFlag: boolean;
```

Defined in: [client/src/lib/types/auth.types.ts:92](https://github.com/hwillGIT/boston-circular-economy/blob/c454a921594b0e9a6c3d5a71a7aa8244cd06d40d/client/src/lib/types/auth.types.ts#L92)

###### canCreateEvent

```ts
canCreateEvent: boolean;
```

Defined in: [client/src/lib/types/auth.types.ts:93](https://github.com/hwillGIT/boston-circular-economy/blob/c454a921594b0e9a6c3d5a71a7aa8244cd06d40d/client/src/lib/types/auth.types.ts#L93)

###### canPostPromotion

```ts
canPostPromotion: boolean;
```

Defined in: [client/src/lib/types/auth.types.ts:94](https://github.com/hwillGIT/boston-circular-economy/blob/c454a921594b0e9a6c3d5a71a7aa8244cd06d40d/client/src/lib/types/auth.types.ts#L94)

###### canModerate

```ts
canModerate: boolean;
```

Defined in: [client/src/lib/types/auth.types.ts:95](https://github.com/hwillGIT/boston-circular-economy/blob/c454a921594b0e9a6c3d5a71a7aa8244cd06d40d/client/src/lib/types/auth.types.ts#L95)

###### canManageUsers

```ts
canManageUsers: boolean;
```

Defined in: [client/src/lib/types/auth.types.ts:96](https://github.com/hwillGIT/boston-circular-economy/blob/c454a921594b0e9a6c3d5a71a7aa8244cd06d40d/client/src/lib/types/auth.types.ts#L96)

###### canAccessAdmin

```ts
canAccessAdmin: boolean;
```

Defined in: [client/src/lib/types/auth.types.ts:97](https://github.com/hwillGIT/boston-circular-economy/blob/c454a921594b0e9a6c3d5a71a7aa8244cd06d40d/client/src/lib/types/auth.types.ts#L97)

###### canClaimBusiness

```ts
canClaimBusiness: boolean;
```

Defined in: [client/src/lib/types/auth.types.ts:98](https://github.com/hwillGIT/boston-circular-economy/blob/c454a921594b0e9a6c3d5a71a7aa8244cd06d40d/client/src/lib/types/auth.types.ts#L98)

### Other

#### UserSummary

Defined in: [client/src/lib/types/auth.types.ts:61](https://github.com/hwillGIT/boston-circular-economy/blob/c454a921594b0e9a6c3d5a71a7aa8244cd06d40d/client/src/lib/types/auth.types.ts#L61)

The minimum user identity needed for most UI surfaces.
Embedded in JWT access tokens. Used by:
 - AppHeader (avatar + name)
 - ActivityLogForm (user attribution)
 - LeaderboardRow (rank + name + avatar)
 - LocationCard (social proof: "logged by X")
 - EcoKudos (sender identity)
 - GratitudeFeed (who thanked whom)

##### Extended by

- [`UserSession`](#usersession)

##### Properties

###### id

```ts
id: string;
```

Defined in: [client/src/lib/types/auth.types.ts:62](https://github.com/hwillGIT/boston-circular-economy/blob/c454a921594b0e9a6c3d5a71a7aa8244cd06d40d/client/src/lib/types/auth.types.ts#L62)

###### displayName

```ts
displayName: string;
```

Defined in: [client/src/lib/types/auth.types.ts:63](https://github.com/hwillGIT/boston-circular-economy/blob/c454a921594b0e9a6c3d5a71a7aa8244cd06d40d/client/src/lib/types/auth.types.ts#L63)

###### email

```ts
email: string;
```

Defined in: [client/src/lib/types/auth.types.ts:64](https://github.com/hwillGIT/boston-circular-economy/blob/c454a921594b0e9a6c3d5a71a7aa8244cd06d40d/client/src/lib/types/auth.types.ts#L64)

###### role

```ts
role: UserRole;
```

Defined in: [client/src/lib/types/auth.types.ts:65](https://github.com/hwillGIT/boston-circular-economy/blob/c454a921594b0e9a6c3d5a71a7aa8244cd06d40d/client/src/lib/types/auth.types.ts#L65)

###### avatarColor

```ts
avatarColor: string;
```

Defined in: [client/src/lib/types/auth.types.ts:66](https://github.com/hwillGIT/boston-circular-economy/blob/c454a921594b0e9a6c3d5a71a7aa8244cd06d40d/client/src/lib/types/auth.types.ts#L66)

###### avatarUrl?

```ts
optional avatarUrl?: string;
```

Defined in: [client/src/lib/types/auth.types.ts:67](https://github.com/hwillGIT/boston-circular-economy/blob/c454a921594b0e9a6c3d5a71a7aa8244cd06d40d/client/src/lib/types/auth.types.ts#L67)

***

#### UserSession

Defined in: [client/src/lib/types/auth.types.ts:75](https://github.com/hwillGIT/boston-circular-economy/blob/c454a921594b0e9a6c3d5a71a7aa8244cd06d40d/client/src/lib/types/auth.types.ts#L75)

Extended lightweight entity for authenticated session context.
Stored client-side after login. Slightly more data than summary
but still safe for localStorage / memory.

##### Extends

- [`UserSummary`](#usersummary)

##### Extended by

- [`UserFull`](profile.types.md#userfull)

##### Properties

###### id

```ts
id: string;
```

Defined in: [client/src/lib/types/auth.types.ts:62](https://github.com/hwillGIT/boston-circular-economy/blob/c454a921594b0e9a6c3d5a71a7aa8244cd06d40d/client/src/lib/types/auth.types.ts#L62)

###### Inherited from

[`UserSummary`](#usersummary).[`id`](#id)

###### displayName

```ts
displayName: string;
```

Defined in: [client/src/lib/types/auth.types.ts:63](https://github.com/hwillGIT/boston-circular-economy/blob/c454a921594b0e9a6c3d5a71a7aa8244cd06d40d/client/src/lib/types/auth.types.ts#L63)

###### Inherited from

[`UserSummary`](#usersummary).[`displayName`](#displayname)

###### email

```ts
email: string;
```

Defined in: [client/src/lib/types/auth.types.ts:64](https://github.com/hwillGIT/boston-circular-economy/blob/c454a921594b0e9a6c3d5a71a7aa8244cd06d40d/client/src/lib/types/auth.types.ts#L64)

###### Inherited from

[`UserSummary`](#usersummary).[`email`](#email)

###### role

```ts
role: UserRole;
```

Defined in: [client/src/lib/types/auth.types.ts:65](https://github.com/hwillGIT/boston-circular-economy/blob/c454a921594b0e9a6c3d5a71a7aa8244cd06d40d/client/src/lib/types/auth.types.ts#L65)

###### Inherited from

[`UserSummary`](#usersummary).[`role`](#role)

###### avatarColor

```ts
avatarColor: string;
```

Defined in: [client/src/lib/types/auth.types.ts:66](https://github.com/hwillGIT/boston-circular-economy/blob/c454a921594b0e9a6c3d5a71a7aa8244cd06d40d/client/src/lib/types/auth.types.ts#L66)

###### Inherited from

[`UserSummary`](#usersummary).[`avatarColor`](#avatarcolor)

###### avatarUrl?

```ts
optional avatarUrl?: string;
```

Defined in: [client/src/lib/types/auth.types.ts:67](https://github.com/hwillGIT/boston-circular-economy/blob/c454a921594b0e9a6c3d5a71a7aa8244cd06d40d/client/src/lib/types/auth.types.ts#L67)

###### Inherited from

[`UserSummary`](#usersummary).[`avatarUrl`](#avatarurl)

###### joinedAt

```ts
joinedAt: string;
```

Defined in: [client/src/lib/types/auth.types.ts:76](https://github.com/hwillGIT/boston-circular-economy/blob/c454a921594b0e9a6c3d5a71a7aa8244cd06d40d/client/src/lib/types/auth.types.ts#L76)

###### neighborhood?

```ts
optional neighborhood?: string;
```

Defined in: [client/src/lib/types/auth.types.ts:77](https://github.com/hwillGIT/boston-circular-economy/blob/c454a921594b0e9a6c3d5a71a7aa8244cd06d40d/client/src/lib/types/auth.types.ts#L77)

###### verified

```ts
verified: boolean;
```

Defined in: [client/src/lib/types/auth.types.ts:78](https://github.com/hwillGIT/boston-circular-economy/blob/c454a921594b0e9a6c3d5a71a7aa8244cd06d40d/client/src/lib/types/auth.types.ts#L78)

###### permissions

```ts
permissions: UserPermissions;
```

Defined in: [client/src/lib/types/auth.types.ts:80](https://github.com/hwillGIT/boston-circular-economy/blob/c454a921594b0e9a6c3d5a71a7aa8244cd06d40d/client/src/lib/types/auth.types.ts#L80)

Computed client-side from role

## Type Aliases

### Types

#### UserRole

```ts
type UserRole = "user" | "moderator" | "admin" | "business";
```

Defined in: [client/src/lib/types/auth.types.ts:27](https://github.com/hwillGIT/boston-circular-economy/blob/c454a921594b0e9a6c3d5a71a7aa8244cd06d40d/client/src/lib/types/auth.types.ts#L27)

Represents the hierarchical role of a user in the system.

***

#### AccountStatus

```ts
type AccountStatus = "active" | "suspended" | "banned" | "deleted";
```

Defined in: [client/src/lib/types/auth.types.ts:45](https://github.com/hwillGIT/boston-circular-economy/blob/c454a921594b0e9a6c3d5a71a7aa8244cd06d40d/client/src/lib/types/auth.types.ts#L45)

Represents the current status of a user's account.

## Variables

### Types

#### ROLE\_HIERARCHY

```ts
const ROLE_HIERARCHY: Record<UserRole, number>;
```

Defined in: [client/src/lib/types/auth.types.ts:33](https://github.com/hwillGIT/boston-circular-economy/blob/c454a921594b0e9a6c3d5a71a7aa8244cd06d40d/client/src/lib/types/auth.types.ts#L33)

Maps each UserRole to a numeric hierarchy level for permission comparisons.

## Functions

### Types

#### derivePermissions()

```ts
function derivePermissions(role): UserPermissions;
```

Defined in: [client/src/lib/types/auth.types.ts:109](https://github.com/hwillGIT/boston-circular-economy/blob/c454a921594b0e9a6c3d5a71a7aa8244cd06d40d/client/src/lib/types/auth.types.ts#L109)

Derives a full set of granular permissions based on a user's role.

##### Parameters

###### role

[`UserRole`](#userrole)

The role to evaluate.

##### Returns

[`UserPermissions`](#userpermissions)

An object containing boolean flags for each permission.

##### Example

```ts
const perms = derivePermissions('moderator');
```

### Other

#### createUserSession()

```ts
function createUserSession(data): UserSession;
```

Defined in: [client/src/lib/types/auth.types.ts:139](https://github.com/hwillGIT/boston-circular-economy/blob/c454a921594b0e9a6c3d5a71a7aa8244cd06d40d/client/src/lib/types/auth.types.ts#L139)

Create a UserSession from registration/login API response.
Automatically derives permissions from role.

##### Parameters

###### data

`Omit`\<[`UserSession`](#usersession), `"permissions"`\>

##### Returns

[`UserSession`](#usersession)

***

#### toSummary()

```ts
function toSummary(user): UserSummary;
```

Defined in: [client/src/lib/types/auth.types.ts:150](https://github.com/hwillGIT/boston-circular-economy/blob/c454a921594b0e9a6c3d5a71a7aa8244cd06d40d/client/src/lib/types/auth.types.ts#L150)

Extract a lightweight UserSummary from a full session or profile.
Use when passing user data to components that only need identity.

##### Parameters

###### user

[`UserFull`](profile.types.md#userfull) \| [`UserSession`](#usersession)

##### Returns

[`UserSummary`](#usersummary)

***

#### hasRole()

```ts
function hasRole(userRole, requiredRole): boolean;
```

Defined in: [client/src/lib/types/auth.types.ts:164](https://github.com/hwillGIT/boston-circular-economy/blob/c454a921594b0e9a6c3d5a71a7aa8244cd06d40d/client/src/lib/types/auth.types.ts#L164)

Check if a role has at least the given privilege level.

##### Parameters

###### userRole

[`UserRole`](#userrole)

###### requiredRole

[`UserRole`](#userrole)

##### Returns

`boolean`
