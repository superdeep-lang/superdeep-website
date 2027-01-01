The meter reads two bytes per signed mono sample. Its built-in fixture contains silence, a half-scale positive sample and a small negative sample. No audio device is required.

```sh
./meter
printf '\000\000\000\100' > samples.pcm
./meter samples.pcm
```

Both commands print `16384`. The test also checks that the most negative 16-bit value has magnitude 32768 and an incomplete sample is rejected. Use small headerless little-endian PCM files. A WAV or MP3 container would need a separate decoder.
