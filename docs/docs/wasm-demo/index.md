# Drift · a verified particle field

[sim.sd](https://github.com/superdeep-lang/superdeep/blob/v0.1.0-alpha.1/examples/wasm_demo/sim.sd) advances two position columns in a `SoA[Particle]`. A
position-dependent angular speed creates spiral arms. All 14 index
obligations are discharged. [index.html](https://github.com/superdeep-lang/superdeep/blob/v0.1.0-alpha.1/examples/wasm_demo/index.html) handles input, renders
on Canvas and shows the frame rate and mean Wasm call time.

With the compiler on PATH, run these commands in this directory.

```sh
deep verify sim.sd --json
deep ir sim.sd --target wasm32
deep build sim.sd --target wasm32 --release
deep bind sim.sd --wasm
python3 -m http.server 8000 --bind 127.0.0.1
```

Visit [localhost](http://127.0.0.1:8000/), drag to move the focus, adjust
speed and change the count. Reset reseeds the particles. The demo starts
paused when the browser requests reduced motion. Serve the three files
`index.html`, `sim.mjs` and `sim.wasm` together. Everything runs locally.

The same module works outside the browser. Run `node --input-type=module`
in this directory and paste the following.

```js
import {readFileSync} from "node:fs"
import {instantiate} from "./sim.mjs"
const api = await instantiate(readFileSync("sim.wasm"))
const x = Float64Array.of(1), y = Float64Array.of(0)
api.advance(x, y, 0, 0, 1)
console.log(x[0], y[0]) // 1 0.015625
```

[compute.sd](https://github.com/superdeep-lang/superdeep/blob/v0.1.0-alpha.1/examples/wasm_demo/compute.sd) parses a JSON size, inflates raw DEFLATE bytes
into a caller-owned `Uint8Array` and returns the CRC-32. Substitute `compute.sd`
in the build and bind commands. Run `cargo test --offline step20_wasm`
from the repository root with Node and Bun installed to exercise both
modules, error recovery, binary strings, regexes, maps and generic methods.
See the [ABI notes](https://superdeep-lang.org/docs/webassembly/).
