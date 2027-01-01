# Superdeep language reference

Save source files with the `.sd` extension. `deep` is the primary command and `superdeep` is an alias. Run `deep --help` for commands. An executable defines `fn main()` returning `void` or `int`. An integer return becomes the process status. Native executables have no Python dependency. A [shared library](https://superdeep-lang.org/docs/native/) instead exports public functions and may omit `main`.

## Math, fixed-width vectors and C imports

[Native math, SIMD and C imports](https://superdeep-lang.org/docs/simd-and-c/) covers `std.math`, `std.simd`, primitive vector types,
lane masks and reductions, and `extern "C"` declarations. Vectors use
width-masked shift counts and saturating float-to-integer vector conversion.
The scalar shift and conversion rules below still apply to scalar values.
See [the combined example](https://github.com/superdeep-lang/superdeep/blob/v0.1.0-alpha.1/tests/step30.sd) for a verified vector loop.

## Derives and interpolation

Place `@derive` before a concrete or generic struct or enum. Select
`Eq`, `Debug` and `Json` in any order without repeats.

```sd
@derive(Eq, Debug, Json)
struct Point { x: int, y: int }

@derive(Json, Eq, Debug)
enum Position { Unknown, Known(Point) }

fn main() {
    let p = Point(1, 2)
    let value = Position.Known(p)
    let encoded = value.to_json()
    assert(value == as_Ok(Position.from_json(encoded)))
    assert(is_Err(Point.from_json("{}")))
    assert(f"{{{p}}} total={p.x + p.y}" == "{Point(x=1, y=2)} total=3")
}
```

- `Eq` compares fields and active payloads recursively. Vector lengths and
  ordered elements must agree. Both `==` and `!=` borrow the operands.
  Scalar equality follows ordinary language rules.
- `Debug` adds `x.debug() -> str`. A variant prints as `Position.Known(Point(x=1, y=2))`.
  Debug strings are intended for people. Use `Json` for interchange.
- `Json` adds `x.to_json() -> str` and `Type.from_json(text: str) -> Result[Type, str]`.
  Struct keys follow declaration order on output and may arrive in any order.
  Every declared field is required. Extra keys are ignored. As in `json.get`,
  the first matching key wins. Invalid JSON, missing fields, wrong kinds,
  out-of-range integers and unknown variants produce `Err`. Use finite numbers
  and valid UTF-8 text. String controls, quotes and backslashes are escaped.
  The builder uses `std.bytes` and the reader uses `std.json`.
- Vectors use JSON arrays. All sums, including `Option` and `Result`, use a
  single-key object. For example, `{"Known":{"x":1,"y":2}}`, `{"None":null}`
  and `{"Some":{"Ok":3}}` preserve the tags unambiguously. Unit variants
  require `null`. Nested records must support the requested operation.
  Generic derives specialize at use. See [recursive generic examples](https://superdeep-lang.org/docs/collections-and-callbacks/#represent-a-tree).
- Interpolate a string, scalar or debug-capable value with `f"hello {name}"`.
  Each expression runs once from left to right. Use `{{` and `}}` for literal
  braces and the ordinary backslash escapes for text. A literal stays on one
  line. Both formatters preserve its spelling. The editor resolves calls
  inside holes and links derived methods to their attributes.

## Microbenchmarks

`deep bench [FILE.sd] [--filter SUBSTRING] [--rounds N] [--json] [--release]`
discovers non-generic `fn bench_*()` functions without parameters or a return
value. Omit the file for the project entry. The default is 31 timed calls,
with an allowed range of 1 to 100,000. Each selected function runs in a
separate process after compilation. The runner warms it once, then times
each call with a monotonic clock. Keep results observable with an assertion.
An empty function can be optimized away. Side effects persist between rounds.

```sd
fn bench_encode() {
    let text = f"batch={42}"
    assert(len(text) == 8)
}
fn main() { bench_encode() }
```

The report includes minimum, median and nearest-rank p95 nanoseconds and
operations per second based on the median. `--json` emits `benchmarks`,
`rounds` and `failed`. A failed function produces a nonzero exit after the
remaining benchmarks run. Program stdout is discarded.

See [packages](https://superdeep-lang.org/docs/packages/) for relative paths, transitive Git pins, offline
checking, conflict errors and `sdeep.lock` identity.

## Files and functions

```text
fn distance(x: float, y: float) -> float {
    return sqrt(x * x + y * y)
}

fn main() {
    println(distance(3.0, 4.0))
}
```

Each source file is a module. `import parser` loads a sibling `parser.sd`. A quoted relative path such as `import "lib/parser.sd"` also uses the file stem as the qualifier. Each canonical path loads once. Refer to exported declarations by their qualified name, such as `parser.expression` or `parser.Parser`. Declarations are private unless preceded by `pub`. Public signatures and public record fields may only name visible public types or type parameters. Public structs expose their fields and constructor. The built-in collection representations are opaque. The compiler collects signatures before checking bodies, so functions may refer to later definitions and recurse. See the [calculator](https://github.com/superdeep-lang/superdeep/blob/v0.1.0-alpha.1/examples/calc/main.sd) for a two-file example. [The core library](https://superdeep-lang.org/docs/std-core/) is included automatically. The entry module shares the prelude names.

Function parameter types are mandatory. Omitting the result type means `void`. A non-void function must return on every path. Loops alone do not establish that a return is guaranteed. A bare `return` ends a void function. It may end at a newline, a semicolon or a closing brace.

Identifiers use ASCII letters, underscores and digits and cannot start with a digit. `//` comments continue to the end of a line. A newline after a complete expression terminates it outside parentheses and brackets. Put a binary operator at the end of the previous line to continue an expression. A line beginning with a minus cannot silently extend the preceding binding. Semicolons can separate same-line statements.

## Values and mutation

| Type | Semantics |
|---|---|
| `int` or `i64` | Signed 64-bit integer. Decimal literals. Single quotes denote one byte as an integer. |
| `i32` | Signed 32-bit integer. |
| `u8`, `u16`, `u32`, `u64` | Unsigned integers with the stated storage width. |
| `f32` | Single precision. |
| `float` or `f64` | Double precision. Use `1.0` or `1e0` to distinguish a float from an integer. |
| `bool` | `true` and `false`. Conditions require a Boolean. |
| `str` or `bytes` | Immutable, length-delimited sequence of bytes. Source literals are UTF-8. Indexing gives an integer in 0 through 255. `s[lo..hi]` is a zero-copy, half-open byte slice. |
| `[T]` | Fixed-length buffer of scalars, strings, structs or enum values. Its length can be determined at runtime. |
| `Vec[T]` | Uniquely owned, growable sequence. |
| `SoA[T]` | Uniquely owned structure of arrays, with one contiguous scalar column per field of struct `T`. |
| `Map[K,V]` | Insertion-ordered table from `import std.map`. Integer and byte-string keys. |
| `Option[T]`, `Result[T,E]` | Prelude enums for optional values and recoverable errors. |
| `void` | Absence of a function result. |

String and byte escapes include `\xNN` (exactly two hexadecimal digits), `\n`, `\r`, `\t`, `\0`, `\\`, `\'` and `\"`. Strings can contain zero bytes. File paths containing zero bytes are rejected.

```text
enum Status { Pending, Done }
struct Task { label: str, status: Status }

fn finish(inout tasks: [Task]) {
    for i in 0..len(tasks) {
        tasks[i].status = Status.Done
    }
}

fn main() {
    let task = Task("compile", Status.Pending)
    var tasks = [task, Task("run", Status.Pending)]
    finish(inout tasks)
    assert(task.status == Status.Pending)
    assert(tasks[0].status == Status.Done)
}
```

- `let` declares an immutable local. `var` permits reassignment. Both require initial values and can include a type, as in `var sum: float = 0.0`. Names cannot shadow an active local.
- Struct constructors take positional arguments in field order. Structs have value semantics. Fields use dot notation. Enum variants can be empty or hold one value. Use a struct for multiple fields. Recursive types must pass through `Box[T]` or `Vec[T]` on every cycle. Read or mutate `b.value` and transfer its payload with `unbox(move(b))`.
- Ordinary parameters are immutable. `inout` at both declaration and call sites allows mutation of a whole mutable variable. The checker rejects a second use of that variable anywhere in another argument to the same call. The assignment target also reserves its whole root variable while its indices and right side are evaluated. For example, `a[i] += change(inout a)` is rejected. Fields and indexed elements can be assigned directly. An `inout` argument can name a variable or a chain of fields rooted in one. It cannot refer to a collection element.
- Construct a buffer with `var a = [8, 3, 5]` or `var a = buffer(n, 0)`. The initializer is evaluated once. Use `buffer(0, value)` for an empty buffer. The owner must be a local binding. Buffers can be passed to functions and cannot be copied, nested, returned, stored inside structs or rebound.
- Fixed scalar buffers can use up to 4 KiB of stack storage per function, accounting for element width and alignment. Other buffers use scoped heap storage. Normal block exit, `break`, `continue` and `return` release scoped allocations. A buffer initialized with integer zero, positive floating zero or false can reuse fresh zeroed storage.
- Inside `arena { ... }`, buffers exceeding the stack budget and dynamically sized buffers use a shared bump allocator. Each nested arena has its own lifetime. The chunks are reclaimed when execution leaves the arena, including an early exit. Put the arena **inside** a loop to reclaim its storage each iteration. The arena does not encompass buffers created inside called functions.
- Dynamic strings and byte views retain shared storage. Literals and argument strings borrow process storage. Slices keep the entire backing allocation alive. Rebinding or dropping the last reference frees the memory or unmaps the file. An unshared `s += chunk` can reuse capacity. A live alias forces a copy before mutation.

```text
fn main() {
    arena {
        var data = buffer(1024, u8(0))
        data[0] = u8(255)
        println(u32(data[0]) + u32(1))
    }
}
```

### Methods

```text
struct Box[T] { value: T }

impl[T] Box[T] {
    fn get(self) -> T { return self.value }
    fn set(inout self, next: T) { self.value = next }
    fn take(move self) -> T { return self.value }
}

fn main() {
    var box = Box(41)
    box.set(42)
    println(box.get(), box.take())
}
```

Define an `impl` in the same file as its struct or enum. For a generic type, repeat the implementation's parameter names in the same order on the receiver type. A method takes its first parameter without a type annotation. Call it with dot syntax. The compiler resolves the method from the receiver's concrete type, including its defining module, and emits an ordinary specialized function call.

- `self` borrows the receiver read-only.
- `inout self` requires a writable whole variable or field. The call borrows it exclusively. Passing the same receiver as a second argument is an overlap error.
- `move self` consumes a local receiver. Further uses of that local fail checking. For unique data, the usual move rules also apply inside the method. Bind an owned parent before taking a field or consume the entire parent.

Use `pub fn` inside the implementation for methods callable from other modules. Public methods stay internal to the native library. Export a free function with ABI-compatible parameters for a host caller. Method-specific parameters are inferred from arguments. Implementations require local receiver types.

## Generics, ownership and errors

Declarations use `fn name[T](...)`, `struct Pair[T] { left: T, right: T }` or `enum Entry[T] { Empty, Value(T) }`. Generic bodies are type-checked when instantiated. At a call or constructor, type arguments can be inferred from a declared binding type, an assignment target, a return type, or arguments processed from left to right. For example, `let x: Option[int] = Option.None` and `let y = Option.Some(3)` both infer `Option[int]`. Array literals use the first element as a hint for subsequent elements unless an outer element type was provided. A bare `Result.Ok(3)` with no expected type leaves the error type unknown. Supply all type arguments explicitly in an ambiguous call. Use [static traits](#static-traits) for interface bounds. Inference does not use later statements.

```text
import std.map

struct Batch[T] { values: Vec[T] }

fn collect[T](move value: T) -> Batch[T] {
    var xs = Vec[T]()
    push(inout xs, move(value))
    return Batch[T](move(xs))
}

fn main() {
    let batch = collect(42)
    var counts: Map[str,int] = Map()
    for n in batch.values { map.put(inout counts, "answer", n) }
    match map.get(counts, "answer") {
        Some(n) => { println(n) }
        None => { fail("missing key") }
    }
}
```

- See [collection edits](https://superdeep-lang.org/docs/collections-and-callbacks/#edit-collections) for `pop`, `insert`, `remove`, `truncate`, `clear`, map key iteration and `std.set`.
- `Vec[T]()` starts empty. Use `push(inout v, value)`, `v[i]`, `v[i] = value`, `len(v)` or `for x in v`. `replace_at(inout v, i, value)` returns the previous value. The compiler rejects mutations of the iterated vector. No element address can escape.
- A vector, a map or any value containing one has a single owner. Use `move(local)` to transfer a whole owned binding, including a `let` binding. Further use of the old name is an error. An explicit move also ends use of a copyable local, so a generic body can use the same syntax for both kinds of value. Ordinary parameters borrow. A `move` parameter takes ownership of unique arguments. Copyable arguments keep ordinary value semantics, so generic code may use `move(parameter)` for both. An `inout` parameter permits mutation but cannot be moved out.
- Moves of outer bindings inside a loop are conservatively rejected. A possible move on either continuing branch prevents subsequent use. Drop runs on normal scope exit, loop exits, return and error propagation. Scoped buffers cannot contain unique elements. Vectors and maps own heap storage even inside `arena`.
- `import std.map` provides `Map[K,V]()` and qualified functions. `map.put[K,V](inout m, k, v)` inserts or replaces. `map.exchange[K,V](inout m, k, v)` transfers the previous value as `Option[V]`, including unique values. `map.contains[K,V](m,k)` tests membership. `map.get[K,V](m,k)` returns `Option[V]` for copyable values. `map.key_at[K,V](m,i)` and `map.value_at[K,V](m,i)` read insertion-order entries by value. `len(m)` counts distinct keys.
- `Option[T].Some(x)`, `Option[T].None`, `Result[T,E].Ok(x)` and `Result[T,E].Err(e)` construct alternatives. Every enum supports `is_Variant(x)` and checked `as_Variant(x)` projections for nonempty alternatives. Projecting the wrong case terminates execution. Extracting a unique payload requires consuming the parent, for example `as_Some(move(option))`.
- A trailing `?` is supported on a direct `let` or `var` initializer. Success yields its payload. Failure returns `None` or `Err` from the enclosing function. The function must return the same enum family and, for `Result`, the same error type. The success type can differ.

```text
import std.io

fn length(path: str) -> Result[int,str] {
    let fd = io.open(path)?
    let chunk = io.read(fd, 4096)
    io.finish(fd)
    let text = chunk?
    return Result[int,str].Ok(len(text))
}

fn main() {
    let n = length(arg(0))
    if is_Ok(n) { println(as_Ok(n)) }
    else { println(as_Err(n)) }
}
```

This example reads at most 4096 bytes. A descriptor is an integer and must be closed explicitly, including before propagating a read error. `io.read` returns an empty string at EOF. The lower-level `read_chunk(fd,n)` returns `Option[str]` and requires a positive limit.

### Exhaustive matching

A `match` statement evaluates its enum input once. List each variant exactly once, using its unqualified name, `=>` and a block. A payload requires a binding or `(_)` to discard it. Unit variants take no binding. The binding is immutable and scoped to its arm. A match returns on every path when all its arms do. A unique local must be transferred explicitly, as in `match move(value)`. This version supports up to 128 arms and one level of pattern per match. Use nested matches for nested enums.

```text
fn unwrap[T](move value: Option[T]) -> T {
    match move(value) {
        Some(x) => { return move(x) }
        None => { fail("missing value") }
    }
}

fn main() {
    let v = Option.Some(Vec[int]())
    let items = unwrap(move(v))
    println(len(items))
}
```

### Expressions with branches

```text
fn describe(n: Option[int]) -> str {
    let label = match n {
        Some(value) => {
            let kind = if value < 0 { "negative" } else { "nonnegative" }
            kind + " " + to_str(value)
        },
        None => "missing"
    }
    return label
}
```

A value-producing `if` requires an `else`. A value-producing `match` checks every variant exactly once and accepts an expression or a block after each arrow. Each block ends in an expression. All arms must yield the same storable type. A binding annotation or a function's expected result can supply generic type arguments. If the first arm needs a type hint, as with `Option.None`, specify one on the binding or constructor.

Only the selected branch runs. Its result survives the cleanup of branch locals. Transfer unique local results with `move(local)`. A value block cannot return a scoped buffer or jump out via `return`, `break`, `continue` or `?`. Use statement forms for early exits.

## Scoped parallel loops

```text
fn scale(i: int, input: [int], inout out: int) {
    out = 2 * input[i]
}

fn main() {
    let input = [3, 5, 7]
    var output = buffer(len(input), 0)
    par_for(scale, input, inout output)
    for x in output { println(x) }
}
```

`par_for(worker, shared, inout items)` calls a named, nongeneric function with signature `fn worker(i: int, shared: S, inout item: T)` once for each index of a buffer or vector. The second argument is read-only. Each worker receives exclusive access to its own element. The destination cannot overlap the shared argument. Workers finish before the caller proceeds. Empty collections do no work. The caller participates, and nested parallel calls run serially inside a worker.

The compile-time setting `--workers N` limits concurrency to 1 through 32 workers per call. The default is 10. Use `worker_count()` to read this limit. Parallelism does not order external effects. To produce stable output, collect results by index and print them after joining. The [spectral norm example](https://github.com/superdeep-lang/superdeep/blob/v0.1.0-alpha.1/examples/spectral.sd) uses parallel rows above a size threshold.

### Scoped lambdas

```text
fn main() {
    let input = [3, 5, 7]
    let factor = 2
    var output = buffer(len(input), 0)
    par_for(|i| input[i] * factor, inout output)
    par_for(|i, inout item| { item += i }, inout output)
    for x in output { println(x) }
}
```

The first call computes a new value for each destination element. The second has exclusive access to the current element and can update it. Both use an `int` index. Captures such as `input` and `factor` are read-only borrows through the join. Capturing the destination, mutating captured variables and moving out of captures fail checking.

For `par_for`, supply a literal worker as its first argument. Use the named three-argument form to reuse a worker. The [ordered log example](https://github.com/superdeep-lang/superdeep/blob/v0.1.0-alpha.1/examples/records.sd) combines scoped parallelism, methods and value-producing branches.

### Local closures and iterator reductions

```sd
fn main() {
    let values = [3, -1, 5, 0]
    var scale = 2
    let times = |x| x * scale
    scale = 10
    println(times(4), values.filter(|x| x > 0).map(times).sum())
}
```

This prints `8 16`. Bind a single expression with `let` and call it in scope.
The closure captures scalar and string values at definition. Each argument
is evaluated once, in order. Multiple parameters are allowed, as in
`let plus = |a, b| a + b`. Types are inferred at each direct use. Give a closure
a function type such as `fn(int) -> int` to pass, store or return it.
[First-class callbacks](https://superdeep-lang.org/docs/collections-and-callbacks/#store-a-callback) also support block bodies,
explicit move capture and typed parameters.

Use `filter` and `map` with single-parameter expressions or local closures on
strings, buffers and vectors. End with `sum()` for an `int` total, or `count()` for
the number of surviving items. Empty reductions produce zero. Stages run
in source order for each element. There is no intermediate collection.
A returned byte reduction can use SIMD and parallel file input. Check
`deep explain bench/step13/score.sd` to inspect the selected plan.
`--no-pipeline` retains the single loop and disables automatic scan planning.

## Column storage

`SoA[Point]()` creates an empty structure of arrays for a struct with numeric or Boolean fields. Use `push(inout points, Point(...))` to add a row, `len(points)` for the row count, and `points[i]` to read a row by value. Column access such as `points.x[i] += 1.0` updates one element. Independent column replacement, resizing and ordinary `inout` calls are rejected.

`par_for(step, points.velocity, inout points.x)` is allowed. This operation gives each worker access to one element and cannot change a column descriptor. The shared argument may be a scalar, an unrelated input or a distinct column of the same direct local owner. Using the same column twice is an error. An in-scope local that shadows the named worker or module is rejected.

Use `reserve(inout points, n)` or `reserve(inout vector, n)` to preallocate a minimum **total** capacity without changing the length or existing elements. It has no effect when the capacity already suffices. Negative and overflowing sizes terminate execution. A single column cannot reserve independently. See [particles.sd](https://github.com/superdeep-lang/superdeep/blob/v0.1.0-alpha.1/examples/particles.sd).

Use `resize(inout points, n)` or `resize(inout vector, n)` to set the length of a whole SoA or a numeric or Boolean vector. Existing elements up to the new length survive. Newly exposed values are zero or false, including after a shrink. A shrink retains capacity. Allocated data begins at a 64-byte boundary. Negative lengths and byte-size overflow terminate execution. An individual SoA column cannot be resized separately.

```text
struct Point { x: float, y: float }
fn main() {
    var points = SoA[Point]()
    resize(inout points, 1000)
    for i in 0..len(points) { points.x[i] = float(i) }
    for i in 0..len(points) { points.y[i] = points.x[i] * 2.0 }
    println(points.y[999])
}
```

## JSON

`import std.json` provides `json.parse(text) -> Result[json.Doc,str]` and optional queries over a flat token tape. The root token has index zero. See the [JSON guide](https://superdeep-lang.org/docs/json/) for object and array lookup, numeric conversion, UTF-8 validation and the 128-container nesting limit.

## Expressions and statements

Operators in order of decreasing precedence follow. Binary operators associate to the left. Use parentheses to group operations.

| Group | Operators |
|---|---|
| Access | `a[i]`, `s[lo..hi]`, `p.field` |
| Unary | `-`, `~`, `not`, `!` |
| Multiplicative | `*`, `/`, `%` |
| Additive | `+`, `-` |
| Shifts | `<<`, `>>` |
| Bitwise in decreasing order | `&` then `^` then `\|` |
| Ordering | `<`, `<=`, `>`, `>=` |
| Equality | `==`, `!=` |
| Logical AND | `and`, `&&` |
| Logical OR | `or`, `\|\|` |

Logical operators short-circuit. Evaluation proceeds left to right. Types must agree. Literals default to `int` or `float`. Use explicit casts such as `u8(255)`, `i32(-1)` and `f32(1.5)`. Integer narrowing discards high bits. Widening extends according to the source signedness. Boolean to integer yields zero or one. Float to integer requires a value in the destination range before truncation toward zero. Strings support concatenation and byte equality. Equality on enums requires the same unit-only enum type. Integer addition, subtraction, negation, left shift and multiplication wrap at the operand width. Only signed integers and floats permit unary minus. Signed right shift is arithmetic and unsigned right shift is logical. Integer division truncates toward zero. Division and remainder reject a zero divisor and the signed minimum divided by −1. Invalid shifts, out-of-range conversions and invalid indices or slices terminate the program with an error. Floating-point operations use LLVM's ordinary floating-point semantics without fast-math flags.

```text
fn sum_positive(xs: [int]) -> int {
    var sum = 0
    for x in xs {
        if x <= 0 { continue }
        sum += x
    }
    return sum
}
```

Assignments use `=` or the compound forms of arithmetic and bitwise operators. Use `if`, `else if`, `else`, `while`, `break` and `continue`. A range loop `for i in start..stop` evaluates each bound once and excludes `stop`. Iterating over strings yields bytes. Iterating over buffers loads each element by value. The iteration variable is immutable.

## Byte regular expressions

`import std.regex` loads the [regular expression module](https://superdeep-lang.org/docs/regex/). `regex.compile(pattern)` returns `Result[regex.Regex, str]`. A compiled regex owns its program and borrows the input on each call. Compile it once outside a loop.

```text
import std.regex

fn main() {
    match regex.compile("order-[0-9]+") {
        Err(message) => { println(message) }
        Ok(pattern) => {
            let text = "order-93 shipped"
            if pattern.is_match(text) {
                let span = as_Some(pattern.find(text))
                println(text[span.start..span.end])
            }
        }
    }
}
```

`find` returns an optional half-open byte span. `find_all` returns a vector of non-overlapping spans with leftmost, ordered alternatives and greedy repetition. Classes and `\\w` in string literals use byte semantics. Matching takes O((input bytes + 1) × program size) time, including for nested repetitions. See [sgrep](https://github.com/superdeep-lang/superdeep/blob/v0.1.0-alpha.1/apps/sgrep.sd) for line-oriented `-E` search.

## Built-ins and library functions

The termination behavior below applies to executables. A [shared library](https://superdeep-lang.org/docs/native/#recovering-from-a-runtime-error) returns control to the host on a checked runtime failure.

| Function | Result |
|---|---|
| `print(...)`, `println(...)` | Write scalar or string arguments separated by spaces. The latter adds a newline. |
| `to_str(value)` | Convert any integer width, float or Boolean to an owned string value. Decimal integers cover the full signed and unsigned ranges. Floats use the same 17-significant-digit formatting as print. Booleans use the literals `true` and `false`. |
| `flush()` | Send buffered stdout bytes to the operating system. |
| `arg_count()`, `arg(i)` | Number of user arguments and zero-based argument. The executable name is excluded. |
| `stdin()`, `read_file(path)` | Read all bytes into an immutable string. |
| `open_read(path)`, `read_all(fd)`, `close(fd)`, `write(fd, s)` | POSIX descriptor operations. Open returns a negative value on failure. Other I/O failures terminate execution. |
| `file_size(fd)` | Length of a regular file in bytes or −1 for other descriptors and stat errors. |
| `read_at(fd, offset, n)` | `Option[str]` with up to `n` bytes, without moving the file cursor. Positive size and nonnegative offset required. Retries interrupted and short reads. EOF gives an empty string and an I/O failure gives `None`. |
| `len(s)`, `len(xs)` | Byte or element count. |
| `parse_int(s)`, `is_digit(c)`, `is_space(c)` | Checked signed decimal conversion and ASCII classification. |
| `try_float(s)` | `Option[float]` from a complete, finite C-locale conversion. This accepts the system’s numeric syntax including leading whitespace and hex floats. The JSON parser validates its stricter grammar first. Ordinary decimals with up to 15 significant digits and adjusted power from −22 to 22 use one binary64 multiply or divide. Other forms use the system C-locale parser. |
| `find(s, needle)`, `starts_with(s, prefix)` | First byte offset or −1, and a Boolean prefix test. |
| `find_from(s, needle, start)`, `find_byte(s, byte, start)` | First absolute byte offset at or after `start`, or −1 for a miss or invalid start. |
| `compare(a,b)` | Negative, zero or positive integer for lexicographic byte order. |
| `hash(key)` | Unkeyed integer hash for string or integer keys. The representation can change. |
| `sqrt(x)` | Floating-point square root. |
| `assert(condition)`, `fail(message)` | A failed assertion or explicit failure prints a diagnostic to stderr and exits with status 1. |

See [projects, files and sockets](https://superdeep-lang.org/docs/system/) for the `std.fs`, `std.path`, `std.env`, `std.time`, `std.process` and `std.net` modules, including error handling and descriptor ownership.

### Standard output

The print functions use a thread-local 64 KiB stdout buffer. Integers are converted to decimal directly, including the signed minimum and unsigned maximum. Floating-point output and `to_str(float)` use the C numeric locale even when the calling thread uses a different decimal separator. The runtime restores the previous thread locale before checking the formatted length. The buffer drains when full, on terminal line endings, before descriptor operations, on normal exit and before reporting a runtime failure. Call `flush()` when a reader on a pipe needs an immediate response. Raw writes still go straight to the chosen descriptor after pending output is drained.

### File lifetimes

Regular files of at least 64 KiB at offset zero can use a private, read-only mapping. Keep those files stable until all views are dropped. External truncation can fault the process. A successful mapped read advances the descriptor to EOF. Small files, pipes and nonzero offsets use aligned reads. On eligible single-pass file reductions of at least 8 MiB the compiler can instead stream disjoint ranges through private buffers.

## Testing and inspecting code

Use [`deep init` and `superdeep.toml`](https://superdeep-lang.org/docs/system/#start-a-project) for project defaults. [`deep fmt FILE.sd --check`](https://superdeep-lang.org/docs/system/#format-a-source-file) verifies formatting without writing the file.

Use [`deep qa file.sd`](https://superdeep-lang.org/docs/qa/) for required tests and proof roots. It
reports missing work, shows assertion locations and supports independent
source pins. The [example suite](https://github.com/superdeep-lang/superdeep/blob/v0.1.0-alpha.1/tests/step24.sd) includes typed fixtures,
a retry check, property trials and an async timer.

`deep test file.sd` builds and runs all `fn test_*()` functions in the file and its imports. Tests require zero parameters and a void result. Each runs under an isolated recovery boundary. The runner reports all failures. Use `--filter SUBSTRING` and `--json` for [selection and machine-readable results](https://superdeep-lang.org/docs/webassembly/#test-isolation-and-properties). The normal program entry point is skipped. A test-only file may omit `main`.

`deep check` runs the front end without generating code. `deep sdir` prints the typed Superdeep intermediate representation (SDIR). `deep explain` shows decisions made by the Superdeep compiler. `deep ir` writes pre-optimization LLVM IR. `deep asm` writes optimized host assembly. `deep run` and `deep build` use `-O0` by default and `-O3` with `--release`.

The [Cargo build script](https://github.com/superdeep-lang/superdeep/blob/v0.1.0-alpha.1/build.rs) caches the host target and POSIX layout constants. The [compiler driver](https://github.com/superdeep-lang/superdeep/blob/v0.1.0-alpha.1/src/lib.rs) uses a single Clang invocation on a normal cache miss. With `--fast` it caches separate runtime and application objects. Use `--no-cache` with `build` or `run` to skip lookup and publication. Release builds target the current CPU. On x86-64, debug builds also enable native features for the selected vector instructions. Use `--workers 1` through `--workers 32` to set the worker count at compile time. The default is ten. `--no-pipeline` keeps ordinary loops and disables automatic parallel scans and input fusion. Explicit `par_for` calls remain enabled. [Runtime primitives](https://github.com/superdeep-lang/superdeep/blob/v0.1.0-alpha.1/src/runtime.ll) call the system library for I/O, memory and formatting. Parsing and type checking run on each invocation. Native execution has been validated on Linux x86-64 and previously on Apple Silicon.

### Machine-readable reports

`deep check file.sd --json` returns one schema-1 object on stdout with `ok`, `file`, `line`, `column`, `message` and `source`. Successful checks have null line and column and empty message and source strings. Failures exit with status 1. The first source diagnostic uses one-based lines and character columns in the originating file. A missing entry file or invalid invocation has no source line and uses position 1,1. Add `--lib` to check the exported C interface instead of requiring a program entry point.

`deep describe --json` returns the compiler version, target, commands and worker settings. With a file, `deep describe file.sd --json` also lists parsed declarations, including imports and the prelude. Methods have kind `method`, a source-level `name`, an `owner` type name and a first parameter named `self` with a `borrow`, `inout` or `move` mode. A true `prelude` flag marks the automatic core module. Traits and required methods have kinds `trait` and `trait_method`. Function reports include verified status, contracts, bounds and implemented traits. It reports names, visibility, generic parameters, fields, function signatures and source locations. It can describe a library without a main function. Use `check` for semantic validation.

`deep explain file.sd --json` runs the same analysis as the text form. It reports the worker limit, automatic pipeline setting, bounds totals including loop-header proofs and events with a file, one-based line and column, kind and message. The kinds `bounds.checked` and `bounds.proven` distinguish runtime checks from omitted checks. Other events have kind `codegen`. The `describe` and `explain` commands also use schema version 1. A failed request for either command exits with status 1 and emits a JSON error on stderr.
## Contracts and verification

A function or method may have any number of `requires(condition)` and
`ensures(condition)` clauses before its body. Write `pub verified fn` or
`verified fn` to reject any remaining proof obligations in that body.

```sd
pub verified fn byte_at(text: bytes, i: int) -> int
    requires(0 <= i and i < len(text))
    ensures(result >= 0 and result < 256) {
    return text[i]
}
```

Clauses use boolean expressions, parameters, constants, fields, indexing,
`len`, collection predicates, snapshots and operators. User function calls,
I/O, moves, allocations and string operations are rejected. `result` names a non-void return value. Postconditions see the
return-time values of `inout` parameters. Use explicit returns in a function
with postconditions. Propagation with `?` is rejected there.

Put `invariant(condition)` first inside a loop. A loop header checks it
before the first test, including an empty loop, and on every backedge,
including `continue`. A `break` uses the actual state at the exit. Clauses
mentioning a `for` item apply on each taken iteration when the item exists.
See [the runnable example](https://github.com/superdeep-lang/superdeep/blob/v0.1.0-alpha.1/tests/contracts.sd).

`deep verify FILE.sd --json` checks all instantiated user code, including
imports, without needing main. Embedded standard library functions appear in
the report and are strict when marked verified. Ordinary compilation keeps
unproven checks in ordinary functions. A caller can rely on a postcondition
because every normal return proves or checks it. An exported entry always
checks its preconditions, even on verified functions. Native failures follow
[the existing recovery protocol](https://superdeep-lang.org/docs/native/).

The default proof target covers collection indexing, slices, integer division
and remainder, call preconditions, postconditions and loop invariants.
Arbitrary nonlinear arithmetic, fields, floats and narrow integer operations
can require runtime guards.

### Collection specifications

Use `forall i in lo..hi => condition` and `exists i in lo..hi => condition`
in `requires`, `ensures`, `invariant` and `assert`. Both endpoints have type
`int`. The binder is local to the boolean body. Parenthesize the quantifier
when combining it with another condition. The range includes `lo` and excludes
`hi`. When `hi <= lo`, a universal is true and an existential is false.
Nested quantifiers and snapshots inside a quantifier body are unsupported.

```sd
verified fn first(xs: [int]) -> int
requires(len(xs) > 0)
requires(sorted(xs))
ensures(exists i in 0..len(xs) => xs[i] == result) {
    return xs[0]
}

verified fn main() {
    let xs = [2, 4, 4]
    assert(forall i in 0..len(xs) => xs[i] > 0)
    println(first(xs))
}
```

For a named integer array or vector, `sorted(xs)` means
`forall i in 0..len(xs)-1 => xs[i] <= xs[i+1]`. Equal neighbors are
allowed. For `[float]`, use the explicit adjacency quantifier. It retains
ordinary floating-point comparisons. A point write at the lower bound of
a nonempty universal range can leave its suffix proved. For instance, if
`a[i] == 0` for every `i` in `0..len(a)` and `len(a) > 0`, assigning
`a[0] = 1` leaves the same fact for `1..len(a)`. An existential witness
could have been overwritten, so this rule applies only to universal facts.

`sorted(xs, n)` requires a valid prefix length and orders only
those first `n` elements. `preserved(old(xs), xs, n)` compares a parameter
to its contents on function entry. It requires `0 <= n` and `n` at most
both the original and current lengths. It can appear in a postcondition,
loop invariant or specification assertion. No copy of the buffer is made.

Collection assertions, invariants and postconditions must be proved during
compilation. Successful proofs leave no traversal in the emitted code.
A precondition still protects a public entry or a call without a static
proof. Such a boundary can scan the range. An internal caller with a proof
skips that work. The verifier is conservative. For example, a write inside
a preserved prefix can invalidate a proof even if it restores the same value.
See [binary search and insertion sort](https://github.com/superdeep-lang/superdeep/blob/v0.1.0-alpha.1/tests/step15.sd) for an ordered
prefix, search partitions and a proof of absence. The sort contract states
order and length only. It makes no permutation or stability guarantee.

### Entry snapshots and struct invariants

```sd
struct Percent { value: int invariant(value >= 0 and value <= 100) }

checked total fn bump(inout n: int)
    requires(n >= 0 and n < 100)
    ensures(n == old(n) + 1) {
    n += 1
}

verified fn main() {
    var n = 98
    bump(inout n)
    let p = Percent(n)
    println(p.value)
}
```

An `ensures` clause may snapshot an `int` or `bool` expression on entry after
preconditions pass. Use `old(len(v))` to describe growth or shrinkage.
Snapshots are eager even under a short circuit. They cannot reference
`result`, contain another snapshot or copy an owned collection.

Concrete structs of `int` and `bool` fields may end with one or more
`invariant(...)` clauses after the last field. Constructors check them as
preconditions. Immutable parameters retain their field facts during proof.
Replace the whole record to change it. Field mutation and `SoA` storage for
these records are rejected. See [the combined example](https://github.com/superdeep-lang/superdeep/blob/v0.1.0-alpha.1/tests/step13.sd).

### Optional function guarantees

Place modifiers before `fn` and after `pub`. Trait implementations inherit
the modifiers on their required methods.

| Modifier | Guarantee and scope |
|---|---|
| `pure` | Rejects `inout` parameters, external effects and calls to functions without the same guarantee. Local mutation is allowed. |
| `checked` | Implies `verified`. Checks integer addition, subtraction, multiplication, negation, compound updates and shift distances in this body. The arithmetic proof currently requires `int`. Casts and bits discarded by a shift retain ordinary semantics. |
| `no_panic` | Implies `verified`. Also checks supported assertions and shifts and requires `no_panic` callees. Rejects explicit failure, unchecked projections, potentially failing conversions and unsupported builtins. |
| `total` | Implies `no_panic` and requires total callees, an acyclic call graph and finite loops. A `while` needs a bounded value proved strictly increasing or strictly decreasing on every backedge, including `continue`. |

`no_panic` and `total` reject string concatenation (`+` and `+=`),
`arena` blocks and **all array literals**, including small ones. Literal
storage may spill to the heap as a function uses its stack budget.
Passing an existing array as a borrowed parameter is still allowed.
These restrictions apply inside loops and value-producing expressions too.

`no_panic` and `total` allow `let value = x?` on `Option` and `Result`
under the usual propagation rules. The compiler evaluates the operand once
and checks the tag before reading the payload. Explicit `as_Some`, `as_Ok`
and `as_Err` projections remain disallowed in these functions.

The guarantees assume valid arguments and adequate machine resources.
They do not cover allocation or stack exhaustion, native caller violations,
the correctness of LLVM or the behavior of the operating system. Unknown
obligations in a strict function stop compilation. Ordinary integer operations
keep their wrapping semantics.

### Replaying a failure

`verify --json` and `explain --json` include `suggestion` and `counterexample`
on each proof. A counterexample is a replayed assignment for that function.
Collection inputs give a length and can include entries such as `xs[0]`.
Booleans use 0 or 1 and integers use exact
signed decimal values. Parse large integers without conversion to a float.
A `null` model means no witness was produced. The search includes boundary
values and a limited set of constants. It stops at unsupported calls, unknown
collection contents or a replay limit on loops. A failed search cannot discharge a proof.

Use `deep verify FILE.sd --certificate` to write
a deterministic SHA-256 verification record to stdout. Use
`deep verify FILE.sd --check-certificate PATH` to verify again and
compare against a trusted record. See [packages and verification records](https://superdeep-lang.org/docs/packages/)
for proof scope, locked imports and examples. Review the
[input limits](https://superdeep-lang.org/docs/threat-model/) when integrating with an editor.

Keep `deep verify FILE.sd --json --session` open for repeated edits. Write a
newline to stdin to re-read the project and receive one JSON line on stdout.
Check `ok` per response. The session survives invalid edits and ends at EOF.
`reused_functions` counts functions whose successful proofs were reused.
Changes invalidate connected callers and callees. Builds always recheck
the source.

## Editor integration

Configure a language client to launch `deep lsp` for `.sd` files. The
server speaks JSON-RPC 2.0 over stdin and stdout with `Content-Length`
framing. Use local `file://` URIs and UTF-16 character positions. Send
`initialize`, then `initialized`. Send the complete buffer on
`textDocument/didOpen` and each `textDocument/didChange` with increasing
versions. A `textDocument/didSave` can include the full text.
`textDocument/didClose` drops the buffer and restores disk resolution
for open importers.

Read `textDocument/publishDiagnostics` for syntax, type and ownership
errors and proof obligations. Required failures are errors. Unproved
checks that can fall back to runtime tests are warnings. A proof diagnostic
includes a suggested repair and a concrete counterexample when replay
can find one. An unavailable example leaves the obligation unresolved.
The optional `sdeepReusedFunctions` count reports proof reuse per root.

Use `textDocument/hover` for signatures, contracts, modifiers and proof
status, `textDocument/definition` for local or imported declarations and
methods, and `textDocument/documentSymbol` for the outline. Apply the edits
from `textDocument/formatting` to obtain the same output as `deep fmt`.
The server never writes editor buffers. Finish with a `shutdown` request
and an `exit` notification. See the [stdio client](https://github.com/superdeep-lang/superdeep/blob/v0.1.0-alpha.1/tests/lsp.py).

## Static traits

A trait declares methods with optional default bodies. End each signature with a semicolon
or start the next method. A receiver can be `self`, `inout self` or `move self`.
Use `impl Reader for File` to implement a local receiver. Use
`impl[T] Reader[T] for Cell[T]` for a generic receiver. Method-specific
type parameters follow the method name and are inferred from arguments.

```sd
trait Reader {
    verified fn read(self, i: int) -> int requires(i >= 0) ensures(result == i)
}
struct Counting { id: int }
impl Reader for Counting {
    fn read(self, offset: int) -> int { return offset }
}
verified fn process[T: Reader](x: T) -> int { return x.read(42) }
fn main() { println(process(Counting(0))) }
```

A trait bound needs an explicit implementation. Same-named inherent methods
alone do not satisfy it. Supply all required methods in one block. Defaults can be overridden.
There is one method namespace per receiver. Contract clauses can be omitted
to inherit them, or repeated with the same expression and renamed parameters.
The implementation must prove inherited postconditions. A `verified` trait
method additionally requires all checks in the implementation to be proved.

The declaration pass checks signatures, receiver modes, known bounds and
direct method names and arities on bounded parameters. Full body, type and
ownership checks run on concrete instantiations. Generic calls resolve statically and share the ordinary
method lowering. For heterogeneous collections, use
[owned and borrowed trait objects](https://superdeep-lang.org/docs/collections-and-callbacks/#mix-implementations).
Blanket implementations remain unsupported. For generic methods
and ownership examples see [the fixture](https://github.com/superdeep-lang/superdeep/blob/v0.1.0-alpha.1/tests/traits.sd).

## DEFLATE and gzip

Import `std.flate`. `flate.inflate(data: bytes)` decodes exactly one raw
RFC 1951 stream. `flate.gunzip(data: bytes)` decodes one or more RFC 1952
members. Both return `Result[Vec[u8], str]`. Match the call directly, or
pass `move(local)` to match after binding the result. See the
[native wrapper](https://github.com/superdeep-lang/superdeep/blob/v0.1.0-alpha.1/examples/flate/codec.sd).

For a known capacity, `flate.inflate_into(data, inout dst)` and
`flate.gunzip_into(data, inout dst)` write directly to `[u8]` and return
`Result[int, str]`. On success only the first returned number of bytes are
written. On error a prefix may already have changed. Insufficient space or a
destination longer than 256 MiB returns `"output limit exceeded"`. A mutable
`Vec[u8]` can supply an `inout [u8]` argument. This fixed view exposes the
current length for one call, with no right to resize or retain it.

`flate.length_hint(data, gzip)` counts bytes without storing output. It
skips payload CRC validation, so a size alone cannot establish validity.
The owned variants grow the output during a single decode and trim it
to the final length. `flate.owned(data, gzip, hint)` exposes the same
decoder with a suggested initial buffer size in bytes. It caps the
initial reservation at 8 MiB and ignores nonpositive hints. Actual output
may grow beyond the hint, subject to the usual 256 MiB limit.
The [FFI example](https://superdeep-lang.org/docs/flate/)
offers direct `decode_into` and retry-capable `decode`. The latter copies
only a complete valid result that fits and reports the required size for
a short destination.

`crc32_slice(seed, data, first, end)` computes IEEE CRC-32 on the
half-open byte range `first..end` of `bytes`, `[u8]` or `Vec[u8]`. The
seed and endpoints are `int`. Start with zero or pass a previous result.
The low 32 seed bits are used, and the result is an `int` between zero
and 4294967295 inclusive. An empty range returns the masked seed. For
`"123456789"` the full checksum with seed zero is 3421780262.
Prove `0 <= first <= end <= len(data)` to omit the range guard. The
operation is pure and suitable for `total` functions with proved bounds.

`copy_match(inout dst, first, end, distance)` expands byte history forward
in a writable byte array or vector. For every `i` in `first..end` it copies
`dst[i - distance]` to `dst[i]`, including bytes written by this same call.
It needs `0 < distance <= first <= end <= len(dst)`. The range is checked
once unless proved statically. It never grows the destination.

Stored, fixed and dynamic blocks are supported. Gzip checks optional fields,
header CRC when present, member CRC32 and uncompressed length. It rejects
trailing junk, including padding after the final member. Each member starts
with an empty history. Raw DEFLATE has no integrity checksum. Bit changes
can produce a different valid stream. The decoder does not accept the
RFC 1950 zlib wrapper or preset dictionaries. The decoder rejects total
output above 256 MiB. Allocation failure is
still a runtime failure.

`find_ranges(text, start, a, b, c, d)` finds the first byte at or after
`start` in either inclusive range `a..b` or `c..d`. It returns minus one
for invalid byte endpoints, reversed intervals, an invalid offset or a
miss. See [the regex prefilter](https://superdeep-lang.org/docs/regex/) for an application.

`find_pairs(text, start, a, b, c, d)` returns the first offset at or
after `start` containing either byte pair `(a,b)` or `(c,d)`. Invalid
arguments and misses return minus one. `load_le64(data, offset)` reads
an unaligned little-endian word as an `int`. It checks that all eight
bytes are present and fails on negative or out-of-range offsets.

## Building byte strings

`import std.bytes` provides `bytes.new(capacity)`. The result is an owned
`bytes.Buf` with a growable `Vec[u8]`. Mutate a `var` with `push_byte(n)`,
`push_str(text)` and `push_slice(text, lo, hi)`. The byte must be in
0 through 255. Slice endpoints must satisfy `0 <= lo <= hi <= len(text)`.
`as_str()` returns an independent snapshot and `finish()` consumes the
builder. Both preserve arbitrary bytes, including NUL.

## Structured async functions

By default `async fn main()` runs a single event loop and
may return `void` or `int`. The same entry convention works for
parameterless async tests. Use free functions for async work.

```sd
import std.time

async fn compute(value: int) -> Result[int, str] {
    let ready = await time.async_sleep_ms(1)?
    return Result.Ok(value + int(ready))
}

async fn display(value: int) {
    match await compute(value) {
        Ok(n) => { println(n) }
        Err(e) => { println(e) }
    }
}

async fn main() {
    spawn display(41)
    spawn display(42)
    async_join()
}
```

- `await f(args)` starts an async child and yields until its entire scope
  finishes. It evaluates to the declared return type. In a binding,
  `let x = await f(args)?` propagates a failed `Result` or empty `Option`.
- `spawn f(args)` starts a void child in the current function's task
  scope. Argument evaluation occurs immediately. The child can run at
  the next suspension. There is no task handle that can escape. Success
  and early return both wait for all descendants before resuming the caller.
  `async_join()` is an explicit barrier. Sibling output order can vary.
- `cancel_children()` signals the current children and their descendants,
  wakes pending I/O and timers with errors and waits for their return.
  Cancellation is cooperative. Long CPU loops must yield and handle errors.
  Completed operations can still succeed. No implicit sibling cancellation
  occurs on `?`. Close successful descriptors explicitly on every path.
- Scalars and shared strings are passed by value. Strings retain their
  backing bytes. Unique parameters need `move` in the declaration and
  ownership transfer at the call site. Async parameters reject borrowed
  arrays, `inout` and borrowed unique collections, including structs that
  contain them. Owned local buffers may remain live across suspension.
- Only an async function can await or spawn a direct async call.
  Async declarations reject `pure`, `no_panic` and `total`. Existing bounds
  and contract checks still apply. The C ABI remains synchronous.

See the [frame and cleanup tests](https://github.com/superdeep-lang/superdeep/blob/v0.1.0-alpha.1/tests/step18.sd) and
[network guide](https://superdeep-lang.org/docs/system/#async-networking-and-timers).
