[Move the light field on the homepage](/) to see the compiled height function. The host supplies position, phase and tilt. The function computes the vertical position of one filament.

```sh
deep build field.sd --target wasm32 --release -o field.wasm
deep bind field.sd --wasm
```

The test compares two points on the same surface. Increase the coefficient of `ripple` and run it again. The phase term is zero at the two test points, so add a test with a nonzero phase to cover the change. A local build does not change the published illustration.
