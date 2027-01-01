# A coding agent harness

Replay a rejected edit and a successful repair with an independent test.

[Download source](https://superdeep-lang.org/build/coding-harness.zip) · [View code](#source-code) · [Agent prompt](#agent-prompt) · [All projects](https://superdeep-lang.org/apps/)

## 1. Prepare the project

Extract the archive into a new folder and enter the extracted project. Review its README and local prerequisites. Choose the [supported Mac setup](https://superdeep-lang.org/start/) or an existing [experimental Linux workspace](https://superdeep-lang.org/docs/workspaces/#prepared-linux-environment). Use local sample data.

```sh
deep --version
deep doctor --json
```

## 2. Run the example

The ZIP includes the Superdeep editor, scripted model, independent Python verifier and a replay driver. Use Python 3.11 or newer and allow local loopback sockets. Review the tool list before running the example. It is scoped to a disposable `solution.py`.

```sh
deep guide repair
sh run.sh
```

The first proposal misses the lower bound. Check the rejection for input -3 and confirm the file did not change. A second proposal passes. Compare the resulting file to the initial one and inspect the recorded observations in the printed working directory.

The model is scripted. No account or network model is required. Add another held-out boundary case in the reviewer and rerun the original sequence. Keep review policy outside the model’s permitted edits.

## 3. Verify the result

Keep the original test intact. Reject the first proposal without writing, then show the accepted diff. See the [reference](https://superdeep-lang.org/docs/std-agent/) for the underlying API.

## Agent prompt

```prompt
Use Superdeep 0.1.0-alpha.1. Replay a rejected edit and a successful repair with an independent test.
Read https://superdeep-lang.org/llms.txt and https://superdeep-lang.org/docs/app-editor/index.md for the exact source and steps. Use https://superdeep-lang.org/docs/language/index.md for syntax. Consult https://superdeep-lang.org/docs/std-agent/index.md and https://superdeep-lang.org/docs/commands/index.md.
Check uname -sm, deep --version and deep doctor --json in the workspace. Follow https://superdeep-lang.org/docs/workspaces/index.md for the selected host. Use the supported Apple Silicon kit only on Darwin arm64. Linux x86_64 requires an explicitly selected experimental source build already in the workspace. Ask before installing anything. If this workspace cannot run the compiler, provide a plan and clearly mark all unrun checks. Use a fresh local directory and sample data.
Keep the original test intact. Reject the first proposal without writing, then show the accepted diff. Run the lesson tests. Report commands, results and unverified behavior. Do not publish.
```

## Source code

`tools.sd` is part of the project. Use the ZIP for the support files.

```sd
// Only use this example in a disposable, single-writer task directory.
// There is no shell or test execution tool. The evaluator stays external.
import std.fs
import std.env

fn target(path: str) -> Result[str, str] {
    let cwd = env.cwd()?
    let file = "solution.py"
    if path != file and path != cwd + "/" + file { return Result.Err("expected solution.py") }
    let stat = fs.lstat(file)?
    if not stat.is_file or stat.is_symlink or stat.size > 16384 { return Result.Err("expected a small regular file") }
    return Result.Ok(file)
}

/// Read the current contents of solution.py.
pub fn read(path: str) -> Result[str, str] {
    let file = target(path)?
    return Result.Ok(read_file(file))
}

/// Replace the entire contents of solution.py.
pub fn write(path: str, content: str) -> Result[str, str] {
    let file = target(path)?
    if len(content) > 16384 { return Result.Err("file too large") }
    let saved = fs.create_sync("staged.txt", content)?
    let replaced = fs.rename("staged.txt", file)?
    return Result.Ok("Saved solution.py")
}
```
