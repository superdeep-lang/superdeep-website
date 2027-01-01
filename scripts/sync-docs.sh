#!/bin/sh
# Refresh public documentation from the exact compiler release. No network.
set -eu
src=${1:?Pass a local Superdeep checkout containing the published release}
pin=bbb1794e1723bececb99f2a2e3c39b37ae115b49
test "$(deep --version)" = "deep 0.1.0-alpha.1"
test "$(git -C "$src" rev-parse "$pin^{commit}")" = "$pin"
mkdir -p build handbook/release
stage=$(mktemp -d "$PWD/build/documentation.XXXXXXXX")
trap 'rm -rf "$stage"' EXIT
git -C "$src" archive -o "$stage/sources.tar" "$pin" -- LICENSE '*.md' 'std/*.sd'
tar -xf "$stage/sources.tar" -C "$stage"
test "$(find "$stage" -name '*.md' | wc -l)" -eq 50
test "$(find "$stage/std" -name '*.sd' | wc -l)" -eq 51
git -C "$src" ls-tree -r --name-only "$pin" | grep -E '(^LICENSE$|[.]md$|^std/[^/]+[.]sd$)' > "$stage/paths"
while IFS= read -r path; do
  mkdir -p "handbook/release/$(dirname "$path")"
  cp "$stage/$path" "handbook/release/$path"
done < "$stage/paths"
printf '%s\n' "$pin" > handbook/revision.txt
deep --help > handbook/commands.txt
deep guide agent > handbook/agent.txt
