# std.set

Set membership and updates.

```sd
import std.set
```

[Related guide](https://superdeep-lang.org/docs/collections-and-callbacks/) · [Module source](https://github.com/superdeep-lang/superdeep/blob/v0.1.0-alpha.1/std/set.sd)

## Set

```sd
pub struct Set[K] { entries: Map[K, bool] }
```

## new

```sd
pub fn new[K]() -> Set[K]
```

## insert

```sd
pub fn insert[K](inout s: Set[K], key: K) -> bool
```

## remove

```sd
pub fn remove[K](inout s: Set[K], key: K) -> bool
```

## contains

```sd
pub fn contains[K](s: Set[K], key: K) -> bool
```

## len

```sd
pub fn len[K](s: Set[K]) -> int
```

## clear

```sd
pub fn clear[K](inout s: Set[K])
```

## keys

```sd
pub fn keys[K](s: Set[K]) -> Vec[K]
```
