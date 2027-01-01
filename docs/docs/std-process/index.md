# std.process

Start processes and handle output and timeouts.

```sd
import std.process
```

[Related guide](https://superdeep-lang.org/docs/system/) · [Module source](https://github.com/superdeep-lang/superdeep/blob/v0.1.0-alpha.1/std/process.sd)

## exit

```sd
pub fn exit(code: int)
```

## Output

```sd
pub struct Output { code: int, stdout: str, stderr: str, timed_out: bool }
```

## run

```sd
pub fn run(program: str, args: Vec[str]) -> Result[Output, str]
```

## run_timeout

```sd
pub fn run_timeout(program: str, args: Vec[str], timeout_ms: int) -> Result[Output, str]
```

## run_clean

Explicit cwd, empty environment and /dev/null stdin. This is process hygiene only. Absolute paths and network access are still available.

```sd
pub fn run_clean(program: str, args: Vec[str], timeout_ms: int, cwd: str) -> Result[Output, str]
```

## run_service

Start a service in a private directory for exactly one clean child run. The first service argument is its absolute executable. The child's exit, a timeout or a broken capture all release the service process group.

```sd
pub fn run_service(program: str, args: Vec[str], timeout_ms: int, cwd: str, service: Vec[str]) -> Result[Output, str]
```
