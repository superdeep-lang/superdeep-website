# Verify a browser flow with Superdeep

The [browser adapter](https://github.com/superdeep-lang/superdeep/blob/v0.1.0-alpha.1/examples/browser/verify.sd)
drives a real headless Chromium session over local W3C WebDriver. The browser
commands, checks, screenshot decoder and verdict live in Superdeep. The POSIX
runtime owns process lifetimes. Chrome and ChromeDriver are external executables.
No hosted test account, JavaScript test runner or language package is required.

## Run the controls

Use the repository root, Rust 1.89+, Clang, Python 3, a Wasm-capable LLVM
toolchain and a matching Chromium/Chrome and ChromeDriver pair. Use an actual
browser executable. On Apple Silicon use matching arm64 Chrome for Testing
and ChromeDriver, and select the binary inside the app bundle. Use a fresh
output directory for each run.

```sh
cargo build --release --locked --offline
export PATH="$PWD/target/release:$PATH"
deep qa tests/step27.sd --json
cargo test --offline --test language step27_
export DRIVER="$(command -v chromedriver)"
export BROWSER=/usr/lib/chromium/chromium
# Example on macOS with Chrome installed
# export BROWSER="/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
python3 -B tests/step27.py target/release/deep --live \
  --driver "$DRIVER" --browser "$BROWSER" --output build/browser-review
```

The Cargo test runs the proof, PNG and approval controls without a browser.
**Run the live command as a separate gate.** A missing executable or failed
session fails that gate. Only in an isolated, disposable CI container where
the Chromium sandbox cannot run, the explicit `--isolated-ci` option adds
`--no-sandbox`. Use trusted loopback fixtures there. Leave this flag off on
developer machines, including the Mac.

[The harness](https://github.com/superdeep-lang/superdeep/blob/v0.1.0-alpha.1/tests/step27.py) builds the adapter, the
[loopback server](https://github.com/superdeep-lang/superdeep/blob/v0.1.0-alpha.1/examples/browser/server.sd) and the Wasm demo, serves
the fixtures on an ephemeral port, and changes only temporary copies for
the challenges. It checks the expected verdict and artifacts, including
exact diff bounds. It writes the driver version and hashes to `environment.json`,
a QA report per run and a directory per executed case group. A successful
campaign includes intentional failures.

## Author a flow

Start with `examples/browser/verify.sd`. Each case gets a fresh session and
an absolute monotonic deadline. Pass `inout p` to the actions. A failed
step stops further actions on that page. Always call `ui.finish` to collect
the first failure, attempt a screenshot and delete the session.

* Use `set_viewport` before `open`. The example checks the inner viewport
  and device scale after resize. When native window minimums prevent a match,
  it applies a ChromeDriver layout override and rechecks all three values. It exercises 1024×768 and 390×740 at scale 1.
  The narrow window tests a CSS breakpoint. It does not simulate a phone,
  touch input or a mobile accessibility service.
* Use one unambiguous CSS selector. `expect_visible` checks displayedness.
  `click` and `fill` additionally wait for a stable, enabled target with an
  unobstructed center. The checks resolve elements again during polling.
  A potentially successful interaction is never retried automatically.
* Use `expect_text`, `expect_contains` and `expect_value` for observable state.
  The shipping form saves asynchronously. Assert its confirmation, call
  `reload` and assert the restored value. This tests browser storage across
  a reload within one session.
* `expect_accessible` reads the driver's computed role and accessible name.
  `expect_label` checks that a control has exactly one associated label with
  the requested text. Use `press` with `Tab`, `expect_focus` and `press` with
  `Enter` for keyboard activation. These checks cover specific interactions.
  Screen reader testing and a full WCAG audit remain separate.
* `expect_pixels` compares one region per case. An empty selector captures
  the viewport. Use separate case IDs for separate reference images.
  `ui.screenshot` also returns bytes for a custom capture. The profile checks
  a text-free status strip with a responsive width. The Wasm canvas uses
  play, FPS and pause assertions because live animation varies between frames.

Chrome starts with reduced motion, sRGB, scale 1, hidden scrollbars and a
fresh profile. On navigation and reload the adapter suppresses transitions,
animations and carets, requests Arial with a sans-serif fallback and waits
for fonts and two animation frames. For checks involving text, provision
identical fonts and pin the browser build. Different operating systems may
rasterize glyphs differently.

## Pin the run

Keep approved policy, tools and hashes under reviewer control. The
[example manifest](https://github.com/superdeep-lang/superdeep/blob/v0.1.0-alpha.1/tests/step27.sha256) covers the suite, adapter source,
supervision test, fixture, server, approval tool and both PNGs. Compare this
manifest with the trusted revision before building. In a release gate,
supply approved executable hashes from a trusted build. The local campaign
uses the locally built binaries after checking the source manifest and
records their hashes. A party that can replace both the policy and the
runner can change what the gate requires.

For a running fixture server use an input file with `browser` (absolute
path), `origin` (the loopback HTTP origin), and `isolated_ci` (normally
`false`). The following command illustrates a desktop case with reviewed
hashes supplied by the caller.

```sh
deep qa tests/step27.sd --json --timeout-ms 45000 \
  --pin tests/step27.sd "$SUITE_SHA" \
  --adapter "$ADAPTER" "$ADAPTER_SHA" --adapter-capability webdriver \
  --webdriver "$DRIVER" "$DRIVER_SHA" --adapter-case desktop \
  --adapter-input ui.json "$CONFIG" "$CONFIG_SHA" \
  --golden desktop examples/browser/goldens/desktop.png "$DESKTOP_SHA" \
  --artifacts build/desktop-evidence
```

The driver, suite and adapter require SHA-256 pins. The host stages verified
input bytes in `../inputs` relative to the adapter's private working
directory. `--golden ID` stages `golden-ID.png`. Use simple names and
distinct case IDs. Files are limited to 64 MiB each with a combined 128 MiB
budget for the driver and inputs. Browser installation and fixture service
are trusted host dependencies. A clean child environment and a process
group are lifecycle controls. Only run trusted adapters.

The driver announces a local port and the client polls `/status`. Launch
readiness has a six-second budget. The session uses six-second page loads,
three-second scripts and no implicit wait. Explicit checks poll for about
1.6 seconds, bounded by the remaining run budget and command timeouts.
The example reserves two seconds for teardown. A separate guardian holds a
lease on the service process group. The adapter's exit, capture failure,
deadline or loss of the coordinator closes the lease. The guardian terminates
the group and waits for the service. Linux also reaps adopted descendants.

## Inspect evidence and approve a change

QA exits 0 for a complete pass, 1 for a failed check and 2 for incomplete
evidence such as a changed input pin or adapter timeout. Inspect `blockers`
first. Under `ui` each result gives the case, first failed step, selector,
role when applicable, expected and actual values, browser version and
viewport. Verify `screenshot_sha256` against `ID.png` and `diff_sha256`
against `ID.diff.png` in the requested artifact directory. Without
`--artifacts` the working directory is temporary. The original version 1
adapter records remain available. Treat screenshots as sensitive test data.

`std.visual` decodes noninterlaced 8-bit RGB and RGBA PNGs, checks chunk
CRCs, scanline size and Adler-32 and uses `std.flate` for inflation. The
limit is 4,194,304 pixels. Each changed pixel counts once across RGBA
channels. `x` and `y` are zero-based. `diff_width` and `diff_height` give
the extent. Pink marks changes. A dimension mismatch fails separately.
The reference hash covers the file bytes and the comparison uses decoded
pixels, so compression differences alone do not fail the visual check.

The runner never creates or updates a reference. Review the screenshot
and diff, then explicitly approve the exact candidate hash in a separate
process. A missing flag, invalid image or hash mismatch leaves the previous
file untouched.

```sh
deep run examples/browser/approve.sd -- --update-golden \
  build/desktop-evidence/desktop.png "$REVIEWED_SHA" examples/browser/goldens/desktop.png
```

The tool stages a new file and renames it into place. Review any pin change
separately. Rerun both controls and the entire fault suite before accepting
the new image. Never derive the expected pin automatically from a failing run.
