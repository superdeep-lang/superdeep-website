# std.regex

Compile byte patterns and find matches.

```sd
import std.regex
```

[Related guide](https://superdeep-lang.org/docs/regex/) · [Module source](https://github.com/superdeep-lang/superdeep/blob/v0.1.0-alpha.1/std/regex.sd)

[Run a working example](#working-example)

## Span

Byte-oriented regular expressions. Postorder Thompson fragments let the matcher propagate epsilon transitions without recursion or a backtrack stack.

```sd
pub struct Span { start: int, end: int }
```

## Op

Identify the operation performed by a compiled matching state.

```sd
pub enum Op { Byte, Set, Dot, Begin, End, Empty, Join, Split, Star, Plus, Maybe }
```

## State

Describe one state in the compiled byte-pattern matcher.

```sd
pub struct State { op: Op, left: int, right: int }
```

## Regex

Hold the compiled pattern for reuse across input strings.

```sd
pub struct Regex { code: Vec[State], forward: Vec[State], start: int, masks: Vec[int], required: str, literal: bool,
    needles: Vec[str], first: int, count: int, exact: bool, a: int, b: int, c: int, d: int }
```

## compile

Compile a byte pattern and handle invalid syntax before searching.

```sd
pub fn compile(pattern: str) -> Result[Regex, str]
```

## compile_limited

Compile a pattern subject to an explicit byte limit.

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

Test whether the compiled expression matches anywhere in the input.

```sd
pub fn is_match(self, text: str) -> bool
```

## Regex.find

Return the byte span of a match or None when absent.

```sd
pub fn find(self, text: str) -> Option[Span]
```

## Regex.find_all

Collect the matching spans so the caller can inspect their byte offsets.

```sd
pub fn find_all(self, text: str) -> Vec[Span]
```

## count_lines

Count input lines that match the given compiled pattern.

```sd
pub fn count_lines(r: Regex, text: str) -> int
```

## Working example

Compile a byte pattern once and reuse it across strings. Handle an invalid pattern before accessing the matcher.

[Download example.sd](https://superdeep-lang.org/docs/std-regex/example.sd) · [Related tutorial](https://superdeep-lang.org/docs/language/)

```sd
import std.regex

fn main() {
    let word = as_Ok(regex.compile("cat"))
    assert(word.is_match("a cat"))
    assert(not word.is_match("dog"))
    println("match")
}
```

Run `deep run example.sd --release` in a fresh directory. Expect `match`.
