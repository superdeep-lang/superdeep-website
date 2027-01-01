# std.load

Measure repeated work and summarise latency samples.

```sd
import std.load
```

[Related guide](https://superdeep-lang.org/docs/service-verification/) · [Module source](https://github.com/superdeep-lang/superdeep/blob/v0.1.0-alpha.1/std/load.sd)

[Run a working example](#working-example)

## Report

Hold the sample counts, latency statistics and error measurements for a workload.

```sd
pub struct Report {
    workload: str, concurrency: int, warmup: int, samples: int, duration_ns: int,
    errors: int, error_ppm: int, p50_ns: int, p95_ns: int, p99_ns: int, max_ns: int
}
```

## Workload

Implement one unit of timed work for the measurement runner.

```sd
pub trait Workload {
    fn attempt(inout self) -> bool
}
```

## summarize

Consume recorded latencies to produce a report with the supplied run metadata.

```sd
pub fn summarize(name: str, concurrency: int, warmup: int, samples: int, duration_ns: int, errors: int, move values: Vec[int]) -> Report
```

## measure

Warm up the workload before measuring the requested number of samples.

```sd
pub fn measure[W: Workload](inout job: W, name: str, warmup: int, samples: int) -> Report
```

## require

Fail the check when the error rate or 95th percentile latency exceeds its limit.

```sd
pub fn require(r: Report, max_error_ppm: int, max_p95_ns: int)
```

## Working example

Summarize three synthetic latency samples in nanoseconds. The nearest-rank 95th percentile is the largest observation here.

[Download example.sd](https://superdeep-lang.org/docs/std-load/example.sd) · [Related tutorial](https://superdeep-lang.org/docs/service-verification/)

```sd
import std.load

fn main() {
    var times = Vec[int]()
    for n in 1..4 { push(inout times, n * 10) }
    let r = load.summarize("demo", 1, 0, 3, 60, 0, move times)
    assert(r.p50_ns == 20)
    println(r.p95_ns)
}
```

Run `deep run example.sd --release` in a fresh directory. Expect `30`.
