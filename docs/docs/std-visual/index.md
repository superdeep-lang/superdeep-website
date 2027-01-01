# std.visual

Decode screenshots and compare pixels.

```sd
import std.visual
```

[Related guide](https://superdeep-lang.org/docs/browser-testing/) · [Module source](https://github.com/superdeep-lang/superdeep/blob/v0.1.0-alpha.1/std/visual.sd)

## Image

Represent decoded image dimensions and pixel data.

```sd
pub struct Image { width: int, height: int, rgba: str }
```

## Diff

Record the measured differences between two images.

```sd
pub struct Diff { pixels: int, x: int, y: int, width: int, height: int, mask: str }
```

## base64

Decode bounded base64 text to bytes. Reject a malformed length or invalid alphabet.

```sd
pub fn base64(text: str) -> Result[str, str]
```

## decode

Decode a supported PNG into pixel data or report a format error.

```sd
pub fn decode(png: str) -> Result[Image, str]
```

## diff

Count a pixel once even if several channels differ. The rectangle is zero-based, with an exclusive right and bottom edge.

```sd
pub fn diff(a: Image, b: Image) -> Result[Diff, str]
```
