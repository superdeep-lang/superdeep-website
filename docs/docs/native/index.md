# Calling Superdeep from C, Python and TypeScript

To call native C from Superdeep, see [C imports](https://superdeep-lang.org/docs/simd-and-c/#importing-c).
A shared library exports the entry file's top-level `pub fn` definitions.
A `pub extern "C"` declaration makes an import visible to Superdeep callers
and adds no export wrapper. Private helpers and functions from imports stay internal. No `main` is required. These commands use the [energy kernel](https://github.com/superdeep-lang/superdeep/blob/v0.1.0-alpha.1/bench/energy.sd) and place the library and generated C and Python interfaces together.

```sh
cargo build --offline --release
export PATH="$PWD/target/release:$PATH"
mkdir -p build/native
deep check bench/energy.sd --lib --json
case "$(uname)" in
  Darwin) ext=dylib ;;
  Linux) ext=so ;;
esac
deep build bench/energy.sd --lib --release -o "build/native/libenergy.$ext"
deep bind bench/energy.sd --c -o build/native/energy.h
deep bind bench/energy.sd --python -o build/native/energy.py
```

Without `-o`, the driver writes the files next to the source. The default names are `libenergy.dylib` on macOS or `libenergy.so` on Linux, `energy.h`, and `energy.py`. Regenerate bindings after changing signatures. These are host builds for 64-bit POSIX. The Linux checks use x86-64 and Clang 19. Earlier Apple Silicon results cover C, Python and Bun.

## Python

```sh
PYTHONPATH=build/native python3 - <<'PY'
from array import array
import energy
samples = array("d", [1, 2, 3])
assert energy.energy(samples) == 14.0
PY
```

The generated module uses only the standard library. It loads the default library name alongside the module. Set `SDEEP_LIBRARY` before importing to load a different path. Python functions use the Superdeep names and positional arguments. Integer overflow and type mismatches raise exceptions before entering native code. Pass a Python `bool` for a Boolean argument.

For a numeric array use a contiguous one-dimensional buffer in the matching native format. Writable buffers, including `array.array` and compatible ctypes arrays, are pinned and passed by address. A read-only numeric view is copied. An `inout` argument requires writable storage. A string argument accepts UTF-8 text or a byte buffer. Immutable Python bytes are pinned directly and explicit lengths preserve embedded zeros. Other read-only views are copied. Overlapping writable ranges are rejected. Hold the data stable during the call, including across threads. Python's ctypes can release the interpreter lock.

## C99

```c
#include "energy.h"
#include <assert.h>

int main(void) {
    const double samples[] = {1, 2, 3};
    assert(sdeep_energy(samples, 3) == 14.0);
    return 0;
}
```

Save the example as `build/native/caller.c` and link with the host compiler.

```sh
clang -std=c99 build/native/caller.c -Lbuild/native -lenergy \
    -Wl,-rpath,"$PWD/build/native" -o build/native/caller
build/native/caller
```

Each exported name has the prefix `sdeep_`. Parameters expand left to right. A pointer's signed 64-bit count immediately follows it. Numeric counts are in elements. Byte counts are in bytes. No terminator is required.

| Superdeep | C99 |
|---|---|
| `int`, `i64`, `i32` | `int64_t`, `int64_t`, `int32_t` |
| `u8`, `u16`, `u32`, `u64` | The matching `uintN_t` |
| `f32`, `float` or `f64` | `float`, `double`, `double` |
| `bool` | `bool` from `stdbool.h` |
| `str`, `bytes` | `const uint8_t *`, `int64_t` |
| `[T]`, numeric T | `const T *`, `int64_t` using T's C type |
| `inout [T]`, numeric T | `T *`, `int64_t` using T's C type |

Results may be scalar or `void`. Generic functions, ownership transfers, mutable scalars, Boolean arrays, records, enums, vectors, maps, SoA storage and owned results cannot cross this ABI. Use a private implementation and write a public function with plain parameters. Use a caller-owned output buffer for bulk results.

The caller owns all memory and must supply a valid, aligned, sufficiently large allocation for each nonempty span. Null pointers are accepted at zero length. Input-only spans may overlap. Mutable spans must be disjoint from every other span. Wrappers check lengths, address overflow, null pointers, alignment and overlap before calling optimized code. They cannot verify allocation capacity. Superdeep does not free the caller's spans.

## Recovering from a runtime error

A `--lib` export establishes a thread-local trap boundary before validating any C spans. A checked runtime failure returns control to the host. The generated C header declares the query below.

```c
const char *sdeep_last_error(void);
```

After each export, query the same library on the **same thread**. A null pointer means success. A non-null pointer means the call failed, even if the string is empty. Ignore the ordinary return value on failure. Scalar exports return zero or false and void exports return normally. Copy the message before the next export on that thread. The pointer belongs to the library. Messages contain up to 1,023 bytes plus a terminator, with embedded NUL bytes replaced by question marks. The query itself leaves the error intact. The next successful call clears it. The root export name `last_error` is reserved.

```c
#include "energy.h"
#include <assert.h>
#include <stddef.h>

int main(void) {
    sdeep_energy(NULL, 1);
    assert(sdeep_last_error() != NULL);
    double x = 3;
    double answer = sdeep_energy(&x, 1);
    assert(!sdeep_last_error() && answer == 9);
    return 0;
}
```

Regenerate bindings and rebuild the native library together. The Python wrapper checks the error immediately and raises `RuntimeError`. The Bun and Node.js wrappers throw `Error`. Existing argument validation still reports type or range errors before calling native code. Catch the exception and reuse the same instance. The [C](https://github.com/superdeep-lang/superdeep/blob/v0.1.0-alpha.1/tests/ffi/caller.c), [Python](https://github.com/superdeep-lang/superdeep/blob/v0.1.0-alpha.1/tests/ffi/caller.py), [Bun](https://github.com/superdeep-lang/superdeep/blob/v0.1.0-alpha.1/tests/ffi/caller.ts) and [Node](https://github.com/superdeep-lang/superdeep/blob/v0.1.0-alpha.1/tests/ffi/caller.cjs) callers exercise failure followed by success.

The boundary handles explicit `fail`, assertions, bounds and arithmetic checks, invalid C span metadata, runtime I/O checks and `process.exit`. It cannot validate the actual extent of caller-owned storage, recover from arbitrary signals or stack exhaustion, or reverse writes already made to output buffers, files or sockets. A failure discards pending stdout on that thread. Keep inputs and borrowed spans valid through the return, including when a worker fails. A library has no process argument initialization.

### What gets cleaned up

On ordinary exits, the compiler emits the usual scope cleanups. To cover failures in partially evaluated expressions, the library also records owned backing allocations as soon as it acquires them. The [recovery runtime](https://github.com/superdeep-lang/superdeep/blob/v0.1.0-alpha.1/src/recovery.ll) unregisters each resource on release. On a trap, the wrapper reclaims outstanding heap blocks, arena chunks, mappings, directory streams and descriptors opened during the call. Raw descriptors can pass to the host on success. Borrowed host buffers never enter this table.

A parallel worker catches a trap on its own thread and reports the first recorded failure to its group. The caller joins every worker before propagating the message and releasing storage. Concurrent calls have separate tracking tables. Other workers may still finish their ranges, so output can be partially modified.

### Sanitizer checks

After a release build run `python3 -B bench/sanitize.py`. The C fixture repeatedly triggers traps with live strings, vectors, mapped storage and arenas on four host threads. It also exercises threads inside a native `par_for`. Linux runs the instrumented library under Python and, when available, Bun and Node.js. The C test uses unsuppressed leak detection. For CPython shutdown allocations the Linux runner limits allocation traces to the allocator and its immediate caller, then suppresses only direct Python interpreter allocations. This leaves native library allocations visible to LeakSanitizer.

The Linux runner bundles the Bun fixture before starting the instrumented process. The ASan fixture runs on a Bun worker because Bun 1.5 installs an alternate signal stack on its main thread that fails ASan's alignment check. TSan and ordinary Bun integration tests use the main thread.

On macOS, `python3 bench/sanitize.py --python-asan` also runs the Python caller against the instrumented library. Use an interpreter that permits loading Clang's AddressSanitizer runtime at startup through `DYLD_INSERT_LIBRARIES`. This checks native accesses made during Python calls. The interpreter itself is a standard Python build.

## TypeScript with Bun

In Bun 1.3.8, `bun:ffi` converts scalar `f64` NaN arguments to `0.0`, while scalar `f32` NaN, infinity and NaN elements in a `Float64Array` pass through unchanged.

Generate a typed ES module with `deep bind FILE.sd --ts [-o PATH]`. It loads the adjacent shared library through `bun:ffi` or uses the `SDEEP_LIBRARY` override. It runs in Bun. Node.js needs a different native loader. This example continues the energy build above.

```sh
deep bind bench/energy.sd --ts -o build/native/energy.ts
bun -e 'import {energy} from "./build/native/energy.ts"; console.log(energy(new Float64Array([1,2,3])))'
```

This prints `14`. The wrapper checks argument count, scalar types, integer ranges, finite f32 overflow, array element types, byte offsets, alignment and mutable overlap before calling native code. Empty arrays are accepted. The generated module keeps typed storage alive through each synchronous call. Pass ordinary fixed, attached ArrayBuffers. Shared or resizable buffers are rejected.

| Superdeep input | Bun value |
|---|---|
| `bool` | `boolean` |
| `int`, `i64`, `u64` | `bigint` |
| Other numeric scalars | `number` |
| `str`, `bytes` | UTF-8 encoded `string` or `Uint8Array` |
| `[int]`, `[u64]` | `BigInt64Array`, `BigUint64Array` |
| `[i32]`, `[u32]`, `[u16]`, `[u8]` | `Int32Array`, `Uint32Array`, `Uint16Array`, `Uint8Array` |
| `[f32]`, `[float]` | `Float32Array`, `Float64Array` |

Returns use the same scalar mapping. In-place mutations are visible on the supplied arrays. Pass bytes to preserve arbitrary binary content. Text with unpaired surrogates is rejected. See the [TypeScript integration tests](https://github.com/superdeep-lang/superdeep/blob/v0.1.0-alpha.1/tests/ffi/caller.ts) and the [JSON library example](https://superdeep-lang.org/docs/json/).

## Node.js on Linux

`deep bind FILE.sd --node` generates a C99 Node-API 8 bridge and TypeScript declarations. The default outputs are `FILE.node.c` and `FILE.node.d.ts`. With `-o path/to/addon.c`, the companion is `path/to/addon.d.ts`. Build the shared library and addon together. Only Node.js and the adjacent library are needed at runtime.

```sh
mkdir -p build/native
deep build bench/energy.sd --lib --release -o build/native/libenergy.so
deep bind bench/energy.sd --node -o build/native/energy.node.c
clang -std=c99 -O3 -shared -fPIC -I"${NODE_INCLUDE_DIR:-/usr/include/node}" \
  build/native/energy.node.c -Lbuild/native -lenergy '-Wl,-rpath,$ORIGIN' \
  -o build/native/energy.node
node -e 'const {energy} = require("./build/native/energy.node"); console.log(energy(new Float64Array([1,2,3])))'
```

This prints `14`. The addon uses the same JavaScript types as the Bun table above. It accepts `Buffer` as a `Uint8Array`. It checks the backing storage through built-in accessors, encodes text before taking any pointers, then validates scalar types, ranges, array types, alignment, lengths and writable overlap in C. Calls are synchronous. Argument errors throw JavaScript exceptions. Checked runtime failures throw a JavaScript `Error` with the native message.

## Node.js on macOS

Use the same generated bridge and declarations. Build a bundle that resolves Node-API symbols in the host process and finds the adjacent dylib via `@loader_path`.

```sh
mkdir -p build/native
deep build bench/energy.sd --lib --release -o build/native/libenergy.dylib
deep bind bench/energy.sd --node -o build/native/energy.node.c
prefix="$(node -p 'require("path").dirname(require("path").dirname(process.execPath))')"
clang -std=c99 -O3 -bundle -undefined dynamic_lookup -fPIC \
  -I"${NODE_INCLUDE_DIR:-$prefix/include/node}" build/native/energy.node.c \
  -Lbuild/native -lenergy -Wl,-rpath,@loader_path -o build/native/energy.node
node -e 'const {energy} = require("./build/native/energy.node"); console.log(energy(new Float64Array([1,2,3])))'
```

The Node example on each platform should print `14`. Set `NODE_INCLUDE_DIR` to the directory containing `node_api.h` if the headers are installed elsewhere. Run `cargo test --offline node_addon_calls_native_library -- --nocapture` to see any discovery skips. The integration test builds and loads a real addon on Linux and macOS when headers and Node are available. On Linux the [sanitizer runner](https://github.com/superdeep-lang/superdeep/blob/v0.1.0-alpha.1/bench/sanitize.py) also runs the [Node fixture](https://github.com/superdeep-lang/superdeep/blob/v0.1.0-alpha.1/tests/ffi/caller.cjs) with the Clang ASan runtime preloaded. The audited Linux configuration uses Node 22.24.0 and its matching headers.

## Argument limits

A public export can use up to 128 native argument slots. Scalars take
one slot, strings and buffers take two each. The generated Python
adapter also rejects indirect memory layouts and inconsistent byte
counts. Callers must supply accessible, live memory of the declared
extent and must prevent concurrent mutation. See the [threat model](https://superdeep-lang.org/docs/threat-model/).
