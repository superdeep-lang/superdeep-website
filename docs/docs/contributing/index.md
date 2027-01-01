# Contributing to Superdeep

Start with [installation](https://superdeep-lang.org/docs/install/) and the [repository guide](https://superdeep-lang.org/docs/development/).
Use Rust 1.89 or newer, Cargo offline and host Clang on Linux x86-64 or
Apple Silicon macOS. Keep the compiler dependency-free.

1. Start from `main`. Describe the intended behavior with a small program,
   its expected output and a failure case.
2. Keep changes focused. Add executable coverage in [tests/language.rs](https://github.com/superdeep-lang/superdeep/blob/v0.1.0-alpha.1/tests/language.rs).
   Format Rust with `cargo fmt` and Superdeep with `deep fmt FILE.sd`.
3. Run the [source checks](https://superdeep-lang.org/docs/validation/#source-archive-or-checkout),
   including both test profiles. For agent tools include the relevant
   [protocol](https://superdeep-lang.org/docs/agent-tools/) and [repair](https://superdeep-lang.org/docs/verified-edits/) checks.
4. Describe the platforms, tool versions, commands, outcomes and outstanding
   checks in your pull request. Include inputs and equivalent output for
   performance claims. Preserve original failures and historical records.

When adding a language source, flag the inventory change for review.
Keep generated files, credentials, local logs and benchmark runs out of
the change. Never replace an approved test snapshot during a QA run.

Follow the [code of conduct](https://superdeep-lang.org/docs/conduct/). Report security issues
[privately](https://superdeep-lang.org/docs/security/). Contributions to Superdeep are licensed
under the [Apache License, Version 2.0](https://superdeep-lang.org/docs/LICENSE.txt).
