# MCP profiles

`std.mcp` supports bounded 2025-06-18 and 2025-11-25 handshake sessions.
The stateless 2026-07-28 client and provider use separate entry points.
`request` and `response` correlate integer IDs. `dispatch` checks the
request envelope and version. The provider implements catalog, schemas,
permissions and application behavior. The library adds private zero-TTL
caching metadata to discovery, list and read responses.

`post` and `send` implement the JSON-response subset of Streamable HTTP.
Supply an authenticated authorization decision and expected Origin to
`post`. Use TLS with a reviewed identity provider outside loopback. The
test service accepts only the local route and provides no authentication.

`event` checks already decoded progress records and completion. Require
`done` before accepting EOF. `advance` checks local task transitions.
These helpers do not implement a network task store, resumable SSE,
subscriptions, OAuth discovery or a full SDK. Legacy sessions still have
a stricter handshake than Blood. The public conformance suite remains open.

`python3 -B tests/step41.py target/release/deep [--fast|--release]`
runs an independent Python peer, a Superdeep client and a live loopback
service. It checks 512 sequential requests, catalog operations, malformed
messages, headers, timeouts on HTTP operations and ID mismatches. Timing
includes Python I/O and is diagnostic only.
