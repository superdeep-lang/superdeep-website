# std.visual

Decode screenshots and compare pixels.

```sd
import std.visual
```

[Related guide](https://superdeep-lang.org/docs/browser-testing/) · [Module source](https://github.com/superdeep-lang/superdeep/blob/v0.1.0-alpha.1/std/visual.sd)

[Run a working example](#working-example)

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

## Working example

Compare two one-pixel RGBA images. The count measures changed pixels even when just one channel differs.

[Download example.sd](https://superdeep-lang.org/docs/std-visual/example.sd) · [Related tutorial](https://superdeep-lang.org/docs/browser-testing/)

```sd
import std.visual

fn main() {
    let a = visual.Image(1, 1, "abcd")
    let b = visual.Image(1, 1, "abce")
    println(as_Ok(visual.diff(a, b)).pixels)
}
```

Run `deep run example.sd --release` in a fresh directory. Expect `1`.
