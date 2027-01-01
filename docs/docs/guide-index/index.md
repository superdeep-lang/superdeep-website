# Superdeep documentation

New to Superdeep? [Follow the quick start](https://superdeep-lang.org/docs/overview/#quick-start) to build
a command-line tool and verify its contract. You can complete the tutorial
offline with the source tree and the [required tools](https://superdeep-lang.org/docs/install/).

## Your first tool

| Step | Action | What to look for |
| --- | --- | --- |
| 1 | [Install the compiler](https://superdeep-lang.org/docs/overview/#1-install-the-compiler) | Run the greeting and check your installation. |
| 2 | [Generate a tool](https://superdeep-lang.org/docs/overview/#2-generate-a-tool) | Call a typed function and inspect its JSON result. |
| 3 | [Verify the contract and run the tests](https://superdeep-lang.org/docs/overview/#3-verify-the-contract-and-run-the-tests) | See how a proof and a test check different properties. |

## Build software for agents

- [Generate a CLI, MCP tools and A2A operations](https://superdeep-lang.org/docs/agent-tools/) from a module.
- [Run a local gateway](https://superdeep-lang.org/docs/gateway/) for background tasks, approval and callbacks.
- [Verify a proposed edit](https://superdeep-lang.org/docs/verified-edits/) before a tool applies it.
- [Read compiler output as JSON](https://superdeep-lang.org/docs/cli-json/) and [configure a coding agent](https://superdeep-lang.org/docs/skill/).
- Explore [MCP protocol profiles](https://superdeep-lang.org/docs/mcp/) and [finite event streams](https://superdeep-lang.org/docs/mcp-events/).

## Learn the language

Start with the [language reference](https://superdeep-lang.org/docs/language/) for syntax, ownership,
types and contracts. The [examples](https://github.com/superdeep-lang/superdeep/tree/v0.1.0-alpha.1/examples/) show how the pieces fit together.

- [Collections, trees and callbacks](https://superdeep-lang.org/docs/collections-and-callbacks/)
- [Offline packages and proof certificates](https://superdeep-lang.org/docs/packages/)
- [JSON](https://superdeep-lang.org/docs/json/) and [regular expressions](https://superdeep-lang.org/docs/regex/)
- [Projects, files and sockets](https://superdeep-lang.org/docs/system/)
- [Threads, streams and terminal I/O](https://superdeep-lang.org/docs/threads-and-streams/)

## Test and evaluate

| Goal | Guides |
| --- | --- |
| Reproduce a defect | [Run a QA suite](https://superdeep-lang.org/docs/qa/) · [Replay a saved failure](https://superdeep-lang.org/docs/replay/) |
| Exercise a real application | [Service verification](https://superdeep-lang.org/docs/service-verification/) · [Browser testing](https://superdeep-lang.org/docs/browser-testing/) · [Recovery and filesystem checks](https://superdeep-lang.org/docs/application-testing/) |
| Evaluate an agent | [Protected repairs, mutations and repeated trials](https://superdeep-lang.org/docs/repair/) · [Verification policies](https://superdeep-lang.org/docs/verification-policies/) |
| Explore possible failures | [Model checking and reproducible failures](https://superdeep-lang.org/docs/model-checking/) |

## Compile and deploy

- [How the compiler works](https://superdeep-lang.org/docs/compiler/) · [Incremental builds and editor feedback](https://superdeep-lang.org/docs/incremental-builds/) · [Backend selection](https://superdeep-lang.org/docs/backends/)
- [Native libraries and bindings](https://superdeep-lang.org/docs/native/) · [SIMD and C imports](https://superdeep-lang.org/docs/simd-and-c/) · [GPU compute](https://superdeep-lang.org/docs/gpu/) · [WebAssembly](https://superdeep-lang.org/docs/webassembly/)
- [Project checks and services](https://superdeep-lang.org/docs/project-checks/) · [Service tracing and HTTP/2](https://superdeep-lang.org/docs/services/) · [PostgreSQL parameters](https://superdeep-lang.org/docs/postgres/) · [Optional AWS-LC transport](https://superdeep-lang.org/docs/aws-lc/)

## Contribute

Read the [threat model](https://superdeep-lang.org/docs/threat-model/), [security policy](https://superdeep-lang.org/docs/security/)
and [contribution guide](https://superdeep-lang.org/docs/contributing/). The [validation guide](https://superdeep-lang.org/docs/validation/)
covers the source archive, recovery checks and platform-specific tests.
