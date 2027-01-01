# Native math, SIMD and C imports

Try the [executable fixture](https://github.com/superdeep-lang/superdeep/blob/v0.1.0-alpha.1/tests/step30.sd) in each build mode.

```sh
cargo build --release --locked --offline
export PATH="$PWD/target/release:$PATH"
deep verify tests/step30.sd --json
deep explain tests/step30.sd --json
deep describe tests/step30.sd --json
deep run tests/step30.sd --release
```

## Scalar operations

Import `std.math`. The compiler resolves these names directly to LLVM
operations or host libm symbols. Each floating argument has the same
precision. `float` and `f64` are aliases. Use `f32(0.5)` for single precision.

| Family | Members |
|---|---|
| Angles in radians | `sin cos tan asin acos atan atan2(y,x)` |
| Exponentials and roots | `exp exp2 log log2 log10 pow sqrt cbrt hypot` |
| Rounding and selection | `floor ceil round trunc abs min max clamp(x,lo,hi) fma(a,b,c)` |
| Classification | `is_nan is_inf is_finite` return `bool` |
| Representation | `f32_to_bits` and `f32_from_bits` use `u32`. The `f64` versions use `u64` |
| Constants | `math.PI`, `math.TAU`, `math.E`, `math.INF` and `math.NAN` have single-precision counterparts such as `math.PI32` |
| Bits | `rotl32 rotr32 clz32 ctz32 popcnt32 bswap32` on `u32`, with matching `64` operations on `u64` |

`log` is natural log. `round` sends halfway cases away from zero. `min` and
`max` use LLVM minnum/maxnum semantics, choosing the number when only one
input is NaN. `clamp` computes `min(max(x,lo),hi)`. Use ordered limits.
`fma` rounds once. Libm accuracy can vary across platforms. Bit casts
preserve the representation. Rotations take an `int` count modulo the
word width. Counts have the input's unsigned type. Both zero-counting
operations return the word width for zero. `radians` and `degrees` are
ordinary library functions.

## Working with lanes

```sd
import std.simd

verified fn twice(inout buf: Vec[f32]) {
    for i in 0..len(buf) {
        if i % 8 == 0 and i + 8 <= len(buf) {
            let x = f32x8.load(buf, i)
            simd.store(inout buf, i, x + x)
        }
    }
}
```

This loop doubles each full group of eight and leaves any tail intact. It
executes the explicit source predicate. The compiler emits one unaligned
vector read and one unaligned vector write to the underlying buffer. The
fixture tests those instructions and the absence of a runtime bounds
call in this body. `explain` reports the number of checks omitted and kept.

- Types are `u8x16`, `i32x4`, `i32x8`, `u32x4`, `u32x8`, `u64x4`,
  `f32x4`, `f32x8` and `f64x4`. Use `u32x4.splat(u32(7))` or supply
  four `u32` arguments to `u32x4(...)`. Values can cross ordinary
  Superdeep function boundaries. LLVM can split a wide vector into
  smaller native registers.
- `simd.lane(v,i)` (also `extract`) and `simd.replace(v,i,x)` use zero-based
  indices. Replacement returns a new vector. Unproved dynamic indices
  are checked. A verified function must discharge the index obligation.
- Use lane-wise `+ - * /` and `simd.min`, `max`, `abs`, `clamp`.
  Floating lanes support `simd.fma`, `sqrt` and the scalar transcendental
  names including `exp`, `sin` and `cos`. Targets may call scalar libm
  per lane. Integer arithmetic wraps. Signed minimum remains unchanged
  under `abs`. Division rejects any zero integer divisor and signed
  minimum divided by −1. `no_panic` rejects integer vector division.
- Integer lanes accept `& | ^ ~ << >>`. Shifts use either a matching
  vector or an `int` count, masked to the lane width. Right shift is
  arithmetic for signed lanes. `simd.rotl` and `simd.rotr` take an
  `int` distance. Unsigned word vectors also accept `math.rotr32` and
  its width and direction variants.
- Comparisons yield `mask4`, `mask8` or `mask16`. `simd.select(mask,a,b)`
  picks `a` on true lanes. `simd.any` and `simd.all` return Boolean
  values. `simd.movemask` puts lane zero in bit zero of an `int` on
  the supported little-endian targets. `hsum`, `hmin` and `hmax` return
  a scalar lane. Floating summation preserves lane order.
- `f32x8(v)` converts `i32x8` lanes. `i32x8(v)` truncates `f32x8` with
  saturation, mapping NaN to zero. `u32x4(bytes)` zero-extends the first
  four `u8x16` lanes.
- Offsets count **elements**. Typed `load` takes an array or Vec of
  matching elements. `u8x16.load` also reads `str`. Only writable arrays
  or vectors qualify for `store`. The existing exclusivity checks apply.

A reusable contract for a vector window is `requires(i >= 0 and i <= len(xs) - 8)`.
The prover tracks the current length across element updates. A resize can
invalidate it. The positive-sum form also needs evidence that the addition
cannot wrap. In `twice` the index is bounded by the vector length and the
allocation must fit in signed byte space. For an arbitrary signed offset,
`i >= 0 and i + 8 <= len(xs)` alone can hold after overflow. The compiler
rejects that incomplete proof. Ordinary code checks both ends using
subtraction before doing pointer arithmetic.

## Importing C

```sd
@link("z")
extern "C" fn crc32_z(seed: u64, data: str) -> u64;
extern "C" fn bzero(inout data: [u8]);

fn main() {
    var data = [u8(1), u8(2)]
    bzero(inout data)
    assert(crc32_z(u64(0), "123456789") == u64(3421780262))
}
```

Place a semicolon after each declaration. `pub extern` makes an import
available to another Superdeep module. The importer must match the
installed C prototype and library version exactly. One native symbol
has one declaration in the linked program.

| Superdeep | 64-bit native C ABI |
|---|---|
| `bool`, `u8/u16/u32/u64`, `i32`, `int` | C `_Bool`, corresponding unsigned fixed widths, `int32_t`, `int64_t` |
| `f32`, `float` | `float`, `double` |
| `Ptr`, `MutPtr` | Opaque pointers. Use `null_ptr()`, `null_mut_ptr()` and `is_null(p)` |
| `str`, `[u8]` or `Vec[u8]` | Two adjacent arguments, read-only byte pointer and 64-bit byte count |
| `inout [u8]` or `inout Vec[u8]` | Writable byte pointer and count. C may change the bytes within that range |
| Result | Scalar, opaque pointer or void |

Views last only through the call. An empty range may have a null data
pointer. The count includes embedded zero bytes and promises no trailing
terminator. C must respect the extent and mutability, and must never
retain or free the view. C owns any returned pointer according to its
own API. Superdeep provides no pointer arithmetic or dereference. A wrong
signature or a misbehaving library can violate process safety. Trust the
library separately. Declarations have no generics, bodies, contracts,
variadics, ownership transfers or callback conversion.

`@link("m")` and `@link("z")` request host libraries. Frameworks use
`@link_framework("Foundation")` on macOS. To keep one source portable,
use `@link_framework("Foundation", "macos")` or `@link("m", "linux")`.
The second argument controls linking only. Every called symbol still
needs an implementation on that host. Names must begin with ASCII
alphanumerics and can also contain `_ + - .` after the first character.
Paths and arbitrary driver options are rejected.

Inspect `describe --json` for `kind: "extern"`, the ABI, parameter modes,
link directives and the uncontrolled-effect flag. Direct calls are excluded
from `pure`, `total` and `no_panic` code. Deterministic QA reports reachable
imports, including calls through another function, as uncontrolled inputs
and leaves the test incomplete. Native imports are rejected on `wasm32`.
The existing [export ABI](https://superdeep-lang.org/docs/native/) remains separate. Imported symbols
are excluded from generated language bindings.
