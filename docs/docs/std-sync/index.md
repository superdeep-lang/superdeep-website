# std.sync

Channels, mutexes and atomic integers.

```sd
import std.sync
```

[Related guide](https://superdeep-lang.org/docs/threads-and-streams/) · [Module source](https://github.com/superdeep-lang/superdeep/blob/v0.1.0-alpha.1/std/sync.sd)

## Channel

Capacity zero selects an unbounded queue. Close permits draining pending items.

```sd
pub struct Channel[T] { raw: MutPtr }
```

## Mutex

```sd
pub struct Mutex[T] { raw: MutPtr }
```

## Guard

```sd
pub struct Guard[T] { raw: MutPtr, value: T }
```

## AtomicInt

```sd
pub struct AtomicInt { raw: MutPtr }
```

## channel

```sd
pub fn channel[T](capacity: int) -> Channel[T]
```

## send

```sd
pub fn send[T](q: Channel[T], move value: T) -> bool
```

## recv

```sd
pub fn recv[T](q: Channel[T]) -> Option[T]
```

## try_recv

```sd
pub fn try_recv[T](q: Channel[T]) -> Option[T]
```

## close

```sd
pub fn close[T](q: Channel[T])
```

## mutex

```sd
pub fn mutex[T](move value: T) -> Mutex[T]
```

## lock

```sd
pub fn lock[T](m: Mutex[T]) -> Guard[T]
```

## atomic

```sd
pub fn atomic(value: int) -> AtomicInt
```

## load

```sd
pub fn load(a: AtomicInt) -> int
```

## store

```sd
pub fn store(a: AtomicInt, value: int)
```

## fetch_add

```sd
pub fn fetch_add(a: AtomicInt, value: int) -> int
```

## compare_exchange

```sd
pub fn compare_exchange(a: AtomicInt, expected: int, desired: int) -> bool
```
