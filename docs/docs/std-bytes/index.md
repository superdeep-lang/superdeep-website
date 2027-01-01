# std.bytes

Build byte strings with a growable buffer.

```sd
import std.bytes
```

[Related guide](https://superdeep-lang.org/docs/language/#building-byte-strings) · [Module source](https://github.com/superdeep-lang/superdeep/blob/v0.1.0-alpha.1/std/bytes.sd)

[Run a working example](#working-example)

## Buf

Amortized storage belongs to the builder. Snapshots have independent lifetimes.

```sd
pub struct Buf { data: Vec[u8] }
```

## new

Create an empty byte builder with reserved capacity. Capacity does not set the length.

```sd
pub verified fn new(capacity: int) -> Buf
```

## Buf.push_byte

Append one value from 0 through 255. An out-of-range value stops execution.

```sd
pub verified fn push_byte(inout self, value: int)
```

## Buf.push_str

Copy a string’s bytes onto the end of the builder.

```sd
pub verified fn push_str(inout self, s: str)
```

## Buf.push_slice

Append bytes from lo inclusive to hi exclusive. Both bounds must be inside the source or at its end.

```sd
pub verified fn push_slice(inout self, s: str, lo: int, hi: int) requires(0 <= lo and lo <= hi and hi <= len(s))
```

## Buf.as_str

Return a string snapshot and retain the builder for further writes.

```sd
pub verified fn as_str(self) -> str
```

## Buf.finish

Consume the builder and return its contents. Use as_str if more writes are needed.

```sd
pub verified fn finish(move self) -> str
```

## Working example

Append a half-open slice. Keep the builder if you need another append. Calling finish transfers ownership.

[Download example.sd](https://superdeep-lang.org/docs/std-bytes/example.sd) · [Related tutorial](https://superdeep-lang.org/docs/app-meter/)

```sd
import std.bytes

fn main() {
    var data = bytes.new(8)
    data.push_str("he")
    data.push_slice("_llo_", 1, 4)
    println(data.finish())
}
```

Run `deep run example.sd --release` in a fresh directory. Expect `hello`.
