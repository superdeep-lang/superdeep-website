# std.fs

File operations and directory traversal.

```sd
import std.fs
```

[Related guide](https://superdeep-lang.org/docs/system/) · [Module source](https://github.com/superdeep-lang/superdeep/blob/v0.1.0-alpha.1/std/fs.sd)

## write_file

Single-file operations return the completed byte count or an error.

```sd
pub fn write_file(path: str, data: bytes) -> Result[int, str]
```

## append_file

```sd
pub fn append_file(path: str, data: bytes) -> Result[int, str]
```

## exists

```sd
pub fn exists(path: str) -> bool
```

## is_file

```sd
pub fn is_file(path: str) -> bool
```

## is_dir

```sd
pub fn is_dir(path: str) -> bool
```

## mkdir

```sd
pub fn mkdir(path: str) -> Result[bool, str]
```

## remove

```sd
pub fn remove(path: str) -> Result[bool, str]
```

## rename

```sd
pub fn rename(src: str, dst: str) -> Result[bool, str]
```

## list_dir

```sd
pub fn list_dir(path: str) -> Result[Vec[str], str]
```

## append_sync

The write and fsync share the same descriptor. A failed append can be partial.

```sd
pub fn append_sync(path: str, data: bytes) -> Result[int, str]
```

## create_sync

```sd
pub fn create_sync(path: str, data: bytes) -> Result[int, str]
```

## sync_dir

```sd
pub fn sync_dir(path: str) -> Result[bool, str]
```

## Meta

@on-demand

```sd
pub struct Meta { size: int, mtime_ns: int, mode: int, is_file: bool, is_dir: bool, is_symlink: bool }
```

## Entry

```sd
pub struct Entry { path: str, meta: Meta }
```

## stat

```sd
pub fn stat(path: str) -> Result[Meta, str]
```

## lstat

```sd
pub fn lstat(path: str) -> Result[Meta, str]
```

## read_link

```sd
pub fn read_link(path: str) -> Result[str, str]
```

## symlink

```sd
pub fn symlink(target: str, path: str) -> Result[bool, str]
```

## chmod

```sd
pub fn chmod(path: str, mode: int) -> Result[bool, str]
```

## mkdir_all

```sd
pub fn mkdir_all(path: str) -> Result[bool, str]
```

## walk

Like lstat, report the link itself. Never recurse through a symbolic link.

```sd
pub fn walk(dir: str) -> Result[Vec[Entry], str]
```

## mmap

The last view unmaps the file. The caller must prevent truncation while mapped.

```sd
pub fn mmap(path: str) -> Result[bytes, str]
```

## Inventory

Enumerate the first level once. Ranges of the packed names are disjoint even when a boundary lies inside a name. The tree must remain stable.

```sd
pub struct Inventory { dir: str, names: bytes }
```

## Usage

```sd
pub struct Usage { files: int, bytes_used: int }
```

## inventory

```sd
pub fn inventory(dir: str) -> Result[Inventory, str]
```

## usage_shard

```sd
pub fn usage_shard(root: Inventory, shard: int, workers: int) -> Result[Usage, str]
```

## usage

```sd
pub fn usage(dir: str, shard: int, workers: int) -> Result[Usage, str]
```
