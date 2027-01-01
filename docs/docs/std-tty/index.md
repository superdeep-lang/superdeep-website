# std.tty

Terminal mode, input and window size.

```sd
import std.tty
```

[Related guide](https://superdeep-lang.org/docs/threads-and-streams/) · [Module source](https://github.com/superdeep-lang/superdeep/blob/v0.1.0-alpha.1/std/tty.sd)

[Run a working example](#working-example)

## Raw

Raw owns the terminal until scope exit. A second concurrent owner is refused.

```sd
pub struct Raw { raw: MutPtr }
```

## isatty

Check whether the descriptor is connected to a terminal before enabling interactive controls.

```sd
pub fn isatty(fd: int) -> bool
```

## resized

Poll for a terminal resize so a view can recompute its layout.

```sd
pub fn resized() -> bool
```

## interrupted

Poll for an interrupt while running a terminal input loop.

```sd
pub fn interrupted() -> bool
```

## raw_mode

Acquire exclusive raw mode. Keep the returned owner in scope until normal terminal behavior should resume.

```sd
pub fn raw_mode() -> Result[Raw, str]
```

## Size

Store the terminal height in rows and width in columns.

```sd
pub struct Size { rows: int, cols: int }
```

## size

Read the current terminal dimensions or handle the absence of a suitable terminal.

```sd
pub fn size() -> Result[Size, str]
```

## read_timeout

Read at most limit bytes with a millisecond timeout so other events can still be processed.

```sd
pub fn read_timeout(ms: int, limit: int) -> Result[bytes, str]
```

## Working example

Choose a mode according to the input and output descriptors. A script can still render a snapshot without acquiring raw mode.

[Download example.sd](https://superdeep-lang.org/docs/std-tty/example.sd) · [Related tutorial](https://superdeep-lang.org/docs/app-dashboard/)

```sd
import std.tty

fn main() {
    let interactive = tty.isatty(0) and tty.isatty(1)
    let mode = if interactive { "interactive" } else { "snapshot" }
    if mode == "interactive" { assert(tty.isatty(0)) }
    println("terminal checked")
}
```

Run `deep run example.sd --release` in a fresh directory. Expect `terminal checked`.
