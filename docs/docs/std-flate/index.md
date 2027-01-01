# std.flate

Compress and decode DEFLATE and gzip streams.

```sd
import std.flate
```

[Related guide](https://superdeep-lang.org/docs/language/#deflate-and-gzip) · [Module source](https://github.com/superdeep-lang/superdeep/blob/v0.1.0-alpha.1/std/flate.sd)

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

```sd
pub verified fn gunzip_into(data: bytes, inout dst: [u8]) -> Result[int, str]
```

## owned

A retryable caller may already know a likely size. Reserve at most 8 MiB speculatively. Neither history nor the final size trusts the hint.

```sd
pub verified fn owned(data: bytes, gzip: bool, hint: int) -> Result[Vec[u8], str]
```

## inflate

```sd
pub verified fn inflate(data: bytes) -> Result[Vec[u8], str]
```

## gunzip

```sd
pub verified fn gunzip(data: bytes) -> Result[Vec[u8], str]
```

## deflate

```sd
pub verified fn deflate(data: bytes) -> Result[Vec[u8], str]
```

## gzip

```sd
pub verified fn gzip(data: bytes) -> Result[Vec[u8], str]
```
