# Model checking and reproducible failures

Run `deep run tests/step35.sd` for the model controls and
`python3 -B tests/step35.py target/release/deep` for independent process
replays. The latter creates disposable copies, introduces a stale read,
pins the protected suite and original failing snapshot, then runs the QA
CLI against unchanged, zero-delivery, corrected and edited-test variants. Inspect
`build/step35/manifest.json` for SHA-256 identities, the exact fault
plan, raw observation digests and elapsed times. The controls are authored
in this repository. They do not estimate field error rates, represent
reviewer-held examples or measure an agent's repair cost.

## What a verdict means

- `std.model.check` samples seeded paths. A successful sample is never a
  proof. `model.schedule` accepts a named, versioned plan of up to 256
  action IDs, inputs and injected faults. Reset and step must be deterministic
  and side-effect free outside the machine. The saved input keeps the full plan.
  The runner captures the first failure, including failures before the
  final action. Shrinking starts with the observed prefix and accepts
  only fully enabled candidates ending at that rule. A corrected
  implementation must finish the full plan and its reduced witness.
  Disabled actions or a different failing rule invalidate the comparison. A passing replay still needs the full suite.
- `std.explore.exhaust` uses exact byte equality and breadth-first traversal
  in numeric action order. A deterministic Graph must encode *all* relevant
  state in canonical bytes and supply the full action domain. A violation
  returns a shortest safety witness among discovered paths. A proof covers
  only the named, closed model. A required target is existential.
- `pending` means a continuing obligation. A reachable pending deadlock or
  infinite pending cycle fails progress. Fairness -1 admits every cycle.
  A nonnegative action is weakly fair. If continuously enabled, it must
  eventually be taken. The checker searches the pending subgraph with
  one extra bit for a taken or disabled fair action. It checks each anchor,
  so use small models. A progress witness has a prefix and repeating cycle.
- `Limits` bounds depth, retained states, logical byte charges and elapsed
  milliseconds. Byte charges include model keys and conservative fixed
  charges for node, index, edges and progress scratch space. This is not
  an RSS cap. Deadlines are cooperative between callbacks. Exhaustion is
  inconclusive. Invalid configuration or intervals are infrastructure
  errors. A crashing callback fails the surrounding QA process.
- `linearize` searches sequentializations of up to 60 completed calls,
  respecting finish ≤ begin. Timestamps must share one clock. Overlapping
  calls may reorder. `refines` checks a supplied sequential observation
  trace directly. Neither claims arbitrary implementation equivalence.
- `sim.scheduler` uses caller-selected event IDs, delayed delivery,
  partitions, duplicates, loss, virtual time and named file replacements.
  Crash loses unsynced writes and in-flight work. The clock and network
  partitions survive. A prefix persist models a torn replacement. Real
  loopback and WAL recovery need their own process-level tests.
