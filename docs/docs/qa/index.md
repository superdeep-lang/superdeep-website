# Native verification with `deep qa`

Use `deep qa` to check a local suite and collect evidence for each test.
The [coordinator](https://github.com/superdeep-lang/superdeep/blob/v0.1.0-alpha.1/apps/qa/main.sd) and [assertions](https://superdeep-lang.org/docs/std-qa/) are
Superdeep code bundled in the compiler. The existing native toolchain is
sufficient. No account, service or additional test runner is needed.

For saved failures, change audits, virtual time, required rows and
pinned native adapters, see [the replay guide](https://superdeep-lang.org/docs/replay/).

From the repository root, try the [order example](https://github.com/superdeep-lang/superdeep/blob/v0.1.0-alpha.1/tests/step24.sd).

```sh
deep qa tests/step24.sd --list
deep qa tests/step24.sd --exact test_retry --require-event lost-response
deep qa tests/step24.sd --release --require test_quantity --require test_timer --require-event resumed --proof std/bytes.sd --json
```

The last command runs three cases, including 100 generated quantities.
A retry that preserves the order ID but increments the count again fails
with `reservations expected 1, actual 2`. The report gives both the test
declaration and the assertion location. To see an incomplete run, select
`--exact test_typo`. The runner names the empty selection and exits 2.

## Write a case

Use a zero-argument, nongeneric `test_*` function returning void. Async
tests work too. Give it an optional title in a `// qa:` comment on the
preceding line. Use ordinary functions to create fresh fixtures, and
structs and vectors for typed examples. The following file works without
a program entry point.

```sd
import std.qa

// qa: Rejecting an order leaves stock unchanged
fn test_rejected_order() {
    let before = 4
    var stock = before
    let requested = 5
    if requested <= stock { stock -= requested }
    else { qa.event("out-of-stock") }
    qa.unchanged("stock", before, stock)
}
```

Use `qa.equal(label, actual, expected)` for integers, `qa.text` for
strings, `qa.unchanged(label, before, after)` for integer side effects and
`assert` for predicates. `qa.skip(reason)` ends the case and blocks success.
An event has a printable ASCII name of 1 to 128 non-space bytes. Emit it
where the behavior actually occurs. A required event counts only in a case
that passes. To require it in a particular case, use `--exact` for that run.

## Choose the evidence

| Option | Effect |
|---|---|
| No file | Read the current directory's `superdeep.toml` and locked dependencies. |
| `--list` | Inspect discovery and proofs without running the tests. A clean listing exits 0 with `status=listed` and `ok=false`. |
| `--filter TEXT` or `--exact ID` | Select by substring or exact ID. Titles can repeat. Entry IDs are function names. Local imports use `path.sd::test_name`, relative to the entry directory where possible. Dependency tests are excluded. |
| `--main` | Also run the entry file's `main` as a case. An integer result must be zero. The program receives no arguments. |
| `--require ID` | Require this ID in the selected inventory. A missing, filtered or skipped required test blocks success. |
| `--require-event NAME` | Require this event in at least one passing case. Printing its name has no effect. |
| `--pin FILE SHA256` | Compare a loaded suite source against an independently supplied digest. A missing or changed file prevents all case execution. |
| `--proof FILE` | Analyze a separate root with the same proof requirements as `deep verify`. A filter never restricts proofs. |
| `--timeout-ms N` | Allow 1 to 86,400,000 ms per child, default 30,000. This excludes compilation. |
| `--fast` or `--release` | Choose the test build mode. The default is debug. |
| `--json` | Emit a single schema 1 QA report on stdout. |

Repeat `--proof`, `--require`, `--require-event` and `--pin` as needed.
The suite always uses the compiler's normal check policy, including
`verified` functions and mandatory static guards. Explicit proof roots
also require all emitted user and package obligations. Each root counts
user, locked package and embedded obligations separately. A discharged
obligation is proved. An unresolved runtime guard stays visible even when
it is outside the required set. Counts are per root and can overlap.

## Read the verdict

| Exit | Meaning |
|---|---|
| 0 | Complete success for the requested selection, or a successful inventory operation with `--list`. |
| 1 | A required proof or case failed, crashed or timed out. Other blockers remain visible. |
| 2 | Invalid or incomplete work, including an empty selection, missing root, stale pin, missing event or skip. |

For automation require a successful process, `kind=qa`, `schema=1`,
`status=passed` and `ok=true`. Check the requested scope in `settings`,
`roots` and `pins`. The JSON `tests` array contains the inventory, including
excluded cases. Inspect each `case.id`, `duration_ns` and `result` with its
status, location, message, events and trial count. Check `blockers` even
when a failure determined the exit status. CLI setup errors can return a
short incomplete report containing a message.

`stats.attempted` counts dispatch attempts. `executed` excludes skipped and
incomplete cases. The p50, p95 and maximum are nearest-rank times across
attempts, including process startup. The coordinator's elapsed time excludes
compilation and manifest decoding. Property trials count draws reported by
completed children, excluding shrink probes. Missing completion can lose
partial counts. These statistics diagnose a run. They do not establish
line or branch coverage and there is no percentage threshold.

## Trust boundary

Keep the invocation, expected digests and approved tests outside the
agent's writable change. For example, a trusted job can hash the reviewed
test file from an immutable Git revision and pass that value to `--pin`.
Computing a fresh expected digest from the candidate would approve its
own edits. Pin helper files too. A pin covers the exact bytes the compiler
loaded for that path. It does not authenticate the caller, validate fixture
data or establish the quality of the assertions. A new case can still
claim a behavior it never exercised. Use independently reviewed checks.

The compiler builds one test executable. Each attempt gets a fresh child
process, a deadline and a 16 MiB limit per output stream. The dispatcher
appends a bounded completion record with a 64 KiB event ledger. More than
256 distinct events per case or a broken record blocks success. Failure
diagnostics are bounded to 4 KiB of input and escaped for display. A timeout
terminates the child's process group and the runner continues with siblings.

By default this isolates process state only. Tests still share the host filesystem,
working directory, environment and network. Use an isolated worker for
untrusted programs and separate test data per case. The native artifact
cache may reuse compiled code. Test results are always fresh. Unmatched `test` and `bench` filters also exit 2 unless the caller
explicitly selects `--allow-empty`.

The [compiler regressions](https://github.com/superdeep-lang/superdeep/blob/v0.1.0-alpha.1/tests/step24.py) exercise ten challenge and
control pairs, including deliberate assertion weakening and missing work.
Run `cargo test --offline --test language step24_` to repeat them.
