# std.fs

File operations and directory traversal.

```sd
import std.fs
```

[Related guide](https://superdeep-lang.org/docs/system/) · [Module source](https://github.com/superdeep-lang/superdeep/blob/v0.1.0-alpha.1/std/fs.sd)

[Run a working example](#working-example)

## write_file

Single-file operations return the completed byte count or an error.

```sd
pub fn write_file(path: str, data: bytes) -> Result[int, str]
```

## append_file

Append bytes to a file and return the completed byte count or an error.

```sd
pub fn append_file(path: str, data: bytes) -> Result[int, str]
```

## exists

Test whether the path resolves to an existing entry.

```sd
pub fn exists(path: str) -> bool
```

## is_file

Test whether the path identifies a regular file.

```sd
pub fn is_file(path: str) -> bool
```

## is_dir

Test whether the path identifies a directory.

```sd
pub fn is_dir(path: str) -> bool
```

## mkdir

Create one directory. Use mkdir_all when parent directories may be absent.

```sd
pub fn mkdir(path: str) -> Result[bool, str]
```

## remove

Remove an entry at the specified path. Check the result before assuming it is gone.

```sd
pub fn remove(path: str) -> Result[bool, str]
```

## rename

Rename a filesystem entry. Check for errors such as crossing filesystem boundaries.

```sd
pub fn rename(src: str, dst: str) -> Result[bool, str]
```

## list_dir

Collect the names in one directory. Inspect each entry separately for metadata.

```sd
pub fn list_dir(path: str) -> Result[Vec[str], str]
```

## append_sync

The write and fsync share the same descriptor. A failed append can be partial.

```sd
pub fn append_sync(path: str, data: bytes) -> Result[int, str]
```

## create_sync

Exclusively create a file and synchronise its contents. Existing paths are rejected.

```sd
pub fn create_sync(path: str, data: bytes) -> Result[int, str]
```

## sync_dir

Synchronise directory changes after creating or renaming entries.

```sd
pub fn sync_dir(path: str) -> Result[bool, str]
```

## Meta

Inspect byte size, modification time, permission mode and entry type. Use lstat to inspect the link itself.

```sd
pub struct Meta { size: int, mtime_ns: int, mode: int, is_file: bool, is_dir: bool, is_symlink: bool }
```

## Entry

Inspect the type and metadata of a filesystem entry.

```sd
pub struct Entry { path: str, meta: Meta }
```

## stat

Read metadata for the target, following a symbolic link.

```sd
pub fn stat(path: str) -> Result[Meta, str]
```

## lstat

Read metadata for the entry itself, including whether it is a symbolic link.

```sd
pub fn lstat(path: str) -> Result[Meta, str]
```

## read_link

Read the target text stored in a symbolic link.

```sd
pub fn read_link(path: str) -> Result[str, str]
```

## symlink

Create a symbolic link referring to the supplied target.

```sd
pub fn symlink(target: str, path: str) -> Result[bool, str]
```

## chmod

Set the permission bits on the specified path.

```sd
pub fn chmod(path: str, mode: int) -> Result[bool, str]
```

## mkdir_all

Create the requested directory and missing parent directories.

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

Collect filesystem usage counters for part of a directory tree.

```sd
pub struct Usage { files: int, bytes_used: int }
```

## inventory

Capture the root directory’s entry names for reuse across worker shards.

```sd
pub fn inventory(dir: str) -> Result[Inventory, str]
```

## usage_shard

Compute one zero-based shard of a shared inventory. Use the same worker count for every shard.

```sd
pub fn usage_shard(root: Inventory, shard: int, workers: int) -> Result[Usage, str]
```

## usage

Capture an inventory and measure one shard. Reuse inventory explicitly for multiple workers.

```sd
pub fn usage(dir: str, shard: int, workers: int) -> Result[Usage, str]
```

## Working example

Create a file exclusively in a new directory. A second create must fail rather than replace existing data. Release the temporary entry after the check.

[Download example.sd](https://superdeep-lang.org/docs/std-fs/example.sd) · [Related tutorial](https://superdeep-lang.org/docs/app-tasks/)

```sd
import std.fs

fn main() {
    let path = "note.tmp"
    if fs.exists(path) { fail("Use an empty directory") }
    let bytes = as_Ok(fs.create_sync(path, "hello"))
    assert(is_Err(fs.create_sync(path, "other")))
    assert(read_file(path) == "hello")
    assert(is_Ok(fs.remove(path)))
    println(bytes)
}
```

Run `deep run example.sd --release` in a fresh directory. Expect `5`.
