The reviewer owns a contract that clamps a value to 0 through 100 and preserves inputs already in range. The model supplies only the body. Inspect `tools.sd` and `review.sd` in the extracted folder.

```sh
deep guide repair
sh run.sh
```

The reviewer rejects the identity function, then verifies the corrected clamp. Check both entries in `observations.jsonl` in the printed run folder. The candidate bodies are checked without installing or executing them. Keep logs containing local paths private.

Try a body that always returns zero. It satisfies a range-only contract but fails the preservation rule. Retain both reports when comparing repairs.
