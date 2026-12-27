/* 5S Workplace Transformation: interface, part 1 (shell, stages 1 to 3, dashboard, storage). */
(function (root) {
  "use strict";
  const FS = root.FS, E = FS.Engine; const U = FS.UI = { st: null, scene: null, sel: null, tool: "cloth", zone: null, openAb: null, busy: false };
  const $ = (s, r) => (r || document).querySelector(s), $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
  const esc = (s) => String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  U.$ = $; U.$$ = $$; U.esc = esc;
  const KEY = "pk-5s-v1", HKEY = "pk-5s-hist";
  U.store = { get(k) { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { return false; } }, del(k) { try { localStorage.removeItem(k); } catch (e) { } } };
  U.save = function () { if (U.st) U.store.set(KEY, { st: U.st, ts: Date.now() }); };
  U.hist = () => { const h = U.store.get(HKEY); return Array.isArray(h) ? h.filter((x) => x && FS.LEVELS[x.level]) : []; };
  const fmtT = (s) => s >= 120 ? (s / 60).toFixed(1) + " min" : Math.round(s) + " s";
  U.fmtT = fmtT;
  const STORE = { bench: "On the workbench top, no designated place", floor: "On the floor", cabinet: "Loose in the tool cabinet, mixed with other items", shelfMid: "On the spare parts shelf, mixed with other items", cart: "On the cart, no designated place", rstore: "In the stores room", redtag: "In the red-tag holding area", waste: "In waste collection" };
  const VIEWFOR = { bench: "bench", floor: "floor", cabinet: "cabinet", shelfMid: "shelves", cart: "floor", redtag: "tags", waste: "floor", rstore: "shelves", sboard: "bench", bdrawer: "bench", bins: "shelves", shelfLow: "shelves", chem: "shelves" };

  U.say = function (msg, kind) { const el = $("#fs-fb"); if (!el) return; el.className = "fs-fb " + (kind || ""); el.innerHTML = msg ? msg : ""; el.hidden = !msg; };

  /* ---------- start ---------- */
  U.showStart = function () {
    $("#fs-game").hidden = true; $("#fs-final").hidden = true; $("#fs-start").hidden = false;
    const saved = U.store.get(KEY); const hist = U.hist();
    const lv = [1, 2, 3].map((n) => `<button type="button" class="fs-lvl" data-lvl="${n}"><b>${FS.LEVELS[n].name}</b><span>${FS.LEVELS[n].blurb}</span></button>`).join("");
    const resume = saved && saved.st && FS.LEVELS[saved.st.level] && (saved.st.status === "play" || saved.st.status === "done") ? `<div class="fs-resume"><p>Your saved ${FS.LEVELS[saved.st.level].name.toLowerCase()} game: stage ${saved.st.stage}, ${E.stageName(saved.st.stage)}.</p><button type="button" class="fs-btn gold" id="fs-resume">${saved.st.status === "done" ? "View final result" : "Resume"}</button></div>` : "";
    const hrows = hist.slice(-6).reverse().map((h) => `<tr><td>${new Date(h.ts).toLocaleDateString()}</td><td>${FS.LEVELS[h.level].name}</td><td>${h.total}</td><td>${h.pass ? "Pass" : "Not passed"}</td></tr>`).join("");
    $("#fs-start").innerHTML = `<div class="fs-brief"><p class="fs-kick">Lean Sensei &middot; 5S Workplace Transformation</p><h2>From workplace chaos to operational excellence</h2>
      <p class="fs-lead">You are the improvement lead in a maintenance workshop where nothing has a home. Sort what you do not need, give everything else a place, clean while you inspect, make it visible, and then prove it holds across eight operating periods. Every stage changes the same workshop, and what you decide is what you get.</p>
      ${resume}
      <p class="fs-quick"><b>Quick start:</b> Choose Beginner, select one item, read its condition and use, then make a decision. Follow the highlighted next action at each stage. All game decisions also work from the task panel.</p><h3>Choose a difficulty</h3><div class="fs-lvls">${lv}</div>
      <p class="fs-note"><b>Scenario:</b> Maintenance Workshop. The model is illustrative: distances, times and the site colour standard are assumptions stated on this page, not your site's data.</p>
      ${hrows ? `<h3>Your recent attempts</h3><table class="fs-tbl"><thead><tr><th>Date</th><th>Level</th><th>Score</th><th>Result</th></tr></thead><tbody>${hrows}</tbody></table>` : ""}</div>`;
    $$(".fs-lvl").forEach((b) => b.addEventListener("click", () => U.begin(+b.dataset.lvl)));
    const r = $("#fs-resume"); if (r) r.addEventListener("click", () => { U.st = saved.st; U.enter(); });
  };
  U.begin = function (level) { U.st = E.newGame(level); U.sel = null; U.zone = null; U.save(); U.enter(); };
  U.enter = function () {
    $("#fs-start").hidden = true; $("#fs-final").hidden = true; $("#fs-game").hidden = false;
    if (!U.scene) { U.scene = new FS.Scene($("#fs-scene"), { interactive: true, label: "The maintenance workshop. Use the panel on the left or click items in the 3D view." }); U.bindScene(); }
    U.scene.setView(FS.Scene.VIEWS.all, false); U.say("");
    if (U.st.status === "done") { U.finishGame(); return; }
    U.render(); if (U.st.stage === 1 && U.st.order.every((i) => !U.st.items[i].final)) U.say("Click an item in the 3D view or in the list. Look at what it is, what shape it is in, and how often it is used.", "info");
  };

  /* ---------- shell ---------- */
  U.render = function () {
    const st = U.st; if (!st) return;
    U.renderHead(); U.renderNav(); U.renderTask(); U.renderDash();
    U.scene.update(st, { hints: !!FS.LEVELS[st.level].markers && st.stage === 3 }); U.hotMode(); U.save();
  };
  U.renderHead = function () {
    const st = U.st, S = FS.STAGES[Math.min(st.stage, 5) - 1]; const total = E.total(st); const prog = U.progress();
    $("#fs-head").innerHTML = `<div class="fs-title"><b>5S Workplace Transformation</b><span>${FS.LEVELS[st.level].name} &middot; Maintenance workshop</span></div>
     <div class="fs-hstat"><span>Current stage</span><b>${S.n}. ${S.name} <i>(${S.jp})</i></b></div>
     <div class="fs-hstat"><span>Stage progress</span><b>${Math.round(prog * 100)}%</b><div class="fs-bar"><i style="width:${Math.round(prog * 100)}%"></i></div></div>
     <div class="fs-hstat"><span>Score so far</span><b>${total} <i>/ 100</i></b></div>
     <div class="fs-hbtn"><button type="button" class="fs-btn" id="fs-help">Help</button><button type="button" class="fs-btn" id="fs-reset">Reset game</button></div>`;
    $("#fs-help").onclick = U.help; $("#fs-reset").onclick = U.confirmReset;
  };
  U.progress = function () {
    const st = U.st; if (st.status === "done") return 1;
    if (st.stage === 1) { const s = E.sortStatus(st); return s.done / s.total; }
    if (st.stage === 2) { const s = E.placeStatus(st); return s.placed / s.total; }
    if (st.stage === 3) { const c = E.cleanStatus(st); return (c.done + c.found + c.resp) / (c.spots + c.ab * 2); }
    if (st.stage === 4) return st.s4.done.filter(Boolean).length / 7;
    const s = st.s5; return Math.min(1, ((s.idx + (s.sustained ? 2 : 0)) + (s.audit ? 1 : 0) + (E.planStatus(st).ready ? 1 : 0)) / 12);
  };
  U.renderNav = function () {
    const st = U.st;
    $("#fs-stages").innerHTML = FS.STAGES.map((S, i) => { const done = st.complete[i], cur = st.stage === S.n && st.status === "play", locked = !done && !cur;
      return `<li class="${done ? "done" : cur ? "cur" : "lock"}"><button type="button" data-n="${S.n}" ${locked ? 'aria-disabled="true"' : ""} aria-current="${cur ? "step" : "false"}"><i>${done ? "\u2713" : locked ? "\uD83D\uDD12" : S.n}</i><span>${S.name.toUpperCase()}</span><small>${S.jp}${done ? " &middot; " + st.scores[i] + "/20" : ""}</small></button></li>`; }).join("");
    $$("#fs-stages button").forEach((b) => b.onclick = () => { const n = +b.dataset.n; if (st.complete[n - 1]) U.reviewStage(n); else if (st.stage !== n) U.say("Stage " + n + " is locked. Finish " + FS.STAGES[st.stage - 1].name + " first.", "warn"); });
  };

  /* ---------- dashboard ---------- */
  U.renderDash = function () {
    const st = U.st, m = E.metrics(st), b = st.snaps[0].m;
    const tile = (label, v, unit, base, lowerBetter, fmt) => { const better = base == null ? null : lowerBetter ? v < base : v > base; return `<div class="fs-tile"><span>${label}</span><b>${fmt ? fmt(v) : v}${unit || ""}</b><small class="${better === true ? "up" : better === false && v !== base ? "dn" : ""}">${base == null ? "&nbsp;" : "was " + (fmt ? fmt(base) : base) + (unit || "")}</small></div>`; };
    $("#fs-dash").innerHTML = `<h3>Performance dashboard</h3><div class="fs-tiles">
      ${tile("Workplace organisation", m.org, "%", b.org, false)}${tile("Tool search time", m.searchSec, "", b.searchSec, true, fmtT)}${tile("Walking per shift", m.walkM, " m", b.walkM, true)}${tile("Unnecessary items", m.unnecessary, "", b.unnecessary, true)}
      ${tile("Abnormalities found", m.found, " of " + m.abn, b.found, false)}${tile("Visual management", m.visual, "%", b.visual, false)}${tile("5S audit score", m.audit, "%", b.audit, false)}${tile("Open actions", m.open, "", null, true)}</div>
      <p class="fs-dnote">Audit score here is the reference score the model calculates from the workplace's actual state. Your own audit comes in Stage 5.</p>`;
  };

  /* ---------- task panel ---------- */
  U.renderTask = function () {
    const st = U.st; const S = FS.STAGES[st.stage - 1]; const el = $("#fs-task");
    const req = U.requirements(); const hl = E.hintsLeft(st);
    const next = ["Select an unsettled item, inspect its details and make a decision.", "Select an item that needs a home, then choose a storage location.", "Choose a cleaning tool and select a dirty spot. Respond to each hazard.", "Open the next unfinished standard task and submit it.", "Handle the next operating period, then verify and audit."][st.stage - 1];
    let html = `<div class="fs-stageh"><p class="fs-kick">Stage ${S.n} of 5</p><h2>${S.name.toUpperCase()} <i>${S.jp}</i></h2><p class="fs-obj">${S.obj}</p></div>
      <p class="fs-quick"><b>Next:</b> ${E.stageReady(st, st.stage) ? "Finish this stage to review your improvement." : next}</p><ul class="fs-req">${req.map((r) => `<li class="${r.done ? "ok" : ""}"><i>${r.done ? "\u2713" : ""}</i>${r.t}</li>`).join("")}</ul>`;
    if (st.stage <= 2 && !E.stageReady(st, st.stage)) html += '<button type="button" class="fs-btn gold" id="fs-next-item">Select next unfinished item</button>';
    if (hl !== 0 && st.status === "play") html += `<button type="button" class="fs-btn small" id="fs-hint">Hint ${hl === Infinity ? "" : "(" + hl + " left)"}</button>`;
    html += `<div id="fs-body">${[U.bodyS1, U.bodyS2, U.bodyS3, U.bodyS4, U.bodyS5][st.stage - 1]()}</div>`;
    html += `<div class="fs-finish"><button type="button" class="fs-btn gold" id="fs-finish" ${E.stageReady(st, st.stage) ? "" : "disabled"}>Finish ${S.name}</button>${E.stageReady(st, st.stage) ? "" : `<small>${U.blockers()}</small>`}</div>`;
    const keepScroll = el.scrollTop; el.innerHTML = html; el.scrollTop = keepScroll;
    const ni = $("#fs-next-item"); if (ni) ni.onclick = () => { const id = st.order.find((id) => st.stage === 1 ? !st.items[id].final : ["keep","relocate"].includes(E.def(id).best) && !st.items[id].placed); if (id) U.selectItem(id); };
    const h = $("#fs-hint"); if (h) h.onclick = () => { const t = E.hint(st); U.say(t ? "<b>Hint:</b> " + t : "No hints left at this level.", "info"); U.render(); };
    $("#fs-finish").onclick = U.finishStage; U.bindBody();
  };
  U.requirements = function () {
    const st = U.st, n = st.stage;
    if (n === 1) { const s = E.sortStatus(st); return [{ t: `Settle every item (${s.done} of ${s.total})`, done: s.ready }, { t: `Critical items first (${s.critOpen} still open)`, done: s.critOpen === 0 }]; }
    if (n === 2) { const s = E.placeStatus(st); return [{ t: `Give every necessary item a home (${s.placed} of ${s.total})`, done: s.ready }, { t: "No unsafe placements (they are refused)", done: true }]; }
    if (n === 3) { const c = E.cleanStatus(st); return [{ t: `Clean every soiled area (${c.done} of ${c.spots})`, done: c.done === c.spots }, { t: `Find the abnormalities (${c.found} of ${c.ab})`, done: c.found === c.ab }, { t: `Respond to each (${c.resp} of ${c.ab})`, done: c.resp === c.ab }]; }
    if (n === 4) { const d = st.s4.done; return ["Label locations and outline the shadow board", "Mark the floor to the site standard", "Define cleaning responsibilities", "Set inspection frequencies", "Define the standard condition and take the photograph", "Define abnormality escalation", "Set tool return rules"].map((t, i) => ({ t, done: d[i] })).concat([{ t: "The whole standard is consistent", done: d.every(Boolean) && E.consistency(st).length === 0 }]); }
    const s = st.s5, p = E.planStatus(st);
    return [{ t: `Operating periods handled (${Math.min(s.idx, 8)} of 8)`, done: s.idx >= 8 }, { t: "Demonstrated sustainment (two clean verification periods)", done: s.sustained }, { t: `Follow-up plan: owners and dates (${p.total - p.unassigned} of ${p.total})`, done: p.ready && p.total >= 0 && s.sustained }, { t: "5S audit completed", done: !!s.audit }, { t: "Critical findings resolved", done: !!s.audit && E.criticalOpen(st) === 0 }];
  };
  U.blockers = function () {
    const st = U.st; const n = st.stage;
    if (n === 1) { const s = E.sortStatus(st); return s.critOpen ? s.critOpen + " critical item(s) are unresolved." : (s.total - s.done) + " item(s) still need a decision."; }
    if (n === 2) return (E.placeStatus(st).total - E.placeStatus(st).placed) + " item(s) still need a home.";
    if (n === 3) { const c = E.cleanStatus(st); return "Still to do: " + (c.spots - c.done) + " clean, " + (c.ab - c.found) + " to find, " + (c.ab - c.resp) + " response(s)."; }
    if (n === 4) { const c = E.consistency(st); return st.s4.done.every(Boolean) ? (c[0] || "") : st.s4.done.filter((x) => !x).length + " task(s) left."; }
    return "Complete the periods, the plan and the audit.";
  };
  U.bindBody = function () { };

  /* ---------- stage 1: sort ---------- */
  U.bodyS1 = function () {
    const st = U.st, L = FS.LEVELS[st.level];
    const rows = st.order.map((id) => { const it = st.items[id], d = E.def(id); const state = it.final ? `<em class="ok">${FS.ACTIONS[it.dec].name}</em>` : it.pend ? `<em class="${it.flag === "wrong" ? "bad" : ""}">${FS.ACTIONS[it.pend].name}${it.flag === "wrong" ? " (recheck)" : " (pending)"}</em>` : it.tries ? `<em class="bad">try again</em>` : "";
      return `<li><button type="button" class="fs-row ${U.sel === id ? "sel" : ""} ${it.final ? "done" : ""}" data-item="${id}"><span>${esc(d.name)}</span>${state}</button></li>`; }).join("");
    let insp = `<div class="fs-insp empty"><p>Select an item to inspect it.</p></div>`;
    if (U.sel && st.items[U.sel]) { const it = st.items[U.sel], d = E.def(U.sel);
      insp = `<div class="fs-insp"><h4>${esc(d.name)}</h4><dl><dt>Condition</dt><dd>${esc(d.cond)}</dd><dt>Frequency of use</dt><dd>${{ daily: "Every shift", weekly: "About weekly", monthly: "About monthly", rare: "Rarely", never: "Never" }[d.freq]}</dd><dt>Operational purpose</dt><dd>${esc(d.purpose)}</dd><dt>Storage status</dt><dd>${it.final ? (it.dec === "keep" ? "Kept in the work area, no home yet" : STORE[it.loc]) : STORE[it.loc] || "No designated place"}</dd></dl>
      ${it.final ? `<p class="fs-settled">Settled: ${FS.ACTIONS[it.dec].name}.</p>` : `<div class="fs-acts">${Object.keys(FS.ACTIONS).map((k) => `<button type="button" class="fs-act ${it.pend === k ? "on" : ""}" data-act="${k}" title="${FS.ACTIONS[k].tip}">${FS.ACTIONS[k].name}</button>`).join("")}</div>`}</div>`; }
    const adv = !L.immediate ? `<button type="button" class="fs-btn" id="fs-check">Check my sort (${st.order.filter((i) => st.items[i].pend && !st.items[i].final).length} pending)</button>` : "";
    return `<h4 class="fs-sub">Items in the workshop</h4><ul class="fs-list">${rows}</ul>${insp}${adv}`;
  };
  U.selectItem = function (id, scroll = true) {
    U.sel = id; U.scene.select(id); const it = U.st.items[id]; if (it) U.scene.setView(FS.Scene.VIEWS[VIEWFOR[it.loc] || "all"], true); U.renderTask();
    const target = U.st.stage === 1 ? $(".fs-insp:not(.empty)") : $("[data-loc]");
    if (target && scroll) target.scrollIntoView({block:"nearest",behavior:"auto"});
  };
  U.decide = function (act) {
    const st = U.st, id = U.sel; if (!id) return; const r = E.decide(st, id, act);
    if (r.pending) { U.say("Noted: " + FS.ACTIONS[act].name + ". Nothing moves until you check your sort.", "info"); }
    else if (!r.ok) U.say("<b>Not that one.</b> " + esc(r.msg), "bad");
    else { U.say("<b>" + (r.verdict === "best" ? "Correct. " : "Acceptable. ") + "</b>" + esc(r.msg), r.verdict === "best" ? "good" : "warn"); }
    U.render();
  };
  U.checkSort = function () {
    const r = E.checkSort(U.st);
    U.say(r.wrong.length ? `<b>${r.right} correct and moved. ${r.wrong.length} wrong</b>: they are outlined in amber. Look again at condition, use and ownership.` : `<b>All ${r.right} correct.</b>`, r.wrong.length ? "warn" : "good"); U.render();
  };

  /* ---------- stage 2: set in order ---------- */
  U.bodyS2 = function () {
    const st = U.st, L = FS.LEVELS[st.level];
    const ids = st.order.filter((i) => ["keep", "relocate"].indexOf(E.def(i).best) >= 0 && st.items[i].final);
    const rows = ids.map((id) => { const it = st.items[id], d = E.def(id); const where = it.placed ? FS.LOCS[it.loc].short : "needs a home"; const q = it.placed ? Math.round(it.q * 100) : null;
      return `<li><button type="button" class="fs-row ${U.sel === id ? "sel" : ""} ${it.placed ? "done" : ""}" data-item="${id}"><span>${esc(d.name)}</span><em class="${it.placed ? "ok" : ""}">${where}${q != null && L.reasons ? " \u00B7 " + q + "%" : ""}</em></button></li>`; }).join("");
    const locs = FS.HOMES.map((k) => { const Lc = FS.LOCS[k]; const occ = E.occupancy(st, k); return `<li><button type="button" class="fs-row loc" data-loc="${k}" ${U.sel ? "" : "disabled"}><span>${Lc.name}</span><em>${occ}/${Lc.cap} \u00B7 ${Lc.dist} m</em></button></li>`; }).join("");
    return `<p class="fs-how">Drag an item onto a storage unit in the 3D view, or select an item and then a location below.</p><h4 class="fs-sub">Items that need a home</h4><ul class="fs-list">${rows}</ul><h4 class="fs-sub">Locations</h4><ul class="fs-list">${locs}</ul>
      <p class="fs-dnote">Distance is from the main workstation, an assumption of the model. Unsafe placements are refused with the reason.</p>`;
  };
  U.place = function (id, loc) {
    const st = U.st; const r = E.place(st, id, loc);
    if (!r.ok) { U.say("<b>Not there.</b> " + r.hard.map(esc).join(" "), "bad"); U.render(); return false; }
    const d = E.def(id); const L = FS.LOCS[loc];
    U.say(`<b>${r.q >= 0.9 ? "Good home." : "Placed."}</b> ${esc(d.name)} \u2192 ${esc(L.name)} (${L.dist} m from the bench). ${r.soft.map(esc).join(" ")}`, r.q >= 0.9 ? "good" : "warn"); U.sel = null; U.scene.select(null); U.render(); return true;
  };

  /* ---------- stage 3: shine ---------- */
  U.bodyS3 = function () {
    const st = U.st; const zones = Object.keys(FS.ZONES).map((z) => { const sp = E.spots(st).filter((s) => s.z === z && s.k !== "residue"); const done = sp.filter((s) => st.s3.spots[s.id]).length; const unsafe = E.unsafeZone(st, z);
      return `<li><button type="button" class="fs-row ${U.zone === z ? "sel" : ""} ${done === sp.length ? "done" : ""}" data-zone="${z}"><span>${FS.ZONES[z].name}</span><em class="${unsafe ? "bad" : done === sp.length ? "ok" : ""}">${unsafe ? "needs isolation" : done + "/" + sp.length}</em></button></li>`; }).join("");
    const tools = Object.keys(FS.TOOLS).map((k) => `<label class="fs-tool ${U.tool === k ? "on" : ""}"><input type="radio" name="tool" value="${k}" ${U.tool === k ? "checked" : ""}>${FS.TOOLS[k].name}<small>${FS.TOOLS[k].fits === "dust" ? "dust" : FS.TOOLS[k].fits === "oil" ? "oil" : "debris"}</small></label>`).join("");
    const abs = E.abnList(st).filter((a) => st.s3.found[a]).map((a) => { const r = st.s3.resp[a]; const open = U.openAb === a || (r && !r.ok && U.openAb == null);
      return `<li class="fs-ab ${r && r.ok ? "done" : ""}"><button type="button" class="fs-row ab" data-ab="${a}"><span>${r && r.ok ? "\u2713 " : "\u26A0 "}${esc(FS.ABN[a].name)}</span></button>${open && !(r && r.ok) ? U.abForm(a) : ""}${r && r.ok ? `<p class="fs-why">${esc(FS.ABN[a].why)}</p>` : ""}</li>`; }).join("");
    return `<div class="fs-safety"><b>Safety.</b> The machines are stopped but not isolated. You wipe outside surfaces only. You never loosen a guard, tighten a fitting or reach inside. A hazard goes through the authorised isolation procedure.</div>
      <h4 class="fs-sub">Cleaning tool</h4><div class="fs-tools">${tools}</div><h4 class="fs-sub">Areas</h4><ul class="fs-list">${zones}</ul><button type="button" class="fs-btn" id="fs-next-spot">Clean next soiled spot in the selected area</button>
      <h4 class="fs-sub">What cleaning found</h4><ul class="fs-list abs">${abs || '<li class="fs-empty">Nothing yet. Clean, then look at what was under the dirt.</li>'}</ul>`;
  };
  U.abForm = function (a) { return `<form class="fs-resp" data-ab="${a}"><p>How do you respond?</p>${Object.keys(FS.RESP).map((k) => `<label><input type="checkbox" value="${k}">${FS.RESP[k]}</label>`).join("")}<button type="submit" class="fs-btn small gold">Submit response</button></form>`; };
  U.cleanSpot = function (id) {
    const st = U.st; const r = E.clean(st, id, U.tool); const s = FS.SPOTS.find((x) => x.id === id);
    if (r.code === "residue") { U.say("<b>Inspect, don't wipe.</b> " + esc(r.msg), "warn"); U.openAb = r.reveal; }
    else if (r.code === "unsafe") U.say("<b>Stop.</b> " + esc(r.msg), "bad");
    else if (r.code === "tool") U.say("<b>Wrong method.</b> " + esc(r.msg), "warn");
    else if (r.ok) { if (r.reveal) { U.openAb = r.reveal; U.say("<b>Cleaning is inspection.</b> Under the dirt: " + esc(FS.ABN[r.reveal].name) + ". Decide the response in the panel.", "warn"); const A_ = FS.ABN[r.reveal]; U.scene.setView(/^m0/.test(A_.z) ? "machines" : A_.z, true); } else U.say("Clean.", "good"); }
    U.render(); if (r.reveal || r.code === "residue") { const f = $("#fs-body .fs-resp"); if (f) f.scrollIntoView({ block: "nearest" }); }
  };
  U.nextSpot = function () {
    const st = U.st; const z = U.zone; const sp = E.spots(st).filter((s) => (!z || s.z === z) && !st.s3.spots[s.id] && !(s.k === "residue" && st.s3.inspected[s.id]));
    if (!sp.length) { U.say(z ? "That area has nothing left to clean." : "Choose an area first.", "info"); return; }
    U.cleanSpot(sp[0].id);
  };

  /* ---------- bind ---------- */
  U.bindBody = function () {
    const st = U.st; const b = $("#fs-body");
    $$("[data-item]", b).forEach((x) => x.onclick = () => { U.selectItem(x.dataset.item); });
    $$("[data-act]", b).forEach((x) => x.onclick = () => U.decide(x.dataset.act));
    const ck = $("#fs-check"); if (ck) ck.onclick = U.checkSort;
    $$("[data-loc]", b).forEach((x) => x.onclick = () => { if (U.sel) U.place(U.sel, x.dataset.loc); });
    $$("[data-zone]", b).forEach((x) => x.onclick = () => { U.zone = x.dataset.zone; U.scene.setView(/^m0/.test(U.zone) ? "machines" : U.zone, true); U.renderTask(); U.hotMode(); });
    $$("input[name=tool]", b).forEach((x) => x.onchange = () => { U.tool = x.value; U.renderTask(); });
    const ns = $("#fs-next-spot"); if (ns) ns.onclick = U.nextSpot;
    $$("[data-ab].ab", b).forEach((x) => x.onclick = () => { U.openAb = U.openAb === x.dataset.ab ? null : x.dataset.ab; U.renderTask(); });
    $$("form.fs-resp", b).forEach((f) => f.onsubmit = (e) => { e.preventDefault(); const a = f.dataset.ab; const set = $$("input:checked", f).map((i) => i.value); const r = E.respond(st, a, set);
      if (r.ok) { U.say("<b>Right response.</b> " + esc(r.msg), "good"); U.openAb = null; } else U.say("<b>Not yet.</b> " + esc(r.msg || "Choose at least one response."), "bad"); U.render(); });
    if (st.stage === 4 && U.bindS4) U.bindS4(b); if (st.stage === 5 && U.bindS5) U.bindS5(b);
  };

  /* ---------- scene events ---------- */
  U.hotMode = function () {
    const st = U.st, sc = U.scene; if (!sc) return; const opts = {};
    if (st.stage === 2 && U.sel) { const L = FS.LEVELS[st.level]; opts.locs = FS.HOMES.map((k) => { const r = E.checkPlace(st, U.sel, k); return { id: k, ok: L.reasons ? r.ok : null }; }); opts.sel = true; }
    if (st.stage === 3) { opts.clean = true; }
    sc.setHot(opts); sc.canvas.classList.toggle("is-place", st.stage === 2); sc.canvas.classList.toggle("is-clean", st.stage === 3); sc.select(U.sel && st.stage <= 2 ? U.sel : null);
  };
  U.bindScene = function () {
    const sc = U.scene, cv = sc.canvas;
    const camNames = {all:"Whole workshop",bench:"Bench and shadow board",cabinet:"Tool cabinet",shelves:"Shelves and stores",machines:"Machines",tags:"Red-tag area",floor:"Floor"};
    sc.onView = (name) => { $("#fs-camera-view").textContent = "Camera: " + (camNames[name] || "Workshop"); $$("#fs-views button").forEach((x) => x.setAttribute("aria-pressed", String(x.dataset.v === name))); };
    $("#fs-jump").onclick = () => { if ($("#fs-app").classList.contains("fs-nop")) $("#fs-hidep").click(); $("#fs-task").scrollIntoView({block:"start"}); $("#fs-task").setAttribute("tabindex","-1"); $("#fs-task").focus({preventScroll:true}); };
    if (!sc.ok) { $$("[data-camera],#fs-views button").forEach(b=>b.disabled=true); return; }
    $$("[data-camera]").forEach((b) => b.onclick = () => { const a=b.dataset.camera; if (a==="left") sc.orbit(-45,0); else if (a==="right") sc.orbit(45,0); else if (a==="in") sc.zoomBy(.85); else if (a==="out") sc.zoomBy(1.18); else sc.resetCam(); });
     let drag = null, orb = null;
    cv.addEventListener("click", (e) => {
      if (U.suppress) { U.suppress = false; return; }
      const st = U.st; const p = sc.pick(e);
      if (st.stage === 3 && p.ab) { U.openAb = p.ab; U.renderTask(); $("#fs-task").scrollTop = 99999; return; }
      if (st.stage === 3 && p.spot) { U.cleanSpot(p.spot); return; }
      if (st.stage === 2 && p.loc && U.sel) { U.place(U.sel, p.loc); return; }
      if (p.item && st.stage <= 2) { U.selectItem(p.item, st.stage !== 2); if (st.stage === 2) U.hotMode(); }
    });
    cv.addEventListener("pointerdown", (e) => {
      const st = U.st; if (e.button) return; const p = sc.pick(e);
      if (st.stage === 2 && p.item) { const id = p.item; const o = st.items[id]; if (o && o.final && ["keep", "relocate"].indexOf(E.def(id).best) >= 0) { drag = { id, x0: e.clientX, y0: e.clientY, moved: false }; cv.setPointerCapture && cv.setPointerCapture(e.pointerId); return; } }
      if (!p.item && !p.spot && !p.ab && !p.loc && e.pointerType === "mouse") { orb = { x: e.clientX, y: e.clientY, moved: false }; cv.setPointerCapture && cv.setPointerCapture(e.pointerId); cv.classList.add("orbiting"); }
    });
    cv.addEventListener("pointermove", (e) => {
      if (drag) { const dx = e.clientX - drag.x0, dy = e.clientY - drag.y0;
        if (!drag.moved && Math.hypot(dx, dy) > 6) { drag.moved = true; U.selectItem(drag.id, false); U.hotMode(); sc.dragStart(drag.id); cv.classList.add("dragging"); }
        if (drag.moved) { sc.dragMove(e); e.preventDefault(); } return; }
      if (orb) { const dx = e.clientX - orb.x, dy = e.clientY - orb.y; if (Math.abs(dx) + Math.abs(dy) > 3) { orb.moved = true; sc.orbit(dx, dy); orb.x = e.clientX; orb.y = e.clientY; } return; }
      if (e.pointerType === "mouse") sc.hover(e);
    });
    const end = (e) => {
      if (orb) { const m = orb.moved; orb = null; cv.classList.remove("orbiting"); if (m) { U.suppress = true; setTimeout(() => { U.suppress = false; }, 50); } return; }
      if (!drag) return; const d = drag; drag = null; cv.classList.remove("dragging"); if (!d.moved) return;
      U.suppress = true; setTimeout(() => { U.suppress = false; }, 50);
      const r = sc.dragEnd(e); if (r.loc) U.place(d.id, r.loc); else { U.say("Dropped in the open. Drop an item onto a storage location.", "info"); U.render(); }
    };
    cv.addEventListener("pointerup", end);
    cv.addEventListener("pointercancel", () => { if (drag) { drag = null; cv.classList.remove("dragging"); sc.dragCancel(); U.render(); } if (orb) { orb = null; cv.classList.remove("orbiting"); } });
    $$("#fs-views button").forEach((b) => b.addEventListener("click", () => { sc.resetCam(); sc.setView(FS.Scene.VIEWS[b.dataset.v], true); }));
  };

  /* ---------- stage finish, help, reset ---------- */
  U.finishStage = function () {
    const st = U.st, n = st.stage; const r = E.complete(st, n); if (!r.ok) { U.say("Not done yet: " + U.blockers(), "warn"); return; }
    U.save(); U.stageModal(n, r.score);
  };
  U.modal = function (html, cls) {
    let m = $("#fs-modal"); if (!m) { m = document.createElement("div"); m.id = "fs-modal"; document.body.appendChild(m); }
    m.className = "fs-modal " + (cls || ""); m.innerHTML = `<div class="fs-mbox" role="dialog" aria-modal="true" aria-label="Pop-up window" tabindex="-1"><button type="button" class="fs-mx" id="fs-mx" aria-label="Close this window">&times;</button>${html}</div>`; m.hidden = false; document.body.classList.add("fs-lock");
    const box = $(".fs-mbox", m); U.modalFocus = document.activeElement; box.focus(); m.onkeydown = (e) => {
      if (e.key === "Escape") { e.preventDefault(); U.closeModal(); }
      if (e.key === "Tab") {
        const a = $$('button:not(:disabled),a[href],input:not(:disabled),select:not(:disabled),textarea:not(:disabled),[tabindex="0"]', box).filter((x) => x.getClientRects().length);
        if (a.length && (e.shiftKey && (document.activeElement === a[0] || document.activeElement === box) || !e.shiftKey && document.activeElement === a[a.length - 1])) { e.preventDefault(); (e.shiftKey ? a[a.length - 1] : a[0]).focus(); }
      }
    };
    m.onclick = (e) => { if (e.target === m) U.closeModal(); }; $("#fs-mx", m).onclick = () => U.closeModal(); return box;
  };
  U.closeModal = function () { const m = $("#fs-modal"); if (m) { const cmp = $("#fs-mcmp", m); if (cmp && cmp.fsDispose) cmp.fsDispose(); m.hidden = true; m.innerHTML = ""; } document.body.classList.remove("fs-lock"); const after = U.afterModal; U.afterModal = null; if (after) after(); else if (U.modalFocus && U.modalFocus.isConnected) U.modalFocus.focus(); };
  U.help = function () {
    U.modal(`<h2>How this game works</h2><p>The workshop starts in a bad state. You move through five stages in order, and each one changes the same objects in the same 3D workshop.</p><ol class="fs-hl"><li><b>Sort.</b> Decide each item: keep, relocate, red tag, request repair or request disposal. Reasons matter. A duplicate is not always surplus.</li><li><b>Set in Order.</b> Drag each necessary item to a home (or select it and pick a location). Unsafe placements are refused with the reason.</li><li><b>Shine.</b> Choose a tool, clean the soiled spots and look at what was hiding. Respond to each abnormality. Never work around a hazard.</li><li><b>Standardize.</b> Write the standard: labels, floor colours, owners, frequencies, escalation and tool return.</li><li><b>Sustain.</b> Eight operating periods, then verification, a follow-up plan and a 25-question audit.</li></ol><p><b>Going back.</b> Click a finished stage in the bar at the top to review its before and after, or to replay that stage. Press Esc, the X, or click outside any window to close it.</p><p>Pass mark: 80 out of 100 and all five stages complete, with no safety-critical condition left open. Everything you can do with the mouse can be done with the keyboard from the panel.</p><button type="button" class="fs-btn gold" id="fs-mclose">Close</button>`); $("#fs-mclose").onclick = U.closeModal;
  };
  U.confirmReset = function () {
    U.modal(`<h2>Reset the game?</h2><p>This clears your current game and takes you back to the start. Your past attempts stay in the history.</p><div class="fs-mbtn"><button type="button" class="fs-btn gold" id="fs-yes">Reset</button><button type="button" class="fs-btn" id="fs-no">Keep playing</button></div>`);
    $("#fs-no").onclick = U.closeModal; $("#fs-yes").onclick = () => { U.closeModal(); U.store.del(KEY); U.st = null; U.sel = null; U.zone = null; U.openAb = null; U.showStart(); window.scrollTo({ top: $("#fs-app").offsetTop - 70, behavior: "smooth" }); };
  };
  U.KEY = KEY; U.HKEY = HKEY;
})(typeof window !== "undefined" ? window : globalThis);
