"use strict";
// Only filter the server-rendered diagnostic rows. Never load Mac timings here.
(() => {
  const $ = selector => document.querySelector(selector);
  const all = selector => Array.from(document.querySelectorAll(selector));
  const rows = all("#rows .timing"), spokes = all("#spokes g");
  const search = $(".search"), tails = $("#tails"), probes = $("#probes");
  const groups = all("[data-group]"), verdicts = all("[data-score]");
  let category = "All", verdict = "";

  function update() {
    const term = search.value.toLowerCase().trim();
    groups.forEach(el => el.setAttribute("aria-pressed", String(category === el.dataset.group)));
    verdicts.forEach(el => el.setAttribute("aria-pressed", String(verdict === el.dataset.score)));
    let n = 0;
    rows.forEach((row, i) => {
      const data = row.dataset;
      const match = (category === "All" || data.family === category) &&
        (!verdict || data.verdict === verdict) &&
        (!tails.checked || row.querySelector(".job .warn")) &&
        (!probes.checked || row.querySelector(".verdict .warn")) &&
        (data.task + " " + row.querySelector("summary").textContent).toLowerCase().includes(term);
      row.hidden = !match;
      spokes[i].classList.toggle("muted", !match);
      if (match) n++;
    });
    $("#lens-total").textContent = n;
    $("#lens-caption").textContent = n === rows.length ? "workloads" : "of " + rows.length;
    $("#amount").textContent = n + " of " + rows.length + " workloads";
    $(".empty").hidden = n > 0;
    $(".tablehead").hidden = n === 0;
  }
  function reset() {
    search.value = verdict = "";
    category = "All";
    tails.checked = probes.checked = false;
    rows.forEach(row => { row.open = false; });
  }
  function jump() {
    const hash = location.hash;
    const row = rows.find(r => "#" + r.id === hash);
    if (!row && hash !== "#latency" && hash !== "#exceptions") return;
    reset();
    tails.checked = hash === "#latency";
    probes.checked = hash === "#exceptions";
    update();
    if (row) row.open = true;
    (row || $("#results")).scrollIntoView();
  }
  verdicts.forEach(el => el.addEventListener("click", () => {
    verdict = verdict === el.dataset.score ? "" : el.dataset.score;
    update();
    $("#results").scrollIntoView();
  }));
  groups.forEach(el => el.addEventListener("click", () => {
    category = el.dataset.group;
    update();
  }));
  search.addEventListener("input", update);
  [tails, probes].forEach(el => el.addEventListener("change", update));
  $("#reset").addEventListener("click", () => { reset(); update(); });
  all(".tradeoffs a").forEach(el => el.addEventListener("click", e => {
    if (el.hash === location.hash) { e.preventDefault(); jump(); }
  }));
  window.addEventListener("hashchange", jump);
  $(".linux-report").classList.add("ready");
  update();
  jump();
})();
