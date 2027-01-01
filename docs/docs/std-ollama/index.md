# std.ollama

Use a local model for a coding loop.

```sd
import std.ollama
```

[Related guide](https://superdeep-lang.org/docs/verified-edits/) · [Module source](https://github.com/superdeep-lang/superdeep/blob/v0.1.0-alpha.1/std/ollama.sd)

## Chat

```sd
pub struct Chat { model: str, port: int, options: str, serial: int }
```

## local

```sd
pub fn local(model: str) -> Result[Chat, str]
```

## payload

```sd
pub fn payload(peer: Chat, transcript: str) -> Result[str, str]
```

## action

```sd
pub fn action(body: str, id: int) -> Result[str, str]
```

## agent.Model for Chat.next

```sd
pub fn next(inout self, transcript: str, remaining_ms: int) -> Result[str, str]
```
