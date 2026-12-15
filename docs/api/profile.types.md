[**Boston Circular Economy — API Reference**](README.md)

***

[Boston Circular Economy — API Reference](modules.md) / profile.types

# profile.types

Profile Domain Types

## Interfaces

### UserFull

Defined in: [client/src/lib/types/profile.types.ts:21](https://github.com/hwillGIT/boston-circular-economy/blob/c454a921594b0e9a6c3d5a71a7aa8244cd06d40d/client/src/lib/types/profile.types.ts#L21)

Full user entity loaded on demand. Used by:
 - UserProfile page (public or own)
 - Account Settings page
 - Admin UserManager panel

Never stored in JWT. Fetched via GET /api/v1/users/:id

#### Extends

- [`UserSession`](auth.types.md#usersession)

#### Properties

##### id

```ts
id: string;
```

Defined in: [client/src/lib/types/auth.types.ts:62](https://github.com/hwillGIT/boston-circular-economy/blob/c454a921594b0e9a6c3d5a71a7aa8244cd06d40d/client/src/lib/types/auth.types.ts#L62)

###### Inherited from

[`UserSession`](auth.types.md#usersession).[`id`](auth.types.md#id-1)

##### displayName

```ts
displayName: string;
```

Defined in: [client/src/lib/types/auth.types.ts:63](https://github.com/hwillGIT/boston-circular-economy/blob/c454a921594b0e9a6c3d5a71a7aa8244cd06d40d/client/src/lib/types/auth.types.ts#L63)

###### Inherited from

[`UserSession`](auth.types.md#usersession).[`displayName`](auth.types.md#displayname-1)

##### email

```ts
email: string;
```

Defined in: [client/src/lib/types/auth.types.ts:64](https://github.com/hwillGIT/boston-circular-economy/blob/c454a921594b0e9a6c3d5a71a7aa8244cd06d40d/client/src/lib/types/auth.types.ts#L64)

###### Inherited from

[`UserSession`](auth.types.md#usersession).[`email`](auth.types.md#email-1)

##### role

```ts
role: UserRole;
```

Defined in: [client/src/lib/types/auth.types.ts:65](https://github.com/hwillGIT/boston-circular-economy/blob/c454a921594b0e9a6c3d5a71a7aa8244cd06d40d/client/src/lib/types/auth.types.ts#L65)

###### Inherited from

[`UserSession`](auth.types.md#usersession).[`role`](auth.types.md#role-1)

##### avatarColor

```ts
avatarColor: string;
```

Defined in: [client/src/lib/types/auth.types.ts:66](https://github.com/hwillGIT/boston-circular-economy/blob/c454a921594b0e9a6c3d5a71a7aa8244cd06d40d/client/src/lib/types/auth.types.ts#L66)

###### Inherited from

[`UserSession`](auth.types.md#usersession).[`avatarColor`](auth.types.md#avatarcolor-1)

##### avatarUrl?

```ts
optional avatarUrl?: string;
```

Defined in: [client/src/lib/types/auth.types.ts:67](https://github.com/hwillGIT/boston-circular-economy/blob/c454a921594b0e9a6c3d5a71a7aa8244cd06d40d/client/src/lib/types/auth.types.ts#L67)

###### Inherited from

[`UserSession`](auth.types.md#usersession).[`avatarUrl`](auth.types.md#avatarurl-1)

##### joinedAt

```ts
joinedAt: string;
```

Defined in: [client/src/lib/types/auth.types.ts:76](https://github.com/hwillGIT/boston-circular-economy/blob/c454a921594b0e9a6c3d5a71a7aa8244cd06d40d/client/src/lib/types/auth.types.ts#L76)

###### Inherited from

[`UserSession`](auth.types.md#usersession).[`joinedAt`](auth.types.md#joinedat)

##### neighborhood?

```ts
optional neighborhood?: string;
```

Defined in: [client/src/lib/types/auth.types.ts:77](https://github.com/hwillGIT/boston-circular-economy/blob/c454a921594b0e9a6c3d5a71a7aa8244cd06d40d/client/src/lib/types/auth.types.ts#L77)

###### Inherited from

[`UserSession`](auth.types.md#usersession).[`neighborhood`](auth.types.md#neighborhood)

##### verified

```ts
verified: boolean;
```

Defined in: [client/src/lib/types/auth.types.ts:78](https://github.com/hwillGIT/boston-circular-economy/blob/c454a921594b0e9a6c3d5a71a7aa8244cd06d40d/client/src/lib/types/auth.types.ts#L78)

###### Inherited from

[`UserSession`](auth.types.md#usersession).[`verified`](auth.types.md#verified)

##### permissions

```ts
permissions: UserPermissions;
```

Defined in: [client/src/lib/types/auth.types.ts:80](https://github.com/hwillGIT/boston-circular-economy/blob/c454a921594b0e9a6c3d5a71a7aa8244cd06d40d/client/src/lib/types/auth.types.ts#L80)

Computed client-side from role

###### Inherited from

[`UserSession`](auth.types.md#usersession).[`permissions`](auth.types.md#permissions)

##### status

```ts
status: AccountStatus;
```

Defined in: [client/src/lib/types/profile.types.ts:23](https://github.com/hwillGIT/boston-circular-economy/blob/c454a921594b0e9a6c3d5a71a7aa8244cd06d40d/client/src/lib/types/profile.types.ts#L23)

Account management

##### createdAt

```ts
createdAt: string;
```

Defined in: [client/src/lib/types/profile.types.ts:24](https://github.com/hwillGIT/boston-circular-economy/blob/c454a921594b0e9a6c3d5a71a7aa8244cd06d40d/client/src/lib/types/profile.types.ts#L24)

##### updatedAt

```ts
updatedAt: string;
```

Defined in: [client/src/lib/types/profile.types.ts:25](https://github.com/hwillGIT/boston-circular-economy/blob/c454a921594b0e9a6c3d5a71a7aa8244cd06d40d/client/src/lib/types/profile.types.ts#L25)

##### bio?

```ts
optional bio?: string;
```

Defined in: [client/src/lib/types/profile.types.ts:28](https://github.com/hwillGIT/boston-circular-economy/blob/c454a921594b0e9a6c3d5a71a7aa8244cd06d40d/client/src/lib/types/profile.types.ts#L28)

Profile

##### profileComplete

```ts
profileComplete: number;
```

Defined in: [client/src/lib/types/profile.types.ts:29](https://github.com/hwillGIT/boston-circular-economy/blob/c454a921594b0e9a6c3d5a71a7aa8244cd06d40d/client/src/lib/types/profile.types.ts#L29)

##### stats

```ts
stats: UserStats;
```

Defined in: [client/src/lib/types/profile.types.ts:32](https://github.com/hwillGIT/boston-circular-economy/blob/c454a921594b0e9a6c3d5a71a7aa8244cd06d40d/client/src/lib/types/profile.types.ts#L32)

Gamification stats (aggregated server-side)

##### badges

```ts
badges: UserBadge[];
```

Defined in: [client/src/lib/types/profile.types.ts:35](https://github.com/hwillGIT/boston-circular-economy/blob/c454a921594b0e9a6c3d5a71a7aa8244cd06d40d/client/src/lib/types/profile.types.ts#L35)

Achievement badges earned

##### streak

```ts
streak: UserStreak;
```

Defined in: [client/src/lib/types/profile.types.ts:38](https://github.com/hwillGIT/boston-circular-economy/blob/c454a921594b0e9a6c3d5a71a7aa8244cd06d40d/client/src/lib/types/profile.types.ts#L38)

Active streak info

##### tier

```ts
tier: UserTier;
```

Defined in: [client/src/lib/types/profile.types.ts:41](https://github.com/hwillGIT/boston-circular-economy/blob/c454a921594b0e9a6c3d5a71a7aa8244cd06d40d/client/src/lib/types/profile.types.ts#L41)

Tier progression
