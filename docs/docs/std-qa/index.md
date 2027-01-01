# std.qa

Run checks and record test outcomes.

```sd
import std.qa
```

[Related guide](https://superdeep-lang.org/docs/qa/) · [Module source](https://github.com/superdeep-lang/superdeep/blob/v0.1.0-alpha.1/std/qa.sd)

## event

Observable outcomes are explicit. A runner can require an event even when a test's ordinary assertions all pass.

```sd
pub fn event(name: str)
```

## skip

```sd
pub fn skip(reason: str)
```

## equal

```sd
pub fn equal(label: str, actual: int, expected: int)
```

## unchanged

```sd
pub fn unchanged(label: str, before: int, after: int)
```

## text

```sd
pub fn text(label: str, actual: str, expected: str)
```

## provider

A provider is an explicit choice by the caller. Never substitute a fake.

```sd
pub fn provider() -> str
```

## example

```sd
pub fn example(id: str)
```

## compare_int

Compare every target to the caller's independent oracle, even when all implementations would agree with one another on the same wrong answer.

```sd
pub fn compare_int(target: str, input: int, observed: int, expected: int)
```
