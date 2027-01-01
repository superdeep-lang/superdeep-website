# std.load

Measure repeated work and summarise latency samples.

```sd
import std.load
```

[Related guide](https://superdeep-lang.org/docs/service-verification/) · [Module source](https://github.com/superdeep-lang/superdeep/blob/v0.1.0-alpha.1/std/load.sd)

## Report

```sd
pub struct Report {
    workload: str, concurrency: int, warmup: int, samples: int, duration_ns: int,
    errors: int, error_ppm: int, p50_ns: int, p95_ns: int, p99_ns: int, max_ns: int
}
```

## Workload

```sd
pub trait Workload {
    fn attempt(inout self) -> bool
}
```

## summarize

```sd
pub fn summarize(name: str, concurrency: int, warmup: int, samples: int, duration_ns: int, errors: int, move values: Vec[int]) -> Report
```

## measure

```sd
pub fn measure[W: Workload](inout job: W, name: str, warmup: int, samples: int) -> Report
```

## require

```sd
pub fn require(r: Report, max_error_ppm: int, max_p95_ns: int)
```
