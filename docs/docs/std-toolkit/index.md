# std.toolkit

Run tools and inspect structured results.

```sd
import std.toolkit
```

[Related guide](https://superdeep-lang.org/docs/application-testing/) · [Module source](https://github.com/superdeep-lang/superdeep/blob/v0.1.0-alpha.1/std/toolkit.sd)

## Verdict

```sd
pub struct Verdict { ok: bool, feedback: str }
```

## Kit

```sd
pub struct Kit { catalog: str, view: str, host: str, revision: str }
```

## Runner

```sd
pub trait Runner {
    fn invoke(self, name: str, doc: json.Doc) -> Result[str, str]
}
```

## field

```sd
pub fn field(d: json.Doc, key: str) -> int
```

## raw

```sd
pub fn raw(d: json.Doc, key: str) -> str
```

## text

```sd
pub fn text(d: json.Doc, key: str) -> str
```

## obj

```sd
pub fn obj(data: str) -> bool
```

## get

```sd
pub fn get(data: str, key: str) -> str
```

## string

```sd
pub fn string(data: str, key: str) -> str
```

## first

```sd
pub fn first(data: str) -> str
```

## next

```sd
pub fn next(d: json.Doc, i: int) -> int
```

## tool

```sd
pub fn tool(kit: Kit, name: str) -> str
```

## call

```sd
pub fn call[R: Runner](runner: R, kit: Kit, name: str, data: str) -> Result[str, str]
```

## error

```sd
pub fn error(message: str) -> str
```

## usage

```sd
pub fn usage(kit: Kit) -> str
```

## completions

```sd
pub fn completions(kit: Kit, shell: str) -> Result[str, str]
```

## command

```sd
pub fn command[R: Runner](runner: R, kit: Kit) -> Result[str, str]
```
