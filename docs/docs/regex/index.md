# Searching bytes with std.regex

Compile once and reuse the result. Offsets count **bytes**, including on UTF-8 input. A span covers the half-open range `[start, end)`. The [module](https://superdeep-lang.org/docs/std-regex/) is written in Superdeep.

```text
import std.regex

fn main() {
    let text = "status=200 status=503"
    match regex.compile("status=5\\d\\d") {
        Err(message) => { println(message) }
        Ok(r) => {
            println(r.is_match(text))
            match r.find(text) {
                Some(span) => { println(text[span.start..span.end]) }
                None => { println("no errors") }
            }
            let spans = r.find_all(text)
            for span in spans { println(span.start, span.end) }
        }
    }
}
```

The program prints `true`, `status=503` and `11 21` on separate lines. Superdeep string literals need a doubled backslash to pass one backslash to the regex parser.

| Call | Result |
|---|---|
| `regex.compile(pattern)` | `Result[regex.Regex, str]` with an error for invalid ranges, unmatched delimiters, unsupported escapes, invalid repeats or nesting beyond 128 groups |
| `regex.count_lines(r, text)` | Number of matching LF-delimited records including a final unterminated record |
| `r.is_match(text)` | Whether any substring matches |
| `r.find(text)` | `Option[regex.Span]` for the first match |
| `r.find_all(text)` | A `Vec[regex.Span]` of non-overlapping matches in order |

## Syntax and priority

- Literal bytes match themselves. A dot matches any byte except LF. `^` matches the start. `$` matches the end or the position before a single final LF.
- `(...)` groups without returning capture data. Concatenation binds more tightly than `|`. Ordered alternatives try the left branch first. For example `a|aa` matches one byte at the start of `aa`.
- Greedy `*`, `+` and `?` apply to the preceding atom or group. A repeated group can contain an empty alternative. An empty iteration exits its loop.
- Classes support ranges, unions and negation, for example `[a-z0-9_]` and `[^/]+`. Place a literal hyphen first or last, or escape it. A closing bracket in first position is literal.
- `\d`, `\w` and `\s` match ASCII digits, ASCII letters/digits/underscore, and space or bytes 9–13. Uppercase forms negate them. `\n`, `\r`, `\t`, `\\` and escaped punctuation denote literal bytes.
- Empty patterns and alternatives are valid. After an empty match, `find_all` allows a consuming alternative at that offset, then advances. For `|a` on `a` the spans are (0,0), (0,1) and (1,1).
- There are no backreferences, lookarounds, Unicode character categories, lazy quantifiers, flags or counted repetitions. Braces are literal. Quantifiers apply to bytes, so group a multi-byte UTF-8 literal to repeat the entire sequence.

## Search a file

```sh
mkdir -p build
deep build apps/sgrep.sd --release -o build/sgrep
printf 'OK 200\nWARN 502\nERROR 503\n' | build/sgrep -E '^(WARN|ERROR) 5[0-9][0-9]$' -
printf 'OK 200\nWARN 502\n' | build/sgrep -c -E '5\d\d' -
```

The default mode searches fixed strings. `-E` selects this module's syntax, a subset with different rules from POSIX extended regex. `-c` counts matching lines. `--` ends option parsing. Supply one or more patterns followed by a path or `-` for stdin. A line is emitted once if any pattern matches. The matcher sees the bytes before LF, including any CR. Exit codes are 0 for matches, 1 for no matches and 2 for invalid arguments, pattern errors or I/O errors. File workers preserve line order.

## Time and memory bounds

Compilation emits Thompson fragments in postorder. Each byte class uses four 64-bit masks. The compiler also retains a mandatory literal when it can prove one. For example `code=5[0-9]+` requires `code=5`. For alternatives like `foo|bar` it retains up to eight branch literals when every branch contributes a requirement. A SIMD pass scans 32 candidate offsets at a time. For two literals of at least two bytes each it tests both leading pairs, including pairs crossing vector boundaries. It confirms the full literals after each hit. With no mandatory literal, the initial epsilon closure supplies possible start bytes, conservatively widened into at most two ranges. Nullable paths disable start filtering. `find_from` uses the runtime SIMD candidate scan and `find_byte` handles single bytes. A failed prefilter skips the entire input. For one regex, sgrep also skips complete lines between candidates before checking the full candidate line. Complete literal alternatives that cannot contain LF bypass the line NFA. Other candidate records use offsets into the batch, preserving line-relative anchors. Several patterns share the line reader and are tested individually.

For **n** bytes and **m** instructions, the full matcher takes **O((n + 1) m)** time. For a Boolean query, the compiler links the fragments into a forward NFA. The matcher starts a new path at each byte boundary and visits only active states. A per-state position mark prevents a second visit at the same boundary, even through empty loops. It stops at the first accepting state.

For single-pattern `sgrep -c -E`, `count_lines` caches the forward
machine's subsets within each worker and input batch. Each uncached
transition follows epsilon edges once per reachable instruction and adds
the unanchored restart. The cache holds up to 64 subsets for programs
of at most 62 instructions, with at most 32 KiB of 16-bit transition
entries. A 65th subset disables caching for that batch. The NFA replays
the current line once. Anchored and larger programs use the NFA directly.
The fixed limits preserve linear scanning for a fixed pattern. Ordered
span queries and the explicit work budget keep their original semantics.

Span queries need the winning path. They work backwards from the end of the input. At each position, one pass resolves ordered choices from the children and one wires continuations from the parent. Consuming transitions read the row for the next byte. The two passes visit each state once, regardless of how many paths reach it. Each state records its preferred outcome and an alternative that must consume input. This distinguishes an empty match from failure and avoids following an epsilon cycle.

`is_match` and `find` use O(m) scratch storage. `find_all` retains up to one candidate per byte boundary for a final forward selection, so it uses O(m + n) space including results. It never restarts a full suffix search after each match. Long, dense inputs with no selective literal can still cost substantial CPU. Limit both pattern and record sizes for untrusted workloads.

[Adversarial cases](https://github.com/superdeep-lang/superdeep/blob/v0.1.0-alpha.1/tests/regex.sd) include nested repetition with and without a useful literal, 25 optional atoms followed by 25 mandatory ones, and a long failed alternative at every start. The [differential tests](https://github.com/superdeep-lang/superdeep/blob/v0.1.0-alpha.1/tests/ffi/oracle9.py) compare matching, first spans and all spans with Python byte patterns.
[Additional randomized tests](https://github.com/superdeep-lang/superdeep/blob/v0.1.0-alpha.1/tests/ffi/regex12.py) cover 26,000 alternation and prefilter cases and 10,000 SIMD range searches including scalar tails.

## Work limits

`regex.compile_limited(pattern, max_bytes)` returns `Err` if the pattern
exceeds the byte limit. `r.is_match_limited(text, max_cells)` returns
`Result[bool,str]`. Allow at least the number of compiled states times
`len(text) + 1` cells. The check uses division to avoid overflow and
applies before fast paths. A successful search with no match returns
`Ok(false)`. Budget exhaustion returns `Err`. Choose limits for both
compilation and matching when accepting external patterns.
