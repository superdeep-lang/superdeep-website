Use a disposable local PostgreSQL instance with peer authentication. No schema changes are needed. A two-row table exists only during the query. Set `SOCKET` to the full Unix socket filename for your instance, including the port suffix.

```sh
./ledger
./ledger "$SOCKET" "$USER" postgres pen
./ledger "$SOCKET" "$USER" postgres missing
```

The second command prints `7`. The last prints `Item not found`. The unit test exercises a closed descriptor without requiring a database. Run both live lookups separately to test the connection.

`query_params` binds the item as text at `$1`. Keep SQL and identifiers fixed. This client returns the first scalar and row count. It does not support binary values or SQL NULL parameters. Close the descriptor after any framing error.
