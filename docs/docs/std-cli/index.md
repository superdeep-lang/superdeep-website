# std.cli

Declare command options and parse arguments.

```sd
import std.cli
```

[Related guide](https://superdeep-lang.org/docs/agent-tools/) · [Module source](https://github.com/superdeep-lang/superdeep/blob/v0.1.0-alpha.1/std/cli.sd)

## Kind

Build a reusable schema. Parsing only reads the two input vectors.

```sd
pub enum Kind { Flag, Text, Integer }
```

## Spec

```sd
pub struct Spec { name: str, short: str, kind: Kind, value: str }
```

## Args

```sd
pub struct Args { options: Vec[Spec], positional: Vec[str], help: bool }
```

## specs

```sd
pub fn specs() -> Vec[Spec]
```

## flag

```sd
pub fn flag(name: str, short: str) -> Spec
```

## text

```sd
pub fn text(name: str, short: str, fallback: str) -> Spec
```

## integer

```sd
pub fn integer(name: str, short: str, fallback: int) -> Spec
```

## usage

```sd
pub fn usage(command: str, schema: Vec[Spec]) -> str
```

## parse

```sd
pub fn parse(schema: Vec[Spec], argv: Vec[str]) -> Result[Args, str]
```

## Args.get

```sd
pub fn get(self, name: str) -> str
```

## Args.enabled

```sd
pub fn enabled(self, name: str) -> bool
```

## Args.number

```sd
pub fn number(self, name: str) -> int
```
