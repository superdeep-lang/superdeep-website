# Test MCP servers, recovery and filesystem scans

## Streaming tools

`std.mcp` is a transport-independent, single-owner **server** profile for
MCP 2025-06-18. Feed arbitrary byte fragments with `feed`, or complete
lines without the newline with `receive`. A caller supplies transport
I/O, capability declarations, validation of individual tool arguments,
execution, application error policy and cancellation of its own work.
For replies, pass the canonical JSON ID returned by the message. Use
`writable`, then `written` with the actual byte count. One output frame
may be in flight. Accepted requests can finish out of order. Cancellation
invalidates an outstanding ID. Retired IDs cannot be reused. Set an explicit
request budget per session, up to 65,536, and a 128-byte to 4-MiB frame
budget. A poisoned stream requires a fresh session. `disconnect` reports
whether input, requests and output were drained.

Run `deep run tests/step36.sd`. The controls include a 2,048-request
session. This is a tools subset with initialize, initialized, ping,
tools/list, tools/call and cancellation. No HTTP transport or client SDK
is claimed. The previous HTML benchmark keeps its original wire behavior
and is measured separately.

## Last-item recovery

`python3 -B tests/step36.py target/release/deep --all-modes --output build/recovery`
uses two loopback connections with requests in a known arrival order.
Both reach the barrier before the single owner writes. A process kill
prevents acknowledgement. Recovery covers cuts before commit, after
commit and inside the last WAL frame. The retry client checks a consumer
contract, idempotency, a second buyer and conflicting reuse of an ID.
Its sequential observations are also checked against a small spec. A
fresh reader verifies rows and reservation counts from disk. A stale
variant must fail both the API assertion and reader. The WAL engine is
the embedded Superdeep SQL implementation. This fixture models process
loss and explicit truncation, without assuming a physical power failure.

Add `--driver /path/to/chromedriver --browser /path/to/chromium` for
the supervised WebDriver adapter. Use `--isolated-ci` only in an isolated
test container without browser sandbox support. The adapter verifies
one accessible confirmation on load and reload and compares every pixel
of a 32 by 16 status indicator with an independently specified RGBA value.
The host records binary hashes. Use externally reviewed binaries and
policy digests for release authorization. The [browser suite](https://superdeep-lang.org/docs/browser-testing/) has its own
protected desktop and mobile-viewport goldens and negative controls.

## Scanning

`fs.usage(root, shard, workers)` partitions a stable directory by top-level
name. Use `fs.inventory(root)` once and pass that same value to
every `fs.usage_shard(entries, shard, workers)` call. The convenience
function `fs.usage` enumerates on each call, and enumeration order may vary.
Run each shard exactly once with the same worker count. Four workers
in `sdu` use the POSIX descriptor-relative walker without per-file path,
queue or metadata allocation. Each regular path counts, including hard
links. Skip symlinks and special files. Reject missing roots, final symlink
roots, overflow and incomplete traversals. A changing tree has no atomic
snapshot guarantee. A single large root child remains one shard.
