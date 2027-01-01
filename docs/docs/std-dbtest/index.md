# std.dbtest

Database fixtures, interruption and recovery checks.

```sd
import std.dbtest
```

[Related guide](https://superdeep-lang.org/docs/application-testing/) · [Module source](https://github.com/superdeep-lang/superdeep/blob/v0.1.0-alpha.1/std/dbtest.sd)

## run

```sd
pub fn run(inout e: sql.Engine, script: str) -> str
```

## fresh

```sd
pub fn fresh(file: str, setup: str) -> sql.Engine
```

## reopen

```sd
pub fn reopen(file: str) -> sql.Engine
```

## interrupted

Exercise every incomplete prefix on a separate file. A complete commit must append one frame. Recovery must also remove the incomplete tail.

```sd
pub fn interrupted(file: str, before: str, scratch: str, query: str, expected: str)
```
