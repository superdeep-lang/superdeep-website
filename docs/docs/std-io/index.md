# std.io

Open files and read buffered streams.

```sd
import std.io
```

[Related guide](https://superdeep-lang.org/docs/threads-and-streams/) · [Module source](https://github.com/superdeep-lang/superdeep/blob/v0.1.0-alpha.1/std/io.sd)

## open

```sd
pub fn open(path:str) -> Result[int,str]
```

## read

```sd
pub fn read(fd:int, size:int) -> Result[str,str]
```

## finish

```sd
pub fn finish(fd:int)
```

## BufReader

@on-demand Borrow the descriptor. A successful empty record denotes EOF. Returned records include the delimiter, except for a final unterminated record.

```sd
pub struct BufReader { fd: int, pending: str, pos: int, limit: int }
```

## buffered

```sd
pub fn buffered(fd: int, limit: int) -> BufReader
```

## read_until

```sd
pub fn read_until(inout r: BufReader, delimiter: int) -> Result[bytes, str]
```

## read_line

```sd
pub fn read_line(inout r: BufReader) -> Result[str, str]
```
