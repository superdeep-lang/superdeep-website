# std.gpu

Compute devices, buffers and kernel dispatch.

```sd
import std.gpu
```

[Related guide](https://superdeep-lang.org/docs/gpu/) · [Module source](https://github.com/superdeep-lang/superdeep/blob/v0.1.0-alpha.1/std/gpu.sd)

## Device

```sd
pub struct Device { raw: MutPtr }
```

## Kernel

```sd
pub struct Kernel { raw: MutPtr }
```

## F32Buffer

```sd
pub struct F32Buffer { raw: MutPtr }
```

## U32Buffer

```sd
pub struct U32Buffer { raw: MutPtr }
```

## open

```sd
pub fn open(name: str) -> Result[Device, str]
```

## backend_name

```sd
pub fn backend_name(d: Device) -> str
```

## device_name

```sd
pub fn device_name(d: Device) -> str
```

## is_hardware_gpu

```sd
pub fn is_hardware_gpu(d: Device) -> bool
```

## close

```sd
pub fn close[T](move owner: T)
```

## kernel

```sd
pub fn kernel(d: Device, code: bytes) -> Result[Kernel, str]
```

## alloc_f32

```sd
pub fn alloc_f32(d: Device, n: int) -> Result[F32Buffer, str]
```

## F32Buffer.len

```sd
pub fn len(self) -> int
```

## F32Buffer.upload

```sd
pub fn upload(inout self, offset: int, src: Vec[f32]) -> bool
```

## F32Buffer.download

```sd
pub fn download(self, offset: int, n: int) -> Result[Vec[f32], str]
```

## alloc_u32

```sd
pub fn alloc_u32(d: Device, n: int) -> Result[U32Buffer, str]
```

## U32Buffer.len

```sd
pub fn len(self) -> int
```

## U32Buffer.upload

```sd
pub fn upload(inout self, offset: int, src: Vec[u32]) -> bool
```

## U32Buffer.download

```sd
pub fn download(self, offset: int, n: int) -> Result[Vec[u32], str]
```

## saxpy

```sd
pub fn saxpy(k: Kernel, a: F32Buffer, b: F32Buffer, inout c: F32Buffer, n: int, scale: f32) -> bool
```

## matmul_f32

```sd
pub fn matmul_f32(k: Kernel, a: F32Buffer, b: F32Buffer, inout c: F32Buffer, rows: int, cols: int, inner: int) -> bool
```

## raytrace_tile

```sd
pub fn raytrace_tile(k: Kernel, half_dot: F32Buffer, disc: F32Buffer, inout c: F32Buffer, n: int) -> bool
```

## polynomial

```sd
pub fn polynomial(k: Kernel, a: F32Buffer, inout c: F32Buffer, n: int, q: f32, s: f32, bias: f32) -> bool
```

## custom

Supply an ordinary Superdeep function as the CPU implementation of the native entry point. Select an empty kernel on the CPU device.

```sd
pub fn custom(k: Kernel, a: F32Buffer, b: F32Buffer, inout c: F32Buffer, n: int, cpu: fn(f32, f32) -> f32) -> bool
```

## xor_mask

```sd
pub fn xor_mask(k: Kernel, a: U32Buffer, inout c: U32Buffer, n: int, mask: u32) -> bool
```
