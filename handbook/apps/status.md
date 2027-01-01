The normal entry point runs the handler in memory. The server option binds one ephemeral loopback port, accepts one request, closes the connection and exits. Use only a trusted local client.

```sh
./status
./status serve
```

Copy the printed URL into a second terminal and run `curl -i` followed by that URL. Expect HTTP 200 and `{"ready":true}`. Start a new server for the next request and change the printed path to `/missing`. Expect 404.

`http.read_head` parses one request before dispatch. `http.json_response` validates the JSON. Both sockets are owned by the caller. To add a route, test the method and path in `route` before touching the socket code.
