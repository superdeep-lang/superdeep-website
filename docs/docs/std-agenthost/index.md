# std.agenthost

Run or serve generated agent tools.

```sd
import std.agenthost
```

[Related guide](https://superdeep-lang.org/docs/agent-tools/) · [Module source](https://github.com/superdeep-lang/superdeep/blob/v0.1.0-alpha.1/std/agenthost.sd)

## run

```sd
pub fn run[R: toolkit.Runner](r: R, kit: toolkit.Kit) -> int
```

## serve

```sd
pub async fn serve[R: toolkit.Runner](r: R, kit: toolkit.Kit) -> int
```
