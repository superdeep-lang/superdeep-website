# std.gpu

Compute devices, buffers and kernel dispatch.

```sd
import std.gpu
```

[Related guide](https://superdeep-lang.org/docs/gpu/) · [Module source](https://github.com/superdeep-lang/superdeep/blob/v0.1.0-alpha.1/std/gpu.sd)

[Run a working example](#working-example)

## Device

Own a compute device. Keep the handle local to its owner and inspect the backend before reporting results.

```sd
pub struct Device { raw: MutPtr }
```

## Kernel

Hold a compiled compute kernel associated with a device.

```sd
pub struct Kernel { raw: MutPtr }
```

## F32Buffer

Own a device allocation of single-precision elements.

```sd
pub struct F32Buffer { raw: MutPtr }
```

## U32Buffer

Own a device allocation of unsigned 32-bit elements.

```sd
pub struct U32Buffer { raw: MutPtr }
```

## open

Request a compute backend by name. Check for an unavailable device before allocating buffers.

```sd
pub fn open(name: str) -> Result[Device, str]
```

## backend_name

Read the selected backend’s name for diagnostics.

```sd
pub fn backend_name(d: Device) -> str
```

## device_name

Read the device label supplied by the backend.

```sd
pub fn device_name(d: Device) -> str
```

## is_hardware_gpu

Distinguish hardware execution from software implementations when measuring a workload.

```sd
pub fn is_hardware_gpu(d: Device) -> bool
```

## close

Consume the owner to release its compute resource.

```sd
pub fn close[T](move owner: T)
```

## kernel

Load kernel code for an open device and handle compilation or backend failure.

```sd
pub fn kernel(d: Device, code: bytes) -> Result[Kernel, str]
```

## alloc_f32

Allocate space for n single-precision elements on the device.

```sd
pub fn alloc_f32(d: Device, n: int) -> Result[F32Buffer, str]
```

## F32Buffer.len

Return capacity in float elements, independent of byte size.

```sd
pub fn len(self) -> int
```

## F32Buffer.upload

Copy a vector of floats to an element offset. Check the success flag before dispatch.

```sd
pub fn upload(inout self, offset: int, src: Vec[f32]) -> bool
```

## F32Buffer.download

Read n floats beginning at the given element offset into a new host vector.

```sd
pub fn download(self, offset: int, n: int) -> Result[Vec[f32], str]
```

## alloc_u32

Allocate space for n unsigned 32-bit elements.

```sd
pub fn alloc_u32(d: Device, n: int) -> Result[U32Buffer, str]
```

## U32Buffer.len

Return the number of 32-bit elements in this allocation.

```sd
pub fn len(self) -> int
```

## U32Buffer.upload

Upload a host vector of unsigned integers to the specified element offset.

```sd
pub fn upload(inout self, offset: int, src: Vec[u32]) -> bool
```

## U32Buffer.download

Retrieve a range of unsigned integers as a host vector or report a transfer error.

```sd
pub fn download(self, offset: int, n: int) -> Result[Vec[u32], str]
```

## saxpy

Dispatch a scaled vector addition over n elements, writing into c.

```sd
pub fn saxpy(k: Kernel, a: F32Buffer, b: F32Buffer, inout c: F32Buffer, n: int, scale: f32) -> bool
```

## matmul_f32

Multiply a rows-by-inner matrix by an inner-by-cols matrix and write the output to c.

```sd
pub fn matmul_f32(k: Kernel, a: F32Buffer, b: F32Buffer, inout c: F32Buffer, rows: int, cols: int, inner: int) -> bool
```

## raytrace_tile

Run the ray intersection calculation for a tile of n inputs.

```sd
pub fn raytrace_tile(k: Kernel, half_dot: F32Buffer, disc: F32Buffer, inout c: F32Buffer, n: int) -> bool
```

## polynomial

Evaluate a quadratic with the supplied coefficients over n input values.

```sd
pub fn polynomial(k: Kernel, a: F32Buffer, inout c: F32Buffer, n: int, q: f32, s: f32, bias: f32) -> bool
```

## custom

Supply an ordinary Superdeep function as the CPU implementation of the native entry point. Select an empty kernel on the CPU device.

```sd
pub fn custom(k: Kernel, a: F32Buffer, b: F32Buffer, inout c: F32Buffer, n: int, cpu: fn(f32, f32) -> f32) -> bool
```

## xor_mask

Apply the same bit mask with exclusive OR to each input element and store the result in c.

```sd
pub fn xor_mask(k: Kernel, a: U32Buffer, inout c: U32Buffer, n: int, mask: u32) -> bool
```

## Working example

Use the CPU backend for a repeatable device check without a hardware GPU. Closing consumes the device handle.

[Download example.sd](https://superdeep-lang.org/docs/std-gpu/example.sd) · [Related tutorial](https://superdeep-lang.org/docs/gpu/)

```sd
import std.gpu

fn main() {
    let device = as_Ok(gpu.open("cpu"))
    assert(not gpu.is_hardware_gpu(device))
    gpu.close(move device)
    println("cpu")
}
```

Run `deep run example.sd --release` in a fresh directory. Expect `cpu`.
