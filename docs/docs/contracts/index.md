# Contracts and unit tests

A test checks a particular input. A contract describes a property the compiler must establish. Combining them helps you find mistakes in the implementation and gaps in the specification.

## Check a quota

Save this as `quota.sd`.

```sd
pub verified fn quota(requested: int) -> int
    ensures(result >= 0 and result <= 100) {
    if requested < 0 { return 0 }
    if requested > 100 { return 100 }
    return requested
}

fn test_quota() {
    assert(quota(-1) == 0)
    assert(quota(30) == 30)
    assert(quota(101) == 100)
}

fn main() {
    println(quota(125))
}
```

```sh
deep verify quota.sd --json --min-proofs 1
deep test quota.sd --release
deep run quota.sd
```

The proof checks the output range and the tests exercise three requests. The program prints `100`.

## Try an incorrect implementation

Temporarily replace the body of `quota` with `return 0`. Leave the `ensures` clause and the tests unchanged. Run the verification and test commands again.

Zero is inside the permitted range, so the contract still holds. The test for a request of 30 fails. Restore the original body and rerun both commands. Keep the regression test.

## Inspect the result

Run `deep explain quota.sd --json` to inspect remaining runtime checks. The [contracts reference](https://superdeep-lang.org/docs/language/#contracts-and-verification) explains preconditions, postconditions and proof limits. The [verification lab](https://superdeep-lang.org/verification/) lets you compare implementations in the browser.
