# std.crypto

Digests, message authentication and random bytes. Unaudited in this alpha.

```sd
import std.crypto
```

[Related guide](https://superdeep-lang.org/docs/system/#tls-http-and-sql) · [Module source](https://github.com/superdeep-lang/superdeep/blob/v0.1.0-alpha.1/std/crypto.sd)

## sha256

```sd
pub fn sha256(data: bytes) -> str
```

## sha256_hex

```sd
pub fn sha256_hex(data: bytes) -> str
```

## hmac_sha256

```sd
pub fn hmac_sha256(key: bytes, data: bytes) -> str
```

## hmac_sha256_hex

```sd
pub fn hmac_sha256_hex(key: bytes, data: bytes) -> str
```

## ct_eq

```sd
pub fn ct_eq(a: bytes, b: bytes) -> bool
```

## random_bytes

```sd
pub fn random_bytes(count: int) -> Result[str, str]
```
