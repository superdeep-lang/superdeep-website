# std.core

Core types, file input and primitive string helpers.

[Related guide](https://superdeep-lang.org/docs/language/#built-ins-and-library-functions) · [Module source](https://github.com/superdeep-lang/superdeep/blob/v0.1.0-alpha.1/std/core.sd)

## Option

```sd
pub enum Option[T] { None, Some(T) }
```

## Result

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

```sd
pub fn stdin() -> str
```

## is_digit

```sd
pub fn is_digit(c: int) -> bool
```

## is_space

```sd
pub fn is_space(c: int) -> bool
```

## parse_int

```sd
pub fn parse_int(s: str) -> int
```

## starts_with

```sd
pub fn starts_with(s: str, prefix: str) -> bool
```

## find

```sd
pub fn find(s: str, needle: str) -> int
```
