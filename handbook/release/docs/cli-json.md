# Machine-readable CLI output

Use `deep describe --json` for command discovery. The revision identifies the
checkout HEAD at build time (unknown for archives). The compiler ID fingerprints
compiler inputs including runtime objects. Record the executable SHA-256 separately.
Both commands report `deep 0.1.0-alpha.1`.

A filtered `test` or `bench` with no match exits 2. Only explicit
`--allow-empty` with a filter permits empty success. For `verify --json`,
`scope.project` and `scope.embedded` count obligations by owning function.
`required` counts the subset enforced across both. Use `--min-proofs N` to
require project obligations. A shortfall exits 2, a failed proof exits 1.
A count alone cannot establish that specific properties were proved.

`build --json` reports the effective backend, profile, fallback reason,
path, byte length and digest on success. Only consume the artifact after
success. Strict native errors and invalid builds return a JSON error on
stdout. Existing commands may report invocation errors on stderr.
A signal or caller deadline with no complete record is incomplete.
Use QA's per-case deadline for process isolation. A verification session
ends at EOF. Run `sh tests/install39.sh /path/to/previous/compiler` for isolated
clean-prefix and upgrade checks on a provisioned host.
