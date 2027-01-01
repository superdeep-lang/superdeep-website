# std.native

Native C imports and opaque pointers.

[Related guide](https://superdeep-lang.org/docs/simd-and-c/) · [Module source](https://github.com/superdeep-lang/superdeep/blob/v0.1.0-alpha.1/std/native.sd)

## C declarations

extern "C" functions import native symbols. link and link_framework select libraries. Ptr MutPtr are opaque C pointers. is_null null_ptr null_mut_ptr handle null.
