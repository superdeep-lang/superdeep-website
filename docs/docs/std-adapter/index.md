# std.adapter

Exchange structured requests and responses with a subprocess.

```sd
import std.adapter
```

[Related guide](https://superdeep-lang.org/docs/agent-tools/) · [Module source](https://github.com/superdeep-lang/superdeep/blob/v0.1.0-alpha.1/std/adapter.sd)

[Run a working example](#working-example)

## Request

Describe one adapter invocation, including phase, run, requested capability and test IDs.

```sd
pub struct Request {
    version: int, run: str, phase: str, target: str, capability: str,
    timeout_ms: int, artifacts: str, ids: Vec[str]
}
```

## Item

Record one test ID with its outcome and diagnostic message.

```sd
pub struct Item { id: str, status: str, message: str }
```

## Response

Group the engine’s results with the run identity and protocol phase.

```sd
pub struct Response {
    version: int, run: str, phase: str, target: str, capability: str,
    engine: str, complete: bool, items: Vec[Item]
}
```

## request

Read the single JSON command argument. Malformed or extra arguments stop the adapter.

```sd
pub fn request() -> Request
```

## reply

Move the collected items into a response for this request and print its JSON.

```sd
pub fn reply(q: Request, engine: str, move items: Vec[Item])
```

## launch

Negotiate and run the adapter in the given directory with a time budget and selected IDs.

```sd
pub fn launch(dir: str, run: str, target: str, capability: str, timeout_ms: int, ids: Vec[str]) -> Result[Response, str]
```

## Working example

Serialize a single check result and read it back. Keep the case identifier stable so a runner can match the reply.

[Download example.sd](https://superdeep-lang.org/docs/std-adapter/example.sd) · [Related tutorial](https://superdeep-lang.org/docs/agent-tools/)

```sd
import std.adapter

fn main() {
    let item = adapter.Item("checkout", "passed", "")
    let copy = as_Ok(adapter.Item.from_json(item.to_json()))
    assert(copy.status == "passed")
    println(copy.id)
}
```

Run `deep run example.sd --release` in a fresh directory. Expect `checkout`.
