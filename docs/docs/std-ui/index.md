# std.ui

Drive browser interactions and inspect the page.

```sd
import std.ui
```

[Related guide](https://superdeep-lang.org/docs/browser-testing/) · [Module source](https://github.com/superdeep-lang/superdeep/blob/v0.1.0-alpha.1/std/ui.sd)

[Run a working example](#working-example)

## Diagnostic

Capture the details needed to explain a failed browser check.

```sd
pub struct Diagnostic {
    id: str, step: str, selector: str, role: str, expected: str, actual: str,
    browser: str, width: int, height: int, screenshot_sha256: str, golden_sha256: str,
    diff_sha256: str, pixels: int, x: int, y: int, diff_width: int, diff_height: int,
    capture_error: str
}
```

## Page

Hold the browser session, time budget and results for one UI test.

```sd
pub struct Page { session: webdriver.Session, failed: bool, directory: str, detail: Diagnostic }
```

## start

Start a browser check for a specific adapter case using the requested binary and deadline.

```sd
pub fn start(q: adapter.Request, id: str, binary: str, isolated_ci: bool, deadline: int) -> Page
```

## set_viewport

Set the target browser’s viewport dimensions before checking layout.

```sd
pub fn set_viewport(inout p: Page, width: int, height: int)
```

## open

Navigate the test page to the supplied URL.

```sd
pub fn open(inout p: Page, url: str)
```

## reload

Reload the current page in the active session.

```sd
pub fn reload(inout p: Page)
```

## expect_visible

Check that an element matching the selector is visible.

```sd
pub fn expect_visible(inout p: Page, selector: str)
```

## expect_text

Compare the element’s full visible text with the expected string.

```sd
pub fn expect_text(inout p: Page, selector: str, expected: str)
```

## expect_contains

Check that the visible text includes the requested fragment.

```sd
pub fn expect_contains(inout p: Page, selector: str, expected: str)
```

## expect_value

Check the current value of a form control.

```sd
pub fn expect_value(inout p: Page, selector: str, expected: str)
```

## expect_label

Check the expected label of a selected control.

```sd
pub fn expect_label(inout p: Page, selector: str, expected: str)
```

## expect_focus

Assert that the selected element has keyboard focus.

```sd
pub fn expect_focus(inout p: Page, selector: str)
```

## expect_accessible

Check the exposed role and accessible name for the selected element.

```sd
pub fn expect_accessible(inout p: Page, selector: str, role: str, name: str)
```

## click

Activate the element matching the selector.

```sd
pub fn click(inout p: Page, selector: str)
```

## fill

Fill a selected form field with the supplied value.

```sd
pub fn fill(inout p: Page, selector: str, value: str)
```

## press

Send a key to the current page.

```sd
pub fn press(inout p: Page, key: str)
```

## screenshot

Capture the selected element through the browser session and return the encoded screenshot.

```sd
pub fn screenshot(s: webdriver.Session, selector: str) -> Result[str, str]
```

## expect_pixels

Compare the captured pixels against a reviewer-supplied baseline.

```sd
pub fn expect_pixels(inout p: Page, selector: str, baseline: str)
```

## finish

Complete the page check and return an adapter item summarising its outcome.

```sd
pub fn finish(inout p: Page) -> adapter.Item
```

## valid_diagnostic

The coordinator embeds only a canonical, typed diagnostic whose identity and verdict agree with the enclosing adapter record.

```sd
pub fn valid_diagnostic(item: adapter.Item) -> bool
```

## Working example

Check a malformed browser test report offline. A passing label alone cannot establish that the recorded steps completed.

[Download example.sd](https://superdeep-lang.org/docs/std-ui/example.sd) · [Related tutorial](https://superdeep-lang.org/docs/browser-testing/)

```sd
import std.ui
import std.adapter

fn main() {
    let item = adapter.Item("checkout", "passed", "{}")
    assert(not ui.valid_diagnostic(item))
    println("rejected")
}
```

Run `deep run example.sd --release` in a fresh directory. Expect `rejected`.
