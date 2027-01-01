# Release overview

> **Experimental alpha · 0.1.0-alpha.1 · Apple Silicon macOS**
>
> Linux x86-64 is available for source experiments only. Validation is
> incomplete and there is no supported Linux kit for this alpha.
>
> Do not use in production or with sensitive data. Treat Superdeep’s TLS
> integration and cryptographic code as unaudited. [Security guidance](https://superdeep-lang.org/docs/security/)

## Generating CLI, MCP and A2A interfaces

Write a typed function in Superdeep. The compiler turns it into a **CLI command**,
an **MCP tool** and an **A2A operation**. Each calls the same implementation.

This function from the [starter project](https://github.com/superdeep-lang/superdeep/blob/v0.1.0-alpha.1/src/tools/starter.in) keeps a request within a quota.

```sd
pub verified fn quota(requested: int) -> int
    ensures(result >= 0 and result <= 100) {
    if requested < 0 { return 0 }
    if requested > 100 { return 100 }
    return requested
}
```

The `ensures` clause gives the compiler a precise claim to check. For every
integer input, the result must be between 0 and 100. An agent can read the
proof report as JSON and see which obligations remain open.

[Try three proposed fixes](https://superdeep-lang.org/#repair-lab) · [Call the tool in your browser](https://superdeep-lang.org/tools/#quota)

## Quick start

**[Build with your agent](https://superdeep-lang.org/build/)** · Play Orbit
Shift, change a rule or turn a function into a tool. Take the prompt to
your coding agent. For an offline start, use a [local kit](https://superdeep-lang.org/docs/install/#local-kits)
or follow the source setup below.

### 1. Install the compiler

[Follow the installation guide](https://superdeep-lang.org/start/) or build
from source on Apple Silicon macOS. You’ll need Rust 1.89
or newer, Cargo, Clang and the [platform prerequisites](https://superdeep-lang.org/docs/install/).

From a fresh terminal, clone the source. If you already have a checkout,
start in its root and skip the first two commands.

```sh
git clone --branch v0.1.0-alpha.1 https://github.com/superdeep-lang/superdeep.git
cd superdeep
scripts/install.sh --prefix "$PWD/build/tools"
export PATH="$PWD/build/tools/bin:$PATH"
deep run examples/hello.sd -- Superdeep
```

You should see `Hello, Superdeep!`

### 2. Generate a tool

Create a fresh directory for the starter. Inspect `build/quota/tools.sd` to
see the function above and the tests that ship with it.

```sh
deep init build/quota --agent
deep tools build/quota/tools.sd --check
deep build build/quota/main.sd --release -o build/quota/tool
./build/quota/tool quota --requested 125 --json
```

The tool returns `{"value":100}`. Try a negative request, then inspect
the input and output types with `./build/quota/tool schema quota`.

### 3. Verify the contract and run the tests

```sh
deep verify build/quota/main.sd --json --min-proofs 1
deep test build/quota/main.sd --release
```

The proof checks the declared bounds. The tests also check that a request
for 30 returns 30. A function that always returned zero would meet the
bounds and fail that test.

## Verification, testing and evals built in

What happens when an order succeeds but the response gets lost? The client
retries. The [order suite](https://github.com/superdeep-lang/superdeep/blob/v0.1.0-alpha.1/tests/step24.sd) checks that the retry reserves
the item only once.

```sh
deep qa tests/step24.sd --exact test_retry --require-event lost-response --json
```

| Try it | What you can check |
| --- | --- |
| [Replay a failure](https://superdeep-lang.org/docs/replay/) | Shrink a failing order to 50 items, repair it and catch a second bug in the full suite. |
| [Evaluate a repair](https://superdeep-lang.org/docs/repair/) | Protect the original tests, introduce mutations and measure how often an agent succeeds across trials. |
| [Review an agent edit](https://superdeep-lang.org/docs/verified-edits/) | Run a local verifier before applying a proposed change. |

## Check the benchmarks

[Explore 41 workloads](https://superdeep-lang.org/benchmarks/) comparing
Superdeep and Blood 0.0.29 on one Apple M4 Max. Inspect both runs, download
the paired samples or [recalculate the results](https://superdeep-lang.org/reproduce/)
locally. The measured Superdeep [revision](https://github.com/superdeep-lang/superdeep/commit/5c3885c252290e1486ee57bdf52df207e15fab76)
predates the new project starters. There are no Linux timings.

Superdeep led on **19** workloads. **Blood led on 5** including inference,
nested directory traversal, fresh and persistent HTTPS with eight clients,
and the Bun particle workload. **15** were inconclusive and **2** were noisy.
Results depend on the workload, hardware and exact build.

## Explore Superdeep

[Language reference](https://superdeep-lang.org/docs/language/) · [Coding agent example](https://github.com/superdeep-lang/superdeep/blob/v0.1.0-alpha.1/examples/coding_agent/tools.sd) · [Local gateway](https://superdeep-lang.org/docs/gateway/) · [Native builds](https://superdeep-lang.org/docs/backends/) · [WebAssembly](https://superdeep-lang.org/docs/webassembly/) · [GPU compute](https://superdeep-lang.org/docs/gpu/)

This alpha is experimental. Read the [release notes](https://superdeep-lang.org/docs/changelog/) and
[trust boundaries](https://superdeep-lang.org/docs/threat-model/) before giving a tool access to files or services.

---


[Credits and notices](https://superdeep-lang.org/docs/notices/) · [Contributing](https://superdeep-lang.org/docs/contributing/) · [Security](https://superdeep-lang.org/docs/security/)
