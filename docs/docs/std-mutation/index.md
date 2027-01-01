# std.mutation

Evaluate whether tests detect deliberate changes.

```sd
import std.mutation
```

[Related guide](https://superdeep-lang.org/docs/qa/) · [Module source](https://github.com/superdeep-lang/superdeep/blob/v0.1.0-alpha.1/std/mutation.sd)

## Site

Lexical spans come from the compiler that loaded the candidate. Operate on complete tokens in function bodies, never on comments or string data.

```sd
pub struct Site {
    function: str, line: int, column: int, operator: str,
    start: int, end: int, before: str, after: str
}
```

## sites

Find candidate edits in the selected source spans, optionally filtered by mutation kind.

```sd
pub fn sites(src: str, spans: Vec[int], only: str) -> Vec[Site]
```

## apply

Produce a modified source string by applying the selected site to the original text.

```sd
pub fn apply(src: str, site: Site) -> str
```
