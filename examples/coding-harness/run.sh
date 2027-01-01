#!/bin/sh
set -eu
case "$*" in
    "") driver=replay.py ;;
    --ollama) driver=live.py ;;
    *) echo 'Usage: sh run.sh [--ollama]' >&2; exit 2 ;;
esac
. "$(dirname "$0")/prepare.sh"
cp "$here/verify.py" "$here/replay.py" "$here/live.py" .
python3 -B "$driver"
