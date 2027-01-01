# std.native

Native C imports and opaque pointers.

[Related guide](https://superdeep-lang.org/docs/simd-and-c/) · [Module source](https://github.com/superdeep-lang/superdeep/blob/v0.1.0-alpha.1/std/native.sd)

[Run a working example](#working-example)

## C declarations

extern "C" functions import native symbols. link and link_framework select libraries. Ptr MutPtr are opaque C pointers. is_null null_ptr null_mut_ptr handle null.

## Working example

Guard a missing C pointer before passing it to native code. The pointer helpers are built in. This check needs no external library.

[Download example.sd](https://superdeep-lang.org/docs/std-native/example.sd) · [Related tutorial](https://superdeep-lang.org/docs/simd-and-c/)

```sd
fn main() {
    let optional: Ptr = null_ptr()
    if is_null(optional) { println("absent") }
}
```

Run `deep run example.sd --release` in a fresh directory. Expect `absent`.
