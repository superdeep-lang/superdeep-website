# std.thread

Spawn and join worker threads.

```sd
import std.thread
```

[Related guide](https://superdeep-lang.org/docs/threads-and-streams/) · [Module source](https://github.com/superdeep-lang/superdeep/blob/v0.1.0-alpha.1/std/thread.sd)

[Run a working example](#working-example)

## JoinHandle

The last owner joins automatically, even on an early return.

```sd
pub struct JoinHandle[T] { raw: MutPtr }
```

## spawn

Move a closure into a native worker. Keep its handle until the result is needed.

```sd
pub fn spawn[T](move job: fn() -> T) -> JoinHandle[T]
```

## join

Consume a join handle, wait for completion and return the worker’s result.

```sd
pub fn join[T](move handle: JoinHandle[T]) -> T
```

## Working example

Move inputs into a native worker. Joining consumes the handle and waits for its result. Use a native host with threads.

[Download example.sd](https://superdeep-lang.org/docs/std-thread/example.sd) · [Related tutorial](https://superdeep-lang.org/docs/app-rollup/)

```sd
import std.thread

fn main() {
    let input = 21
    let task = thread.spawn(move || -> int { return input * 2 })
    println(thread.join(move task))
}
```

Run `deep run example.sd --release` in a fresh directory. Expect `42`.
