# std.env

Read environment variables and the working directory.

```sd
import std.env
```

[Related guide](https://superdeep-lang.org/docs/system/) · [Module source](https://github.com/superdeep-lang/superdeep/blob/v0.1.0-alpha.1/std/env.sd)

## get

Read a process environment variable. Missing or invalid names return None.

```sd
pub fn get(name: str) -> Option[str]
```

## cwd

Return the current working directory or an operating system error.

```sd
pub fn cwd() -> Result[str, str]
```
