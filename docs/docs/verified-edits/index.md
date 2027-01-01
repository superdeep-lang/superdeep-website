# Verify a proposal before applying it

A model can propose a tool invocation. An application
decides whether to run it. [The agent loop](https://superdeep-lang.org/docs/std-agent/) supports one
required operation per session, application-owned validation and bounded
revisions. The original `agent.run` interface remains available.

## Use the single-file editor

From the repository root on the Mac, build the editor in a new directory.
This example needs Rust, Clang, Python 3.11+ and a running local Ollama with
a tool-capable model already installed.

```sh
cargo build --release --locked --offline
export PATH="$PWD/target/release:$PATH"
mkdir -p build
work="$(mktemp -d "$PWD/build/repair.XXXXXXXX")"
cp examples/local_editor/tools.sd examples/local_editor/verify.py "$work/"
cd "$work"
deep tools
deep verify main.sd --json
deep build main.sd --release -o editor
deep guide repair
printf 'def clamp(x):\n    return x\n' > solution.py
printf '[((-3,),1), ((6,),6), ((20,),8)]\n' > examples.txt
python3 -B verify.py --port 8123 &
verifier=$!
trap 'kill "$verifier" 2>/dev/null || true' EXIT
```

Wait for the port number. Use the same terminal to run the following.
The default checker parses the candidate without executing it.

```sh
./editor agent --allow read,write --ollama qwen3.5:9b --verify write 8123 \
  "Read solution.py. Implement clamp(x) to keep x between 1 and 8 inclusive. Use no imports. Write the full file, then reply Done."
cat solution.py
kill "$verifier"
wait "$verifier" || true
trap - EXIT
```

For behavioral feedback on this trusted exercise, start with
`python3 -B verify.py --port 8123 --examples examples.txt` instead. Each
entry contains a tuple of positional arguments and an expected result.
The optional example checker executes generated Python in a separate
process with a restricted syntax and builtin set, empty environment,
a CPU limit and a deadline. It also checks that inputs remain unchanged.
These controls do not provide a general-purpose sandbox. Use a dedicated
single-writer directory and trusted local fixtures. Do not expose this
example as a service to untrusted callers.

The [example checker](https://github.com/superdeep-lang/superdeep/blob/v0.1.0-alpha.1/examples/local_editor/verify.py) is specific to
plain Python functions. It checks the entry name and arity, syntax,
restricted dependencies, undefined global names, some unbound comprehension
variables and direct mutations of inputs or their aliases. The last two
are conservative heuristics with false positives and negatives. A static
pass cannot establish functional correctness. Even a passing public test
suite can miss errors. Keep an independent acceptance suite.

## Integrate another verifier

Use `agent.repair` with your own `agent.Verifier`. See the
[native example](https://github.com/superdeep-lang/superdeep/blob/v0.1.0-alpha.1/tests/step93.sd). A verifier receives the exact JSON
action and remaining milliseconds. Return `Result.Ok(toolkit.Verdict(false,
diagnostic))` for a repairable rejection and `Result.Err(reason)` for an
inconclusive check. Local implementations must respect the shared deadline.
Keep the agent policy and the verifier independent of the candidate.

For the generated CLI, append `--verify TOOL PORT` before the goal with
either `--model` or `--ollama`. The local verifier receives
`POST /verify` on the supplied 127.0.0.1 port. It must return HTTP 200
and a JSON object with these fields.

| Field | Meaning |
|---|---|
| `sha256` | Lowercase hex digest of the exact request body bytes, including the action ID |
| `ok` | A JSON boolean |
| `feedback` | A nonempty diagnostic or evidence summary up to 4,096 bytes |

The digest correlates the answer to the request. The caller must select
a trusted verifier. The loop rejects invalid replies, stale digests,
duplicate action IDs and late results. A failed proposal does not invoke
the named tool. The model receives the diagnostic and can submit a new
proposal. A final answer before approval asks the model to try again.
The CLI allows four proposals within its turn, byte and wall-time limits.

Allow only read-only operations alongside the verified tool. Approval
applies to that single invocation. After acceptance, further tool calls
fail. A crash or error after invocation can leave an effect even when the
model never finished. Inspect the underlying state before retrying.
The checker covers the proposed arguments. Other tools and direct CLI,
MCP and A2A calls have their own policies.

## Check the implementation

Run `cargo test --locked --offline --test language step93_` for the
native loop and both generated clients. Use `--release` for the optimized
profile. The tests use loopback fixtures without calling a model.
After the locked release build, run `python3 -B bench/check_step91.py`
for the six proof checks, including the new verifier.
