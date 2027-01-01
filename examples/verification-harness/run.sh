#!/bin/sh
set -eu
. "$(dirname "$0")/prepare.sh"
export SDEEP_COMPILER="$(command -v deep)"
cp "$here/review.sd" .
./editor agent --allow inspect,propose "Repair cap" > observations.jsonl <<'ACTIONS'
{"id":"1","tool":"inspect","arguments":{}}
{"id":"2","tool":"propose","arguments":{"body":"return n"}}
{"id":"3","tool":"propose","arguments":{"body":"if n < 0 { return 0 } if n > 100 { return 100 } return n"}}
{"final":"Review the proof report from the last proposal."}
ACTIONS
deep check review.sd
deep run review.sd --release < observations.jsonl
