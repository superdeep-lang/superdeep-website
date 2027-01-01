# std.replay

Preserve failure evidence for later runs.

```sd
import std.replay
```

[Related guide](https://superdeep-lang.org/docs/replay/) · [Module source](https://github.com/superdeep-lang/superdeep/blob/v0.1.0-alpha.1/std/replay.sd)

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
