# std.map

Store and retrieve values by key.

```sd
import std.map
```

[Related guide](https://superdeep-lang.org/docs/collections-and-callbacks/) · [Module source](https://github.com/superdeep-lang/superdeep/blob/v0.1.0-alpha.1/std/map.sd)

## Map

Dense entries in insertion order. Zero is the empty bucket, so slots store one-based indices and never expose pointers into growable storage.

```sd
pub struct Map[K,V] { keys: Vec[K], values: Vec[V], slots: Vec[int] }
```

## new

```sd
pub fn new[K,V]() -> Map[K,V]
```

## put

```sd
pub fn put[K,V](inout m: Map[K,V], key: K, move value: V)
```

## exchange

Return the old value by transfer, including move-only values.

```sd
pub fn exchange[K,V](inout m: Map[K,V], key: K, move value: V) -> Option[V]
```

## get

```sd
pub fn get[K,V](m: Map[K,V], key: K) -> Option[V]
```

## key_at

```sd
pub fn key_at[K,V](m: Map[K,V], i: int) -> K
```

## value_at

```sd
pub fn value_at[K,V](m: Map[K,V], i: int) -> V
```

## contains

```sd
pub fn contains[K,V](m: Map[K,V], key: K) -> bool
```

## remove

Removing an entry preserves insertion order. Rebuild the one-based directory because a shift changes the index of every later entry.

```sd
pub fn remove[K, V](inout m: Map[K, V], key: K) -> Option[V]
```

## clear

```sd
pub fn clear[K, V](inout m: Map[K, V])
```

## count

```sd
pub fn count[K, V](m: Map[K, V]) -> int
```

## keys

```sd
pub fn keys[K, V](m: Map[K, V]) -> Vec[K]
```
