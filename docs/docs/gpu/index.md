# Compute and flagship applications

## Select a device

```sd
import std.gpu

fn main() {
    let device = as_Ok(gpu.open("auto"))
    println(gpu.backend_name(device))
    println(gpu.device_name(device))
    println(gpu.is_hardware_gpu(device))
    let kernels = as_Ok(gpu.kernel(device, ""))
    var x = as_Ok(gpu.alloc_f32(device, 8))
    var y = as_Ok(gpu.alloc_f32(device, 8))
    var out = as_Ok(gpu.alloc_f32(device, 8))
    var v = Vec[f32]()
    for i in 0..8 { push(inout v, f32(i)) }
    assert(x.upload(0, v) and y.upload(0, v))
    assert(gpu.saxpy(kernels, x, y, inout out, 8, f32(2)))
    let values = as_Ok(out.download(0, out.len()))
    for i in 0..len(values) { assert(values[i] == f32(i * 3)) }
    gpu.close(move out)
}
```

| Requested name | Result |
|---|---|
| `auto` | A detected hardware device, otherwise the portable CPU. Check all three capability queries before reporting acceleration |
| `cpu` | Superdeep SIMD and threads, always reports false for hardware |
| `vulkan` | Linux Vulkan compute device, including a software ICD if available. Only integrated and discrete device types count as hardware |
| `metal` | System Metal device on macOS |

