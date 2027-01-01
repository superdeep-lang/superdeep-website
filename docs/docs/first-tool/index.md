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
pub fn remaining(limit: int, used: int) -> int {
    if used >= limit { return 0 }
    return limit - used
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

The output should contain `65`. Check the generated interface with `./tool schema remaining`. Use [the interactive protocol example](https://superdeep-lang.org/tools/) to compare the CLI, MCP and A2A representations of a request.

## Decide what other agents may call

Use trusted local clients only. Review all exposed operations. The application chooses when to delegate work, request approval and handle failures. Read the [protocol coverage](https://superdeep-lang.org/docs/agent-tools/#protocol-coverage) before connecting a client.
