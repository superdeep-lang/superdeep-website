# Working on Superdeep

Use Rust 1.89 or newer, Cargo offline and a host Clang on macOS arm64
or Linux x86-64. Keep the compiler free of third-party crates. Preserve
both platforms. See [installation](https://superdeep-lang.org/docs/install/) for host prerequisites.

## Find the code

- The compiler lives in [src](https://github.com/superdeep-lang/superdeep/tree/v0.1.0-alpha.1/src/), the standard modules in [std](https://superdeep-lang.org/docs/standard-library/)
  and executable regressions in [tests/language.rs](https://github.com/superdeep-lang/superdeep/blob/v0.1.0-alpha.1/tests/language.rs).
- Use the [agent reference](https://superdeep-lang.org/docs/skill/) for ownership,
  contracts, library calls and common repairs. Read the
  [language reference](https://superdeep-lang.org/docs/language/) before changing semantics.
- Keep the driver shared by `deep` and `superdeep`. Keep version metadata,
  reports, cache identity and generated projects consistent.
- Keep example programs runnable. The language suite verifies and runs
  every fenced block in this file and the agent reference.

## Check one change

Build with `cargo build --release --locked --offline`. Put
`target/release` first on PATH. Save this as `build/sample.sd` after
creating the directory.

```sd
verified fn main() {
    let data = "hello"
    for i in 0..len(data) { assert(data[i] >= 0) }
}
```

1. Run `deep fmt build/sample.sd` and `deep check build/sample.sd --json`.
   Resolve the first diagnostic at its file, line and column.
2. Run `deep verify build/sample.sd --json`. Compare each unresolved
   obligation with its known facts. Reproduce any counterexample and
   check mutation and caller preconditions. Keep safety checks enabled.
3. Use `deep run build/sample.sd --fast` during edits. Inspect
   `deep explain build/sample.sd --json` for remaining runtime guards.
   For direct emission use `--backend=native --strict-native` and compare
   output with `--backend=llvm`. Fast mode can fall back to LLVM.
4. Add focused tests, including a failure case. For agent tools use
   `deep guide tools`, `deep tools --check` and the [tool guide](https://superdeep-lang.org/docs/agent-tools/).
   Keep original failures, replay evidence and full suite results.
   Keep reviewer-owned policies, digests and goldens independent.

## Before submitting

Follow [CONTRIBUTING.md](https://superdeep-lang.org/docs/contributing/) and the [validation guide](https://superdeep-lang.org/docs/validation/).
Run both test profiles and all relevant platform checks. Report skipped,
failed and incomplete checks alongside successful ones. Keep performance
runs in new directories under `build/`. Verify equivalent output and
separate compilation from execution. Leave all historical records intact.

Keep compute handles private and non-transferable, CPU calculations in
`std/gpu.sd` and driver code in `src/gpu`. After shader changes regenerate
with `python3 -B src/gpu/embed.py` using glslang and SPIR-V Tools.
Identify software GPU implementations explicitly. Preserve the arm64
Objective-C prototypes and compiler warnings. Review the
[security guidance](https://superdeep-lang.org/docs/security/) before running unfamiliar programs.
