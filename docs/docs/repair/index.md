# Verify a repair against a saved failure

Superdeep includes bounded state-machine checks, mutation testing, a protected
repair command and repeated trials. They ship in `deep`. The check logic
runs in [Superdeep](https://github.com/superdeep-lang/superdeep/blob/v0.1.0-alpha.1/apps/qa/campaign.sd). The compiler supplies the
loaded source files and lexical token boundaries. No additional package
or runtime service is needed.

## Start with a runnable suite

From a clean checkout, build once and run the controls.

```sh
cargo build --release --locked --offline
export PATH="$PWD/target/release:$PATH"
deep qa tests/step28.sd --isolated --json
deep qa --mutate tests/step28.sd examples/verification/stock.sd --function charge
deep qa --trials tests/step28.sd 5 2 --json
```

For a complete demonstration, run the [acceptance harness](https://github.com/superdeep-lang/superdeep/blob/v0.1.0-alpha.1/tests/step28.py).
It edits disposable copies, rejects deliberately bad candidates and retains
the reports. Use a fresh output directory.

```sh
python3 -B tests/step28.py target/release/deep --output build/repair-demo
```

Read `original.json`, `failure.json`, `policy.json`, `good-repair.json` and
`survivor.json` in that directory. The demonstration's policy paths are
relative to its temporary project. The sequence below reproduces the
repair from scratch without Python.

## Capture evidence before making a repair

Use a disposable checkout for this exercise. Keep the tool and test policy
under reviewer control. In production, preserve the hashes in a separate
trusted system before handing the editable implementation to an agent.

```sh
set -eu
repo=$PWD
export PATH="$repo/target/release:$PATH"
demo=$(mktemp -d)
cd "$demo"
mkdir -p tests examples/verification examples/browser/goldens
cp "$repo/tests/step28.sd" tests/
cp "$repo/examples/browser/goldens/mobile.png" examples/browser/goldens/
stock=examples/verification/stock.sd
sed 's/observed > 0 and current > 0/observed > 0/' "$repo/$stock" > "$stock"
rc=0
deep qa tests/step28.sd --isolated --save failure.json --json > original.json || rc=$?
test "$rc" -eq 1
```

The [suite](https://github.com/superdeep-lang/superdeep/blob/v0.1.0-alpha.1/tests/step28.sd) models two buyers and the last available
item. It checks the real [commit operation](https://github.com/superdeep-lang/superdeep/blob/v0.1.0-alpha.1/examples/verification/stock.sd)
after each scheduled action. The saved failure is `invariant/sold-twice`.
The seed 42 path `[0,4,1,3,4,4,2]` reduces to `[0,1,3,2]`. The buyers both
read stock, then B commits before A. Three unrelated actions disappear.
The implementation must check current inventory at commit time.

Review the failing input, unaffected tests, contract declarations, proof
counts and mutation expectations. The demo uses two user obligations
and the five known `charge` mutants from the reviewed reference. The
following shell block continues in the same disposable directory.

```sh
review_digest() { shasum -a 256 "$1" | cut -d ' ' -f 1; }
cat >policy.json <<POLICY
{
  "schema": 1,
  "baseline": "failure.json",
  "baseline_sha256": "$(review_digest failure.json)",
  "editable": "examples/verification/stock.sd",
  "min_user_proofs": 2,
  "protected": [
    {"file":"tests/step28.sd","sha256":"$(review_digest tests/step28.sd)"},
    {"file":"examples/browser/goldens/mobile.png","sha256":"$(review_digest examples/browser/goldens/mobile.png)"}
  ],
  "mutation": true,
  "function": "charge",
  "min_mutants": 5,
  "max_survivors": 0
}
POLICY
approved=$(review_digest policy.json)
cp "$repo/$stock" "$stock"
deep qa --verify-repair tests/step28.sd policy.json "$approved" --json > repaired.json
deep qa tests/step28.sd --isolated --replay failure.json --release
cd "$repo"
```

A trusted run must use the previously approved policy digest. Recomputing
it from an agent's candidate defeats that protection. The reviewed policy
pins a failing baseline, one editable module, the suite, all other imported
user sources and any listed additional files. Use project-relative paths
from the common working directory. A protected PNG is checked for equality
with the approved bytes. Run the [live browser gate](https://superdeep-lang.org/docs/browser-testing/) separately
to verify rendered behavior.

### What must pass

1. The policy, original snapshot, protected sources and listed assets must
   match their digests. The host loads the candidate and copies the source
   tree to a temporary directory. The report identifies that candidate by
   a digest of file names and source hashes.
2. The original baseline must contain a failed replayable case. In each of
   debug, `--fast` and `--release` the coordinator replays the saved original
   and reduced examples, checks token consumption and compares contract
   fingerprints. An incompatible schedule fails closed.
3. The full suite runs afresh in each mode. Required test identities and
   counts must agree with the baseline. A missing case, weakened test,
   skip, crash, timeout, proof failure or incomplete result blocks approval.
   Every reported source, package and embedded obligation must discharge.
   The reviewed user proof floor must be met.
4. When enabled, the mutation campaign must meet the minimum inventory
   and stay within the prior survivor count. A new survivor above zero
   blocks the example policy. Set `mutation` to `false`, `function` to
   `""` and both counts to 0 when the policy has no mutation requirement.
5. Protected files are checked again before acceptance. Keep the original
   and candidate reports even on failure.

This first protected workflow accepts an explicit local suite and one
editable implementation file. Use a complete `--isolated --save` run with
default provider and selection. The command does not reproduce external
adapter side effects or accept a filtered run as full evidence. Workspaces
and child processes isolate state. Use a trusted runner and OS-level
isolation for untrusted code. The runner cannot establish who approved a
hash, prevent changes to its own binary or prove arbitrary program behavior.

## Design a state machine

Implement [`model.Machine`](https://superdeep-lang.org/docs/std-model/) on a type holding the real
state and reference state. `reset` restores both. `enabled` defines a
precondition for each integer action. `step` executes one action and returns
a stable name for a failed postcondition. `invariant` checks the initial
state and every successful transition. Return the empty string for success.
Use a nonempty printable ASCII rule name without spaces for failure.

`model.check(inout machine, size, seed, trials, depth)` ranks the enabled
actions with a deterministic seeded generator. Action IDs range from 0
through `size - 1`. Size and maximum depth range from 1 through 256.
No enabled action ends that trial. Express deadlock as an invariant when
it is a defect. Keep reset and transitions deterministic.

On failure the runner rechecks the original sequence and attempts chunk
deletions down to individual actions. It retains the same named rule and
rejects disabled or premature paths. The result is minimal under a single
deletion. A shorter unrelated failure can exist. This is bounded
exploration of explicit schedules. Real thread scheduling, data races and
exhaustive state-space proofs still need separate checks.

## See exactly what the tests detect

```sh
deep qa --mutate examples/verification/weak.sd examples/verification/stock.sd --function charge --json
```

This command intentionally exits 1. The empty-order assertion catches
one of five changes. The strong suite catches all five. Omit `--function`
to target supported functions throughout the named loaded module.
[`std.mutation`](https://superdeep-lang.org/docs/std-mutation/) uses compiler token offsets, skips
ordinary string contents, comments, test bodies and `main` and applies
one source change at a time. Supported changes include boundary and
equality swaps, arithmetic signs, logical operators, boolean literals and
simple dropped compound updates. Complex expressions can yield invalid
mutants. No test coverage percentage is involved.

The original must pass. Each change runs the full suite with isolated
child processes. `--timeout-ms` sets the per-case deadline, default 30000.
A separate invocation limit allows another 60 seconds for compilation and
coordination. One campaign accepts 1 through 512 sites. A failed test
provides a kill witness. Passing mutants survive. Invalid, timed-out and
incomplete mutants block a complete verdict. Review equivalent mutants
manually. A survivor can indicate equivalent code or a missing assertion.
Reports include the file, line, byte column, operator, old and new text and
witness for each mutant.

## Report repeated trials honestly

`deep qa --trials SUITE.sd N K --json` creates a fresh isolated QA run
per trial and retains each outcome. It accepts `1 ≤ K ≤ N ≤ 1000`.
An incomplete run withholds the estimates. A failed trial keeps the command
red even if some trials succeed.

For `c` successes among `n` trials, [`std.reliability`](https://superdeep-lang.org/docs/std-reliability/)
estimates the two probabilities by sampling k distinct trials uniformly.

| Measure | Estimate | Question |
|---|---|---|
| `pass@k` | `1 − C(n−c,k)/C(n,k)` | Did at least one succeed? |
| `pass^k` | `C(c,k)/C(n,k)` | Did all succeed? |

With 3 successes in 5 and k = 2, the estimates are 0.9 and 0.3. These
are separate statistics. Repeating a fixed seed measures repeatability.
Independent agent success claims require independently obtained trials
under matching conditions. The CLI cannot infer that independence.
Use `reliability.estimate` directly with the counts from those trials.

Exit 0 denotes a complete pass. Exit 1 denotes a failing trial or a
standalone mutation campaign with survivors. Exit 2 indicates a blocked
campaign, including a rejected repair. Read `reason` and the individual
gate outcomes.
