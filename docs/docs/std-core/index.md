# std.core

Core types, file input and primitive string helpers.

[Related guide](https://superdeep-lang.org/docs/language/#built-ins-and-library-functions) · [Module source](https://github.com/superdeep-lang/superdeep/blob/v0.1.0-alpha.1/std/core.sd)

[Run a working example](#working-example)

## Option

Represent a present value with Some or absence with None. Match both cases before using the payload.

```sd
pub enum Option[T] { None, Some(T) }
```

## Result

Represent success with Ok or failure with Err. Use ? to propagate errors in a compatible function.

```sd
pub enum Result[T,E] { Ok(T), Err(E) }
```

## Box

The compiler represents this unique owner as one heap pointer.

```sd
pub struct Box[T] { value: T }
```

## read_file

All strings are length-delimited bytes. Only open_read needs a native path.

```sd
pub fn read_file(path: str) -> str
```

## stdin

Read standard input to the end. Use a buffered reader for incremental processing.

```sd
pub fn stdin() -> str
```

## is_digit

Recognize ASCII decimal digits by byte value.

```sd
pub fn is_digit(c: int) -> bool
```

## is_space

Recognize an ASCII space or a whitespace control byte from 9 through 13.

```sd
pub fn is_space(c: int) -> bool
```

## parse_int

Read a signed decimal integer. Empty input, invalid characters and overflow stop execution.

```sd
pub fn parse_int(s: str) -> int
```

## starts_with

Compare the first bytes of a string with a prefix.

```sd
pub fn starts_with(s: str, prefix: str) -> bool
```

## find

Find the first byte offset of a substring, returning -1 when absent.

```sd
pub fn find(s: str, needle: str) -> int
```

## Working example

Check each byte before parsing a short decimal string. Core helpers are available without an import.

[Download example.sd](https://superdeep-lang.org/docs/std-core/example.sd) · [Related tutorial](https://superdeep-lang.org/docs/language/)

```sd
fn main() {
    let quantity = "42"
    for c in quantity { assert(is_digit(c)) }
    println(parse_int(quantity))
}
```

Run `deep run example.sd --release` in a fresh directory. Expect `42`.
