# Optional AWS-LC transport on Linux

Superdeep uses OpenSSL 3 unless an operator explicitly selects an
AWS-LC adapter. The switch applies to clients and servers in a process,
including blocking, async and shared-listener paths. A trusted absolute
path is required. An invalid selection, missing function, incompatible
table size, OpenSSL library override or explicit OPENSSL_CONF makes
TLS initialization fail. Reconfigure by restarting the program.

The adapter links the upstream static libraries with hidden symbols and
exports only the versioned table initializer. No provider-owned object
crosses between two implementations. The runtime continues to own the
descriptor, deadline, retry state and Linux MSG_NOSIGNAL output BIO.
AWS-LC supplies TLS, certificate chain and peer identity verification.
The minimum is TLS 1.2 with ECDHE and AEAD. The adapter enables the
X25519MLKEM768 group, TLS 1.3 AES-256-GCM, ChaCha20-Poly1305 and
AES-128-GCM and requests two tickets by default. The explicit no-ticket
API requests zero. Check the negotiated profile on the intended host.
OpenSSL-specific policy files and provider modules do not configure AWS-LC.
This is an opt-in evaluation path with its own trust-store and update
requirements. No compliance claim is made.

## Build and test

Use a clean AWS-LC v5.19.0 checkout, CMake, Ninja, Perl, Go, GCC and G++.
The script checks the source commit before building. Choose a fresh build
directory. Install only an adapter built and verified by the operator.
The environment variable selects executable code and must be trusted.
Keep the unset default for the regular Linux gates and all Apple builds.

```sh
git clone --branch v5.19.0 --depth 1 https://github.com/aws/aws-lc.git build/aws-lc
sh scripts/build-aws-lc.sh build/aws-lc build/aws-build build/adapter.so
python3 -B tests/step64.py target/release/deep "$PWD/build/adapter.so"
SDEEP_AWS_LC_LIB="$PWD/build/adapter.so" build/server
```

The TLS fixture counts descriptors through os_entries and needs
LLVM. Its full client and server checks cover TLS 1.2 and 1.3, SNI,
untrusted certificates, wrong hostnames and ticket policies. The same
script also runs the bounded HTTPS client with both backends
and the strict native service. To exercise the adapter's BIO
callbacks directly with the static test libraries, run the following.

```sh
gcc -std=c11 -Wall -Wextra -Werror -O2 -DTEST_AWS_LC -Ibuild/aws-lc/include \
  tests/step62.c providers/aws_lc.c build/aws-build/ssl/libssl.a \
  build/aws-build/crypto/libcrypto.a -ldl -pthread -o build/bio64
build/bio64
```

## Per-process Linux launch

Use a trusted, immutable deployment directory. Record the SHA-256 of the
approved build independently. The launcher checks for a stale binary at
startup. A digest check cannot protect a path writable by someone else.

```sh
python3 -B scripts/with-aws-lc.py "$ADAPTER" "$APPROVED_SHA256" ./service --port 8443
```

Pass the compiled program path and its own arguments after the digest.
The launcher replaces itself, so the service has no Python request
handler. Existing provider overrides or OPENSSL_CONF are rejected.
Restart the program normally to return to the system provider. Test the
deployment's trust store before using the adapter with real clients.
