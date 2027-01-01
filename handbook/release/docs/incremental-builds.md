# Incremental development builds and editor feedback

Use `deep check` for the
shortest feedback loop, `deep verify` for strict proofs, and `--fast`
for a native edit and run cycle. `--release` still uses whole-program LLVM
optimization.

## Try a leaf edit

The following commands use a fresh scratch directory. Put the release
compiler on `PATH` first. Each command starts a separate compiler process.

```sh
mkdir -p build
work=$(mktemp -d "$PWD/build/edit.XXXXXX")
cd "$work"
export TMPDIR="$work"
printf '%s\n' 'pub fn value() -> int { return 3 }' > leaf.sd
printf '%s\n' 'import leaf' 'pub fn read() -> int { return leaf.value() }' > middle.sd
cat > main.sd <<'SD'
import middle
fn main() { println(middle.read()) }
fn test_positive() { assert(middle.read() > 0) }
SD
deep check main.sd
deep run main.sd --fast
printf '%s\n' 'pub fn value() -> int { return 40 + 2 }' > leaf.sd
SDEEP_INCREMENTAL_TRACE=1 deep run main.sd --fast
deep test main.sd --filter positive --fast
deep qa main.sd --fast --json
```

The executable prints `3`, then `42`. On the second run, `leaf.sd` should
be the only object miss. `middle.sd`, `main.sd`, `<entry>` and `<runtime>`
should all hit. The trace goes to stderr. Each mode can require different
runtime flags and dispatch code. Compare consecutive edits in the same
mode. Change `value()` to `value(x: int)` and `deep check main.sd` should
reject the call in `middle.sd`. Deleting an import also fails immediately.

## What the compiler remembers

* **Source and interface.** The loader reads every file or current editor
  overlay, resolves imports and checks the package graph. Source bytes
  select the parsed tree. A second SHA-256 digest ignores source positions
  and ordinary function bodies. It includes record and enum layout, traits,
  method defaults, generic bodies, signatures, effects, preconditions,
  postconditions and invariants. Private declarations are included
  conservatively since public templates can refer to them. Adding a private
  declaration may invalidate more than a body edit.
* **Dependencies.** Each module binds its own exact source, compiler
  identity, target and the reachable graph of paths, module IDs, aliases and
  interface digests. A change to a public contract invalidates indirect
  callers even if the intervening file did not change. A visited set bounds
  graph traversal. Moving a root or renumbering imports may cost extra misses.
* **Checked instructions and proofs.** Ordinary functions can reuse typed
  SDIR before optimization, obligations, facts and proven indices. Offsets
  are relative to the current source and operands to the current function.
  Proof owners are rebound and witnesses rebuilt for diagnostics. The
  current command always applies its own proof policy. A successful
  `check` cannot authorize a failed strict `verify`.
* **Short checks.** For eligible modules, `check` can load a smaller record
  of declarations, checked contract bodies and a previous successful
  check. The graph key must still match. Code generation, the editor and
  strict verification use the full representation. `verify --session`
  retains its existing function-level session protocol.
* **Shared work.** Declaration checks, name resolution for concrete
  instances and effect validation still run on the assembled program.
  Generic and inherited method bodies can be instantiated again. Generated
  type numbers and dispatch bindings participate in reuse decisions.
  Call-site and return-length facts for scoped arrays require a fresh
  whole-program intersection. Such proofs run again. A new specialization
  or a change to shared helpers can therefore affect more than one module.

## Native compilation

Multi-source cached `--fast` builds emit source-local functions and private
literals into separate LLVM units. A shared unit owns the entry point,
test dispatch, instantiated templates, coroutine code and helper definitions.
The runtime is compiled separately. A bounded pool uses the available CPU
parallelism for cold object compilation. `--workers` controls generated
runtime behavior and participates in the recipe. The host Clang command,
tool identity, target, compiler, environment, exact IR and source unit key
participate in object selection. The linker uses a private copy of each
object. Even an unchanged multi-module build currently relinks.

Modules that register shared declarations, callbacks or drop helpers may
need to emit their LLVM again. Their native objects can still be reused
when the recipe matches. Single-file builds retain the earlier fast path.
Use `--no-cache` with `build` or `run` for a fresh compilation.

The disposable store lives under `$TMPDIR/sdeep-artifacts-<uid>-v1`
using the system temporary directory by default. The compiler requires a
private owner-only directory. New entries have owner-only permissions, a
key-bound SHA-256 checksum and atomic publication. A missing, truncated,
misplaced or altered entry becomes a miss. Keep the directory local and
trusted. The checksums detect damage and do not authenticate another
process running as the same user. Entries can contain source, literals and
native code. There is no automatic size limit for the entire store. Use a
fresh temporary directory for isolated runs.

## Editor

Run `deep lsp` over stdio. Full-sync UTF-16 positions and open buffers
remain authoritative. Editing an imported buffer refreshes dependent
roots. The server indexes declarations from loaded files and reuses
compiler summaries across changes.

| Request | Behavior |
|---|---|
| `textDocument/completion` | Locals, parameters, imported public declarations, `std.` modules, fields, inherent and trait methods. A trailing dot can use a temporary parse for completion without publishing it |
| `workspace/symbol` | Case-insensitive search of loaded workspace files, with duplicate locations removed |
| `textDocument/codeAction` | Quick fixes for close name matches, explicit ownership transfer and simple parameter index bounds. Edits are offered to the client for review |
| Hover, definition and formatting | Existing navigation and formatting remain available |

Completion uses lexical scope, parameter annotations and simple constructor
or alias inference. Complex expressions may have no receiver suggestions.
Workspace search does not crawl unopened, unimported directories. A bounds
fix changes a function's input contract. Review its callers and verify
again before accepting that change.
