# WebAssembly, native tools and test isolation

## Freestanding WebAssembly

Run `deep build FILE.sd --target wasm32 --release` and
`deep bind FILE.sd --wasm`. The default outputs are `FILE.wasm` and
`FILE.mjs`. Inspect the complete module with `deep ir FILE.sd --target wasm32`.
Use `-o` to override any output. A host Clang with the Wasm backend emits
the object file. The driver looks for `wasm-ld`, then for `rust-lld -flavor
wasm` or `gcc-ld/wasm-ld` in the Rust host sysroot. No Wasm Rust standard
library, web framework or WASI installation is required.

The module has no imports. `instantiate` in the generated ES module accepts
bytes, a WebAssembly.Module or a URL to fetch and returns a promise for an
object of synchronous functions. Export concrete `pub fn` declarations in
the entry file. Structs, enums, matches, generics, traits, vectors and
structure-of-arrays storage stay internal. The compiler checks verified
functions before emission. `par_for` executes sequentially. The target
rejects host I/O, subprocesses, networking, timers, async and float-to-string
formatting. Extended decimal parsing uses binary64 intermediate rounding.
Use a browser with bulk memory and, for release builds, SIMD128 support.

| Superdeep | Generated bindings |
|---|---|
| `int`, `u64` | BigInt results. Inputs also accept safe integral Numbers. |
| Other integer widths, `float`, `f32`, `bool` | Number or boolean of the declared kind. |
| `str`, `bytes` | String encoded as UTF-8 or a Uint8Array. Results decode as UTF-8. Use `api.name.bytes(...)` for raw bytes. |
| Numeric array parameter | Matching typed array, e.g. Float64Array or BigInt64Array. `inout` copies back after success. Overlapping writable spans are rejected. |

The low-level exports take a wasm32 pointer and element count for each
span. Use the generated adapter for checked calls. It resets a per-call
arena, copies inputs and results and refreshes memory views after growth.
A raw string result points into linear memory and `sdeep_length()` supplies
the byte count. No arena pointer survives the next reset. Memory grows to a
high-water mark with a 2 GiB address limit. A trap yields an exception and
the binding replaces the instance before the next call. See
[Drift and the compute example](https://superdeep-lang.org/docs/wasm-demo/).

## Native tools

`process.run(program, args)` and `process.run_timeout(program, args, ms)`
borrow a `Vec[str]`. The latter needs a positive millisecond deadline.
The runtime passes separate arguments directly to POSIX `execvp` using
the inherited environment, working directory and stdin. Use trusted programs
and PATH entries. Embedded NULs, setup or execution errors, capture failure
and output exceeding 16 MiB **per stream** return `Result.Err`. Stdout and
stderr are drained concurrently. A nonzero status is a normal `Result.Ok`
containing `Output { code, stdout, stderr, timed_out }`. A signal yields
128 plus the signal number. Timeout kills the process group, reaps the
direct child and returns the bytes collected so far with `timed_out` set.
A descendant that deliberately leaves the group is outside that guarantee.

Build a schema with `cli.specs()` and push `cli.flag(name, short)`,
`cli.text(name, short, default)` or `cli.integer(name, short, default)`.
Names omit dashes. An empty short name disables that alias. `cli.parse`
borrows the schema and an argument vector, so callers can test it without
touching process state. Inspect `help` and `positional` on the result, then
read declared options with `enabled`, `get` and `number`. Later values win.
Use `cli.usage(command, schema)` to render help. See [Jobs](https://superdeep-lang.org/docs/pycli/).

## Test isolation and properties

`deep test FILE.sd --filter SUBSTRING --json` compiles once and dispatches
each selected function in a separate child. Each call enters the native
recovery boundary. Failure captures the message and releases registered
resources. The parent continues through the remaining tests. JSON contains
`tests`, `passed` and `failed`. Each test has `name`, `ok`, `duration_ns`
(including process startup) and `error`, which is null on success. A filter
matching nothing selects zero tests. This exits 2 unless explicitly allowed. Any failed test gives a nonzero status.

`prop.seed(n)` creates explicit generator state. Pass it `inout` to
`int_range` (inclusive), `bool`, `ascii_str`, `bytes` and `vec_int`.
Implement `prop.Property[T].holds` as a deterministic predicate. Use
`check_int`, `check_str` or `check_vec` with a seed, trial count and bounds.
In [QA suites](https://superdeep-lang.org/docs/qa/), trial counts must be positive. Lengths
must be nonnegative and ranges ordered, even for empty vectors.
Failures include the seed, zero-based trial and reduced input. Checked
generators shrink integers and retained vector elements toward the nearest
in-range value to zero. Strings and vectors also try chunk deletion.
The standalone shrink helpers still target zero. The result
is local to these reductions, with no global minimum guarantee for arbitrary
predicates. See the [runnable examples](https://github.com/superdeep-lang/superdeep/blob/v0.1.0-alpha.1/tests/step20_prop.sd).
