# Owned trees, callbacks and heterogeneous collections

Use [the executable fixture](https://github.com/superdeep-lang/superdeep/blob/v0.1.0-alpha.1/tests/step29.sd) to exercise the features together.

## Represent a tree

```sd
@derive(Eq, Debug, Json)
enum Expr[T] { Lit(T), Neg(Box[Expr[T]]) }

fn main() {
    let n = Expr[int].Lit(7)
    let e = Expr[int].Neg(Box.new(move n))
    let copy = as_Ok(Expr[int].from_json(e.to_json()))
    assert(e == copy)
    println(copy.debug())
}
```

A box owns one heap value. Use `Box.new(x)` or `Box[T].new(x)`, read
`b.value`, mutate through a writable binding and recover the value with
`unbox(move(b))`. Moving the owner invalidates the old name. A unique
payload must itself be transferred to the constructor. Bind the parent
before borrowing a unique field. A box has no shared or weak references.

Every recursive path needs a heap edge, such as `Box[Expr[T]]` or
`Vec[Node[T]]`. A cycle of inline values has infinite size and fails
checking. An enum case without a child or an empty vector provides a
base case. For a graph with sharing or cycles, keep nodes in a vector
and store IDs on edges.

A local work list handles deep destruction, including nested erased
owners. The fixture drops two independent 10,000-node chains. The
evaluator, equality, debug printer and encoder still make recursive
calls. Use explicit traversal stacks for very deep inputs. The existing
JSON parser rejects container nesting beyond 128 levels. The fixture
round-trips small trees separately from the destruction test.

Generic derives specialize on demand. Nested fields need the requested
operation. A box is transparent in comparisons and encodings. Vectors
retain element order, and tagged sums retain their variant. Decode with
the concrete owner, for example `Node[str].from_json(text)`.

## Store a callback

```sd
struct Handler { apply: fn(int) -> int }
fn offset(n: int) -> fn(int) -> int { return |x| x + n }

fn main() {
    let h = Handler(offset(4))
    assert(h.apply(3) == 7)
    var jobs = Vec[fn(int) -> int]()
    push(inout jobs, |x: int| -> int { let y = x + 1 return y * 2 })
    assert(jobs[0](2) == 6)
}
```

Function values are unique owners. Ordinary arguments borrow them.
A concrete synchronous function with ordinary parameters can be passed
by name. A function type on a binding, parameter, return or collection
can infer the closure signature. With no context, annotate the
parameters. Zero arguments use `||`.

A closure captures copyable values at creation. For unique data, write
`move |x: int| -> int { ... }`. This transfers the captured owners into
the environment. Its body borrows them on each invocation, so it can be
called repeatedly. Stack buffers, `inout` parameters and borrowed trait
objects cannot escape. A scoped expression lambda used locally, a
`par_for` worker and a fused reduction retain their direct lowering.

## Mix implementations

```sd
trait Widget {
    fn width(self) -> int
    fn draw(self, inout cells: Vec[int]) { push(inout cells, self.width()) }
}
struct Label { text: str }
impl Widget for Label {
    fn width(self) -> int { return len(self.text) }
}
fn measure(w: dyn Widget) -> int { return w.width() }

fn main() {
    let label = Label("hello")
    assert(measure(label) == 5)
    let item = Box[dyn Widget].new(label)
    var cells = Vec[int]()
    item.draw(inout cells)
    assert(len(cells) == 1 and cells[0] == 5)
}
```

A default method has a body. Implementations can override it or omit it.
Use an empty impl block to inherit every method. A concrete local can
lend its address to a `dyn Widget` parameter. A `Box[dyn Widget]` owns
the implementation and can enter a `Vec[Box[dyn Widget]]`. A borrowed
object cannot be stored, returned or captured. The erased representation
is a data pointer and a table pointer. The table names the concrete
destructor for owners and a thunk for each method. The thunk calls the
normal checked entry, including inherited preconditions. Implementations
must prove inherited postconditions. An indirect call does not promise
a statically proven precondition at its caller.

Use a non-generic trait with synchronous, non-generic methods, read-only
`self`, and storable inputs and results independent of `Self`. Additional
`inout` arguments are supported. Use a static bound for consuming
arguments, mutable receivers or generic methods. A call through
`T: Widget` specializes directly and needs no table.

## Edit collections

| Operation | Result and boundary |
|---|---|
| `pop(inout v)` | Transfers the last element as `Option[T]`. Empty gives `None` |
| `insert(inout v, i, value)` | Shifts the suffix right. Accepts `0 <= i <= len(v)` |
| `remove(inout v, i)` | Transfers the element and closes the gap. Requires `0 <= i < len(v)` |
| `truncate(inout v, n)` | Drops the suffix. Requires `0 <= n <= len(v)` |
| `clear(inout v)` | Drops all live elements and retains capacity |
| `map.remove(inout m, key)` | Transfers an optional value. Maintains insertion order by rebuilding the directory in linear time |
| `map.keys(m)`, `set.keys(s)` | Return independent insertion-order snapshots |
| `map.clear(inout m)`, `set.clear(inout s)` | Drop all entries. Both containers can be reused |

The vector operations also have qualified spellings such as `Vec.remove`.
Calculate an index that depends on the vector before taking its
`inout` borrow. Import `std.set` and create `set.new[str]()` or
`set.new[int]()`. Insert and remove return whether membership changed.
Use `set.contains(s, k)` and either `len(s)` or `set.len(s)`. Map and
set keys are integers or strings. Missing bounds evidence keeps a
runtime guard and appears in `verify` and `explain`.
