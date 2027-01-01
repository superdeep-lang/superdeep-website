# Build a coding agent harness

A Superdeep agent reads one small Python file, proposes an edit and gets
feedback before the editor can replace it. The editor only has read and
write tools. Keep this example on a private machine with disposable data.

## 1. Prepare

Use Superdeep 0.1.0-alpha.1 with Clang, Python 3.11+ and permission to
listen on loopback. From the matching compiler kit directory, run
`export PATH="$PWD/bin:$PATH"` for this terminal. Change into the extracted
coding-harness folder. Run `deep doctor` and `deep guide repair`.

## 2. Replay

Run `sh run.sh`. Each run uses a new run.* directory and two temporary
loopback ports. The model is scripted. No account or model download is
needed. The compiled editor, verifier and changes to solution.py are real.

The first proposal clamps only the upper bound. With input -3, the verifier
expects 1. It rejects the write and the model sees the failure. The next
proposal clamps both ends. The demo checks the file before and after both
writes and tests -3, 6 and 20. Read solution.py in the printed directory.

The editor is implemented in tools.sd. The generated main.sd hosts the
agent loop. replay.py supplies fixed actions and verify.py runs the three
trusted examples in a child process. This is not a sandbox. Use only the
supplied trusted fixtures here. Never put untrusted model output into this
example checker. proof.json describes compiler checks on the host, separate
from the three behavioral examples.

## 3. Try a local model, optionally

With Ollama running locally on port 11434 and qwen3.5:9b already installed,
run `sh run.sh --ollama`. No downloads are made. The model receives the
disposable exercise and tool observations. In this mode the verifier only
checks static restrictions and the function signature. Review solution.py
and session.json. The model's code is never executed. A successful write
does not establish that the function behaves correctly.

## 4. Make it yours

Try showing a before-and-after diff or counting rejected edits. Keep the
single-file boundary, tool permissions and independent review. Verify that
a rejected edit leaves the original untouched. Keep session files private.
