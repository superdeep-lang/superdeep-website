"""Trusted loopback preflight for the single-function Python editor example.

The default checker parses source without executing it. Only use --examples
with trusted local exercise inputs. Its limited child process is not a sandbox.
"""

import argparse
import ast
import copy
import hashlib
import json
from http.server import BaseHTTPRequestHandler, HTTPServer
from pathlib import Path
import resource
import subprocess
import symtable
import sys

LIMIT = 16384
SAFE = "abs all any bool dict enumerate filter float frozenset int len list map max min next iter range reversed set sorted str sum tuple type zip isinstance ord chr".split()
METHODS = set(
    "add append clear copy count difference discard endswith extend find fromkeys get index insert isalnum isascii isdigit isdecimal isalpha islower isupper isspace issubset items join keys lower move_to_end pop popitem remove replace reverse setdefault sort split startswith strip union update values".split()
)
BLOCKED = (
    ast.Import,
    ast.ImportFrom,
    ast.ClassDef,
    ast.With,
    ast.AsyncWith,
    ast.Global,
    ast.Nonlocal,
    ast.AsyncFunctionDef,
    ast.Await,
)


def check_symbols(table, defined):
    for symbol in table.get_symbols():
        if (
            symbol.is_referenced()
            and symbol.is_global()
            and symbol.get_name() not in defined
        ):
            raise ValueError(
                f"Undefined or unavailable name {symbol.get_name()}. Use only local definitions and basic builtins."
            )
    for child in table.get_children():
        check_symbols(child, defined)


def stored_names(node):
    return {
        x.id
        for x in ast.walk(node)
        if isinstance(x, ast.Name) and isinstance(x.ctx, ast.Store)
    }


def local_nodes(node):
    for child in ast.iter_child_nodes(node):
        if isinstance(child, (ast.FunctionDef, ast.Lambda)):
            continue
        yield child
        yield from local_nodes(child)


def comprehension_reads(fn):
    # A comprehension may close over a function local that is bound only
    # later, e.g. an immediately evaluated filter using a later loop index.
    params = {a.arg for a in (*fn.args.posonlyargs, *fn.args.args, *fn.args.kwonlyargs)}
    assigned = {}
    for node in local_nodes(fn):
        if isinstance(node, (ast.For, ast.Assign, ast.AnnAssign)):
            for target in (
                node.targets if isinstance(node, ast.Assign) else [node.target]
            ):
                for name in stored_names(target):
                    assigned[name] = min(assigned.get(name, node.lineno), node.lineno)
    for node in local_nodes(fn):
        if not isinstance(node, (ast.ListComp, ast.SetComp, ast.DictComp)):
            continue
        local = set().union(*(stored_names(g.target) for g in node.generators))
        for x in local_nodes(node):
            if (
                isinstance(x, ast.Name)
                and isinstance(x.ctx, ast.Load)
                and x.id not in params | local
                and assigned.get(x.id, 0) > node.lineno
            ):
                raise ValueError(
                    f"Line {x.lineno}: {x.id} is used before its first assignment. Bind the variable in the comprehension."
                )


def borrowed(node, names):
    while isinstance(node, ast.Subscript) and not isinstance(node.slice, ast.Slice):
        node = node.value
    return isinstance(node, ast.Name) and node.id in names


