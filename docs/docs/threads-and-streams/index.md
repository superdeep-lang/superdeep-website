# Threads, streams and operating system tools

The [executable examples](https://github.com/superdeep-lang/superdeep/blob/v0.1.0-alpha.1/tests/step31.sd) and [offline peers](https://github.com/superdeep-lang/superdeep/blob/v0.1.0-alpha.1/tests/step31.py)
cover these APIs on a 64-bit Linux or macOS host. Use the compiler built from this checkout.

~~~sh
cargo build --release --locked --offline
export PATH="$PWD/target/release:$PATH"
deep run tests/step31.sd --release
deep build tests/step31.sd --release -o build/platform31
python3 -B tests/step31.py build/platform31 target/release/deep
~~~

## Moving work to a native thread

~~~sd
import std.thread
import std.sync

fn main() {
    let q = sync.channel[str](https://github.com/superdeep-lang/superdeep/blob/v0.1.0-alpha.1/docs/4)
    let writer = q
    let count = sync.atomic(0)
    let counter = count
    let worker = thread.spawn(move || -> int {
        assert(sync.send(writer, "done"))
        sync.fetch_add(counter, 1)
        return 42
    })
    println(as_Some(sync.recv(q)))
    assert(join(move worker) == 42)
    assert(sync.load(count) == 1)
    sync.close(q)
}
~~~

Each spawn creates one POSIX thread. The move closure transfers its captures.
Keep a separate copy of a shared handle if the parent will use it again.
The compiler rejects borrowed buffers, inout captures, raw pointers, erased
callbacks, native join handles, raw terminal guards and lock guards at the
transfer boundary. Checks recurse through records and owned containers.
Native C imports remain a trusted boundary. Integer file descriptors have
no ownership metadata. Coordinate their lifetime explicitly.

A unique `JoinHandle[T]` can be joined once with `thread.join(move h)` or
`join(move h)`. Dropping it joins the worker and destroys an unclaimed
result. This can block. Close the queue or drain it **before** joining a
worker waiting on it. Use the existing structured `spawn task()` and
`async_join()` for reactor tasks. Blocking operations on the reactor thread
stall every task on that reactor.

* `sync.channel[T](n)` is FIFO. A positive bound applies backpressure. Zero
  is unbounded. `send` consumes an owned payload and returns false on close.
  `close` wakes blocked readers and writers. `recv` drains queued values
  before returning `None`. `try_recv` returns `None` immediately if empty.
  The last reference destroys unread payloads. As with other reference
  counts, avoid storing a reference cycle inside its own queue.
* `sync.mutex(value)` stores one owned value. `var g = sync.lock(m)` waits
  for exclusive access. Read and update `g.value`. A scope exit, including
  an early return, restores the value and wakes a waiter. Copyable values
  can be read as snapshots. A unique field cannot be moved out. The guard
  retains the mutex. Keep the guard short and avoid nested locking.
* `sync.atomic(n)` creates an `AtomicInt`. Loads, stores, fetch-add and
  compare-exchange are sequentially consistent. `fetch_add` returns the
  previous integer. `compare_exchange(a, expected, desired)` returns a bool.

The compiler lowers transferred values to cells carrying the specialized
destructor. Thread entry releases the closure environment and flushes
thread-local output. The native resource code is in [platform.c](https://github.com/superdeep-lang/superdeep/blob/v0.1.0-alpha.1/src/platform.c).
Allocation and thread creation failures are fatal. No task or OS thread
pool is created implicitly for these APIs.

## Connections and streaming

`tls.async_connect(ip, port, server_name, ca_file, ms)` uses a numeric IPv4
or IPv6 address for transport and authenticates the separately supplied
DNS name or IP address. DNS identities use SNI. An empty CA file uses the
OpenSSL default trust store. The minimum is TLS 1.2. For repeated calls,
load the trust configuration outside the event loop with `tls.client`,
use `await tls.async_connect_with(config, ip, port, name, ms)` and finish
with `tls.close_client`. Reading CA files and certificates is synchronous.

Use `tls.listen_tls`, `await tls.async_accept(listener, ms)`,
`await tls.async_read(conn, limit, ms)` and `await tls.async_write(conn, data, ms)`.
A connection permits one outstanding operation. Each OpenSSL retry arms
the corresponding read or write interest in epoll or kqueue with the
remaining monotonic deadline. A pending operation keeps its lease across
suspension. On cancellation or timeout, close the unusable connection.
Failed handshakes clean up internally. The application owns successful
connections and listeners and calls `tls.close` and `tls.close_listener`.
See [the concurrent echo service](https://github.com/superdeep-lang/superdeep/blob/v0.1.0-alpha.1/bench/step31/https.sd).

For bounded whole requests, `http.async_read_tls` and `http.async_write_tls`
mirror the existing async TCP server helpers. For large uploads and downloads,
use `http.stream_tcp(fd)` or `http.stream_tls(conn, ms)`. These streaming
helpers use blocking reads and writes on a borrowed transport. Give them
a dedicated thread when serving concurrently.

~~~sd
import std.http

fn count_upload(fd: int) -> Result[int, str] {
    var input = http.stream_tcp(fd)
    let request = http.read_head(inout input, false, false)?
    var bytes = 0
    while true {
        let chunk = http.read_body(inout input, 16384)?
        if len(chunk) == 0 { break }
        bytes += len(chunk)
    }
    return Result.Ok(bytes)
}
~~~

The flags to `read_head` and `write_head` select response parsing and
a bodyless response such as HEAD. Pass `write_head` a complete start line
and header block ending in CRLF CRLF. Supply a Content-Length or chunked
transfer encoding. `write_body` accepts chunks up to 16 MiB. `finish_body`
checks the exact length or emits the final chunk. The reader accepts
fixed-length, chunked and close-delimited responses. It limits headers
to 32 KiB and reads ahead by up to 16 KiB. It reports a truncated declared
body as an error. Use a fresh stream per message, with a final response
status. Pipelining, interim response handling in this reader, and reuse
of leftover bytes for a protocol switch are outside this API.

After an HTTP upgrade, choose `ws.tcp(fd, client, limit)` or
`ws.secure(conn, client, limit, timeout_ms)`. The caller performs the
upgrade and closes the underlying connection. `ws.send(inout s, op, data)`
writes a complete frame. `ws.recv(inout s)` returns a message or control
frame. Opcodes 1, 2, 8, 9 and 10 mean text, binary, close, ping and pong.
Clients mask with a fresh OS-generated key. Readers enforce direction,
canonical lengths, control limits, UTF-8 and close codes. A ping or pong
can interrupt an incoming fragmented message. Respond to ping and close
in the application. No extensions are negotiated. Discard a stream after
an error. The byte limit applies to the reassembled message.

`net.udp_bind(ip, port)` supports both numeric address families. Send with
`udp_send_to(fd, ip, port, bytes)` and call `udp_recv_from(fd, limit)` for
a datagram containing the peer host, port and data. Oversized datagrams
are consumed and reported as errors. Unix stream sockets use
`unix_listen(path)`, `unix_accept(fd)` and `unix_connect(path)` with
`net.read`, `net.write` and `net.close`. The listener owner removes its
socket path. Existing filesystem entries are never unlinked on bind.

## Records, terminals and files

`io.buffered(fd, limit)` borrows stdin, a file or a stream socket.
`io.read_line(inout r)` and `io.read_until(inout r, byte)` include the
delimiter and keep subsequent records buffered. A final partial record
is returned once. Empty bytes indicate EOF. An oversized record fails.
For JSON-RPC on stdin, flush the reply after every request. The `pipe`
mode in the fixture tests this without closing the input.

Check `tty.isatty(0)` before acquiring `tty.raw_mode()`. Keep the returned
guard in scope. One owner saves stdin settings and signal handlers.
Scope exit and normal process exit restore them. SIGKILL and crashes
cannot guarantee restoration. `tty.size()` returns rows and cols.
`tty.read_timeout(ms, limit)` waits up to the requested interval for
1–65,536 bytes. An empty result can indicate timeout, interruption or
EOF. Poll and clear `tty.resized()` and `tty.interrupted()` while raw mode
is active. In raw mode a keyboard Ctrl-C is byte 3. SIGINT delivered by
the OS sets the interrupt flag.

`fs.stat` follows a link and `fs.lstat` describes the link. Both return
size, nanosecond modification time, raw mode and file kind flags.
`fs.walk(dir)` returns a vector of descendant paths with metadata, excluding
the root. Traversal uses relative file descriptors, refuses to follow
child symlinks and fails on incomplete traversal or depth above 512.
Order is filesystem-dependent. Output storage grows with the tree.
`fs.read_link`, `fs.symlink(target, path)`, `fs.mkdir_all` and `fs.chmod`
cover common CLI operations. `fs.mmap(path)` maps regular files read-only.
The final byte view releases the mapping. Empty files return empty bytes.
Keep the underlying file stable and never truncate a live mapping.

## Compression and checks

`flate.deflate(data)` returns raw RFC 1951 bytes. `flate.gzip(data)` wraps
the same stream with a deterministic header, CRC32 and original size.
Both return `Result[Vec[u8], str]`. The encoder buffers the complete output.
Incompressible input can expand. See [compression and compute](https://superdeep-lang.org/docs/gpu/#other-changes).

~~~sh
cargo fmt --check
cargo check --offline
cargo test --offline
cargo test --release --offline
cargo build --release --locked --offline
python3 -B bench/check_step31.py
python3 -B bench/sanitize.py --python-asan
~~~

The compiler loads marked standard-library extensions on demand. The
proof harness separately checks their entire source and instantiates
generic APIs through the fixture. Proven indices cover Superdeep code.
They do not certify the native OS implementation, network peer or OpenSSL.
LSP hover and definition cover the spawn and join forms. Navigation to
embedded source requires a matching local file.
