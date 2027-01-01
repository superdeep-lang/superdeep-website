# std.reliability

Estimate pass rates from repeated trials.

```sd
import std.reliability
```

[Related guide](https://superdeep-lang.org/docs/repair/) · [Module source](https://github.com/superdeep-lang/superdeep/blob/v0.1.0-alpha.1/std/reliability.sd)

[Run a working example](#working-example)

## Estimates

Report trial and pass counts together with the probabilities of at least one success and all successes in a sample of k.

```sd
pub struct Estimates { trials: int, passes: int, k: int, pass_at_k: float, pass_power_k: float }
```

## estimate

Estimate pass@k and pass^k from c passes in n trials. Invalid counts return an error. Independence depends on the sampling design.

```sd
pub fn estimate(n: int, c: int, k: int) -> Result[Estimates, str]
```

## Working example

Use three trials with two passes and a sample size of two. A sample larger than the trial count is invalid.

[Download example.sd](https://superdeep-lang.org/docs/std-reliability/example.sd) · [Related tutorial](https://superdeep-lang.org/docs/qa/)

```sd
import std.reliability

fn main() {
    let report = as_Ok(reliability.estimate(3, 2, 2))
    assert(is_Err(reliability.estimate(3, 2, 4)))
    println(report.trials)
}
```

Run `deep run example.sd --release` in a fresh directory. Expect `3`.
