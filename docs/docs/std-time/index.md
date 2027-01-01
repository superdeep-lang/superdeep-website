# std.time

Read clocks, measure durations and sleep.

```sd
import std.time
```

[Related guide](https://superdeep-lang.org/docs/system/) · [Module source](https://github.com/superdeep-lang/superdeep/blob/v0.1.0-alpha.1/std/time.sd)

## monotonic_ns

```sd
pub fn monotonic_ns() -> int
```

## unix_ms

```sd
pub fn unix_ms() -> int
```

## sleep_ms

```sd
pub fn sleep_ms(ms: int)
```

## async_sleep_ms

Zero milliseconds yields to other ready tasks.

```sd
pub async fn async_sleep_ms(ms: int) -> Result[bool, str]
```
