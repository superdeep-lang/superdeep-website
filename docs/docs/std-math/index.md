# std.math

Numeric functions and angle conversion.

```sd
import std.math
```

[Related guide](https://superdeep-lang.org/docs/simd-and-c/) · [Module source](https://github.com/superdeep-lang/superdeep/blob/v0.1.0-alpha.1/std/math.sd)

[Run a working example](#working-example)

## radians

PI TAU E INF NAN and PI32 TAU32 E32 INF32 NAN32 are float and f32 constants. sin cos tan asin acos atan atan2 exp exp2 log log2 log10 pow sqrt cbrt hypot take matching floats. floor ceil round trunc abs min max clamp fma preserve float or f32 precision. is_nan is_inf is_finite classify float or f32 values. f32_to_bits f32_from_bits f64_to_bits f64_from_bits preserve IEEE bits. rotl32 rotr32 rotl64 rotr64 take an unsigned value and an int distance. clz32 ctz32 popcnt32 bswap32 clz64 ctz64 popcnt64 bswap64 return the input width.

```sd
pub verified fn radians(deg: float) -> float
```

## degrees

Convert an angle from radians to degrees.

```sd
pub verified fn degrees(rad: float) -> float
```

## Working example

Round-trip an angle through radians. Use a tolerance for the floating-point comparison.

[Download example.sd](https://superdeep-lang.org/docs/std-math/example.sd) · [Related tutorial](https://superdeep-lang.org/docs/simd-and-c/)

```sd
import std.math

fn main() {
    let angle = math.degrees(math.radians(90.0))
    assert(math.abs(angle - 90.0) < 0.000001)
    println(int(math.round(angle)))
}
```

Run `deep run example.sd --release` in a fresh directory. Expect `90`.
