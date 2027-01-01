# std.reliability

Estimate pass rates from repeated trials.

```sd
import std.reliability
```

[Related guide](https://superdeep-lang.org/docs/repair/) · [Module source](https://github.com/superdeep-lang/superdeep/blob/v0.1.0-alpha.1/std/reliability.sd)

## Estimates

```sd
pub struct Estimates { trials: int, passes: int, k: int, pass_at_k: float, pass_power_k: float }
```

## estimate

```sd
pub fn estimate(n: int, c: int, k: int) -> Result[Estimates, str]
```
