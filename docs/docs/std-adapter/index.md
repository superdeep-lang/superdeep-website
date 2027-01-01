# std.adapter

Exchange structured requests and responses with a subprocess.

```sd
import std.adapter
```

[Related guide](https://superdeep-lang.org/docs/agent-tools/) · [Module source](https://github.com/superdeep-lang/superdeep/blob/v0.1.0-alpha.1/std/adapter.sd)

## Request

```sd
pub struct Request {
    version: int, run: str, phase: str, target: str, capability: str,
    timeout_ms: int, artifacts: str, ids: Vec[str]
}
```

## Item

```sd
pub struct Item { id: str, status: str, message: str }
```

## Response

```sd
pub struct Response {
    version: int, run: str, phase: str, target: str, capability: str,
    engine: str, complete: bool, items: Vec[Item]
}
```

## request

```sd
pub fn request() -> Request
```

## reply

```sd
pub fn reply(q: Request, engine: str, move items: Vec[Item])
```

## launch

```sd
pub fn launch(dir: str, run: str, target: str, capability: str, timeout_ms: int, ids: Vec[str]) -> Result[Response, str]
```
