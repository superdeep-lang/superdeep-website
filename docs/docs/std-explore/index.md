# std.explore

Explore finite graphs, schedules and refinement checks.

```sd
import std.explore
```

[Related guide](https://superdeep-lang.org/docs/model-checking/) · [Module source](https://github.com/superdeep-lang/superdeep/blob/v0.1.0-alpha.1/std/explore.sd)

## Graph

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

```sd
pub struct Limits { depth: int, states: int, bytes: int, ms: int }
```

## Policy

```sd
pub struct Policy { name: str, actions: int, require_target: bool, progress: bool, fair: int }
```

## Report

```sd
pub struct Report {
    model: str, status: str, reason: str, states: int, transitions: int,
    reached: bool, path: str, cycle: str, retained: int
}
```

## exhaust

```sd
pub fn exhaust[M: Graph](m: M, policy: Policy, cap: Limits) -> Report
```

## strong

```sd
pub fn strong[M: Graph](m: M, policy: Policy, cap: Limits) -> Report
```

## Call

Real-time histories of completed calls. A spec accepts an observed reply by returning the successor abstract state. None rejects it.

```sd
pub struct Call { begin: int, finish: int, request: str, reply: str }
```

## Spec

```sd
pub trait Spec {
    fn initial(self) -> str
    fn apply(self, state: str, request: str, reply: str) -> Option[str]
}
```

## refines

```sd
pub fn refines[M: Spec](spec: M, trace: Vec[Call]) -> bool
```

## linearize

```sd
pub fn linearize[M: Spec](spec: M, calls: Vec[Call], cap: Limits) -> Report
```

## Observation

Every concrete step carries the observed abstract state. An explicitly silent step must preserve it. Reject incomplete and empty traces.

```sd
pub struct Observation { call: Call, before: str, after: str, silent: bool }
```

## refinement

```sd
pub fn refinement[M: Spec](spec: M, trace: Vec[Observation]) -> bool
```
