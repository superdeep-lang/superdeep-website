# Reproducing a failure with Superdeep

A saved [deep qa](https://superdeep-lang.org/docs/qa/)
input lets you ask whether the same defect is still present after an edit.
Every verdict comes from a new execution. The [coordinator](https://github.com/superdeep-lang/superdeep/blob/v0.1.0-alpha.1/apps/qa/main.sd),
[properties](https://superdeep-lang.org/docs/std-prop/), [simulation](https://superdeep-lang.org/docs/std-sim/) and
[adapter protocol](https://superdeep-lang.org/docs/std-adapter/) are written in Superdeep.

## Try the repair loop

Use the release compiler on PATH from the repository root. The fixture
deliberately overcharges large orders and charges for an empty order.
Run the commands individually. Both initial runs and the first full
audit should exit 1.

```sh
work=$(mktemp -d)
cp tests/step25_freight.sd "$work/orders.sd"
deep qa "$work/orders.sd" --save "$work/failure.json"
deep qa "$work/orders.sd" --replay "$work/failure.json" --release
sed 's/return 9/return 5/' tests/step25_freight.sd > "$work/orders.sd"
deep qa "$work/orders.sd" --replay "$work/failure.json" --release --json
deep qa "$work/orders.sd" --changed "$work/failure.json" --release --json
sed 's/if n >= 50 { return 9 }/if n == 0 { return 0 }/' tests/step25_freight.sd > "$work/orders.sd"
deep qa "$work/orders.sd" --changed "$work/failure.json" --release --json
```

The [fixture](https://github.com/superdeep-lang/superdeep/blob/v0.1.0-alpha.1/tests/step25_freight.sd) reports `fee-cap` on trial 7,
seed 23, at 59 items. Zero violates a different rule. Shrinking keeps
`fee-cap` and reaches 50. A repair that only fixes 59 still fails replay.
The first edit fixes both saved values. Replay passes. The first full
audit then finds `empty-order` at zero on trial 16. The second edit also
fixes empty orders. The final audit passes both tests and 50 fresh draws.
This is why a replay success alone cannot approve a repair.

| Option | What runs |
|---|---|
| `--save FILE` | Write one new compact snapshot, even for a failing suite. An existing destination blocks success. Keep the JSON report separately. |
| `--replay FILE` | Run the saved failing properties, checking both original and reduced values at the recorded invocation. |
| `--failed FILE` | Rerun previously unsuccessful local cases with normal generation. |
| `--changed FILE` | Predict affected tests and execute the **full** suite. Review `predicted` and `misses` in the report. |

Choose one baseline option. It cannot be combined with a filter or listing.
Use the same required cases, events, rows, pins and extra proof roots.
All requirements still apply to a focused run. An empty selection is
incomplete. Keep the baseline and candidate reports to distinguish the
original observation from the new one.

### What travels with an input

The versioned [input](https://superdeep-lang.org/docs/std-replay/) records the generator, domain,
seed, trial budget, zero-based trial index, one-based invocation number,
rule and two values. Supported generators are bounded integers, printable
ASCII strings and integer vectors. Integers use canonical decimal text to
preserve 64-bit values. Vectors use arrays encoded as text. A boolean
`prop.Property` has one failure identity, `holds`. For several rules use
`prop.Rule` and `prop.check_rule` on integers. Return an empty string for
success and a stable printable name for each violation. Keep predicates
pure. Shrinking is a search and makes no global minimality guarantee.

The matching invocation uses zero fresh draws. Other property calls in
that test still run normally. Use separate tests for unrelated properties.
The coordinator checks the returned token and ordered simulation trace.
A changed test or predicate declaration, generator settings, incompatible
schema or unconsumed token blocks a green replay. A different failure
remains a failure. If the compiler rejects a contract, inspect the
`roots[].witnesses` source location and assignments when available.
There is no executable replay for a rejected build.

The snapshot records compiler, build, target, tree and lock identities,
fixture hashes, provider, contract inventory and per-case observations.
A repair may change implementation code or build mode. A checksum detects
accidental edits. Anyone who can edit the file can replace the checksum.
Keep reviewed baselines, policies and source pins outside the candidate's
control. Pin assertion helpers separately. The runner does not prove the
meaning of a helper or the quality of a test. Use synthetic data. Values,
file paths, events and trace text are readable, including replay arguments
visible to local processes. The snapshot limit is 8 MiB and each case
shares a 64 KiB ledger for events, examples, trace and input.

## Control a retry

```sh
deep qa tests/step25.sd --deterministic --isolated --require-row test_retry/lost --require-row test_retry/retry --json
deep qa tests/step25.sd --deterministic --isolated --reverse
```

The [retry example](https://github.com/superdeep-lang/superdeep/blob/v0.1.0-alpha.1/tests/step25.sd) injects a `sim.Clock` and uses a
case-local `sim.World`. It advances 25 virtual milliseconds, draws a seeded
ID, stores it, consumes two scripted responses and captures output.
Unscripted or out-of-order requests fail. Call `finish()` to reject
unused responses. Trace payloads are printable ASCII. These operations
model dependencies in memory. Live calls are never redirected.

* `--deterministic` inspects reachable compiler calls. Host clock, file,
  process, environment and network operations, parallel work and async
  scheduling can block a case before launch. This conservative check also
  rejects some harmless host calls. It supplies no scheduler replay.
* `--isolated` gives each case a fresh working directory, an empty initial
  environment and EOF on stdin. `--reverse` reverses dispatch order.
  Absolute files, network and host resources are still accessible.
* `qa.example("lost")` records an executed row. Duplicate IDs in a case
  block completion. A required row counts only in a passing case. The
  report separates passing example counts, property draws, test durations,
  proof failures and adapter outcomes. No line coverage score is inferred.
* `--provider NAME` exposes the supplied name through `qa.provider()`.
  The test implements the provider. The name by itself cannot establish
  that a live endpoint ran. Repeat `--fixture FILE` to fingerprint UTF-8
  inputs up to 4 MiB each. The files are neither copied into isolated
  directories nor frozen while user code runs.

## Audit change selection

The compiler [walks calls](https://github.com/superdeep-lang/superdeep/blob/v0.1.0-alpha.1/src/qa/impact.rs) from each case and
fingerprints reachable source files. A file change can affect every test
in it. Changes to build, provider, fixture or lock inputs widen the
prediction. Cases with uncontrolled effects or prior unsuccessful results
are always included. A removed case, changed test or predicate, changed
contract or different required inventory blocks approval against that
baseline. A fully discharged weaker contract can still trigger this check.

A miss is a nonpassing case outside the prediction. Passing cases outside
the prediction are also executed. The full run decides the verdict. Use
the prediction for diagnosis while it is being evaluated. The native
artifact cache may reuse compiled programs, including the bundled runner.

## Try a pinned local adapter

Review [the arithmetic adapter](https://github.com/superdeep-lang/superdeep/blob/v0.1.0-alpha.1/tests/step25_adapter.sd) and build it.
The following self-contained example computes a development pin on Linux.
Use `shasum -a 256` on macOS. In a required job, supply the independently
approved digest from trusted configuration.

```sh
work=$(mktemp -d)
deep build tests/step25_adapter.sd -o "$work/driver"
pin=$(sha256sum "$work/driver" | cut -d' ' -f1)
deep qa tests/step25.sd --adapter "$work/driver" "$pin" --adapter-case sum --json
```

One optional local executable is supported per fresh run or change audit.
The driver hashes the bytes and stages that exact image in a private
temporary directory. There is no plugin discovery or download. Repeat
`--adapter-case ID` for up to 128 distinct printable IDs. Select a capability
with `--adapter-capability NAME` (default `test`). Live adapters are
incompatible with listing, deterministic mode and saved failure selection.

Protocol 1 invokes the program twice. Each process receives one JSON
argument. Use `adapter.request()` and `adapter.reply()`. The request
contains a random run ID, phase, host target, capability, per-process
timeout, temporary artifact directory and exact inventory. The `hello`
response echoes this context, identifies the engine and returns no results.
The `run` response must identify the same engine, set `complete` and
supply exactly one `passed` or `failed` item for every requested ID.
Both processes must exit zero. A valid failed item makes the run fail.
Stale, partial, duplicate, unknown, malformed or missing results block
approval. Inspect `adapter`, `blockers` and the separate `stats.adapter_*`
counts. Local successes cannot compensate for missing adapter results.

Use the compact field order emitted by the library with at most one
trailing newline. Each response is limited to 256 KiB and 1,024 JSON
tokens. The image limit is 64 MiB. The common process runner enforces a
16 MiB capture limit per stream and a deadline per invocation. Both
phases use a shared temporary workspace, empty environment and EOF on
stdin. Temporary artifacts are removed on return. Use trusted executables
only. This mechanism provides no filesystem sandbox, endpoint allowlist
or CPU and memory isolation. Use a separately restricted worker where
these are required.

## Regression checks

Run `cargo test --offline --test language step25_`. The [black-box
harness](https://github.com/superdeep-lang/superdeep/blob/v0.1.0-alpha.1/tests/step25.py) exercises 13 challenge and control pairs.
It compares actual native debug, fast and release results and release
Wasm under installed Node and Bun hosts with an independent arithmetic
oracle over inputs 0–99. A deliberate Wasm mutation must identify the
target, input 50, expected 9 and actual 8. This is a compiler regression
test. Direct saved-case dispatch currently targets native QA executables.
No browser, mobile driver or external QA service is required.
