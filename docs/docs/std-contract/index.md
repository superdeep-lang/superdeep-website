# std.contract

Describe operations, examples and expected responses.

```sd
import std.contract
```

[Related guide](https://superdeep-lang.org/docs/application-testing/) · [Module source](https://github.com/superdeep-lang/superdeep/blob/v0.1.0-alpha.1/std/contract.sd)

## Example

```sd
pub struct Example {
    state: str, method: str, path: str, body: str, status: int, schema: str
}
```

## request

```sd
pub fn request(c: Example) -> http.Request
```

## unique

```sd
pub fn unique(d: json.Doc) -> bool
```

## problem

```sd
pub fn problem(schema: str, body: str) -> str
```

## expect

```sd
pub fn expect(c: Example, r: http.Response)
```

## operation

```sd
pub fn operation(text: str, state: str, method: str, path: str, body: str, status: int) -> Result[Example, str]
```
