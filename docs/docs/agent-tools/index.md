# Generated agent tools

This guide covers the standalone executable. The [gateway guide](https://superdeep-lang.org/docs/gateway/)
covers the optional Python companion and the native Ollama adapter.

Start with a single Superdeep module. The compiler reads
its public function signatures and generates an executable entry point.
Each interface calls the same implementation and checks the same input and
output schemas. The executable contains the schema catalog, App and host.
A user running it needs no Node, Python, package manager or model account.

## Build a local toolkit

From an installed Superdeep build, choose a new directory.

```sh
deep init demo --agent
cd demo
deep guide list
deep guide tools
deep tools --check
deep check main.sd --json
deep verify main.sd --json --min-proofs 1
deep test main.sd --json
deep build main.sd --release -o tool
./tool --help
./tool schema quota
./tool quota --requested 125 --json
./tool greet --input '{"name":"Ada","excited":true}'
./tool serve
```

Open the printed loopback URL to review a call. The quota result is
`{"value":100}`. Serve stops on an accept error or five idle minutes.
The browser test uses a disposable profile. The server handles one local
request at a time. Use the LLVM release path on Apple Silicon. The current
direct backend only implements async frames on Linux x86-64.

### Adding an operation

Add this definition to `tools.sd` and run `deep tools` again.

```sd
/// Keep work in the queue only when a retry is useful.
pub fn retry(attempt: int, transient: bool) -> Result[bool, str] {
    if attempt < 0 { return Result.Err("negative attempt") }
    return Result.Ok(transient and attempt < 3)
}
```

Rebuild, then inspect `./tool schema retry`. Try
`./tool retry --attempt 1 --transient true`. Use `--input` for the whole
argument object or a JSON object as the value of a record flag. Bash, Zsh
and Fish command completions target the example binary name `tool`.
Machine results are JSON on stdout. CLI input or operation errors return
exit 2. Control commands such as help and completions emit text.

- The [generator](https://github.com/superdeep-lang/superdeep/blob/v0.1.0-alpha.1/src/tools.rs) uses the same parser as the compiler.
  Public free functions in `tools.sd` opt in. Keep helpers private. A
  preceding `///` line supplies the description. Exports are limited to
  1–64 commands and 32 required, borrowed fields per command. Use `int`,
  `bool`, `str` or a flat public record with up to 32 scalar fields. A
  return value may also use `Result[T,str]`. Generated inputs are closed
  objects. Success has one `value` field. Numeric inputs use the signed
  64-bit domain. Use the CLI beyond the browser's safe integer range.
- Use concrete, synchronous wrappers for generic or async implementations.
  Validate domain preconditions in wrappers before calling constrained
  functions. Fallible functions return useful errors. Keep stdout free
  of logs and avoid aborting or exiting inside handlers.
- [The shared gate](https://superdeep-lang.org/docs/std-toolkit/) uses the bounded
  [contract subset](https://superdeep-lang.org/docs/std-contract/). Unsupported signatures fail
  generation. Ordinary check, proof and test commands still apply.
  `deep tools --check` fails for stale output. Regeneration checks the
  previous generated body digest before replacement. That marker prevents
  accidental overwrites. It cannot authenticate a source file.
- The generated entry contains a hash of `tools.sd`. Rebuild and rotate
  state when imported code, policies, tool identities or compiler behavior
  change. Keep prior binaries and receipts available for reconciliation.

## Protocol coverage

| Surface | Implemented locally | Still outside this profile |
|---|---|---|
| [MCP core](https://modelcontextprotocol.io/specification/2026-07-28) | Stateless stdio and HTTP JSON, discovery, tools, prompts, completion, resources, form elicitation and stdio progress. Handshake stdio for 2025-06-18 and 2025-11-25. | Full SDK conformance, remote authorization, URL elicitation, general subscriptions, resumable HTTP streams and arbitrary legacy client features. |
| [Tasks](https://modelcontextprotocol.io/extensions/tasks/overview) | Durable deferred calls, polling, input, cancellation before execution and one filtered stdio task subscription with up to 32 IDs. | Background worker pool, active preemption, portable distributed state and TTL cleanup. |
| [Events](https://modelcontextprotocol.io/extensions/events/overview) | Discovery and cursor polling of the most recent 128 task transitions. | Push streams, signed webhooks and delivery guarantees across crashes. |
| [Skills](https://modelcontextprotocol.io/extensions/skills/overview) | Discovery, entry lookup and a digest-bound generated SKILL.md resource. | General skill installation and execution. |
| [Apps](https://modelcontextprotocol.io/extensions/apps/overview) | Embedded HTML resource, isolated iframe, handshake, typed form, explicit review, callback, decision and text fallback. | Arbitrary third-party hosts, custom app bundles, native clients and the full host bridge surface. |
| [A2A 1.0.1](https://a2a-protocol.org/v1.0.1/specification/) | Local Agent Card, JSON-RPC and HTTP+JSON, a single structured data part, blocking and nonblocking sends, server-sent events, task subscriptions, input continuation, get, filtered list, cancellation, artifacts and duplicate recovery. | gRPC, push, extended cards, arbitrary media, worker pools, full history, tenant isolation, full filter semantics and conformance certification. |

These are bounded profiles. The protocols continue to evolve. Pin the target
versions, record skipped cases and rerun external suites before claiming
conformance. Browser approval applies only to callbacks in the generated
studio. The CLI and network protocol handlers can directly invoke every
exported tool. Use trusted callers and tools on a private machine. Never
expose the local endpoints as a public service.

### MCP example

Run `./tool mcp` and send one JSON object per line. This example requests
a durable operation with the Superdeep-specific deferral preference.

```json
{"jsonrpc":"2.0","id":1,"method":"tools/call","params":{"name":"quota","arguments":{"requested":125},"_meta":{"io.modelcontextprotocol/protocolVersion":"2026-07-28","io.modelcontextprotocol/clientCapabilities":{"extensions":{"io.modelcontextprotocol/tasks":{}}},"superdeep.dev/task":true}}}
```

Continue using the same version and capability metadata. Pass the resulting
`taskId` to `tasks/get` to perform pending work, or `tasks/cancel` to cancel
it before the first poll. For missing scalar inputs, advertise
`elicitation.form`. Supply `inputResponses.fields` with an action and
accepted content via `tasks/update`. For synchronous forms repeat the
original call with its `requestState` and the responses. A form is a data
request and grants no authority. The local extension also supports
`subscriptions/listen` with `notifications.taskIds` over stdio.

Use `events/list` then `events/poll` with the name `task.changed`. Save
the returned cursor and check `truncated`. Event history is a bounded
secondary view and can miss a write on disk failure. Query the task to
reconcile. Use `std.mcpkit.send` for classified JSON responses or
[the bounded stream decoder](https://superdeep-lang.org/docs/mcp-events/) for finite SSE. A missing or
ambiguous response is an unknown outcome. An error response alone does
not prove that no effects occurred.

### A2A example

Run `./tool a2a` for a line-oriented JSON-RPC test. Use this request.

```json
{"jsonrpc":"2.0","id":1,"method":"SendMessage","params":{"message":{"messageId":"review-1","role":"ROLE_USER","parts":[{"data":{"name":"quota","arguments":{"requested":70}}}]}}}
```

The local HTTP server exposes `/.well-known/agent-card.json`. Send
`A2A-Version: 1.0` and `Content-Type: application/json` for JSON-RPC POST
requests to `/a2a`. HTTP+JSON accepts just the params object at
`/a2a/message:send`. Use `/a2a/tasks`, `/a2a/tasks/{id}` and
`/a2a/tasks/{id}:cancel` for the corresponding operations. Listing
supports contextId, status, pageSize, pageToken and includeArtifacts for
simple unescaped values. Paging assumes a stable directory. A subsequent
message with the task ID and context can satisfy missing arguments.

Over HTTP, set `configuration.returnImmediately` to true for a working
response before the handler runs. The process remains a single writer.
It finishes the operation before accepting the next request. An HTTP
disconnect after acceptance does not cancel a tool. The line-oriented
test transport only supports blocking requests.

Use `SendStreamingMessage` or POST to `/a2a/message:stream` for a chunked
event stream. The first event contains a task snapshot. A successful new
call emits an artifact update and a final status update. A repeat can
return just the existing task. For a task awaiting input, subscribe using
`SubscribeToTask` or `/a2a/tasks/{id}:subscribe` and send the continuation
or cancellation separately. Subscribers receive the initial task and
watch for its final update. Each read-only watcher polls at 100 ms
intervals up to 300 times. Reconcile with `GetTask` on stream closure.
The server drains watchers after every 32 subscriptions. A running
synchronous handler can delay watchers. Use a supervisor for long work.

Protobuf clients represent structured numbers as doubles. A2A accepts
integer values spelled with a zero fractional part, such as `12.0`.
No fractional value is rounded. Use the CLI for exact large integers
and avoid exponent notation in this profile.

### Persistence and safety

[Task storage](https://superdeep-lang.org/docs/std-jobs/) uses a local directory with private
permissions, exclusive creation, synced records and atomic replacement.
Set `SDEEP_STATE_DIR` per project, principal and instance. The default
is `.superdeep-jobs` under the working directory. Keep this trusted
directory out of version control. Operate one writer at a time. No file
locking, encryption, retention daemon or cross-process scheduler is provided.
Keep fewer than 4,096 entries for listing. Use an external supervisor for
hard timeouts, process isolation and cancellation of blocking operations.

The server writes an uncertainty marker before invoking a deferred tool.
A crash can leave the actual effect unknown. A repeated MCP task lookup
or identical A2A message returns the stored outcome. Reuse the exact
serialized message and messageId. A changed message can conflict. Creating
a new task, changing the source revision, or using a new messageId can
execute again. Keep a separate operation key and transaction boundary in
the service that owns important effects. There is no general exactly-once
or rollback guarantee.

## Build a coding loop

The [agent library](https://superdeep-lang.org/docs/std-agent/) separates a model, a tool runner and
an application-owned policy. Its default budget is 32 turns, 1 MiB and
60 seconds. The deadline is cooperative between operations. The controller
must interrupt blocked stdin or a long-running tool itself. A model receives
the goal, schemas and prior actions with observations. It may request a
single allowed tool, cancel or submit a final answer. Duplicate action IDs
end the run. Model text has no authority to approve a change.

Run the [coding example](https://github.com/superdeep-lang/superdeep/blob/v0.1.0-alpha.1/examples/coding_agent/tools.sd) from the
repository root with `deep` on PATH. The deterministic controller below
serves as a small offline exercise.

```sh
export SDEEP_COMPILER="$(command -v deep)"
demo="$(mktemp -d)"
cp examples/coding_agent/tools.sd "$demo/tools.sd"
cd "$demo"
deep tools
deep build main.sd --release -o tool
./tool agent --allow inspect,propose "Repair cap" <<'END'
{"id":"1","tool":"inspect","arguments":{}}
{"id":"2","tool":"propose","arguments":{"body":"return n"}}
{"id":"3","tool":"propose","arguments":{"body":"if n < 0 { return 0 } if n > 100 { return 100 } return n"}}
{"final":"Review the proof report from the last proposal."}
END
```

This bounded exercise fixes the contract locally and accepts a small
expression vocabulary. It invokes the actual compiler on a fresh file,
reports failures and proof obligations, then removes the file. Proposed code
is never executed or installed. For an independent controller, replace
the here-document with a live stdio process, pass `--model` and a trusted
loopback adapter URL before the goal, or implement `agent.Model`.
The adapter accepts an HTTP/1.1 POST of the transcript and returns a single
JSON action. No provider credentials or network fetch are required.
An end-to-end performance comparison against other coding harnesses
requires equal model, tools, prompts, working trees and acceptance tests.

For a local overhead measurement, run `python3 -B bench/step91.py` on
an idle host after a locked release build. The [harness](https://github.com/superdeep-lang/superdeep/blob/v0.1.0-alpha.1/bench/step91.py)
generates a fresh executable and checks every result. After warmup it
measures 512 MCP calls and 32 separate sessions with 16 calls each. Round
trips include Python serialization and pipe I/O. Full sessions include
process startup, controller checks, the final answer and shutdown.
The fresh output directory under `build/` includes raw samples and
build identity in `local.json`. This measures a deterministic local loop.

## Reproduction

Run `cargo test --locked --offline --test language step91_` and repeat with
`--release`. [The integration test](https://github.com/superdeep-lang/superdeep/blob/v0.1.0-alpha.1/tests/step91.py) uses independent
Python callers, two generated projects, the [Superdeep clients](https://github.com/superdeep-lang/superdeep/blob/v0.1.0-alpha.1/tests/step91.sd)
and a local scripted model adapter. It exercises task recovery across fresh
processes including a forced exit after a file write. For optional browser
coverage use `python3 -B tests/step91_browser.py /path/to/tool /path/to/chromedriver /path/to/chrome`
with an unmodified generated starter binary. Use a fresh output path
for `--capture`. This test uses the browser sandbox and an isolated profile.

The candidate runner includes [six proof checks](https://github.com/superdeep-lang/superdeep/blob/v0.1.0-alpha.1/bench/check_step91.py).
They check client and repair fixtures and three generated programs. Counts
include overlapping standard library obligations. Check each result
individually. These proofs do not establish protocol conformance.

Two independent client checks are optional. Run them on the unmodified
starter. Keep SDKs outside the compiler and generated project.

- With [a2a-sdk 1.4.1](https://pypi.org/project/a2a-sdk/1.4.1/) and HTTPX installed in an isolated Python environment, run
  `python3 -B tests/step91_a2a.py /path/to/tool`. This exercises both
  HTTP bindings and concurrent cancellation of a subscribed task.
- With Node, `@modelcontextprotocol/sdk` 1.32.2 and Ajv 8.20.0 available,
  run `node tests/step91_mcp.cjs /path/to/tool /path/to/schema.json`
  with the published [2026-07-28 schema](https://github.com/modelcontextprotocol/modelcontextprotocol/blob/main/schema/2026-07-28/schema.json).
  Ten result shapes are checked with format assertions disabled.
  The separate SDK session uses the 2025-11-25 handshake.
