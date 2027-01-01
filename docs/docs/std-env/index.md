# std.env

Read environment variables and the working directory.

```sd
import std.env
```

[Related guide](https://superdeep-lang.org/docs/system/) · [Module source](https://github.com/superdeep-lang/superdeep/blob/v0.1.0-alpha.1/std/env.sd)

## get

```sd
pub fn get(name: str) -> Option[str]
```

## cwd

```sd
pub fn cwd() -> Result[str, str]
```
