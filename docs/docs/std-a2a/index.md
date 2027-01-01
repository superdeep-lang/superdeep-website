# std.a2a

Agent cards, messages and Agent2Agent request dispatch.

```sd
import std.a2a
```

[Related guide](https://superdeep-lang.org/docs/agent-tools/) · [Module source](https://github.com/superdeep-lang/superdeep/blob/v0.1.0-alpha.1/std/a2a.sd)

[Run a working example](#working-example)

## card

Describe the kit at its service URL as an Agent Card for discovery.

```sd
pub fn card(kit: toolkit.Kit, url: str) -> str
```

## message

Encode a tool name and JSON arguments as one structured message with the supplied message ID.

```sd
pub fn message(mid: str, name: str, args: str) -> Result[str, str]
```

## request

Send an A2A RPC request with a deadline and return the response or transport error.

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

Create mutable state for a session that may queue work between requests.

```sd
pub fn exchange() -> Exchange
```

## finish

Run the queued operation and update the exchange. An empty queue is an error.

```sd
pub fn finish[R: toolkit.Runner](r: R, kit: toolkit.Kit, inout e: Exchange) -> Result[str, str]
```

## dispatch

Handle a single JSON-RPC request with a runner and its tool catalogue.

```sd
pub fn dispatch[R: toolkit.Runner](r: R, kit: toolkit.Kit, wire: str) -> str
```

## accept

Process a request while retaining task state in the caller’s exchange.

```sd
pub fn accept[R: toolkit.Runner](r: R, kit: toolkit.Kit, wire: str, inout e: Exchange) -> str
```

## rest

Map an HTTP request to an A2A operation and return an HTTP response.

```sd
pub fn rest[R: toolkit.Runner](r: R, kit: toolkit.Kit, req: http.Request, inout e: Exchange) -> http.Response
```

## open_stream

Start the event stream with the first encoded result.

```sd
pub fn open_stream(first: str) -> str
```

## end_stream

Return the closing bytes for a streamed response.

```sd
pub fn end_stream() -> str
```

## changes

Format task changes for the specified request ID.

```sd
pub fn changes(id: str, task: str) -> str
```

## follow

Only interrupted tasks remain open across HTTP requests. Subscribers are read-only and disconnect after 30 seconds. Reconnect using the task ID.

```sd
pub async fn follow(fd: int, revision: str, id: str, tid: str)
```

## Working example

Construct a message locally using JSON arguments. The caller assigns a fresh message ID and handles validation before transport.

[Download example.sd](https://superdeep-lang.org/docs/std-a2a/example.sd) · [Related tutorial](https://superdeep-lang.org/docs/app-routing/)

```sd
import std.a2a

fn main() {
    let msg = as_Ok(a2a.message("sample-1", "quote", "{}"))
    assert(find(msg, "quote") >= 0)
    assert(is_Err(a2a.message("", "quote", "{}")))
    println("ready")
}
```

Run `deep run example.sd --release` in a fresh directory. Expect `ready`.
