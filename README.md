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
  <a href="https://superdeep-lang.org/docs/">Documentation</a> &nbsp;·&nbsp;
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

Choose a supported Apple Silicon Mac, a prepared experimental Linux workspace
or a browser-only plan. The [workspace guide](docs/docs/workspaces/index.md)
explains the setup for each coding agent. Explore the
[project library](docs/apps/index.html) for complete examples, downloadable
source, test steps and prompts.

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

## Documentation

Open the [documentation hub](docs/docs/index.html) for tutorials, the language
reference, commands and standard library. [The Superdeep generator](manual.sd)
builds the HTML, search index, chapter Markdown, [agent index](docs/llms.txt),
[complete text](docs/llms-full.txt) and [page manifest](docs/docs/index.json)
from the local [handbook](handbook/). Reading the chapters requires no JavaScript.

Edit the lessons and catalogues in `handbook/`. The release snapshot is pinned to
[the compiler revision](handbook/revision.txt). To refresh it from a local compiler
checkout containing that revision, use the matching `deep` on your PATH and run

```sh
sh scripts/sync-docs.sh /path/to/superdeep
make check
```

Normal website builds use the included snapshot. For a new release, review the
pin, command descriptions, page catalogue, module list and coverage checks together.

## Explore the source

| Start with | What it does |
| --- | --- |
| [site.sd](site.sd) | Builds the pages and embeds the WebAssembly modules |
| [examples/cap.sd](examples/cap.sd) | Checks a function against its contract |
| [examples/stock.sd](examples/stock.sd) | Replays two buyers ordering the last item |
| [examples/eclipse.sd](examples/eclipse.sd) | Traces reflections over water |

## Linux diagnostic study

The [Linux report](docs/benchmarks/linux/index.html) shows rounded summaries for two runs of 41 workloads. The generator renders the rows and CSV from [the summary JSON](assets/linux/results.json). The data is separate from the Mac replay kit. There are no raw Linux observations in the site, and Linux release validation remains on hold.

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

[manual.sd](manual.sd) generates the documentation, project guides and search
index. Add projects to [apps.txt](handbook/apps.txt) and task searches to
[search.txt](handbook/search.txt). Keep API explanations in
[api-notes.txt](handbook/api-notes.txt) and runnable examples with their
expected output in [api-examples.txt](handbook/api-examples.txt).

[The page manifest](docs/docs/index.json) describes the available hosts. Project
guides and modules with runnable examples include an `example` object. Save
`source` as `saveAs` in a new folder. For an archive, extract it and enter the
project directory. Review `prerequisites`, the chapter and the `commands`
blocks before running anything. Some examples use a second terminal, require
a local service or intentionally show a rejected input. Compare results with
`expected` and follow `reference` for the related Markdown.

Run `make check` to rebuild and test the site. To repeat the tutorial checks
against an existing build, run `make check-lessons`. [lessons.sd](lessons.sd)
extracts code from the published Markdown and checks its results against
the example outputs.

**Experimental alpha.** Do not use in production. Treat Superdeep’s TLS and cryptographic code as unaudited.

Created by [Superagentic AI](https://super-agentic.ai/).
