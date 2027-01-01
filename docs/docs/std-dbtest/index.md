# std.dbtest

Database fixtures, interruption and recovery checks.

```sd
import std.dbtest
```

[Related guide](https://superdeep-lang.org/docs/application-testing/) · [Module source](https://github.com/superdeep-lang/superdeep/blob/v0.1.0-alpha.1/std/dbtest.sd)

[Run a working example](#working-example)

## run

Execute a test script against the supplied engine and capture its output.

```sd
pub fn run(inout e: sql.Engine, script: str) -> str
```

## fresh

Create a clean test database at the given file and apply the setup script. Use a disposable path.

```sd
pub fn fresh(file: str, setup: str) -> sql.Engine
```

## reopen

Open the saved database again to check persisted state.

```sd
pub fn reopen(file: str) -> sql.Engine
```

## interrupted

Exercise every incomplete prefix on a separate file. A complete commit must append one frame. Recovery must also remove the incomplete tail.

```sd
pub fn interrupted(file: str, before: str, scratch: str, query: str, expected: str)
```

## Working example

Create a private in-memory table, add a row and inspect the selected label. Use a fresh fixture for each test.

[Download example.sd](https://superdeep-lang.org/docs/std-dbtest/example.sd) · [Related tutorial](https://superdeep-lang.org/docs/application-testing/)

```sd
import std.dbtest

fn main() {
    var db = dbtest.fresh(":memory:", "CREATE TABLE items (id INT PRIMARY KEY, label TEXT);")
    dbtest.run(inout db, "INSERT INTO items VALUES (1, 'pen');")
    let result = dbtest.run(inout db, "SELECT label FROM items;")
    assert(find(result, "pen") >= 0)
    println("pen")
}
```

Run `deep run example.sd --release` in a fresh directory. Expect `pen`.