def mutations(statements, parameters):
    # Conservative preflight for this exercise's input-preservation rule.
    # Restrict propagation to straight-line aliases and simple loops.
    names = parameters.copy()
    for stmt in statements:
        targets = []
        if isinstance(stmt, ast.Assign):
            targets = stmt.targets
        if isinstance(stmt, (ast.AnnAssign, ast.AugAssign)):
            targets = [stmt.target]
        if isinstance(stmt, ast.Delete):
            targets = stmt.targets
        for target in targets:
            if isinstance(target, ast.Subscript) and borrowed(target.value, names):
                raise ValueError(
                    f"Line {stmt.lineno}: assignment mutates input data. Copy the affected record before changing it."
                )
            if isinstance(target, ast.Name) and isinstance(
                stmt, (ast.Assign, ast.AnnAssign)
            ):
                if borrowed(stmt.value, names):
                    names.add(target.id)
                else:
                    names.discard(target.id)
        if isinstance(stmt, ast.Expr) and isinstance(stmt.value, ast.Call):
            target = stmt.value.func
            if (
                isinstance(target, ast.Attribute)
                and target.attr
                in {
                    "sort",
                    "reverse",
                    "update",
                    "pop",
                    "clear",
                    "remove",
                    "append",
                    "extend",
                    "insert",
                    "discard",
                    "add",
                    "popitem",
                }
                and borrowed(target.value, names)
            ):
                raise ValueError(
                    f"Line {stmt.lineno}: {target.attr} mutates an input. Work on a copy."
                )
        if isinstance(stmt, ast.For):
            scope = names - stored_names(stmt.target)
            seq = stmt.iter
            if borrowed(seq, names):
                scope.update(stored_names(stmt.target))
            if (
                isinstance(seq, ast.Call)
                and isinstance(seq.func, ast.Attribute)
                and borrowed(seq.func.value, names)
            ):
                if seq.func.attr == "values":
                    scope.update(stored_names(stmt.target))
                if (
                    seq.func.attr == "items"
                    and isinstance(stmt.target, ast.Tuple)
                    and len(stmt.target.elts) == 2
                ):
                    scope.update(stored_names(stmt.target.elts[1]))
            mutations(stmt.body, scope)
            mutations(stmt.orelse, names)
        if isinstance(stmt, (ast.If, ast.While)):
            mutations(stmt.body, names)
            mutations(stmt.orelse, names)


def validate(source, entry, arity):
    if not 0 < len(source.encode()) <= LIMIT:
        raise ValueError("Expected a complete file of at most 16384 bytes.")
    tree = ast.parse(source)
    functions = {}
    for node in tree.body:
        if not isinstance(node, ast.FunctionDef) or node.decorator_list:
            raise ValueError(
                "Define only functions. No imports, decorators or top-level statements."
            )
        if node.name in functions:
            raise ValueError("Duplicate function " + node.name)
        functions[node.name] = node
    fn = functions.get(entry)
    if (
        fn is None
        or len(fn.args.posonlyargs) + len(fn.args.args) != arity
        or fn.args.kwonlyargs
    ):
        raise ValueError(f"Keep {entry} with its {arity} positional arguments.")
    for node in ast.walk(tree):
        if isinstance(node, BLOCKED):
            raise ValueError(
                f"Line {node.lineno}: use only functions and builtins. No imports or external state."
            )
        if isinstance(node, ast.Attribute) and node.attr not in METHODS:
            raise ValueError(f"Line {node.lineno}: unsupported method {node.attr}.")
        if isinstance(node, ast.Name) and node.id.startswith("__"):
            raise ValueError("Reserved name")
        if isinstance(node, ast.FunctionDef) and node.decorator_list:
            raise ValueError("No decorators")
    check_symbols(
        symtable.symtable(source, "candidate.py", "exec"), set(functions) | set(SAFE)
    )
    comprehension_reads(fn)
    mutations(fn.body, {a.arg for a in (*fn.args.args, *fn.args.posonlyargs)})
    compile(tree, "candidate.py", "exec")
    return tree


def fixture(data):
    cases = ast.literal_eval(data)
    if not isinstance(cases, list) or not 1 <= len(cases) <= 64:
        raise ValueError("Expected one to 64 (arguments,expected) pairs")
    for args, _ in cases:
        if not isinstance(args, tuple):
            raise ValueError("Expected a tuple of arguments")
    return cases


def evaluate(request):
    source, entry, arity, cases = request
    tree = validate(source, entry, arity)
    builtins = {name: vars(__import__("builtins"))[name] for name in SAFE}
    builtins["type"] = lambda value: type(value)
    scope = {"__builtins__": builtins}
    exec(compile(tree, "candidate.py", "exec"), scope)
    errors = []
    for args, expected in fixture(cases):
        inputs = copy.deepcopy(args)
        try:
            actual = scope[entry](*inputs)
            if inputs != args:
                errors.append(
                    f"{entry}{args!r} modified an input. Leave inputs unchanged."
                )
            elif actual != expected:
                errors.append(f"{entry}{args!r} expected {expected!r}, got {actual!r}.")
        except Exception as exc:
            errors.append(f"{entry}{args!r} raised {type(exc).__name__}: {exc}")
        if len(errors) == 2:
            break
    return " ".join(errors)[:640]


