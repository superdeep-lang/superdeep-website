# Jobs · a Python CLI rewritten in Superdeep

Filter a JSON array of build jobs by name and elapsed milliseconds. Each
record needs a string `job` and an integer `ms`. The report lists matching
jobs in input order as tab-separated rows. Verbose mode runs POSIX `cksum`
on the source file and prints its checksum first.

From this directory, with the compiler on PATH, run the following.

```sh
deep build tool.sd --release -o /tmp/sdeep-jobs
/tmp/sdeep-jobs --help
/tmp/sdeep-jobs -v --match '^linux-' --min=500 --out /tmp/sdeep.tsv -- jobs.json
python3 -B tool.py -v --match '^linux-' --min=500 --out /tmp/python.tsv -- jobs.json
cmp /tmp/sdeep.tsv /tmp/python.tsv
```

The sample selects `linux-build` at 924 ms. Omit `--out` to write to stdout.
Use `--` before a path beginning with a dash. `--match` defaults to `.*` and
`--min` to zero. Use the common ASCII regex subset for portable output.
Python's Unicode regex language is broader. Invalid input diagnostics
are specific to each implementation.

[tool.py](https://github.com/superdeep-lang/superdeep/blob/v0.1.0-alpha.1/examples/pycli/tool.py) uses argparse, json, re, subprocess and pathlib.
[tool.sd](https://github.com/superdeep-lang/superdeep/blob/v0.1.0-alpha.1/examples/pycli/tool.sd) uses `std.cli`, `std.json`, `std.regex`, `std.process`
and `std.fs`. It walks the parsed token tape once, following each object's
`next` offset. Run `cargo test --offline step20_cli` for the byte comparisons.
