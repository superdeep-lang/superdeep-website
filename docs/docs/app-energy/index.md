# A Python extension

Build a native library and generate a Python binding for borrowed samples.

[Download source](https://superdeep-lang.org/docs/app-energy/energy.sd) · [View code](#source-code) · [Agent prompt](#agent-prompt) · [All projects](https://superdeep-lang.org/apps/)

## 1. Prepare the project

Use an empty folder. Save the download as `energy.sd`. Choose the [supported Mac setup](https://superdeep-lang.org/start/) or an existing [experimental Linux workspace](https://superdeep-lang.org/docs/workspaces/#prepared-linux-environment). Use local sample data.

```sh
deep --version
deep doctor --json
```

## 2. Run the example

Use Python 3 on the same host as the compiler. Keep the generated module and native library together. The binding borrows a packed array of doubles during the call.

```sh
deep check energy.sd --lib
deep test energy.sd --release
deep build energy.sd --lib --release
deep bind energy.sd --python
python3 -c 'from array import array; import energy; print(energy.energy(array("d", [1, -2, 3])))'
```

Expect `14.0`, the sum of the squares. Use `array("d")` for double precision. Regenerate the binding whenever the public signature changes. Measure the whole calling path before drawing conclusions about speed.

## 3. Verify the result

Compute the energy of 1, -2 and 3 as 14.0 in Python and check the same result in Superdeep. See the [reference](https://superdeep-lang.org/docs/native/) for the underlying API.

## Agent prompt

```prompt
Use Superdeep 0.1.0-alpha.1. Build a native library and generate a Python binding for borrowed samples.
Read https://superdeep-lang.org/llms.txt and https://superdeep-lang.org/docs/app-energy/index.md for the exact source and steps. Use https://superdeep-lang.org/docs/language/index.md for syntax. Consult https://superdeep-lang.org/docs/native/index.md and https://superdeep-lang.org/docs/commands/index.md.
Check uname -sm, deep --version and deep doctor --json in the workspace. Follow https://superdeep-lang.org/docs/workspaces/index.md for the selected host. Use the supported Apple Silicon kit only on Darwin arm64. Linux x86_64 requires an explicitly selected experimental source build already in the workspace. Ask before installing anything. If this workspace cannot run the compiler, provide a plan and clearly mark all unrun checks. Use a fresh local directory and sample data.
Compute the energy of 1, -2 and 3 as 14.0 in Python and check the same result in Superdeep. Run the lesson tests. Report commands, results and unverified behavior. Do not publish.
```

## Source code

`energy.sd` is the complete source.

```sd
pub fn energy(samples: [float]) -> float {
    var sum = 0.0
    for x in samples { sum += x * x }
    return sum
}

fn test_energy() {
    let values = [1.0, -2.0, 3.0]
    assert(energy(values) == 14.0)
}
```
