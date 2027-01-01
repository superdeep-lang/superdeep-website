"""Optional local model session. Check syntax and policy without running model code."""
from http.client import HTTPConnection
import json
import os
from pathlib import Path
import subprocess

import verify
from replay import serve, ORIGINAL, TARGET


def run():
    model = "qwen3.5:9b"
    conn = HTTPConnection("127.0.0.1", 11434, timeout=5)
    try:
        conn.request("GET", "/api/tags")
        tags = json.load(conn.getresponse())
        if not any(t["name"] == model for t in tags["models"]):
            raise SystemExit("This optional example needs qwen3.5:9b already installed.")
    except OSError as err:
        raise SystemExit("Open a local Ollama service on port 11434 first.") from err
    finally:
        conn.close()
    with TARGET.open("x") as f:
        f.write(ORIGINAL)
    with serve(verify.server(verify.Checker(ORIGINAL))) as checker:
        command = ["./editor", "agent", "--allow", "read,write",
                   "--ollama", model, "--verify", "write", str(checker.server_port),
                   "Read solution.py. Keep the name and signature. Write the complete file "
                   "with a single function that clamps the integer x between 1 and 8 "
                   "inclusive, preserving inputs in that range. Use no imports. Then finish."]
        run = subprocess.run(command, capture_output=True, text=True, timeout=75,
                             env=dict(os.environ, SDEEP_OLLAMA_PORT="11434"))
    Path("session.json").write_text(run.stdout)
    if run.returncode:
        raise SystemExit("Session incomplete. Inspect session.json and solution.py.")
    turns = json.loads(run.stdout)["transcript"]["turns"]
    if not any(turn["observation"].get("verified") is True for turn in turns):
        raise SystemExit("No verified write in the transcript.")
    print("Static checks passed. Review solution.py and session.json locally.")
    print("The proposed Python was saved without executing it. Behavior is untested.")


if __name__ == "__main__":
    run()
