# std.map

Store and retrieve values by key.

```sd
import std.map
```

[Related guide](https://superdeep-lang.org/docs/collections-and-callbacks/) · [Module source](https://github.com/superdeep-lang/superdeep/blob/v0.1.0-alpha.1/std/map.sd)

[Run a working example](#working-example)

## Map

Dense entries in insertion order. Zero is the empty bucket, so slots store one-based indices and never expose pointers into growable storage.

```sd
pub struct Map[K,V] { keys: Vec[K], values: Vec[V], slots: Vec[int] }
```

## new

Create an empty insertion-ordered map for the chosen key and value types.

```sd
pub fn new[K,V]() -> Map[K,V]
```

## put

Insert or replace a value, transferring ownership into the map.

```sd
pub fn put[K,V](inout m: Map[K,V], key: K, move value: V)
```

## exchange

Return the old value by transfer, including move-only values.

```sd
pub fn exchange[K,V](inout m: Map[K,V], key: K, move value: V) -> Option[V]
```

## get

Look up a key. Match the optional result before reading its value.

```sd
pub fn get[K,V](m: Map[K,V], key: K) -> Option[V]
```

## key_at

Return the key at an insertion-order index. Keep the index below count.

```sd
pub fn key_at[K,V](m: Map[K,V], i: int) -> K
```

## value_at

Return the value at the same index used by key_at.

```sd
pub fn value_at[K,V](m: Map[K,V], i: int) -> V
```

## contains

Check membership without retrieving a value.

```sd
pub fn contains[K,V](m: Map[K,V], key: K) -> bool
```

## remove

Removing an entry preserves insertion order. Rebuild the one-based directory because a shift changes the index of every later entry.

```sd
pub fn remove[K, V](inout m: Map[K, V], key: K) -> Option[V]
```

## clear

Remove all entries from the supplied map.

```sd
pub fn clear[K, V](inout m: Map[K, V])
```

## count

Return the number of distinct keys currently stored.

```sd
pub fn count[K, V](m: Map[K, V]) -> int
```

## keys

Collect the map’s keys into a new vector in insertion order.

```sd
pub fn keys[K, V](m: Map[K, V]) -> Vec[K]
```

## Working example

Move values into the map and check for an absent key before unwrapping. Replacing a value preserves the key count.

[Download example.sd](https://superdeep-lang.org/docs/std-map/example.sd) · [Related tutorial](https://superdeep-lang.org/docs/collections-and-callbacks/)

```sd
import std.map

fn main() {
    var prices = map.new[str, int]()
    map.put(inout prices, "book", 7)
    map.put(inout prices, "book", 9)
    assert(map.count(prices) == 1)
    assert(is_None(map.get(prices, "pen")))
    println(as_Some(map.get(prices, "book")))
}
```

Run `deep run example.sd --release` in a fresh directory. Expect `9`.
