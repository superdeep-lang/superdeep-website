<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../assets/superdeep-on-dark.svg">
  <img src="../assets/superdeep-on-light.svg" alt="Superdeep" width="248">
</picture>

# Superdeep documentation

New to Superdeep? [Follow the quick start](../README.md#quick-start) to build
a command-line tool and verify its contract. You can complete the tutorial
offline with the source tree and the [required tools](../INSTALL.md).

## Your first tool

| Step | Action | What to look for |
| --- | --- | --- |
| 1 | [Install the compiler](../README.md#1-install-the-compiler) | Run the greeting and check your installation. |
| 2 | [Generate a tool](../README.md#2-generate-a-tool) | Call a typed function and inspect its JSON result. |
| 3 | [Verify the contract and run the tests](../README.md#3-verify-the-contract-and-run-the-tests) | See how a proof and a test check different properties. |

## Build software for agents

- [Generate a CLI, MCP tools and A2A operations](agent-tools.md) from a module.
- [Run a local gateway](gateway.md) for background tasks, approval and callbacks.
- [Verify a proposed edit](verified-edits.md) before a tool applies it.
- [Read compiler output as JSON](cli-json.md) and [configure a coding agent](../skills/superdeep/SKILL.md).
- Explore [MCP protocol profiles](mcp.md) and [finite event streams](mcp-events.md).

## Learn the language

Start with the [language reference](language.md) for syntax, ownership,
types and contracts. The [examples](../examples/) show how the pieces fit together.

- [Collections, trees and callbacks](collections-and-callbacks.md)
- [Offline packages and proof certificates](packages.md)
- [JSON](json.md) and [regular expressions](regex.md)
- [Projects, files and sockets](system.md)
- [Threads, streams and terminal I/O](threads-and-streams.md)

## Test and evaluate

| Goal | Guides |
| --- | --- |
| Reproduce a defect | [Run a QA suite](qa.md) · [Replay a saved failure](replay.md) |
| Exercise a real application | [Service verification](service-verification.md) · [Browser testing](browser-testing.md) · [Recovery and filesystem checks](application-testing.md) |
| Evaluate an agent | [Protected repairs, mutations and repeated trials](repair.md) · [Verification policies](verification-policies.md) |
| Explore possible failures | [Model checking and reproducible failures](model-checking.md) |

## Compile and deploy

- [How the compiler works](compiler.md) · [Incremental builds and editor feedback](incremental-builds.md) · [Backend selection](backends.md)
- [Native libraries and bindings](native.md) · [SIMD and C imports](simd-and-c.md) · [GPU compute](gpu.md) · [WebAssembly](webassembly.md)
- [Project checks and services](project-checks.md) · [Service tracing and HTTP/2](services.md) · [PostgreSQL parameters](postgres.md) · [Optional AWS-LC transport](aws-lc.md)

## Contribute

Read the [threat model](threat-model.md), [security policy](../SECURITY.md)
and [contribution guide](../CONTRIBUTING.md). The [validation guide](../bench/README.md)
covers the source archive, recovery checks and platform-specific tests.
