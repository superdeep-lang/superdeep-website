# Validate the first alpha

Run these checks from the source root. Use Python 3.11 or newer with
assertions enabled, Rust with rustfmt, Clang, OpenSSL 3, Node and Bun.
The integration tests use local subprocesses, loopback sockets, a terminal
and temporary directories. Some package tests create disposable Git
repositories. Use the [installation guide](https://superdeep-lang.org/docs/install/) for host setup.

## Source archive or checkout

```sh
cargo fmt --check
rustfmt --edition 2021 --check src/native/runtime.rs
cargo check --offline --locked
cargo build --offline --release --locked
python3 -B bench/release.py
python3 -B tests/release.py
sh tests/install39.sh
cargo test --offline --locked
cargo test --offline --release --locked
python3 -B bench/check_step37.py
python3 -B bench/check_step44.py
python3 -B bench/check_step52.py
python3 -B bench/check_step91.py
python3 -B bench/sanitize.py --python-asan
```

Use the default Cargo target directory. The release check pins the planned
tag `v0.1.0-alpha.1` separately from the package and lockfile, checks both
command names and verifies the inventory of 182 language source paths.
Review intentional additions or removals before updating the inventory.
The installation test accepts an optional previous compiler path to test
upgrades in an isolated prefix.

The first three proof programs check 59, five and one roots respectively.
They check that all reported obligations are discharged and no compiler
index guards remain for those programs. The first compares strict direct
and LLVM execution. The second also compares the Rust and self-hosted
formatters, checks Cargo dependencies and rejects unexpected `.github`
content. The last program checks six additional client, repair and
generated-tool fixtures. Counts across fixtures can overlap.

Use the [browser guide](https://superdeep-lang.org/docs/browser-testing/) for live browser checks,
the [repair guide](https://superdeep-lang.org/docs/repair/) for the extended campaign and the
[protocol guide](https://superdeep-lang.org/docs/agent-tools/#reproduction) for optional SDK tests.
Record platform and tool versions, incomplete runs and all failures.

## Committed candidate

For the first alpha only, use a clean full clone. Supply the reviewed candidate
commit ID independently and a new output directory. Keep OpenSSL and TLS
tracing overrides unset.

```sh
python3 -B scripts/check-candidate.py "$REVIEWED_SHA" build/candidate
```

The runner requires a linear history from the original Superdeep import,
rejects unexpected tags and workflows, and verifies the revision in both
binaries. If a tag is present it must be the annotated alpha tag on the
reviewed candidate. An unpacked
archive cannot attest to Git history. On Apple Silicon the platform owner
runs `bash scripts/check-apple-silicon.sh "$REVIEWED_SHA"`, which includes the
portable checks. On Linux x86-64 also exercise the
[provider controls](https://superdeep-lang.org/docs/aws-lc/) and direct linker checks with
`python3 -B bench/check_step58.py target/release/deep build/link-report.json`.

## Historical evidence

The 23 JSON files listed in [receipts.sha256](https://github.com/superdeep-lang/superdeep/blob/v0.1.0-alpha.1/bench/receipts.sha256) predate
this alpha. File names such as `current-results.json` describe their
original runs. The [backend table](https://github.com/superdeep-lang/superdeep/blob/v0.1.0-alpha.1/bench/step52-backends.csv) identifies the
historical application set used by the Linux link check. Preserve these
files byte for byte. They provide no speed or compatibility guarantee for
the alpha. Reproducing the original comparisons requires their original
toolchains and historical sources.

The [corpus generator](https://github.com/superdeep-lang/superdeep/blob/v0.1.0-alpha.1/bench/corpus.py) uses a Blood workload under its
[MIT notice](https://github.com/superdeep-lang/superdeep/blob/v0.1.0-alpha.1/bench/BLOOD-LICENSE.txt). Put new measurements in fresh directories
under `build/`. Check output equivalence, separate build time from run time
and keep instrumented results separate from timing comparisons.
