# std.jobs

Create, record and retrieve task state.

```sd
import std.jobs
```

[Related guide](https://superdeep-lang.org/docs/gateway/) · [Module source](https://github.com/superdeep-lang/superdeep/blob/v0.1.0-alpha.1/std/jobs.sd)

[Run a working example](#working-example)

## key

Derive a stable hexadecimal job key from the supplied data.

```sd
pub fn key(data: str) -> str
```

## fresh

Generate an opaque job identifier from fresh random bytes.

```sd
pub fn fresh() -> str
```

## valid

Check the expected length and hexadecimal alphabet of an identifier before lookup.

```sd
pub fn valid(id: str) -> bool
```

## load

Read the local record for an opaque job ID.

```sd
pub fn load(id: str) -> Result[str, str]
```

## save

Persist a record by ID. Choose creation for a new record and update for an existing job.

```sd
pub fn save(id: str, body: str, create: bool) -> Result[bool, str]
```

## keys

List identifiers available in the local job store.

```sd
pub fn keys() -> Result[Vec[str], str]
```

## stamp

Convert Unix milliseconds to a UTC Gregorian calendar timestamp.

```sd
pub fn stamp(ms: int) -> str
```

## now

Format the current wall-clock time for a job event.

```sd
pub fn now() -> str
```

## record

Associate the job body with its kit, protocol and request fingerprint.

```sd
pub fn record(kit: toolkit.Kit, protocol: str, fingerprint: str, body: str) -> str
```

## lookup

Retrieve a record in the context of the requested kit and protocol.

```sd
pub fn lookup(kit: toolkit.Kit, protocol: str, id: str) -> Result[str, str]
```

## rpc

Encode a successful JSON-RPC result for the supplied request ID.

```sd
pub fn rpc(id: str, result: str) -> str
```

## problem

Encode a JSON-RPC error with a code and message.

```sd
pub fn problem(id: str, code: int, message: str) -> str
```

## request_id

Recover the JSON-RPC request identifier from a parsed JSON document.

```sd
pub fn request_id(d: json.Doc) -> str
```

## publish

Publish a job status update for observers of this kit.

```sd
pub fn publish(kit: toolkit.Kit, id: str, status: str) -> Result[bool, str]
```

## poll

Read the next available job events from the supplied polling parameters.

```sd
pub fn poll(kit: toolkit.Kit, params: str) -> Result[str, str]
```

## Working example

Derive a stable identifier for a sample job and check the format before using it in a lookup. This example creates no job files.

[Download example.sd](https://superdeep-lang.org/docs/std-jobs/example.sd) · [Related tutorial](https://superdeep-lang.org/docs/gateway/)

```sd
import std.jobs

fn main() {
    let id = jobs.key("batch-7")
    assert(jobs.valid(id))
    assert(not jobs.valid("batch-7"))
    println("valid")
}
```

Run `deep run example.sd --release` in a fresh directory. Expect `valid`.
