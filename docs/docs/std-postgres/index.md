# std.postgres

PostgreSQL connections and parameter binding.

```sd
import std.postgres
```

[Related guide](https://superdeep-lang.org/docs/postgres/) · [Module source](https://github.com/superdeep-lang/superdeep/blob/v0.1.0-alpha.1/std/postgres.sd)

## Response

```sd
pub struct Response { rows: int, scalar: str, status: str, failed: bool }
```

## connect

```sd
pub fn connect(socket: str, user: str, database: str) -> Result[int, str]
```

## query

```sd
pub fn query(fd: int, sql: str) -> Result[Response, str]
```

## query_params

One unnamed statement and portal per execution. PostgreSQL infers text parameter types from the SQL. Sync restores a usable protocol boundary after server-side errors. On an I/O or framing Err, close the session.

```sd
pub fn query_params(fd: int, sql: str, values: Vec[str]) -> Result[Response, str]
```

## migrate

Own a fresh session. Disconnect on any error to abort its transaction. Use one trusted DDL statement per element. Never pass user strings as SQL.

```sd
pub fn migrate(socket: str, user: str, database: str, changes: Vec[str], commit: bool) -> Result[bool, str]
```
