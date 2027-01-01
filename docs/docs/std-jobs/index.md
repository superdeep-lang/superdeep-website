# std.jobs

Create, record and retrieve task state.

```sd
import std.jobs
```

[Related guide](https://superdeep-lang.org/docs/gateway/) · [Module source](https://github.com/superdeep-lang/superdeep/blob/v0.1.0-alpha.1/std/jobs.sd)

## key

```sd
pub fn key(data: str) -> str
```

## fresh

```sd
pub fn fresh() -> str
```

## valid

```sd
pub fn valid(id: str) -> bool
```

## load

```sd
pub fn load(id: str) -> Result[str, str]
```

## save

```sd
pub fn save(id: str, body: str, create: bool) -> Result[bool, str]
```

## keys

```sd
pub fn keys() -> Result[Vec[str], str]
```

## stamp

Convert Unix milliseconds to a UTC Gregorian calendar timestamp.

```sd
pub fn stamp(ms: int) -> str
```

## now

```sd
pub fn now() -> str
```

## record

```sd
pub fn record(kit: toolkit.Kit, protocol: str, fingerprint: str, body: str) -> str
```

## lookup

```sd
pub fn lookup(kit: toolkit.Kit, protocol: str, id: str) -> Result[str, str]
```

## rpc

```sd
pub fn rpc(id: str, result: str) -> str
```

## problem

```sd
pub fn problem(id: str, code: int, message: str) -> str
```

## request_id

```sd
pub fn request_id(d: json.Doc) -> str
```

## publish

```sd
pub fn publish(kit: toolkit.Kit, id: str, status: str) -> Result[bool, str]
```

## poll

```sd
pub fn poll(kit: toolkit.Kit, params: str) -> Result[str, str]
```
