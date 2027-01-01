# Interactive graphics

Explore the Superdeep equations behind the homepage light field.

[Download source](https://superdeep-lang.org/docs/app-field/field.sd) · [View code](#source-code) · [Agent prompt](#agent-prompt) · [All projects](https://superdeep-lang.org/apps/)

## 1. Prepare the project

Use an empty folder. Save the download as `field.sd`. Choose the [supported Mac setup](https://superdeep-lang.org/start/) or an existing [experimental Linux workspace](https://superdeep-lang.org/docs/workspaces/#prepared-linux-environment). Use local sample data.

```sh
deep --version
deep doctor --game --json
deep check field.sd
deep test field.sd --release
deep build field.sd --release -o field
```

## 2. Run the example

[Move the light field on the homepage](https://superdeep-lang.org/) to see the compiled height function. The host supplies position, phase and tilt. The function computes the vertical position of one filament.

```sh
deep build field.sd --target wasm32 --release -o field.wasm
deep bind field.sd --wasm
```

The test compares two points on the same surface. Increase the coefficient of `ripple` and run it again. The phase term is zero at the two test points, so add a test with a nonzero phase to cover the change. A local build does not change the published illustration.

## 3. Verify the result

Keep the height test passing. Vary one coefficient, explain the visual change and produce the Wasm file. See the [reference](https://superdeep-lang.org/docs/webassembly/) for the underlying API.

## Agent prompt

```prompt
Use Superdeep 0.1.0-alpha.1. Explore the Superdeep equations behind the homepage light field.
Read https://superdeep-lang.org/llms.txt and https://superdeep-lang.org/docs/app-field/index.md for the exact source and steps. Use https://superdeep-lang.org/docs/language/index.md for syntax. Consult https://superdeep-lang.org/docs/webassembly/index.md and https://superdeep-lang.org/docs/commands/index.md.
Check uname -sm, deep --version and deep doctor --game --json in the workspace. Follow https://superdeep-lang.org/docs/workspaces/index.md for the selected host. Use the supported Apple Silicon kit only on Darwin arm64. Linux x86_64 requires an explicitly selected experimental source build already in the workspace. Ask before installing anything. If this workspace cannot run the compiler, provide a plan and clearly mark all unrun checks. Use a fresh local directory and sample data.
Keep the height test passing. Vary one coefficient, explain the visual change and produce the Wasm file. Run the lesson tests. Report commands, results and unverified behavior. Do not publish.
```

## Source code

`field.sd` is the complete source.

```sd
// A cross section of the light field in the homepage illustration.
// u runs across the screen. v selects a filament on the curved surface.
pub fn height(u: float, v: float, phase: float, tilt: float) -> float {
    let bend = 2.6 * u - 1.72
    let sweep = 0.5 + 0.5 * bend / sqrt(0.052 + bend * bend)
    let fold = (u - 0.39) * (u - 0.83)
    let spread = 1460.0 * fold * v
    let crest = 145.0 * (1.0 - v * v) / (1.0 + 28.0 * (u - 0.47) * (u - 0.47))
    let ripple = phase * (1.0 - v * v) * 18.0
    return 594.0 - 357.0 * sweep - spread + crest + ripple + tilt * (u - 0.66) * 170.0
}

fn test_field() {
    assert(height(0.25, 0.0, 0.0, 0.0) > height(0.85, 0.0, 0.0, 0.0))
}

fn main() { test_field() }
```
