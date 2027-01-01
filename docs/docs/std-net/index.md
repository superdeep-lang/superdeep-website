# std.net

Network sockets and asynchronous communication.

```sd
import std.net
```

[Related guide](https://superdeep-lang.org/docs/system/) · [Module source](https://github.com/superdeep-lang/superdeep/blob/v0.1.0-alpha.1/std/net.sd)

## listen

```sd
pub fn listen(host: str, port: int) -> Result[int, str]
```

## listen_shared

Opt in to a SO_REUSEPORT group. Pass the descriptor to serve_on in an async entry and close it after the pool joins. Each worker borrows its own listener and must stop on the first async_accept error.

```sd
pub fn listen_shared(host: str, port: int) -> Result[int, str]
```

## connect

```sd
pub fn connect(host: str, port: int) -> Result[int, str]
```

## port

```sd
pub fn port(fd: int) -> Result[int, str]
```

## accept

```sd
pub fn accept(fd: int) -> Result[int, str]
```

## read

```sd
pub fn read(fd: int, size: int) -> Result[bytes, str]
```

## write

```sd
pub fn write(fd: int, data: bytes) -> Result[int, str]
```

## close

```sd
pub fn close(fd: int) -> Result[bool, str]
```

## async_accept

Timeouts apply to the entire call. Use one operation per socket at a time.

```sd
pub async fn async_accept(listener: int, timeout_ms: int) -> Result[int, str]
```

## async_connect

```sd
pub async fn async_connect(ip: str, port: int, timeout_ms: int) -> Result[int, str]
```

## async_read

```sd
pub async fn async_read(fd: int, size: int, timeout_ms: int) -> Result[bytes, str]
```

## async_write

```sd
pub async fn async_write(fd: int, data: bytes, timeout_ms: int) -> Result[int, str]
```

## Datagram

@on-demand

```sd
pub struct Datagram { host: str, port: int, data: bytes }
```

## udp_bind

```sd
pub fn udp_bind(ip: str, port: int) -> Result[int, str]
```

## udp_send_to

```sd
pub fn udp_send_to(fd: int, ip: str, port: int, data: bytes) -> Result[int, str]
```

## udp_recv_from

```sd
pub fn udp_recv_from(fd: int, limit: int) -> Result[Datagram, str]
```

## unix_listen

```sd
pub fn unix_listen(path: str) -> Result[int, str]
```

## unix_connect

```sd
pub fn unix_connect(path: str) -> Result[int, str]
```

## unix_accept

```sd
pub fn unix_accept(fd: int) -> Result[int, str]
```
