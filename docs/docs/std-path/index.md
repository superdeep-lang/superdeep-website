# std.path

Join and inspect filesystem paths.

```sd
import std.path
```

[Related guide](https://superdeep-lang.org/docs/system/) · [Module source](https://github.com/superdeep-lang/superdeep/blob/v0.1.0-alpha.1/std/path.sd)

## is_absolute

Lexical POSIX paths. Preserve internal separators and dot segments.

```sd
pub fn is_absolute(path: str) -> bool
```

## join

```sd
pub fn join(base: str, child: str) -> str
```

## dirname

```sd
pub fn dirname(path: str) -> str
```

## basename

```sd
pub fn basename(path: str) -> str
```

## extension

Exclude the dot. A leading dot alone does not introduce an extension.

```sd
pub fn extension(path: str) -> str
```
