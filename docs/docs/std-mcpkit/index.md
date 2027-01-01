# std.mcpkit

MCP request handling, events and delivery.

```sd
import std.mcpkit
```

[Related guide](https://superdeep-lang.org/docs/mcp-events/) · [Module source](https://github.com/superdeep-lang/superdeep/blob/v0.1.0-alpha.1/std/mcpkit.sd)

[Run a working example](#working-example)

## dispatch

Route one JSON-RPC message through the generated runner and catalogue for the selected protocol mode.

```sd
pub fn dispatch[R: toolkit.Runner](r: R, kit: toolkit.Kit, wire: str, legacy: bool) -> str
```

## Watch

One negotiated stdio task subscription per connection. Cancellation ends the subscription, independent of cancellation of any underlying job.

```sd
pub struct Watch { id: str, ids: str, last: str }
```

## watch

Initialise state for observing changes across requests.

```sd
pub fn watch() -> Watch
```

## before

Update watch state before dispatching a request and return any preliminary output.

```sd
pub fn before(inout s: Watch, kit: toolkit.Kit, wire: str) -> str
```

## changed

Compare the observed state after dispatch and construct the relevant notification.

```sd
pub fn changed(inout s: Watch, kit: toolkit.Kit, wire: str) -> str
```

## Delivery

Keep transport uncertainty distinct from a remote rejection. A caller must reconcile an unknown outcome before issuing another non-idempotent request.

```sd
pub enum Delivery { NotSent, Unknown, Rejected, Complete, Task, InputRequired }
```

## Reply

Inspect the classified server response, including protocol and tool outcomes.

```sd
pub struct Reply { delivery: Delivery, data: str }
```

## decode

Classify a wire response against the expected request ID.

```sd
pub fn decode(wire: str, id: int) -> Reply
```

## send

Call an MCP endpoint with explicit capabilities and return a classified reply.

```sd
pub fn send(url: str, id: int, method: str, params: str, caps: str, ca: str, timeout: int) -> Reply
```

## task_caps

Build the capability declaration for task-aware clients.

```sd
pub fn task_caps() -> str
```

## start_task

Submit a named tool call as a task so that work can continue after submission.

```sd
pub fn start_task(url: str, id: int, name: str, args: str, ca: str, timeout: int) -> Reply
```

## get_task

Retrieve the current task state using the returned key.

```sd
pub fn get_task(url: str, id: int, key: str, ca: str, timeout: int) -> Reply
```

## update_task

Send requested follow-up input for an existing task.

```sd
pub fn update_task(url: str, id: int, key: str, responses: str, ca: str, timeout: int) -> Reply
```

## cancel_task

Request cancellation of the task identified by the supplied key.

```sd
pub fn cancel_task(url: str, id: int, key: str, ca: str, timeout: int) -> Reply
```

## poll_events

Poll a named event source from a saved cursor.

```sd
pub fn poll_events(url: str, id: int, name: str, cursor: str, ca: str, timeout: int) -> Reply
```

## Working example

Match the reply ID to the request before consuming a result. An unrelated reply leaves the original outcome unknown.

[Download example.sd](https://superdeep-lang.org/docs/std-mcpkit/example.sd) · [Related tutorial](https://superdeep-lang.org/docs/app-inventory/)

```sd
import std.mcpkit

fn main() {
    let wire = "{\"jsonrpc\":\"2.0\",\"id\":2,\"result\":{}}"
    let reply = mcpkit.decode(wire, 1)
    assert(reply.delivery == mcpkit.Delivery.Unknown)
    println(reply.data)
}
```

Run `deep run example.sd --release` in a fresh directory. Expect `uncorrelated reply`.
