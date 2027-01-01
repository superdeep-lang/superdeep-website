# std.set

Set membership and updates.

```sd
import std.set
```

[Related guide](https://superdeep-lang.org/docs/collections-and-callbacks/) · [Module source](https://github.com/superdeep-lang/superdeep/blob/v0.1.0-alpha.1/std/set.sd)

[Run a working example](#working-example)

## Set

Represent distinct keys without an associated application value.

```sd
pub struct Set[K] { entries: Map[K, bool] }
```

## new

Create an empty set of the chosen key type.

```sd
pub fn new[K]() -> Set[K]
```

## insert

Add a key and report whether membership changed.

```sd
pub fn insert[K](inout s: Set[K], key: K) -> bool
```

## remove

Delete a key and report whether it was present.

```sd
pub fn remove[K](inout s: Set[K], key: K) -> bool
```

## contains

Check membership without changing the set.

```sd
pub fn contains[K](s: Set[K], key: K) -> bool
```

## len

Return the number of distinct keys.

```sd
pub fn len[K](s: Set[K]) -> int
```

## clear

Remove every member while retaining the set variable.

```sd
pub fn clear[K](inout s: Set[K])
```

## keys

Return the current members as a vector.

```sd
pub fn keys[K](s: Set[K]) -> Vec[K]
```

## Working example

Insert the same value twice and check the number of distinct keys. Use contains to test membership without mutation.

[Download example.sd](https://superdeep-lang.org/docs/std-set/example.sd) · [Related tutorial](https://superdeep-lang.org/docs/collections-and-callbacks/)

```sd
import std.set

fn main() {
    var seen = set.new[str]()
    assert(set.insert(inout seen, "one"))
    assert(not set.insert(inout seen, "one"))
    assert(set.contains(seen, "one"))
    println(set.len(seen))
}
```

Run `deep run example.sd --release` in a fresh directory. Expect `1`.
