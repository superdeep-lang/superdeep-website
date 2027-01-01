# std.json

Parse JSON and navigate typed values.

```sd
import std.json
```

[Related guide](https://superdeep-lang.org/docs/json/) · [Module source](https://github.com/superdeep-lang/superdeep/blob/v0.1.0-alpha.1/std/json.sd)

## Kind

RFC 8259. Tokens are in preorder. 'next' skips an entire subtree. The document owns the only input reference and the flat tape.

```sd
pub enum Kind { Object, Array, String, Number, True, False, Null }
```

## Token

```sd
pub struct Token { kind: Kind, start: int, end: int, next: int, count: int }
```

## Doc

```sd
pub struct Doc { text: str, tape: Vec[Token] }
```

## utf8_width

Reject overlong encodings, encoded surrogates, isolated continuation bytes and scalars beyond U+10FFFF. Byte length of one UTF-8 scalar, or zero for invalid input.

```sd
pub fn utf8_width(s: str, i: int) -> int
```

## parse

```sd
pub fn parse(text: str) -> Result[Doc,str]
```

## parse_limited

Object keys count as tokens. Reject a key or value before adding its entry, and bound the speculative reservation even for invalid strings.

```sd
pub fn parse_limited(text: str, max_bytes: int, max_tokens: int) -> Result[Doc,str]
```

## kind

```sd
pub fn kind(doc: Doc, id: int) -> Option[Kind]
```

## raw

```sd
pub fn raw(doc: Doc, id: int) -> Option[str]
```

## size

```sd
pub fn size(doc: Doc, id: int) -> Option[int]
```

## at

```sd
pub fn at(doc: Doc, id: int, index: int) -> Option[int]
```

## get

Duplicate keys remain in source order. Lookup returns the first match.

```sd
pub fn get(doc: Doc, id: int, key: str) -> Option[int]
```

## string

```sd
pub fn string(doc: Doc, id: int) -> Option[str]
```

## boolean

```sd
pub fn boolean(doc: Doc, id: int) -> Option[bool]
```

## is_null

```sd
pub fn is_null(doc: Doc, id: int) -> bool
```

## integer

Keep the entire signed 64-bit range. Decline fractions and exponents.

```sd
pub fn integer(doc: Doc, id: int) -> Option[int]
```

## number

```sd
pub fn number(doc: Doc, id: int) -> Option[float]
```

## quote

Quote a UTF-8 string, escaping every JSON control byte.

```sd
pub fn quote(text: str) -> str
```

## unsigned

```sd
pub fn unsigned(doc: Doc, id: int) -> Option[u64]
```
