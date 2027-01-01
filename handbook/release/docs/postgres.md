# Bound PostgreSQL text parameters

Use `postgres.query_params(fd, sql, values)` on an authenticated local
session. The SQL contains positional placeholders such as `$1::text`.
The text values travel in a separate Bind message. Identifiers and SQL
must still come from trusted application code. An empty value represents
empty text. SQL NULL, binary parameters, remote authentication and
connection pooling are outside this API.

The client sends one unnamed Parse, Bind, Execute and Sync sequence.
Requests are limited to 256 parameters and 1 MiB in total. It rejects
embedded NUL before sending. Server failures arrive as `Response.failed`
with the ReadyForQuery transaction status. Roll back a failed transaction.
Close the session after a framing or I/O error. The existing response
model reports row count and the first single-column scalar.

`python3 -B tests/step42.py target/release/deep` checks the exact bytes
against an independent Unix socket peer and rejects five malformed or
incomplete replies.
