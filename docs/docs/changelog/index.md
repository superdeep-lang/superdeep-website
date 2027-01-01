# Changelog

## 0.1.0-alpha.1 · Apple Silicon alpha

This is Superdeep’s first public alpha. Earlier version numbers were internal
development milestones.

- Build native programs with `deep` or its alias `superdeep`. Use incremental
  development builds, LLVM release builds and [WebAssembly](https://superdeep-lang.org/docs/webassembly/).
- Check ownership, types and [contracts](https://superdeep-lang.org/docs/language/) before linking.
  Read machine-readable diagnostics and proof obligations with `--json`.
- Generate CLI commands, [MCP tools and A2A operations](https://superdeep-lang.org/docs/agent-tools/)
  from typed functions. Use a local companion for additional transports.
- Run [QA suites](https://superdeep-lang.org/docs/qa/), replay saved failures, evaluate repeated
  attempts and validate proposed changes against protected tests.
- Check the toolchain with `deep doctor`, start a browser game with
  `deep init flight --game` and take the agent guide from `deep guide skill`.
- Read TLS mode from the connection during Linux setup and add regression
  coverage for a shared server context.
- Explore the [coding agent](https://github.com/superdeep-lang/superdeep/blob/v0.1.0-alpha.1/examples/coding_agent/tools.sd),
  [single-file editor](https://github.com/superdeep-lang/superdeep/blob/v0.1.0-alpha.1/examples/local_editor/tools.sd) and
  [native applications](https://github.com/superdeep-lang/superdeep/tree/v0.1.0-alpha.1/examples/flagship/).

### Scope and limitations

The supported target is Apple Silicon macOS. Linux x86-64 remains
experimental from source. Linux validation is incomplete due to unresolved
sanitizer findings involving Node, Bun and OpenSSL. There are no Linux
performance results for this alpha. Treat TLS and cryptography as unaudited.
Do not use this alpha in production or with sensitive data.

The
[direct backend](https://superdeep-lang.org/docs/backends/) handles a subset of programs. Inspect the
selected backend and fallback field in the build report. Use LLVM for
optimized releases. The local protocol implementations cover the
[documented subsets](https://superdeep-lang.org/docs/agent-tools/#protocol-coverage). Use trusted
callers and an isolated environment for unfamiliar code.

Syntax, APIs and file formats may change during the alpha. Historical
benchmark records predate this release and describe earlier builds.
