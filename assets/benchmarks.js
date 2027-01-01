"use strict";
// Progressive controls. The generator already rendered both runs in every row.
(() => {
  const study = @mac_results@;
  const $ = (selector, root = document) => root.querySelector(selector);
  const all = (selector, root = document) => Array.from(root.querySelectorAll(selector));
  const milliseconds = ns => (ns / 1e6).toFixed(3);
  const choose = (key, value) => all("[" + key + "]").forEach(b =>
    b.setAttribute("aria-pressed", String(b.getAttribute(key) === value)));
  const bind = (key, handle) => all("[" + key + "]").forEach(b =>
    b.addEventListener("click", () => handle(b.getAttribute(key))));
  const tasks = new Map(study.rows.map(r => [r.workload, r]));

  if ($("#bench")) {
    let selection = "broad/warm", run = 0;
    function plot() {
      const r = tasks.get(selection), w = r.windows[run];
      const a = w.sd_p50_ns, b = w.blood_p50_ns, longest = Math.max(a, b);
      const leader = a < b ? "Superdeep" : "Blood";
      $("#who").textContent = (leader === "Superdeep" ? "Blood" : "Superdeep") + " took";
      $("#bigRatio").textContent = (longest / Math.min(a, b)).toFixed(2) + "×";
      $("#ratioNote").textContent = "as long in run " + (run + 1) + ". " +
        (r.status === leader ? leader + " leads across both runs." : "The two runs are inconclusive.");
      $("#jobname").textContent = r.description;
      $("#jobmeta").textContent = r.pairs / 2 + " pairs";
      $("#sdtime").textContent = milliseconds(a) + " ms";
      $("#bltime").textContent = milliseconds(b) + " ms";
      $("#sdfill").style.transform = "scaleX(" + a / longest + ")";
      $("#blfill").style.transform = "scaleX(" + b / longest + ")";
      choose("data-pick", selection);
      choose("data-run", String(run));
    }
    bind("data-pick", value => { selection = value; plot(); });
    bind("data-run", value => { run = Number(value); plot(); });
    plot();
    $("#bench").classList.add("ready");
    return;
  }

  const entries = all("#rows .timing"), spokes = all("#spokes g");
  const metric = $("#metric"), run = $("#window"), query = $(".search"), tails = $("#tails");
  let family = "All", score = "";
  function render() {
    const term = query.value.toLowerCase().trim();
    let count = 0;
    choose("data-score", score);
    choose("data-group", family);
    entries.forEach((row, i) => {
      const r = tasks.get(row.dataset.task);
      const search = [r.description, r.workload, row.dataset.family, r.status].join(" ").toLowerCase();
      const show = (!score || row.dataset.verdict === score) &&
        (family === "All" || row.dataset.family === family) &&
        (!tails.checked || r.tail_warning) && search.includes(term);
      row.hidden = !show;
      spokes[i].classList.toggle("muted", !show);
      if (!show) return;
      count++;
      const w = r.windows[Number(run.value)];
      const ms = ["sd", "blood"].map(name => w[name + "_" + metric.value + "_ns"]);
      all(".timeval", row).forEach((slot, j) => {
        $(".value", slot).textContent = milliseconds(ms[j]);
        $("rect", slot).setAttribute("width", Math.round(ms[j] / Math.max(...ms) * 10000));
      });
    });
    $("#lens-total").textContent = count;
    $("#lens-caption").textContent = count === entries.length ? "workloads" : "of " + entries.length;
    $("#amount").textContent = count + " of " + entries.length + " workloads";
    $(".empty").hidden = count !== 0;
    $(".tablehead").hidden = count === 0;
  }
  bind("data-score", value => { score = score === value ? "" : value; render(); });
  bind("data-group", value => { family = value; render(); });
  query.addEventListener("input", render);
  [metric,run,tails].forEach(control => control.addEventListener("change", render));
  $("#reset").addEventListener("click", () => {
    family = "All"; score = ""; query.value = ""; tails.checked = false;
    metric.value = "p50"; run.value = "0";
    entries.forEach(row => { row.open = false; });
    render();
  });
  function openTarget() {
    if (location.hash === "#blood" || location.hash === "#superdeep") {
      $("#reset").click();
      score = location.hash === "#blood" ? "slower" : "faster";
      render();
      $("#comparison").scrollIntoView({block:"start"});
      return;
    }
    const row = entries.find(el => "#" + el.id === location.hash);
    if (!row) return;
    if (row.hidden) $("#reset").click();
    row.open = true;
    row.scrollIntoView({block:"start"});
  }
  all(".tradeoffs a").forEach(a => a.addEventListener("click", e => {
    if (a.hash === location.hash) { e.preventDefault(); openTarget(); }
  }));
  window.addEventListener("hashchange", openTarget);
  $(".mac-report").classList.add("ready");
  render();
  openTarget();
})();
