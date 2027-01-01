The worker owns the first JSON batch. The main thread handles the second and joins the worker exactly once. Both return integers, so no shared mutable accumulator is needed.

```sh
./rollup
```

Expect `52` from 42 plus 10. The test covers an empty batch and a boolean where an integer is required. Change one batch to `[1,2,3]` and predict the sum first. The example uses small, trusted integer arrays. Validate the top-level kind and handle overflow before accepting arbitrary input.
