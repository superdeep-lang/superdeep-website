#!/bin/sh
# Both examples use a fresh directory so the source stays unchanged.
set -eu
umask 077
here=$(CDPATH='' cd "$(dirname "$0")" && pwd)
test "$(deep --version)" = "deep 0.1.0-alpha.1" || { echo 'Use deep 0.1.0-alpha.1 on PATH.' >&2; exit 1; }
deep doctor
work=$(mktemp -d "$here/run.XXXXXXXX")
printf 'Working in %s\n' "$work"
cp "$here/tools.sd" "$work/"
cd "$work"
deep tools
deep tools --check
deep check main.sd --json
deep verify main.sd --json > proof.json
deep build main.sd --release -o editor
