# Threat model

## Evidence and execution

Keep compiler, project, fixture, package and provider identities separate.
Trust the policy author to select meaningful cases, minimum proof counts
and independent evidence. Keep the policy digest and reviewed executables
outside the candidate's write authority. A digest is a content check.
It cannot attest who made a measurement or whether the program exercised
a production system. Use an isolated runner with explicit filesystem,
network, CPU and memory limits for candidate code.

The direct-call report in explain is an inventory. Indirect dispatch,
foreign calls and provider subprocesses require separate review. Limit
MCP providers to authorized tools and resources. Authenticate every HTTP
request before dispatch. Keep local PostgreSQL peer sockets in a private
directory and execute only reviewed SQL. Keep the TLS provider, CA roots,
browser, driver and HTTP/2 executable under trusted administration. Protect
logs and screenshots as potentially sensitive application data.

## Input handling

The goals are predictable rejection of malformed
input, reproducible source selection and detection of changes to verified
inputs. Protect the editor process, the caller's buffers, dependency identity
and the accuracy of diagnostics. Report problems through [SECURITY.md](https://superdeep-lang.org/docs/security/).

## Trust boundaries

- Treat source, messages, JSON, patterns, foreign arguments and dependency
  contents as fallible. A successful check does not grant permission to execute.
- Trust the compiler build, OS, editor client, configured Git and Clang,
  native runtime, lock reviewer and the workspace owner. Isolate projects
  from unrelated secrets. Relative project imports and local dependency
  roots may point outside the project. Editors can read local files through
  imports and report their contents in diagnostics.
- Use a private, stable working directory. Rejecting symlinks during a
  package walk does not prevent another process from racing path checks.
  Protect Git metadata, cached artifacts and lockfiles from other writers.
- Use external CPU, memory, process and disk limits for hostile inputs.
  The limits below apply at individual interfaces. They do not cap total
  analysis time, compiler memory, native allocations or Git transfer size.

## Inputs and failure behavior

| Input | Control | Remaining risk |
| --- | --- | --- |
| Compiler and formatter | Regular UTF-8 files up to 4 MiB, 262,144 tokens per file, 64 active loads, 256 modules and 32 MiB of source offsets per load graph including embedded modules | Generated IR, generic expansion, proof search or diagnostics can greatly exceed input size. |
| Editor | stdio only, one decimal Content-Length, 8 KiB of headers, 16 MiB body, JSON depth 96 and 131,072 values, unique object keys | Invalid framing ends the session. A malformed JSON body with a known boundary gives a parse error. Restart a stalled server with resource limits. |
| Open documents | Full-document updates, at most 64 buffers and 16 MiB combined text. An overflow evicts the changed buffer and sends a message. | Reopen it after reducing usage. Many roots can each keep analysis state for the same imports. |
| Application JSON | `parse_limited` checks bytes and token count including object keys. Nesting is capped at 128. | The caller chooses the budgets. Also bound input acquisition and any further processing. |
| Regex | `compile_limited` caps pattern bytes. `is_match_limited` caps the state and position product before searching. | The cell cap is a work estimate. It does not count every instruction or cover other search APIs. |
| FFI | 128 native argument slots, checked lengths, nulls, alignment and writable overlap. Python checks direct contiguous layouts and native sizes. | Only the caller can establish pointer provenance, extent, lifetime, synchronization and writability. Bad native pointers can still crash the host. |

## Dependencies and verification

Review [package pins and lock changes](https://superdeep-lang.org/docs/packages/) like application code.
Only the explicit package fetch command can contact a remote for dependencies.
A fetch uses the configured Git installation, including its credentials and
network configuration. Local Git sources also need review. Fetch reads blobs
from a pinned commit without a worktree checkout. It rejects symlinks and
submodules. Git may transfer large objects before source limits apply.
External commands and programs launched by a user can independently use
the network.

A trusted `sdeep.lock` commits to the dependency declarations and all
selected source bytes. A fresh lock establishes a new trust decision.
Changing both sources and the expected lock can produce a consistent but
untrusted project. SHA-256 checks detect drift relative to trusted bytes.
The verification record is unsigned. It cannot authenticate an author,
establish the integrity of the compiler binary or prove correctness of
code generation, runtime code or foreign callers. Replay runs the verifier
again. Its scope is the user and package obligations the compiler emits.
Runtime checks remain necessary.

## Regression evidence

Run `cargo test --offline --test language step17_` from the repository
with Python 3, Git and Clang available. The [seeded suite](https://github.com/superdeep-lang/superdeep/blob/v0.1.0-alpha.1/tests/hardening.py)
runs 3,200 JSON cases, 3,200 regex cases, 3,200 native buffer calls,
1,500 verification session edits and 1,200 editor cases. These are 12,300
test iterations with fixed seeds, including repeats and malformed inputs.
The [package suite](https://github.com/superdeep-lang/superdeep/blob/v0.1.0-alpha.1/tests/packages.py) creates temporary local repositories,
disconnects the original, checks replay from another directory, tests
tampering and compares digests with Python's hashlib. Run
`python3 -B bench/sanitize.py --python-asan` separately for native sanitizer
coverage. The randomized suite and sanitizer fixtures have different scopes.
