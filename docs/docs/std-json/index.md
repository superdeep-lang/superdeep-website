# std.json

Parse JSON and navigate typed values.

```sd
import std.json
```

[Related guide](https://superdeep-lang.org/docs/json/) · [Module source](https://github.com/superdeep-lang/superdeep/blob/v0.1.0-alpha.1/std/json.sd)

[Run a working example](#working-example)

## Kind

RFC 8259. Tokens are in preorder. 'next' skips an entire subtree. The document owns the only input reference and the flat tape.

```sd
pub enum Kind { Object, Array, String, Number, True, False, Null }
```

## Token

Describe one parsed value’s kind, source span and location in the token tape.

```sd
pub struct Token { kind: Kind, start: int, end: int, next: int, count: int }
```

## Doc

Keep source text and the parsed token tape together. Use token zero for the root.

```sd
pub struct Doc { text: str, tape: Vec[Token] }
```

## utf8_width

Reject overlong encodings, encoded surrogates, isolated continuation bytes and scalars beyond U+10FFFF. Byte length of one UTF-8 scalar, or zero for invalid input.

```sd
pub fn utf8_width(s: str, i: int) -> int
```

## parse

Parse one JSON document. Match the result before reading fields from untrusted input.

```sd
pub fn parse(text: str) -> Result[Doc,str]
```

## parse_limited

Object keys count as tokens. Reject a key or value before adding its entry, and bound the speculative reservation even for invalid strings.

```sd
pub fn parse_limited(text: str, max_bytes: int, max_tokens: int) -> Result[Doc,str]
```

## kind

Look up the JSON value type at a token ID.

```sd
pub fn kind(doc: Doc, id: int) -> Option[Kind]
```

## raw

Read the original JSON fragment for a token. Use string to decode escaped characters.

```sd
pub fn raw(doc: Doc, id: int) -> Option[str]
```

## size

Count members of an object or elements of an array. Scalar tokens have no size.

```sd
pub fn size(doc: Doc, id: int) -> Option[int]
```

## at

Return the token ID of an array element by zero-based index, or None if absent.

```sd
pub fn at(doc: Doc, id: int, index: int) -> Option[int]
```

## get

Duplicate keys remain in source order. Lookup returns the first match.

```sd
pub fn get(doc: Doc, id: int, key: str) -> Option[int]
```

## string

Decode a JSON string token and return None for other kinds.

```sd
pub fn string(doc: Doc, id: int) -> Option[str]
```

## boolean

Read true or false while distinguishing false from an absent or incompatible token.

```sd
pub fn boolean(doc: Doc, id: int) -> Option[bool]
```

## is_null

Test whether this token represents the JSON null literal.

```sd
pub fn is_null(doc: Doc, id: int) -> bool
```

## integer

Keep the entire signed 64-bit range. Decline fractions and exponents.

```sd
pub fn integer(doc: Doc, id: int) -> Option[int]
```

## number

Read a numeric token as a floating-point value. Use integer for exact signed integer input.

```sd
pub fn number(doc: Doc, id: int) -> Option[float]
```

## quote

Quote a UTF-8 string, escaping every JSON control byte.

```sd
pub fn quote(text: str) -> str
```

## unsigned

Read a nonnegative integral JSON number as an unsigned 64-bit value when representable.

```sd
pub fn unsigned(doc: Doc, id: int) -> Option[u64]
```

## Working example

The root token is zero. Field lookup returns a token ID, then integer checks its kind. Missing fields yield None. Validate both steps before unwrapping external input.

[Download example.sd](https://superdeep-lang.org/docs/std-json/example.sd) · [Related tutorial](https://superdeep-lang.org/docs/app-rollup/)

```sd
import std.json

fn main() {
    let doc = as_Ok(json.parse("{\"count\":7}"))
    assert(is_None(json.get(doc, 0, "missing")))
    let field = as_Some(json.get(doc, 0, "count"))
    println(as_Some(json.integer(doc, field)))
}
```

Run `deep run example.sd --release` in a fresh directory. Expect `7`.
