# An MCP inventory server

Expose a typed stock lookup and call it over standard input.

[Download source](https://superdeep-lang.org/docs/app-inventory/inventory.sd) · [View code](#source-code) · [Agent prompt](#agent-prompt) · [All projects](https://superdeep-lang.org/apps/)

## 1. Prepare the project

Use an empty folder. Save the download as `tools.sd`. Choose the [supported Mac setup](https://superdeep-lang.org/start/) or an existing [experimental Linux workspace](https://superdeep-lang.org/docs/workspaces/#prepared-linux-environment). Use local sample data.

```sh
deep --version
deep doctor --json
deep tools
deep tools --check
deep check main.sd
deep verify main.sd --json
deep test main.sd --release
deep build main.sd --release -o tool
```

## 2. Run the example

The generated CLI and MCP server call the same operation. The parameter name becomes a required field. First run the command, then ask the local server what it exposes.

```sh
./tool inventory --code pen --json
echo '{"jsonrpc":"2.0","id":0,"method":"tools/list","params":{"_meta":{"io.modelcontextprotocol/protocolVersion":"2026-07-28","io.modelcontextprotocol/clientCapabilities":{}}}}' | ./tool mcp
echo '{"jsonrpc":"2.0","id":1,"method":"tools/call","params":{"name":"inventory","arguments":{"code":"pen"},"_meta":{"io.modelcontextprotocol/protocolVersion":"2026-07-28","io.modelcontextprotocol/clientCapabilities":{}}}}' | ./tool mcp
```

Check that `tools/list` includes `inventory` and its string field `code`. The final response returns `7` in `result.structuredContent.value`. Replace `pen` with `soap` and look for the tool error. Omitting the field should fail input validation before the function runs.

To connect a local client, use the absolute executable path and pass `mcp` as its argument. Keep standard output for protocol traffic. This exercise uses the release’s local stdio profile.

### Build a local web app

The same executable includes a browser interface called Tool studio. Run this command in your project folder and open the printed loopback URL in a browser on the same machine.

```sh
./tool serve
```

Select **inventory**, enter `pen` in **code**, then choose **Review call**. Check the proposed arguments and select **Run tool**. Expect a value of `7`. Repeat with `soap` to see `Unknown item`. Use **Decline** to cancel a proposed call.

To extend the app, add a product to `tools.sd` and test its code in `test_inventory`. Stop the server, repeat the generation and build steps, then try your new code. Keep the server on loopback with sample data. The review dialog applies to this interface. Direct callers can invoke operations without it.

## 3. Verify the result

Discover inventory, look up pen for 7 and check the error for soap. See the [reference](https://superdeep-lang.org/docs/std-mcp/) for the underlying API.

## Agent prompt

```prompt
Use Superdeep 0.1.0-alpha.1. Expose a typed stock lookup and call it over standard input.
Read https://superdeep-lang.org/llms.txt and https://superdeep-lang.org/docs/app-inventory/index.md for the exact source and steps. Use https://superdeep-lang.org/docs/language/index.md for syntax. Consult https://superdeep-lang.org/docs/std-mcp/index.md and https://superdeep-lang.org/docs/commands/index.md.
Check uname -sm, deep --version and deep doctor --json in the workspace. Follow https://superdeep-lang.org/docs/workspaces/index.md for the selected host. Use the supported Apple Silicon kit only on Darwin arm64. Linux x86_64 requires an explicitly selected experimental source build already in the workspace. Ask before installing anything. If this workspace cannot run the compiler, provide a plan and clearly mark all unrun checks. Use a fresh local directory and sample data.
Discover inventory, look up pen for 7 and check the error for soap. Run the lesson tests. Report commands, results and unverified behavior. Do not publish.
```

## Source code

`tools.sd` is the complete source.

```sd
/// Look up stock by exact product code.
pub fn inventory(code: str) -> Result[int, str] {
    if code == "pen" { return Result.Ok(7) }
    if code == "book" { return Result.Ok(3) }
    return Result.Err("Unknown item")
}

fn test_inventory() {
    assert(as_Ok(inventory("pen")) == 7)
    assert(is_Err(inventory("soap")))
}
```
