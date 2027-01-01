# std.http

HTTP requests, response parsing and routing.

```sd
import std.http
```

[Related guide](https://superdeep-lang.org/docs/services/) · [Module source](https://github.com/superdeep-lang/superdeep/blob/v0.1.0-alpha.1/std/http.sd)

[Run a working example](#working-example)

## Header

Pair a field name with its value. The headers vector can preserve repeated fields.

```sd
pub struct Header { name: str, value: str }
```

## Request

Carry a request method, target path, headers and body through routing.

```sd
pub struct Request { method: str, path: str, headers: Vec[Header], body: str }
```

## Response

Represent the status code, headers and payload of a response.

```sd
pub struct Response { status: int, headers: Vec[Header], body: str }
```

## Route

Associate a method and path pattern with an application-defined handler ID.

```sd
pub struct Route { method: str, pattern: str, id: int }
```

## Router

Store registered routes in lookup order. Add routes before dispatching requests.

```sd
pub struct Router { routes: Vec[Route] }
```

## header

Look up a header by name without regard to ASCII case. Handle a missing field explicitly.

```sd
pub fn header(headers: Vec[Header], name: str) -> Option[str]
```

## parse_request

Decode a complete HTTP request from a string and report malformed framing.

```sd
pub fn parse_request(data: str) -> Result[Request, str]
```

## parse_response

Decode an HTTP response from a complete buffer. Check status separately from parsing success.

```sd
pub fn parse_response(data: str) -> Result[Response, str]
```

## request

Make a request with explicit headers, body, CA file and timeout. Check both the transport result and HTTP status.

```sd
pub fn request(method: str, url: str, headers: Vec[Header], body: str, ca_file: str, timeout_ms: int) -> Result[Response, str]
```

## request_tls13

Require a verified TLS 1.3 negotiation before sending any HTTP bytes.

```sd
pub fn request_tls13(method: str, url: str, headers: Vec[Header], body: str, ca_file: str, timeout_ms: int) -> Result[Response, str]
```

## request_tls13_with

Use a caller-supplied TLS client configuration for a TLS 1.3 request. Experimental and unaudited.

```sd
pub fn request_tls13_with(config: tls.Client, method: str, url: str, headers: Vec[Header], body: str, timeout_ms: int) -> Result[Response, str]
```

## get

Issue a GET request with the supplied time limit and return the response.

```sd
pub fn get(url: str, timeout_ms: int) -> Result[Response, str]
```

## post_json

Send a JSON payload by POST and return the server’s response or a transport error.

```sd
pub fn post_json(url: str, body: str, timeout_ms: int) -> Result[Response, str]
```

## router

Start with an empty route table. Register handlers with add.

```sd
pub fn router() -> Router
```

## add

Register a method, pattern and numeric handler ID in the supplied router.

```sd
pub fn add(inout r: Router, method: str, pattern: str, id: int)
```

## resolve

Exact routes take priority. Parameterized routes use registration order.

```sd
pub fn resolve(r: Router, req: Request) -> int
```

## param

Extract the named path parameter when the request matches the pattern.

```sd
pub fn param(pattern: str, req: Request, key: str) -> Option[str]
```

## status

Construct a response from a status code and a body.

```sd
pub fn status(code: int, body: str) -> Response
```

## json_response

Check the body as JSON and create a JSON response. Invalid JSON returns an error.

```sd
pub fn json_response(code: int, body: str) -> Result[Response, str]
```

## serialize

Encode a response as HTTP wire bytes without opening a socket.

```sd
pub fn serialize(r: Response) -> Result[str, str]
```

## read_request

Await one request on an open file descriptor within the time limit.

```sd
pub async fn read_request(fd: int, timeout_ms: int) -> Result[Request, str]
```

## write_response

Consume and write the response asynchronously, returning the number of bytes written.

```sd
pub async fn write_response(fd: int, move r: Response, timeout_ms: int) -> Result[int, str]
```

## read_tls

Read a request over an existing TLS connection. The alpha TLS implementation is unaudited.

```sd
pub fn read_tls(conn: tls.Conn, timeout_ms: int) -> Result[Request, str]
```

## write_tls

Send an HTTP response on an open TLS connection with a deadline.

```sd
pub fn write_tls(conn: tls.Conn, r: Response, timeout_ms: int) -> Result[int, str]
```

## unique_header

A required header must be unambiguous even across case variants.

```sd
pub fn unique_header(headers: Vec[Header], name: str, value: str) -> bool
```

## async_read_tls

Concurrent, bounded whole-message helpers, using the same parser as TCP.

```sd
pub async fn async_read_tls(conn: tls.Conn, timeout_ms: int) -> Result[Request, str]
```

## async_write_tls

Consume the response while asynchronously sending it over TLS.

```sd
pub async fn async_write_tls(conn: tls.Conn, move r: Response, timeout_ms: int) -> Result[int, str]
```

## Exchange

A connection can carry a bounded series of requests. Preserve any read-ahead bytes exactly. Reuse requires a single explicit keep-alive header and an unambiguous, non-chunked HTTP/1.1 message.

```sd
pub struct Exchange { request: Request, pending: bytes, reuse: bool }
```

## async_next_tls

Await the next TLS exchange, carrying forward pending bytes and the remaining request budget.

```sd
pub async fn async_next_tls(conn: tls.Conn, pending: bytes, remaining_requests: int, timeout_ms: int) -> Result[Exchange, str]
```

## async_reply_tls

Send a TLS reply and apply the connection reuse decision for this exchange.

```sd
pub async fn async_reply_tls(conn: tls.Conn, move r: Response, reuse: bool, timeout_ms: int) -> Result[int, str]
```

## Stream

One message per stream. A reader keeps only the header and a bounded read-ahead window. Payload chunks never accumulate in the parser.

```sd
pub struct Stream {
    fd: int, conn: tls.Conn, ms: int, pending: bytes, left: int, chunked: bool,
    delimiter: bool, state: int
}
```

## Head

Represent the parsed start line, headers and body framing before consuming a payload.

```sd
pub struct Head { method: str, path: str, status: int, headers: Vec[Header], length: int, chunked: bool }
```

## stream_tcp

Wrap an open TCP descriptor for incremental HTTP I/O. The caller still owns the descriptor.

```sd
pub fn stream_tcp(fd: int) -> Stream
```

## stream_tls

Wrap a TLS connection with an I/O time limit for streaming HTTP messages.

```sd
pub fn stream_tls(c: tls.Conn, ms: int) -> Stream
```

## read_head

Consume the start line and fields. Set the response and no-body flags to match the exchange.

```sd
pub fn read_head(inout s: Stream, response: bool, no_body: bool) -> Result[Head, str]
```

## read_body

Empty bytes mark a complete message. EOF before a declared length fails.

```sd
pub fn read_body(inout s: Stream, max: int) -> Result[bytes, str]
```

## write_head

Write a message head and set the stream’s framing state for subsequent body writes.

```sd
pub fn write_head(inout s: Stream, wire: str, response: bool, no_body: bool) -> Result[int, str]
```

## write_body

Send a payload segment using the framing already established by write_head.

```sd
pub fn write_body(inout s: Stream, data: bytes) -> Result[int, str]
```

## finish_body

Complete the current body, including any required final chunk.

```sd
pub fn finish_body(inout s: Stream) -> Result[int, str]
```

## get_many_tls13

One verified TLS session for a bounded sequence of same-origin GETs. Validate every URL before opening the connection. Never pipeline or retry after a partial exchange. Preserve the caller's total deadline.

```sd
pub fn get_many_tls13(config: tls.Client, urls: Vec[str], timeout_ms: int) -> Result[Vec[Response], str]
```

## Working example

Route a request without opening a port. Mutate the table only during registration. Check parsing before dispatching untrusted input.

[Download example.sd](https://superdeep-lang.org/docs/std-http/example.sd) · [Related tutorial](https://superdeep-lang.org/docs/app-status/)

```sd
import std.http

fn main() {
    var routes = http.router()
    http.add(inout routes, "GET", "/stock", 7)
    let request = as_Ok(http.parse_request("GET /stock HTTP/1.1\r\nHost: localhost\r\n\r\n"))
    assert(is_Err(http.parse_request("not a request")))
    println(http.resolve(routes, request))
}
```

Run `deep run example.sd --release` in a fresh directory. Expect `7`.
