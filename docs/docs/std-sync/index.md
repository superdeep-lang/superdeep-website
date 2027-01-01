# std.sync

Channels, mutexes and atomic integers.

```sd
import std.sync
```

[Related guide](https://superdeep-lang.org/docs/threads-and-streams/) · [Module source](https://github.com/superdeep-lang/superdeep/blob/v0.1.0-alpha.1/std/sync.sd)

[Run a working example](#working-example)

## Channel

Capacity zero selects an unbounded queue. Close permits draining pending items.

```sd
pub struct Channel[T] { raw: MutPtr }
```

## Mutex

Share ownership of a value protected by mutual exclusion.

```sd
pub struct Mutex[T] { raw: MutPtr }
```

## Guard

Hold the lock while accessing the guarded value. Let the guard leave scope before acquiring the same lock again.

```sd
pub struct Guard[T] { raw: MutPtr, value: T }
```

## AtomicInt

Share an integer with explicit atomic operations between threads.

```sd
pub struct AtomicInt { raw: MutPtr }
```

## channel

Create a FIFO channel. A positive capacity applies backpressure and zero selects an unbounded queue.

```sd
pub fn channel[T](capacity: int) -> Channel[T]
```

## send

Transfer the payload into the queue. The call can block on a full queue and reports failure when closed.

```sd
pub fn send[T](q: Channel[T], move value: T) -> bool
```

## recv

Wait for a value. A closed and drained queue yields None.

```sd
pub fn recv[T](q: Channel[T]) -> Option[T]
```

## try_recv

Try to receive without waiting. None can mean an empty queue that is still open.

```sd
pub fn try_recv[T](q: Channel[T]) -> Option[T]
```

## close

Close the queue to new sends and wake waiters. Receivers can still drain queued values.

```sd
pub fn close[T](q: Channel[T])
```

## mutex

Transfer an initial value into a shared mutex.

```sd
pub fn mutex[T](move value: T) -> Mutex[T]
```

## lock

Acquire exclusive access and return a guard scoped to the current owner.

```sd
pub fn lock[T](m: Mutex[T]) -> Guard[T]
```

## atomic

Create a shared atomic integer with the specified starting value.

```sd
pub fn atomic(value: int) -> AtomicInt
```

## load

Read the current value atomically.

```sd
pub fn load(a: AtomicInt) -> int
```

## store

Replace the current value atomically.

```sd
pub fn store(a: AtomicInt, value: int)
```

## fetch_add

Add a delta atomically and return the previous value.

```sd
pub fn fetch_add(a: AtomicInt, value: int) -> int
```

## compare_exchange

Replace the value only if it matches expected and report whether the exchange succeeded.

```sd
pub fn compare_exchange(a: AtomicInt, expected: int, desired: int) -> bool
```

## Working example

The sender gives up its payload. Closing ends new sends and the receiver can still consume a queued value.

[Download example.sd](https://superdeep-lang.org/docs/std-sync/example.sd) · [Related tutorial](https://superdeep-lang.org/docs/threads-and-streams/)

```sd
import std.sync

fn main() {
    let channel = sync.channel[str](1)
    assert(sync.send(channel, "done"))
    sync.close(channel)
    println(as_Some(sync.recv(channel)))
    assert(is_None(sync.recv(channel)))
}
```

Run `deep run example.sd --release` in a fresh directory. Expect `done`.
