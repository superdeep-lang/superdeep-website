Keep a single queue in your project folder. The first line is the next task. `std.cli` reads flags, `std.fs` persists lines and `json.quote` escapes each value for another program.

```sh
./tasks --add 'Read the guide'
./tasks --add 'Build a tool'
./tasks
./tasks --done
```

The third invocation prints `{"next":"Read the guide"}`. The fourth removes one line and prints `{"next":"Build a tool"}`. Run `./tasks --done` twice more. The final call must report an empty queue and exit with code 2.

Use a disposable folder. This single-writer example rewrites `queue.txt` on completion. A useful extension is to write a temporary file and rename it on success.
