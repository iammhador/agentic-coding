{
const C = window.COURSE;
const V = window.VIDEOS || {};
const $ = s => document.querySelector(s);
const KEY = "ccfc-done-v1", MODE = "ccfc-mode";
const lessons = [];
C.modules.forEach((m, mi) => m.lessons.forEach(([id, t, min]) => lessons.push({ id, t, min, m, mi })));
lessons.push({ id: "cheatsheet", t: "Cheat sheet", min: 5, m: { id: "x", title: "Appendix" }, mi: C.modules.length, file: "cheatsheet" });
const byId = Object.fromEntries(lessons.map(l => [l.id, l]));
const taught = lessons.filter(l => l.id !== "cheatsheet");

let done = new Set();
try { done = new Set(JSON.parse(localStorage.getItem(KEY) || "[]")); } catch (e) {}
const save = () => { try { localStorage.setItem(KEY, JSON.stringify([...done])); } catch (e) {} };

const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const safeUrl = u => /^https:\/\//.test(u || "") ? u : "#";
const cache = {};
const fileOf = l => l.file || ("m" + String(l.mi + 1).padStart(2, "0"));
async function load(file) {
  if (!cache[file]) cache[file] = fetch("content/" + file + ".html").then(r => { if (!r.ok) throw new Error(r.status); return r.text(); })
    .then(t => new DOMParser().parseFromString("<body>" + t + "</body>", "text/html"));
  return cache[file];
}

/* theme: light by default, dark only when chosen */
function paintMode() {
  const dark = document.documentElement.dataset.mode === "dark";
  $("#mode").textContent = dark ? "Light mode" : "Dark mode";
  $("#mode").setAttribute("aria-pressed", String(dark));
}
$("#mode").addEventListener("click", () => {
  const dark = document.documentElement.dataset.mode !== "dark";
  if (dark) document.documentElement.dataset.mode = "dark"; else delete document.documentElement.dataset.mode;
  try { localStorage.setItem(MODE, dark ? "dark" : "light"); } catch (e) {}
  paintMode();
});
paintMode();

function progress() {
  const n = taught.filter(l => done.has(l.id)).length;
  $("#pbar").style.width = (100 * n / taught.length) + "%";
  $("#ptxt").textContent = n + " of " + taught.length + " done";
  const next = taught.find(l => !done.has(l.id));
  const go = $("#go");
  if (n && next) { go.textContent = "Continue: lesson " + label(next); go.href = "#" + next.id; }
  else if (!next) { go.textContent = "Review the course"; go.href = "#m1-1"; }
}
const label = l => l.id === "cheatsheet" ? "Appendix" : l.id.slice(1).replace("-", ".");

const vidCount = () => C.modules.reduce((a, m) => a + (V[m.id] || []).length, 0);
const card = v => `<a class="vid${/youtube\.com|youtu\.be/.test(v.url || "") ? "" : " course"}" href="${esc(safeUrl(v.url))}" target="_blank" rel="noopener noreferrer"><span class="play" aria-hidden="true"></span><span class="vt">${esc(v.title)}</span><span class="vm">${[v.by, v.length, v.year].filter(Boolean).map(esc).join(" · ")}</span>${v.why ? `<span class="vw">${esc(v.why)}</span>` : ""}</a>`;

function home() {
  const mins = taught.reduce((a, l) => a + l.min, 0);
  const vc = vidCount();
  $("#facts").innerHTML = [[C.modules.length, "modules"], [taught.length, "lessons"], [Math.round(mins / 60) + " h", "of reading"], ...(vc ? [[vc, "videos"]] : [[taught.length, "exercises"]])]
    .map(([b, s]) => `<div><b>${b}</b>${s}</div>`).join("");
  $("#grid").innerHTML = C.modules.map((m, i) => {
    const d = m.lessons.filter(([id]) => done.has(id)).length;
    const nv = (V[m.id] || []).length;
    return `<section class="mod"><header><span class="num">Module ${i + 1}</span><span class="num">${d}/${m.lessons.length}</span></header>
      <h3>${esc(m.title)}</h3><p>${esc(m.blurb)}</p><div class="mbar"><i style="width:${100 * d / m.lessons.length}%"></i></div>
      <ol>${m.lessons.map(([id, t, min]) => `<li class="${done.has(id) ? "done" : ""}"><a href="#${id}"><span class="tick"></span><span>${label(byId[id])} ${esc(t)}</span><span class="m">${min} min</span></a></li>`).join("")}</ol>
      ${nv ? `<a class="mvid" href="#videos">${nv} video${nv > 1 ? "s" : ""} for this module</a>` : ""}</section>`;
  }).join("");
  const courses = V.courses || [];
  $("#watch").hidden = !vc && !courses.length;
  $("#watchlist").innerHTML = (courses.length ? courses : C.modules.flatMap(m => V[m.id] || []).slice(0, 3)).slice(0, 3).map(card).join("");
}

function side(cur) {
  $("#side").innerHTML = C.modules.map((m, i) => `<details ${cur.m.id === m.id ? "open" : ""}><summary><span class="n">${i + 1}</span>${esc(m.title)}</summary><ol>
    ${m.lessons.map(([id, t]) => `<li class="${done.has(id) ? "done" : ""}"><a href="#${id}" ${id === cur.id ? 'aria-current="page"' : ""}><span class="tick"></span><span>${esc(t)}</span></a></li>`).join("")}
    </ol></details>`).join("") + `<a class="extra" href="#videos" ${cur.id === "videos" ? 'aria-current="page"' : ""}>Video library</a><a class="extra" href="#cheatsheet" ${cur.id === "cheatsheet" ? 'aria-current="page"' : ""}>Appendix: cheat sheet</a><a class="extra" href="#">Course home</a>`;
}

function enhance(root) {
  root.querySelectorAll("pre").forEach(pre => {
    const box = document.createElement("div"); box.className = "codebox";
    pre.replaceWith(box);
    if (pre.dataset.label) { const p = document.createElement("p"); p.className = "lbl"; p.textContent = pre.dataset.label; box.append(p); }
    box.append(pre);
    const b = document.createElement("button"); b.className = "copy"; b.type = "button"; b.textContent = "Copy";
    if (pre.dataset.label) b.style.top = "34px";
    b.addEventListener("click", async () => {
      try { await navigator.clipboard.writeText(pre.innerText.replace(/\n$/, "")); b.textContent = "Copied"; }
      catch (e) { b.textContent = "Select and copy"; }
      setTimeout(() => b.textContent = "Copy", 1600);
    });
    box.append(b);
    const code = pre.querySelector("code");
    if (code && window.hljs) { try { window.hljs.highlightElement(code); } catch (e) {} }
  });
  root.querySelectorAll("table").forEach(t => { if (!t.parentElement.classList.contains("tw")) { const w = document.createElement("div"); w.className = "tw"; t.replaceWith(w); w.append(t); } });
}

/* right rail: "on this page" + module videos */
function rail(body, mod) {
  const hs = [...body.querySelectorAll(":scope > h2")];
  const vids = mod ? (V[mod.id] || []) : [];
  const toc = hs.length > 1 ? `<div class="toc"><h4>On this page</h4><ul>${hs.map((h, i) => `<li><button type="button" data-i="${i}">${esc(h.textContent)}</button></li>`).join("")}</ul></div>` : "";
  const vb = vids.length ? `<div class="vids"><h4>Watch: ${esc(mod.title)}</h4>${vids.map(card).join("")}<a class="all" href="#videos">Open the video library</a></div>` : "";
  const r = $("#rail");
  r.innerHTML = toc + vb;
  r.hidden = !toc && !vb;
  r.querySelectorAll(".toc button").forEach(b => b.addEventListener("click", () => hs[+b.dataset.i].scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" })));
}

function reader(cur) {
  $("#home").hidden = true; $("#reader").hidden = false; document.body.classList.remove("open");
  side(cur);
  window.scrollTo(0, 0);
}

async function lesson(l) {
  reader(l);
  const i = lessons.indexOf(l), prev = lessons[i - 1], next = lessons[i + 1];
  const crumb = l.id === "cheatsheet" ? "Appendix" : `Module ${l.mi + 1} · ${esc(l.m.title)} · Lesson ${label(l)}`;
  $("#art").innerHTML = `<div class="crumb">${crumb}</div><h1>${esc(l.t)}</h1><div class="meta">About ${l.min} minutes</div><div class="lesson" id="body"><p class="loading">Loading lesson…</p></div>
    <div class="endbar">${l.id === "cheatsheet" ? "<span></span>" : `<button class="btn ghost" id="mark" type="button"></button>`}
    <div class="pn">${prev ? `<a class="btn ghost" href="#${prev.id}">Previous</a>` : ""}${next ? `<a class="btn" href="#${next.id}">Next: ${esc(next.t)}</a>` : `<a class="btn" href="#">Back to course home</a>`}</div></div>`;
  $("#rail").hidden = true;
  const mark = $("#mark");
  const paint = () => { if (!mark) return; const on = done.has(l.id); mark.classList.toggle("on", on); mark.textContent = on ? "Completed" : "Mark as complete"; };
  paint();
  mark && mark.addEventListener("click", () => { done.has(l.id) ? done.delete(l.id) : done.add(l.id); save(); paint(); side(l); progress(); });
  const body = $("#body");
  try {
    const doc = await load(fileOf(l));
    if (location.hash.slice(1) !== l.id) return;
    const sec = doc.getElementById(l.id);
    body.innerHTML = sec ? sec.innerHTML : `<p>This lesson hasn't been written yet.</p>`;
    enhance(body);
    rail(body, l.id === "cheatsheet" ? null : l.m);
  } catch (e) {
    body.innerHTML = `<p>The lesson couldn't load. Reload the page and try again.</p>`;
  }
}

function library() {
  const cur = { id: "videos", m: { id: "x" } };
  reader(cur);
  const courses = V.courses || [];
  const mods = C.modules.filter(m => (V[m.id] || []).length);
  $("#art").innerHTML = `<div class="crumb">Extras</div><h1>Video library</h1><div class="meta">${vidCount()} videos${courses.length ? ` and ${courses.length} free course${courses.length > 1 ? "s" : ""}` : ""}, grouped by module</div>
    <div class="lesson" id="body"><p class="lead">Hand-picked talks and walkthroughs that go with each module. Watch them after the module's lessons: the lessons teach the details, and the videos show experienced people using them for real. Links open on YouTube or the course site.</p>
    ${courses.length ? `<h2>Free full courses</h2><div class="vgrid">${courses.map(card).join("")}</div>` : ""}
    ${mods.map(m => `<h2>Module ${C.modules.indexOf(m) + 1}: ${esc(m.title)}</h2><div class="vgrid">${V[m.id].map(card).join("")}</div><p class="vnext"><a href="#${m.lessons[0][0]}">Start the module's lessons</a></p>`).join("")}
    ${!mods.length && !courses.length ? "<p>No videos have been added yet.</p>" : ""}
    <div class="note"><p>Every link was checked when it was added in December 2026. Video titles and channels are shown as they appear on the video site. If a video disappears or looks out of date, the lessons and the official docs take priority.</p></div></div>
    <div class="endbar"><span></span><div class="pn"><a class="btn" href="#">Back to course home</a></div></div>`;
  rail($("#body"), null);
}

function route() {
  const h = location.hash.slice(1);
  const l = byId[h];
  progress();
  const inReader = !!l || h === "videos";
  document.body.classList.toggle("reading", inReader);
  if (l) return lesson(l);
  if (h === "videos") return library();
  $("#reader").hidden = true; $("#home").hidden = false;
  home();
  if (h) { const el = document.getElementById(h); el && el.scrollIntoView(); } else window.scrollTo(0, 0);
}

$("#menu").addEventListener("click", () => document.body.classList.toggle("open"));
window.addEventListener("hashchange", route);
route();
}
