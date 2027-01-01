# std.ui

Drive browser interactions and inspect the page.

```sd
import std.ui
```

[Related guide](https://superdeep-lang.org/docs/browser-testing/) · [Module source](https://github.com/superdeep-lang/superdeep/blob/v0.1.0-alpha.1/std/ui.sd)

## Diagnostic

```sd
pub struct Diagnostic {
    id: str, step: str, selector: str, role: str, expected: str, actual: str,
    browser: str, width: int, height: int, screenshot_sha256: str, golden_sha256: str,
    diff_sha256: str, pixels: int, x: int, y: int, diff_width: int, diff_height: int,
    capture_error: str
}
```

## Page

```sd
pub struct Page { session: webdriver.Session, failed: bool, directory: str, detail: Diagnostic }
```

## start

```sd
pub fn start(q: adapter.Request, id: str, binary: str, isolated_ci: bool, deadline: int) -> Page
```

## set_viewport

```sd
pub fn set_viewport(inout p: Page, width: int, height: int)
```

## open

```sd
pub fn open(inout p: Page, url: str)
```

## reload

```sd
pub fn reload(inout p: Page)
```

## expect_visible

```sd
pub fn expect_visible(inout p: Page, selector: str)
```

## expect_text

```sd
pub fn expect_text(inout p: Page, selector: str, expected: str)
```

## expect_contains

```sd
pub fn expect_contains(inout p: Page, selector: str, expected: str)
```

## expect_value

```sd
pub fn expect_value(inout p: Page, selector: str, expected: str)
```

## expect_label

```sd
pub fn expect_label(inout p: Page, selector: str, expected: str)
```

## expect_focus

```sd
pub fn expect_focus(inout p: Page, selector: str)
```

## expect_accessible

```sd
pub fn expect_accessible(inout p: Page, selector: str, role: str, name: str)
```

## click

```sd
pub fn click(inout p: Page, selector: str)
```

## fill

```sd
pub fn fill(inout p: Page, selector: str, value: str)
```

## press

```sd
pub fn press(inout p: Page, key: str)
```

## screenshot

```sd
pub fn screenshot(s: webdriver.Session, selector: str) -> Result[str, str]
```

## expect_pixels

```sd
pub fn expect_pixels(inout p: Page, selector: str, baseline: str)
```

## finish

```sd
pub fn finish(inout p: Page) -> adapter.Item
```

## valid_diagnostic

The coordinator embeds only a canonical, typed diagnostic whose identity and verdict agree with the enclosing adapter record.

```sd
pub fn valid_diagnostic(item: adapter.Item) -> bool
```
