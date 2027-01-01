# JSON in Superdeep

[The parser](https://superdeep-lang.org/docs/std-json/) is written in Superdeep and ships with the compiler. Import `std.json` to parse a UTF-8 byte string. Token zero is the root of every valid document.

```text
import std.json

fn main() {
    let result = json.parse("{\"items\":[{\"amount\":42}]}")
    match move(result) {
        Err(message) => { println(message) }
        Ok(doc) => {
            let items = as_Some(json.get(doc, 0, "items"))
            let first = as_Some(json.at(doc, items, 0))
            let amount = as_Some(json.get(doc, first, "amount"))
            println(as_Some(json.integer(doc, amount)))
        }
    }
}
```

This prints `42`. The example uses checked projections because it supplies its own input. For external data, handle missing fields with `match`, `is_None` or `?` in an Option-returning function. The [transaction reader](https://github.com/superdeep-lang/superdeep/blob/v0.1.0-alpha.1/bench/transactions.sd) checks field types and rejects amounts that would overflow the sum.

## API

`json.parse(text)` returns `Result[json.Doc,str]`. Use `match move(result)` or `as_Ok(move(result))` after checking success. A document owns the input reference and one flat, growable vector of tokens. Treat its fields as read-only and keep token indices with their originating document.

| Expression | Return value |
|---|---|
| `json.kind(doc, id)` | `Option[json.Kind]` with Object, Array, String, Number, True, False or Null |
| `json.size(doc, id)` | Number of array elements or object members as `Option[int]` |
| `json.get(doc, id, key)` | Token index of the first matching decoded key’s value as `Option[int]` |
| `json.at(doc, id, i)` | Token index of the zero-based array element as `Option[int]` |
| `json.raw(doc, id)` | Original token span including delimiters as `Option[str]` |
| `json.string(doc, id)` | Decoded UTF-8 contents as `Option[str]` |
| `json.integer(doc, id)` | Signed 64-bit integer literal as `Option[int]` |
| `json.number(doc, id)` | Finite binary64 conversion as `Option[float]` |
| `json.boolean(doc, id)` | `Option[bool]` |
| `json.is_null(doc, id)` | Boolean, false for invalid indices |

Optional queries return `None` for an invalid index, a missing member, a type mismatch or an unsupported conversion. Integers with decimal points or exponents require `number`. Valid numbers outside binary64 range remain available through `raw`. Floating-point conversion may round or underflow to zero.

## Validation and cost

The parser accepts one RFC 8259 value with optional JSON whitespace. It checks number grammar, escapes, raw UTF-8 and control bytes. It rejects a byte-order mark, unpaired UTF-16 surrogate escapes, trailing data and nesting beyond 128 containers. A valid surrogate pair decodes to one Unicode scalar. Duplicate keys are retained in source order. Key comparisons use decoded UTF-8 bytes without normalization.

An initial byte scan counts structural punctuation, bytes requiring escape or UTF-8 validation, all controls, and forbidden controls. For ASCII documents without escapes, the parser uses `find_byte` to jump to closing quotes even in indented input. Each tab, CR or LF consumed between tokens subtracts one from the control count. Any remainder means a string contained a raw control, so parsing fails. Eligible targets use the compiler’s shared SIMD lookup tables. Punctuation inside strings affects the capacity estimate only. The grammar pass validates and adds tokens in preorder. Each token records its source span and the index after its subtree. Object lookup and array indexing walk preceding siblings, skipping their descendants. Size lookup takes constant time.

Parsing needs storage proportional to the input and token count. Each token occupies a slot in the vector without a separate heap object. Raw spans and unescaped strings share the input, so a small retained result can keep the entire source alive. Escaped strings allocate when decoded. Ordinary short decimals convert directly from the span. The [fallback](https://superdeep-lang.org/docs/compiler/#decimal-conversion) uses a NUL-terminated stack copy for spans shorter than 64 bytes and a temporary heap buffer for longer spans. Dropping the document releases the tape and its input reference, including on error paths.

## Call from Python or C

The [demo](https://github.com/superdeep-lang/superdeep/blob/v0.1.0-alpha.1/bench/transactions.sd) reads newline-delimited JSON and exports `sum_active`. Each row needs a Boolean `active` and a nonnegative signed integer `amount`. The result is the sum for active rows, or −1 for malformed input, a missing or invalid field, an empty row or overflow. Empty input sums to zero. A final newline is optional.

The CLI opens the input once. With multiple workers and a stable regular file of at least 8 MiB, it uses [stream.parts](https://github.com/superdeep-lang/superdeep/blob/v0.1.0-alpha.1/apps/stream.sd) to split at line boundaries. Each worker computes a checked subtotal. The caller also checks for overflow when merging. Smaller inputs, nonregular files and `--workers 1` use a single read. The exported in-memory function stays serial.

```sh
mkdir -p build/native
case "$(uname)" in
  Darwin) ext=dylib ;;
  Linux) ext=so ;;
esac
deep build bench/transactions.sd --lib --release -o "build/native/libtransactions.$ext"
deep bind bench/transactions.sd --c -o build/native/transactions.h
deep bind bench/transactions.sd --python -o build/native/transactions.py
PYTHONPATH=build/native python3 - <<'PY'
from transactions import sum_active
rows = b'{"active":true,"amount":42}\n{"active":false,"amount":7}\n'
assert sum_active(rows) == 42
PY
```

See the [C caller](https://github.com/superdeep-lang/superdeep/blob/v0.1.0-alpha.1/tests/ffi/caller_json.c), [Python caller](https://github.com/superdeep-lang/superdeep/blob/v0.1.0-alpha.1/tests/ffi/caller_json.py), [parser tests](https://github.com/superdeep-lang/superdeep/blob/v0.1.0-alpha.1/tests/json.sd), [seeded Python comparisons](https://github.com/superdeep-lang/superdeep/blob/v0.1.0-alpha.1/tests/ffi/json_oracle.py).

## Bounded parsing

`json.parse_limited(text, max_bytes, max_tokens)` returns `Result[Doc,str]`.
Each value including a container uses one token. Each object key also
uses one, so `{"a":[0]}` needs four. A byte limit below the input length,
a token limit below one or exhausted capacity returns `Err`. The parser
limits the initial reservation to 65,536 tokens and grows on demand.
`json.parse` uses the input byte length for both budgets.
