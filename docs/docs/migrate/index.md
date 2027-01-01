# Keep Python for orchestration and compile hot paths to Superdeep

This example summarizes a batch of NDJSON access events. [The Python version](https://github.com/superdeep-lang/superdeep/blob/v0.1.0-alpha.1/examples/migrate/pipeline_py.py) decodes each record, filters routes and computes counters. [The accelerated version](https://github.com/superdeep-lang/superdeep/blob/v0.1.0-alpha.1/examples/migrate/pipeline_sdeep.py) passes the original byte buffer to [one native function](https://github.com/superdeep-lang/superdeep/blob/v0.1.0-alpha.1/examples/migrate/accel.sd). Both scripts use [the same Python entry point](https://github.com/superdeep-lang/superdeep/blob/v0.1.0-alpha.1/examples/migrate/common.py) for file I/O, exit codes and report formatting. Only the standard library is needed in Python.

## Try both implementations

From the repository root, with Rust, Clang and Python 3 installed, run the following commands.

```sh
cargo build --release --locked --offline
export PATH="$PWD/target/release:$PATH"
mkdir -p build/migrate
case "$(uname)" in
  Darwin) ext=dylib ;;
  Linux) ext=so ;;
esac
deep build examples/migrate/accel.sd --release --lib -o "build/migrate/libaccel.$ext"
deep bind examples/migrate/accel.sd --python -o build/migrate/accel.py
export PYTHONPATH="$PWD/build/migrate"
unset SDEEP_LIBRARY
python3 -B examples/migrate/pipeline_py.py examples/migrate/sample.ndjson
python3 -B examples/migrate/pipeline_sdeep.py examples/migrate/sample.ndjson
```

Both commands print the same line.

```json
{"events":4,"selected":3,"errors":1,"score":12}
```

A path of `-` reads stdin. The examples hold the batch in memory. For larger files pass complete, bounded batches of lines to `summarize(payload)` and add their four counters.

## Recovery in the same process

```sh
python3 -B examples/migrate/pipeline_sdeep.py --demo-recovery examples/migrate/sample.ndjson
```

The script first submits a truncated event, catches `RuntimeError` and prints a diagnostic to stderr. It then submits the supplied batch through the same binding and prints the normal report. An actual malformed file exits with status 2 and reports the one-based line number. Hosts can catch the exception, quarantine that batch and continue. Native code validates the full batch before writing to the four-element `array("q")`. The [FFI boundary](https://superdeep-lang.org/docs/native/#recovering-from-a-runtime-error) itself cannot roll back earlier writes.

## What counts

Each UTF-8 line must be an object with unique keys, a string `path`, an integer `status` from 100 to 599, and a numeric `latency_ms` between 0 and 86,400,000. Extra fields are ignored. Each selected path matches `^/api/(orders|payments)/[0-9]+$`. A selected request contributes one point, plus two for at least 200 ms and five for a server error (500–599). For example, the failed payment in the sample contributes eight points. Empty input gives four zeros.

Stay within this schema. Python and Superdeep have different general-purpose JSON policies, including duplicate keys, non-standard numeric constants and nesting limits. The native parser enforces the [Superdeep JSON rules](https://superdeep-lang.org/docs/json/).
