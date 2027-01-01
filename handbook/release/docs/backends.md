# Native development builds

## Choose a backend

```sh
SD=target/release/deep
mkdir -p build
$SD run tests/step34.sd --fast
$SD run tests/step34.sd --backend=native --strict-native
$SD run tests/step34.sd --backend=llvm
$SD test tests/step34.sd --filter native --no-llvm-fallback
SDEEP_INCREMENTAL_TRACE=1 SDEEP_PHASE_TRACE=1 \
  $SD build tests/step34.sd --fast --strict-native -o build/step34-sample
```

The development flags apply to host executable builds, runs and tests.
Selecting either backend implies `--fast` unless explicitly selecting LLVM
for release. `--fast` tries direct selection first. `--strict-native`
and `--no-llvm-fallback` are equivalent. Both request native selection
and fail on unsupported inputs. Strict mode also rejects `--release`,
`--backend=llvm`, libraries and Wasm.

The ordinary debug path and `--release` use LLVM. The reference path
continues to handle QA execution, benchmarking through `deep bench`,
exports, Wasm and the sanitizer suite. When an operation is unsupported
in permissive development mode, the compiler restarts the whole program
on LLVM with a fresh loader. This avoids mixing incompatible value
representations. A failed linker reports an error.

Trace messages on stderr identify interface and object hits by source,
the selected object format and any fallback reason. Phase tracing reports
microseconds spent in the front end through proof checking, object emission
including cache publication, and link including staging and installation.
CLI startup, test execution and some teardown are outside the timers.

## What a warm hit means

- The loader still reads every source or unsaved overlay. It checks file
  availability, source bytes, imports, dependency surfaces and module order.
  A surface contains declarations, qualified arity checks and a compact
  projection of the typed predicates, including old-value bindings. The
  projection renumbers SDIR operands and excludes executable bodies.
- Validated hits skip body decoding, instantiation, checking, proof
  reconstruction and lowering. The compiler still resolves declarations,
  checks the changed graph, selects tests and emits a fresh entry point.
  A matching compiler, host, graph and worker count are required for object
  reuse. User functions retain their own symbols and literal relocations.
- A private hard link pins the cached object before validation. The
  compiler checks ownership, permissions, size, key and content digests.
  The linker consumes this file directly. Missing, damaged or unpinnable
  objects force body restoration. Publication replaces complete files
  atomically. A mismatched manifest and object is a miss. The final image
  is linked beside its destination and installed by rename.
- Use the full path for global dispatch, foreign declarations, concrete
  template numbering and units with caller-sensitive array proofs. Effect
  declarations, traits, defaults, layouts, generic bodies, contracts and
  imports participate in eligibility or invalidation. A full check or
  re-emission can therefore be necessary even after a small change. Strict
  verification and certificate requests always keep the required bodies.
- The editor accepts compact reuse only with matching keys from a previous
  clean analysis of the same root. It rebases symbol locations, looks up
  call targets against current definitions and rechecks edited overlays.
  A CLI cache alone cannot establish that an editor warning is absent.

## Direct-code scope and limits

`src/native` consumes addressable typed SDIR before SSA promotion. It
emits little-endian objects using Rust and the standard library. Both
targets use 16-byte stack alignment, fixed spill locations and register
arguments. The first version limits frames to 4,080 bytes and ordinary
calls to six machine words. It supports `int`, booleans, string literals
and indexing, explicit control flow, recursion, records, tagged variants,
Box, vector and map operations, captured functions, trait dispatch and
scalar `extern "C"` calls such as `labs`. Proven indices select unchecked
access. Dynamic indices and division retain their failure paths.

This is a subset. Floating point, SIMD, async tasks, arbitrary FFI
layouts, slicing, some collection methods and system services can
require LLVM. Development aggregates use a single-threaded process
allocation list. They are reclaimed at exit, including normal assertion
failures. Long-running allocation-heavy programs can retain substantially
more memory than the LLVM runtime. Build RSS measures the compiler and
its child high-water marks, separately from memory used by the output.

On Linux x86-64 the writer emits ELF64 with PC-relative data references
and PLT32 calls. GCC drives the system linker, preferring LLD when
`ld.lld` is on PATH. On macOS arm64 the writer emits Mach-O with
`__text`, `__const`, sorted external definitions and undefined symbols,
BRANCH26, PAGE21 and PAGEOFF12 relocations. It uses `xcrun` for the
SDK and `/usr/bin/ld` for the link. The small Rust runtime object is
built once with the compiler. The direct path emits no textual LLVM
for the program and invokes no Clang to compile its units.
