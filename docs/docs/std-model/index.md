# std.model

State machine checks and schedules.

```sd
import std.model
```

[Related guide](https://superdeep-lang.org/docs/model-checking/) · [Module source](https://github.com/superdeep-lang/superdeep/blob/v0.1.0-alpha.1/std/model.sd)

## Machine

Model the system and its reference state. Reset both before replaying another schedule.

```sd
pub trait Machine {
    fn reset(inout self)
    fn enabled(self, action: int) -> bool
    fn step(inout self, action: int) -> str
    fn invariant(self) -> str
}
```

## check

Action IDs are 0..size. A stable rank per (seed, draw, action) selects among currently enabled actions without rejection loops at dead ends.

```sd
pub fn check[M: Machine](inout m: M, size: int, seed: int, trials: int, depth: int)
```

## schedule

Apply the specified action sequence to the machine and record the run context for replay.

```sd
pub fn schedule[M: Machine](inout m: M, name: str, inputs: str, faults: str, size: int, actions: Vec[int])
```
