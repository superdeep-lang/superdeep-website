# Agent language guide

For a standalone app, run `deep guide skill` for the matching short guide.
Use `deep doctor --json` to check native builds or `deep doctor --game --json`
to check native and WebAssembly builds together.

## Checking applications

See [Project checks and services](https://superdeep-lang.org/docs/project-checks/) for wide imports, the Web MCP example
and bounded HTTP/1.1 over TLS. Run `python3 -B tests/step38.py target/release/deep`
after building. Keep default and matched TLS policies separate, and describe
the request count and connection lifetime with any throughput result.

Read `docs/model-checking.md` for exact finite search, weak fairness, history
checks and valid fault schedule replay. Run `deep run tests/step37.sd`
to see the witness, finite verdict and sampled run. A search cut short
by a resource limit is inconclusive. A full model closure only applies
to the named model and its stated bounds and action domain.

For the MCP tools server profile, packed directory inventory, real
order recovery and WebDriver receipt see `docs/application-testing.md`. The reviewed
fault policy and provider hashes are part of the evidence. See the
[validation guide](https://superdeep-lang.org/docs/validation/) for cumulative checks.

## Edit loop

Start with `deep check main.sd`. For a host executable, use `deep run
main.sd --fast` and `deep test main.sd --fast --filter NAME`. Use
`SDEEP_INCREMENTAL_TRACE=1` to inspect interface hits, object hits and
fallback. To require direct native emission, add `--backend=native` and
`--strict-native`. Compare against `--backend=llvm` and confirm the
exit status and output on the same input. Keep `--release` for optimized
binaries. A successful edit build does not replace `deep verify` or QA.

Check [backend limits](https://superdeep-lang.org/docs/backends/) and test long-running services with `--release`.

## Start with the interface

Inspect `deep describe FILE.sd --json` for declarations, bounds and contracts.
`let` is immutable and `var` permits mutation. Blocks can produce a value.
`str` and `bytes` are byte sequences. Strings index to `int`. Range ends are
exclusive. Use explicit conversions between numeric widths.

```sd
struct Pair { left: int, right: int }
impl Pair {
    fn sum(self) -> int { return self.left + self.right }
}
fn main() {
    let pair = Pair(12, 30)
    let answer = if pair.sum() == 42 { "yes" } else { "no" }
    println(answer)
}
```

## Ownership and parallel loops

Pass a shared borrow by default. Mark both the parameter and the argument
`inout` to write through a single exclusive borrow. A vector has one owner.
Transfer ownership with `move(local)`, then stop using that binding. A
`move self` method consumes a named receiver automatically. Scoped
`par_for` workers borrow captures read-only and write their own item.
`SoA[T]` uses one column for each scalar field. Resize the owner as a unit.

```sd
struct Row { key: int, price: int }
fn fill() -> Vec[int] {
    var data = Vec[int]()
    resize(inout data, 10)
    par_for(|i| i * 2, inout data)
    return move(data)
}
fn main() {
    let data = fill()
    var rows = SoA[Row]()
    resize(inout rows, len(data))
    par_for(|i| i, inout rows.key)
    assert(len(rows) == 10)
}
```

## Static interfaces and proofs

Implement every method with the same receiver mode and signature. Omitted
clauses are inherited. A bounded type parameter chooses a concrete
implementation during specialization. A verified method checks its body
even if the caller is ordinary.

```sd
trait Reader {
    verified fn read(self, s: bytes, i: int) -> int
        requires(0 <= i and i < len(s)) ensures(result >= 0)
}
struct ByteReader { id: int }
impl Reader for ByteReader {
    fn read(self, s: bytes, i: int) -> int { return s[i] }
}
verified fn scan[R: Reader](r: R, text: bytes) -> int {
    var i = 0
    var total = 0
    while i < len(text) {
        invariant(0 <= i and i <= len(text))
        total += r.read(text, i)
        i += 1
    }
    return total
}
fn main() { assert(scan(ByteReader(1), "A") == 65) }
```

Use `deep verify FILE.sd --json` after each change. Look for
`discharged` set to false on user obligations. On invalid syntax or types
fix `deep check FILE.sd --json` first. Use `--lib` with check for a library.
See [the language reference](https://superdeep-lang.org/docs/language/) for proof limits.

| Diagnostic | Repair |
|---|---|
| unproven bounds or slice | Establish both endpoints in the current buffer version. Test again after a resize. |
| unproven requires | Check the actual argument or strengthen the caller’s own entry condition. |
| unproven ensures | Check every return. Bound operands before incrementing near the signed maximum. |
| unproven invariant | Inspect the initial state and each continue or normal backedge. |
| unproven division | Exclude zero and the signed minimum divided by minus one. |
| overlaps | Finish the read into a local before borrowing the destination exclusively. |
| moved | Borrow for a read or move only at the final use. |
| signature mismatch | Match the trait’s parameter types, return type, generic arity and receiver mode. |

## Standard modules

Import `std.json` for `json.parse(text)` and use `json.get` on the document.
Import `std.regex` to compile a byte pattern once and reuse it. Handle both
variants of `Result`. Use `std.fs` for paths and file operations and
`std.net` for blocking sockets. Close descriptors after success or failure.

```sd
import std.json
import std.regex
import std.fs
import std.net
fn main() {
    match regex.compile("WARN|ERROR") {
        Ok(r) => { assert(r.is_match("ERROR")) },
        Err(message) => { fail(message) }
    }
    match json.parse("{}") {
        Ok(doc) => { assert(fs.exists(".")) },
        Err(message) => { fail(message) }
    }
}
```

## Compute and flagship programs

Use `import std.gpu`. Start with
`let d = as_Ok(gpu.open("auto"))`. Record `gpu.backend_name(d)`,
`gpu.device_name(d)` and `gpu.is_hardware_gpu(d)`. Use `cpu` to force the
portable implementation. Explicit `metal` and `vulkan` return errors
when unavailable. A software Vulkan device reports false for hardware.

Create `let k = as_Ok(gpu.kernel(d, ""))` and separate buffers with
`gpu.alloc_f32(d, n)` or `gpu.alloc_u32(d, n)`. Upload typed vectors,
dispatch with an `inout` destination and download checked element ranges.
Use `gpu.close(move buffer)` to release early. Handles cannot be copied,
forged or captured by workers. Supply only trusted native shader bytes
and a Superdeep reference function for `gpu.custom`. Test both output
parity and ownership failures. Never equate kernel proofs with driver
verification.

See `tests/step33.sd` for all kernels and `examples/flagship` for a PNG
renderer, SDQ1 inference, streaming MCP, PTY dashboard and parallel disk
usage. Run `deep verify FILE.sd` and `deep explain FILE.sd --json`.
For concurrent TLS, share a `tls.server` configuration through `serve_on`,
consume each accepted descriptor with `tls.async_server`, and call
`tls.close_server` after joining. Keep OpenSSL defaults for deployed
services. The benchmark-only classical profile belongs to the client.

## Migrate a hot loop

Export a `pub fn` with ABI scalar or span arguments in a separate file.
Build with `deep build accel.sd --lib --release`. Run `deep bind accel.sd`
with each desired flag. Use `--python` for the ctypes module, `--c` for
the header, `--ts` for Bun and `--node` for the Node-API source and
declarations. Compile the Node bridge with the platform instructions in
[Native libraries](https://superdeep-lang.org/docs/native/). Keep buffers pinned during calls.
After every C call inspect `sdeep_last_error()` before using a return value.
Catch exceptions in managed callers. Compare against the original algorithm
on valid and malformed input before switching traffic.

## Codecs and search

Use `flate.inflate` for one raw DEFLATE stream and `flate.gunzip` for gzip
members. Both return an owned byte vector or a message. A zlib container has
a separate wrapper. Handle an error as data. The decoder caps total output at
256 MiB. [The Python example](https://superdeep-lang.org/docs/flate/) retries with a larger
destination when needed.

```sd
import std.flate
fn main() {
    match flate.gunzip("short") {
        Err(message) => { assert(len(message) > 0) },
        Ok(output) => { fail("unexpected gzip success") }
    }
}
```

Use `sgrep -E '(WARN|ERROR)'` for line selection. The regex engine can scan
a union of required literals or start bytes before checking candidates.
Use `find` or `find_all` for ordered byte spans.

## Contracts and closures

- Use `old(len(v))` in `ensures` to relate a collection to its entry length. Rebuild a constrained struct as a whole after changing its values.
- Start with `verified`. Add `checked` where signed arithmetic must fit, `pure` for external effect restrictions, `no_panic` for stricter calls and assertions, and `total` for termination. See the [proof scope](https://superdeep-lang.org/docs/language/#optional-function-guarantees).
- Inspect `counterexample` in the JSON report before strengthening a precondition. A null example leaves the obligation unresolved. For editor integration, `verify FILE.sd --json --session` takes one newline per fresh project snapshot.
- Use `let twice = |x| x * 2` for a local expression and `values.filter(|x| x > 0).map(twice).sum()` for a fused integer reduction. Run `deep explain` before assuming SIMD.

## Collection proofs and direct decoding

Use `forall i in lo..hi => test` for a half-open range and `exists` for a
witness. Put these in `requires`, `ensures`, loop `invariant` or `assert`.
For ordered buffers use `sorted(xs)` or `sorted(xs, n)` for the first `n`
elements. Restate a growing prefix at the loop header. To prove
`preserved(old(xs), xs, n)`, establish both length bounds and keep writes
outside `0..n`. Check the exact element values in a failure's JSON model.
See [verified binary search and insertion sort](https://github.com/superdeep-lang/superdeep/blob/v0.1.0-alpha.1/tests/step15.sd).

```sd
verified fn set_last(inout xs: [int], n: int)
requires(0 <= n and n < len(xs))
ensures(preserved(old(xs), xs, n)) {
    xs[n] = 5
}

total fn relay(x: Option[int]) -> Option[int] {
    let v = x?
    return Option.Some(v)
}

verified fn main() {
    var xs = [1, 2, 3]
    set_last(inout xs, 2)
    println(xs[2], is_None(relay(Option.None)))
}
```

`no_panic` and `total` accept guarded `?` propagation. Avoid manual
`as_Some`, `as_Ok` and `as_Err` projections in these functions.
With a known capacity, call `flate.inflate_into(data, inout dst)` or
`flate.gunzip_into(data, inout dst)`. Use only the returned byte count
on success and discard the destination on error. A mutable `Vec[u8]`
can lend its current length as a fixed buffer for one call. For a retry
use `codec.decode`. A length hint skips data CRCs. For byte expansion
`copy_match(inout dst, first, end, d)` needs `0 < d <= first <= end <= len(dst)`.

## Editor and checksum support

Configure the editor to start `deep lsp` on stdio for `.sd` files. Send full
document changes. Follow the counterexample and suggestion in each proof
diagnostic, then confirm the repair with `deep verify FILE.sd --json`.
The server also supports hover, go to definition, symbols and formatting.
For floating-point neighbors write the adjacent `forall` predicate explicitly.
A point store at the first covered index can preserve a universal predicate
on the remaining suffix.

For gzip-compatible CRC32, pass zero for the initial seed, then pass the
previous checksum to continue. Prove the endpoints in order and within
the buffer. The owned `flate.inflate` and `flate.gunzip` calls grow the
output as needed and validate in one pass.

```sd
verified fn main() {
    let data = "123456789"
    let first = crc32_slice(0, data, 0, 3)
    println(crc32_slice(first, data, 3, len(data)))
}
```

## Structured concurrency

Use `async fn main` to run the event loop. `await` waits for a typed
child. `spawn` starts a void child. `async_join()` waits for all direct
children and their subtrees. `cancel_children()` signals and joins them.
Each async function also joins implicitly on return. Use owned arguments
and move unique collections. An async parameter cannot be `inout` or
a borrowed array. Give each socket one owner and one outstanding operation.

```sd
import std.time

async fn later(x: int) -> Result[int, str] {
    let ready = await time.async_sleep_ms(1)?
    return Result.Ok(x + int(ready))
}

async fn main() {
    match await later(41) {
        Ok(n) => { println(n) }
        Err(reason) => { println(reason) }
    }
}
```

Run `deep sdir FILE.sd` to see call modes. Verify the same source with
`deep verify FILE.sd --json`. The [async HTTP example](https://github.com/superdeep-lang/superdeep/blob/v0.1.0-alpha.1/examples/http_async.sd)
uses an absolute deadline across multiple reads and writes.

## Storage and tooling

Use the [embedded database](https://superdeep-lang.org/docs/sdeepdb/) with a single live
writer. Call `db.flush_log(inout store)` before acknowledging a batch.
A scan includes the lower bound and excludes the upper bound. Use
`db.prefix` for byte prefixes. A short final frame is recoverable.
Keep checksum failures explicit. Check the framing and search proofs
with `deep verify apps/sdeepdb/main.sd --json`.

```sd
verified fn main() {
    let frame = "x123456789"
    assert(crc32_slice(0, frame, 1, len(frame)) == 3421780262)
}
```

Run `deep run selfhost/main.sd --release -- examples/hello.sd` and
`deep fmt --stdout examples/hello.sd` to compare the two formatters.
Both stream canonical bytes to stdout. Use `deep fmt FILE.sd` to edit
one file in place. Run `cargo test --offline --test language step19_`.

## WebAssembly and process isolation

Start with `deep test FILE.sd --filter range --json`. Reuse the reported
seed and trial count to reproduce a failure. This example also runs as a
normal native program.

```sd
import std.prop

pub struct Bounded { maximum: int }
impl prop.Property[int] for Bounded {
    pub fn holds(self, input: int) -> bool { return input <= self.maximum }
}
fn test_range() { prop.check_int(Bounded(100), 42, 64, -100, 100) }
fn main() { test_range() }
```

Pass arguments individually to `process.run_timeout`. Handle an execution
error separately from an exit code or deadline.

```sd
import std.process

fn main() {
    var args = Vec[str]()
    push(inout args, "hello")
    let output = as_Ok(process.run_timeout("echo", args, 2000))
    assert(not output.timed_out and output.code == 0)
    assert(output.stdout == "hello\n")
}
```

For a freestanding module, export a concrete function with scalar, byte
string or numeric buffer arguments. Compile the
[swarm](https://superdeep-lang.org/docs/wasm-demo/) with `deep build sim.sd --target wasm32
--release` and generate its ES module with `deep bind sim.sd --wasm`.
See [WebAssembly](https://superdeep-lang.org/docs/webassembly/) for value conversions and limits.

## Derive and measure

For concrete types
select any subset of `Eq`, `Debug` and `Json`. Derive the same operations
on nested records. Decode from untrusted text by handling `Err` first.

```sd
@derive(Debug, Eq, Json)
struct Job { name: str, cost: int }

fn bench_round_trip() {
    let job = Job("scan", 7)
    let encoded = job.to_json()
    let decoded = Job.from_json(encoded)
    if is_Err(decoded) { fail(as_Err(decoded)) }
    assert(job == as_Ok(decoded))
    assert(f"{job.name} costs {job.cost}" == "scan costs 7")
}
fn main() { bench_round_trip() }
```

Use `deep bench FILE.sd --filter round_trip --rounds 31 --release --json`.
Inspect `median_ns`, `min_ns`, `p95_ns` and `ops_per_sec`. Verify formatting
and check ownership on failure paths. Encode variants with a single tagged
key and `null` for a unit case. Keep every required field, even an `Option`.

Declare every `pkg:` import in its owner's manifest. `deep fetch` visits
nested pins and `deep lock` verifies the cached Git bytes locally. Resolve
cycles and conflicting pins in the manifests, review all changed rows and
run `deep verify` offline. See the [language guide](https://superdeep-lang.org/docs/language/).

## Services and storage

Use raw digests for protocol fields and lowercase hex for printing. Compare
equal-length MACs with `crypto.ct_eq`. Check the Result before using entropy.

```sd
import std.crypto

fn main() {
    let mac = crypto.hmac_sha256("example key", "message")
    assert(len(mac) == 32)
    assert(crypto.ct_eq(mac, crypto.hmac_sha256("example key", "message")))
    assert(not crypto.ct_eq(mac, crypto.hmac_sha256("example key", "changed")))
}
```

Use `http.get`, `http.post_json` or `http.request` with a positive deadline.
Pass a dedicated CA file for a private authority. Keep hostname checks
enabled. Give each TLS connection a single owner and close it on every
exit. Run the [loopback tests](https://github.com/superdeep-lang/superdeep/blob/v0.1.0-alpha.1/tests/step23_crypto_tls_http.sd)
through `cargo test --offline --test language step23_crypto_tls_http`.

Embed [ssqlite](https://github.com/superdeep-lang/superdeep/blob/v0.1.0-alpha.1/apps/ssqlite/sql.sd) with `sql.open` and
`sql.execute(inout engine, script)`. Use one writer per file. Check errors
and explicitly commit or roll back a transaction. Recheck all obligations
with `deep verify apps/ssqlite/main.sd --json` after changes. See
[system interfaces](https://superdeep-lang.org/docs/system/#tls-http-and-sql).
