# std.toolkit

Run tools and inspect structured results.

```sd
import std.toolkit
```

[Related guide](https://superdeep-lang.org/docs/application-testing/) · [Module source](https://github.com/superdeep-lang/superdeep/blob/v0.1.0-alpha.1/std/toolkit.sd)

[Run a working example](#working-example)

## Verdict

Represent the reviewer’s decision and feedback for a proposed change.

```sd
pub struct Verdict { ok: bool, feedback: str }
```

## Kit

Describe the tools and schemas made available by this executable.

```sd
pub struct Kit { catalog: str, view: str, host: str, revision: str }
```

## Runner

Implement the dispatch boundary between a validated operation and the underlying application.

```sd
pub trait Runner {
    fn invoke(self, name: str, doc: json.Doc) -> Result[str, str]
}
```

## field

Find a root member’s token ID or return -1 when absent.

```sd
pub fn field(d: json.Doc, key: str) -> int
```

## raw

Read a root member in its original JSON representation.

```sd
pub fn raw(d: json.Doc, key: str) -> str
```

## text

Read a string field from a parsed object as decoded text.

```sd
pub fn text(d: json.Doc, key: str) -> str
```

## obj

Check whether a string represents a JSON object accepted by the toolkit.

```sd
pub fn obj(data: str) -> bool
```

## get

Extract the encoded value of a named field directly from JSON text.

```sd
pub fn get(data: str, key: str) -> str
```

## string

Decode a named string field directly from JSON text.

```sd
pub fn string(data: str, key: str) -> str
```

## first

Read the first item of an encoded JSON array.

```sd
pub fn first(data: str) -> str
```

## next

Return the next token after the current subtree or -1 for an invalid token index.

```sd
pub fn next(d: json.Doc, i: int) -> int
```

## tool

Look up a tool’s declaration in the kit by name.

```sd
pub fn tool(kit: Kit, name: str) -> str
```

## call

Validate the request against the kit and invoke the selected runner operation. Check the result for schema and tool errors.

```sd
pub fn call[R: Runner](runner: R, kit: Kit, name: str, data: str) -> Result[str, str]
```

## error

Format a failure message for machine-readable command output.

```sd
pub fn error(message: str) -> str
```

## usage

Generate usage text from the kit’s operations.

```sd
pub fn usage(kit: Kit) -> str
```

## completions

Generate completion text for a supported shell.

```sd
pub fn completions(kit: Kit, shell: str) -> Result[str, str]
```

## command

Dispatch the current command-line arguments through the kit and runner.

```sd
pub fn command[R: Runner](runner: R, kit: Kit) -> Result[str, str]
```

## Working example

Read a raw member and reject invalid object input before attempting a tool call. Return strings preserve JSON encoding.

[Download example.sd](https://superdeep-lang.org/docs/std-toolkit/example.sd) · [Related tutorial](https://superdeep-lang.org/docs/app-inventory/)

```sd
import std.toolkit

fn main() {
    let data = "{\"qty\":7}"
    assert(toolkit.obj(data))
    assert(not toolkit.obj("bad"))
    println(toolkit.get(data, "qty"))
}
```

Run `deep run example.sd --release` in a fresh directory. Expect `7`.
