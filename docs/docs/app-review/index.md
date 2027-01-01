# A verification harness

Compare two agent proposals against one fixed contract.

[Download source](https://superdeep-lang.org/build/verification-harness.zip) · [View code](#source-code) · [Agent prompt](#agent-prompt) · [All projects](https://superdeep-lang.org/apps/)

## 1. Prepare the project

Extract the archive into a new folder and enter the extracted project. Review its README and local prerequisites. Choose the [supported Mac setup](https://superdeep-lang.org/start/) or an existing [experimental Linux workspace](https://superdeep-lang.org/docs/workspaces/#prepared-linux-environment). Use local sample data.

```sh
deep --version
deep doctor --json
```

## 2. Run the example

The reviewer owns a contract that clamps a value to 0 through 100 and preserves inputs already in range. The model supplies only the body. Inspect `tools.sd` and `review.sd` in the extracted folder.

```sh
deep guide repair
sh run.sh
```

The reviewer rejects the identity function, then verifies the corrected clamp. Check both entries in `observations.jsonl` in the printed run folder. The candidate bodies are checked without installing or executing them. Keep logs containing local paths private.

Try a body that always returns zero. It satisfies a range-only contract but fails the preservation rule. Retain both reports when comparing repairs.

## 3. Verify the result

Reject the identity function and prove the corrected clamp. Preserve both reports. See the [reference](https://superdeep-lang.org/docs/verified-edits/) for the underlying API.

## Agent prompt

```prompt
Use Superdeep 0.1.0-alpha.1. Compare two agent proposals against one fixed contract.
Read https://superdeep-lang.org/llms.txt and https://superdeep-lang.org/docs/app-review/index.md for the exact source and steps. Use https://superdeep-lang.org/docs/language/index.md for syntax. Consult https://superdeep-lang.org/docs/verified-edits/index.md and https://superdeep-lang.org/docs/commands/index.md.
Check uname -sm, deep --version and deep doctor --json in the workspace. Follow https://superdeep-lang.org/docs/workspaces/index.md for the selected host. Use the supported Apple Silicon kit only on Darwin arm64. Linux x86_64 requires an explicitly selected experimental source build already in the workspace. Ask before installing anything. If this workspace cannot run the compiler, provide a plan and clearly mark all unrun checks. Use a fresh local directory and sample data.
Reject the identity function and prove the corrected clamp. Preserve both reports. Run the lesson tests. Report commands, results and unverified behavior. Do not publish.
```

## Source code

`tools.sd` is part of the project. Use the ZIP for the support files.

```sd
// Keep the requested property separate from the body the model proposes.
// This host never executes the proposal or writes to the caller's source file.
import std.env
import std.fs
import std.process
import std.jobs
import std.toolkit

pub struct Review { passed: bool, candidate: str, report: str }

/// Read the local task and the required postcondition.
pub fn inspect() -> str {
    return "Implement cap for signed integers. Return the input clamped to 0..100. Preserve values inside that range. Submit a function body to propose."
}

fn wrapper(body: str) -> str {
    return "verified fn cap(n: int) -> int ensures(result >= 0 and result <= 100 and (n < 0 or n > 100 or result == n) and (n >= 0 or result == 0) and (n <= 100 or result == 100)) {\n" + body + "\n}\nfn main() {}\n"
}

/// Review a small proposed function body and return the compiler's evidence.
pub fn propose(body: str) -> Result[Review, str] {
    let compiler = env.get("SDEEP_COMPILER")
    if is_None(compiler) or not starts_with(as_Some(compiler), "/") { return Result.Err("set SDEEP_COMPILER to an absolute path") }
    if len(body) == 0 or len(body) > 8192 { return Result.Err("proposal size outside limits") }
    // Only the exercise's expression and control-flow vocabulary is allowed.
    var word = ""
    let tokens = body + " "
    for i in 0..len(tokens) {
        let c = tokens[i]
        if c >= 'a' and c <= 'z' {
            word += tokens[i..i + 1]
            continue
        }
        if word != "" and word != "n" and word != "if" and word != "else" and word != "return" {
            return Result.Err("unsupported word in proposed body")
        }
        word = ""
        if not is_digit(c) and not is_space(c) and c != '{' and c != '}' and c != '>' and c != '<' and c != '=' and c != '-' {
            return Result.Err("unsupported character in proposed body")
        }
    }
    let source = wrapper(body)
    let cwd = env.cwd()?
    let file = "proposal_" + jobs.fresh() + ".sd"
    let created = fs.create_sync(file, source)?
    var args = Vec[str]()
    push(inout args, "verify")
    push(inout args, file)
    push(inout args, "--json")
    push(inout args, "--min-proofs")
    push(inout args, "1")
    let ran = process.run_clean(as_Some(compiler), args, 10000, cwd)
    let removed = fs.remove(file)?
    if is_Err(ran) { return Result.Err(as_Err(ran)) }
    let result = as_Ok(ran)
    if result.timed_out or not toolkit.obj(result.stdout) { return Result.Err("incomplete compiler evidence") }
    let passed = result.code == 0 and toolkit.get(result.stdout, "ok") == "true" and toolkit.string(result.stdout, "kind") == "verify"
    return Result.Ok(Review(passed, jobs.key(source), result.stdout))
}
```
