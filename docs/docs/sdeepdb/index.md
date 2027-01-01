# sdeepdb

A single-writer, embedded byte-string key/value store in Superdeep. The
[CLI](https://github.com/superdeep-lang/superdeep/blob/v0.1.0-alpha.1/apps/sdeepdb/main.sd) takes a database file followed by an operation. From the
repository root, with `deep` on PATH, try

```sh
mkdir -p build
deep build apps/sdeepdb/main.sd --release -o build/sdeepdb
build/sdeepdb build/books.wal put book:17 "The Odyssey"
build/sdeepdb build/books.wal put book:12 "The Iliad"
build/sdeepdb build/books.wal get book:17
build/sdeepdb build/books.wal prefix book:
build/sdeepdb build/books.wal scan book:12 book:17
build/sdeepdb build/books.wal delete book:12
build/sdeepdb build/books.wal compact
```

`get` exits 2 on a miss. Scans print tab-separated key/value pairs in
unsigned byte order. A range includes its lower key and excludes its
upper key. Use the [module](https://github.com/superdeep-lang/superdeep/blob/v0.1.0-alpha.1/apps/sdeepdb/db.sd) for binary strings with embedded NULs,
tabs or newlines. The CLI prints values literally.

## Write and recovery contract

- Open a trusted regular file in a private directory with `db.open`.
  Use one handle at a time, including during recovery. No file locking
  or concurrent writer support is provided. A missing file starts empty.
- `db.put` and `db.delete` first stage a WAL frame, then update the
  [sorted vector](https://github.com/superdeep-lang/superdeep/blob/v0.1.0-alpha.1/apps/sdeepdb/index.sd). The handle sees its staged writes.
  `db.flush_log` appends the batch, syncs its descriptor before close
  and syncs the parent directory. CLI mutations do this before returning.
  A failed flush can leave a prefix on disk. Reopen before retrying.
  A batch has no all-or-nothing guarantee. Durability relies on the
  filesystem and device honoring POSIX `fsync`.
- On restart, replay complete [frames](https://github.com/superdeep-lang/superdeep/blob/v0.1.0-alpha.1/apps/sdeepdb/frame.sd) in order. For an
  incomplete last record, sync the valid prefix to an exclusive sibling,
  rename it over the log and sync the directory before accepting writes.
  A bad checksum on a complete frame stops replay. Treat the data as
  corrupted and restore a backup. CRC32 provides no authentication.
- `db.compact` uses the same replacement protocol for a sorted snapshot
  of live rows including staged updates. The snapshot is itself a valid
  WAL. Future writes append directly to it. Stale `.new` files from
  interrupted installations are ignored. The previous file remains
  mapped while any borrowed slices refer to it.
- Binary search costs O(log n). Inserting in the middle moves O(n) rows.
  At open, flush and compaction, stores of at least 32 rows also build
  a hash directory for point reads. Mutation invalidates the directory.
  RAM use includes the index, pending log and any snapshot being built.

Each record begins with `P` or `D`, decimal key length, `:`, decimal
value length and `:`. Append the decimal IEEE CRC-32 of this header,
`:`, the key and value bytes, then the decimal CRC-32 of the concatenated
payload and LF. Fields are bounded by 4,294,967,295. Deletes have an empty
value. The separate header checksum protects length parsing.

## Verification

Run `deep verify apps/sdeepdb/main.sd --json` for the application and
imports. The proofs cover indexing, slicing and checksum ranges. Ordering,
durability and recovery rely on implementation and tests. Run
`cargo test --offline --test language step19_db` for the CLI, every
truncation point of a record, corruption and compaction cases.
