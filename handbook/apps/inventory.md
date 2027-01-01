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
