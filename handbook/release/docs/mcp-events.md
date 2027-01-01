# Finite MCP event streams

`mcp.send` now accepts a finite `text/event-stream` reply as well as the
existing JSON response. `mcp.send_progress` adds a caller-selected token
to the request metadata and returns the correlated value, last integer
progress (−1 if absent) and cursor. The convenience client waits for the
bounded HTTP message to finish. It cannot deliver live callbacks.

For incremental delivery, create `mcp.events(id, method, token)`, pass
each received byte chunk to `mcp.decode(inout decoder, part)` and require
`mcp.finish(decoder)` before accepting the result. An error closes that
decoder. A cursor advances only with an accepted JSON message. A cursor
does not authorize retrying a tool call. There is no automatic reconnect,
subscription store, persistent task service or replay guarantee.

This profile accepts comments, LF, CR and CRLF, optional message fields,
printable nonempty IDs, multiline JSON and one terminal response. It
rejects unsupported fields, malformed UTF-8, repeated or miscorrelated
progress and data after completion. Limits are 1 MiB per line and event,
8 MiB per stream and 4,096 events. The existing session and authorization
boundaries still apply.

`python3 -B tests/step41.py target/release/deep --release` exercises
the JSON and event clients, including a separate HTTP peer sending
seven-byte chunks and nine rejected streams. The Superdeep fixture
also feeds the decoder one byte at a time. The Linux sanitizer gate
uses the same protocol checks on instrumented programs.
