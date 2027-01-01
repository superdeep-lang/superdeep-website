# A local REST API

Serve JSON over HTTP and handle a missing route.

[Download source](https://superdeep-lang.org/docs/app-status/status.sd) · [View code](#source-code) · [Agent prompt](#agent-prompt) · [All projects](https://superdeep-lang.org/apps/)

## 1. Prepare the project

Use an empty folder. Save the download as `status.sd`. Choose the [supported Mac setup](https://superdeep-lang.org/start/) or an existing [experimental Linux workspace](https://superdeep-lang.org/docs/workspaces/#prepared-linux-environment). Use local sample data.

```sh
deep --version
deep doctor --json
deep check status.sd
deep test status.sd --release
deep build status.sd --release -o status
```

## 2. Run the example

The normal entry point runs the handler in memory. The server option binds one ephemeral loopback port, accepts one request, closes the connection and exits. Use only a trusted local client.

```sh
./status
./status serve
```

Copy the printed URL into a second terminal and run `curl -i` followed by that URL. Expect HTTP 200 and `{"ready":true}`. Start a new server for the next request and change the printed path to `/missing`. Expect 404.

`http.read_head` parses one request before dispatch. `http.json_response` validates the JSON. Both sockets are owned by the caller. To add a route, test the method and path in `route` before touching the socket code.

## 3. Verify the result

GET /status must return HTTP 200 and a ready flag. Test a missing route for 404. See the [reference](https://superdeep-lang.org/docs/std-http/) for the underlying API.

## Agent prompt

```prompt
Use Superdeep 0.1.0-alpha.1. Serve JSON over HTTP and handle a missing route.
Read https://superdeep-lang.org/llms.txt and https://superdeep-lang.org/docs/app-status/index.md for the exact source and steps. Use https://superdeep-lang.org/docs/language/index.md for syntax. Consult https://superdeep-lang.org/docs/std-http/index.md and https://superdeep-lang.org/docs/commands/index.md.
Check uname -sm, deep --version and deep doctor --json in the workspace. Follow https://superdeep-lang.org/docs/workspaces/index.md for the selected host. Use the supported Apple Silicon kit only on Darwin arm64. Linux x86_64 requires an explicitly selected experimental source build already in the workspace. Ask before installing anything. If this workspace cannot run the compiler, provide a plan and clearly mark all unrun checks. Use a fresh local directory and sample data.
GET /status must return HTTP 200 and a ready flag. Test a missing route for 404. Run the lesson tests. Report commands, results and unverified behavior. Do not publish.
```

## Source code

`status.sd` is the complete source.

```sd
import std.http
import std.json
import std.net

fn route(method: str, path: str) -> str {
    if method == "GET" and path == "/status" {
        return as_Ok(http.serialize(as_Ok(http.json_response(200, "{\"ready\":true}"))))
    }
    return as_Ok(http.serialize(as_Ok(http.json_response(404, "{\"error\":\"unknown route\"}"))))
}

fn test_routes() {
    let ok = as_Ok(http.parse_response(route("GET", "/status")))
    let doc = as_Ok(json.parse(ok.body))
    assert(as_Some(json.boolean(doc, as_Some(json.get(doc, 0, "ready")))))
    assert(as_Ok(http.parse_response(route("GET", "/missing"))).status == 404)
}

fn serve(fd: int) -> Result[int, str] {
    var stream = http.stream_tcp(fd)
    let req = http.read_head(inout stream, false, false)?
    return net.write(fd, route(req.method, req.path))
}

fn main() {
    if arg_count() == 0 {
        println(as_Ok(http.parse_response(route("GET", "/status"))).body)
        return
    }
    assert(arg(0) == "serve")
    let server = as_Ok(net.listen("127.0.0.1", 0))
    println("http://127.0.0.1:" + to_str(as_Ok(net.port(server))) + "/status")
    flush()
    let client = as_Ok(net.accept(server))
    let closed = net.close(server)
    let response = serve(client)
    let done = net.close(client)
    assert(is_Ok(response))
}
```
