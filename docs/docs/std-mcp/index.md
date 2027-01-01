# std.mcp

Model Context Protocol messages and sessions.

```sd
import std.mcp
```

[Related guide](https://superdeep-lang.org/docs/mcp/) · [Module source](https://github.com/superdeep-lang/superdeep/blob/v0.1.0-alpha.1/std/mcp.sd)

[Run a working example](#working-example)

## Message

Describe a parsed protocol message for the current session.

```sd
pub struct Message { method: str, id: str, params: str }
```

## Session

Keep pending request IDs and buffered output across incoming messages.

```sd
pub struct Session {
    phase: int, version: str, limit: int, capacity: int, partial: bytes.Buf,
    ids: map.Map[str, bool], active: int, output: str, sent: int
}
```

## session

Create a session with explicit limits for incoming work and outgoing storage.

```sd
pub fn session(limit: int, capacity: int) -> Session
```

## pending

Test whether the supplied request ID still requires a reply.

```sd
pub fn pending(s: Session, id: str) -> bool
```

## disconnect

Close the session and report its disconnect outcome.

```sd
pub fn disconnect(inout s: Session) -> bool
```

## feed

Feed a single transport byte. None is an incomplete frame. A framing overflow poisons the session, while an invalid complete line is consumed.

```sd
pub fn feed(inout s: Session, c: int) -> Result[Option[Message], str]
```

## receive

Read one protocol line and update the session’s request state. Malformed input returns an error.

```sd
pub fn receive(inout s: Session, line: str) -> Result[Message, str]
```

## reply

Queue a result for a pending ID, subject to the session’s output limit.

```sd
pub fn reply(inout s: Session, id: str, result: str) -> Result[bool, str]
```

## writable

Borrow the outstanding output for the next write. Call written with the actual byte count.

```sd
pub fn writable(s: Session) -> str
```

## written

Advance the output cursor by the number of bytes successfully written.

```sd
pub fn written(inout s: Session, count: int) -> bool
```

## Provider

Stateless profile. Build and parse one bounded request at a time. An application supplies its own catalog and authorizes before dispatch.

```sd
pub trait Provider {
    fn call(self, method: str, params: str) -> Result[str, int]
}
```

## version

Return the protocol version used by this release.

```sd
pub fn version() -> str
```

## member

Extract the raw JSON value of a named top-level field.

```sd
pub fn member(d: json.Doc, key: str) -> str
```

## string_field

Decode a named string field from a protocol document.

```sd
pub fn string_field(d: json.Doc, key: str) -> str
```

## request

Construct a JSON-RPC request with explicit client capabilities and a numeric ID.

```sd
pub fn request(id: int, method: str, params: str, capabilities: str) -> Result[str, str]
```

## request_task

Construct a task-oriented tool call with the supplied parameters and capabilities.

```sd
pub fn request_task(id: int, params: str, capabilities: str) -> Result[str, str]
```

## dispatch

Handle a wire request with the supplied provider and server information.

```sd
pub fn dispatch[P: Provider](provider: P, wire: str, info: str) -> str
```

## response

Check that a reply corresponds to the expected request ID and method.

```sd
pub fn response(wire: str, id: int, method: str) -> Result[str, str]
```

## post

Streamable HTTP JSON response profile. Origin and identity policy are supplied by the application before entering the dispatch path.

```sd
pub fn post[P: Provider](provider: P, req: http.Request, info: str, authorized: bool, origin: str) -> http.Response
```

## send

Send a request to an endpoint and return the checked result or a transport or protocol error.

```sd
pub fn send(url: str, id: int, method: str, params: str, ca: str, timeout: int) -> Result[str, str]
```

## Completion

Collect the final reply and progress information from a completed request.

```sd
pub struct Completion { value: str, progress: int, cursor: str }
```

## send_progress

Request progress events for a token while waiting for the final operation result.

```sd
pub fn send_progress(url: str, id: int, method: str, params: str, ca: str, timeout: int, token: str) -> Result[Completion, str]
```

## Task

Task state is scoped to one authorized owner. Callers store it under a provider-issued identifier, never a JSON-RPC correlation ID.

```sd
pub struct Task { id: str, status: str, deadline: int, payload: str }
```

## task

Initialise a task at the supplied time with a bounded lifetime.

```sd
pub fn task(id: str, now: int, ttl_ms: int) -> Result[Task, str]
```

## advance

Update a task’s state and payload. Handle expiry or invalid transitions.

```sd
pub fn advance(inout t: Task, now: int, status: str, payload: str) -> Result[bool, str]
```

## Stream

The stream owner forwards complete SSE records. Correlate every final result and reject premature EOF, duplicate completion and late progress.

```sd
pub struct Stream { id: int, method: str, token: str, progress: int, done: bool }
```

## event

Feed stream data into an event reader. A successful call may still need more input.

```sd
pub fn event(inout s: Stream, data: str) -> Result[Option[str], str]
```

## Decoder

Finite response streams. A transport may split any line, UTF-8 sequence or delimiter. The cursor advances only after a correlated JSON event.

```sd
pub struct Decoder {
    stream: Stream, line: bytes.Buf, payload: bytes.Buf, pending: str, cursor: str,
    value: str, seen: bool, cr: bool, failed: bool, total: int, count: int
}
```

## events

Create a decoder bound to the expected request ID, method and progress token.

```sd
pub fn events(id: int, method: str, token: str) -> Decoder
```

## decode

Feed a byte fragment into an existing decoder, retaining incomplete frames for the next call.

```sd
pub fn decode(inout d: Decoder, part: bytes) -> Result[bool, str]
```

## finish

Collect a completed event stream or report an incomplete or invalid response.

```sd
pub fn finish(d: Decoder) -> Result[Completion, str]
```

## Working example

Format a discovery request with an explicit ID. Keep the ID when checking the response. Building the message does not start a server.

[Download example.sd](https://superdeep-lang.org/docs/std-mcp/example.sd) · [Related tutorial](https://superdeep-lang.org/docs/app-inventory/)

```sd
import std.mcp

fn main() {
    let wire = as_Ok(mcp.request(7, "tools/list", "{}", "{}"))
    assert(find(wire, "tools/list") >= 0)
    assert(is_Err(mcp.request(7, "tools/list", "bad", "{}")))
    println(mcp.version())
}
```

Run `deep run example.sd --release` in a fresh directory. Expect `2026-07-28`.
