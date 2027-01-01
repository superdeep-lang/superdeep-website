# std.webdriver

Manage WebDriver sessions and commands.

```sd
import std.webdriver
```

[Related guide](https://superdeep-lang.org/docs/browser-testing/) · [Module source](https://github.com/superdeep-lang/superdeep/blob/v0.1.0-alpha.1/std/webdriver.sd)

[Run a working example](#working-example)

## Session

Keep the browser endpoint, session identifier and timing information together.

```sd
pub struct Session { endpoint: str, version: str, deadline: int }
```

## remaining

Calculate the remaining milliseconds before a monotonic deadline, limited by cap.

```sd
pub fn remaining(end: int, cap: int) -> int
```

## string

Decode a JSON string value or return an error for another JSON kind.

```sd
pub fn string(data: str) -> Result[str, str]
```

## start

Binary is an absolute browser path selected by the reviewed adapter. Only isolated CI containers without a usable browser sandbox opt out.

```sd
pub fn start(binary: str, isolated_ci: bool, end: int) -> Result[Session, str]
```

## send

Send a WebDriver command relative to the session and check the reply.

```sd
pub fn send(s: Session, method: str, suffix: str, data: str) -> Result[str, str]
```

## quit

Ask WebDriver to terminate this session.

```sd
pub fn quit(s: Session) -> Result[str, str]
```

## script

Run a script in the controlled test page with explicit arguments.

```sd
pub fn script(s: Session, source: str, args: str) -> Result[str, str]
```

## element

Locate a page element by selector and return its WebDriver reference.

```sd
pub fn element(s: Session, selector: str) -> Result[str, str]
```

## press

Send a key through the current browser session.

```sd
pub fn press(s: Session, key: str) -> Result[str, str]
```

## viewport

Request a viewport of the specified width and height.

```sd
pub fn viewport(s: Session, w: int, h: int) -> Result[str, str]
```

## firefox

An already supervised geckodriver on loopback. Firefox owns its profile and the W3C session is closed by the same quit operation as Chromium.

```sd
pub fn firefox(binary: str, port: int, end: int) -> Result[Session, str]
```

## Working example

Decode a JSON string from a driver response. Reject a number where a string is required. No browser driver is started.

[Download example.sd](https://superdeep-lang.org/docs/std-webdriver/example.sd) · [Related tutorial](https://superdeep-lang.org/docs/browser-testing/)

```sd
import std.webdriver

fn main() {
    assert(is_Err(webdriver.string("7")))
    println(as_Ok(webdriver.string("\"ready\"")))
}
```

Run `deep run example.sd --release` in a fresh directory. Expect `ready`.
