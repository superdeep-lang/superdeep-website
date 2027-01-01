# Two A2A workers

Pass a parcel classification to a second agent for pricing.

[Download source](https://superdeep-lang.org/docs/app-routing/routing.sd) · [View code](#source-code) · [Agent prompt](#agent-prompt) · [All projects](https://superdeep-lang.org/apps/)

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

Use one executable in two local processes. The first receives a weight and the second prices the returned class. Each tool host contains both operations. This walkthrough makes the handoff explicit so you can inspect it.

```sh
echo '{"jsonrpc":"2.0","id":1,"method":"SendMessage","params":{"message":{"messageId":"review-1","role":"ROLE_USER","parts":[{"data":{"name":"classify","arguments":{"grams":501}}}]}}}' | ./tool a2a
echo '{"jsonrpc":"2.0","id":1,"method":"SendMessage","params":{"message":{"messageId":"review-2","role":"ROLE_USER","parts":[{"data":{"name":"quote","arguments":{"parcel":"box"}}}]}}}' | ./tool a2a
```

Read `result.task.artifacts[0].parts[0].data.value`. The first task returns `box`. Pass that exact value as `parcel` in the second message to obtain `8`. Try 500 grams and forward `letter` for `2`. Use a new message ID per request.

`test_workers` automates the same handoff in process and checks invalid input. Before automating transport, check for `TASK_STATE_COMPLETED` and stop if the first task failed.

## 3. Verify the result

Send 500 and 501 grams to intake, forward the returned class to pricing and expect 2 and 8. Reject zero. See the [reference](https://superdeep-lang.org/docs/std-a2a/) for the underlying API.

## Agent prompt

```prompt
Use Superdeep 0.1.0-alpha.1. Pass a parcel classification to a second agent for pricing.
Read https://superdeep-lang.org/llms.txt and https://superdeep-lang.org/docs/app-routing/index.md for the exact source and steps. Use https://superdeep-lang.org/docs/language/index.md for syntax. Consult https://superdeep-lang.org/docs/std-a2a/index.md and https://superdeep-lang.org/docs/commands/index.md.
Check uname -sm, deep --version and deep doctor --json in the workspace. Follow https://superdeep-lang.org/docs/workspaces/index.md for the selected host. Use the supported Apple Silicon kit only on Darwin arm64. Linux x86_64 requires an explicitly selected experimental source build already in the workspace. Ask before installing anything. If this workspace cannot run the compiler, provide a plan and clearly mark all unrun checks. Use a fresh local directory and sample data.
Send 500 and 501 grams to intake, forward the returned class to pricing and expect 2 and 8. Reject zero. Run the lesson tests. Report commands, results and unverified behavior. Do not publish.
```

## Source code

`tools.sd` is the complete source.

```sd
/// Classify a parcel before asking the pricing worker for a quote.
pub fn classify(grams: int) -> Result[str, str] {
    if grams <= 0 { return Result.Err("Invalid weight") }
    if grams <= 500 { return Result.Ok("letter") }
    return Result.Ok("box")
}

/// Accept a class returned by the intake worker.
pub fn quote(parcel: str) -> Result[int, str] {
    if parcel == "letter" { return Result.Ok(2) }
    if parcel == "box" { return Result.Ok(8) }
    return Result.Err("Unknown class")
}

fn test_workers() {
    assert(as_Ok(quote(as_Ok(classify(500)))) == 2)
    assert(as_Ok(quote(as_Ok(classify(501)))) == 8)
    assert(is_Err(classify(0)) and is_Err(quote("other")))
}
```
