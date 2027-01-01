# Calling the Superdeep decoder from Python

From the repository root, build the library and generated module beside a
copy of the example in a disposable directory.

```sh
cargo build --release --locked --offline
export PATH="$PWD/target/release:$PATH"
mkdir -p build/codec
cp examples/flate/codec.sd examples/flate/decode.py build/codec/
deep verify build/codec/codec.sd
deep build build/codec/codec.sd --lib --release
deep bind build/codec/codec.sd --python
printf 'hello' | gzip -c | python3 -B build/codec/decode.py
```

Pass `--raw` for a raw DEFLATE stream. In Python, `decode.decode(data)`
returns a bytearray. `codec.decode(data, gzip, dst)` borrows input and
writable output. It returns a negative number on a format or size error
and otherwise reports the uncompressed length. When the output does not
fit, the destination is unchanged. The Python helper retries once with the
reported size. Each call decodes into a growing vector once. Its initial
size uses the destination capacity as a hint capped at 8 MiB. Only after
validating the complete stream, including gzip member CRCs, does the
adapter copy into a sufficiently large destination. An invalid stream also
leaves the destination untouched.

For a known capacity call `codec.decode_into(data, gzip, dst)`. It decodes
directly into the destination in one pass. A negative result means malformed
input, insufficient space or a capacity above 256 MiB. Discard any partial
output after such a failure. The retryable `decode`
still accepts oversized destinations for valid outputs within the cap.
`flate.length_hint` skips payload CRCs and is unsuitable for validation.

The output limit is 256 MiB across all members. A raw stream has no CRC. For untrusted
data, choose an application-level input budget and use a checked container.
