# std.agent

Models, policies, verification and bounded tool calls.

```sd
import std.agent
```

[Related guide](https://superdeep-lang.org/docs/verified-edits/) · [Module source](https://github.com/superdeep-lang/superdeep/blob/v0.1.0-alpha.1/std/agent.sd)

[Run a working example](#working-example)

## Model

Implement the next action given the transcript and remaining time.

```sd
pub trait Model {
    fn next(inout self, transcript: str, remaining_ms: int) -> Result[str, str]
}
```

## Policy

Decide whether a tool may run with the proposed arguments.

```sd
pub trait Policy {
    fn allow(self, name: str, arguments: str) -> bool
}
```

## Limits

Limit the number of turns, transcript bytes and elapsed milliseconds.

```sd
pub struct Limits { turns: int, bytes: int, timeout_ms: int }
```

## Outcome

Inspect the resulting answer, turn count and conversation transcript.

```sd
pub struct Outcome { answer: str, turns: int, transcript: str }
```

## Allow

Hold a comma-separated list of permitted tool names.

```sd
pub struct Allow { names: str }
```

## Policy for Allow.allow

Match the complete tool name. Use a custom policy when argument values also matter.

```sd
pub fn allow(self, name: str, arguments: str) -> bool
```

## defaults

Start with 32 turns, 1 MiB and 60 seconds. Reduce the limits for short tasks.

```sd
pub fn defaults() -> Limits
```

## LocalModel

Configure an HTTP model endpoint and its certificate authority file.

```sd
pub struct LocalModel { url: str, ca: str }
```

## Model for LocalModel.next

Request the next action from the configured model within the remaining budget.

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

Identify the port of an independent local proposal reviewer.

```sd
pub struct LocalVerifier { port: int }
```

## Verifier for LocalVerifier.review

Submit one proposal and return its verdict or a communication error.

```sd
pub fn review(self, proposal: str, remaining_ms: int) -> Result[toolkit.Verdict, str]
```

## run

Drive a bounded conversation and check proposed tool calls against the policy before invoking the runner.

```sd
pub fn run[M: Model, R: toolkit.Runner, P: Policy](inout model: M, r: R, kit: toolkit.Kit, p: P, goal: str, budget: Limits) -> Result[Outcome, str]
```

## repair

Ask for changes with a bounded number of attempts and have the supplied verifier review the result.

```sd
pub fn repair[M: Model, R: toolkit.Runner, P: Policy, V: Verifier](inout model: M, r: R, kit: toolkit.Kit, p: P, goal: str, budget: Limits, verifier: V, target: str, attempts: int) -> Result[Outcome, str]
```

## Stdio

A separate controller can supply one action per line and observe results immediately. EOF before the final action is incomplete.

```sd
pub struct Stdio { started: bool, input: io.BufReader }
```

## Model for Stdio.next

Exchange a transcript and the next action through standard I/O.

```sd
pub fn next(inout self, transcript: str, remaining_ms: int) -> Result[str, str]
```

## interactive

Start a terminal session restricted to the specified tools and goal.

```sd
pub fn interactive[R: toolkit.Runner](r: R, kit: toolkit.Kit, names: str, goal: str) -> Result[str, str]
```

## Working example

A name policy limits the available tools. The caller must still validate arguments. The turn budget is separate from model token limits.

[Download example.sd](https://superdeep-lang.org/docs/std-agent/example.sd) · [Related tutorial](https://superdeep-lang.org/docs/app-editor/)

```sd
import std.agent

fn main() {
    let policy = agent.Allow("lookup,quote")
    assert(policy.allow("lookup", "{}"))
    assert(not policy.allow("look", "{}"))
    let limits = agent.defaults()
    println(limits.turns)
}
```

Run `deep run example.sd --release` in a fresh directory. Expect `32`.
