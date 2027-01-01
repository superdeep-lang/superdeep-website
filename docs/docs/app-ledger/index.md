# A PostgreSQL lookup

Bind a text value to a query over a local PostgreSQL socket.

[Download source](https://superdeep-lang.org/docs/app-ledger/ledger.sd) · [View code](#source-code) · [Agent prompt](#agent-prompt) · [All projects](https://superdeep-lang.org/apps/)

## 1. Prepare the project

Use an empty folder. Save the download as `ledger.sd`. Choose the [supported Mac setup](https://superdeep-lang.org/start/) or an existing [experimental Linux workspace](https://superdeep-lang.org/docs/workspaces/#prepared-linux-environment). Use local sample data.

```sh
deep --version
deep doctor --json
deep check ledger.sd
deep test ledger.sd --release
deep build ledger.sd --release -o ledger
```

## 2. Run the example

Use a disposable local PostgreSQL instance with peer authentication. No schema changes are needed. A two-row table exists only during the query. Set `SOCKET` to the full Unix socket filename for your instance, including the port suffix.

```sh
./ledger
./ledger "$SOCKET" "$USER" postgres pen
./ledger "$SOCKET" "$USER" postgres missing
```

The second command prints `7`. The last prints `Item not found`. The unit test exercises a closed descriptor without requiring a database. Run both live lookups separately to test the connection.

`query_params` binds the item as text at `$1`. Keep SQL and identifiers fixed. This client returns the first scalar and row count. It does not support binary values or SQL NULL parameters. Close the descriptor after any framing error.

## 3. Verify the result

Look up pen for 7 and an unknown product for no match. Use a local test database only. See the [reference](https://superdeep-lang.org/docs/std-postgres/) for the underlying API.

## Agent prompt

```prompt
Use Superdeep 0.1.0-alpha.1. Bind a text value to a query over a local PostgreSQL socket.
Read https://superdeep-lang.org/llms.txt and https://superdeep-lang.org/docs/app-ledger/index.md for the exact source and steps. Use https://superdeep-lang.org/docs/language/index.md for syntax. Consult https://superdeep-lang.org/docs/std-postgres/index.md and https://superdeep-lang.org/docs/commands/index.md.
Check uname -sm, deep --version and deep doctor --json in the workspace. Follow https://superdeep-lang.org/docs/workspaces/index.md for the selected host. Use the supported Apple Silicon kit only on Darwin arm64. Linux x86_64 requires an explicitly selected experimental source build already in the workspace. Ask before installing anything. If this workspace cannot run the compiler, provide a plan and clearly mark all unrun checks. Use a fresh local directory and sample data.
Look up pen for 7 and an unknown product for no match. Use a local test database only. Run the lesson tests. Report commands, results and unverified behavior. Do not publish.
```

## Source code

`ledger.sd` is the complete source.

```sd
import std.postgres
import std.net

fn lookup(fd: int, item: str) -> Result[str, str] {
    var values = Vec[str]()
    push(inout values, item)
    let sql = "SELECT qty::text FROM (VALUES ('pen',7),('book',3)) AS stock(item,qty) WHERE item = $1::text"
    let reply = postgres.query_params(fd, sql, values)?
    if reply.failed { return Result.Err("Query failed") }
    if reply.rows != 1 { return Result.Err("Item not found") }
    return Result.Ok(reply.scalar)
}

fn test_sql() {
    assert(is_Err(lookup(-1, "pen")))
}

fn main() {
    if arg_count() != 4 {
        println("Usage: ledger SOCKET USER DATABASE ITEM")
        return
    }
    let fd = as_Ok(postgres.connect(arg(0), arg(1), arg(2)))
    let result = lookup(fd, arg(3))
    let closed = net.close(fd)
    match result {
        Ok(value) => { println(value) }
        Err(msg) => { println(msg) }
    }
}
```
