# Set up a coding workspace

The compiler must run where the agent edits files. A browser, a laptop and a cloud workspace may be three different machines. Choose the environment in [Build with your agent](https://superdeep-lang.org/build/) before copying the prompt. Start with a disposable project and inspect every proposed install.

## Apple Silicon macOS

Run `uname -sm` inside the coding session and look for `Darwin arm64`. Follow the [alpha installation steps](https://superdeep-lang.org/start/) on that host. The Mac kit has an ad hoc signature and no Apple notarization. Check the archive digest and read the supplied instructions.

```sh
deep --version
deep doctor --json
deep guide skill
```

Expect `deep 0.1.0-alpha.1`. Use `deep doctor --game --json` for the browser game. If a check fails, stop and report which dependency is missing.

## Prepared Linux environment

This path is for contributors using an existing x86-64 Linux source build. The published Mac kit cannot run here. No Linux release has been qualified. Read [installation and limitations](https://superdeep-lang.org/docs/install/) and [the diagnostic report](https://superdeep-lang.org/benchmarks/linux/). Do not treat passing local examples as release validation.

```sh
uname -sm
deep --version
deep guide skill
deep doctor --json
```

Expect `Linux x86_64` and `deep 0.1.0-alpha.1`. Select **Linux · Experimental** only for an existing source build. For WebAssembly, run `deep doctor --game --json` and confirm both native and wasm32 checks pass. If a command fails, keep the output, stop the build and switch to planning. Never install the Mac archive in a Linux workspace.

## Browser only

[Play Orbit Shift](https://superdeep-lang.org/build/#level), [call a WebAssembly example](https://superdeep-lang.org/tools/) or [try a repair](https://superdeep-lang.org/#repair-lab). For a custom project ask for a design, input examples and acceptance tests. The browser runs precompiled examples. It does not compile an arbitrary project.

## Codex

In a local project, ask Codex to run the host checks in its terminal and read `AGENTS.md`. In a cloud task, check the remote environment independently. Supply the project ZIP and the matching skill if external reading is disabled. Ask for a diff and the exact test output before accepting work.

## Claude Code

Start in the new project directory. Give the session the [release skill](https://superdeep-lang.org/start/0.1.0-alpha.1/SKILL.md) and the project prompt. Check the working directory before approving commands. Ask it to keep generated interfaces separate from the editable `tools.sd` and show the result of `deep tools --check`.

## OpenCode

Open the project root and point the agent at `AGENTS.md` and the release skill. Ask it to identify the entry file and run the host checks in the same shell that will run tests. Keep shell permissions narrow. Review the patch, the verification report and a failing input.

## Antigravity and Grok Build

Paste the selected brief into a workspace with access to the project files. Ask for the workspace host, compiler version and proposed commands before it changes anything. In a chat without a terminal, select browser only. Never report a planned command as a completed check.

## VS Code

Open the folder that contains the entry file. Use the integrated terminal for `deep check main.sd --json`, then open the reported filename at the first line and column. Use `deep fmt main.sd` on a working copy and review the diff. For generated agent projects edit `tools.sd` and run `deep tools` first. These steps work without an editor extension.

## Language server

In an editor with a configurable Language Server Protocol client, associate `.sd` files with the command `deep` and the single argument `lsp`. Choose standard input and output for transport. If your editor cannot find the compiler, use the absolute path printed by `command -v deep` in the workspace.

Open [the greeting example](https://superdeep-lang.org/docs/first-program/), change the reference to `name` to `naem` and check for a diagnostic. Undo the change and try hover or go to definition. See [editor integration](https://superdeep-lang.org/docs/language/#editor-integration) for the supported requests.

## Troubleshooting

- Command missing. Check the PATH in the agent session and reopen the terminal after selecting the compiler.
- Documentation blocked. Provide [the offline text](https://superdeep-lang.org/llms-full.txt) and [the release skill](https://superdeep-lang.org/start/0.1.0-alpha.1/SKILL.md).
- Tests pass but a change is unverified. Find the edited function in the JSON report. Check its contract, proof status and boundary cases independently.
- A game fails to build. Check `deep doctor --game --json` and report the missing tools. A browser can still run the published demo.
