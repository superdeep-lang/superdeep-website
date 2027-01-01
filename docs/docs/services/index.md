# Service tracing, HTTP/2 and PostgreSQL

`deep explain FILE --json` reports reachable direct calls from main and
the set of primitive names, including constructors. Dynamic dispatch and
foreign calls require manual review. This report does not enforce a sandbox.

Use `service.observe` around either a real handler or a substitutable test
implementation. Supply stable operation labels and correlation IDs only.
The serializable spans contain response sizes, status and monotonic duration.
`service.get_h2` runs a caller-pinned curl over verified HTTPS in a clean
environment and rejects negotiated HTTP/1.1. It supports GET and buffers
the response. Keep the executable and CA in trusted read-only locations.

`std.postgres` uses the v3 wire protocol on trusted local Unix sockets.
Configure peer authentication and server-side statement deadlines. Only
run reviewed single statements, never interpolate request data or include
transaction control in migrations. Close on protocol error. This synchronous
profile omits remote authentication and pooling. Use [postgres.query_params](https://superdeep-lang.org/docs/postgres/) for positional text parameters on the local session. SQL NULL and binary parameters are unavailable.

Run `python3 -B tests/step42.py target/release/deep` for service substitution
and an external two-package deployment with a failed health check and
rollback. Add `--live` with absolute `PG_BIN` (PostgreSQL 17 utilities),
`GECKODRIVER` and `FIREFOX`, plus Node, OpenSSL and HTTP/2-enabled
`/usr/bin/curl`. Run as an unprivileged account. Firefox uses an isolated
profile, a data URL, a button click, a text assertion and a PNG signature.
The existing Chromium suite covers the visual baseline. Record provider
hashes per host and review them before trusting results.
