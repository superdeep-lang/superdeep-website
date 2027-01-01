# std.ollama

Use a local model for a coding loop.

```sd
import std.ollama
```

[Related guide](https://superdeep-lang.org/docs/verified-edits/) · [Module source](https://github.com/superdeep-lang/superdeep/blob/v0.1.0-alpha.1/std/ollama.sd)

[Run a working example](#working-example)

## Chat

Keep the model configuration used by the local chat adapter.

```sd
pub struct Chat { model: str, port: int, options: str, serial: int }
```

## local

Prepare a chat adapter for a named local model. Handle an unsupported configuration before starting a run.

```sd
pub fn local(model: str) -> Result[Chat, str]
```

## payload

Convert an agent transcript into the model’s request payload.

```sd
pub fn payload(peer: Chat, transcript: str) -> Result[str, str]
```

## action

Translate a model response into an agent action with the supplied identifier.

```sd
pub fn action(body: str, id: int) -> Result[str, str]
```

## agent.Model for Chat.next

Ask the configured model for the next step within the remaining deadline.

```sd
pub fn next(inout self, transcript: str, remaining_ms: int) -> Result[str, str]
```

## Working example

Reject an unfinished model response before interpreting any requested action. The sample uses a fixed response without a model server.

[Download example.sd](https://superdeep-lang.org/docs/std-ollama/example.sd) · [Related tutorial](https://superdeep-lang.org/docs/verified-edits/)

```sd
import std.ollama

fn main() {
    let body = "{\"done\":false}"
    assert(is_Err(ollama.action(body, 1)))
    println("incomplete")
}
```

Run `deep run example.sd --release` in a fresh directory. Expect `incomplete`.
