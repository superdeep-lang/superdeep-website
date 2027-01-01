# std.crypto

Digests, message authentication and random bytes. Unaudited in this alpha.

```sd
import std.crypto
```

[Related guide](https://superdeep-lang.org/docs/system/#tls-http-and-sql) · [Module source](https://github.com/superdeep-lang/superdeep/blob/v0.1.0-alpha.1/std/crypto.sd)

[Run a working example](#working-example)

## sha256

Compute the SHA-256 digest of the supplied bytes in binary form.

```sd
pub fn sha256(data: bytes) -> str
```

## sha256_hex

Encode the SHA-256 digest as hexadecimal text suitable for file comparisons.

```sd
pub fn sha256_hex(data: bytes) -> str
```

## hmac_sha256

Compute a binary HMAC-SHA-256 tag over the input using the supplied key.

```sd
pub fn hmac_sha256(key: bytes, data: bytes) -> str
```

## hmac_sha256_hex

Compute an HMAC-SHA-256 tag and format it as hexadecimal text.

```sd
pub fn hmac_sha256_hex(key: bytes, data: bytes) -> str
```

## ct_eq

Compare two byte sequences using the runtime’s constant-time comparison primitive.

```sd
pub fn ct_eq(a: bytes, b: bytes) -> bool
```

## random_bytes

Request up to 16 MiB from the system random source. Check the result before using the bytes.

```sd
pub fn random_bytes(count: int) -> Result[str, str]
```

## Working example

Format a sample digest as lowercase hexadecimal. Each of the 32 bytes produces two characters. The alpha implementation remains unaudited.

[Download example.sd](https://superdeep-lang.org/docs/std-crypto/example.sd) · [Related tutorial](https://superdeep-lang.org/docs/system/)

```sd
import std.crypto

fn main() {
    let label = crypto.sha256_hex("demo")
    assert(len(label) == 2 * len(crypto.sha256("demo")))
    println(len(label))
}
```

Run `deep run example.sd --release` in a fresh directory. Expect `64`.
