[**Boston Circular Economy — API Reference**](../../../README.md)

***

[Boston Circular Economy — API Reference](../../../modules.md) / server/src/db/migrations

# server/src/db/migrations

Module migrations.ts. Exports: runMigrations.

## Functions

### Database

#### runMigrations()

```ts
function runMigrations(db): void;
```

Defined in: [server/src/db/migrations.ts:18](https://github.com/hwillGIT/boston-circular-economy/blob/c454a921594b0e9a6c3d5a71a7aa8244cd06d40d/server/src/db/migrations.ts#L18)

Executes database migrations to ensure required tables and schema alterations are applied.
Creates 'users' and 'sessions' tables if they do not exist, and attempts to alter the 'activities' table safely.

##### Parameters

###### db

`Database`

The database connection instance to run migrations on.

##### Returns

`void`

##### Example

```ts
import db from './index.ts';
runMigrations(db);
```
