[**Boston Circular Economy — API Reference**](README.md)

***

[Boston Circular Economy — API Reference](modules.md) / admin.types

# admin.types

Admin Domain Types

## Interfaces

### UserAdminRow

Defined in: [client/src/lib/types/admin.types.ts:16](https://github.com/hwillGIT/boston-circular-economy/blob/c454a921594b0e9a6c3d5a71a7aa8244cd06d40d/client/src/lib/types/admin.types.ts#L16)

Lightweight user row for admin user list tables.
Avoids loading full stats/badges for every row.

#### Properties

##### id

```ts
id: string;
```

Defined in: [client/src/lib/types/admin.types.ts:17](https://github.com/hwillGIT/boston-circular-economy/blob/c454a921594b0e9a6c3d5a71a7aa8244cd06d40d/client/src/lib/types/admin.types.ts#L17)

##### displayName

```ts
displayName: string;
```

Defined in: [client/src/lib/types/admin.types.ts:18](https://github.com/hwillGIT/boston-circular-economy/blob/c454a921594b0e9a6c3d5a71a7aa8244cd06d40d/client/src/lib/types/admin.types.ts#L18)

##### email

```ts
email: string;
```

Defined in: [client/src/lib/types/admin.types.ts:19](https://github.com/hwillGIT/boston-circular-economy/blob/c454a921594b0e9a6c3d5a71a7aa8244cd06d40d/client/src/lib/types/admin.types.ts#L19)

##### role

```ts
role: UserRole;
```

Defined in: [client/src/lib/types/admin.types.ts:20](https://github.com/hwillGIT/boston-circular-economy/blob/c454a921594b0e9a6c3d5a71a7aa8244cd06d40d/client/src/lib/types/admin.types.ts#L20)

##### status

```ts
status: AccountStatus;
```

Defined in: [client/src/lib/types/admin.types.ts:21](https://github.com/hwillGIT/boston-circular-economy/blob/c454a921594b0e9a6c3d5a71a7aa8244cd06d40d/client/src/lib/types/admin.types.ts#L21)

##### neighborhood?

```ts
optional neighborhood?: string;
```

Defined in: [client/src/lib/types/admin.types.ts:22](https://github.com/hwillGIT/boston-circular-economy/blob/c454a921594b0e9a6c3d5a71a7aa8244cd06d40d/client/src/lib/types/admin.types.ts#L22)

##### totalActivities

```ts
totalActivities: number;
```

Defined in: [client/src/lib/types/admin.types.ts:23](https://github.com/hwillGIT/boston-circular-economy/blob/c454a921594b0e9a6c3d5a71a7aa8244cd06d40d/client/src/lib/types/admin.types.ts#L23)

##### createdAt

```ts
createdAt: string;
```

Defined in: [client/src/lib/types/admin.types.ts:24](https://github.com/hwillGIT/boston-circular-economy/blob/c454a921594b0e9a6c3d5a71a7aa8244cd06d40d/client/src/lib/types/admin.types.ts#L24)

##### lastActiveAt

```ts
lastActiveAt: string;
```

Defined in: [client/src/lib/types/admin.types.ts:25](https://github.com/hwillGIT/boston-circular-economy/blob/c454a921594b0e9a6c3d5a71a7aa8244cd06d40d/client/src/lib/types/admin.types.ts#L25)

***

### SessionInfo

Defined in: [client/src/lib/types/admin.types.ts:31](https://github.com/hwillGIT/boston-circular-economy/blob/c454a921594b0e9a6c3d5a71a7aa8244cd06d40d/client/src/lib/types/admin.types.ts#L31)

Session info for "Active Sessions" management page.

#### Properties

##### id

```ts
id: string;
```

Defined in: [client/src/lib/types/admin.types.ts:32](https://github.com/hwillGIT/boston-circular-economy/blob/c454a921594b0e9a6c3d5a71a7aa8244cd06d40d/client/src/lib/types/admin.types.ts#L32)

##### ipAddress

```ts
ipAddress: string;
```

Defined in: [client/src/lib/types/admin.types.ts:33](https://github.com/hwillGIT/boston-circular-economy/blob/c454a921594b0e9a6c3d5a71a7aa8244cd06d40d/client/src/lib/types/admin.types.ts#L33)

##### userAgent

```ts
userAgent: string;
```

Defined in: [client/src/lib/types/admin.types.ts:34](https://github.com/hwillGIT/boston-circular-economy/blob/c454a921594b0e9a6c3d5a71a7aa8244cd06d40d/client/src/lib/types/admin.types.ts#L34)

##### lastActive

```ts
lastActive: string;
```

Defined in: [client/src/lib/types/admin.types.ts:35](https://github.com/hwillGIT/boston-circular-economy/blob/c454a921594b0e9a6c3d5a71a7aa8244cd06d40d/client/src/lib/types/admin.types.ts#L35)

##### createdAt

```ts
createdAt: string;
```

Defined in: [client/src/lib/types/admin.types.ts:36](https://github.com/hwillGIT/boston-circular-economy/blob/c454a921594b0e9a6c3d5a71a7aa8244cd06d40d/client/src/lib/types/admin.types.ts#L36)

##### isCurrent

```ts
isCurrent: boolean;
```

Defined in: [client/src/lib/types/admin.types.ts:37](https://github.com/hwillGIT/boston-circular-economy/blob/c454a921594b0e9a6c3d5a71a7aa8244cd06d40d/client/src/lib/types/admin.types.ts#L37)
