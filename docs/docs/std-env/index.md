# std.env

Read environment variables and the working directory.

```sd
import std.env
```

[Related guide](https://superdeep-lang.org/docs/system/) · [Module source](https://github.com/superdeep-lang/superdeep/blob/v0.1.0-alpha.1/std/env.sd)

[Run a working example](#working-example)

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

## Working example

Check the working directory without printing its contents. Handle a missing or invalid variable name before reading its value.

[Download example.sd](https://superdeep-lang.org/docs/std-env/example.sd) · [Related tutorial](https://superdeep-lang.org/docs/system/)

```sd
import std.env

fn main() {
    let dir = as_Ok(env.cwd())
    assert(starts_with(dir, "/"))
    assert(is_None(env.get("bad=name")))
    println("absolute")
}
```

Run `deep run example.sd --release` in a fresh directory. Expect `absolute`.
