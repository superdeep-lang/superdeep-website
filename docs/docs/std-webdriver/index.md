# std.webdriver

Manage WebDriver sessions and commands.

```sd
import std.webdriver
```

[Related guide](https://superdeep-lang.org/docs/browser-testing/) · [Module source](https://github.com/superdeep-lang/superdeep/blob/v0.1.0-alpha.1/std/webdriver.sd)

## Session

```sd
pub struct Session { endpoint: str, version: str, deadline: int }
```

## remaining

```sd
pub fn remaining(end: int, cap: int) -> int
```

## string

```sd
pub fn string(data: str) -> Result[str, str]
```

## start

Binary is an absolute browser path selected by the reviewed adapter. Only isolated CI containers without a usable browser sandbox opt out.

```sd
pub fn start(binary: str, isolated_ci: bool, end: int) -> Result[Session, str]
```

## send

```sd
pub fn send(s: Session, method: str, suffix: str, data: str) -> Result[str, str]
```

## quit

```sd
pub fn quit(s: Session) -> Result[str, str]
```

## script

```sd
pub fn script(s: Session, source: str, args: str) -> Result[str, str]
```

## element

```sd
pub fn element(s: Session, selector: str) -> Result[str, str]
```

## press

```sd
pub fn press(s: Session, key: str) -> Result[str, str]
```

## viewport

```sd
pub fn viewport(s: Session, w: int, h: int) -> Result[str, str]
```

## firefox

An already supervised geckodriver on loopback. Firefox owns its profile and the W3C session is closed by the same quit operation as Chromium.

```sd
pub fn firefox(binary: str, port: int, end: int) -> Result[Session, str]
```
