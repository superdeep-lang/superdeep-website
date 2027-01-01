---
name: superdeep
description: Build, check, test and verify Superdeep .sd projects, browser games, CLI tools, MCP tools and A2A operations with deep 0.1.0-alpha.1.
---

# Superdeep 0.1.0-alpha.1

Check `deep --version` and `deep doctor --json` first. For a browser game use
`deep doctor --game --json`. Use the matching toolchain. If it is absent,
ask before installing. Never change global settings or publish for a local task.
Use an empty project folder or a new copy. Keep the original, including tests.

## A playable browser game

Start with `deep init flight --game` and enter flight, or use the supplied
starter. Run `deep game` to check, verify, test and compile a standalone
play.html. Open it locally. Edit orbit.sd for rules and game.html for
controls and Canvas rendering. Preserve the two @@ placeholders, the
exported signatures and the original mode. Never hand-edit play.html.

For Orbit Shift, score_run(level, trace) checks the lane at each crossing.
A level has eight lanes. A trace can be partial. 0 is high and 1 is low.
The original level 01101001 scores 5 on 01110000. A win needs six.
Add a regression for the new behavior and a case that stays unchanged.
Run `deep game` again. Check start, controls, scoring and restart if a
browser is available. Return play.html and the controls.

## A tool agents can call

Start with `deep init toolkit --agent` and enter toolkit, or use the supplied
starter. Edit tools.sd. A public, concrete, synchronous function generates
a CLI command, MCP tool and A2A operation. Use int, bool, str or flat records.
Use Result[T, str] for recoverable errors. Keep helpers private.

    deep fmt tools.sd
    deep tools
    deep tools --check
    deep check main.sd --json
    deep verify main.sd --json --min-proofs 1
    deep test main.sd --release --json
    deep build main.sd --release -o tool
    ./tool quota --requested 125 --json

The starter returns {"value":100}. Keep quota and add your operation.
Exercise the actual new command on normal and boundary inputs. Inspect
`./tool schema NAME` and `deep guide mcp`. Only start services on request.

## Editing .sd files

Use let for immutable bindings, var for changes, exclusive upper bounds in
0..n, and inout at both ends of a mutable argument. Use verified fn with
requires and ensures for explicit claims. Use fn test_NAME() with assert.
For a regular program use deep fmt, deep check, deep verify, deep test and
deep run on the entry file. Use `deep describe FILE.sd --json` for signatures.
For Wasm, public int results are BigInt. Keep I/O in the browser adapter.

Fix the first diagnostic and inspect each unresolved obligation. Keep checks
enabled. A proof of bounds alone cannot show the requested behavior. Report
what was proven, what ran, and what you could not test. This alpha is for
local experiments only. Do not use sensitive data.
