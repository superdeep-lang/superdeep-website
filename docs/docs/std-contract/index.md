# std.contract

Describe operations, examples and expected responses.

```sd
import std.contract
```

[Related guide](https://superdeep-lang.org/docs/application-testing/) · [Module source](https://github.com/superdeep-lang/superdeep/blob/v0.1.0-alpha.1/std/contract.sd)

## Example

Describe an example request and the response its consumer expects.

```sd
pub struct Example {
    state: str, method: str, path: str, body: str, status: int, schema: str
}
```

## request

Build the HTTP request represented by this example.

```sd
pub fn request(c: Example) -> http.Request
```

## unique

Check that the parsed document has no duplicate object member names.

```sd
pub fn unique(d: json.Doc) -> bool
```

## problem

Validate a JSON body against the supported schema subset. An empty string means no reported problem.

```sd
pub fn problem(schema: str, body: str) -> str
```

## expect

Stop the test if the response violates the supplied example.

```sd
pub fn expect(c: Example, r: http.Response)
```

## operation

Look up the operation and construct a contract example from its state, request and expected status.

```sd
pub fn operation(text: str, state: str, method: str, path: str, body: str, status: int) -> Result[Example, str]
```
