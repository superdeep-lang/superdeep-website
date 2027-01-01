# std.flate

Compress and decode DEFLATE and gzip streams.

```sd
import std.flate
```

[Related guide](https://superdeep-lang.org/docs/language/#deflate-and-gzip) · [Module source](https://github.com/superdeep-lang/superdeep/blob/v0.1.0-alpha.1/std/flate.sd)

[Run a working example](#working-example)

## length_hint

The length pass never materializes output. It cannot establish a payload CRC, so never use a successful hint as evidence of valid gzip data.

```sd
pub verified fn length_hint(data: bytes, gzip: bool) -> Result[int, str]
```

## inflate_into

On error an already written prefix may remain in dst.

```sd
pub verified fn inflate_into(data: bytes, inout dst: [u8]) -> Result[int, str]
```

## gunzip_into

Expand a gzip stream into a caller-provided buffer and report the number of bytes written.

```sd
pub verified fn gunzip_into(data: bytes, inout dst: [u8]) -> Result[int, str]
```

## owned

A retryable caller may already know a likely size. Reserve at most 8 MiB speculatively. Neither history nor the final size trusts the hint.

```sd
pub verified fn owned(data: bytes, gzip: bool, hint: int) -> Result[Vec[u8], str]
```

## inflate

Decode a raw DEFLATE stream into a new byte vector.

```sd
pub verified fn inflate(data: bytes) -> Result[Vec[u8], str]
```

## gunzip

Decode gzip data, returning an error for invalid input.

```sd
pub verified fn gunzip(data: bytes) -> Result[Vec[u8], str]
```

## deflate

Compress bytes into a raw DEFLATE stream.

```sd
pub verified fn deflate(data: bytes) -> Result[Vec[u8], str]
```

## gzip

Compress bytes and include the gzip wrapper.

```sd
pub verified fn gzip(data: bytes) -> Result[Vec[u8], str]
```

## Working example

Compress five bytes into a gzip stream and recover the input. Move each owned vector out of its result before converting it to a byte string.

[Download example.sd](https://superdeep-lang.org/docs/std-flate/example.sd) · [Related tutorial](https://superdeep-lang.org/docs/language/)

```sd
import std.flate

fn main() {
    let encoded = flate.gzip("hello")
    let compressed = as_Ok(move encoded)
    let decoded = flate.gunzip(byte_string(compressed))
    let data = as_Ok(move decoded)
    println(byte_string(data))
}
```

Run `deep run example.sd --release` in a fresh directory. Expect `hello`.
