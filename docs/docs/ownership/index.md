# Ownership and error handling

A collection has an owner. A function can borrow it for reading, request exclusive access to change it or take ownership with `move`. Use the smallest level of access your function needs.

## Read and update a vector

Save the following program as `scores.sd`.

```sd
fn record(inout scores: Vec[int], score: int) {
    push(inout scores, score)
}

fn latest(scores: Vec[int]) -> Option[int] {
    if len(scores) == 0 { return Option.None }
    return Option.Some(scores[len(scores) - 1])
}

fn main() {
    var scores = Vec[int]()
    record(inout scores, 42)
    match latest(scores) {
        Some(value) => { println(value) }
        None => { println("No scores") }
    }
}
```

`record` borrows the vector exclusively for the call. The caller marks the argument `inout` too. After the call, `main` still owns the vector and can pass it to `latest` for reading.

## Handle the empty case

```sh
deep check scores.sd
deep run scores.sd
```

The program prints `42`. Remove the call to `record` and run again. The program prints `No scores`. The empty case returns before the indexing expression runs.

## Choose a return type

Use `Option[T]` for a value that can be absent. Use `Result[T, E]` when a caller also needs a reason for failure. A match checks the variants explicitly. If a function takes a parameter by `move`, ownership passes to that function. The caller cannot use the moved value again.

See [generics, ownership and errors](https://superdeep-lang.org/docs/language/#generics-ownership-and-errors) and [working with collections](https://superdeep-lang.org/docs/collections-and-callbacks/).
