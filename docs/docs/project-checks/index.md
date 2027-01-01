# Project checks and services

## Checking a wide project

Use the ordinary `deep check main.sd` command. Set `SDEEP_PHASE_TRACE=1`
to inspect prefetch and checking time, or `SDEEP_INCREMENTAL_TRACE=1` for
cache hits. Omit both during timing. A successful check covers the current
source graph. Keep strict verification, QA and release execution as separate
checks.

* For a CLI check with at least 16 eligible root imports among the first
  255, the loader reads and hashes sibling sources with up to four readers.
  Ordinary resolution still determines import order and source offsets.
  Prefetch is limited to plain regular files up to 128 KiB, with a 32 KiB
  limit on each speculative summary. Symlinks, nested paths, package
  resolution and files above the limit have their ordinary loading paths.
* Every invocation reads source contents. File length and timestamps alone
  cannot authorize a cache hit. On Linux the compiler can use the system
  `libnettle.so.8` SHA-256 descriptor for content identifiers. OpenSSL 3
  and the built-in implementation remain available if that provider is
  absent. No additional Cargo package or system installation is required.
* A simple leaf with no imports, type declarations or dispatch can defer
  decoding its function signatures. The loader checks the graph keys and
  the conditions for dropping unused declarations. When a caller needs the
  signatures, it restores them at the correct offsets and checks the
  reread source digest. A changed file during that reread fails the check.
  Missing or damaged cache data falls back to ordinary work. Cache files are
  local build artifacts. Keep the compiler's temporary directory private.

`python3 -B tests/step38.py target/release/deep` compares warm failures to
an empty cache. It covers same-size edits with restored timestamps, private
names, arity changes, nested dependencies, damaged summaries, missing files,
a symlink alias, invalid UTF-8, an oversized sibling and the executed result.

## Web MCP

[web_mcp.sd](https://github.com/superdeep-lang/superdeep/blob/v0.1.0-alpha.1/examples/flagship/web_mcp.sd) handles line-delimited
tool requests. It stores opening tags in document order and keeps ranges
into the original HTML and concatenated text. The selector tracks parent
and ancestor matches by depth. A failed parse leaves the prior page usable.
The bounds include 96 levels of nesting and 32 selector parts. This is a
balanced HTML subset with no JavaScript, browser layout or network fetch.

Run `python3 -B tests/step38_web.py build/web38` with a release build of
the example. The seeded check creates 64 trees and compares 2,048
queries against a Python oracle that walks from each candidate back
toward the root. It covers direct and descendant matches, repeated
tags, classes, Unicode and text following a child.

Use [the application examples](https://superdeep-lang.org/docs/application-testing/) for the `std.mcp` lifecycle and
provider checks. Timing the nine-request Web MCP batch measures process
startup, parsing, selection and wire output. It cannot establish the latency
of an agent, a browser or a remote tools transport.

## Bounded HTTP/1.1 over TLS

Existing single-message calls still close by default. For explicit reuse see
[the complete server](https://github.com/superdeep-lang/superdeep/blob/v0.1.0-alpha.1/bench/step33/https.sd). Its connection handler
starts with an empty byte string and a budget of 64. The caller must
decrement the budget and close the connection on completion or failure.

1. Call `await http.async_next_tls(conn, pending, left, timeout_ms)`.
   Initially set `pending` to `""`. Valid budgets are 1 to 65,536 requests
   and 1 to 86,400,000 ms per read operation.
2. Use the returned `Exchange.request` to prepare a response. Pass
   `Exchange.reuse` to `await http.async_reply_tls(conn, move response,
   reuse, timeout_ms)`. End the loop on either error or a false reuse flag.
3. On reuse, pass `Exchange.pending` unchanged to the next read. It may
   contain all or part of the next pipelined request. Decrement `left`.
   Close with `tls.close` even if an operation fails.

Reuse requires explicit, unambiguous keep-alive, a known frame boundary
and capacity for another request. The decision excludes chunked input,
HEAD, CONNECT, upgrade, expectation and repeated or mixed connection
directives. The cap and deadlines belong to the application. A listener
must also bound total accepted work.

`tls.server(cert, key)` retains the existing provider policy. A deployment
that deliberately forgoes TLS 1.3 session tickets can use
`tls.server_without_tickets(cert, key)`. This leaves the protocol minimum,
identity checks and cipher selection unchanged. It can cost clients a
full handshake on a later connection. The server's explicit `--fresh`
option is a separate experiment. It has no effect on normal invocations.
