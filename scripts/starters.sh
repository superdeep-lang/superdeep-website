#!/bin/sh
# Prepare the exact same starter a developer gets from the installed compiler.
set -eu
umask 077
test "$(deep --version)" = "deep 0.1.0-alpha.1"
mkdir -p build
base=$PWD/build
stage=$(mktemp -d "$base/starters.XXXXXXXX")
trap 'rm -rf "$stage"' EXIT
cd "$stage"
deep guide skill > SKILL.md
grep -q 'Superdeep 0.1.0-alpha.1' SKILL.md
deep init orbit-shift --game
deep init agent-tool --agent
for dir in orbit-shift agent-tool; do
    mkdir -p "$dir/.agents/skills/superdeep"
    cp SKILL.md "$dir/.agents/skills/superdeep/"
done
(cd orbit-shift && deep game && deep bind orbit.sd --wasm)
(cd agent-tool && deep tools --check && deep check main.sd --json && deep verify main.sd --json --min-proofs 1 > /dev/null && deep test main.sd --release --json)
cp orbit-shift/orbit.sd "$base/orbit.sd"
cp orbit-shift/orbit.mjs "$base/orbit.mjs"
cp orbit-shift/play.html "$base/orbit.html"
cp SKILL.md "$base/SKILL.md"
# The browser artifact is included. Rebuild from source with deep game.
export COPYFILE_DISABLE=1
zip -qXr orbit-shift.zip orbit-shift -x '*/orbit.mjs'
zip -qXr agent-tool.zip agent-tool
cp orbit-shift.zip agent-tool.zip "$base/"

# Package only named source files. No local workspace, sessions or binaries.
source_root="$base/../examples"
for dir in coding-harness verification-harness; do
    mkdir -p "$dir/.agents/skills/superdeep"
    cp SKILL.md "$dir/.agents/skills/superdeep/"
    for file in prepare.sh AGENTS.md LICENSE NOTICE.md; do cp "$source_root/reference/$file" "$dir/"; done
    cp "$source_root/reference/ignore.in" "$dir/.gitignore"
    for file in tools.sd README.md run.sh; do cp "$source_root/$dir/$file" "$dir/"; done
    if [ "$dir" = coding-harness ]; then
        for file in replay.py verify.py live.py; do cp "$source_root/$dir/$file" "$dir/"; done
    else
        cp "$source_root/$dir/review.sd" "$dir/"
    fi
    sh -n "$dir/run.sh"
    sh -n "$dir/prepare.sh"
    mkdir "$dir-check"
    cp "$dir/tools.sd" "$dir-check/"
    (cd "$dir-check" && deep tools && deep tools --check && deep check main.sd --json && deep verify main.sd --json > proof.json)
    # Stable order, permissions and ZIP timestamps keep copied SHA-256 pins usable.
    export TZ=UTC
    find "$dir" -type f -exec chmod 600 {} + -exec touch -t 198001010000 {} +
    find "$dir" -type f | LC_ALL=C sort | zip -qX "$dir.zip" -@
    cp "$dir.zip" "$base/"
done
