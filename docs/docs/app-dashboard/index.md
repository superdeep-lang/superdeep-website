# A terminal dashboard

Handle keyboard input and render a selection in a terminal.

[Download source](https://superdeep-lang.org/docs/app-dashboard/dashboard.sd) · [View code](#source-code) · [Agent prompt](#agent-prompt) · [All projects](https://superdeep-lang.org/apps/)

## 1. Prepare the project

Use an empty folder. Save the download as `dashboard.sd`. Choose the [supported Mac setup](https://superdeep-lang.org/start/) or an existing [experimental Linux workspace](https://superdeep-lang.org/docs/workspaces/#prepared-linux-environment). Use local sample data.

```sh
deep --version
deep doctor --json
deep check dashboard.sd
deep test dashboard.sd --release
deep build dashboard.sd --release -o dashboard
```

## 2. Run the example

A terminal is interactive only if both input and output are attached to a TTY. In a script, the program runs a deterministic snapshot instead.

```sh
./dashboard --snapshot
./dashboard
```

The snapshot prints `Verify`. In a terminal, press `j` to move down, `k` to move up and `q` to quit. The raw-mode handle stays in scope until the loop ends. Exiting the scope restores the terminal.

Extend the list and check both end positions. Keep the snapshot path so a coding agent can test selection in a non-interactive workspace.

## 3. Verify the result

Check both list ends, non-interactive output and a clean exit with q. See the [reference](https://superdeep-lang.org/docs/std-tty/) for the underlying API.

## Agent prompt

```prompt
Use Superdeep 0.1.0-alpha.1. Handle keyboard input and render a selection in a terminal.
Read https://superdeep-lang.org/llms.txt and https://superdeep-lang.org/docs/app-dashboard/index.md for the exact source and steps. Use https://superdeep-lang.org/docs/language/index.md for syntax. Consult https://superdeep-lang.org/docs/std-tty/index.md and https://superdeep-lang.org/docs/commands/index.md.
Check uname -sm, deep --version and deep doctor --json in the workspace. Follow https://superdeep-lang.org/docs/workspaces/index.md for the selected host. Use the supported Apple Silicon kit only on Darwin arm64. Linux x86_64 requires an explicitly selected experimental source build already in the workspace. Ask before installing anything. If this workspace cannot run the compiler, provide a plan and clearly mark all unrun checks. Use a fresh local directory and sample data.
Check both list ends, non-interactive output and a clean exit with q. Run the lesson tests. Report commands, results and unverified behavior. Do not publish.
```

## Source code

`dashboard.sd` is the complete source.

```sd
import std.tty

fn select_row(row: int, key: str) -> int {
    if key == "j" and row < 2 { return row + 1 }
    if key == "k" and row > 0 { return row - 1 }
    return row
}

fn test_bounds() {
    assert(select_row(2, "j") == 2)
    assert(select_row(0, "k") == 0)
    assert(select_row(0, "j") == 1)
}

fn main() {
    let steps = ["Check", "Verify", "Run"]
    if not tty.isatty(0) or not tty.isatty(1) or arg_count() > 0 {
        println(steps[select_row(0, "j")])
        return
    }
    let raw = as_Ok(tty.raw_mode())
    var row = 0
    while not tty.interrupted() {
        print("\r" + steps[row] + "    j/k select, q quit   ")
        flush()
        let key = as_Ok(tty.read_timeout(200, 1))
        if key == "q" or key == "\x03" { break }
        row = select_row(row, key)
    }
    println("")
}
```
