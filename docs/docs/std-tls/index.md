# std.tls

Experimental transport connections and listeners. Unaudited in this alpha.

```sd
import std.tls
```

[Related guide](https://superdeep-lang.org/docs/threat-model/) · [Module source](https://github.com/superdeep-lang/superdeep/blob/v0.1.0-alpha.1/std/tls.sd)

## Conn

Explicit close, single operation at a time per handle. Empty ca_file uses OpenSSL's default trust store. Plain TCP is an explicit HTTP-only choice.

```sd
pub struct Conn { id: int }
```

## Listener

```sd
pub struct Listener { id: int }
```

## connect

```sd
pub fn connect(host: str, port: int, server_name: str, ca_file: str, timeout_ms: int) -> Result[Conn, str]
```

## connect_plain

```sd
pub fn connect_plain(host: str, port: int, timeout_ms: int) -> Result[Conn, str]
```

## listen_tls

```sd
pub fn listen_tls(host: str, port: int, cert_file: str, key_file: str) -> Result[Listener, str]
```

## port

```sd
pub fn port(listener: Listener) -> Result[int, str]
```

## accept_tls

```sd
pub fn accept_tls(listener: Listener, timeout_ms: int) -> Result[Conn, str]
```

## read

```sd
pub fn read(conn: Conn, limit: int, timeout_ms: int) -> Result[str, str]
```

## write

```sd
pub fn write(conn: Conn, data: bytes, timeout_ms: int) -> Result[int, str]
```

## version

```sd
pub fn version(conn: Conn) -> Result[str, str]
```

## close

```sd
pub fn close(conn: Conn) -> Result[bool, str]
```

## close_listener

```sd
pub fn close_listener(listener: Listener) -> Result[bool, str]
```

## Client

An explicit lifetime for a trust configuration. Close and recreate the client to rotate CAs. Connections never share sessions or peer names.

```sd
pub struct Client { id: int }
```

## client

```sd
pub fn client(ca_file: str) -> Result[Client, str]
```

## connect_with

```sd
pub fn connect_with(config: Client, host: str, port: int, server_name: str, timeout_ms: int) -> Result[Conn, str]
```

## close_client

```sd
pub fn close_client(config: Client) -> Result[bool, str]
```

## listen_without_tickets

Short-lived clients can opt out of unused post-handshake TLS 1.3 tickets.

```sd
pub fn listen_without_tickets(host: str, port: int, cert_file: str, key_file: str) -> Result[Listener, str]
```

## Server

Immutable OpenSSL context for a group of SO_REUSEPORT reactors. The owner closes it after serve_on joins every worker.

```sd
pub struct Server { id: int }
```

## server

```sd
pub fn server(cert_file: str, key_file: str) -> Result[Server, str]
```

## server_without_tickets

For clients that always start fresh connections, omit the TLS 1.3 post-handshake session tickets. The normal server retains provider defaults.

```sd
pub fn server_without_tickets(cert_file: str, key_file: str) -> Result[Server, str]
```

## close_server

```sd
pub fn close_server(config: Server) -> Result[bool, str]
```

## async_connect_with

```sd
pub async fn async_connect_with(config: Client, ip: str, port: int, server_name: str, ms: int) -> Result[Conn, str]
```

## async_connect

```sd
pub async fn async_connect(ip: str, port: int, server_name: str, ca_file: str, ms: int) -> Result[Conn, str]
```

## async_server

Consume one accepted TCP descriptor, including on a failed handshake.

```sd
pub async fn async_server(config: Server, fd: int, ms: int) -> Result[Conn, str]
```

## async_accept

```sd
pub async fn async_accept(listener: Listener, ms: int) -> Result[Conn, str]
```

## async_read

```sd
pub async fn async_read(conn: Conn, limit: int, ms: int) -> Result[bytes, str]
```

## async_write

```sd
pub async fn async_write(conn: Conn, data: bytes, ms: int) -> Result[int, str]
```
