# std.tls

Experimental transport connections and listeners. Unaudited in this alpha.

```sd
import std.tls
```

[Related guide](https://superdeep-lang.org/docs/threat-model/) · [Module source](https://github.com/superdeep-lang/superdeep/blob/v0.1.0-alpha.1/std/tls.sd)

[Run a working example](#working-example)

## Conn

Explicit close, single operation at a time per handle. Empty ca_file uses OpenSSL's default trust store. Plain TCP is an explicit HTTP-only choice.

```sd
pub struct Conn { id: int }
```

## Listener

Hold an experimental TLS listening socket. Close it separately from accepted connections.

```sd
pub struct Listener { id: int }
```

## connect

Open a TLS connection with a server name, CA file and deadline. This implementation is unaudited.

```sd
pub fn connect(host: str, port: int, server_name: str, ca_file: str, timeout_ms: int) -> Result[Conn, str]
```

## connect_plain

Open a plain connection through the same I/O interface. This option provides no TLS protection.

```sd
pub fn connect_plain(host: str, port: int, timeout_ms: int) -> Result[Conn, str]
```

## listen_tls

Start a TLS listener with the configured certificate and key for local experiments.

```sd
pub fn listen_tls(host: str, port: int, cert_file: str, key_file: str) -> Result[Listener, str]
```

## port

Return the port bound to the listener.

```sd
pub fn port(listener: Listener) -> Result[int, str]
```

## accept_tls

Accept a TLS connection and return a separate connection handle.

```sd
pub fn accept_tls(listener: Listener, timeout_ms: int) -> Result[Conn, str]
```

## read

Read a bounded number of bytes within the connection’s time limit.

```sd
pub fn read(conn: Conn, limit: int, timeout_ms: int) -> Result[str, str]
```

## write

Write bytes through the connection and check the reported count.

```sd
pub fn write(conn: Conn, data: bytes, timeout_ms: int) -> Result[int, str]
```

## version

Read the negotiated protocol version from an established connection.

```sd
pub fn version(conn: Conn) -> Result[str, str]
```

## close

Release an open connection and check the close result.

```sd
pub fn close(conn: Conn) -> Result[bool, str]
```

## close_listener

Stop listening and release the listener handle.

```sd
pub fn close_listener(listener: Listener) -> Result[bool, str]
```

## Client

An explicit lifetime for a trust configuration. Close and recreate the client to rotate CAs. Connections never share sessions or peer names.

```sd
pub struct Client { id: int }
```

## client

Load a reusable client configuration from the specified CA file.

```sd
pub fn client(ca_file: str) -> Result[Client, str]
```

## connect_with

Open a connection with an existing client configuration and explicit server name.

```sd
pub fn connect_with(config: Client, host: str, port: int, server_name: str, timeout_ms: int) -> Result[Conn, str]
```

## close_client

Release a client configuration when no more connections need it.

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

Create a reusable server configuration from the certificate and key files.

```sd
pub fn server(cert_file: str, key_file: str) -> Result[Server, str]
```

## server_without_tickets

For clients that always start fresh connections, omit the TLS 1.3 post-handshake session tickets. The normal server retains provider defaults.

```sd
pub fn server_without_tickets(cert_file: str, key_file: str) -> Result[Server, str]
```

## close_server

Release the server configuration after its last use.

```sd
pub fn close_server(config: Server) -> Result[bool, str]
```

## async_connect_with

Await an outbound connection using a prepared client and a time limit.

```sd
pub async fn async_connect_with(config: Client, ip: str, port: int, server_name: str, ms: int) -> Result[Conn, str]
```

## async_connect

Await a connection with a supplied IP address, server name and CA file.

```sd
pub async fn async_connect(ip: str, port: int, server_name: str, ca_file: str, ms: int) -> Result[Conn, str]
```

## async_server

Consume one accepted TCP descriptor, including on a failed handshake.

```sd
pub async fn async_server(config: Server, fd: int, ms: int) -> Result[Conn, str]
```

## async_accept

Await an incoming connection with a millisecond deadline.

```sd
pub async fn async_accept(listener: Listener, ms: int) -> Result[Conn, str]
```

## async_read

Await a bounded read and handle timeout or transport errors.

```sd
pub async fn async_read(conn: Conn, limit: int, ms: int) -> Result[bytes, str]
```

## async_write

Await a write and inspect the completed byte count.

```sd
pub async fn async_write(conn: Conn, data: bytes, ms: int) -> Result[int, str]
```

## Working example

Handle a version query with no live connection. The deliberately invalid handle must yield an error. This local example makes no connection and does not test certificate validation.

[Download example.sd](https://superdeep-lang.org/docs/std-tls/example.sd) · [Related tutorial](https://superdeep-lang.org/docs/threat-model/)

```sd
import std.tls

fn main() {
    let result = tls.version(tls.Conn(-1))
    assert(is_Err(result))
    println("closed")
}
```

Run `deep run example.sd --release` in a fresh directory. Expect `closed`.
