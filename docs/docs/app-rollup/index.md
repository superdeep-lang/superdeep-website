# Parallel JSON processing

Split a batch between two threads and combine their totals.

[Download source](https://superdeep-lang.org/docs/app-rollup/rollup.sd) · [View code](#source-code) · [Agent prompt](#agent-prompt) · [All projects](https://superdeep-lang.org/apps/)

## 1. Prepare the project

Use an empty folder. Save the download as `rollup.sd`. Choose the [supported Mac setup](https://superdeep-lang.org/start/) or an existing [experimental Linux workspace](https://superdeep-lang.org/docs/workspaces/#prepared-linux-environment). Use local sample data.

```sh
deep --version
deep doctor --json
deep check rollup.sd
deep test rollup.sd --release
deep build rollup.sd --release -o rollup
```

## 2. Run the example

The worker owns the first JSON batch. The main thread handles the second and joins the worker exactly once. Both return integers, so no shared mutable accumulator is needed.

```sh
./rollup
```

Expect `52` from 42 plus 10. The test covers an empty batch and a boolean where an integer is required. Change one batch to `[1,2,3]` and predict the sum first. The example uses small, trusted integer arrays. Validate the top-level kind and handle overflow before accepting arbitrary input.

## 3. Verify the result

The sample must total 52. Test an empty batch and a non-integer element. See the [reference](https://superdeep-lang.org/docs/std-json/) for the underlying API.

## Agent prompt

```prompt
Use Superdeep 0.1.0-alpha.1. Split a batch between two threads and combine their totals.
Read https://superdeep-lang.org/llms.txt and https://superdeep-lang.org/docs/app-rollup/index.md for the exact source and steps. Use https://superdeep-lang.org/docs/language/index.md for syntax. Consult https://superdeep-lang.org/docs/std-json/index.md and https://superdeep-lang.org/docs/commands/index.md.
Check uname -sm, deep --version and deep doctor --json in the workspace. Follow https://superdeep-lang.org/docs/workspaces/index.md for the selected host. Use the supported Apple Silicon kit only on Darwin arm64. Linux x86_64 requires an explicitly selected experimental source build already in the workspace. Ask before installing anything. If this workspace cannot run the compiler, provide a plan and clearly mark all unrun checks. Use a fresh local directory and sample data.
The sample must total 52. Test an empty batch and a non-integer element. Run the lesson tests. Report commands, results and unverified behavior. Do not publish.
```

## Source code

`rollup.sd` is the complete source.

```sd
import std.thread
import std.json

fn total(text: str) -> Result[int, str] {
    let doc = json.parse(text)?
    let count = as_Some(json.size(doc, 0))
    var sum = 0
    for i in 0..count {
        let row = as_Some(json.at(doc, 0, i))
        let units = json.integer(doc, row)
        if is_None(units) { return Result.Err("Expected integers") }
        sum += as_Some(units)
    }
    return Result.Ok(sum)
}

fn test_batches() {
    assert(as_Ok(total("[]")) == 0)
    assert(is_Err(total("[true]")))
}

fn main() {
    let first = "[8,13,21]"
    let task = thread.spawn(move || -> int { return as_Ok(total(first)) })
    let second = as_Ok(total("[2,3,5]"))
    println(join(move task) + second)
}
```
