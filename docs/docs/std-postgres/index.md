# std.postgres

PostgreSQL connections and parameter binding.

```sd
import std.postgres
```

[Related guide](https://superdeep-lang.org/docs/postgres/) · [Module source](https://github.com/superdeep-lang/superdeep/blob/v0.1.0-alpha.1/std/postgres.sd)

[Run a working example](#working-example)

## Response

Read the row count, first scalar, transaction status and server failure flag.

```sd
pub struct Response { rows: int, scalar: str, status: str, failed: bool }
```

## connect

Open a local peer-authenticated PostgreSQL session over a Unix socket. Close it with net.close.

```sd
pub fn connect(socket: str, user: str, database: str) -> Result[int, str]
```

## query

Execute a fixed SQL statement. For runtime text values use query_params and check Response.failed.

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

## Working example

Check argument validation without a database. This empty statement must be rejected before I/O. For a successful call use the linked Unix socket exercise with its text parameters.

[Download example.sd](https://superdeep-lang.org/docs/std-postgres/example.sd) · [Related tutorial](https://superdeep-lang.org/docs/app-ledger/)

```sd
import std.postgres

fn main() {
    let values = Vec[str]()
    let result = postgres.query_params(-1, "", values)
    assert(is_Err(result))
    println("rejected")
}
```

Run `deep run example.sd --release` in a fresh directory. Expect `rejected`.
