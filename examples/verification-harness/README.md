# Build a verification harness

Keep a contract under the reviewer's control while an agent changes the
function body. This sample checks a Superdeep function that clamps a signed
integer to 0 through 100 and preserves values already in range.

## 1. Prepare

Use Superdeep 0.1.0-alpha.1 and Clang. From the matching compiler kit
directory, run `export PATH="$PWD/bin:$PATH"` for this terminal. Change
into the extracted verification-harness directory.

## 2. Verify both proposals

Run `sh run.sh`. This offline example needs no model, Python or server.
It builds a tool host in a fresh run.* directory, then supplies a scripted
sequence to the compiled agent. The host permits only inspect and propose.

First, returning n unchanged fails to prove the full contract. Next, the
corrected body handles both boundaries. The compiler verifies it. The
review.sd program checks both reports and the four-turn session. Neither
proposal is executed or installed. Only the stated contract is proven.

Inspect observations.jsonl in the printed work directory for the raw
compiler evidence. Keep it private because it contains local paths.
The separate proof.json covers the host. Each candidate report requires
at least one project proof.

## 3. Add a challenge

Add an always-zero proposal to the fixture in run.sh and teach review.sd
to expect the extra rejection. It should fail to preserve 42. Keep the
contract in tools.sd and the original proposals unchanged. The reference
accepts only a small expression and control-flow vocabulary.
