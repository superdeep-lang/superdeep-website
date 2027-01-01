# Command reference

Use `deep --help` for the installed version. `superdeep` is an alias for `deep`. Brackets indicate optional parameters.

## deep lsp

Run the language server over standard input and output for an editor that supports the Language Server Protocol.

```text
deep lsp
```

## deep doctor

Check the host toolchain. Include `--game` when the project also needs WebAssembly.

```text
deep doctor [--game] [--json]
```

## deep init

Create a project in a new directory. Use `--agent` for a tool or `--game` for a browser game.

```text
deep init [DIR] [--agent|--game]
```

## deep game

Build the browser game in a generated game project.

```text
deep game
```

## deep tools

Regenerate the interfaces for the public operations in `tools.sd`. Use `--check` to detect stale generated code without changing it.

```text
deep tools [tools.sd] [--gateway] [--check]
```

## deep guide

Read the matching offline guide. Run `deep guide list` to see topics or `deep guide skill` for the agent instructions. Read [the built-in tool guide](https://superdeep-lang.org/docs/offline-tools/) or [the project skill](https://superdeep-lang.org/docs/starter-skill/).

```text
deep guide [list|skill|agent|tools|mcp|a2a|loop|gateway|repair]
```

## deep fetch

Fetch dependencies according to the project’s package configuration. Review the package source before fetching.

```text
deep fetch
```

## deep lock

Record package identities in the lockfile. Review the changes before sharing the project.

```text
deep lock
```

## deep fmt

Format source files. Use `--check` to check formatting or `--stdout` to inspect the proposed text.

```text
deep fmt FILE.sd [--check]
```

```text
deep fmt --stdout FILE.sd ...
```

## deep verify

Check proof obligations and contracts. Use `--json` to inspect known facts, failures and available counterexamples.

```text
deep verify [FILE.sd] [--json [--session] [--min-proofs N] | --certificate | --check-certificate PATH]
```

## deep check

Check a program without running it. Use this during edits to find errors in types and ownership.

```text
deep check [FILE.sd] [--json] [--lib]
```

## deep run

Compile and run a trusted program. Place arguments for the program after `--`.

```text
deep run [FILE.sd] [--release|--fast] [--no-cache] [-- ARGS...]
```

## deep build

Compile a program or library. Use `-o` to name the output file and `--release` for an optimised build.

```text
deep build [FILE.sd] [--json] [--target wasm32] [-o PATH] [--release|--fast] [--lib] [--no-cache]
```

## deep bind

Generate bindings so another language or a WebAssembly host can call a compiled library.

```text
deep bind FILE.sd --c|--python|--ts|--node|--wasm [-o PATH]
```

## deep bench

Run the named microbenchmarks. Control the sample count with `--rounds` and keep performance runs separate from tests.

```text
deep bench [FILE.sd] [--filter SUBSTRING [--allow-empty]] [--rounds N] [--json] [--release]
```

## deep qa

Run a QA suite, check a proposed repair, evaluate mutations or collect repeated trials. Optional lines belong to the preceding command.

```text
deep qa --mutate SUITE.sd MODULE.sd [--function NAME] [--timeout-ms N] [--json]
```

```text
deep qa --verify-repair SUITE.sd POLICY.json SHA256 [--timeout-ms N] [--json]
```

```text
deep qa --trials SUITE.sd N K [--timeout-ms N] [--json]
```

```text
deep qa [FILE.sd] [--filter TEXT | --exact ID] [--list] [--main] [--json]
           [--proof FILE.sd] [--require ID] [--require-event NAME]
           [--pin FILE.sd SHA256] [--timeout-ms N] [--fast|--release]
           [--save FILE] [--replay FILE | --failed FILE | --changed FILE]
           [--provider NAME] [--fixture FILE] [--require-row CASE/ROW]
           [--deterministic] [--reverse] [--isolated]
           [--adapter BIN SHA256 --adapter-case ID [--adapter-capability NAME]]
           [--webdriver BIN SHA256] [--adapter-input NAME FILE SHA256]
           [--golden NAME PNG SHA256] [--artifacts NEW_DIR]
```

## deep test

Run test functions. Use `--filter` to select names or `--json` to report results to a tool.

```text
deep test [FILE.sd] [--filter SUBSTRING [--allow-empty]] [--json] [--release|--fast]
```

## deep sdir

Inspect the compiler’s intermediate representation of a program.

```text
deep sdir FILE.sd
```

## deep asm

Generate assembly to inspect code generation for the host.

```text
deep asm FILE.sd [-o PATH] [--lib]
```

## deep ir

Emit LLVM intermediate representation for a program or library.

```text
deep ir FILE.sd [--target wasm32] [-o PATH] [--lib]
```

## deep describe

Read a machine-readable description of the source file or library.

```text
deep describe [FILE.sd] --json
```

## deep explain

Inspect the analysis of a program, including remaining runtime checks.

```text
deep explain FILE.sd [--json]
```

## Build options

```text
Development builds, runs and tests: --backend=native|llvm [--strict-native|--no-llvm-fallback]
Code generation options: --workers 1..32 (default 10), --no-pipeline
```
