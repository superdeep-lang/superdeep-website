[Play Orbit Shift in the browser](/build/#game) first. Use the toggle to change lanes. Select the level editor to design a new eight-digit course with no installation. The ZIP contains the game page and the Superdeep rules.

```sh
deep doctor --game --json
deep test orbit.sd --release
deep game
```

Open `play.html` and restart a round. A matching eight-digit route scores eight. A trace containing a non-binary digit returns -1. The route and level are separate inputs, so replaying a recorded trace gives a repeatable check.

Change the win threshold in `won` and update the boundary tests deliberately. Keep the tests for invalid traces.
