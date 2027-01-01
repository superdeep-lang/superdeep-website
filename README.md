<p align="center">
  <img src="assets/needle-d-colour.svg" alt="Superdeep" width="112">
</p>

<h1 align="center">Superdeep website</h1>

<p align="center">
  <strong>Compiling Fast and Deep</strong><br>
  System One for you. System Two for machine code.
</p>

<p align="center">
  <a href="https://superdeep-lang.org/">Website</a> &nbsp;·&nbsp;
  <a href="https://superdeep-lang.org/#repair-lab">Try a repair</a> &nbsp;·&nbsp;
  <a href="https://superdeep-lang.org/benchmarks/">Benchmarks</a> &nbsp;·&nbsp;
  <a href="https://superdeep-lang.org/reproduce/">Reproduce results</a>
</p>

[Superdeep](https://github.com/superdeep-lang/superdeep) builds this site and compiles its interactive examples to WebAssembly. Try an agent’s repair, replay a double sale or move the sun in the ray tracer.

## Build with your agent

[Choose a project](docs/build/index.html) to build a coding agent harness,
MCP server, A2A agent, agent-native CLI, verification harness or browser game,
or start from scratch. Every choice has an editable prompt. The game also
accepts eight-digit levels without an installation.

The generator builds four source ZIPs and includes the matching offline skill.
The [coding harness](examples/coding-harness/README.md) tests a single-file
edit with an independent Python verifier. The [verification harness](examples/verification-harness/README.md)
checks two proposed Superdeep function bodies with the compiler. The browser
shows the scripted sequence and runs fixed WebAssembly examples locally.
Use a compiler with `deep doctor` and `deep game`, plus zip, unzip and shasum.
Only the Apple Silicon kit is supported. The generator rejects a Linux release pin.
Keep a platform at `PENDING` until its release archive is available.

## Run locally

1. Install [Superdeep 0.1.0-alpha.1](https://github.com/superdeep-lang/superdeep/blob/main/INSTALL.md) and make sure `deep` is on your PATH.
2. From this repository, run the checks and build the site.

   ```sh
   make check
   make all
   ```

3. Open `docs/index.html` in your browser. The demos run locally.

## Explore the source

| Start with | What it does |
| --- | --- |
| [site.sd](site.sd) | Builds the pages and embeds the WebAssembly modules |
| [examples/cap.sd](examples/cap.sd) | Checks a function against its contract |
| [examples/stock.sd](examples/stock.sd) | Replays two buyers ordering the last item |
| [examples/eclipse.sd](examples/eclipse.sd) | Traces reflections over water |

## Check the Mac benchmarks

Open [the results](docs/benchmarks/index.html) to compare both runs or [replay all 41 workloads](docs/reproduce/index.html) to recalculate the recorded observations offline. The site uses [replay.sd](examples/replay.sd) for both native and WebAssembly calculations. `make check` compares its native output with all 82 reference rows and verifies the benchmark kit checksum.

The [Mac data](assets/mac/) includes the full timing report, paired samples and control order. The downloadable kit includes the generators and experiment scripts. New measurements require the exact compiler revision listed on the reproduction page.

## Source installer

The site generator embeds the lowercase SHA-256 of the versioned source tarball
from the GitHub release into [install.sh](assets/install.sh). The archive root
must be `superdeep-0.1.0-alpha.1/`. The release asset must have the same name
with the suffix `.tar.gz`. Verify the asset against the independently reviewed
digest. Place just the digest in [release.sha256](content/release.sha256) and
rebuild. The value `PENDING` keeps the installer inactive for previews. Keep
the shell installer and its pinned version in sync with both setup examples.

## Film and benchmark links

The homepage plays the [launch film](assets/film/superdeep.mp4) on request.
The player pauses when a viewer follows the YouTube link in its header.
Local playback, captions and scene controls work offline.
Keep its [English captions](assets/film/superdeep.en.vtt) with the video.
The film links to [the Mac results](docs/benchmarks/index.html).
The [reproduction page](docs/reproduce/index.html) offers an offline replay
and a separate guide to collecting fresh timings. Run `make check-pages`
after building to check both routes, the data files and the film assets
in the Pages publishing directory.

## Rebuild the pages

Edit the [page templates](content/), [assets](assets/) or [examples](examples/), then rebuild to update [docs/](docs/).

**Experimental alpha.** Do not use in production. Treat Superdeep’s TLS and cryptographic code as unaudited.

Created by [Superagentic AI](https://super-agentic.ai/).
