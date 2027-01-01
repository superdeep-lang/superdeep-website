# std.qa

Run checks and record test outcomes.

```sd
import std.qa
```

[Related guide](https://superdeep-lang.org/docs/qa/) · [Module source](https://github.com/superdeep-lang/superdeep/blob/v0.1.0-alpha.1/std/qa.sd)

[Run a working example](#working-example)

## event

Observable outcomes are explicit. A runner can require an event even when a test's ordinary assertions all pass.

```sd
pub fn event(name: str)
```

## skip

Mark the current check as skipped with a nonempty reason that the test runner can record.

```sd
pub fn skip(reason: str)
```

## equal

Compare signed integers and include the label and both values on failure.

```sd
pub fn equal(label: str, actual: int, expected: int)
```

## unchanged

Check a value before and after an operation expected to leave it intact.

```sd
pub fn unchanged(label: str, before: int, after: int)
```

## text

Compare text exactly and report a labelled mismatch.

```sd
pub fn text(label: str, actual: str, expected: str)
```

## provider

A provider is an explicit choice by the caller. Never substitute a fake.

```sd
pub fn provider() -> str
```

## example

Record a named example so the runner can check that the expected case was reached.

```sd
pub fn example(id: str)
```

## compare_int

Compare every target to the caller's independent oracle, even when all implementations would agree with one another on the same wrong answer.

```sd
pub fn compare_int(target: str, input: int, observed: int, expected: int)
```

## Working example

A labelled comparison stops a failing test at the first mismatch. Change the expected value to exercise the failure path.

[Download example.sd](https://superdeep-lang.org/docs/std-qa/example.sd) · [Related tutorial](https://superdeep-lang.org/docs/app-review/)

```sd
import std.qa

fn main() {
    qa.equal("items", 2 + 3, 5)
    qa.text("state", "ready", "ready")
    println("passed")
}
```

Run `deep run example.sd --release` in a fresh directory. Expect `passed`.