A missing explicit backend or an unknown name returns an error. Automatic
selection happens at open. Allocation and dispatch errors remain visible.
Linux loads `libvulkan.so.1` at runtime. No Vulkan SDK is needed to build
or run the compiler. On Darwin the standard module links Metal. The
[bridge](https://github.com/superdeep-lang/superdeep/blob/v0.1.0-alpha.1/src/gpu/metal.h) uses the Objective-C runtime, shared buffers
and a synchronous compute encoder. The [Vulkan path](https://github.com/superdeep-lang/superdeep/blob/v0.1.0-alpha.1/src/gpu/vulkan.h)
uses a compute queue, coherent mapped buffers, a shader-write barrier
and a queue wait. Neither path lends native pointers to Superdeep callers.

### Ownership and limits

- Devices, kernels and buffers are unique, non-transferable owners.
  Call `gpu.close(move owner)` to release early or let scope exit drop it.
  A kernel or buffer retains its creating device. Moving a closed value,
  accessing private storage and uploading the wrong element type fail
  during checking.
- `alloc_f32` and `alloc_u32` return zero-initialized buffers of 1 through
  33,554,432 four-byte elements, subject to available memory. Offsets
  and lengths count **elements**. A download creates an owned vector.
  Empty transfers at the one-past-end offset are legal. An out-of-range
  upload returns false and an invalid download returns an error.
- Use a separate destination from the inputs and a single device per
  dispatch. A zero count, a count beyond 4,194,240, a short buffer, a
  mismatched device or an invalid product shape fails before submission.
  The native validation and driver boundary require runtime checks.
  The [proof gate](https://github.com/superdeep-lang/superdeep/blob/v0.1.0-alpha.1/bench/check_step33.py) covers Superdeep code.
- An empty kernel source selects the built-ins. `saxpy` computes
  `scale*x + y`, `matmul_f32` multiplies row-major `rows × inner` and
  `inner × cols` matrices, and `raytrace_tile` returns
  `-half_dot - sqrt(discriminant)` for positive discriminants or -1.
  `polynomial` evaluates `(q*x + s)*x + bias`. `xor_mask` takes unsigned
  32-bit inputs. CPU dispatch splits the float workload between a worker
  and its caller. It uses SIMD for contiguous full vectors, with scalar
  tails and row-major dot products. Transfers and thread setup can dominate
  small jobs.

### Supply a kernel

Use `gpu.kernel(device, code)` and
`gpu.custom(kernel, a, b, inout out, n, reference)`. On the CPU supply
empty code and an ordinary Superdeep `fn(f32, f32) -> f32` reference.
On native devices supply **trusted** shader bytes, at most 4 MiB.
A native custom program must implement its own bounds guard. Driver code
is outside the static proof and isolation guarantees. The source fixtures
implement the same operation as `add_square` in [the test](https://github.com/superdeep-lang/superdeep/blob/v0.1.0-alpha.1/tests/step33.sd).

| Interface | Vulkan | Metal |
|---|---|---|
| Code | SPIR-V 1.0, entry `main`, local width 64 | MSL text, entry `compute`, width 64 |
| Input A, input B, output | Set 0 storage bindings 0, 1, 2 | Buffer indices 0, 1, 2 |
| Parameters | 32 bytes of push constants | Buffer index 3 |

The little-endian words are count, operation, columns, inner dimension,
scale, bias, quadratic coefficient and mask. The three coefficients are
f32 and all other words are u32. Custom operation 5 receives count with
the remaining application parameters zeroed. The Vulkan grid rounds up
to a multiple of 64. The device name and hardware flag should accompany
each result. Floating-point roundoff can differ across drivers.

```sh
cargo build --release --locked --offline
export PATH="$PWD/target/release:$PATH"
mkdir -p build/compute
deep build tests/step33.sd --release -o build/compute/check
build/compute/check cpu
build/compute/check auto
# Linux, with glslang, SPIR-V Tools and an ICD installed
glslangValidator -V bench/step33/custom.comp -o build/compute/custom.spv
spirv-val --target-env vulkan1.0 build/compute/custom.spv
build/compute/check vulkan build/compute/custom.spv
# Darwin, with an available Metal device
build/compute/check metal bench/step33/custom.metal
```

[Shader regeneration](https://github.com/superdeep-lang/superdeep/blob/v0.1.0-alpha.1/src/gpu/embed.py) is a maintainer operation.
It compiles [the GLSL source](https://github.com/superdeep-lang/superdeep/blob/v0.1.0-alpha.1/src/gpu/compute.comp), validates the
SPIR-V and quotes [the MSL source](https://github.com/superdeep-lang/superdeep/blob/v0.1.0-alpha.1/src/gpu/compute.metal). Review both
generated includes. Normal Cargo builds consume the checked-in files.

## Run the apps

```sh
for app in raytracer infer web_mcp tui sdu
do
    deep build "examples/flagship/$app.sd" --release -o "build/compute/$app"
done
build/compute/raytracer build/compute/scene.png
python3 -B bench/step33/weights.py build/compute/weights.sdq
build/compute/infer build/compute/weights.sdq
build/compute/sdu examples --json
build/compute/tui
```

[Raytracer](https://github.com/superdeep-lang/superdeep/blob/v0.1.0-alpha.1/examples/flagship/raytracer.sd) renders four tiles of a
384 × 240 scene. Primary intersections with the first sphere are batched.
Shading uses a second sphere, a checker plane, directional and point lights,
shadow rays, a reflected ray and square-root gamma correction. RGB scanlines
use PNG filter 0, a zlib wrapper over `std.flate.deflate`, Adler-32 and
per-chunk CRC32. File equality is judged on the decoded RGB bytes.

[Inference](https://github.com/superdeep-lang/superdeep/blob/v0.1.0-alpha.1/examples/flagship/infer.sd) maps an SDQ1 file. Keep it
immutable while mapped. After the four magic bytes and a little-endian u32
width, each row has a little-endian f32 scale and one signed byte per
column. The width must be a multiple of eight between 8 and 1,024.
The deterministic demo has a 256-token vocabulary and a single shared
square projection. RMSNorm and rotary pairs precede a quantized-weight
projection and SiLU activation. Softmax selects the next token over 24
steps. Two persistent channel workers each dequantize their own rows
and compute half the matrix with f32x8 FMA. Each line prints the token and
the winning probability's IEEE-754 bits. This small numerical fixture
has no learned language or accuracy claim.

Both accept `--gpu` after their file argument, followed by an optional
backend name. The optional path offloads the primary intersections or
the matrix product. The rest remains Superdeep. The ordinary benchmarks
use the threaded CPU paths.

[Web MCP](https://github.com/superdeep-lang/superdeep/blob/v0.1.0-alpha.1/examples/flagship/web_mcp.sd) reads one JSON-RPC 2.0 message
per line and flushes each reply. It supports `initialize`, `tools/list`
and `tools/call`. A failed parse preserves the previous page. Try these
messages with `build/compute/web_mcp`.

```jsonl
{"jsonrpc":"2.0","id":1,"method":"initialize","params":{}}
{"jsonrpc":"2.0","id":2,"method":"tools/list"}
{"jsonrpc":"2.0","id":3,"method":"tools/call","params":{"name":"parse_html","arguments":{"html":"<main><p class='price'>12</p></main>"}}}
{"jsonrpc":"2.0","id":4,"method":"tools/call","params":{"name":"query_selector","arguments":{"selector":"main > .price"}}}
{"jsonrpc":"2.0","id":5,"method":"tools/call","params":{"name":"extract_text","arguments":{}}}
{"jsonrpc":"2.0","id":6,"method":"tools/call","params":{"name":"dom_stats","arguments":{}}}
```

The parser builds a recursive boxed tree from balanced markup with text,
comments, attributes and common void tags. It preserves literal text,
uses case-sensitive names and limits lines to 4 MiB, nesting to 96 and
nodes to 100,000. Selectors allow up to 32 tag, class or ID components
joined by whitespace or `>`. Matching tracks parent and ancestor prefixes.
Results are matching text in document order. Browser error recovery,
JavaScript, entity expansion, compound selectors and MCP features outside
the listed calls are outside this example.

[TUI](https://github.com/superdeep-lang/superdeep/blob/v0.1.0-alpha.1/examples/flagship/tui.sd) owns raw mode until scope exit. Use
`j`/`k` or Down/Up to move and `q` to quit. A boxed widget tree builds
ASCII rows, skips unchanged rows and emits changed cell runs. Resize invalidates the old frame.
`--snapshot` replays 300 frames without a terminal. The PTY check masks
only macOS `PENDIN` when comparing restored flags.

[Disk usage](https://github.com/superdeep-lang/superdeep/blob/v0.1.0-alpha.1/examples/flagship/sdu.sd) uses four consumers for top-level
paths. It sums regular-file lengths and file counts and ignores symlinks.
It counts each path to a hard-linked file. The table and `--json` report
logical bytes. The benchmark tree has no links.

## Other changes

- Small payloads retain fixed codes. At 4 KiB the encoder switches to
  a dynamic block with bounded hash chains, a second long-prefix index
  and two-byte lazy matching. The encoder counts symbols before emitting
  canonical codes. Raising small frequencies by repeated rounded halving
  bounds the tree depth at 15. Token storage grows with input size.
- [Concurrent HTTPS](https://github.com/superdeep-lang/superdeep/blob/v0.1.0-alpha.1/bench/step33/https.sd) creates a single immutable
  `tls.server` configuration and runs `serve_on` with a shared listener.
  Each worker owns its async I/O. `tls.async_server` consumes an accepted
  descriptor and creates separate peer state. Close the configuration
  with `tls.close_server` after worker completion. The benchmark expects
  `chain.pem` and `leaf.key` in its working directory and accepts worker
  and request counts. Server defaults retain OpenSSL's hybrid group.
- `deep check` hashes source contents and the complete imported interface
  graph, including a cycle fallback. Large digests can use system SHA-256
  with a portable fallback. A checked direct-call summary may reject a
  mismatched argument count early. After graph validation, compact callers
  unreachable from any live checked body can omit signature lowering.
  The entry point, types, dependencies of changed modules and extension
  cases retain validation. The optimization is restricted to checking.
  Release, verify, object and editor paths keep their own gates.
