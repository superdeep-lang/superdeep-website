# std.sim

Simulated clocks, worlds and event scheduling.

```sd
import std.sim
```

[Related guide](https://superdeep-lang.org/docs/model-checking/) · [Module source](https://github.com/superdeep-lang/superdeep/blob/v0.1.0-alpha.1/std/sim.sd)

## Clock

```sd
pub trait Clock {
    fn now_ms(self) -> int
    fn advance(inout self, ms: int)
}
```

## Entry

```sd
pub struct Entry { key: str, value: str }
```

## World

```sd
pub struct World {
    instant: int, rng: prop.Rng, files: Vec[Entry], replies: Vec[Entry], next: int, output: str
}
```

## world

```sd
pub fn world(start: int, seed: int) -> World
```

## Clock for World.now_ms

```sd
pub fn now_ms(self) -> int
```

## Clock for World.advance

```sd
pub fn advance(inout self, ms: int)
```

## World.draw

```sd
pub fn draw(inout self, low: int, high: int) -> int
```

## World.put

```sd
pub fn put(inout self, key: str, value: str)
```

## World.get

```sd
pub fn get(self, key: str) -> Option[str]
```

## World.emit

```sd
pub fn emit(inout self, value: str)
```

## World.respond

```sd
pub fn respond(inout self, request: str, value: str)
```

## World.send

```sd
pub fn send(inout self, request: str) -> str
```

## World.finish

```sd
pub fn finish(self)
```

## Event

The caller chooses an enabled event by stable ID. Time never advances implicitly. Crashing the node also discards its in-flight messages.

```sd
pub struct Event { due: int, channel: str, payload: str, live: bool }
```

## Scheduler

```sd
pub struct Scheduler {
    now: int, events: Vec[Event], blocked: Vec[Entry], dirty: Vec[Entry], stable: Vec[Entry]
}
```

## scheduler

```sd
pub fn scheduler() -> Scheduler
```

## Scheduler.tick

```sd
pub fn tick(inout self, delta: int)
```

## Scheduler.enqueue

Empty channel denotes a local runnable task.

```sd
pub fn enqueue(inout self, channel: str, payload: str, delay: int) -> int
```

## Scheduler.partition

```sd
pub fn partition(inout self, channel: str, down: bool)
```

## Scheduler.ready

```sd
pub fn ready(self, id: int) -> bool
```

## Scheduler.discard

```sd
pub fn discard(inout self, id: int) -> bool
```

## Scheduler.duplicate

```sd
pub fn duplicate(inout self, id: int) -> int
```

## Scheduler.deliver

```sd
pub fn deliver(inout self, id: int) -> Option[str]
```

## Scheduler.write

```sd
pub fn write(inout self, file: str, data: str)
```

## Scheduler.read

```sd
pub fn read(self, file: str) -> Option[str]
```

## Scheduler.persist

Persist only the first n bytes of a replacement to model a torn file.

```sd
pub fn persist(inout self, file: str, n: int) -> bool
```

## Scheduler.sync

```sd
pub fn sync(inout self, file: str) -> bool
```

## Scheduler.crash

```sd
pub fn crash(inout self)
```
