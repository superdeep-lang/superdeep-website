# Standard library

The compiler bundles these modules. Open a module to see its public types, function signatures and related guide. Start with [the built-in operations](https://superdeep-lang.org/docs/language/#built-ins-and-library-functions).

```sd
import std.json
import std.fs
```

## Module directory

| Module | Purpose |
| --- | --- |
| [std.a2a](https://superdeep-lang.org/docs/std-a2a/) | Agent cards, messages and Agent2Agent request dispatch. |
| [std.adapter](https://superdeep-lang.org/docs/std-adapter/) | Exchange structured requests and responses with a subprocess. |
| [std.agent](https://superdeep-lang.org/docs/std-agent/) | Models, policies, verification and bounded tool calls. |
| [std.agenthost](https://superdeep-lang.org/docs/std-agenthost/) | Run or serve generated agent tools. |
| [std.bytes](https://superdeep-lang.org/docs/std-bytes/) | Build byte strings with a growable buffer. |
| [std.cli](https://superdeep-lang.org/docs/std-cli/) | Declare command options and parse arguments. |
| [std.contract](https://superdeep-lang.org/docs/std-contract/) | Describe operations, examples and expected responses. |
| [std.core](https://superdeep-lang.org/docs/std-core/) | Core types, file input and primitive string helpers. |
| [std.crypto](https://superdeep-lang.org/docs/std-crypto/) | Digests, message authentication and random bytes. Unaudited in this alpha. |
| [std.dbtest](https://superdeep-lang.org/docs/std-dbtest/) | Database fixtures, interruption and recovery checks. |
| [std.env](https://superdeep-lang.org/docs/std-env/) | Read environment variables and the working directory. |
| [std.explore](https://superdeep-lang.org/docs/std-explore/) | Explore finite graphs, schedules and refinement checks. |
| [std.flate](https://superdeep-lang.org/docs/std-flate/) | Compress and decode DEFLATE and gzip streams. |
| [std.fs](https://superdeep-lang.org/docs/std-fs/) | File operations and directory traversal. |
| [std.gpu](https://superdeep-lang.org/docs/std-gpu/) | Compute devices, buffers and kernel dispatch. |
| [std.http](https://superdeep-lang.org/docs/std-http/) | HTTP requests, response parsing and routing. |
| [std.io](https://superdeep-lang.org/docs/std-io/) | Open files and read buffered streams. |
| [std.jobs](https://superdeep-lang.org/docs/std-jobs/) | Create, record and retrieve task state. |
| [std.json](https://superdeep-lang.org/docs/std-json/) | Parse JSON and navigate typed values. |
| [std.load](https://superdeep-lang.org/docs/std-load/) | Measure repeated work and summarise latency samples. |
| [std.map](https://superdeep-lang.org/docs/std-map/) | Store and retrieve values by key. |
| [std.math](https://superdeep-lang.org/docs/std-math/) | Numeric functions and angle conversion. |
| [std.mcp](https://superdeep-lang.org/docs/std-mcp/) | Model Context Protocol messages and sessions. |
| [std.mcpkit](https://superdeep-lang.org/docs/std-mcpkit/) | MCP request handling, events and delivery. |
| [std.model](https://superdeep-lang.org/docs/std-model/) | State machine checks and schedules. |
| [std.mutation](https://superdeep-lang.org/docs/std-mutation/) | Evaluate whether tests detect deliberate changes. |
| [std.native](https://superdeep-lang.org/docs/std-native/) | Native C imports and opaque pointers. |
| [std.net](https://superdeep-lang.org/docs/std-net/) | Network sockets and asynchronous communication. |
| [std.ollama](https://superdeep-lang.org/docs/std-ollama/) | Use a local model for a coding loop. |
| [std.path](https://superdeep-lang.org/docs/std-path/) | Join and inspect filesystem paths. |
| [std.postgres](https://superdeep-lang.org/docs/std-postgres/) | PostgreSQL connections and parameter binding. |
| [std.process](https://superdeep-lang.org/docs/std-process/) | Start processes and handle output and timeouts. |
| [std.prop](https://superdeep-lang.org/docs/std-prop/) | Property testing and generated cases. |
| [std.qa](https://superdeep-lang.org/docs/std-qa/) | Run checks and record test outcomes. |
| [std.regex](https://superdeep-lang.org/docs/std-regex/) | Compile byte patterns and find matches. |
| [std.reliability](https://superdeep-lang.org/docs/std-reliability/) | Estimate pass rates from repeated trials. |
| [std.replay](https://superdeep-lang.org/docs/std-replay/) | Preserve failure evidence for later runs. |
| [std.service](https://superdeep-lang.org/docs/std-service/) | Instrument calls and test service behaviour. |
| [std.set](https://superdeep-lang.org/docs/std-set/) | Set membership and updates. |
| [std.sim](https://superdeep-lang.org/docs/std-sim/) | Simulated clocks, worlds and event scheduling. |
| [std.simd](https://superdeep-lang.org/docs/std-simd/) | Vector types, lane operations and block sizes. |
| [std.sync](https://superdeep-lang.org/docs/std-sync/) | Channels, mutexes and atomic integers. |
| [std.thread](https://superdeep-lang.org/docs/std-thread/) | Spawn and join worker threads. |
| [std.time](https://superdeep-lang.org/docs/std-time/) | Read clocks, measure durations and sleep. |
| [std.tls](https://superdeep-lang.org/docs/std-tls/) | Experimental transport connections and listeners. Unaudited in this alpha. |
| [std.toolkit](https://superdeep-lang.org/docs/std-toolkit/) | Run tools and inspect structured results. |
| [std.tty](https://superdeep-lang.org/docs/std-tty/) | Terminal mode, input and window size. |
| [std.ui](https://superdeep-lang.org/docs/std-ui/) | Drive browser interactions and inspect the page. |
| [std.visual](https://superdeep-lang.org/docs/std-visual/) | Decode screenshots and compare pixels. |
| [std.webdriver](https://superdeep-lang.org/docs/std-webdriver/) | Manage WebDriver sessions and commands. |
| [std.ws](https://superdeep-lang.org/docs/std-ws/) | WebSocket frames, streams and transport. |
