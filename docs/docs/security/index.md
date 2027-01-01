# Security

Superdeep 0.1.0-alpha.1 is experimental. Include the exact revision,
executable SHA-256 and, when available, the compiler ID from
`deep describe --json` in reports. See the [threat model](https://superdeep-lang.org/docs/threat-model/) for compiler
input limits, package locks and verification certificates. Treat native
programs and their subprocesses as trusted local code. Only instantiate
trusted Wasm modules with the generated bindings.

## Report a vulnerability

On the Superdeep repository, use **Security → Report a vulnerability**
when available. If the option is unavailable, ask a maintainer to arrange
a private channel. A public request for contact should contain no details
of the issue. Keep reproductions and sensitive logs private.

Include the commit, OS and architecture, Rust and Clang versions, build
flags, smallest input, command and expected and observed behavior. For
editor reports, include the order of messages and whether files or
directories were symlinks. For native calls, include the binding, types,
buffer lengths and lifetime. Remove credentials, machine paths and
private data from logs and fixtures. Identify any incorrect proof or
difference between debug and release.

## Running unfamiliar projects

Review the manifest, dependency sources, lock diff, imports and build
tools before use. Use a disposable account or container with restricted
filesystem access, network disabled and process, memory and time limits.
Keep editor sessions and build caches separate across trust boundaries.
Review Git destinations before `deep fetch`. Pin the compiler revision
separately when replaying [verification certificates](https://superdeep-lang.org/docs/packages/).
Programs and native libraries have their host's privileges.

## TLS and storage

TLS uses the host's OpenSSL 3 implementation. Keep it patched. Only use a
trusted library path in `SDEEP_OPENSSL_LIB`, a trusted CA bundle and
owner-readable private keys. Never set loader or trust paths from a
request. The wrapper has not received an independent security audit. Do not expose the
loopback fixtures or their temporary certificates to public traffic.

SHA-256 and HMAC outputs are binary strings. `ct_eq` permits the input
lengths to be observable. The runtime makes no secret-erasure guarantee.
SQL files assume a trusted directory and one writer. WAL checksums detect
accidental corruption and provide no authentication. Never concatenate
untrusted input into SQL scripts.
