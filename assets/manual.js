"use strict";
// Static HTML is complete without this enhancement. No query leaves this tab.
(() => {
  const one = s => document.querySelector(s);
  const all = s => Array.from(document.querySelectorAll(s));
  const finder = one(".book-finder");
  const search = finder.querySelector("input");
  const hits = finder.querySelector(".hits");
  const status = finder.querySelector("p");
  const shelf = one(".shelf-list");
  const base = new URL("./", document.currentScript.src);
  const mobile = window.matchMedia("(max-width:850px)");
  if (shelf) {
    const fit = () => { shelf.open = !mobile.matches; };
    fit();
    mobile.addEventListener("change", fit);
    const rail = one(".doc-shelf");
    const selected = shelf.querySelector('[aria-current="page"]');
    if (selected && !mobile.matches && selected.offsetTop > rail.clientHeight)
      rail.scrollTop = Math.max(0, selected.offsetTop - 150);
  }
  const outline = one(".outline");
  const compact = window.matchMedia("(max-width:1140px)");
  if (outline) {
    const fit = () => { outline.open = !compact.matches; };
    fit();
    compact.addEventListener("change", fit);
    outline.addEventListener("click", e => {
      if (compact.matches && e.target.closest("a")) outline.open = false;
    });
  }
  const toc = all(".outline a");
  if (toc.length) {
    const update = () => {
      let active = null;
      for (const a of toc) {
        const section = document.getElementById(a.hash.slice(1));
        if (section && section.getBoundingClientRect().top <= 100) active = a;
      }
      for (const a of toc) {
        if (a === active) a.setAttribute("aria-current", "location");
        else a.removeAttribute("aria-current");
      }
    };
    window.addEventListener("scroll", update, {passive:true});
    update();
  }
  async function copy(button, text) {
    const was = button.textContent;
    if (button.disabled) return;
    button.disabled = true;
    try {
      if (!navigator.clipboard?.writeText) throw new Error("Manual copy");
      await navigator.clipboard.writeText(text);
      button.textContent = "Copied";
    } catch {
      const field = document.createElement("textarea");
      field.setAttribute("aria-label", "Select and copy text");
      field.value = text;
      const holder = button.closest(".snippet,.doc-actions");
      holder.querySelector("textarea")?.remove();
      holder.appendChild(field);
      field.select();
      button.textContent = "Text selected";
    }
    setTimeout(() => { button.textContent = was; button.disabled = false; }, 1700);
  }
  for (const control of all("[data-snippet]")) control.addEventListener("click", () =>
    copy(control, control.closest(".snippet").querySelector("code").textContent));
  one("[data-copy-page]")?.addEventListener("click", e => {
    const url = one("link[rel=canonical]").href;
    const parts = ["# " + one("h1").textContent, "Superdeep 0.1.0-alpha.1", url, url + "index.md"];
    for (const block of one(".doc-body").children) {
      if (block.matches(".snippet")) parts.push("```\n" + block.querySelector("code").textContent + "```");
      else if (block.matches("h2,h3,h4")) parts.push(block.innerText.replace(/#$/, ""));
      else if (!block.matches(".demo")) parts.push(block.innerText);
    }
    copy(e.currentTarget, parts.join("\n\n"));
  });

  const norm = s => s.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, " ").trim();
  const entries = [];
  for (const [slug,title,group,desc,sections] of superdeepPages) {
    for (const [id,heading,content] of sections) {
      const text = content.replace(/\]\([^)]+\)/g, "]").replace(/[`*#]/g, "").replace(/\s+/g," ").trim();
      entries.push({slug,title,group,desc,id,heading,text, key:norm(heading),
        name:norm(title+" "+heading), full:norm([title,heading,desc,slug,text].join(" "))});
    }
  }
  let current = 0;
  function choose(i) {
    const links = hits.children;
    if (!links.length) return;
    current = Math.max(0, Math.min(i, links.length - 1));
    for (let k = 0; k < links.length; k++) links[k].toggleAttribute("data-selected",k===current);
    links[current].scrollIntoView({block:"nearest"});
  }
  function render() {
    const query = norm(search.value);
    const words = query.split(" ");
    const intent = superdeepIntents[query];
    const results = [];
    for (const item of entries) {
      if (!query && (item.id || !["first-program","coding-agents","commands","language","standard-library","agent-tools","qa"].includes(item.slug))) continue;
      if (intent === item.slug + (item.id ? "#" + item.id : "")) {
        results.push([200, item]);
        continue;
      }
      if (!words.every(w => item.full.includes(w))) continue;
      const path = norm(item.title) + (item.id ? " " + item.key : "");
      const score = !query ? 0 : path === query ? 180 : item.key === query ? 140 :
        path.includes(query) ? 100 : item.key.includes(query) ? 80 :
        words.every(w => item.name.includes(w)) ? 60 : item.full.includes(query) ? 35 : 10;
      results.push([score + (query && !item.id ? 4 : 0), item]);
    }
    results.sort((a,b)=>b[0]-a[0]);
    hits.replaceChildren();
    status.textContent = query ? (results.length ? "Showing " + Math.min(40,results.length) + " of " + results.length + " matching sections" : "No matches. Try a function, topic or shorter phrase.") : "Suggested pages";
    for (const [,r] of results.slice(0,40)) {
      const a = document.createElement("a");
      const context = document.createElement("small");
      const snippet = document.createElement("span");
      context.textContent = r.group + (r.id ? " / " + r.title : "");
      snippet.textContent = (r.id ? r.text || r.desc : r.desc).slice(0,135);
      a.href = new URL(r.slug + "/index.html" + (r.id ? "#" + r.id : ""), base).href;
      a.append(context, document.createTextNode(r.heading), snippet);
      a.addEventListener("click",()=>finder.close());
      hits.append(a);
    }
    hits.scrollTop = 0;
    choose(0);
  }
  function openSearch() {
    if (!finder.open) finder.showModal();
    search.value = "";
    render();
    search.focus();
  }
  all("[data-open-search]").forEach(b=>{
    b.addEventListener("click",openSearch);
    b.querySelector("kbd").textContent = /Mac|iPhone|iPad/.test(navigator.platform) ? "⌘ K" : "Ctrl K";
  });
  finder.querySelector("button").addEventListener("click",()=>finder.close());
  finder.addEventListener("click",e=>{if(e.target===finder) finder.close()});
  search.addEventListener("input",render);
  search.addEventListener("keydown",e=>{
    if (e.key==="Enter" && hits.children.length) {e.preventDefault();hits.children[current].click();}
    if (e.key==="ArrowDown" || e.key==="ArrowUp") {e.preventDefault();choose(current+(e.key==="ArrowDown"?1:-1));}
  });
  document.addEventListener("keydown",e=>{
    if (e.target.matches("input,textarea,select,[contenteditable]")) return;
    if (((e.ctrlKey || e.metaKey) && e.key.toLowerCase()==="k") || e.key==="/") {
      e.preventDefault();openSearch();
    }
  });
})();
