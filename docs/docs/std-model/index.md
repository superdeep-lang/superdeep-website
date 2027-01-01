# std.model

State machine checks and schedules.

```sd
import std.model
```

[Related guide](https://superdeep-lang.org/docs/model-checking/) · [Module source](https://github.com/superdeep-lang/superdeep/blob/v0.1.0-alpha.1/std/model.sd)

[Run a working example](#working-example)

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

## Working example

Exercise add and remove operations over ten seeded trials. Disable removal from an empty basket. A passing sample covers only the generated paths.

[Download example.sd](https://superdeep-lang.org/docs/std-model/example.sd) · [Related tutorial](https://superdeep-lang.org/docs/model-checking/)

```sd
import std.model

pub struct Basket { count: int }

impl model.Machine for Basket {
    pub fn reset(inout self) { self.count = 0 }
    pub fn enabled(self, action: int) -> bool {
        if action == 0 { return self.count < 3 }
        return self.count > 0
    }
    pub fn step(inout self, action: int) -> str {
        if action == 0 { self.count += 1 }
        else { self.count -= 1 }
        return ""
    }
    pub fn invariant(self) -> str {
        if self.count < 0 or self.count > 3 { return "capacity" }
        return ""
    }
}

fn main() {
    var basket = Basket(0)
    model.check(inout basket, 2, 42, 10, 8)
    println("passed")
}
```

Run `deep run example.sd --release` in a fresh directory. Expect `passed`.
