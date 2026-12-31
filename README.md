<p align="center">
  <img src="assets/needle-d-colour.svg" alt="Superdeep" width="112">
</p>

<h1 align="center">Superdeep website</h1>

<p align="center">
  <strong>Compiling Fast and Deep</strong><br>
  System One for you. System Two for machine code.
</p>

[Superdeep](https://github.com/superdeep-lang/superdeep) builds this site and compiles its interactive examples to WebAssembly. Try an agent’s repair, replay a double sale or move the sun in the ray tracer.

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

Edit the [page templates](content/), [assets](assets/) or [examples](examples/), then rebuild to update [docs/](docs/).

**Experimental alpha.** Do not use in production. Treat Superdeep’s TLS and cryptographic code as unaudited.

Created by [Superagentic AI](https://super-agentic.ai/).
