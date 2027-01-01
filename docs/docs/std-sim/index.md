# std.sim

Simulated clocks, worlds and event scheduling.

```sd
import std.sim
```

[Related guide](https://superdeep-lang.org/docs/model-checking/) · [Module source](https://github.com/superdeep-lang/superdeep/blob/v0.1.0-alpha.1/std/sim.sd)

[Run a working example](#working-example)

## Clock

Provide a simulated time source that a test can advance explicitly.

```sd
pub trait Clock {
    fn now_ms(self) -> int
    fn advance(inout self, ms: int)
}
```

## Entry

Pair a simulated key with its stored value.

```sd
pub struct Entry { key: str, value: str }
```

## World

Group deterministic time, random state, storage and observable events for one test.

```sd
pub struct World {
    instant: int, rng: prop.Rng, files: Vec[Entry], replies: Vec[Entry], next: int, output: str
}
```

## world

Initialise a world at a chosen time with a seed that can be reused for replay.

```sd
pub fn world(start: int, seed: int) -> World
```

## Clock for World.now_ms

Read the current simulated time in milliseconds.

```sd
pub fn now_ms(self) -> int
```

## Clock for World.advance

Move the simulated clock forward without sleeping on the host.

```sd
pub fn advance(inout self, ms: int)
```

## World.draw

Draw a value within the given bounds using the world’s reproducible random stream.

```sd
pub fn draw(inout self, low: int, high: int) -> int
```

## World.put

Write a value into simulated key-value storage.

```sd
pub fn put(inout self, key: str, value: str)
```

## World.get

Return the value for a simulated key or None when missing.

```sd
pub fn get(self, key: str) -> Option[str]
```

## World.emit

Append a value to the observable event log.

```sd
pub fn emit(inout self, value: str)
```

## World.respond

Set up a response to an expected outgoing request.

```sd
pub fn respond(inout self, request: str, value: str)
```

## World.send

Match a simulated request to its prepared response.

```sd
pub fn send(inout self, request: str) -> str
```

## World.finish

Check that the simulation consumed the expected interactions.

```sd
pub fn finish(self)
```

## Event

The caller chooses an enabled event by stable ID. Time never advances implicitly. Crashing the node also discards its in-flight messages.

```sd
pub struct Event { due: int, channel: str, payload: str, live: bool }
```

## Scheduler

Control event delivery, partitions and persistence faults in a repeatable test.

```sd
pub struct Scheduler {
    now: int, events: Vec[Event], blocked: Vec[Entry], dirty: Vec[Entry], stable: Vec[Entry]
}
```

## scheduler

Create an empty scheduler with its own simulation state.

```sd
pub fn scheduler() -> Scheduler
```

## Scheduler.tick

Advance the scheduler’s virtual time by the supplied delta.

```sd
pub fn tick(inout self, delta: int)
```

## Scheduler.enqueue

Empty channel denotes a local runnable task.

```sd
pub fn enqueue(inout self, channel: str, payload: str, delay: int) -> int
```

## Scheduler.partition

Interrupt or restore delivery on the named channel.

```sd
pub fn partition(inout self, channel: str, down: bool)
```

## Scheduler.ready

Check whether a live event is due and can cross its channel.

```sd
pub fn ready(self, id: int) -> bool
```

## Scheduler.discard

Drop a scheduled event by ID and report whether it could be discarded.

```sd
pub fn discard(inout self, id: int) -> bool
```

## Scheduler.duplicate

Schedule a copy of an event and return the copy’s identifier.

```sd
pub fn duplicate(inout self, id: int) -> int
```

## Scheduler.deliver

Deliver a ready event once and return its payload, or None if unavailable.

```sd
pub fn deliver(inout self, id: int) -> Option[str]
```

## Scheduler.write

Change the volatile contents of a simulated file.

```sd
pub fn write(inout self, file: str, data: str)
```

## Scheduler.read

Read the simulated file’s current contents if present.

```sd
pub fn read(self, file: str) -> Option[str]
```

## Scheduler.persist

Persist only the first n bytes of a replacement to model a torn file.

```sd
pub fn persist(inout self, file: str, n: int) -> bool
```

## Scheduler.sync

Persist the full simulated file so the next crash can recover it.

```sd
pub fn sync(inout self, file: str) -> bool
```

## Scheduler.crash

Simulate loss of volatile state and recover the persisted data.

```sd
pub fn crash(inout self)
```

## Working example

Move a simulated clock forward without sleeping. The seed also makes random draws reproducible.

[Download example.sd](https://superdeep-lang.org/docs/std-sim/example.sd) · [Related tutorial](https://superdeep-lang.org/docs/model-checking/)

```sd
import std.sim

fn main() {
    var world = sim.world(100, 7)
    world.advance(20)
    println(world.now_ms())
}
```

Run `deep run example.sd --release` in a fresh directory. Expect `120`.
