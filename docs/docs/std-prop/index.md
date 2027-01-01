# std.prop

Property testing and generated cases.

```sd
import std.prop
```

[Related guide](https://superdeep-lang.org/docs/qa/) · [Module source](https://github.com/superdeep-lang/superdeep/blob/v0.1.0-alpha.1/std/prop.sd)

[Run a working example](#working-example)

## Rng

One explicit seed per run. Trial numbers are zero based. Bounds on integer values and generated lengths are inclusive.

```sd
pub struct Rng { state: int }
```

## seed

Create a reproducible random stream. Save the seed with a failing test.

```sd
pub fn seed(n: int) -> Rng
```

## int_range

Draw a signed integer between the inclusive bounds and advance the generator.

```sd
pub fn int_range(inout rng: Rng, low: int, high: int) -> int
```

## bool

Advance the generator and draw a boolean.

```sd
pub fn bool(inout rng: Rng) -> bool
```

## ascii_str

Generate ASCII text using the supplied size and random state.

```sd
pub fn ascii_str(inout rng: Rng, size: int) -> str
```

## bytes

Generate byte data that can include nonprinting values.

```sd
pub fn bytes(inout rng: Rng, size: int) -> str
```

## vec_int

Build a vector of integers sampled within the supplied bounds.

```sd
pub fn vec_int(inout rng: Rng, size: int, low: int, high: int) -> Vec[int]
```

## Property

Define the predicate that every generated input must satisfy.

```sd
pub trait Property[T] { fn holds(self, input: T) -> bool }
```

## shrink_int

Binary search toward zero. Retain only candidates which also fail.

```sd
pub fn shrink_int[P: Property[int]](p: P, input: int) -> int
```

## shrink_str

Try large contiguous deletions first. Revisit earlier offsets after each successful deletion, ending at a single-element fixed point.

```sd
pub fn shrink_str[P: Property[str]](p: P, input: str) -> str
```

## shrink_vec

Try to reduce a failing vector while keeping the property failure reproducible.

```sd
pub fn shrink_vec[P: Property[Vec[int]]](p: P, input: Vec[int]) -> Vec[int]
```

## check_int

Check a sequence of integer trials with a fixed starting seed and inclusive bounds.

```sd
pub fn check_int[P: Property[int]](p: P, initial: int, trials: int, low: int, high: int)
```

## Rule

Use a stable, nonempty violation name for each distinct failing rule. A candidate that hits a different rule cannot replace the original.

```sd
pub trait Rule { fn violation(self, input: int) -> str }
```

## check_rule

Run a rule against generated integers under the given trial budget.

```sd
pub fn check_rule[P: Rule](p: P, initial: int, trials: int, low: int, high: int)
```

## check_str

Test generated strings up to the configured limit.

```sd
pub fn check_str[P: Property[str]](p: P, initial: int, trials: int, limit: int)
```

## check_vec

Test generated integer vectors with explicit length and value limits.

```sd
pub fn check_vec[P: Property[Vec[int]]](p: P, initial: int, trials: int, limit: int, low: int, high: int)
```

## Working example

Recreate two generators with the same seed to reproduce a sequence. Check the inclusive bounds on every draw.

[Download example.sd](https://superdeep-lang.org/docs/std-prop/example.sd) · [Related tutorial](https://superdeep-lang.org/docs/qa/)

```sd
import std.prop

fn main() {
    var a = prop.seed(7)
    var b = prop.seed(7)
    for i in 0..8 {
        let n = prop.int_range(inout a, 1, 6)
        assert(n >= 1 and n <= 6)
        assert(n == prop.int_range(inout b, 1, 6))
    }
    println("repeatable")
}
```

Run `deep run example.sd --release` in a fresh directory. Expect `repeatable`.
