# Contributing to Superdeep

Start with [installation](INSTALL.md) and the [repository guide](AGENTS.md).
Use Rust 1.89 or newer, Cargo offline and host Clang on Linux x86-64 or
Apple Silicon macOS. Keep the compiler dependency-free.

1. Start from `main`. Describe the intended behavior with a small program,
   its expected output and a failure case.
2. Keep changes focused. Add executable coverage in [tests/language.rs](tests/language.rs).
   Format Rust with `cargo fmt` and Superdeep with `deep fmt FILE.sd`.
3. Run the [source checks](bench/README.md#source-archive-or-checkout),
   including both test profiles. For agent tools include the relevant
   [protocol](docs/agent-tools.md) and [repair](docs/verified-edits.md) checks.
4. Describe the platforms, tool versions, commands, outcomes and outstanding
   checks in your pull request. Include inputs and equivalent output for
   performance claims. Preserve original failures and historical records.

When adding a language source, flag the inventory change for review.
Keep generated files, credentials, local logs and benchmark runs out of
the change. Never replace an approved test snapshot during a QA run.

Follow the [code of conduct](CODE_OF_CONDUCT.md). Report security issues
[privately](SECURITY.md). Contributions to Superdeep are licensed
under the [Apache License, Version 2.0](LICENSE).
