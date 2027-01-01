# Start with a coding agent

Use a coding agent that can read project files and run terminal commands. The compiler and your project must be available in the agent’s workspace. A remote coding session can run on a different operating system from your laptop.

Choose [your coding agent and workspace](https://superdeep-lang.org/docs/workspaces/) or [a complete application guide](https://superdeep-lang.org/apps/).

## Copy a project brief

Paste the following prompt into your coding assistant. Change the project goal to describe what you want to build.

```text
Build a local task list CLI in Superdeep 0.1.0-alpha.1.
Start with https://superdeep-lang.org/llms.txt and read the agent setup
and the guide for the installed release. Check the workspace platform,
deep --version and deep doctor --json before writing code. If the
toolchain is missing, explain the supported options before installing.
Use a fresh directory. Keep data local. Do not overwrite existing work.
Add commands to create, list and complete tasks. Include a test for
an unknown task. Check, verify, test and run the program. Show the
commands you ran, their results and how I can try the CLI myself.
```

For a game, an MCP server, an agent harness or a different starter, choose a [project template](https://superdeep-lang.org/build/).

## Give the agent the right context

- [Agent setup](https://superdeep-lang.org/start/0.1.0-alpha.1/agent.txt) covers the supported platform and signed kit checks.
- [Project setup](https://superdeep-lang.org/docs/starter-skill/) includes a browser game and tool workflow from `deep guide skill`.
- [Offline agent commands](https://superdeep-lang.org/docs/offline-tools/) cover the coding loop, tool calls and local protocols.
- [Language skill](https://superdeep-lang.org/docs/skill/) describes editing and common repairs.
- [Language reference](https://superdeep-lang.org/docs/language/) defines the syntax and type system.
- [Machine-readable diagnostics](https://superdeep-lang.org/docs/cli-json/) explain what to do when a check fails.

## Review the work

Ask for the exact compiler version, changed files, test output and any unverified claims. Keep tests and acceptance criteria under independent review. If a contract is too weak, improve the specification and preserve the failing example. Do not accept a passing result obtained by removing a check.

## Use the documentation offline

Download the [complete text](https://superdeep-lang.org/llms-full.txt) for local retrieval, or use the [page manifest](https://superdeep-lang.org/docs/index.json) to select relevant chapters. Each chapter has a Markdown version. Use the [language skill](https://superdeep-lang.org/start/0.1.0-alpha.1/SKILL.md) packaged with the compiler when working offline.
