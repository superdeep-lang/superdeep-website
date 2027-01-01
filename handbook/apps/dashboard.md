A terminal is interactive only if both input and output are attached to a TTY. In a script, the program runs a deterministic snapshot instead.

```sh
./dashboard --snapshot
./dashboard
```

The snapshot prints `Verify`. In a terminal, press `j` to move down, `k` to move up and `q` to quit. The raw-mode handle stays in scope until the loop ends. Exiting the scope restores the terminal.

Extend the list and check both end positions. Keep the snapshot path so a coding agent can test selection in a non-interactive workspace.