class Checker:
    def __init__(self, original, cases=None):
        fn = ast.parse(original).body[0]
        if not isinstance(fn, ast.FunctionDef):
            raise ValueError("Expected a function first")
        self.entry = fn.name
        self.arity = len(fn.args.args) + len(fn.args.posonlyargs)
        self.original = original
        self.cases = cases
        if cases is not None:
            fixture(cases)

    def check(self, source):
        if source == self.original:
            return False, "The proposed file is unchanged."
        try:
            validate(source, self.entry, self.arity)
        except SyntaxError as exc:
            return False, f"Line {exc.lineno}: {exc.msg}"
        except (ValueError, TypeError, RecursionError, OverflowError) as exc:
            return False, str(exc)[:400] or "Invalid Python."
        if self.cases is None:
            return True, "Static checks passed."
        try:
            child = subprocess.run(
                [sys.executable, "-I", "-S", "-B", Path(__file__).resolve(), "--child"],
                text=True,
                input=json.dumps([source, self.entry, self.arity, self.cases]),
                capture_output=True,
                env={},
                timeout=3,
                check=True,
            )
        except subprocess.TimeoutExpired:
            return (
                False,
                "Public examples timed out. Check loop progress and termination.",
            )
        issue = json.loads(child.stdout)["issue"]
        return (False, issue) if issue else (True, "Public examples passed.")

    def review(self, raw):
        p = json.loads(raw)
        args = p["arguments"]
        if p["tool"] != "write" or set(args) != {"path", "content"}:
            raise ValueError("Expected write")
        if args["path"] not in ("solution.py", str(Path.cwd() / "solution.py")):
            raise ValueError("Expected solution.py")
        ok, feedback = self.check(args["content"])
        return dict(sha256=hashlib.sha256(raw).hexdigest(), ok=ok, feedback=feedback)


class Handler(BaseHTTPRequestHandler):
    protocol_version = "HTTP/1.1"

    def log_message(self, *args):
        pass

    def do_POST(self):
        self.connection.settimeout(5)
        try:
            n = int(self.headers["Content-Length"])
            if (
                self.path != "/verify"
                or not 0 < n <= 131072
                or self.headers.get("Origin")
                or self.headers.get("Host") != f"127.0.0.1:{self.server.server_port}"
                or self.headers.get_content_type() != "application/json"
            ):
                raise ValueError("invalid request")
            raw = self.rfile.read(n)
            if len(raw) != n:
                raise ValueError("length mismatch")
            result = self.server.checker.review(raw)
            self.server.record(raw, result)
            body = json.dumps(result).encode()
        except (ValueError, TypeError, KeyError, AttributeError, RecursionError):
            self.send_error(400)
            return
        except Exception:
            self.send_error(500)
            return
        self.send_response(200)
        self.send_header("Connection", "close")
        self.send_header("Content-Type", "application/json")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)


def server(checker, port=0):
    peer = HTTPServer(("127.0.0.1", port), Handler)
    peer.checker = checker
    peer.record = lambda raw, decision: None
    return peer


def main():
    if sys.argv[1:] == ["--child"]:
        resource.setrlimit(resource.RLIMIT_CPU, (2, 2))
        resource.setrlimit(resource.RLIMIT_FSIZE, (0, 0))
        print(json.dumps(dict(issue=evaluate(json.load(sys.stdin)))))
        return
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument("--examples", type=Path)
    p.add_argument("--port", type=int, default=0)
    args = p.parse_args()
    checker = Checker(
        Path("solution.py").read_text(),
        args.examples.read_text() if args.examples else None,
    )
    with server(checker, args.port) as peer:
        print(peer.server_port, flush=True)
        peer.serve_forever()


if __name__ == "__main__":
    main()
