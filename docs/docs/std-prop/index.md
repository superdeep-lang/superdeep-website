# std.prop

Property testing and generated cases.

```sd
import std.prop
```

[Related guide](https://superdeep-lang.org/docs/qa/) · [Module source](https://github.com/superdeep-lang/superdeep/blob/v0.1.0-alpha.1/std/prop.sd)

## Rng

One explicit seed per run. Trial numbers are zero based. Bounds on integer values and generated lengths are inclusive.

```sd
pub struct Rng { state: int }
```

## seed

```sd
pub fn seed(n: int) -> Rng
```

## int_range

```sd
pub fn int_range(inout rng: Rng, low: int, high: int) -> int
```

## bool

```sd
pub fn bool(inout rng: Rng) -> bool
```

## ascii_str

```sd
pub fn ascii_str(inout rng: Rng, size: int) -> str
```

## bytes

```sd
pub fn bytes(inout rng: Rng, size: int) -> str
```

## vec_int

```sd
pub fn vec_int(inout rng: Rng, size: int, low: int, high: int) -> Vec[int]
```

## holds

```sd
pub trait Property[T]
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

```sd
pub fn shrink_vec[P: Property[Vec[int]]](p: P, input: Vec[int]) -> Vec[int]
```

## check_int

```sd
pub fn check_int[P: Property[int]](p: P, initial: int, trials: int, low: int, high: int)
```

## violation

Use a stable, nonempty violation name for each distinct failing rule. A candidate that hits a different rule cannot replace the original.

```sd
pub trait Rule
```

## check_rule

```sd
pub fn check_rule[P: Rule](p: P, initial: int, trials: int, low: int, high: int)
```

## check_str

```sd
pub fn check_str[P: Property[str]](p: P, initial: int, trials: int, limit: int)
```

## check_vec

```sd
pub fn check_vec[P: Property[Vec[int]]](p: P, initial: int, trials: int, limit: int, low: int, high: int)
```
