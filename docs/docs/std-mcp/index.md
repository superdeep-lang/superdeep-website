# std.mcp

Model Context Protocol messages and sessions.

```sd
import std.mcp
```

[Related guide](https://superdeep-lang.org/docs/mcp/) · [Module source](https://github.com/superdeep-lang/superdeep/blob/v0.1.0-alpha.1/std/mcp.sd)

## Message

```sd
pub struct Message { method: str, id: str, params: str }
```

## Session

```sd
pub struct Session {
    phase: int, version: str, limit: int, capacity: int, partial: bytes.Buf,
    ids: map.Map[str, bool], active: int, output: str, sent: int
}
```

## session

```sd
pub fn session(limit: int, capacity: int) -> Session
```

## pending

```sd
pub fn pending(s: Session, id: str) -> bool
```

## disconnect

```sd
pub fn disconnect(inout s: Session) -> bool
```

## feed

Feed a single transport byte. None is an incomplete frame. A framing overflow poisons the session, while an invalid complete line is consumed.

```sd
pub fn feed(inout s: Session, c: int) -> Result[Option[Message], str]
```

## receive

```sd
pub fn receive(inout s: Session, line: str) -> Result[Message, str]
```

## reply

```sd
pub fn reply(inout s: Session, id: str, result: str) -> Result[bool, str]
```

## writable

```sd
pub fn writable(s: Session) -> str
```

## written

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

```sd
pub fn version() -> str
```

## member

```sd
pub fn member(d: json.Doc, key: str) -> str
```

## string_field

```sd
pub fn string_field(d: json.Doc, key: str) -> str
```

## request

```sd
pub fn request(id: int, method: str, params: str, capabilities: str) -> Result[str, str]
```

## request_task

```sd
pub fn request_task(id: int, params: str, capabilities: str) -> Result[str, str]
```

## dispatch

```sd
pub fn dispatch[P: Provider](provider: P, wire: str, info: str) -> str
```

## response

```sd
pub fn response(wire: str, id: int, method: str) -> Result[str, str]
```

## post

Streamable HTTP JSON response profile. Origin and identity policy are supplied by the application before entering the dispatch path.

```sd
pub fn post[P: Provider](provider: P, req: http.Request, info: str, authorized: bool, origin: str) -> http.Response
```

## send

```sd
pub fn send(url: str, id: int, method: str, params: str, ca: str, timeout: int) -> Result[str, str]
```

## Completion

```sd
pub struct Completion { value: str, progress: int, cursor: str }
```

## send_progress

```sd
pub fn send_progress(url: str, id: int, method: str, params: str, ca: str, timeout: int, token: str) -> Result[Completion, str]
```

## Task

Task state is scoped to one authorized owner. Callers store it under a provider-issued identifier, never a JSON-RPC correlation ID.

```sd
pub struct Task { id: str, status: str, deadline: int, payload: str }
```

## task

```sd
pub fn task(id: str, now: int, ttl_ms: int) -> Result[Task, str]
```

## advance

```sd
pub fn advance(inout t: Task, now: int, status: str, payload: str) -> Result[bool, str]
```

## Stream

The stream owner forwards complete SSE records. Correlate every final result and reject premature EOF, duplicate completion and late progress.

```sd
pub struct Stream { id: int, method: str, token: str, progress: int, done: bool }
```

## event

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

```sd
pub fn events(id: int, method: str, token: str) -> Decoder
```

## decode

```sd
pub fn decode(inout d: Decoder, part: bytes) -> Result[bool, str]
```

## finish

```sd
pub fn finish(d: Decoder) -> Result[Completion, str]
```
