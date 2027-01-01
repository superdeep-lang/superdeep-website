# std.io

Open files and read buffered streams.

```sd
import std.io
```

[Related guide](https://superdeep-lang.org/docs/threads-and-streams/) · [Module source](https://github.com/superdeep-lang/superdeep/blob/v0.1.0-alpha.1/std/io.sd)

[Run a working example](#working-example)

## open

Open a path for reading. Release the returned descriptor with finish.

```sd
pub fn open(path:str) -> Result[int,str]
```

## read

Read up to the requested number of bytes. An empty successful read can indicate end of file.

```sd
pub fn read(fd:int, size:int) -> Result[str,str]
```

## finish

Close the descriptor after its last read.

```sd
pub fn finish(fd:int)
```

## BufReader

Borrow the descriptor. A successful empty record denotes EOF. Returned records include the delimiter, except for a final unterminated record.

```sd
pub struct BufReader { fd: int, pending: str, pos: int, limit: int }
```

## buffered

Wrap an open descriptor with a bounded record reader.

```sd
pub fn buffered(fd: int, limit: int) -> BufReader
```

## read_until

Read a record using a single-byte delimiter. Keep the reader between calls to retain buffered data.

```sd
pub fn read_until(inout r: BufReader, delimiter: int) -> Result[bytes, str]
```

## read_line

Read through the next newline using the reader’s configured size limit.

```sd
pub fn read_line(inout r: BufReader) -> Result[str, str]
```

## Working example

Open the downloaded example itself. The reader borrows the file descriptor and keeps the newline. Close the descriptor even when reading fails.

[Download example.sd](https://superdeep-lang.org/docs/std-io/example.sd) · [Related tutorial](https://superdeep-lang.org/docs/threads-and-streams/)

```sd
import std.io

fn main() {
    let fd = as_Ok(io.open("example.sd"))
    var reader = io.buffered(fd, 1024)
    let first = io.read_line(inout reader)
    io.finish(fd)
    assert(as_Ok(first) == "import std.io\n")
    println("first line")
}
```

Run `deep run example.sd --release` in a fresh directory. Expect `first line`.
