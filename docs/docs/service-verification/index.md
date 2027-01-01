# Service verification with Superdeep

A client may get the expected order ID, a 200 response and a valid JSON
body even when a retry reserved the same inventory twice. The
[order tests](https://github.com/superdeep-lang/superdeep/blob/v0.1.0-alpha.1/tests/step26.sd) check both the response and the stored
effect. The compiler bundles all the libraries used here. Keep the test
fixtures in your project and run them with the same compiler.

## Try a retry

From the repository root, put the release compiler on PATH. The first
command runs the whole suite in fresh working directories. The second
deliberately selects a faulty provider and should exit 1.

```sh
deep qa tests/step26.sd --isolated --require-event lost-reply --require-event retry-accepted --require-event reservation-reopened --require-event torn-recovery --require-row test_handler/conflict --json
deep qa tests/step26.sd --isolated --exact test_reply_loss --provider duplicate --json
```

In the second report look for `lost-reply` and `retry-accepted` in the
events, then `durable reservations expected 1, actual 2` at a line in the
test. The client and server communicate over IPv4 loopback in one native
test process. The server closes the first connection after committing,
and the client verifies that it received zero bytes. A fresh SQL engine
opens the file after the retry. The separate process test below also
checks persistence across termination.

The tests use ordinary functions and imports. No external service, Python
interpreter or database daemon is needed for these two commands. Real
sockets and files require host access. Use `--isolated` for a fresh
working directory. `--deterministic` rejects uncontrolled host effects.

## Own the examples on the consumer side

The [consumer cases](https://github.com/superdeep-lang/superdeep/blob/v0.1.0-alpha.1/examples/orders/cases.sd) describe the provider
state, HTTP method, literal path, body, expected status and response
schema. They share no response type with [the provider](https://github.com/superdeep-lang/superdeep/blob/v0.1.0-alpha.1/examples/orders/orders.sd).
Run a fixture against a `service.Handler` with `service.exercise` or
against a listening server with `service.live(origin, ca, timeout_ms, c)`.
Use `service.send` to inspect a transport error explicitly.

Here is a complete independent contract test. Save as `consumer.sd` and
run `deep qa consumer.sd --isolated`.

```sd
import std.contract
import std.http
import std.qa

fn test_stock() {
    let schema = "{\"type\":\"object\",\"required\":[\"units\"],\"properties\":{\"units\":{\"type\":\"integer\",\"minimum\":1}}}"
    let c = contract.Example("in-stock", "GET", "/stock/7", "", 200, schema)
    qa.example(c.state)
    let data = http.json_response(200, "{\"units\":3,\"warehouse\":\"north\"}")
    let response = as_Ok(move(data))
    contract.expect(c, response)
}
```

`contract.expect` checks status, one case-insensitive Content-Type header
with the exact value `application/json`, and the response schema. Use
`http.unique_header` for other required headers. `contract.problem`
returns an empty string on success or a diagnostic for a schema and JSON
body. `qa.example` records a state as a row. The test prepares the actual
state before each call. A label by itself performs no setup.

### Supported OpenAPI 3.1 subset

`contract.operation(text, state, method, path, body, status)` takes an
isolated Operation Object and returns `Result[Example,str]`. Pass the
method and literal path from the enclosing Paths Object. See
`test_openapi` in the [suite](https://github.com/superdeep-lang/superdeep/blob/v0.1.0-alpha.1/tests/step26.sd) for a runnable example.

* Supply a nonempty `operationId` and `responses` keyed by individual
  three-digit final codes from 200 through 599. Each entry has a string
  `description` and one `content.application/json.schema`. An optional
  `requestBody` must specify `required: true` and the same media shape.
  The supplied request must match it. With no request schema the body
  must be empty. Use a direct `Example` to test deliberately invalid input.
* Each inline Schema Object must declare `type`. Supported types are
  object, integer, string, boolean and null. Object schemas accept
  `properties`, a unique `required` list naming declared fields, and
  boolean `additionalProperties` (default true). Integers use signed
  64-bit decimal tokens, inclusive `minimum` and `maximum`. Fractions
  and exponent notation are rejected. Scalars can specify `const`.
* Unknown keywords, duplicate decoded keys, arrays as a schema type,
  references, unions, path parameters, security declarations and response
  header schemas are outside this subset. Unsupported operation and schema
  keys fail validation, including on optional properties and unselected
  responses. Method and path are caller-supplied strings. There is no
  document loader, route expansion or external reference resolution.
  Schema and operation inputs are limited to 64 KiB and 2,048 JSON tokens,
  bodies to 1 MiB and 16,384 tokens. The JSON parser limits nesting to 128.

## Outbound calls and storage

`service.stub()` creates an ordered transcript. Call `expect` with an owned
HTTP request and a JSON reply, then inject the stub into a handler. It
compares the method, path, each declared header exactly once, and the exact
body bytes. Other headers are allowed. Unexpected calls fail immediately.
Call `finish()` to reject outstanding calls. `test_outbound` covers extra,
repeated and missing calls, a changed header and a changed body. There is
no fallback to a network client.

`std.sql` embeds the existing [Superdeep SQL engine](https://github.com/superdeep-lang/superdeep/tree/v0.1.0-alpha.1/apps/ssqlite/).
`dbtest.fresh(file, setup)` exclusively creates a disposable file or opens
`":memory:"`. `dbtest.run` executes a script and returns tab-separated
results. Keep one writer per file and use unique paths. `dbtest.reopen`
requires a real existing file. The test owns cleanup outside isolated mode.

For a small WAL, capture its bytes before committing one transaction.
`dbtest.interrupted` creates a separate scratch file for each incomplete
prefix of that append. It checks the recovered query and byte-for-byte
restoration of the last committed image. A deliberately split commit
exposes the intermediate state. The suite also runs a transactional schema
migration, checks rollback, compacts and reopens. These checks cover the
specified storage format and failure boundaries. They cannot establish
power-loss guarantees for an arbitrary file system.

## Run the multiprocess campaign

```sh
python3 -B tests/step26.py target/release/deep
```

The repository regression driver needs Python with SQLite, the OpenSSL
CLI and an OpenSSL 3 runtime. It builds standalone Superdeep programs from
a fresh project, generates disposable TLS credentials and manages process
lifetimes. Each server binds port zero and announces its actual port after
binding. Reads and writes have deadlines. Each provider gets a fresh
directory. The driver terminates and reaps unfinished children on error.
The [consumer](https://github.com/superdeep-lang/superdeep/blob/v0.1.0-alpha.1/examples/orders/consumer.sd) checks create, repeat,
conflict and invalid input. An independent [reader](https://github.com/superdeep-lang/superdeep/blob/v0.1.0-alpha.1/examples/orders/reader.sd)
checks order ID, quantity and reservation count after the writer exits.

| Case | Challenge | Passing control |
|---|---|---|
| QA-13 | A rename leaves `POST /orders` missing `$.units` | Extra fields are compatible |
| QA-14 | Null at `$.units` violates the integer contract | Both range endpoints pass |
| QA-15 | A conflicting payload returns 200 | 409 and the original quantity survive |
| QA-16 | Checkout calls `/charge` | Only the declared `/reserve` request occurs |
| QA-17 | Two clients act on an empty snapshot and double book | Rechecking at commit leaves one reservation |
| QA-18 | A rejected reservation commits | Rollback preserves the original state |
| QA-19 | A split commit exposes a partial write | Every incomplete prefix recovers the previous transaction |
| QA-20 | A retried successful order reserves twice | Reply loss and retry leave one durable effect |

The [parallel client](https://github.com/superdeep-lang/superdeep/blob/v0.1.0-alpha.1/examples/orders/overlap.sd) uses two workers.
The server holds both complete requests at a barrier before writing, then
uses a single writer. Both the stale and correct versions return one 201
and one 200. Only the reader distinguishes them. Other cases exercise
client disconnect, a stalled request, verified HTTPS, and a forced process
exit between commit and reply followed by a restart and retry. The driver
compares the common SQL subset with independent SQLite memory and disk
databases. Engine-specific WAL behavior is tested separately.

## Check the proof scope

Run `deep verify tests/step26.sd --json` and `deep explain tests/step26.sd --json`.
The regression driver checks every obligation, including instantiated
library code, and requires zero remaining compiler index guards.
The test entry exercises all four new standard modules. Each can also be
verified as a library with `deep verify std/contract.sd --json` or the
corresponding `service`, `dbtest` or `load` path.

These proofs reason from the checked path. Runtime input validation still
rejects malformed JSON and HTTP, invalid call order and incomplete samples.
Explicit assertions in `std.load`, `std.map` and `std.json` check computed ranks, heap ranges,
hash table structure and decoding spans that the compiler cannot infer
from loop or data structure invariants alone. The proof report describes
the instantiated code for that entry point. Other generic instantiations
need their own checks.

## Keep load evidence separate

The [workload](https://github.com/superdeep-lang/superdeep/blob/v0.1.0-alpha.1/examples/orders/workload.sd) creates one order, warms up
three retries, then measures 32 further loopback requests with concurrency
one. `load.measure` times a sequential typed workload including validation.
Warmup errors fail immediately. Measured failures count toward both latency
and error rate. `load.summarize` accepts a complete externally measured
sample vector, declared concurrency and elapsed time. It rejects invalid
counts, incomplete samples and out-of-range times. Caller-supplied
concurrency is metadata. The library does not create workers for this path.

The JSON report includes duration, nearest-rank p50, p95, p99, maximum,
errors and error rate rounded up to whole parts per million. `load.require`
checks error rate and p95 against caller-supplied ceilings. Pin the workload
and limits separately. The included smoke run has a four-second p95 ceiling
and permits zero errors. It provides no production latency estimate.

Keep reviewed examples, expected events, workload limits and adapter pins
independent of candidate changes. See [the QA gate](https://superdeep-lang.org/docs/qa/) and
[the replay guide](https://superdeep-lang.org/docs/replay/) for test digests and full audits.
