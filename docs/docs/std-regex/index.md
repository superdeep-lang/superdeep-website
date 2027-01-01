# std.regex

Compile byte patterns and find matches.

```sd
import std.regex
```

[Related guide](https://superdeep-lang.org/docs/regex/) · [Module source](https://github.com/superdeep-lang/superdeep/blob/v0.1.0-alpha.1/std/regex.sd)

## Span

Byte-oriented regular expressions. Postorder Thompson fragments let the matcher propagate epsilon transitions without recursion or a backtrack stack.

```sd
pub struct Span { start: int, end: int }
```

## Op

```sd
pub enum Op { Byte, Set, Dot, Begin, End, Empty, Join, Split, Star, Plus, Maybe }
```

## State

```sd
pub struct State { op: Op, left: int, right: int }
```

## Regex

```sd
pub struct Regex { code: Vec[State], forward: Vec[State], start: int, masks: Vec[int], required: str, literal: bool,
    needles: Vec[str], first: int, count: int, exact: bool, a: int, b: int, c: int, d: int }
```

## compile

```sd
pub fn compile(pattern: str) -> Result[Regex, str]
```

## compile_limited

```sd
pub fn compile_limited(pattern: str, max_bytes: int) -> Result[Regex, str]
```

## exact_line

Only complete alternatives confined to one record can bypass the NFA.

```sd
pub fn exact_line(r: Regex) -> bool
```

## candidate

A miss rules out all matches in the remaining bytes, even across a batch.

```sd
pub fn candidate(r: Regex, text: str, start: int) -> int
```

## Regex.matches_line

Check a candidate line in place, preserving line-relative anchors.

```sd
pub fn matches_line(self, text: str, start: int, end: int) -> bool
```

## Regex.is_match_limited

Bound the state-by-position grid without overflowing a product.

```sd
pub fn is_match_limited(self, text: str, max_cells: int) -> Result[bool, str]
```

## Regex.is_match

```sd
pub fn is_match(self, text: str) -> bool
```

## Regex.find

```sd
pub fn find(self, text: str) -> Option[Span]
```

## Regex.find_all

```sd
pub fn find_all(self, text: str) -> Vec[Span]
```

## count_lines

```sd
pub fn count_lines(r: Regex, text: str) -> int
```
