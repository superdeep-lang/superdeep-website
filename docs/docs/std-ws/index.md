# std.ws

WebSocket frames, streams and transport.

```sd
import std.ws
```

[Related guide](https://superdeep-lang.org/docs/system/) · [Module source](https://github.com/superdeep-lang/superdeep/blob/v0.1.0-alpha.1/std/ws.sd)

[Run a working example](#working-example)

## Frame

Describe one received WebSocket frame, including its operation type and payload.

```sd
pub struct Frame { opcode: int, data: bytes }
```

## Stream

Track transport, role, limits and buffered state over successive frames.

```sd
pub struct Stream {
    fd: int, conn: tls.Conn, client: bool, timeout_ms: int, limit: int,
    partial: int, fragments: Vec[u8], received_close: bool, sent_close: bool
}
```

## tcp

Wrap a connected TCP descriptor with a frame limit and a client or server role.

```sd
pub fn tcp(fd: int, client: bool, limit: int) -> Stream
```

## secure

Wrap an existing TLS connection for framed reads and writes with a deadline.

```sd
pub fn secure(conn: tls.Conn, client: bool, limit: int, timeout_ms: int) -> Stream
```

## encode

Encode an opcode and payload according to the selected client or server role.

```sd
pub fn encode(opcode: int, data: bytes, client: bool) -> Result[bytes, str]
```

## send

Write a frame through the stream and return its byte count or an error.

```sd
pub fn send(inout s: Stream, opcode: int, data: bytes) -> Result[int, str]
```

## recv

Receive the next frame subject to the stream’s configured size limit.

```sd
pub fn recv(inout s: Stream) -> Result[Frame, str]
```

## Working example

Encode a short server text frame. A two-byte header precedes the three payload bytes. Client frames also need masking.

[Download example.sd](https://superdeep-lang.org/docs/std-ws/example.sd) · [Related tutorial](https://superdeep-lang.org/docs/system/)

```sd
import std.ws

fn main() {
    let frame = as_Ok(ws.encode(1, "hey", false))
    assert(frame[2..len(frame)] == "hey")
    println(len(frame))
}
```

Run `deep run example.sd --release` in a fresh directory. Expect `5`.
