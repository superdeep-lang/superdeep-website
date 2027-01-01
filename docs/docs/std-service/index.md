# std.service

Instrument calls and test service behaviour.

```sd
import std.service
```

[Related guide](https://superdeep-lang.org/docs/services/) · [Module source](https://github.com/superdeep-lang/superdeep/blob/v0.1.0-alpha.1/std/service.sd)

## Handler

```sd
pub trait Handler {
    fn handle(inout self, request: http.Request) -> http.Response
}
```

## exercise

```sd
pub fn exercise[H: Handler](inout handler: H, c: contract.Example)
```

## send

```sd
pub fn send(origin: str, ca: str, timeout_ms: int, c: contract.Example) -> Result[http.Response, str]
```

## live

```sd
pub fn live(origin: str, ca: str, timeout_ms: int, c: contract.Example)
```

## Exchange

A single-use, ordered transcript. Compare all declared fields and the exact request body. Transport-added headers are allowed.

```sd
pub struct Exchange { request: http.Request, status: int, json: str }
```

## Stub

```sd
pub struct Stub { calls: Vec[Exchange], next: int }
```

## stub

```sd
pub fn stub() -> Stub
```

## Stub.expect

```sd
pub fn expect(inout self, move request: http.Request, status: int, body: str)
```

## Stub.finish

```sd
pub fn finish(self)
```

## Handler for Stub.handle

```sd
pub fn handle(inout self, request: http.Request) -> http.Response
```

## loopback

Report readiness only after bind. Bound both waiting for a peer and reading its request, and close an accepted peer on a failed read.

```sd
pub fn loopback() -> int
```

## loopback_tls

```sd
pub fn loopback_tls(cert: str, key: str) -> tls.Listener
```

## Pending

```sd
pub struct Pending { fd: int, request: http.Request }
```

## receive

```sd
pub async fn receive(listener: int, timeout_ms: int) -> Result[Pending, str]
```

## respond

```sd
pub async fn respond(fd: int, move response: http.Response, timeout_ms: int) -> Result[int, str]
```

## Span

```sd
pub struct Span { trace: str, operation: str, status: int, duration_ns: int, bytes: int }
```

## observe

```sd
pub fn observe[H: Handler](inout h: H, req: http.Request, trace: str, operation: str, inout spans: Vec[Span]) -> http.Response
```

## get_h2

A pinned, optional curl provider for authenticated HTTP/2 GET. Require the negotiated protocol and retain status separately from response bytes.

```sd
pub fn get_h2(binary: str, digest: str, ca: str, url: str, cwd: str) -> Result[http.Response, str]
```
