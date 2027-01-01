# std.time

Read clocks, measure durations and sleep.

```sd
import std.time
```

[Related guide](https://superdeep-lang.org/docs/system/) · [Module source](https://github.com/superdeep-lang/superdeep/blob/v0.1.0-alpha.1/std/time.sd)

## monotonic_ns

Read a monotonic timestamp in nanoseconds for durations and deadlines.

```sd
pub fn monotonic_ns() -> int
```

## unix_ms

Read wall-clock milliseconds since the Unix epoch for external timestamps.

```sd
pub fn unix_ms() -> int
```

## sleep_ms

Pause the calling thread for the specified number of milliseconds.

```sd
pub fn sleep_ms(ms: int)
```

## async_sleep_ms

Zero milliseconds yields to other ready tasks.

```sd
pub async fn async_sleep_ms(ms: int) -> Result[bool, str]
```
