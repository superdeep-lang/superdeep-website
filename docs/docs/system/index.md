# Projects, files and sockets

## Start a project

```sh
deep init greeting
cd greeting
deep check
deep run
deep test
deep build --release
deep fmt main.sd --check
```

`init` creates a directory if needed, then writes `superdeep.toml` and a `main.sd` with a runnable example and a test. It refuses to replace either file. Omit the directory to work in the current directory.

```toml
[project]
name = "greeting"
entry = "main.sd"
workers = 10
lib = false
```

Without a filename, `check`, `run`, `test` and `build` read the manifest in the current directory. Supplying a source path bypasses project defaults. `import "pkg:name"` reads the manifest and lock beside the root document. See [offline packages](https://superdeep-lang.org/docs/packages/) for the optional final `[dependencies]` section. Imports resolve relative to their source file. Use `deep run --workers 4 -- argument` to override the worker count and pass a program argument.

The parser accepts a small TOML subset. The single `[project]` header and all four keys are optional. Use one assignment per line, decimal worker counts from 1 through 32, lowercase booleans and nonempty single- or double-quoted strings without escape processing. Use `#` for comments. Duplicate or unknown settings fail. The name is metadata. The entry must be a relative `.sd` path. The defaults for entry, workers and lib are shown above. Library projects check and build with `--lib`, run tests with an executable test entry point and reject `run`. See [native libraries](https://superdeep-lang.org/docs/native/) for export rules.

## Format a source file

`deep fmt FILE.sd` parses the file, normalizes indentation, token spacing and LF endings, then checks that the tokens and significant line breaks are identical. It keeps comments, literals and source line boundaries. It replaces a changed regular file by renaming a temporary file in the same directory, preserving permissions. Symbolic links and syntax errors are rejected. `deep fmt FILE.sd --check` leaves the file alone and exits nonzero on a difference or an error. Formatting skips imports.

Use `deep fmt --stdout FILE.sd ...` to stream canonical modules in order
without editing inputs. A later error can leave earlier modules on stdout.
The [self-hosted formatter](https://superdeep-lang.org/docs/selfhost/) uses the same output convention.

## OS modules

Import modules by name, for example `import std.fs`, then call `fs.exists("data.txt")`. Paths and file contents are byte strings. The OS functions reject embedded NUL bytes in paths, hostnames and environment names. File and TCP payloads can contain any byte. Interrupted operations retry where safe. Close consumes the descriptor even if it reports an error, since a retry could close a reused descriptor.

| Module | Functions | Contract |
|---|---|---|
| `std.fs` | `write_file(path, data)`, `append_file(path, data)` | `Result[int, str]` with the completed byte count. Both create missing files. Writes truncate or append respectively. A failure can leave a partial write. |
| | `append_sync(path, data)`, `create_sync(path, data)` | Return a byte count after writing, syncing and closing. Creation is exclusive. A failed write can be partial. |
| | `sync_dir(path)` | Sync the directory after creation or rename. Return `Result[bool, str]`. |
| | `exists(path)`, `is_file(path)`, `is_dir(path)` | Boolean stat queries follow symlinks and return false on errors. |
| | `mkdir(path)`, `remove(path)`, `rename(src, dst)` | `Result[bool, str]` with true on success. Create one directory, remove a file or empty directory, or use POSIX rename semantics. |
| | `list_dir(path)` | `Result[Vec[str], str]` with names in filesystem order, excluding `.` and `..`. Use `as_Ok(move(result))` to take the vector. |
| `std.path` | `join(base, child)`, `dirname(path)`, `basename(path)`, `extension(path)`, `is_absolute(path)` | Lexical POSIX operations. An absolute child replaces the base. A bare name has dirname `.`. Extensions omit the final dot separator. A leading dot alone yields no extension. |
| `std.env` | `get(name)`, `cwd()` | `Option[str]` for a copied value, including the empty string, and `Result[str, str]` for the working directory. Missing or invalid names give `None`. |
| `std.time` | `monotonic_ns()`, `unix_ms()`, `sleep_ms(ms)` | Integer elapsed-time clock, wall clock since the Unix epoch and blocking sleep. A negative sleep duration fails. |
| `std.process` | [`run` and `run_timeout`](https://superdeep-lang.org/docs/webassembly/#native-tools) | Capture both streams and the child status with optional timeout. |
| `std.process` | `exit(code)` | In an executable, flushes stdout on the calling thread, then exits. In a shared library it triggers a recoverable trap. |

Use `read_file(path)` or [descriptor I/O](https://superdeep-lang.org/docs/language/#file-lifetimes) to read. A truncating write snapshots a mapped input before opening the destination. Other live views still require the original file to stay stable. The [OS test](https://github.com/superdeep-lang/superdeep/blob/v0.1.0-alpha.1/tests/os.sd) covers these calls.

## Blocking TCP

`import std.net` exposes IPv4 and IPv6 stream sockets. Each call returns a `Result` with a string error. Successful descriptors are integers owned by the caller. Pass valid TCP descriptors and close each one once. There is no automatic close on scope exit.

| Call | Success value |
|---|---|
| `net.listen(host, port)` | Listener with `SO_REUSEADDR`. Port zero asks the OS to choose a port. |
| `net.port(fd)` | Local port in host byte order. |
| `net.connect(host, port)` | Connected socket. Addresses come from the host resolver. |
| `net.accept(listener)` | New socket for the incoming connection. |
| `net.read(fd, size)` | Up to `size` bytes. Request a positive size and loop for a complete message. An empty result means EOF. |
| `net.write(fd, data)` | Byte count after the entire payload is sent. Short writes retry, and sends suppress SIGPIPE. |
| `net.close(fd)` | True on success. |

### Try the JSON service

```sh
mkdir -p build
deep build examples/http_json.sd --release -o build/http_json
build/http_json 2
```

The [example](https://github.com/superdeep-lang/superdeep/blob/v0.1.0-alpha.1/examples/http_json.sd) prints its ephemeral loopback port and waits for two connections. Use the printed port in a second terminal.

```sh
read -r port
curl --http1.1 -i -H 'Content-Type: application/json' -d '{"value":21}' "http://127.0.0.1:$port/"
curl --http1.1 -i -H 'Content-Type: application/json' -d '{"value":-1}' "http://127.0.0.1:$port/"
```

Expect HTTP 200 with `{"double":42}`, then HTTP 400 with `{"error":"bad request"}`. Each response includes `X-Elapsed-Ns` for server processing through body creation. Run `python3 -B tests/http_json.py build/http_json` for the automated checks.

The demo accepts one HTTP/1.1 `POST /` per connection. It requires Host and one decimal Content-Length, caps headers at 8 KiB and bodies at 64 KiB, and accepts JSON integers from 0 to 4611686018427387903 in the `value` field. It rejects transfer coding and closes after responding. It serves one connection by default. This is a sequential loopback demo with blocking reads, no timeouts, no keep-alive and no TLS. An incomplete request can stall it.

## Async networking and timers

Superdeep supports single-threaded asynchronous operations alongside the blocking
API. Set up a listener with `net.listen` and use numeric addresses for
outbound async connections. Name lookup in the synchronous API can block
the event thread. Pass a positive timeout through 86,400,000 ms for each
socket operation. A timeout, cancellation or OS failure returns `Err`.

| Awaited call | Successful value |
| --- | --- |
| `net.async_accept(listener, timeout_ms)` | Connected descriptor |
| `net.async_connect(ip, port, timeout_ms)` | Connected descriptor for numeric IPv4 or IPv6 |
| `net.async_read(fd, size, timeout_ms)` | Up to `size` bytes, empty at EOF. The request must be 1 through 1,048,576 bytes. |
| `net.async_write(fd, data, timeout_ms)` | Total bytes sent, including retries of short writes |
| `time.async_sleep_ms(ms)` | `true` after the timer fires. Zero yields. The largest delay is one day. |

Use `net.close` on each acquired socket. Async operations set the descriptor
nonblocking and close-on-exec. Use one pending operation per descriptor
and avoid mixing blocking calls or closing a descriptor while another
task owns it. A failed write may have sent a prefix. Discard the connection
when the peer could have seen a partial message. A slow client can reset
a per-call timer by sending single bytes. Carry an absolute deadline
through the session to bound total time.

The event loop limits accepted and outbound sockets together to 1,024,
including pending connects. Up to 65,536 frames may be live, including
awaited calls. Bound fan-out below that hard ceiling. Task exhaustion,
allocator and event-loop setup failures are fatal. A blocking call or
unbounded computation can stall every task on the same loop.

Run `deep run examples/http_async.sd --release -- 64 127.0.0.1 5000`.
The example prints its ephemeral port. It accepts 64 connections and
allows each connection up to 64 pipelined requests within five seconds.
The [fixed protocol](https://github.com/superdeep-lang/superdeep/blob/v0.1.0-alpha.1/examples/http_protocol.sd) serves a single JSON
shape with exact framing. See [the loopback client](https://github.com/superdeep-lang/superdeep/blob/v0.1.0-alpha.1/tests/async18.py)
for the required bytes. Use this demonstration only on loopback.

### Independent server workers

Add a fourth argument to choose the number of workers at runtime.
For example, `deep run examples/http_async.sd --release -- 64 127.0.0.1 5000 4`
runs four independent workers. Omitting the argument uses the original
single loop. The [example](https://github.com/superdeep-lang/superdeep/blob/v0.1.0-alpha.1/examples/http_async.sd) keeps request and
response buffers private to each session.

Open a TCP listener with `net.listen_shared(host, port)`. The extra
`SO_REUSEPORT` option allows multiple listeners at the same address.
Call `serve_on(worker, listener, count, workers, context)` from an async
entry. This synchronous supervisor occupies the calling loop until all
threads join. Give it a dedicated entry with no other pending tasks.
The callback must be a named `async fn worker(listener: int, context: int)`
returning void. Only integer arguments cross the thread boundary.
The pool accepts 1 through 64 workers and a positive count through
2,147,483,647. Nested pools are rejected.

Each worker borrows a separate descriptor and runs its own epoll or kqueue
loop. On Linux the descriptors share one accept queue. A busy worker
cannot hold up connections assigned to it before accept. On macOS workers
use separate listeners bound to the same address. Accept with `net.async_accept` and stop on the first accept error.
Join the sessions and close their connected sockets. The workers
share an accept counter. Once the supervisor learns the count was reached
or a worker exits, closing a second pipe wakes outstanding accepts.
Workers drain their descendants before the supervisor returns the actual
number accepted. Concurrent accepts may exceed the threshold. Early
timeouts can yield fewer connections. Setup failures return minus one.
The caller closes the original listener after `serve_on` returns.
Distribution across workers depends on the host kernel.

## TLS, HTTP and SQL

All three standard modules target native Linux and macOS.

### Digests and entropy

`std.crypto` accepts length-delimited bytes including NUL. `sha256(data)`
and `hmac_sha256(key, data)` return 32 raw bytes. The `_hex` variants
return 64 lowercase ASCII digits. Both use the compiler's shared
FIPS 180-4 compression and padding code. The HMAC follows RFC 2104.
`ct_eq(a, b)` compares every byte of equal-length inputs. Length is public.
`random_bytes(n)` accepts 0 through 16 MiB and returns `Result[str,str]`.
The source is Linux `getrandom` or macOS `getentropy`, in chunks up to
256 bytes. An OS failure returns an error without a fallback generator.

### Verified TLS peers

`std.tls` opens the OpenSSL 3 SSL and crypto libraries at runtime.
Linux uses `libssl.so.3` and `libcrypto.so.3`. macOS tries
`libssl.3.dylib` and `libcrypto.3.dylib` in `/opt/homebrew/opt/openssl@3/lib/`,
then `/usr/local/opt/openssl@3/lib/`, then the system search path.
Use `SDEEP_OPENSSL_LIB` and `SDEEP_OPENSSL_CRYPTO_LIB` before launch
to select trusted libraries from the same installation. An explicit SSL
path also selects its sibling crypto library by default. An unavailable
automatic crypto lookup can use symbols visible through SSL. An invalid
explicit override, missing symbol or wrong major version fails TLS setup.
The process retains the loaded libraries. Plain HTTP works without them.

`tls.connect(host, port, server_name, ca_file, timeout_ms)` dials `host`
and requires TLS 1.2 or later. For a DNS name the shim sends SNI and sets
the expected hostname. For a numeric address it checks the IP subject
alternative name. The peer must chain to OpenSSL's default roots when
`ca_file` is empty, or to the supplied PEM bundle. The OS resolver runs
synchronously. Socket readiness and handshakes use a monotonic deadline.
Resolver and file access can still block beyond that deadline.

Use `tls.client(ca_file)` to load trust roots once for a batch.
`tls.connect_with(client, host, port, server_name, timeout_ms)` creates
a separate socket and TLS session for every call and checks the peer again.
Close the configuration with `tls.close_client(client)`, including on
failure. Existing connections stay valid. Recreate the client to pick up
rotated trust roots. Use one configuration per concurrent caller.

`tls.listen_tls(host, port, cert_file, key_file)` loads a leaf-first PEM
chain and matching unencrypted PEM key. Use port zero and `tls.port` for
a temporary IPv4 or IPv6 listener. For clients that always perform full
handshakes, `tls.listen_without_tickets` takes the same arguments and
omits TLS 1.3 session tickets. `tls.accept_tls(listener, timeout_ms)` completes
the handshake. Use `tls.version` to inspect the negotiated protocol,
`tls.read(conn, limit, timeout_ms)` for up to 16 MiB and
`tls.write(conn, data, timeout_ms)` to send the entire buffer. A clean TLS
close yields an empty read. Abandon a connection after an I/O error.
Close with `tls.close` and `tls.close_listener`, including error paths.
The shim holds up to 1,024 simultaneous handles. Operations on one handle
are serialized by rejecting overlapping calls. Stale handles are rejected.

### HTTP and HTTPS

`http.get(url, timeout_ms)`, `http.post_json(url, body, timeout_ms)` and
`http.request(method, url, headers, body, ca_file, timeout_ms)` return
`Result[http.Response,str]`. A 404 is a successful exchange with status
404. Specify `Vec[http.Header]()` for no extra fields. Use
`http.request_tls13` with the same parameters to require TLS 1.3 before
sending the request. `http.request_tls13_with(client, method, url, headers,
body, timeout_ms)` applies the same requirement using a `tls.Client`.
Both reject plaintext URLs. The URL scheme selects the transport for `http.request`. IPv6 literals
require brackets. The client sets Host, Content-Length and Connection.
It rejects userinfo, fragments, control characters and framing overrides.

Messages use HTTP/1.1 and one exchange per connection. Header names are
case insensitive. Read response fields with `http.header`. The parser
accepts Content-Length, chunked transfer coding with trailers and
close-delimited responses. It rejects duplicate lengths, conflicting
framing, unsupported transfer codings, truncated bodies and protocol
upgrades. Limits are 32 KiB of headers, 8 MiB of decoded body, 9 MiB
of wire data and 8 KiB per chunk line. The client follows no redirects
and leaves content encodings to the caller.

Create `http.router()` and register a nonnegative handler number with
`http.add(inout routes, "GET", "/users/:id", 1)`. Call `http.resolve`
with the router and request. An exact route wins, then the earliest
matching pattern, otherwise the result is −1. Extract a raw path segment
with `http.param("/users/:id", request, "id")`. Matching strips the query
and leaves percent escapes intact. Use `http.status` or the fallible
`http.json_response` for replies. The [worked service](https://github.com/superdeep-lang/superdeep/blob/v0.1.0-alpha.1/bench/step23/roundtrip.sd)
uses `net.async_accept`, `http.read_request` and `http.write_response`
in structured tasks. The TLS listener uses synchronous `http.read_tls`
and `http.write_tls` with the same router. Keep blocking TLS sessions
off a shared event loop. The [integration fixture](https://github.com/superdeep-lang/superdeep/blob/v0.1.0-alpha.1/tests/step23_crypto_tls_http.sd)
shows GET, POST, PUT and DELETE.

### Embedded SQL

```sh
deep build apps/ssqlite/main.sd --release -o build/ssqlite
build/ssqlite :memory: "CREATE TABLE t (id INT PRIMARY KEY, label TEXT); INSERT INTO t VALUES (1,'one'),(2,'two'); SELECT label FROM t ORDER BY id DESC LIMIT 1;"
deep verify apps/ssqlite/main.sd --json
```

Pass a file path for durable storage. Supply a script as the second
argument or on standard input. Output uses tab-separated fields and one
newline per row, without escaping. For embedding, import `sql.sd`,
open a single engine and inspect the Result from `sql.execute`. It accepts
semicolon-separated statements, doubled single quotes inside TEXT,
signed INT, FLOAT, BOOL, a single optional primary key and named
single-column indexes. Use INSERT VALUES batches, SELECT columns or one
of COUNT(*), SUM, MIN, MAX, UPDATE SET and DELETE FROM. Expressions
support parentheses, comparisons, AND, OR and numeric arithmetic.
SELECT supports one ORDER BY column and a nonnegative LIMIT. Equality on
a primary or secondary indexed column and a compatible literal uses a
binary search. Inspect `engine.last_plan` after SELECT.

Each successful write outside BEGIN commits immediately. A failed
statement discards its own changes. ROLLBACK restores the committed
image. COMMIT flushes one outer checksummed `sdeepdb` WAL frame containing
the live catalog, data and indexes. Reopening repairs a short final frame
and refuses bad checksums. `COMPACT` installs a synced snapshot outside a
transaction. The [recovery test](https://github.com/superdeep-lang/superdeep/blob/v0.1.0-alpha.1/tests/step23_sql.sd) cuts a commit at
every byte boundary. Disk I/O failures and corrupt storage are fatal.

This is a single-writer SQL subset with its own file format. It targets
small embedded datasets. Writes copy live rows and each commit logs a
full image. Ordered results use insertion into a sorted vector. There is
no SQL NULL type, join, parameter binding or concurrent-writer locking.
Verification covers bounds and slice obligations in the reachable code.
It does not prove SQL semantics or filesystem crash guarantees.
