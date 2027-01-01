# std.thread

Spawn and join worker threads.

```sd
import std.thread
```

[Related guide](https://superdeep-lang.org/docs/threads-and-streams/) · [Module source](https://github.com/superdeep-lang/superdeep/blob/v0.1.0-alpha.1/std/thread.sd)

## JoinHandle

The last owner joins automatically, even on an early return.

```sd
pub struct JoinHandle[T] { raw: MutPtr }
```

## spawn

```sd
pub fn spawn[T](move job: fn() -> T) -> JoinHandle[T]
```

## join

```sd
pub fn join[T](move handle: JoinHandle[T]) -> T
```
