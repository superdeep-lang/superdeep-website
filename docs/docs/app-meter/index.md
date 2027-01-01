# An audio peak meter

Measure the loudest sample in a 16-bit PCM recording.

[Download source](https://superdeep-lang.org/docs/app-meter/meter.sd) · [View code](#source-code) · [Agent prompt](#agent-prompt) · [All projects](https://superdeep-lang.org/apps/)

## 1. Prepare the project

Use an empty folder. Save the download as `meter.sd`. Choose the [supported Mac setup](https://superdeep-lang.org/start/) or an existing [experimental Linux workspace](https://superdeep-lang.org/docs/workspaces/#prepared-linux-environment). Use local sample data.

```sh
deep --version
deep doctor --json
deep check meter.sd
deep test meter.sd --release
deep build meter.sd --release -o meter
```

## 2. Run the example

The meter reads two bytes per signed mono sample. Its built-in fixture contains silence, a half-scale positive sample and a small negative sample. No audio device is required.

```sh
./meter
printf '\000\000\000\100' > samples.pcm
./meter samples.pcm
```

Both commands print `16384`. The test also checks that the most negative 16-bit value has magnitude 32768 and an incomplete sample is rejected. Use small headerless little-endian PCM files. A WAV or MP3 container would need a separate decoder.

## 3. Verify the result

Expect 0 for silence, 32768 for the minimum sample and an error for a truncated sample. See the [reference](https://superdeep-lang.org/docs/std-bytes/) for the underlying API.

## Agent prompt

```prompt
Use Superdeep 0.1.0-alpha.1. Measure the loudest sample in a 16-bit PCM recording.
Read https://superdeep-lang.org/llms.txt and https://superdeep-lang.org/docs/app-meter/index.md for the exact source and steps. Use https://superdeep-lang.org/docs/language/index.md for syntax. Consult https://superdeep-lang.org/docs/std-bytes/index.md and https://superdeep-lang.org/docs/commands/index.md.
Check uname -sm, deep --version and deep doctor --json in the workspace. Follow https://superdeep-lang.org/docs/workspaces/index.md for the selected host. Use the supported Apple Silicon kit only on Darwin arm64. Linux x86_64 requires an explicitly selected experimental source build already in the workspace. Ask before installing anything. If this workspace cannot run the compiler, provide a plan and clearly mark all unrun checks. Use a fresh local directory and sample data.
Expect 0 for silence, 32768 for the minimum sample and an error for a truncated sample. Run the lesson tests. Report commands, results and unverified behavior. Do not publish.
```

## Source code

`meter.sd` is the complete source.

```sd
// Peak of signed 16-bit little-endian mono PCM. No header or codec.
fn peak(pcm: bytes) -> Result[int, str] {
    if len(pcm) % 2 != 0 { return Result.Err("Incomplete sample") }
    var high = 0
    var i = 0
    while i < len(pcm) {
        let word = pcm[i] + 256 * pcm[i+1]
        let level = if word >= 32768 { 65536 - word } else { word }
        if level > high { high = level }
        i += 2
    }
    return Result.Ok(high)
}

fn test_meter() {
    assert(as_Ok(peak("\x00\x00")) == 0)
    assert(as_Ok(peak("\x00\x80")) == 32768)
    assert(is_Err(peak("x")))
}

fn main() {
    let data = if arg_count() == 0 { "\x00\x00\x00\x40\xff\xff" } else { read_file(arg(0)) }
    println(as_Ok(peak(data)))
}
```
