# std.service

Instrument calls and test service behaviour.

```sd
import std.service
```

[Related guide](https://superdeep-lang.org/docs/services/) · [Module source](https://github.com/superdeep-lang/superdeep/blob/v0.1.0-alpha.1/std/service.sd)

[Run a working example](#working-example)

## Handler

Implement the request handler used by the application or by a test substitute.

```sd
pub trait Handler {
    fn handle(inout self, request: http.Request) -> http.Response
}
```

## exercise

Run a contract example directly against a handler and check the response.

```sd
pub fn exercise[H: Handler](inout handler: H, c: contract.Example)
```

## send

Make the example request against an origin within a deadline. Check the returned response against the contract separately.

```sd
pub fn send(origin: str, ca: str, timeout_ms: int, c: contract.Example) -> Result[http.Response, str]
```

## live

Send an example to a live origin and assert that its response satisfies the contract.

```sd
pub fn live(origin: str, ca: str, timeout_ms: int, c: contract.Example)
```

## Exchange

A single-use, ordered transcript. Compare all declared fields and the exact request body. Transport-added headers are allowed.

```sd
pub struct Exchange { request: http.Request, status: int, json: str }
```

## Stub

Maintain expected HTTP requests and the responses a test should receive.

```sd
pub struct Stub { calls: Vec[Exchange], next: int }
```

## stub

Create a substitute handler with an empty set of expectations.

```sd
pub fn stub() -> Stub
```

## Stub.expect

Move an expected request into the stub with the status and body to return.

```sd
pub fn expect(inout self, move request: http.Request, status: int, body: str)
```

## Stub.finish

Assert that all expected interactions were consumed.

```sd
pub fn finish(self)
```

## Handler for Stub.handle

Check the incoming request against the next expectation and return the configured response.

```sd
pub fn handle(inout self, request: http.Request) -> http.Response
```

## loopback

Report readiness only after bind. Bound both waiting for a peer and reading its request, and close an accepted peer on a failed read.

```sd
pub fn loopback() -> int
```

## loopback_tls

Create a local TLS test listener with a certificate and key. Use disposable test credentials.

```sd
pub fn loopback_tls(cert: str, key: str) -> tls.Listener
```

## Pending

Hold the accepted connection and request until the caller sends a reply.

```sd
pub struct Pending { fd: int, request: http.Request }
```

## receive

Await a request on a listener and return the pending exchange or an error.

```sd
pub async fn receive(listener: int, timeout_ms: int) -> Result[Pending, str]
```

## respond

Consume a response and write it to the accepted connection within a time limit.

```sd
pub async fn respond(fd: int, move response: http.Response, timeout_ms: int) -> Result[int, str]
```

## Span

Record the trace and operation metadata for one observed HTTP call.

```sd
pub struct Span { trace: str, operation: str, status: int, duration_ns: int, bytes: int }
```

## observe

Invoke a handler and append a measurement to the caller’s span vector.

```sd
pub fn observe[H: Handler](inout h: H, req: http.Request, trace: str, operation: str, inout spans: Vec[Span]) -> http.Response
```

## get_h2

A pinned, optional curl provider for authenticated HTTP/2 GET. Require the negotiated protocol and retain status separately from response bytes.

```sd
pub fn get_h2(binary: str, digest: str, ca: str, url: str, cwd: str) -> Result[http.Response, str]
```

## Working example

Build a request for a local fixture and queue a matching response without opening sockets. Calling finish checks that all expectations were consumed.

[Download example.sd](https://superdeep-lang.org/docs/std-service/example.sd) · [Related tutorial](https://superdeep-lang.org/docs/services/)

```sd
import std.service
import std.contract

fn main() {
    let c = contract.Example("ready", "GET", "/status", "", 200, "{}")
    var server = service.stub()
    let expected = contract.request(c)
    server.expect(move expected, 200, "{}")
    let request = contract.request(c)
    let response = server.handle(request)
    assert(response.status == 200)
    server.finish()
    println(request.path)
}
```

Run `deep run example.sd --release` in a fresh directory. Expect `/status`.
