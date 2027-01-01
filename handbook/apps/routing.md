Use one executable in two local processes. The first receives a weight and the second prices the returned class. Each tool host contains both operations. This walkthrough makes the handoff explicit so you can inspect it.

```sh
echo '{"jsonrpc":"2.0","id":1,"method":"SendMessage","params":{"message":{"messageId":"review-1","role":"ROLE_USER","parts":[{"data":{"name":"classify","arguments":{"grams":501}}}]}}}' | ./tool a2a
echo '{"jsonrpc":"2.0","id":1,"method":"SendMessage","params":{"message":{"messageId":"review-2","role":"ROLE_USER","parts":[{"data":{"name":"quote","arguments":{"parcel":"box"}}}]}}}' | ./tool a2a
```

Read `result.task.artifacts[0].parts[0].data.value`. The first task returns `box`. Pass that exact value as `parcel` in the second message to obtain `8`. Try 500 grams and forward `letter` for `2`. Use a new message ID per request.

`test_workers` automates the same handoff in process and checks invalid input. Before automating transport, check for `TASK_STATE_COMPLETED` and stop if the first task failed.
