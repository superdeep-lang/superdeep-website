# std.mcpkit

MCP request handling, events and delivery.

```sd
import std.mcpkit
```

[Related guide](https://superdeep-lang.org/docs/mcp-events/) · [Module source](https://github.com/superdeep-lang/superdeep/blob/v0.1.0-alpha.1/std/mcpkit.sd)

## dispatch

```sd
pub fn dispatch[R: toolkit.Runner](r: R, kit: toolkit.Kit, wire: str, legacy: bool) -> str
```

## Watch

One negotiated stdio task subscription per connection. Cancellation ends the subscription, independent of cancellation of any underlying job.

```sd
pub struct Watch { id: str, ids: str, last: str }
```

## watch

```sd
pub fn watch() -> Watch
```

## before

```sd
pub fn before(inout s: Watch, kit: toolkit.Kit, wire: str) -> str
```

## changed

```sd
pub fn changed(inout s: Watch, kit: toolkit.Kit, wire: str) -> str
```

## Delivery

Keep transport uncertainty distinct from a remote rejection. A caller must reconcile an unknown outcome before issuing another non-idempotent request.

```sd
pub enum Delivery { NotSent, Unknown, Rejected, Complete, Task, InputRequired }
```

## Reply

```sd
pub struct Reply { delivery: Delivery, data: str }
```

## decode

```sd
pub fn decode(wire: str, id: int) -> Reply
```

## send

```sd
pub fn send(url: str, id: int, method: str, params: str, caps: str, ca: str, timeout: int) -> Reply
```

## task_caps

```sd
pub fn task_caps() -> str
```

## start_task

```sd
pub fn start_task(url: str, id: int, name: str, args: str, ca: str, timeout: int) -> Reply
```

## get_task

```sd
pub fn get_task(url: str, id: int, key: str, ca: str, timeout: int) -> Reply
```

## update_task

```sd
pub fn update_task(url: str, id: int, key: str, responses: str, ca: str, timeout: int) -> Reply
```

## cancel_task

```sd
pub fn cancel_task(url: str, id: int, key: str, ca: str, timeout: int) -> Reply
```

## poll_events

```sd
pub fn poll_events(url: str, id: int, name: str, cursor: str, ca: str, timeout: int) -> Reply
```
