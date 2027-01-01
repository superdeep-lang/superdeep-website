# std.explore

Explore finite graphs, schedules and refinement checks.

```sd
import std.explore
```

[Related guide](https://superdeep-lang.org/docs/model-checking/) · [Module source](https://github.com/superdeep-lang/superdeep/blob/v0.1.0-alpha.1/std/explore.sd)

[Run a working example](#working-example)

## Graph

Define the initial state, transitions, targets and violations of a finite model.

```sd
pub trait Graph {
    fn initial(self) -> str
    fn edge(self, state: str, action: int) -> Option[str]
    fn violation(self, state: str) -> str
    fn target(self, state: str) -> bool
    fn pending(self, state: str) -> bool
}
```

## Limits

Bound exploration by depth, state count, memory and time.

```sd
pub struct Limits { depth: int, states: int, bytes: int, ms: int }
```

## Policy

Choose the action count, target requirement, progress checks and fairness policy.

```sd
pub struct Policy { name: str, actions: int, require_target: bool, progress: bool, fair: int }
```

## Report

Inspect the search result and recorded evidence. Check for exhausted limits before interpreting a pass.

```sd
pub struct Report {
    model: str, status: str, reason: str, states: int, transitions: int,
    reached: bool, path: str, cycle: str, retained: int
}
```

## exhaust

Explore reachable states breadth first under the supplied limits.

```sd
pub fn exhaust[M: Graph](m: M, policy: Policy, cap: Limits) -> Report
```

## strong

Run the graph search with its strong fairness check enabled.

```sd
pub fn strong[M: Graph](m: M, policy: Policy, cap: Limits) -> Report
```

## Call

Real-time histories of completed calls. A spec accepts an observed reply by returning the successor abstract state. None rejects it.

```sd
pub struct Call { begin: int, finish: int, request: str, reply: str }
```

## Spec

Specify the initial state and legal transitions of a sequential reference model.

```sd
pub trait Spec {
    fn initial(self) -> str
    fn apply(self, state: str, request: str, reply: str) -> Option[str]
}
```

## refines

Replay calls in the given order and check compatibility with the specification.

```sd
pub fn refines[M: Spec](spec: M, trace: Vec[Call]) -> bool
```

## linearize

Search for a legal sequential ordering of the recorded calls within the given bounds.

```sd
pub fn linearize[M: Spec](spec: M, calls: Vec[Call], cap: Limits) -> Report
```

## Observation

Every concrete step carries the observed abstract state. An explicitly silent step must preserve it. Reject incomplete and empty traces.

```sd
pub struct Observation { call: Call, before: str, after: str, silent: bool }
```

## refinement

Check recorded observations against the reference specification. Empty traces fail.

```sd
pub fn refinement[M: Spec](spec: M, trace: Vec[Observation]) -> bool
```

## Working example

Enumerate both states of a switch and check that the on state is reachable. The verdict applies to this finite graph and its stated policy.

[Download example.sd](https://superdeep-lang.org/docs/std-explore/example.sd) · [Related tutorial](https://superdeep-lang.org/docs/model-checking/)

```sd
import std.explore

pub struct Switch { start: str }

impl explore.Graph for Switch {
    pub fn initial(self) -> str { return self.start }
    pub fn edge(self, state: str, action: int) -> Option[str] {
        if state == "off" { return Option.Some("on") }
        return Option.Some("off")
    }
    pub fn violation(self, state: str) -> str {
        if state != "off" and state != "on" { return "invalid" }
        return ""
    }
    pub fn target(self, state: str) -> bool { return state == "on" }
    pub fn pending(self, state: str) -> bool { return false }
}

fn main() {
    let policy = explore.Policy("switch", 1, true, false, -1)
    let limits = explore.Limits(4, 8, 100000, 5000)
    let report = explore.exhaust(Switch("off"), policy, limits)
    assert(report.reached and report.states == 2)
    println(report.status)
}
```

Run `deep run example.sd --release` in a fresh directory. Expect `proved`.
