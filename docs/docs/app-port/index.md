# Port an existing function

Move a billing rule into Superdeep and check it against saved outputs.

[Download source](https://superdeep-lang.org/docs/app-port/port.sd) · [View code](#source-code) · [Agent prompt](#agent-prompt) · [All projects](https://superdeep-lang.org/apps/)

## 1. Prepare the project

Use an empty folder. Save the download as `port.sd`. Choose the [supported Mac setup](https://superdeep-lang.org/start/) or an existing [experimental Linux workspace](https://superdeep-lang.org/docs/workspaces/#prepared-linux-environment). Use local sample data.

```sh
deep --version
deep doctor --json
deep check port.sd
deep test port.sd --release
deep build port.sd --release -o port
```

## 2. Run the example

Start with a small rule from an existing application. This example rounds a positive number of seconds up to whole minutes. Zero and negative values cost nothing. Save the original outputs before writing the replacement.

```sh
deep verify port.sd --json
./port
```

Expect `2` for 61 seconds. The test compares seven saved results, including 59, 60 and 61 seconds. Change the divisor to 59 only in the implementation and verify that the independent fixtures catch the discrepancy.

For a migration from Blood or another language, preserve a runnable baseline and record inputs, outputs and errors first. Port a single boundary, compare results and investigate mismatches before measuring speed.

## 3. Verify the result

Preserve the independent reference cases. Compare 59, 60 and 61 seconds and report any differences. See the [reference](https://superdeep-lang.org/docs/migrate/) for the underlying API.

## Agent prompt

```prompt
Use Superdeep 0.1.0-alpha.1. Move a billing rule into Superdeep and check it against saved outputs.
Read https://superdeep-lang.org/llms.txt and https://superdeep-lang.org/docs/app-port/index.md for the exact source and steps. Use https://superdeep-lang.org/docs/language/index.md for syntax. Consult https://superdeep-lang.org/docs/migrate/index.md and https://superdeep-lang.org/docs/commands/index.md.
Check uname -sm, deep --version and deep doctor --json in the workspace. Follow https://superdeep-lang.org/docs/workspaces/index.md for the selected host. Use the supported Apple Silicon kit only on Darwin arm64. Linux x86_64 requires an explicitly selected experimental source build already in the workspace. Ask before installing anything. If this workspace cannot run the compiler, provide a plan and clearly mark all unrun checks. Use a fresh local directory and sample data.
Preserve the independent reference cases. Compare 59, 60 and 61 seconds and report any differences. Run the lesson tests. Report commands, results and unverified behavior. Do not publish.
```

## Source code

`port.sd` is the complete source.

```sd
// Keep the original results as independent fixtures.
pub verified fn billable(seconds: int) -> int
    ensures(seconds <= 0 or result == 1 + (seconds - 1) / 60)
    ensures(seconds > 0 or result == 0) {
    if seconds <= 0 { return 0 }
    return 1 + (seconds - 1) / 60
}

fn test_original() {
    let inputs = [-1, 0, 1, 59, 60, 61, 3600]
    let expected = [0, 0, 1, 1, 1, 2, 60]
    for i in 0..len(inputs) { assert(billable(inputs[i]) == expected[i]) }
}

fn main() { println(billable(61)) }
```
