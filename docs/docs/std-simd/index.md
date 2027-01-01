# std.simd

Vector types, lane operations and block sizes.

```sd
import std.simd
```

[Related guide](https://superdeep-lang.org/docs/simd-and-c/) · [Module source](https://github.com/superdeep-lang/superdeep/blob/v0.1.0-alpha.1/std/simd.sd)

[Run a working example](#working-example)

## blocks8

u8x16 i32x4 i32x8 u32x4 u32x8 u64x4 f32x4 f32x8 f64x4 are fixed-width SIMD values. mask4 mask8 mask16 are lane predicates for select any all movemask . splat broadcasts one lane. load checks the entire span. store requires inout . lane extract replace use zero-based indices. hsum hmin hmax reduce to one lane. min max abs sqrt fma sin cos exp rotl rotr operate lane by lane.

```sd
pub verified fn blocks8(length: int) -> int requires(length >= 0)
```

## Working example

Count complete groups of eight. Process the remaining elements separately to avoid reading beyond the buffer.

[Download example.sd](https://superdeep-lang.org/docs/std-simd/example.sd) · [Related tutorial](https://superdeep-lang.org/docs/simd-and-c/)

```sd
import std.simd

fn main() {
    let length = 19
    let blocks = simd.blocks8(length)
    assert(blocks == 2)
    println(length - blocks * 8)
}
```

Run `deep run example.sd --release` in a fresh directory. Expect `3`.
