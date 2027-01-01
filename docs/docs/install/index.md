# Install Superdeep 0.1.0-alpha.1

The supported target for this experimental alpha is **Apple Silicon macOS**
in a native arm64 shell. Linux x86-64 is a source-only contributor target.
Node, Bun and OpenSSL sanitizer findings remain open there. No supported
Linux installer or prebuilt kit is offered. See [security guidance](https://superdeep-lang.org/docs/security/).

## Local kits

If you have a kit, compare the archive's SHA-256 with a trusted checksum
before extracting. Use the matching host and CPU. You need Clang, system
headers and a linker. Install the Apple command line tools first.
The kit includes the compiler, WebAssembly linker and agent skill.

From the extracted folder, choose a starter. Each command creates a new
directory and refuses to replace it.

```sh
sh start.sh game flight
sh start.sh tool toolkit
sh start.sh app my-app
```

Open `flight/play.html` in your browser. For the tool, try
`./toolkit/tool quota --requested 125 --json`. It returns `{"value":100}`.
Use `my-app/main.sd` for a new idea. Read `START.txt` for agent-specific
skill paths. For further work, run
`export PATH="$PWD/bin:$PATH"` from the kit root in your current shell.

## Build from source

For the alpha use an Apple Silicon Mac. Install Rust 1.89 or
newer with Cargo and a host Clang with its SDK, linker and C headers. On
Linux include GCC, binutils and zlib development files. On macOS use a
native arm64 shell with the Apple command line tools. Start in the directory
containing `Cargo.toml`. The compiler build uses no third-party Rust crates.

## Use a local prefix

```sh
scripts/install.sh --prefix "$PWD/build/tools"
export PATH="$PWD/build/tools/bin:$PATH"
command -v deep
deep --version
superdeep --version
deep run examples/hello.sd -- Superdeep
```

Both commands should print `deep 0.1.0-alpha.1` for the version. The program
prints `Hello, Superdeep!`. Run `deep describe --json` for the compiler
fingerprint and target. Source archives report revision `unknown`.

The installer checks both paths before installing. It refuses symlinks and
unrelated executables. Choose a fresh prefix if another program owns `deep`.
Without `--prefix` the script uses `PREFIX` or `$HOME/.local`. It can
replace an existing Superdeep installation in that prefix. To uninstall a
dedicated local installation, remove its two installed commands and undo
the PATH change.

## Build without installing

```sh
cargo build --release --locked --offline
target/release/deep check examples/hello.sd --json
target/release/superdeep test examples/frequency.sd --release
```

A release build optimizes the compiler. For a program, `deep run FILE.sd --fast`
selects the development path and `deep build FILE.sd --release` selects LLVM
optimization. See [backend selection](https://superdeep-lang.org/docs/backends/#choose-a-backend).

## Optional components

For a browser game, check your setup with `deep doctor --game --json`.
This compiles and links small native and WebAssembly probes. Source builds
need Clang with wasm32 support and either `wasm-ld` on PATH or Rust's
`rust-lld`. For native projects use `deep doctor --json`.

Run `deep guide skill` for the matching agent instructions. With Superdeep
on PATH, start a game with `deep init flight --game` in a fresh workspace.
Enter `flight`, run `deep game` and open `play.html`. Edit `orbit.sd` and
`game.html`, then run `deep game` again. Keep `play.html` as generated output.
For a CLI, MCP and A2A project, run `deep init toolkit --agent` and follow
`toolkit/AGENTS.md`.

To create a host kit locally, use Python 3.11 or later with a full Rust
distribution including its license files and `rust-lld`. Run
`python3 scripts/package-toolchain.py build/kits` from the source root.
The script builds offline and writes the archive and its SHA-256.

- TLS programs need a trusted OpenSSL 3 shared library. The regression
  fixtures also invoke the OpenSSL 3 command. Check `openssl version`.
  On a Mac with Homebrew OpenSSL 3 already installed, use
  `export PATH="$(brew --prefix openssl@3)/bin:$PATH"` in the test shell.
- The [gateway](https://superdeep-lang.org/docs/gateway/) uses Python 3.11+ with SQLite and TLS.
  The standalone generated tool runs without Python.
- See [WebAssembly](https://superdeep-lang.org/docs/webassembly/) for linker and host choices,
  [compute](https://superdeep-lang.org/docs/gpu/) for GPU requirements and
  [validation](https://superdeep-lang.org/docs/validation/) for contributor tools.

Return to the [quick start](https://superdeep-lang.org/docs/overview/) or try `deep guide tools`.
