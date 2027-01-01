# std.ws

WebSocket frames, streams and transport.

```sd
import std.ws
```

[Related guide](https://superdeep-lang.org/docs/system/) · [Module source](https://github.com/superdeep-lang/superdeep/blob/v0.1.0-alpha.1/std/ws.sd)

## Frame

```sd
pub struct Frame { opcode: int, data: bytes }
```

## Stream

```sd
pub struct Stream {
    fd: int, conn: tls.Conn, client: bool, timeout_ms: int, limit: int,
    partial: int, fragments: Vec[u8], received_close: bool, sent_close: bool
}
```

## tcp

```sd
pub fn tcp(fd: int, client: bool, limit: int) -> Stream
```

## secure

```sd
pub fn secure(conn: tls.Conn, client: bool, limit: int, timeout_ms: int) -> Stream
```

## encode

```sd
pub fn encode(opcode: int, data: bytes, client: bool) -> Result[bytes, str]
```

## send

```sd
pub fn send(inout s: Stream, opcode: int, data: bytes) -> Result[int, str]
```

## recv

```sd
pub fn recv(inout s: Stream) -> Result[Frame, str]
```
