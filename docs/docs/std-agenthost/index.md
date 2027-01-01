# std.agenthost

Run or serve generated agent tools.

```sd
import std.agenthost
```

[Related guide](https://superdeep-lang.org/docs/agent-tools/) · [Module source](https://github.com/superdeep-lang/superdeep/blob/v0.1.0-alpha.1/std/agenthost.sd)

[Run a working example](#working-example)

## run

Dispatch the executable’s arguments to a local interface and return its process exit code.

```sd
pub fn run[R: toolkit.Runner](r: R, kit: toolkit.Kit) -> int
```

## serve

Serve the kit through the local HTTP host. Keep the runner alive until serving ends.

```sd
pub async fn serve[R: toolkit.Runner](r: R, kit: toolkit.Kit) -> int
```

## Working example

Run a local command with an empty input schema and a typed integer result. The argument after the double dash selects the operation. For larger catalogues use deep tools to generate the runner.

[Download example.sd](https://superdeep-lang.org/docs/std-agenthost/example.sd) · [Related tutorial](https://superdeep-lang.org/docs/app-inventory/)

```sd
import std.agenthost
import std.toolkit
import std.json

pub struct Local { value: int }

impl toolkit.Runner for Local {
    pub fn invoke(self, name: str, doc: json.Doc) -> Result[str, str] {
        if name != "count" { return Result.Err("unknown tool") }
        return Result.Ok("{\"value\":" + to_str(self.value) + "}")
    }
}

fn main() -> int {
    let input = "{\"type\":\"object\",\"properties\":{},\"required\":[],\"additionalProperties\":false}"
    let output = "{\"type\":\"object\",\"properties\":{\"value\":{\"type\":\"integer\"}},\"required\":[\"value\"],\"additionalProperties\":false}"
    let catalog = "[{\"name\":\"count\",\"description\":\"Item count\",\"inputSchema\":" + input + ",\"outputSchema\":" + output + "}]"
    let kit = toolkit.Kit(catalog, "", "", "1")
    return agenthost.run(Local(7), kit)
}
```

Run `deep run example.sd --release -- count --json` in a fresh directory. Expect `{"value":7}`.
