# std.tty

Terminal mode, input and window size.

```sd
import std.tty
```

[Related guide](https://superdeep-lang.org/docs/threads-and-streams/) · [Module source](https://github.com/superdeep-lang/superdeep/blob/v0.1.0-alpha.1/std/tty.sd)

## Raw

Raw owns the terminal until scope exit. A second concurrent owner is refused.

```sd
pub struct Raw { raw: MutPtr }
```

## isatty

```sd
pub fn isatty(fd: int) -> bool
```

## resized

```sd
pub fn resized() -> bool
```

## interrupted

```sd
pub fn interrupted() -> bool
```

## raw_mode

```sd
pub fn raw_mode() -> Result[Raw, str]
```

## Size

```sd
pub struct Size { rows: int, cols: int }
```

## size

```sd
pub fn size() -> Result[Size, str]
```

## read_timeout

```sd
pub fn read_timeout(ms: int, limit: int) -> Result[bytes, str]
```
