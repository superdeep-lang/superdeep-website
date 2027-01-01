The generated CLI and MCP server call the same operation. The parameter name becomes a required field. First run the command, then ask the local server what it exposes.

```sh
./tool inventory --code pen --json
echo '{"jsonrpc":"2.0","id":0,"method":"tools/list","params":{"_meta":{"io.modelcontextprotocol/protocolVersion":"2026-07-28","io.modelcontextprotocol/clientCapabilities":{}}}}' | ./tool mcp
echo '{"jsonrpc":"2.0","id":1,"method":"tools/call","params":{"name":"inventory","arguments":{"code":"pen"},"_meta":{"io.modelcontextprotocol/protocolVersion":"2026-07-28","io.modelcontextprotocol/clientCapabilities":{}}}}' | ./tool mcp
```

Check that `tools/list` includes `inventory` and its string field `code`. The final response returns `7` in `result.structuredContent.value`. Replace `pen` with `soap` and look for the tool error. Omitting the field should fail input validation before the function runs.

To connect a local client, use the absolute executable path and pass `mcp` as its argument. Keep standard output for protocol traffic. This exercise uses the release’s local stdio profile.
