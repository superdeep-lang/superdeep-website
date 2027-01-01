"""Replay trusted fixtures with the Superdeep editor and an independent verifier."""
from contextlib import contextmanager
from http.server import BaseHTTPRequestHandler, HTTPServer
import json
from pathlib import Path
import subprocess
from threading import Thread

import verify

ORIGINAL = "def clamp(x):\n    return x\n"
FIRST = "def clamp(x):\n    return min(8, x)\n"
REPAIR = "def clamp(x):\n    return max(1, min(8, x))\n"
CASES = "[((-3,), 1), ((6,), 6), ((20,), 8)]"
TARGET = Path("solution.py")


def action(turn, name, body=None):
    args = {"path": TARGET.name}
    if body is not None:
        args["content"] = body
    return {"id": str(turn), "tool": name, "arguments": args}


class ScriptedModel(BaseHTTPRequestHandler):
    """Fixed inputs make it possible to reproduce the same failure offline."""
    protocol_version = "HTTP/1.1"

    def log_message(self, *args):
        pass

    def do_POST(self):
        self.connection.settimeout(5)
        n = int(self.headers.get("Content-Length", "0"))
        if self.path != "/next" or self.headers.get("Origin") or not 0 < n <= 131072:
            self.send_error(400)
            return
        turns = json.loads(self.rfile.read(n))["turns"]
        self.server.snapshots.append(TARGET.read_text())
        if not turns:
            response = action(1, "read")
        elif len(turns) == 1:
            response = action(2, "write", FIRST)
        elif len(turns) == 2 and "expected 1" in json.dumps(turns[-1]["observation"]):
            response = action(3, "write", REPAIR)
        elif len(turns) == 3 and turns[-1]["observation"].get("verified"):
            response = {"final": "Saved the checked edit."}
        else:
            response = {"cancel": True}
        body = json.dumps(response).encode()
        self.send_response(200)
        self.send_header("Content-Type", "application/json")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)


@contextmanager
def serve(server):
    with server:
        worker = Thread(target=server.serve_forever, args=(0.05,), daemon=True)
        worker.start()
        try:
            yield server
        finally:
            server.shutdown()
            worker.join()


def replay():
    with TARGET.open("x") as f:
        f.write(ORIGINAL)
    checks = []
    with serve(HTTPServer(("127.0.0.1", 0), ScriptedModel)) as model, \
            serve(verify.server(verify.Checker(ORIGINAL, CASES))) as checker:
        model.snapshots = []
        checker.record = lambda raw, result: checks.append(result)
        command = ["./editor", "agent", "--allow", "read,write",
                   "--model", f"http://127.0.0.1:{model.server_port}/next",
                   "--verify", "write", str(checker.server_port),
                   "Read solution.py and clamp x to the inclusive range 1 to 8."]
        run = subprocess.run(command, capture_output=True, text=True, timeout=65)
        if run.returncode:
            raise SystemExit(run.stderr or run.stdout)
        reply = json.loads(run.stdout)
    if (reply["turns"] != 4 or model.snapshots != [ORIGINAL] * 3 + [REPAIR]
            or [r["ok"] for r in checks] != [False, True] or TARGET.read_text() != REPAIR):
        raise SystemExit("Unexpected edit or review sequence.")
    print("Scripted model · local Superdeep editor · three example cases")
    print("Read       ", ORIGINAL.strip().splitlines()[-1].strip())
    print("Rejected   ", checks[0]["feedback"])
    print("Unchanged  ", "The first proposal did not replace solution.py.")
    print("Accepted   ", checks[1]["feedback"])
    print("Saved      ", REPAIR.strip().splitlines()[-1].strip())


if __name__ == "__main__":
    replay()
