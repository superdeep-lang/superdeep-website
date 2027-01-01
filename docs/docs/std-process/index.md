# std.process

Start processes and handle output and timeouts.

```sd
import std.process
```

[Related guide](https://superdeep-lang.org/docs/system/) · [Module source](https://github.com/superdeep-lang/superdeep/blob/v0.1.0-alpha.1/std/process.sd)

[Run a working example](#working-example)

## exit

Terminate the process with the given exit code.

```sd
pub fn exit(code: int)
```

## Output

Inspect the exit code, captured output streams and timeout flag. A captured command can still have failed.

```sd
pub struct Output { code: int, stdout: str, stderr: str, timed_out: bool }
```

## run

Run a program with separate argument values and capture its output.

```sd
pub fn run(program: str, args: Vec[str]) -> Result[Output, str]
```

## run_timeout

Run a child with a deadline in milliseconds. Check both timed_out and the exit code.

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

## Working example

Pass one argument containing a space directly to echo. Check both the timeout flag and process status before using standard output.

[Download example.sd](https://superdeep-lang.org/docs/std-process/example.sd) · [Related tutorial](https://superdeep-lang.org/docs/system/)

```sd
import std.process

fn main() {
    var args = Vec[str]()
    push(inout args, "two words")
    let output = as_Ok(process.run_timeout("/bin/echo", args, 2000))
    assert(not output.timed_out and output.code == 0)
    print(output.stdout)
}
```

Run `deep run example.sd --release` in a fresh directory. Expect `two words`.
