# A browser game

Edit the flight rules in Orbit Shift and replay all eight decisions.

[Download source](https://superdeep-lang.org/build/orbit-shift.zip) · [View code](#source-code) · [Agent prompt](#agent-prompt) · [All projects](https://superdeep-lang.org/apps/)

## 1. Prepare the project

Extract the archive into a new folder and enter the extracted project. Review its README and local prerequisites. Choose the [supported Mac setup](https://superdeep-lang.org/start/) or an existing [experimental Linux workspace](https://superdeep-lang.org/docs/workspaces/#prepared-linux-environment). Use local sample data.

```sh
deep --version
deep doctor --game --json
```

## 2. Run the example

[Play Orbit Shift in the browser](https://superdeep-lang.org/build/#game) first. Use the toggle to change lanes. Select the level editor to design a new eight-digit course with no installation. The ZIP contains the game page and the Superdeep rules.

```sh
deep test orbit.sd --release
deep game
```

Open `play.html` and restart a round. A matching eight-digit route scores eight. A trace containing a non-binary digit returns -1. The route and level are separate inputs, so replaying a recorded trace gives a repeatable check.

Change the win threshold in `won` and update the boundary tests deliberately. Keep the tests for invalid traces.

## 3. Verify the result

Check a perfect route, an invalid route and restart. Return play.html and the test output. See the [reference](https://superdeep-lang.org/docs/webassembly/) for the underlying API.

## Agent prompt

```prompt
Use Superdeep 0.1.0-alpha.1. Edit the flight rules in Orbit Shift and replay all eight decisions.
Read https://superdeep-lang.org/llms.txt and https://superdeep-lang.org/docs/app-orbit/index.md for the exact source and steps. Use https://superdeep-lang.org/docs/language/index.md for syntax. Consult https://superdeep-lang.org/docs/webassembly/index.md and https://superdeep-lang.org/docs/commands/index.md.
Check uname -sm, deep --version and deep doctor --game --json in the workspace. Follow https://superdeep-lang.org/docs/workspaces/index.md for the selected host. Use the supported Apple Silicon kit only on Darwin arm64. Linux x86_64 requires an explicitly selected experimental source build already in the workspace. Ask before installing anything. If this workspace cannot run the compiler, provide a plan and clearly mark all unrun checks. Use a fresh local directory and sample data.
Check a perfect route, an invalid route and restart. Return play.html and the test output. Run the lesson tests. Report commands, results and unverified behavior. Do not publish.
```

## Source code

`orbit.sd` is part of the project. Use the ZIP for the support files.

```sd
// Orbit Shift. Lane 0 is high. A replay records the lane at each crossing.
pub verified fn lane(star: int) -> int ensures(result == 0 or result == 1) {
    if star == 1 or star == 2 or star == 4 or star == 7 { return 1 }
    return 0
}

pub verified fn change(current: int) -> int
ensures(result == 0 or result == 1) {
    if current == 0 { return 1 }
    return 0
}

// Count at most one point per crossing, with a hard ceiling of eight.
pub verified fn collect(score: int, caught: bool) -> int
ensures(result >= 0 and result <= 8) {
    if score < 0 { return 0 }
    if score >= 8 { return 8 }
    if caught { return score + 1 }
    return score
}

pub fn valid_level(level: str) -> bool {
    if len(level) != 8 { return false }
    for i in 0..8 {
        if level[i] != 48 and level[i] != 49 { return false }
    }
    return true
}
pub fn target_lane(level: str, star: int) -> int {
    if star < 0 or star >= len(level) or not valid_level(level) { return -1 }
    return level[star] - 48
}
pub fn score_run(level: str, trace: str) -> int {
    if not valid_level(level) { return -1 }
    if len(trace) > 8 { return -1 }
    var score = 0
    for i in 0..len(trace) {
        let choice = trace[i] - 48
        if choice != 0 and choice != 1 { return -1 }
        score = collect(score, choice == target_lane(level, i))
    }
    return score
}

pub fn replay(trace: str) -> int { return score_run("01101001", trace) }

pub fn won(score: int) -> bool { return score >= 6 and score <= 8 }

fn test_level() {
    assert(score_run("00110011", "00110011") == 8)
    assert(score_run("00110011", "11001100") == 0)
    assert(score_run("0011001x", "00000000") == -1)
    assert(score_run("0011001", "") == -1)
    assert(target_lane("00110011", 8) == -1)
    for i in 0..8 { assert(target_lane("01101001", i) == lane(i)) }
}
fn test_route() {
    assert(replay("01101001") == 8)
    assert(replay("10010110") == 0)
    assert(replay("00000000") == 4)
    assert(replay("01101000") == 7)
    assert(replay("01100000") == 6)
    assert(won(6) and not won(5))
}
fn test_bad_trace() {
    assert(replay("011x") == -1)
    assert(replay("011000010") == -1)
}
fn test_switch() {
    assert(change(0) == 1 and change(1) == 0)
    assert(collect(8, true) == 8 and collect(0, false) == 0)
}
fn main() {
    test_level()
    test_route()
    test_bad_trace()
    test_switch()
}
```
