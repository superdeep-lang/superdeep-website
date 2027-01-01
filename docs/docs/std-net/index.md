# std.net

Network sockets and asynchronous communication.

```sd
import std.net
```

[Related guide](https://superdeep-lang.org/docs/system/) · [Module source](https://github.com/superdeep-lang/superdeep/blob/v0.1.0-alpha.1/std/net.sd)

[Run a working example](#working-example)

## listen

Open a blocking TCP listener. Use a loopback address for a local demo and close the returned descriptor.

```sd
pub fn listen(host: str, port: int) -> Result[int, str]
```

## listen_shared

Opt in to a SO_REUSEPORT group. Pass the descriptor to serve_on in an async entry and close it after the pool joins. Each worker borrows its own listener and must stop on the first async_accept error.

```sd
pub fn listen_shared(host: str, port: int) -> Result[int, str]
```

## connect

Open a TCP connection to the host and port. The caller owns the resulting descriptor.

```sd
pub fn connect(host: str, port: int) -> Result[int, str]
```

## port

Read the bound port, especially after requesting an ephemeral port with zero.

```sd
pub fn port(fd: int) -> Result[int, str]
```

## accept

Accept a connection on a listening descriptor. Close each accepted socket separately.

```sd
pub fn accept(fd: int) -> Result[int, str]
```

## read

Read at most size bytes. Reject a nonpositive size and handle an empty read at end of stream.

```sd
pub fn read(fd: int, size: int) -> Result[bytes, str]
```

## write

Send bytes to an open socket and check the returned byte count.

```sd
pub fn write(fd: int, data: bytes) -> Result[int, str]
```

## close

Release an open socket descriptor and handle a close error.

```sd
pub fn close(fd: int) -> Result[bool, str]
```

## async_accept

Timeouts apply to the entire call. Use one operation per socket at a time.

```sd
pub async fn async_accept(listener: int, timeout_ms: int) -> Result[int, str]
```

## async_connect

Await a TCP connection without blocking the current async worker.

```sd
pub async fn async_connect(ip: str, port: int, timeout_ms: int) -> Result[int, str]
```

## async_read

Await incoming bytes up to the specified size and time limit.

```sd
pub async fn async_read(fd: int, size: int, timeout_ms: int) -> Result[bytes, str]
```

## async_write

Await transmission and check the result before reusing the socket.

```sd
pub async fn async_write(fd: int, data: bytes, timeout_ms: int) -> Result[int, str]
```

## Datagram

Read a single UDP payload with the sender’s host and port.

```sd
pub struct Datagram { host: str, port: int, data: bytes }
```

## udp_bind

Bind a datagram socket to a local IP address and port.

```sd
pub fn udp_bind(ip: str, port: int) -> Result[int, str]
```

## udp_send_to

Send one datagram to a specific destination without opening a stream.

```sd
pub fn udp_send_to(fd: int, ip: str, port: int, data: bytes) -> Result[int, str]
```

## udp_recv_from

Receive a bounded datagram with its sender information.

```sd
pub fn udp_recv_from(fd: int, limit: int) -> Result[Datagram, str]
```

## unix_listen

Open a Unix domain listener at the given local path.

```sd
pub fn unix_listen(path: str) -> Result[int, str]
```

## unix_connect

Connect to a Unix domain socket by path.

```sd
pub fn unix_connect(path: str) -> Result[int, str]
```

## unix_accept

Accept one local connection and return a descriptor separate from the listener.

```sd
pub fn unix_accept(fd: int) -> Result[int, str]
```

## Working example

Ask the OS for a temporary port on loopback. Read back the assigned port and close the listener without waiting for a client.

[Download example.sd](https://superdeep-lang.org/docs/std-net/example.sd) · [Related tutorial](https://superdeep-lang.org/docs/app-status/)

```sd
import std.net

fn main() {
    let listener = as_Ok(net.listen("127.0.0.1", 0))
    let port = net.port(listener)
    assert(is_Ok(net.close(listener)))
    assert(as_Ok(port) > 0)
    println("listening")
}
```

Run `deep run example.sd --release` in a fresh directory. Expect `listening`.
