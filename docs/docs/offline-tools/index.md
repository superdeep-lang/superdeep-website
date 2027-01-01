# Offline agent commands

Run `deep guide agent` for this guide or use the command in each heading to read one section. Begin with [a generated tool](https://superdeep-lang.org/docs/first-tool/).

Start in the project directory. Edit tools.sd, then run these checks offline.

```sh
deep fmt tools.sd
deep tools
deep tools --check
deep check main.sd --json
deep verify main.sd --json --min-proofs 1
deep test main.sd --json
deep build main.sd --release -o tool
./tool --help
./tool schema quota
./tool quota --requested 125 --json
```

The starter returns {"value":100}. Make the quota return its input unchanged to see a failing obligation, then restore it. Inspect each required rule and the tests. A positive proof count alone cannot establish correctness.

## deep guide tools

Each public function in tools.sd becomes a command. An adjacent /// line supplies the description. Use int, str, bool or a public flat record of those types. A result may be Result[T, str]. Validate domain rules inside a wrapper and keep helpers private. Use one --field value per parameter, including explicit true or false, or pass the entire object with --input. The CLI emits JSON for tool results and errors. Check the exit code. Use ./tool --completions bash, zsh or fish for a binary named tool.

Regenerate main.sd with deep tools after changes. The generator refuses to overwrite edited output. If a parsed value has unique ownership, use as_Ok(move(parsed)) when consuming it. Verify after every correction.

## deep guide mcp

Run ./tool mcp for line-delimited JSON-RPC over stdio, or ./tool serve and open the printed local address. The host loads the tool view from an MCP resource, runs it in a sandboxed frame, and requires a user decision for callbacks. The /mcp endpoint accepts the stateless 2026-07-28 profile. Use server/discover and tools/list first. Only run trusted code locally. Direct callers can call tools without the host dialog.

Declare tasks in the per-request client extension map and set the Superdeep preference superdeep.dev/task to true in params._meta for a deferred call. Keep the taskId. Poll with tasks/get, answer forms with tasks/update or cancel queued work with tasks/cancel. Poll task.changed via events/poll. Store the cursor. A lost reply may mean a tool ran.

## deep guide a2a

The same local server publishes /.well-known/agent-card.json. With A2A-Version 1.0, POST JSON-RPC to /a2a or HTTP+JSON to /a2a/message:send. Send a user message containing one data part with name and arguments. Retain the messageId when retrying an identical request. Reconcile any unknown outcome before making another call. The ./tool a2a command also accepts JSON-RPC lines for local tests.

Over HTTP use configuration.returnImmediately for early acknowledgement, or SendStreamingMessage for server-sent events. SubscribeToTask watches a task awaiting input for up to 300 polls. Recheck with GetTask if the stream closes. Active tools execute serially and survive client disconnects.

Keep the .superdeep-jobs directory private. Use SDEEP_STATE_DIR for a dedicated directory. Use one trusted writer per directory. Never commit task data. Keep separate state for different callers and applications.

## deep guide loop

Run ./tool agent --allow quota "Check a quota" and send the two following lines on stdin, reading the observation before sending the final answer.

```text
{"id":"1","tool":"quota","arguments":{"requested":125}}
{"final":"The allowed quota is 100."}
```

Use unique action IDs. Send {"cancel":true} to stop. The session checks an allowlist and turn, byte and elapsed-time budgets. For a local adapter use --model http://127.0.0.1:PORT/next before the goal. The adapter receives goal, tools and turns, and returns one action object. It receives the transcript, so use a trusted process. The model's final text is a proposal. Validate any change independently.

For Ollama on the same machine use ./tool agent --allow quota --ollama qwen3.5:9b "Check a quota of 5". The model must already be installed. SDEEP_OLLAMA_PORT selects the local port. A tool may have effects even if the model does not finish.

## deep guide gateway

Run deep tools --gateway --check after generation. Rebuild ./tool whenever tools.sd changes. For durable workers, task subscriptions, events/stream, form and URL elicitation, and A2A streaming, run this optional Python 3.11+ companion in the project directory.

```sh
python3 -B gateway.py --tool ./tool --review quota
```

Use the printed loopback URL for /mcp and /a2a. Keep the operator code separate from the agent. Inspect the exact arguments on the local review page before approving. Return the original request plus requestState and inputResponses, or use tasks/update for a deferred call. Resume event delivery with your saved cursor. Reconcile state after a truncated page.

Use one private state directory per application. Local callers share access unless you configure --issuer and --introspect. Use --help for TLS, exact callback allowlists and optional A2A gRPC. Keep generated services on trusted loopback. Never expose the native binary as an alternate way around a review requirement.

## deep guide repair

For a local model, add --verify TOOL PORT before the goal. Example for a read/write editor with a trusted verifier already listening on loopback port 8123.

```sh
./tool agent --allow read,write --ollama qwen3.5:9b --verify write 8123 "Repair the file"
```

Only the named tool is checked. Limit every other tool to safe observations. The verifier receives the proposed action at POST /verify and must return JSON with sha256 of the exact request bytes, a boolean ok and nonempty feedback. Failed proposals never run. The model sees the diagnostic and has at most four proposals within the shared limits. A verifier failure stops the session. After acceptance the tool runs once and the model must finish. Inspect the file if the process is interrupted. A check only covers the properties your verifier evaluates.
