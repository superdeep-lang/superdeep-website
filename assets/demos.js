"use strict";
// Superdeep generates the example byte arrays. Neither demo needs a network request.
(() => {
  // With clipboard access unavailable, open the guide at its selectable prompt.
  for (const link of document.querySelectorAll("[data-project-brief]")) {
    link.addEventListener("click", async event => {
      if (!navigator.clipboard?.writeText || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      try {
        await navigator.clipboard.writeText(link.dataset.projectBrief);
        link.textContent = "Copied";
        setTimeout(() => { link.textContent = "Copy prompt"; }, 1700);
      } catch {
        location.assign(link.href);
      }
    });
  }
  // A file opened from disk has no server to deliver attachment headers.
  if (location.protocol === "file:") {
    const sources = {@sources@};
    // Deferred scripts finish loading before the first download click.
    for (const link of document.querySelectorAll("a[download][href]")) {
      const name = link.getAttribute("href").split("/").pop();
      link.addEventListener("click", event => {
        const files = typeof timingFiles !== "undefined" && Object.hasOwn(timingFiles, name) ? timingFiles : sources;
        if (!Object.hasOwn(files, name)) return;
        event.preventDefault();
        const save = document.createElement("a");
        save.href = URL.createObjectURL(new Blob([files[name]], {type:"application/octet-stream"}));
        save.download = name;
        document.body.append(save);
        save.click();
        save.remove();
        setTimeout(() => URL.revokeObjectURL(save.href), 5000);
      });
    }
  }
  const init = bytes => new WebAssembly.Instance(new WebAssembly.Module(bytes)).exports;
  const quota = document.querySelector("[data-quota]");
  if (quota) {
    const range = quota.querySelector("input");
    const status = quota.querySelector("[data-runtime]");
    try {
      const api = init(@quota_wasm@);
      const run = () => {
        const n = range.valueAsNumber;
        const result = api.quota(BigInt(n));
        quota.querySelector("[data-request]").textContent = n;
        quota.querySelector("[data-grant]").textContent = String(result);
        quota.querySelector("[data-command]").textContent = "./tool quota --requested " + n + " --json";
        quota.querySelector("[data-result]").textContent = '{"value":' + result + '}';
      };
      run();
      range.disabled = false;
      range.addEventListener("input", run);
      status.textContent = "Running locally · Superdeep → WebAssembly";
    } catch {
      status.textContent = "WebAssembly unavailable. Showing an example result.";
    }
  }
  const replay = document.querySelector("[data-replay]");
  if (replay) {
    const status = replay.querySelector("[data-runtime]");
    const fix = replay.querySelector("input");
    const next = replay.querySelector(".step");
    const rows = Array.from(replay.querySelectorAll("li button"));
    let step = 4;
    try {
      const api = init(@stock_wasm@);
      const render = () => {
        const sold = Number(api.sold(BigInt(step), Number(fix.checked)));
        const over = sold > 1;
        rows.forEach((r, i) => {
          r.classList.toggle("pending", i >= step);
          r.setAttribute("aria-current", i + 1 === step ? "step" : "false");
        });
        replay.querySelector("[data-count]").textContent = "Step " + step + " of 4";
        replay.querySelector("[data-decision]").textContent = fix.checked ? "Out of stock" : "Sold again";
        const verdict = replay.querySelector("[data-verdict]");
        verdict.textContent = sold + " sold · " + (over ? "Double sale" : step === 4 ? "Stock respected" : (1 - sold) + " left");
        verdict.dataset.state = over ? "bad" : step === 4 ? "ok" : "working";
        next.textContent = step === 4 ? "Replay" : "Next step";
      };
      render();
      rows.forEach((row, i) => {
        row.disabled = false;
        row.addEventListener("click", () => { step = i + 1; render(); });
      });
      fix.disabled = next.disabled = false;
      next.addEventListener("click", () => { step = step === 4 ? 1 : step + 1; render(); });
      fix.addEventListener("change", render);
      status.textContent = "Four-step model · Superdeep → WebAssembly";
    } catch {
      status.textContent = "WebAssembly unavailable. Showing the original failure.";
    }
  }
  for (const pre of document.querySelectorAll(".guide pre:not(.result)")) {
    if (pre.closest(".sample, [data-inactive]")) continue;
    const code = pre.querySelector("code");
    const button = document.createElement("button");
    button.className = "copy";
    button.type = "button";
    button.textContent = "Copy";
    pre.before(button);
    button.addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText(code.textContent);
        button.textContent = "Copied";
      } catch {
        const selected = document.createRange();
        selected.selectNodeContents(code);
        const selection = window.getSelection();
        selection.removeAllRanges();
        selection.addRange(selected);
        button.textContent = "Selected";
      }
      setTimeout(() => { button.textContent = "Copy"; }, 1800);
    });
  }
})();
