# How Superdeep compiles a program

The compiler is written in Rust with no third-party crates. The `deep` and `superdeep` binaries share one [driver](https://github.com/superdeep-lang/superdeep/blob/v0.1.0-alpha.1/src/lib.rs). The [core library](https://superdeep-lang.org/docs/std-core/) is written in Superdeep. The [runtime](https://github.com/superdeep-lang/superdeep/blob/v0.1.0-alpha.1/src/runtime.ll) is LLVM IR calling POSIX and libc. The small C fragment in [build.rs](https://github.com/superdeep-lang/superdeep/blob/v0.1.0-alpha.1/build.rs) queries target and header constants while building the compiler. The build also compiles a small [event loop](https://github.com/superdeep-lang/superdeep/blob/v0.1.0-alpha.1/src/reactor.c) with the host headers. Only executables with an async entry link that object.

Both development and release builds use Superdeep IR (SDIR) for analysis. `deep check` runs type, ownership and proof checks through SDIR without invoking Clang. `deep explain` runs the optimizer and reports its choices without linking a program. The release flag changes native optimization and CPU targeting.

## Inspect an optimization

```sh
cargo build --release --offline
export PATH="$PWD/target/release:$PATH"
mkdir -p build
deep sdir examples/spectral.sd
deep explain examples/sort.sd
deep explain examples/words.sd
deep explain examples/classes.sd
deep explain examples/histogram.sd
deep ir examples/words.sd -o build/words.ll
deep asm examples/words.sd -o build/words.s
deep build examples/words.sd --release --no-pipeline -o build/words-base
deep build examples/words.sd --release --workers 4 -o build/words-four
```

The same compiler handles every example. The pipeline looks at operations, types and uses of data. There is no branch for an example filename, the name of a user's function or a corpus digest.

## Front end and SDIR

1. [Syntax](https://github.com/superdeep-lang/superdeep/blob/v0.1.0-alpha.1/src/syntax.rs) retains line boundaries, resolves operator precedence and records byte offsets. [Module resolution](https://github.com/superdeep-lang/superdeep/blob/v0.1.0-alpha.1/src/modules.rs) keys declarations by their defining unit, validates exported types and follows a work list of concrete specializations. [Checking](https://github.com/superdeep-lang/superdeep/blob/v0.1.0-alpha.1/src/check.rs) resolves local slots, checks types and enforces exclusive mutation. An assignment reserves its root variable across both index evaluation and right-side evaluation.
2. [SDIR](https://github.com/superdeep-lang/superdeep/blob/v0.1.0-alpha.1/src/sdir.rs) converts the checked AST into a pool of typed operations and structured regions. The number after `%` identifies a typed value. Region statements schedule the roots of its operand graphs. Short-circuit right sides stay on their conditional edge. Rewrites can leave unused operations in the pool. Only roots reachable from the resulting regions run.
3. [Bounds analysis](https://github.com/superdeep-lang/superdeep/blob/v0.1.0-alpha.1/src/bounds.rs) interprets the regions before loop transformations. [Pipeline planning](https://github.com/superdeep-lang/superdeep/blob/v0.1.0-alpha.1/src/pipeline.rs) replaces eligible regions with byte scans and histogram reductions.
4. [Scalar promotion](https://github.com/superdeep-lang/superdeep/blob/v0.1.0-alpha.1/src/ssa.rs) assigns SSA versions to ordinary scalar parameters, bindings, assignments and compound updates. Branches join the versions from their live predecessors. Simple loops use a header phi with incoming versions from the preheader and the loop latch. A zero-trip loop retains its initial values. Address-taken locals, reduction destinations, managed values and stores in loops with early exits can remain in slots.
5. [Code generation](https://github.com/superdeep-lang/superdeep/blob/v0.1.0-alpha.1/src/codegen.rs) lowers SDIR to LLVM IR. In the default and release profiles Clang builds and links in a single invocation on cache misses. The release profile uses `-O3` and the host CPU. Debug builds use `-O0`. The target is cached when Cargo builds the compiler. The verification session can reuse successful proofs in memory.

## Checks on contracts and effects

[Local expression closure lowering](https://github.com/superdeep-lang/superdeep/blob/v0.1.0-alpha.1/src/modules/functional.rs) captures scalar and string values in compiler-only bindings. Calls become value regions with a binding per argument. A chain of filters and maps becomes a single loop with nested conditions, one evaluation per map and a terminal accumulator. Returning the reduction exposes that loop to ordinary scan planning.

A byte reduction may add `a * x + b` for each selected byte `x`. The planner infers the two coefficients from values at zero and one, then checks the wrapping identity for all 256 inputs using its effect-free evaluator. An unsupported expression stays in the ordinary loop. The generated scan combines a masked byte sum and a match count. Each vector contributes at most `64 * 255`, which fits an unsigned 16-bit reduction. Each partial widens to 64 bits before accumulation. The tail uses the same mask table. Both contributions scale after the workers join, preserving wrapping arithmetic.

[Effect validation](https://github.com/superdeep-lang/superdeep/blob/v0.1.0-alpha.1/src/sdir/effects.rs) checks the concrete call graph. The interval pass checks arithmetic and strict progress on loop backedges. Contracts bind `old` terms before mutation. At call sites the entry terms survive invalidation of exclusive parameters. A constrained struct receives a private constructor whose preconditions are the struct invariants. Restrictions on field writes and column storage keep those facts true for immutable inputs.

[Concrete replay](https://github.com/superdeep-lang/superdeep/blob/v0.1.0-alpha.1/src/bounds/witness.rs) runs only for diagnostic output, before scheduling. It tries at most 512 assignments per obligation on the first 32 failed checks in functions of up to three supported parameters and 512 values. It stops at unsupported operations. No replay result can omit a check.

The [verification session](https://github.com/superdeep-lang/superdeep/blob/v0.1.0-alpha.1/src/bounds/session.rs) groups functions
by connected components of the call graph, including implicit parallel
callbacks and constructor guards. Discovery infers bounds from callers
and return summaries from callees. A change on either side invalidates
the entire component. Both passes may skip a component only after every
proof succeeded with identical typed instructions, offsets, absolute IDs,
function metadata and record definitions. This deliberately trades cache
hits for simple invalidation when edits move later definitions. Sessions
retain one analysis in memory. Native builds always verify independently.

The [language server](https://github.com/superdeep-lang/superdeep/blob/v0.1.0-alpha.1/src/lsp.rs) keeps one session per open document.
The project loader resolves unsaved overlays before disk sources. A full
edit rechecks that root and open importers, then republishes merged
diagnostics, including empty lists for resolved errors. Lexical positions
use UTF-8 byte offsets internally and UTF-16 in the protocol. The
[declaration index](https://github.com/superdeep-lang/superdeep/blob/v0.1.0-alpha.1/src/lsp/index.rs) links concrete SDIR calls to
their source declarations. It keeps source spelling for effects and
contracts and combines verification results across generic instances.
Formatting uses the CLI renderer. No native compiler runs during editing.

On little-endian Linux, a cached `--fast` executable can use a separate `.sd_values` section. The compiler generates explicit loads for emitted `int` literals. The complete normalized IR, including every emitted check and literal slot, enters the existing artifact key. GNU `objcopy --update-section` installs the current data on a private copy before atomic publication. The template has no build ID. A missing tool or failed update falls back to linking initialized data. Library builds, other platforms, release builds and `--no-cache` use the ordinary paths. Structural edits still require native compilation.

## Generic instances and layout

[Call resolution](https://github.com/superdeep-lang/superdeep/blob/v0.1.0-alpha.1/src/modules/infer.rs) combines expected results with argument types in source order. It matches records by defining module and declaration, then recovers their concrete type arguments. Instantiated bodies still go through the regular type, visibility and ownership checks.

[Match lowering](https://github.com/superdeep-lang/superdeep/blob/v0.1.0-alpha.1/src/modules/patterns.rs) checks the variant set, binds the scrutinee once in a new lexical scope, and lowers the arms to branches. Only the active branch transfers its payload. A compiler-only projection skips the redundant runtime tag check, while an explicit `as_Variant` remains checked. The final arm follows from exhaustiveness.

Name resolution discovers concrete signatures and record layouts on demand. A memo table keyed by module, declaration and normalized type arguments breaks ordinary recursion. A depth guard rejects expanding instantiations. The checker still visits a syntax copy for each concrete instantiation and releases it after checking. [SDIR templates](https://github.com/superdeep-lang/superdeep/blob/v0.1.0-alpha.1/src/sdir/template.rs) share one operation graph per generic declaration. The first instantiation records relative operand indices. For every instance, the checker binds instruction types, callees, argument ownership modes, variant indices and field positions. The specializer emits a typed instruction pool with absolute operands before bounds analysis. The `sdir` command prints the source offset of the template for each instance. There is no run-time type dictionary.

At LLVM emission it aliases equivalent generic definitions only if their signatures and instruction text match after removing the definition name. For example, signed and unsigned identity functions can share code, while signed and unsigned comparisons require different instructions. This conservative test can miss equivalent implementations.

[Value lowering](https://github.com/superdeep-lang/superdeep/blob/v0.1.0-alpha.1/src/codegen/values.rs) uses natural alignment on the 64-bit target. Unit-only enums use a tag directly. Payload enums use a tag of one, two or four bytes and one storage area sized and aligned for the largest alternatives. The tag can be followed by alignment padding. `Option[str]` and `Option[Vec[T]]` reuse the three-word payload with a null data pointer for `None`. Empty vectors have a distinct non-null sentinel. Only the active variant is dropped. The failure edge of `?` has a low LLVM branch weight and runs lexical cleanup before returning. A branch weight is a hint and the test still has a cost.

## Bounds and failure paths

Each integer or collection length has a symbolic version. Assignment changes the version and leaves facts about prior values attached to their original symbols. An exclusive call can invalidate scalar and string versions. Buffers cannot resize. The pass intersects relations at control-flow joins, keeps separate paths for short-circuit conditions and tests loop invariants against all backedges, including `continue`. A checked access supplies a fact only on its success path.

An index needs both a nonnegative lower bound and a strict upper bound. For a nonempty buffer, a mask of `len(a) - 1` is nonnegative and bitwise AND cannot exceed that mask. This safety proof works even when the length is not a power of two. Correct hash-table probing is a separate algorithmic requirement.

The first pass intersects index facts from known calls and return paths without assuming caller summaries. In the second pass only private functions can use automatically inferred caller preconditions. Explicit preconditions are checked or proved at the call boundary. Public functions may rely on checks in their own bodies. Return facts obtained without caller assumptions are available to both. Parallel callbacks have implicit runtime callers and cannot inherit facts from their direct calls. Vector lengths have versions too. A successful push increases the length, replacing an element preserves it and an arbitrary exclusive call can invalidate it. The loop analysis retains an entry length as a lower bound only when all backedges justify it. A column and its SoA owner share a length because only the whole group can grow. Unproven indices retain a runtime guard.

| Example | Indexed accesses proved | Dynamic checks left |
|---|---:|---:|
| Spectral norm | 9 | 0 |
| Particle columns | 3 | 2 |
| Sort | 8 | 0 |
| Frequency, including its test | 9 | 2 |

The sort example asserts that its subrange lies in the buffer. Frequency asserts its probing table is nonempty. In the frequency example, the remaining checks protect insertion into the order buffer and the indirect table lookup through that buffer. In the particle example the two accesses after the exclusive call remain checked. The totals cover explicit indexing in the example source, excluding slices, assertions and library code. A change in proof coverage is visible in [integration tests](https://github.com/superdeep-lang/superdeep/blob/v0.1.0-alpha.1/tests/language.rs).

## Histogram loops

Iterating a string or indexing it produces an integer between 0 and 255. Ordinary integer arrays have no such bound. For a proven byte-indexed integer buffer increment, the [histogram lowering](https://github.com/superdeep-lang/superdeep/blob/v0.1.0-alpha.1/src/codegen/histogram.rs) checks that the destination has at least 256 bins and that the input has at least 4 KiB. Otherwise it uses a checked scalar loop. Each worker uses four private 256-entry i64 banks on its stack. Inputs of at least 8 MiB can be partitioned among workers. After joining, the caller adds counts to existing bins with wrapping arithmetic at the requested width.

The previous LLVM release output on Apple Silicon already optimized away the histogram bounds check. Its speed change cannot be attributed to the source-level range proof alone.

## Byte reductions and streaming

The planner accepts up to eight integer increments conditioned on pure byte predicates, including at most one two-state transition counter. Both compound addition and an equivalent explicit assignment qualify. The result wraps at its declared width. Reversing the branch polarity or moving an independent state store before the increment is supported. A different source location, a computed destination with effects, or an unsupported transition keeps the ordinary loop.

The planner can inline a single-return predicate and fuse adjacent independent counts over the same input. It evaluates predicates over all 256 bytes. A range can use comparisons. When each low nibble identifies at most one matching byte, a single lookup and equality suffice. Complex predicates can use two tables indexed by the high and low nibbles.

For multiple classes the compiler tries packing disjoint groups of bits into one pair of tables. Each bit identifies a rectangle of high and low nibble values. The planner tries both orientations, selects classes within the eight-bit budget and checks every membership against the original truth tables. Other predicates keep their own lowering. The [class counter](https://github.com/superdeep-lang/superdeep/blob/v0.1.0-alpha.1/examples/classes.sd) counts structural bytes, quotes and escapes, whitespace, and digits. It does not parse JSON.

The [target model](https://github.com/superdeep-lang/superdeep/blob/v0.1.0-alpha.1/src/codegen/target.rs) selects 16-byte NEON or SSSE3 vectors, 32-byte AVX2 vectors or 64-byte AVX-512BW vectors. A portable target uses comparisons, even if the host supports table shuffles. x86 tables repeat in every 16-byte sublane. Unrolling accounts for estimated live accumulators, masks, constants and carry state. The budget is a heuristic. The assembly test checks for stack spills in two sample loops. Linux uses the native backend, including SSSE3, AVX2 and AVX-512BW on x86-64. macOS tests both Apple targets. These checks inspect assembly without executing foreign instructions.

[SIMD lowering](https://github.com/superdeep-lang/superdeep/blob/v0.1.0-alpha.1/src/codegen/vector.rs) accumulates at most 255 increments per byte lane. The planner caps each step at 256 bytes so a batch contains at most 65,280 matches. NEON uses widening horizontal addition. The other paths widen before combining the counters. A scalar tail handles the remaining length without overreading.

For a two-state counter, the previous class mask is shifted across vector boundaries. An independent partition looks back one byte to reconstruct its initial state. This is valid because a recognized transition always sets the state from that byte alone. The first partition uses the actual initial state, and the last partition supplies the final state. Only worker-local counts are added.

For inputs of at least 8 MiB, the default schedule uses ten partitions including the calling thread. A worker creation failure runs the affected partition synchronously. General strings use borrowed memory. A direct `read_file` consumed solely by a supported scan and optional length queries can use a private descriptor with 256 KiB positioned reads. The rewrite requires a direct scan or a restricted unary function with pure initializers, one scan and a pure return. A single-use file binding can also move to the first evaluated operand of its consumer when no intervening effect, alias or control-flow boundary is crossed. The descriptor cannot escape as a user-visible byte view. Disabling the pipeline also disables this rewrite.

Fixed-string search uses a separate byte primitive. `find_from` tests first and last bytes for 64 candidate positions per skip iteration, verifies surviving candidates with `memcmp` in ascending order, and handles fewer than 16 remaining candidates with scalar code. This path is distinct from the shared nibble tables for counting byte classes.

## Storage and scope

The checker reserves one owner for each vector allocation. Moves transfer descriptors and clear the old storage for cleanup. Vector growth uses one out-of-line `rt.vec.grow` with a checked capacity calculation and a byte stride. [The map library](https://superdeep-lang.org/docs/std-map/) stores insertion-ordered key and value vectors and a linear-probing index. Rehashing rebuilds the index without copying move-only payloads. The current map has no deletion and uses an unkeyed hash, so collision-heavy input can be expensive. Public code cannot access the storage fields.

The compiler represents `SoA[T]` as one vector per scalar field of `T`. A push evaluates its row once and appends each field. Whole-row reads reconstruct a value after a single bounds guard. Direct field reads access one column. Column replacement and independent growth are rejected. A capacity reservation uses the checked vector growth routine on each column. Both `reserve` and `par_for` preserve length facts.

A successful `resize` replaces the old length fact with the supplied length. This matters after a shrink inside a loop. Each column keeps a full vector descriptor so existing read-only vector parameters and parallel workers need no adapter. The checker prevents independent resizing. The compiler validates the size against the widest field and passes the same length to every column.

New vector allocations are 64-byte aligned. A fresh resize of at least 1 MiB requests page-aligned, zero-filled anonymous memory directly from `mmap`. Smaller allocations and failed mappings use `posix_memalign` and clear the newly exposed range. This avoids the extra allocation and immediate free when a glibc `calloc` block misses the alignment boundary.

The high bit of the vector capacity records whether the allocation is mapped. Checked byte lengths fit a signed 64-bit integer, leaving this bit available. Reserve, push and growth mask it for capacity arithmetic. Growth and final destruction both call `rt.vec.dispose`, which unmaps the original capacity times the element stride for mapped vectors and frees heap allocations. Growth moves only the initialized prefix before releasing the previous storage. Shrinking a scalar collection retains capacity. Extending it clears all re-exposed slots, including previously written values.

### JSON parsing

[The standard module](https://superdeep-lang.org/docs/std-json/) implements grammar, UTF-8 checks, the token tape and queries in ordinary Superdeep. The pipeline recognizes four reductions over the input, synthesizing shared nibble tables on supported targets. The parser uses those counts to preallocate space, reject forbidden controls and select a simpler quote search on plain ASCII. Decimal conversion happens on request through `try_float`. The [parser tests](https://github.com/superdeep-lang/superdeep/blob/v0.1.0-alpha.1/tests/json.sd) run with the pipeline enabled and disabled.

### Scoped parallel execution

[Parallel lowering](https://github.com/superdeep-lang/superdeep/blob/v0.1.0-alpha.1/src/codegen/parallel.rs) emits one typed wrapper per named worker. A synchronous runtime call divides the destination into disjoint contiguous ranges. Each callback sees its index, shared input and one exclusive element. The input and destination remain live until all threads join. The checker permits a column destination for this call only. A direct sibling column of the same local is a disjoint shared input. A worker name cannot silently bypass a local with the same name. The caller executes one range and handles thread creation failures locally. Nested `par_for` calls from workers run serially. The runtime creates threads for each parallel call, so small loops may run faster serially.

Output is thread-local and flushed when a worker finishes. Ordering of externally visible effects is unspecified. The two file applications use positioned reads and emit output on the caller after the join. Their [record splitter](https://github.com/superdeep-lang/superdeep/blob/v0.1.0-alpha.1/apps/stream.sd) extends ranges to a line boundary. A single very long line can limit parallelism and increase memory usage.

String descriptors contain a data pointer, length and owner. Static strings and argument views have a null owner. Dynamic views retain the owner, including when stored inside records and buffers. The compiler emits cleanup on block exit, break, continue and return. A writable allocation can grow geometrically when the left operand is unique. An alias or a read-only mapping forces a copy. Input buffers and dynamic concatenations have 64-byte-aligned base addresses. A subslice may begin at any byte.

Programs containing a multi-worker `par_for` use atomic string reference counts. Other programs retain ordinary counts. Built-in scan workers borrow their spans. An immutable slice binding can borrow its data directly from a nonexclusive string parameter for the duration of the call. Escaping uses still retain the backing store. A string comparison can also borrow a vector element when the right operand is a simple load or literal.

Fixed scalar buffers can fit in a 4 KiB per-function stack budget, including inside an arena. The compiler accounts for width and alignment. An explicit arena groups remaining local buffer allocations into zeroed chunks of at least 64 KiB. Managed elements still release their references at lexical scope exit. The enclosing arena frees its chunks in bulk. A long-lived arena in a loop retains the memory of all its iterations.

See the [language reference](https://superdeep-lang.org/docs/language/) for file stability requirements.

## Native libraries

[ABI validation and bindings](https://github.com/superdeep-lang/superdeep/blob/v0.1.0-alpha.1/src/abi.rs) share a single list of public functions from the root module. After ordinary verification and SDIR analysis, library mode emits C entry points in place of the executable startup function. They check incoming spans, construct borrowed internal values, invoke the internal function and flush buffered output on return. Public functions retain checks that would require assumptions about all callers. See the [native bindings guide](https://superdeep-lang.org/docs/native/).

## Native build cache

The [local cache](https://github.com/superdeep-lang/superdeep/blob/v0.1.0-alpha.1/src/cache.rs) runs after LLVM generation for `build` and `run`. Its directory under the host temporary directory is private to the effective user. A standard-library hash selects a candidate from the LLVM text, compile and link flags, compiler package version, host architecture, Clang path, size and modification time, and selected toolchain environment variables. A hit requires an exact byte comparison of the full recipe and a matching digest of the binary. These are local consistency checks. SHA-256 is used separately for the benchmark receipts and for [locked package sources and verification records](https://superdeep-lang.org/docs/packages/).

Entries are published by directory rename and outputs installed through temporary files. A changed import that changes emitted code invalidates the entry. Front-end analysis still runs every time. There is no eviction policy beyond temporary-directory cleanup. Use `--no-cache` when changing SDKs, linker components or CPU settings outside the recorded inputs. The cache stores LLVM text, native objects and executables, so bypass it for sensitive builds.


### Methods and value branches

The resolver keys methods by the receiver's original declaring unit and type. It inserts the receiver as argument zero before ownership and bounds checking. A scoped lambda becomes a private concrete worker with borrowed capture parameters. Its stack context lives until the join. The worker follows the same exclusivity rules as a named callback.

A value expression contains a structured region with checked tails. Nested matches use the ordinary exhaustiveness pass. Bounds analysis joins the continuing paths, and scalar promotion pins externally visible writes in a region. Each selected tail transfers its result before local destruction. The LLVM phi uses the actual block after cleanup as its incoming edge, including when a vector or enum destructor emits more blocks.

### Library traps

The [native guide](https://superdeep-lang.org/docs/native/#recovering-from-a-runtime-error) describes the contract. The host header probe supplies the jump buffer size and checks its alignment. Each export invokes `_setjmp` in its own frame with LLVM's `returns_twice` attribute. The thread-local active frame points at a per-call resource table. Table updates are synchronized for scoped workers. The caller reclaims outstanding allocations after every join. Tracking raw backing storage covers moves, shared reference counts and resources acquired before a local initialization completes. Standalone executables retain fatal diagnostics and the optimizer eliminates library-only registration.

## Decimal conversion

The [LLVM runtime](https://github.com/superdeep-lang/superdeep/blob/v0.1.0-alpha.1/src/runtime.ll) reads an optional sign, decimal digits, a possible decimal point and an optional signed exponent from a bounded slice. It accepts at most 15 significant digits on the fast path. The power is the explicit exponent minus the number of digits after the point. For example, `-12.50e1` uses mantissa 1250 and power −1.

For adjusted powers between −22 and 22, both operands are exactly representable in binary64. The mantissa is below 10^15, and the largest odd factor needed for a power of ten is 5^22, below 2^53. Under default round-to-nearest arithmetic, one multiplication or division rounds the exact value once. Negative powers use division directly. Applying the sign before scaling preserves negative zero. This path needs neither a temporary string nor a locale lookup.

The fallback parses the entire original string with `strtod_l`. This preserves leading whitespace, hexadecimal forms, long decimals and subnormals. A partial conversion or a nonfinite result yields `None`. JSON validates the grammar before conversion. The fallback and float formatter share one immutable C numeric locale per runtime. Concurrent initializers free their unused copies. Formatting temporarily switches only the calling thread with `uselocale`. It restores the previous locale immediately after `snprintf`, before any length check or managed allocation can raise a trap.

The [Python oracle](https://github.com/superdeep-lang/superdeep/blob/v0.1.0-alpha.1/tests/ffi/oracle9.py) compares all 64 bits, including the sign of zero, through the native ABI. The [C caller](https://github.com/superdeep-lang/superdeep/blob/v0.1.0-alpha.1/tests/ffi/caller.c) checks the thread locale after successful and failed exports.
## Contract verification

The checker type-checks pure clauses and inserts guards in typed SDIR. It
binds each return expression once. Before SSA promotion, the bounds pass
tracks versions of integer values and lengths. It uses ordered edges, disequality,
constant folding and widened interval endpoints. Arithmetic facts requiring
non-wrapping results are conditional on representability. Writes and exclusive
calls change versions. Loop-header facts must survive all backedges. On a
failed inductive proof, the header guard remains in ordinary code.

At a call, formal arguments denote the evaluated terms. A proved call may
target a private body directly. Other callers, including native entry points,
use a checked entry. The normal return edge substitutes the result and new
versions of mutable arguments into the postconditions. No assumption applies
to a trapping exit. This is partial correctness of selected checks at SDIR
level. The implementation trusts the checker, lowering, runtime and backend.

`verify --json` and `explain --json` report schema 1 `functions` and
`obligations`, with `discharged` on each obligation. Repeated postconditions
at the same source location can describe different return paths. Failure
facts use local names, integer values and version numbers for intermediate
terms. Collection terms denote lengths. The existing `explain` bounds counters
refer to emitted code and may differ after scheduling.

### Collection proofs in SDIR

The [collection pass](https://github.com/superdeep-lang/superdeep/blob/v0.1.0-alpha.1/src/bounds/collections.rs) keys element facts by
owner slot and index. Two equal lengths say nothing about equal contents.
Quantifier terms capture the current scalar versions. Universal proofs use
an arbitrary index in the half-open interval, a prior covering fact or a
small finite expansion. Existential proofs need a witness or a known
nonempty subrange with a witness. A sorted prefix orders every pair of
its members. A comparison at a binary search pivot therefore constrains
the whole corresponding side. Insertion sort can extend a sorted prefix
by proving its final adjacent pair and preserving order at each update.

A store can disturb only the two adjacent pairs touching its position.
Unknown writes discard affected facts. A write beginning at `k` leaves
entry prefixes ending at or before `k` intact. Length bounds must hold at
both endpoints of `preserved`. Frames intersect at joins and descend to a
fixed point over loop backedges. Loop content hypotheses require induction
from the entry and every backedge. The compiler rejects inconclusive
collection assertions, invariants and postconditions. It emits no snapshot
of array contents. A checked precondition can lower to a short-circuit
loop at an unproved boundary. Verified callers skip this loop.

Bounded replay for diagnostics tries concrete small arrays and evaluates
loops with finite fuel. Only an observed failure at the requested obligation
produces a JSON witness. Search results never participate in the proof.
The [executable regression](https://github.com/superdeep-lang/superdeep/blob/v0.1.0-alpha.1/tests/step15.sd) covers both search outcomes,
ordered insertion and quantified initialization.

For `?`, SDIR retains the typed `$try` operation. Lowering evaluates the
operand once and branches on the tag. Each payload read is dominated by
the corresponding branch. The effect checker allows that operation in
`no_panic` and `total`, while explicit projections remain restricted.

## Edit builds

`deep run`, `deep test` and `deep build` accept `--fast`. It uses Clang
at `-O0`, disables optional loop scheduling and retains resolution, ownership,
contract checking, bounds analysis and SSA promotion. `--release` selects
optimized whole-program compilation and cannot be combined with `--fast`.

The fast path first checks the complete image cache. On a miss it compiles
separate position-independent runtime and application objects. Each uses the
same private artifact cache with full recipe comparison. The runtime owns
thread-local recovery state. The application object includes the instantiated
standard and user modules, so changing one function rebuilds that object.
There is no per-source dependency graph. Use `--no-cache` on build or run
for a clean compilation of both objects.

## Verified DEFLATE and gzip

The [decoder](https://superdeep-lang.org/docs/std-flate/) is ordinary Superdeep. The reader keeps
pending bits in a 64-bit integer. A 32-bit little-endian refill starts
with fewer than 28 bits, leaving the sign bit clear. Near EOF it reads
individual bytes. Zeroes above the available bits can select a replicated
Huffman entry, but consuming a code or its extra bits requires the full
width. At a byte boundary the reader gives back prefetched whole bytes
before skipping stored data or reading a gzip trailer.

Each 8 KiB Huffman table has a root of at most nine bits and subtables
for longer codes. A 16-bit entry holds a symbol and its full bit length
or a link with a 12-bit offset and a suffix width. A complete subtree of
height `h` has at least `h + 1` leaves. With at most six extra bits and
288 symbols, the root and subtables need at most `512 + 288 × 64 / 7`
slots. The builder checks the limit before installing each link.

Fixed blocks reuse their tables until a dynamic block replaces them.
The literal path bypasses length and distance decoding. The direct API
writes into the caller's fixed buffer. The owned mode grows a vector
geometrically on demand and lends a fixed view to the same match copier.
The logical cursor limits history even when capacity is larger. Growth
stops at 256 MiB across all members. The retryable adapter uses the
destination capacity as an initial allocation hint capped at 8 MiB.
The unhinted entry points start with an empty vector. Only `length_hint` selects count
mode, which checks history lengths and skips payload CRCs.

[CRC32 lowering](https://github.com/superdeep-lang/superdeep/blob/v0.1.0-alpha.1/src/codegen/crc32.rs) takes a proved or checked
half-open range. The native compiler selects the implementation for its
host when emitting LLVM. Little-endian AArch64 with CRC support uses
`crc32x` on unaligned words and `crc32b` on remaining bytes. On x86-64
with PCLMULQDQ, four 16-byte lanes fold the IEEE polynomial and a byte
table finishes the reduction and tail. The SSE4.2 CRC instruction uses
the incompatible Castagnoli polynomial. Other hosts use slicing by eight.
Every load stays inside the range. The proof covers the range and result
bounds. [Differential tests](https://github.com/superdeep-lang/superdeep/blob/v0.1.0-alpha.1/tests/ffi/crc32.py) check the checksum
against zlib.

`copy_match` has a single `range` obligation. On the success path the
distance is positive and fits the prefix, and the destination extent is
ordered and in bounds. [LLVM lowering](https://github.com/superdeep-lang/superdeep/blob/v0.1.0-alpha.1/src/runtime.ll) fills distance
one with `memset`. Disjoint ranges use `memcpy` or exact head and tail
loads for short matches. Overlaps double short periods until independent
16-byte forward steps are safe. The tail stays within the requested extent.
The Superdeep helper proves the exact length increment and preservation of
the entry prefix. Correct expansion of the bytes relies on the runtime
implementation, exercised against the zlib oracle.

Run `cargo test --offline --test language flate_has_no_unproven_indices`
to check the SDIR annotations and `verified_decompression_oracle` to
compare accepted and rejected streams with zlib.

## Byte range search

`find_ranges` checks its starting offset and both inclusive byte intervals.
The runtime subtracts the low endpoints in 16 unsigned byte lanes, compares
the differences with each width, and selects the first matching lane on
little-endian hosts. A vector load runs only with at least 16 bytes left.
The final bytes use the same scalar predicate. This uses portable LLVM vector
operations on Linux x86-64 and Darwin arm64. No new platform calls are needed.

## Stackless async lowering

SDIR keeps each concrete callee and its checked argument modes. A
separate call mode records ordinary, awaited and spawned calls so
verification still sees the original call graph. No suspension grants
new range facts. The checker requires owned async parameters and rules
out mutable references into other frames.

[Coroutine emission](https://github.com/superdeep-lang/superdeep/blob/v0.1.0-alpha.1/src/codegen/coroutine.rs) produces LLVM
switch-resume coroutines. A start call allocates a task record and
frame together, registers the initialized handle and suspends before
the body. LLVM splits the body into resume states and spills live SSA
values and addressable slots across suspension. The parent lends its
result slot only to the one child it is awaiting. Spawned tasks have
no result pointer. The scheduler resumes a handle from its ready queue.
Nested awaits consume no parked native call stacks.

Normal and `?` exits use the lexical drop list, including retained
strings and moved collections. A completed body with outstanding
children stays in the task tree. The scheduler removes the frame after
its last child finishes and after the resume call returns. Cancellation
propagates iteratively down the tree. Pending operations resume through
their ordinary error paths so cleanup follows the same rules.

The [native reactor](https://github.com/superdeep-lang/superdeep/blob/v0.1.0-alpha.1/src/reactor.c) uses one monotonic deadline heap,
a FIFO queue and one kernel event set per running root. It polls between
batches of up to 128 resumptions, blocking until readiness or the next
deadline when idle. Linux uses epoll. Darwin uses the SDK's `struct kevent`
and `EV_SET` with static size and offset checks. No kernel event pointer
is held across a call into user code.

Clang builds the reactor object once with the compiler. Its SHA-256
participates in the generated IR cache key. Async binaries use the
whole-module path even with `--fast`. For external linking of an async
`deep ir` file, also compile and link `src/reactor.c` from the same
revision. The [sanitizer driver](https://github.com/superdeep-lang/superdeep/blob/v0.1.0-alpha.1/bench/sanitize.py) instruments both
inputs. A synchronous entry retains the standalone LLVM path.
