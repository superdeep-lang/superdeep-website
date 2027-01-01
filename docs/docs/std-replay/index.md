# std.replay

Preserve failure evidence for later runs.

```sd
import std.replay
```

[Related guide](https://superdeep-lang.org/docs/replay/) · [Module source](https://github.com/superdeep-lang/superdeep/blob/v0.1.0-alpha.1/std/replay.sd)

[Run a working example](#working-example)

## Input

Hold the decoded inputs and context needed to reproduce a recorded run.

```sd
pub struct Input {
    schema: int, kind: str, ordinal: int, seed: int, trials: int, trial: int,
    low: int, high: int, limit: int, original: str, reduced: str, rule: str
}
```

## decode

Parse a replay record and report malformed or unsupported input before running a scenario.

```sd
pub fn decode(text: str) -> Result[Input, str]
```

## Working example

Round-trip a canonical counterexample. A replay token must include a valid trial index, positive ordinal and rule name.

[Download example.sd](https://superdeep-lang.org/docs/std-replay/example.sd) · [Related tutorial](https://superdeep-lang.org/docs/replay/)

```sd
import std.replay

fn main() {
    let input = replay.Input(1, "int", 1, 7, 10, 0, 0, 100, 1, "70", "30", "bounds")
    let decoded = as_Ok(replay.decode(input.to_json()))
    assert(is_Err(replay.decode("{}")))
    println(decoded.rule)
}
```

Run `deep run example.sd --release` in a fresh directory. Expect `bounds`.
