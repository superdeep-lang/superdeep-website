# std.cli

Declare command options and parse arguments.

```sd
import std.cli
```

[Related guide](https://superdeep-lang.org/docs/agent-tools/) · [Module source](https://github.com/superdeep-lang/superdeep/blob/v0.1.0-alpha.1/std/cli.sd)

[Run a working example](#working-example)

## Kind

Build a reusable schema. Parsing only reads the two input vectors.

```sd
pub enum Kind { Flag, Text, Integer }
```

## Spec

Describe an option’s names, value kind and default text.

```sd
pub struct Spec { name: str, short: str, kind: Kind, value: str }
```

## Args

Hold parsed options, positional arguments and the help flag.

```sd
pub struct Args { options: Vec[Spec], positional: Vec[str], help: bool }
```

## specs

Start an empty option list. Push declarations before calling parse.

```sd
pub fn specs() -> Vec[Spec]
```

## flag

Declare a switch that becomes true when present.

```sd
pub fn flag(name: str, short: str) -> Spec
```

## text

Declare a string argument with a fallback when omitted.

```sd
pub fn text(name: str, short: str, fallback: str) -> Spec
```

## integer

Declare a signed integer option and store its default in decimal form.

```sd
pub fn integer(name: str, short: str, fallback: int) -> Spec
```

## usage

Format a help message for this command and option list.

```sd
pub fn usage(command: str, schema: Vec[Spec]) -> str
```

## parse

Read a vector of argument strings against the schema. Handle Err for unknown options or invalid values.

```sd
pub fn parse(schema: Vec[Spec], argv: Vec[str]) -> Result[Args, str]
```

## Args.get

Read the stored value by its declared long name. An undeclared name stops execution.

```sd
pub fn get(self, name: str) -> str
```

## Args.enabled

Check whether a declared flag was supplied.

```sd
pub fn enabled(self, name: str) -> bool
```

## Args.number

Read a declared integer as a signed number. Use a matching integer specification.

```sd
pub fn number(self, name: str) -> int
```

## Working example

Build a schema before parsing. The parser borrows both vectors. An absent value or an invalid integer produces an error. Read a number only for a declared integer option.

[Download example.sd](https://superdeep-lang.org/docs/std-cli/example.sd) · [Related tutorial](https://superdeep-lang.org/docs/app-tasks/)

```sd
import std.cli

fn main() {
    var schema = cli.specs()
    push(inout schema, cli.integer("count", "c", 1))
    var argv = Vec[str]()
    push(inout argv, "--count")
    assert(is_Err(cli.parse(schema, argv)))
    push(inout argv, "3")
    let parsed = as_Ok(cli.parse(schema, argv))
    println(parsed.number("count"))
}
```

Run `deep run example.sd --release` in a fresh directory. Expect `3`.
