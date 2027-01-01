Start with a small rule from an existing application. This example rounds a positive number of seconds up to whole minutes. Zero and negative values cost nothing. Save the original outputs before writing the replacement.

```sh
deep verify port.sd --json
./port
```

Expect `2` for 61 seconds. The test compares seven saved results, including 59, 60 and 61 seconds. Change the divisor to 59 only in the implementation and verify that the independent fixtures catch the discrepancy.

For a migration from Blood or another language, preserve a runnable baseline and record inputs, outputs and errors first. Port a single boundary, compare results and investigate mismatches before measuring speed.
