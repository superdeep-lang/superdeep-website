# std.bytes

Build byte strings with a growable buffer.

```sd
import std.bytes
```

[Related guide](https://superdeep-lang.org/docs/language/#building-byte-strings) · [Module source](https://github.com/superdeep-lang/superdeep/blob/v0.1.0-alpha.1/std/bytes.sd)

## Buf

Amortized storage belongs to the builder. Snapshots have independent lifetimes.

```sd
pub struct Buf { data: Vec[u8] }
```

## new

```sd
pub verified fn new(capacity: int) -> Buf
```

## Buf.push_byte

```sd
pub verified fn push_byte(inout self, value: int)
```

## Buf.push_str

```sd
pub verified fn push_str(inout self, s: str)
```

## Buf.push_slice

```sd
pub verified fn push_slice(inout self, s: str, lo: int, hi: int) requires(0 <= lo and lo <= hi and hi <= len(s))
```

## Buf.as_str

```sd
pub verified fn as_str(self) -> str
```

## Buf.finish

```sd
pub verified fn finish(move self) -> str
```
