# Local gateway and agent services

The [generated executable](https://superdeep-lang.org/docs/agent-tools/) runs on its own. For background work, generate the [Python companion](https://github.com/superdeep-lang/superdeep/blob/v0.1.0-alpha.1/src/tools/gateway.py)
from the same project. It obtains the schemas from the native executable
and calls the compiled handlers through stdio. The compiler has no new
crate dependencies. Python 3.11+ with SQLite and TLS runs the companion.
Only gRPC requires additional packages.

## Start a new local project

From a clean repository with Rust and Clang installed, choose a fresh path.

```sh
cargo build --release --offline --locked
export PATH="$PWD/target/release:$PATH"
mkdir -p build
project="$(mktemp -d "$PWD/build/starter.XXXXXXXX")"
deep init "$project" --agent
cd "$project"
deep guide gateway
deep tools --gateway --check
deep verify main.sd --json --min-proofs 1
deep build main.sd --release -o tool
python3 -B gateway.py --tool ./tool --review quota
```

Use the printed HTTP URL as the base. Keep the operator code on stderr
private. Stop the companion before replacing its executable. For an older
project run `deep tools --gateway`, then rebuild. The generator checks
both files for edits before replacement. Keep the generated files together
in version control and run `--check` after updates.

### MCP

Use the [2026-07-28 protocol](https://modelcontextprotocol.io/specification/2026-07-28)
at `/mcp`. Send a JSON-RPC POST with matching `Mcp-Method`,
`MCP-Protocol-Version` and request metadata. Supply `Mcp-Name` for a
targeted tool, prompt, resource, skill or event. See the
[request helper](https://github.com/superdeep-lang/superdeep/blob/v0.1.0-alpha.1/tests/step92.py) for complete examples.

* Discover tools, prompts, completions, skills and resources. Follow
  `nextCursor` for lists. `superdeep://tasks` lists this caller's MCP jobs.
  `subscriptions/listen` streams acknowledgements and changes. A progress
  token on a direct tool call selects SSE progress and the final response.
* Advertise the [tasks extension](https://modelcontextprotocol.io/extensions/tasks/overview)
  and send `superdeep.dev/task: true` in `params._meta` to defer execution.
  [std.mcpkit](https://superdeep-lang.org/docs/std-mcpkit/) includes `start_task`, `get_task`,
  `update_task`, `cancel_task` and `poll_events`. A worker starts without
  waiting for a poll. A cancelled or failed call may have had effects.
* For missing scalar fields, answer the form with exactly the requested keys.
  For a tool selected with `--review`, inspect the operation in the local
  browser and enter the operator code before accepting the URL request.
  Reply to the original call with its opaque `requestState` and
  `inputResponses` or update an existing task. Acknowledging a URL in the
  client cannot grant approval. Tokens are single-use and expire in five
  minutes. For clients that advertise both deprecated roots and sampling,
  the optional `review-workspace` prompt requests a schema review. It
  counts roots locally and never passes paths to sampling.
* For [Events](https://github.com/modelcontextprotocol/ext-events/blob/main/specification/beta/events/events.mdx)
  use `task.changed`. A null cursor starts now. Store the returned cursor
  for subsequent polls or streams. The companion retains 512 changes per
  principal. Check `truncated`, rescan task state on gaps and deduplicate
  by event ID. Push streams emit active, event and heartbeat notifications.
  Close the HTTP stream to stop delivery. Cancelling a task is separate.
* `./tool serve` hosts the generated [App](https://modelcontextprotocol.io/extensions/apps/overview)
  in a sandboxed frame. The host supports context, resizing, local display
  modes, resource queries, logging, review of callbacks, messages and HTTPS
  links. Proposed context stays in the browser. This native host has its
  own local policy. Do not expose it or the CLI to clients that must go
  through the companion's approvals.

### A2A

The [1.0.1 specification](https://a2a-protocol.org/v1.0.1/specification/)
uses wire version 1.0. Fetch `/.well-known/agent-card.json`. JSON-RPC
uses `/a2a` and HTTP+JSON uses `/a2a/message:send`, `message:stream`,
`tasks` and `extendedAgentCard` under that prefix. Bindings share the
task store. Send the `A2A-Version: 1.0` header. For gRPC, add
`--grpc-port 0` and read the GRPC address from the card. The optional
test uses `a2a-sdk==1.4.1` and `grpcio==1.86.1` with the SDK's protobufs.

* All eleven operations share handlers across the bindings. Send a user
  message with one data part containing `name` and `arguments` or map
  multiple parts to fields using `message.metadata.tool` and each part's
  `metadata.field`. JSON and text can be encoded as raw bytes. Other raw
  data stays base64. URL parts pass a string to the handler without fetching.
  Results are JSON artifacts within the toolkit's supported type system.
* Use `configuration.returnImmediately` for an early acknowledgement.
  Watch status and artifact changes, supply missing inputs with another
  message on the same task, or cancel. An auth-required task has a local
  approval URL. Get or list tasks with history, context, status, timestamp,
  artifact and page controls. Changing a list can invalidate a page token.
  Reuse an identical message ID and body for retries while the job exists.
* Create, list, get and delete push configurations with an authenticated
  principal and an allowed HTTPS callback. Clients handle duplicate delivery.
  Reconcile using GetTask if delivery fails.

### Operational limits

The HTTP and optional plaintext gRPC listeners bind only to 127.0.0.1.
By default local callers share a principal. Tenant labels alone provide
no authentication. The caller can use the same user account to start
another program. Use trusted tools and a private machine. There is no
general process sandbox, shared-host isolation or public service here.

For protected mode configure `--issuer`, `--introspect`, `--ca` and
repeat `--callback` for each permitted endpoint. The configured endpoints
must use HTTPS with a literal 127.0.0.1 address and port. The companion
provides [resource metadata](https://modelcontextprotocol.io/specification/2026-07-28/basic/authorization)
and validates tokens with the local introspection service. Check the
issuer, audience (base URL plus `/mcp` or `/a2a`), lifetime, `tools` scope
and tenant. Keep `SDEEP_INTROSPECTION_AUTH` in the operator environment.
The identity service, account flows and enterprise deployment are external.
MCP webhooks need a Standard Webhooks secret, a successful challenge and
refresh before expiry. Delivery is signed and retried up to three times
after the first attempt. A2A pushes support Basic or Bearer authentication.

Use a private `--state` directory per application and trust policy. It holds
SQLite state, messages, results and callback credentials in plaintext.
Keep it out of Git. The companion locks one writer, defaults to four
background workers, allows 2,048 jobs per principal and keeps terminal
jobs for an hour by default. Working jobs interrupted by a restart fail
with unknown outcome. Check the underlying effect before retrying. Expiry,
changing binaries and rotating state can remove duplicate protection.
A handler must own any transaction and idempotency rules.
