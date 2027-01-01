# std.visual

Decode screenshots and compare pixels.

```sd
import std.visual
```

[Related guide](https://superdeep-lang.org/docs/browser-testing/) · [Module source](https://github.com/superdeep-lang/superdeep/blob/v0.1.0-alpha.1/std/visual.sd)

## Image

```sd
pub struct Image { width: int, height: int, rgba: str }
```

## Diff

```sd
pub struct Diff { pixels: int, x: int, y: int, width: int, height: int, mask: str }
```

## base64

```sd
pub fn base64(text: str) -> Result[str, str]
```

## decode

```sd
pub fn decode(png: str) -> Result[Image, str]
```

## diff

Count a pixel once even if several channels differ. The rectangle is zero-based, with an exclusive right and bottom edge.

```sd
pub fn diff(a: Image, b: Image) -> Result[Diff, str]
```
