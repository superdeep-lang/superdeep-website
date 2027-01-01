# std.path

Join and inspect filesystem paths.

```sd
import std.path
```

[Related guide](https://superdeep-lang.org/docs/system/) · [Module source](https://github.com/superdeep-lang/superdeep/blob/v0.1.0-alpha.1/std/path.sd)

[Run a working example](#working-example)

## is_absolute

Lexical POSIX paths. Preserve internal separators and dot segments.

```sd
pub fn is_absolute(path: str) -> bool
```

## join

Combine a base path and a child path using string operations. No filesystem access is required.

```sd
pub fn join(base: str, child: str) -> str
```

## dirname

Extract the directory component of a path.

```sd
pub fn dirname(path: str) -> str
```

## basename

Extract the final component of a path.

```sd
pub fn basename(path: str) -> str
```

## extension

Exclude the dot. A leading dot alone does not introduce an extension.

```sd
pub fn extension(path: str) -> str
```

## Working example

Derive a filename without opening the file. Handle empty paths before using the result in a file operation.

[Download example.sd](https://superdeep-lang.org/docs/std-path/example.sd) · [Related tutorial](https://superdeep-lang.org/docs/app-tasks/)

```sd
import std.path

fn main() {
    let file = path.join("reports", "data.json")
    assert(path.dirname(file) == "reports")
    println(path.basename(file))
}
```

Run `deep run example.sd --release` in a fresh directory. Expect `data.json`.
