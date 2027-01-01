# A task manager

Save a queue to disk and read the next task as JSON.

[Download source](https://superdeep-lang.org/docs/app-tasks/tasks.sd) · [View code](#source-code) · [Agent prompt](#agent-prompt) · [All projects](https://superdeep-lang.org/apps/)

## 1. Prepare the project

Use an empty folder. Save the download as `tasks.sd`. Choose the [supported Mac setup](https://superdeep-lang.org/start/) or an existing [experimental Linux workspace](https://superdeep-lang.org/docs/workspaces/#prepared-linux-environment). Use local sample data.

```sh
deep --version
deep doctor --json
deep check tasks.sd
deep test tasks.sd --release
deep build tasks.sd --release -o tasks
```

## 2. Run the example

Keep a single queue in your project folder. The first line is the next task. `std.cli` reads flags, `std.fs` persists lines and `json.quote` escapes each value for another program.

```sh
./tasks --add 'Read the guide'
./tasks --add 'Build a tool'
./tasks
./tasks --done
```

The third invocation prints `{"next":"Read the guide"}`. The fourth removes one line and prints `{"next":"Build a tool"}`. Run `./tasks --done` twice more. The final call must report an empty queue and exit with code 2.

Use a disposable folder. This single-writer example rewrites `queue.txt` on completion. A useful extension is to write a temporary file and rename it on success.

## 3. Verify the result

Add two tasks, restart, finish the first and verify the second survives. Reject an empty queue. See the [reference](https://superdeep-lang.org/docs/std-cli/) for the underlying API.

## Agent prompt

```prompt
Use Superdeep 0.1.0-alpha.1. Save a queue to disk and read the next task as JSON.
Read https://superdeep-lang.org/llms.txt and https://superdeep-lang.org/docs/app-tasks/index.md for the exact source and steps. Use https://superdeep-lang.org/docs/language/index.md for syntax. Consult https://superdeep-lang.org/docs/std-cli/index.md and https://superdeep-lang.org/docs/commands/index.md.
Check uname -sm, deep --version and deep doctor --json in the workspace. Follow https://superdeep-lang.org/docs/workspaces/index.md for the selected host. Use the supported Apple Silicon kit only on Darwin arm64. Linux x86_64 requires an explicitly selected experimental source build already in the workspace. Ask before installing anything. If this workspace cannot run the compiler, provide a plan and clearly mark all unrun checks. Use a fresh local directory and sample data.
Add two tasks, restart, finish the first and verify the second survives. Reject an empty queue. Run the lesson tests. Report commands, results and unverified behavior. Do not publish.
```

## Source code

`tasks.sd` is the complete source.

```sd
import std.cli
import std.fs
import std.json

fn valid(label: str) -> bool {
    return len(label) > 0 and find(label, "\n") < 0 and find(label, "\r") < 0
}

fn test_labels() {
    assert(valid("Ship a demo"))
    assert(not valid("") and not valid("one\ntwo"))
}

fn tasks() -> Result[bool, str] {
    var options = cli.specs()
    push(inout options, cli.text("add", "a", ""))
    push(inout options, cli.flag("done", "d"))
    var argv = Vec[str]()
    for i in 0..arg_count() { push(inout argv, arg(i)) }
    let flags = cli.parse(options, argv)?
    if flags.help { print(cli.usage("tasks", options)) return Result.Ok(true) }
    let name = flags.get("add")
    let path = "queue.txt"
    if len(flags.positional) != 0 or (flags.enabled("done") and len(name) > 0) {
        return Result.Err("Use --add LABEL or --done")
    }
    if len(name) > 0 {
        if not valid(name) { return Result.Err("Use a single line") }
        let n = fs.append_file(path, name + "\n")?
    }
    var data = if fs.is_file(path) { read_file(path) } else { "" }
    if flags.enabled("done") {
        let first = find(data, "\n")
        if first < 0 or first >= len(data) { return Result.Err("No complete task") }
        data = data[first+1..len(data)]
        let n = fs.write_file(path, data)?
    }
    let end = find(data, "\n")
    let next = if end >= 0 and end <= len(data) { data[0..end] } else { "" }
    println("{\"next\":" + json.quote(next) + "}")
    return Result.Ok(true)
}

fn main() -> int {
    let result = tasks()
    if is_Err(result) { write(2, as_Err(result) + "\n") return 2 }
    return 0
}
```
