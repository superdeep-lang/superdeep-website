# Values, functions and loops

Create `basket.sd` in your lesson folder. Imagine a basket of products with prices stored in cents. We will add up the prices and apply a discount.

## Write a function

```sd
fn discounted(total: int, discount: int) -> int {
    if discount >= total { return 0 }
    return total - discount
}

fn main() {
    let prices = [200, 350, 125]
    var total = 0
    for i in 0..len(prices) {
        total += prices[i]
    }
    println(discounted(total, 75))
}
```

`int` is a signed integer. The return type follows `->`. Inside `discounted` the early return keeps a large discount from producing a negative bill.

## Follow the loop

| Iteration | Index | Price | Running total |
| --- | --- | --- | --- |
| First | 0 | 200 | 200 |
| Second | 1 | 350 | 550 |
| Third | 2 | 125 | 675 |

Use `let` for a binding that stays fixed. Use `var` when you need to update it. The range `0..len(prices)` starts at zero and excludes the upper bound. `prices[i]` reads one value at a time.

```sh
deep check basket.sd
deep run basket.sd
```

The program prints `600`. Change the discount to `700`. Predict the result before running it. Then add a fourth item and check whether the loop needs to change.

## Where to look next

Read [values and mutation](https://superdeep-lang.org/docs/language/#values-and-mutation) for the type rules or [expressions and statements](https://superdeep-lang.org/docs/language/#expressions-and-statements) for operators and control flow.
