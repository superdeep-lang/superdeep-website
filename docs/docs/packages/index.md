# Offline packages and verification records

Use the matching
compiler revision when reproducing results. See the [threat model](https://superdeep-lang.org/docs/threat-model/)
before fetching or running unfamiliar projects.

## A local library

Start in an empty directory with `deep` on PATH.

```sh
mkdir numbers
printf 'pub fn answer() -> int { return 42 }\n' > numbers/lib.sd
deep init demo
cd demo
printf '\n[dependencies]\nnumbers = { path = "../numbers" }\n' >> superdeep.toml
printf 'import "pkg:numbers"\nfn main() { println(numbers.answer()) }\n' > main.sd
deep lock
deep check
deep verify --certificate > verified.json
deep verify --check-certificate verified.json
deep run
```

The program prints `42`. Commit `superdeep.toml` and `sdeep.lock` together.
A path dependency is pinned by source content. Edit `numbers/lib.sd`
and the next project check will reject the old lock. Review the edit,
run `deep lock` and inspect the diff before accepting the new pin.
Changing the lock also invalidates the old verification record.

## A Git library

Instead of the path entry above, use a Git URL or relative Git repository
path. Substitute a reviewed, full 40-hex-digit commit ID for the placeholder.

```toml
[dependencies]
numbers = { git = "https://example.org/team/numbers.git", rev = "<full commit ID>" }
```

Run `deep fetch` explicitly to populate `build/sdeep/` using Git, then
`deep lock` for the initial lock or an intentional update. On a fresh
checkout with a committed lock, run `deep fetch` once, then `deep check`.
Keep the cache available for offline work. To restore a damaged cache,
move the affected cache directory aside and fetch the reviewed pin again.
A local Git dependency also requires a fetch, which uses the local file
transport. Branches, tags, short IDs, SSH and credentials in URLs are
rejected. A server must allow the exact commit to be fetched.

`fetch` leaves the lock alone. `lock` checks the cached Git snapshot against
its commit using local Git objects. Ordinary compiler and LSP loads read
only local sources and the lock. They can run without Git. Missing packages
or mismatched bytes stop the load. The resolver does no registry lookups or
automatic updates and never runs dependency build scripts.

## Resolution and limits

- Put one `[dependencies]` section last. Each of at most 32 entries uses
  one inline table. Names use ASCII letters, digits and underscores, start
  with a letter or underscore and have at most 64 bytes. Path and Git
  strings cannot contain commas, backslashes, control characters or `#`.
  Manifests have a 64 KiB limit.
- Each library exports `lib.sd` from its root. Use `import "pkg:name"`.
  Libraries can import embedded `std` modules and relative `.sd` sources
  within the package. Each package may declare its own `[dependencies]`
  in `superdeep.toml`. The application and each library can import only the
  packages they declare. Relative source imports cannot cross package roots.
- Path dependencies resolve from their declaring directory. Local Git paths
  are normalized relative to the project for caching. Inside a Git pin,
  path dependencies stay within that commit. Relative Git URLs in an HTTPS
  repository stay on that host. Review all child manifests and endpoints
  before `fetch`. An explicit fetch can contact transitive remotes.
- The resolver visits at most 256 packages and 64 levels. A shared name
  must identify one source. All aliases of a Git URL must agree on the
  commit. A cycle, pin conflict or missing library fails resolution and
  leaves the previous lock intact. Two aliases for the same source file
  cannot both be loaded.
- Run project commands in the manifest directory. An explicit source or
  LSP document that uses a package looks for `superdeep.toml` next to
  the root source. No parent search occurs. Keep the entry and manifest
  together for consistent editor support. Unsaved edits cannot replace a
  locked dependency. Save, review and update the lock before reanalysis.
- Use small, dedicated source directories. The local walk skips `.git`,
  rejects symlinks, and counts directories and other entries toward a
  combined limit of 4,096. UTF-8 `.sd` sources and `superdeep.toml`
  manifests participate in source identity. Source paths have at most 32 components and 1,024 bytes,
  without hidden components. Allow at most 4 MiB per file and 32 MiB of
  package source in total. Git additionally limits each recursive tree
  listing to 1 MiB and 4,096 entries. Git submodules are unsupported.

## What the hashes cover

`sdeep.lock` starts with `sdeep-lock-v1` and a newline. Rows sorted by
dependency name use tab-separated fields for name, kind (`path`, `git` or `git-subdir`),
normalized location, Git commit and subtree where applicable, and SHA-256 of the source
inventory. Each inventory row holds a relative path, tab, lowercase
SHA-256 of the exact file bytes and LF, ordered by path components.
Unimported `.sd` files also affect the lock. The compiler compares the
entire expected lock and parses its in-memory snapshot.

`verify --certificate` writes a single UTF-8 JSON line on successful
verification. The `sdeep.verify/1` payload includes the compiler version,
loaded lock digest or `null`, ordered module hashes, embedded flags and
import edges by module index. It records user and package function and
obligation counts and hashes the sorted proof sites. Sites use module
indices and byte offsets for the function and operation, plus obligation
kind. Embedded sources are hashed even though their own obligations are
outside the reported counts. There are no timestamps or checkout paths.

`sha256` is the lowercase digest of the compact payload JSON in emitted
key order without a trailing newline. `verify --check-certificate PATH`
performs fresh verification and compares the entire expected record,
including its final LF, byte for byte. Use these modes separately from
`--json` and `--session`. Record the exact compiler revision externally.
Anyone can generate a new record for edited inputs. Retain a trusted
copy to detect changes.
