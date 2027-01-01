# std.http

HTTP requests, response parsing and routing.

```sd
import std.http
```

[Related guide](https://superdeep-lang.org/docs/services/) · [Module source](https://github.com/superdeep-lang/superdeep/blob/v0.1.0-alpha.1/std/http.sd)

## Header

```sd
pub struct Header { name: str, value: str }
```

## Request

```sd
pub struct Request { method: str, path: str, headers: Vec[Header], body: str }
```

## Response

```sd
pub struct Response { status: int, headers: Vec[Header], body: str }
```

## Route

```sd
pub struct Route { method: str, pattern: str, id: int }
```

## Router

```sd
pub struct Router { routes: Vec[Route] }
```

## header

```sd
pub fn header(headers: Vec[Header], name: str) -> Option[str]
```

## parse_request

```sd
pub fn parse_request(data: str) -> Result[Request, str]
```

## parse_response

```sd
pub fn parse_response(data: str) -> Result[Response, str]
```

## request

```sd
pub fn request(method: str, url: str, headers: Vec[Header], body: str, ca_file: str, timeout_ms: int) -> Result[Response, str]
```

## request_tls13

Require a verified TLS 1.3 negotiation before sending any HTTP bytes.

```sd
pub fn request_tls13(method: str, url: str, headers: Vec[Header], body: str, ca_file: str, timeout_ms: int) -> Result[Response, str]
```

## request_tls13_with

```sd
pub fn request_tls13_with(config: tls.Client, method: str, url: str, headers: Vec[Header], body: str, timeout_ms: int) -> Result[Response, str]
```

## get

```sd
pub fn get(url: str, timeout_ms: int) -> Result[Response, str]
```

## post_json

```sd
pub fn post_json(url: str, body: str, timeout_ms: int) -> Result[Response, str]
```

## router

```sd
pub fn router() -> Router
```

## add

```sd
pub fn add(inout r: Router, method: str, pattern: str, id: int)
```

## resolve

Exact routes take priority. Parameterized routes use registration order.

```sd
pub fn resolve(r: Router, req: Request) -> int
```

## param

```sd
pub fn param(pattern: str, req: Request, key: str) -> Option[str]
```

## status

```sd
pub fn status(code: int, body: str) -> Response
```

## json_response

```sd
pub fn json_response(code: int, body: str) -> Result[Response, str]
```

## serialize

```sd
pub fn serialize(r: Response) -> Result[str, str]
```

## read_request

```sd
pub async fn read_request(fd: int, timeout_ms: int) -> Result[Request, str]
```

## write_response

```sd
pub async fn write_response(fd: int, move r: Response, timeout_ms: int) -> Result[int, str]
```

## read_tls

```sd
pub fn read_tls(conn: tls.Conn, timeout_ms: int) -> Result[Request, str]
```

## write_tls

```sd
pub fn write_tls(conn: tls.Conn, r: Response, timeout_ms: int) -> Result[int, str]
```

## unique_header

A required header must be unambiguous even across case variants.

```sd
pub fn unique_header(headers: Vec[Header], name: str, value: str) -> bool
```

## async_read_tls

@on-demand Concurrent, bounded whole-message helpers, using the same parser as TCP.

```sd
pub async fn async_read_tls(conn: tls.Conn, timeout_ms: int) -> Result[Request, str]
```

## async_write_tls

```sd
pub async fn async_write_tls(conn: tls.Conn, move r: Response, timeout_ms: int) -> Result[int, str]
```

## Exchange

A connection can carry a bounded series of requests. Preserve any read-ahead bytes exactly. Reuse requires a single explicit keep-alive header and an unambiguous, non-chunked HTTP/1.1 message.

```sd
pub struct Exchange { request: Request, pending: bytes, reuse: bool }
```

## async_next_tls

```sd
pub async fn async_next_tls(conn: tls.Conn, pending: bytes, remaining_requests: int, timeout_ms: int) -> Result[Exchange, str]
```

## async_reply_tls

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

```sd
pub struct Head { method: str, path: str, status: int, headers: Vec[Header], length: int, chunked: bool }
```

## stream_tcp

```sd
pub fn stream_tcp(fd: int) -> Stream
```

## stream_tls

```sd
pub fn stream_tls(c: tls.Conn, ms: int) -> Stream
```

## read_head

```sd
pub fn read_head(inout s: Stream, response: bool, no_body: bool) -> Result[Head, str]
```

## read_body

Empty bytes mark a complete message. EOF before a declared length fails.

```sd
pub fn read_body(inout s: Stream, max: int) -> Result[bytes, str]
```

## write_head

```sd
pub fn write_head(inout s: Stream, wire: str, response: bool, no_body: bool) -> Result[int, str]
```

## write_body

```sd
pub fn write_body(inout s: Stream, data: bytes) -> Result[int, str]
```

## finish_body

```sd
pub fn finish_body(inout s: Stream) -> Result[int, str]
```

## get_many_tls13

One verified TLS session for a bounded sequence of same-origin GETs. Validate every URL before opening the connection. Never pipeline or retry after a partial exchange. Preserve the caller's total deadline.

```sd
pub fn get_many_tls13(config: tls.Client, urls: Vec[str], timeout_ms: int) -> Result[Vec[Response], str]
```
