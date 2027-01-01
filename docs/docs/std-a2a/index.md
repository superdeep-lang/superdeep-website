# std.a2a

Agent cards, messages and Agent2Agent request dispatch.

```sd
import std.a2a
```

[Related guide](https://superdeep-lang.org/docs/agent-tools/) · [Module source](https://github.com/superdeep-lang/superdeep/blob/v0.1.0-alpha.1/std/a2a.sd)

## card

```sd
pub fn card(kit: toolkit.Kit, url: str) -> str
```

## message

```sd
pub fn message(mid: str, name: str, args: str) -> Result[str, str]
```

## request

```sd
pub fn request(url: str, method: str, params: str, ca: str, timeout: int) -> Result[str, str]
```

## Exchange

HTTP acknowledges a checkpoint before starting a nonblocking or streamed tool. The host consumes pending work once, even when the peer disconnects.

```sd
pub struct Exchange {
    http_peer: bool, rpc_id: str, stream: bool, watch: str,
    tid: str, ctx: str, name: str, args: str, fingerprint: str
}
```

## exchange

```sd
pub fn exchange() -> Exchange
```

## finish

```sd
pub fn finish[R: toolkit.Runner](r: R, kit: toolkit.Kit, inout e: Exchange) -> Result[str, str]
```

## dispatch

```sd
pub fn dispatch[R: toolkit.Runner](r: R, kit: toolkit.Kit, wire: str) -> str
```

## accept

```sd
pub fn accept[R: toolkit.Runner](r: R, kit: toolkit.Kit, wire: str, inout e: Exchange) -> str
```

## rest

```sd
pub fn rest[R: toolkit.Runner](r: R, kit: toolkit.Kit, req: http.Request, inout e: Exchange) -> http.Response
```

## open_stream

```sd
pub fn open_stream(first: str) -> str
```

## end_stream

```sd
pub fn end_stream() -> str
```

## changes

```sd
pub fn changes(id: str, task: str) -> str
```

## follow

Only interrupted tasks remain open across HTTP requests. Subscribers are read-only and disconnect after 30 seconds. Reconnect using the task ID.

```sd
pub async fn follow(fd: int, revision: str, id: str, tid: str)
```
