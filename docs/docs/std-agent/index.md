# std.agent

Models, policies, verification and bounded tool calls.

```sd
import std.agent
```

[Related guide](https://superdeep-lang.org/docs/verified-edits/) · [Module source](https://github.com/superdeep-lang/superdeep/blob/v0.1.0-alpha.1/std/agent.sd)

## Model

```sd
pub trait Model {
    fn next(inout self, transcript: str, remaining_ms: int) -> Result[str, str]
}
```

## Policy

```sd
pub trait Policy {
    fn allow(self, name: str, arguments: str) -> bool
}
```

## Limits

```sd
pub struct Limits { turns: int, bytes: int, timeout_ms: int }
```

## Outcome

```sd
pub struct Outcome { answer: str, turns: int, transcript: str }
```

## Allow

```sd
pub struct Allow { names: str }
```

## Policy for Allow.allow

```sd
pub fn allow(self, name: str, arguments: str) -> bool
```

## defaults

```sd
pub fn defaults() -> Limits
```

## LocalModel

```sd
pub struct LocalModel { url: str, ca: str }
```

## Model for LocalModel.next

```sd
pub fn next(inout self, transcript: str, remaining_ms: int) -> Result[str, str]
```

## Verifier

A rejected proposal can be repaired. Verifier failure stops the session. The verifier sees only the proposed action, never the entire conversation.

```sd
pub trait Verifier {
    fn review(self, proposal: str, remaining_ms: int) -> Result[toolkit.Verdict, str]
}
```

## LocalVerifier

```sd
pub struct LocalVerifier { port: int }
```

## Verifier for LocalVerifier.review

```sd
pub fn review(self, proposal: str, remaining_ms: int) -> Result[toolkit.Verdict, str]
```

## run

```sd
pub fn run[M: Model, R: toolkit.Runner, P: Policy](inout model: M, r: R, kit: toolkit.Kit, p: P, goal: str, budget: Limits) -> Result[Outcome, str]
```

## repair

```sd
pub fn repair[M: Model, R: toolkit.Runner, P: Policy, V: Verifier](inout model: M, r: R, kit: toolkit.Kit, p: P, goal: str, budget: Limits, verifier: V, target: str, attempts: int) -> Result[Outcome, str]
```

## Stdio

A separate controller can supply one action per line and observe results immediately. EOF before the final action is incomplete.

```sd
pub struct Stdio { started: bool, input: io.BufReader }
```

## Model for Stdio.next

```sd
pub fn next(inout self, transcript: str, remaining_ms: int) -> Result[str, str]
```

## interactive

```sd
pub fn interactive[R: toolkit.Runner](r: R, kit: toolkit.Kit, names: str, goal: str) -> Result[str, str]
```
