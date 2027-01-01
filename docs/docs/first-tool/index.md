# Build an agent tool

Superdeep can expose a public function as a command-line interface (CLI), a Model Context Protocol (MCP) tool and an Agent2Agent (A2A) operation. We will build a local tool and check its schema.

## Generate a starter

Start in a folder without a project named `quota-tool`.

```sh
deep init quota-tool --agent
cd quota-tool
deep tools --check
deep check main.sd
deep verify main.sd --json
deep test main.sd --release
deep build main.sd --release -o tool
```

Read `tools.sd` to find the quota function from the previous lesson. The generator uses public functions here to create `main.sd`. Keep helper functions private.

## Inspect the interface

```sh
./tool schema quota
./tool quota --requested 125 --json
```

Look for the required integer field `requested` in the input schema. The second command returns the following JSON.

```json
{"value":100}
```

## Add an operation

Append this function to `tools.sd`.

```sd
/// Return the units left. A negative input is invalid and grants zero.
pub verified fn remaining(limit: int, used: int) -> int
    ensures(result >= 0)
    ensures((used >= 0 and used < limit) or result == 0)
    ensures(used < 0 or used >= limit or result == limit - used) {
    if used < 0 { return 0 }
    if used >= limit { return 0 }
    return limit - used
}

fn test_remaining() {
    assert(remaining(100, 35) == 65)
    assert(remaining(100, 100) == 0)
    assert(remaining(100, 110) == 0)
    assert(remaining(-1, 0) == 0)
    assert(remaining(100, -1) == 0)
}
```

`deep tools --check` should now flag stale generated code. Regenerate it and build again.

```sh
deep tools
deep tools --check
deep verify main.sd --json
deep test main.sd --release
deep build main.sd --release -o tool
./tool remaining --limit 100 --used 35 --json
```

Expect `{"value":65}`. The test runner should list both `test_quota` and `test_remaining`. In the verification report, find the function ending in `$remaining` from `tools.sd` and check that `verified` is true and all its obligations were discharged. The original quota proof alone tells you nothing about the new operation.

## Check all three interfaces

Send the following JSON requests to the local executable, one per line. These examples use standard input. No network service is required.

```sh
echo '{"jsonrpc":"2.0","id":1,"method":"tools/call","params":{"name":"remaining","arguments":{"limit":100,"used":35},"_meta":{"io.modelcontextprotocol/protocolVersion":"2026-07-28","io.modelcontextprotocol/clientCapabilities":{}}}}' | ./tool mcp
echo '{"jsonrpc":"2.0","id":1,"method":"SendMessage","params":{"message":{"messageId":"review-1","role":"ROLE_USER","parts":[{"data":{"name":"remaining","arguments":{"limit":100,"used":35}}}]}}}' | ./tool a2a
```

The MCP result contains `structuredContent.value` equal to 65. The A2A task reaches `TASK_STATE_COMPLETED` with 65 in the first artifact’s data. Now try two failures.

```sh
./tool remaining --limit 100 --used -1 --json
./tool remaining --limit 100 --json
```

A negative input grants zero by policy. The last command must exit with an error because `used` is required. Change the subtraction to `return 0` and confirm that both the postcondition and the test catch the mistake. Restore the subtraction before continuing.

## Review the schema

Check the generated interface with `./tool schema remaining`. Use [the interactive protocol example](https://superdeep-lang.org/tools/) to compare the CLI, MCP and A2A representations of a request.

## Decide what other agents may call

Use trusted local clients only. Review all exposed operations. The application chooses when to delegate work, request approval and handle failures. Read the [protocol coverage](https://superdeep-lang.org/docs/agent-tools/#protocol-coverage) before connecting a client.
