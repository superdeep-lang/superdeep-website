Use Python 3 on the same host as the compiler. Keep the generated module and native library together. The binding borrows a packed array of doubles during the call.

```sh
deep check energy.sd --lib
deep test energy.sd --release
deep build energy.sd --lib --release
deep bind energy.sd --python
python3 -c 'from array import array; import energy; print(energy.energy(array("d", [1, -2, 3])))'
```

Expect `14.0`, the sum of the squares. Use `array("d")` for double precision. Regenerate the binding whenever the public signature changes. Measure the whole calling path before drawing conclusions about speed.
