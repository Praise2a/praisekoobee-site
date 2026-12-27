/* 5S Workplace Transformation: interface, part 2 (stages 4 and 5, comparison, final screen). */
(function (root) {
  "use strict";
  const FS = root.FS, E = FS.Engine, U = FS.UI; const $ = U.$, $$ = U.$$, esc = U.esc, fmtT = U.fmtT;
  const OWN = ["Operator", "Maintenance technician", "Area supervisor", "Safety team", "Team leader"], DUE = ["24 hours", "1 week", "1 month"];
  const sel = (name, opts, val, ph) => `<select name="${name}" aria-label="${esc(name)}"><option value="">${ph || "Choose"}</option>${opts.map((o) => `<option ${o === val ? "selected" : ""}>${esc(o)}</option>`).join("")}</select>`;

  /* ---------- stage 4 ---------- */
  U.bodyS4 = function () {
    const st = U.st, s4 = st.s4; const D = s4.draft = s4.draft || { labels: {}, outlines: false, floor: {}, r3: {}, r4: {}, cond: [], photo: false, esc: {}, ret: [] };
    const open = U.openTask != null ? U.openTask : Math.max(0, s4.done.findIndex((d) => !d));
    const T = (i, title, body) => `<details class="fs-tk ${s4.done[i] ? "done" : ""}" data-t="${i + 1}" ${open === i ? "open" : ""}><summary><span>${i + 1}. ${title}</span><em>${s4.done[i] ? "Applied \u2713" : "To do"}</em></summary><div class="fs-tkb">${s4.done[i] ? '<p class="fs-settled">Applied to the workshop.</p>' : body}<div class="fs-errs" id="fs-err${i + 1}"></div>${s4.done[i] ? "" : `<button type="button" class="fs-btn small gold" data-apply="${i + 1}">Apply to the workshop</button>`}</div></details>`;
    const t1 = `<p class="fs-how">Each label must say what is stored there. Codes look like A-01 and cannot repeat.</p><table class="fs-form"><thead><tr><th>Location</th><th>Label text</th><th>Code</th><th>Symbol</th></tr></thead><tbody>${E.labelTargets(st).map((k) => { const v = D.labels[k] || {}; return `<tr data-k="${k}"><td>${FS.LOCS[k].short}</td><td>${sel("text", FS.LABELS[k].opts, v.text)}</td><td><input name="code" maxlength="5" value="${esc(v.code || "")}" placeholder="A-01" aria-label="Code for ${FS.LOCS[k].short}"></td><td>${sel("sym", Object.keys(FS.SYMBOLS), v.sym).replace(/<option>(\w+)<\/option>/g, (m, k2) => `<option value="${k2}" ${k2 === v.sym ? "selected" : ""}>${FS.SYMBOLS[k2]}</option>`)}</td></tr>`; }).join("")}</tbody></table><label class="fs-ck"><input type="checkbox" name="outlines" ${D.outlines ? "checked" : ""}> Paint outlines on the shadow board so a missing tool shows at a glance</label>`;
    const t2 = `<div class="fs-legend"><b>Site floor-marking standard</b> (an illustrative example, not a real site's rules. Your own site standard governs.)${FS.STD_LEGEND.map((l) => `<span><i style="background:${l[0] === "hazard" ? "repeating-linear-gradient(45deg,#e8b923 0 5px,#1a1a1a 5px 10px)" : FS.COLORS[l[0]]}"></i>${l[1]}</span>`).join("")}</div><table class="fs-form"><tbody>${Object.keys(FS.FLOORZ).map((k) => `<tr data-k="${k}"><td>${FS.FLOORZ[k].name}</td><td>${sel("fl", Object.keys(FS.COLORS).filter((c) => c !== "none").map((c) => c), D.floor[k], "Colour").replace(/<option>(\w+)<\/option>/g, (m, c) => `<option value="${c}" ${c === D.floor[k] ? "selected" : ""}>${c === "hazard" ? "yellow and black stripes" : c}</option>`)}</td></tr>`).join("")}</tbody></table>`;
    const tbl = (rows, key) => `<table class="fs-form"><thead><tr><th>${key === "r3" ? "Area" : "Inspection point"}</th><th>Who</th><th>How often</th></tr></thead><tbody>${rows.map((r) => { const v = D[key][r.id] || {}; return `<tr data-k="${r.id}"><td>${esc(r.name)}</td><td>${sel("role", FS.ROLES, v.role)}</td><td>${sel("freq", FS.FREQS, v.freq)}</td></tr>`; }).join("")}</tbody></table>`;
    const t5 = `<p class="fs-how">Tick what the standard condition must say. Leave out anything you would not accept on audit.</p>${FS.CONDITION.map((c, i) => `<label class="fs-ck"><input type="checkbox" name="cond" value="${i}" ${D.cond.indexOf(i) >= 0 ? "checked" : ""}> ${esc(c.t)}</label>`).join("")}<button type="button" class="fs-btn small" id="fs-photo-btn">${D.photo ? "Photograph taken \u2713" : "Take the standard photograph"}</button><div id="fs-photo" class="fs-photo" ${D.photo ? "" : "hidden"}></div>`;
    const t6 = `<table class="fs-form"><thead><tr><th>Finding</th><th>Told first</th><th>Response</th></tr></thead><tbody>${FS.ESC.map((r) => { const v = D.esc[r.id] || {}; return `<tr data-k="${r.id}"><td>${esc(r.name)}</td><td>${sel("who", FS.ESC_WHO, v.who)}</td><td>${sel("when", FS.ESC_WHEN, v.when)}</td></tr>`; }).join("")}</tbody></table>`;
    const t7 = `<p class="fs-how">Tick the rules you will enforce.</p>${FS.RETURN.map((c, i) => `<label class="fs-ck"><input type="checkbox" name="ret" value="${i}" ${D.ret.indexOf(i) >= 0 ? "checked" : ""}> ${esc(c.t)}</label>`).join("")}`;
    const cons = s4.done.every(Boolean) ? E.consistency(st) : [];
    return `<div class="fs-tks">${T(0, "Label locations and outline the shadow board", t1)}${T(1, "Mark the floor", t2)}${T(2, "Cleaning responsibilities", tbl(FS.CLEAN, "r3"))}${T(3, "Inspection frequency", tbl(FS.INSPECT, "r4"))}${T(4, "Workplace condition standard", t5)}${T(5, "Abnormality escalation", t6)}${T(6, "Tool return rules", t7)}</div>${cons.length ? `<div class="fs-conflict"><b>The standard contradicts itself:</b><ul>${cons.map((c) => `<li>${esc(c)}</li>`).join("")}</ul><p>Fix the conflicting rows by replaying this stage or reset the game: applied tasks are locked once they pass.</p></div>` : ""}`;
  };
  U.bindS4 = function (b) {
    const st = U.st, D = st.s4.draft;
    $$("details.fs-tk", b).forEach((d) => d.addEventListener("toggle", () => { if (d.open) U.openTask = +d.dataset.t - 1; }));
    const rd = (n) => {
      const root = $(`details[data-t="${n}"]`, b);
      if (n === 1) { E.labelTargets(st).forEach((k) => { const tr = $(`tr[data-k="${k}"]`, root); if (tr) D.labels[k] = { text: $("[name=text]", tr).value, code: $("[name=code]", tr).value.toUpperCase().trim(), sym: $("[name=sym]", tr).value }; }); D.outlines = $("[name=outlines]", root).checked; }
      if (n === 2) $$("tr[data-k]", root).forEach((tr) => { D.floor[tr.dataset.k] = $("[name=fl]", tr).value; });
      if (n === 3 || n === 4) $$("tr[data-k]", root).forEach((tr) => { D[n === 3 ? "r3" : "r4"][tr.dataset.k] = { role: $("[name=role]", tr).value, freq: $("[name=freq]", tr).value }; });
      if (n === 5) D.cond = $$("[name=cond]:checked", root).map((x) => +x.value);
      if (n === 6) $$("tr[data-k]", root).forEach((tr) => { D.esc[tr.dataset.k] = { who: $("[name=who]", tr).value, when: $("[name=when]", tr).value }; });
      if (n === 7) D.ret = $$("[name=ret]:checked", root).map((x) => +x.value);
    };
    $$("details.fs-tk", b).forEach((d) => { d.addEventListener("change", () => { rd(+d.dataset.t); U.save(); }); d.addEventListener("input", () => { rd(+d.dataset.t); }); });
    const pb = $("#fs-photo-btn", b); if (pb) pb.onclick = () => { D.photo = true; pb.textContent = "Photograph taken \u2713"; const ph = $("#fs-photo", b); ph.hidden = false; ph.innerHTML = ""; const sc = new FS.Scene(ph, { animate: false, label: "Standard photograph of the workshop" }); sc.update(st, { hints: false }); U.save(); };
    if (D.photo) { const ph = $("#fs-photo", b); if (ph && !ph.hidden) { const sc = new FS.Scene(ph, { animate: false, label: "Standard photograph" }); sc.update(st, { hints: false }); } }
    $$("[data-apply]", b).forEach((x) => x.onclick = () => {
      const n = +x.dataset.apply; rd(n); const p = { labels: D.labels, outlines: D.outlines, floor: D.floor, rows: n === 3 ? D.r3 : D.r4, cond: D.cond, photo: D.photo, esc: D.esc, ret: D.ret };
      const r = E.submitTask(st, n, p); const box = $("#fs-err" + n);
      if (!r.ok) { box.innerHTML = `<ul>${r.errors.slice(0, 8).map((e) => `<li>${esc(e)}</li>`).join("")}</ul>${r.errors.length > 8 ? "<p>And " + (r.errors.length - 8) + " more.</p>" : ""}`; U.say("<b>Not consistent with the standard yet.</b> " + r.errors.length + " problem(s) in task " + n + ".", "bad"); U.save(); return; }
      U.openTask = Math.min(6, n); U.say("<b>Applied.</b> The workshop now shows it.", "good"); U.scene.setView(FS.Scene.VIEWS.all, true); U.render();
    });
  };

  /* ---------- stage 5 ---------- */
  const evOf = (k) => FS.EVENTS.find((e) => e.k === k);
  U.optBtns = function (ev, cls, data) { return `<div class="fs-opts">${ev.list.map((o) => `<button type="button" class="fs-opt ${cls}" ${data} data-opt="${o}">${FS.OPT[o]}</button>`).join("")}</div>`; };
  U.bodyS5 = function () {
    const st = U.st, s = st.s5; let h = "";
    const chips = FS.EVENTS.map((e, i) => { const r = s.ev[i]; return `<li class="${r ? r.q : ""} ${i === s.idx ? "now" : ""}" title="${esc(e.title)}"><b>${i + 1}</b></li>`; }).join("");
    h += `<h4 class="fs-sub">Operating periods</h4><ol class="fs-periods">${chips}</ol>`;
    const cur = s.cur && !s.cur.answered ? s.cur : null;
    if (cur) { const ev = evOf(cur.k); h += `<div class="fs-event"><p class="fs-kick">Period ${cur.n} of 8</p><h4>${esc(ev.title)}</h4><p>${esc(ev.text)}</p>${U.optBtns(ev, "ans", "")}</div>`; }
    else if (U.lastAns) { const r = U.lastAns; h += `<div class="fs-event res ${r.q}"><p class="fs-kick">${r.q === "best" ? "Strong response" : r.q === "ok" ? "Partial response" : "Weak response"}</p><p>${esc(r.why)}</p><p class="fs-dnote">Workplace condition after this period: ${r.cond}%.</p></div>`; }
    if (!cur && s.idx < 8 && !E.openDev(st).length) h += `<button type="button" class="fs-btn gold" id="fs-next-period">Start period ${s.idx + 1} of 8</button>`;
    const od = E.openDev(st).filter((d) => !(cur && d.id === cur.dev));
    if (od.length) h += `<div class="fs-open"><h4>Still open</h4>${od.map((d) => { const ev = evOf(d.k); return `<div class="fs-dev"><p><b>${esc(ev.title)}</b>${d.recur ? " (it came back)" : ""}. The workplace is still out of standard.</p>${U.optBtns(ev, "fixd", `data-dev="${d.id}"`)}</div>`; }).join("")}</div>`;
    if (s.idx >= 8 && !cur && !od.length && !s.sustained) h += `<div class="fs-verify"><p>All eight periods are handled. Does it hold? A verification period shows what comes back when you stop pushing. You need two clean ones in a row.</p><p class="fs-dnote">Clean in a row: ${s.clean} of 2.</p><button type="button" class="fs-btn gold" id="fs-verify">Run a verification period</button></div>`;
    if (s.sustained) h += `<p class="fs-settled">Sustainment demonstrated: two clean verification periods. Workplace condition across all periods averages ${Math.round(s.conds.reduce((a, b) => a + b, 0) / s.conds.length)}%.</p>`;
    if (E.simDone(st)) {
      const acts = E.actionList(st).filter((a) => a.id.indexOf("f:") !== 0);
      h += `<h4 class="fs-sub">Follow-up plan</h4><p class="fs-how">Every open request needs an owner and a date. Safety-related ones should not wait a month.</p><table class="fs-form plan"><tbody>${acts.map((a) => `<tr data-k="${esc(a.id)}"><td>${a.crit ? "\u26A0 " : ""}${esc(a.text)}</td><td>${sel("own", OWN, a.owner, "Owner")}</td><td>${sel("due", DUE, a.due, "Due")}</td></tr>`).join("") || '<tr><td>No open requests.</td></tr>'}</tbody></table>`;
      h += U.auditHtml();
    }
    return h;
  };
  U.auditHtml = function () {
    const st = U.st, s = st.s5; const D = s.adraft = s.adraft || {}; const ref = E.refAudit(st); const lv = st.level;
    if (s.audit && !s.audit.pending) {
      const a = s.audit; const rows = a.rows.filter((r) => !r.na && Math.abs(r.score - r.ref) > 1).length;
      let h = `<h4 class="fs-sub">5S audit result</h4><div class="fs-result"><b>${a.pct}%</b><span>${a.sum} of ${a.max} points${a.app < 25 ? " (" + (25 - a.app) + " question(s) not applicable, maximum adjusted from 100)" : ""}. Your scoring matched the model's reference within one point on ${a.rows.length - rows} of ${a.rows.length} questions.</span></div>`;
      if (s.findings.length) h += `<h4 class="fs-sub">Findings</h4><ul class="fs-findings">${s.findings.map((f) => { const act = (s.actions["f:" + f.id] || {}); return `<li class="${f.crit ? "crit" : ""}"><p><b>${f.id}</b> ${f.crit ? "<em>critical</em> " : ""}${esc(f.text)} <small>(you ${f.learner == null ? "N/A" : f.learner}, reference ${f.ref})</small></p><div class="fs-fa" data-f="${f.id}">${sel("fown", OWN, act.owner, "Owner")}${sel("fdue", DUE, act.due, "Due")}</div>${f.crit && !f.resolved ? `<div class="fs-fres" data-f="${f.id}"><p>Close the critical finding:</p>${[["Fix the condition now and verify it", 1], ["Note it for the next audit", 0], ["Move the item out of sight", 0]].map((o) => `<button type="button" class="fs-opt resf" data-f="${f.id}" data-good="${o[1]}">${o[0]}</button>`).join("")}</div>` : f.crit ? '<p class="fs-settled">Resolved.</p>' : ""}</li>`; }).join("")}</ul>`;
      else h += '<p class="fs-settled">No findings: every applicable question is fully in place.</p>';
      return h;
    }
    let h = `<h4 class="fs-sub">5S audit: 25 questions</h4><p class="fs-how">Score each question 0 to 4 from the evidence. Mark Not Applicable only with a reason, and the maximum adjusts. ${lv === 3 ? '<button type="button" class="fs-link" id="fs-evtoggle">' + (U.showEv ? "Hide" : "Show") + " evidence</button>" : ""}</p>`;
    const cats = ["Sort", "Set in Order", "Shine", "Standardize", "Sustain"];
    cats.forEach((c) => { h += `<fieldset class="fs-aud"><legend>${c}</legend>`; FS.AUDIT.forEach((q, i) => { if (q.c !== c) return; const v = D[q.id] || {}; const r = ref[i];
      h += `<div class="fs-q" data-q="${q.id}"><p><b>${q.id}</b> ${esc(q.q)}${q.crit ? " <em>safety</em>" : ""}</p>${lv < 3 || U.showEv ? `<p class="fs-ev">${esc(r.text)}</p>` : ""}<div class="fs-score">${[0, 1, 2, 3, 4].map((n) => `<label title="${FS.RUBRIC[n]}"><input type="radio" name="q-${q.id}" value="${n}" ${v.score === n && !v.na ? "checked" : ""} ${v.na ? "disabled" : ""}>${n}</label>`).join("")}<label class="na"><input type="checkbox" name="na-${q.id}" ${v.na ? "checked" : ""}> N/A</label></div>${v.na ? `<input class="fs-just" name="just-${q.id}" placeholder="Why is this not applicable here?" value="${esc(v.just || "")}">` : ""}</div>`; });
      h += `</fieldset>`; });
    const answered = FS.AUDIT.filter((q) => D[q.id] && (D[q.id].na || D[q.id].score != null)).length; const live = U.liveAudit(D);
    h += `<div class="fs-live">Answered ${answered} of 25. Running score: ${live}</div><button type="button" class="fs-btn gold" id="fs-audit-submit">Submit audit</button><div class="fs-errs" id="fs-aerr"></div>`;
    return h;
  };
  U.liveAudit = function (D) { let sum = 0, app = 0; FS.AUDIT.forEach((q) => { const v = D[q.id]; if (!v) return; if (v.na) return; if (v.score != null) { sum += v.score; app++; } }); return app ? sum + " of " + 4 * app + " (" + (100 * sum / (4 * app)).toFixed(1) + "%)" : "0"; };
  U.bindS5 = function (b) {
    const st = U.st, s = st.s5;
    const np = $("#fs-next-period", b); if (np) np.onclick = () => { U.lastAns = null; const ev = E.nextEvent(st); const ee = evOf(ev.k); U.say("<b>Period " + ev.n + ".</b> " + esc(ee.title), "info"); U.render(); const d = s.dev[s.dev.length - 1]; if (d && d.items && d.items[0]) U.scene.setView(FS.Scene.VIEWS.bench, true); };
    $$(".fs-opt.ans", b).forEach((x) => x.onclick = () => { const r = E.answerEvent(st, x.dataset.opt); U.lastAns = r; U.say(r.q === "poor" ? "<b>That does not fix it.</b>" : "<b>Response recorded.</b>", r.q === "best" ? "good" : r.q === "ok" ? "warn" : "bad"); U.render(); });
    $$(".fs-opt.fixd", b).forEach((x) => x.onclick = () => { const r = E.fixDeviation(st, x.dataset.dev, x.dataset.opt); U.say(r.ok ? "<b>Closed.</b> " + esc(r.why) : "<b>Still open.</b> " + esc(r.why), r.ok ? (r.q === "best" ? "good" : "warn") : "bad"); U.render(); });
    const vf = $("#fs-verify", b); if (vf) vf.onclick = () => { const r = E.verify(st); if (!r.ok) U.say(esc(r.msg), "warn"); else if (r.recurred.length) U.say("<b>It came back.</b> " + r.recurred.length + " problem(s) returned because the cause was not fixed. Close them properly.", "bad"); else U.say("<b>Clean period.</b> Nothing drifted.", "good"); U.render(); };
    $$("table.plan tr[data-k]", b).forEach((tr) => { const f = () => { E.assign(st, tr.dataset.k, $("[name=own]", tr).value || null, $("[name=due]", tr).value || null); U.save(); U.renderDash(); const fb = $("#fs-finish"); if (fb) { const rd = E.stageReady(st, 5); fb.disabled = !rd; } }; tr.addEventListener("change", () => { f(); U.renderTask(); }); });
    $$(".fs-fa", b).forEach((d) => d.addEventListener("change", () => { E.assign(st, "f:" + d.dataset.f, $("[name=fown]", d).value || null, $("[name=fdue]", d).value || null); U.render(); }));
    $$(".fs-opt.resf", b).forEach((x) => x.onclick = () => { if (x.dataset.good === "1") { E.resolveFinding(st, x.dataset.f); U.say("<b>Resolved.</b>", "good"); } else U.say("<b>That does not close a critical finding.</b> Fix the condition and verify it.", "bad"); U.render(); });
    const ev = $("#fs-evtoggle", b); if (ev) ev.onclick = () => { U.showEv = !U.showEv; U.renderTask(); };
    const D = s.adraft = s.adraft || {};
    $$(".fs-q", b).forEach((q) => { const id = q.dataset.q;
      $$("input[type=radio]", q).forEach((r) => r.onchange = () => { D[id] = { score: +r.value }; U.save(); $(".fs-live", b).textContent = "Answered " + FS.AUDIT.filter((x) => D[x.id]).length + " of 25. Running score: " + U.liveAudit(D); });
      const na = $("[name=na-" + id + "]", q); if (na) na.onchange = () => { D[id] = na.checked ? { na: true, just: "" } : {}; if (!na.checked) delete D[id]; U.save(); const sc = b.scrollTop; U.renderTask(); };
      const j = $(".fs-just", q); if (j) j.oninput = () => { D[id] = { na: true, just: j.value }; U.save(); }; });
    const sb = $("#fs-audit-submit", b); if (sb) sb.onclick = () => { const r = E.submitAudit(st, D); const box = $("#fs-aerr", b); if (!r.ok) { box.innerHTML = `<ul>${r.errors.slice(0, 8).map((e) => `<li>${esc(e)}</li>`).join("")}</ul>${r.errors.length > 8 ? "<p>And " + (r.errors.length - 8) + " more.</p>" : ""}`; return; } U.say(`<b>Audit submitted: ${r.pct}%.</b> ${r.findings} finding(s) to follow up.`, r.findings ? "warn" : "good"); U.render(); };
  };

  /* ---------- comparison ---------- */
  const sceneOf = (host, snap, label, view) => { const sc = new FS.Scene(host, { animate: false, label, view, nav: true }); sc.update(snap.state, { hints: false }); return sc; };
  const CAMS = [["all", "Whole bay"], ["bench", "Bench and board"], ["shelves", "Shelves"], ["machines", "Machines"], ["floor", "Floor"], ["tags", "Red-tag area"]];
  U.mountCompare = function (host, snaps, from, to, labels, modes, view) {
    modes = modes || ["side", "slider"]; let cur = view || "all"; let stageSc = null; let scs = []; const navAll = (f) => { const l = scs.length ? scs : stageSc ? [stageSc] : []; if (l[0]) f(l[0]); }; const names = { side: "Side by side", slider: "Slider", stages: "Stage by stage" };
    host.innerHTML = `<div class="fs-tabs" role="tablist" aria-label="Comparison view">${modes.map((m, i) => `<button type="button" role="tab" aria-selected="${i === 0}" data-m="${m}">${names[m]}</button>`).join("")}</div><div class="fs-cmpv" role="group" aria-label="Camera, the same for both views">${CAMS.map((c) => `<button type="button" data-cv="${c[0]}" aria-pressed="${c[0] === cur}">${c[1]}</button>`).join("")}</div><div class="fs-cmpt"><span class="fs-hint">Drag to turn the bay, scroll or pinch to zoom, Shift-drag or right-drag to move. Both sides move together. Double-click resets.</span><span class="fs-tbtn"><button type="button" data-z="in" aria-label="Zoom in">+</button><button type="button" data-z="out" aria-label="Zoom out">&minus;</button><button type="button" data-z="reset">Reset</button><button type="button" data-z="max" aria-pressed="false">Full screen</button></span></div><div class="fs-cmp"></div>`;
    const body = $(".fs-cmp", host); let timer = null;
    const release = () => { clearInterval(timer); scs.forEach((sc) => sc.destroy()); if (stageSc) stageSc.destroy(); scs = []; stageSc = null; };
    host.fsDispose = release;
    const show = (m) => {
      release(); $$("[role=tab]", host).forEach((t) => t.setAttribute("aria-selected", String(t.dataset.m === m)));
      if (m === "side") { body.innerHTML = `<div class="fs-side"><figure><figcaption>${labels[0]}</figcaption><div class="fs-sv" data-i="0"></div></figure><figure><figcaption>${labels[1]}</figcaption><div class="fs-sv" data-i="1"></div></figure></div>`; scs = [sceneOf($(".fs-sv[data-i='0']", body), snaps[from], labels[0], cur), sceneOf($(".fs-sv[data-i='1']", body), snaps[to], labels[1], cur)]; FS.Scene.link(scs); }
      else if (m === "slider") {
        body.innerHTML = `<div class="fs-slider" style="--p:50%"><div class="fs-sl a"></div><div class="fs-sl b"></div><div class="fs-sh" aria-hidden="true"><i></i></div><span class="fs-sb l">${labels[0]}</span><span class="fs-sb r">${labels[1]}</span></div><label class="fs-range">Drag to compare <input type="range" min="0" max="100" value="50" aria-label="Before and after slider"></label>`;
        scs = [sceneOf($(".fs-sl.a", body), snaps[to], labels[1], cur), sceneOf($(".fs-sl.b", body), snaps[from], labels[0], cur)]; FS.Scene.link(scs);
        const sl = $(".fs-slider", body), r = $("input", body); const set = (v) => sl.style.setProperty("--p", v + "%"); r.oninput = () => set(r.value);
        let dr = false; const mv = (e) => { const bb = sl.getBoundingClientRect(); const v = Math.max(0, Math.min(100, (e.clientX - bb.left) / bb.width * 100)); r.value = v; set(v); }; const nearHandle = (e) => { const bb = sl.getBoundingClientRect(); const hx = bb.left + bb.width * (+r.value) / 100; return Math.abs(e.clientX - hx) < 30; };
        sl.onpointerdown = (e) => { if (!nearHandle(e)) return; dr = true; sl.setPointerCapture(e.pointerId); mv(e); e.stopPropagation(); }; sl.onpointermove = (e) => { if (dr) mv(e); }; sl.onpointerup = () => { dr = false; };
      } else {
        const lab = ["Original workplace", "After Sort", "After Set in Order", "After Shine", "After Standardize", "After Sustain"];
        body.innerHTML = `<div class="fs-stbtn" role="group" aria-label="Choose a stage">${snaps.map((s, i) => `<button type="button" data-i="${i}" aria-pressed="${i === 0}">${lab[i]}</button>`).join("")}<button type="button" class="play" id="fs-play">\u25B6 Play</button></div><div class="fs-sv big"></div><div class="fs-mini" aria-live="polite"></div>`;
        const sc = new FS.Scene($(".fs-sv", body), { animate: true, label: "The workshop at the chosen stage", view: cur }); stageSc = sc; const mini = $(".fs-mini", body);
        const go = (i) => { sc.update(snaps[i].state, { hints: false }); $$(".fs-stbtn [data-i]", body).forEach((b) => b.setAttribute("aria-pressed", String(+b.dataset.i === i))); const m = snaps[i].m; mini.innerHTML = `<b>${lab[i]}</b>: unnecessary items ${m.unnecessary}, tool search ${fmtT(m.searchSec)}, walking ${m.walkM} m per shift, organisation ${m.org}%, visual management ${m.visual}%, audit reference ${m.audit}%, abnormalities found ${m.found} of ${m.abn}.`; go.i = i; };
        go(0); $$(".fs-stbtn [data-i]", body).forEach((b) => b.onclick = () => { clearInterval(timer); go(+b.dataset.i); });
        $("#fs-play", body).onclick = () => { clearInterval(timer); let i = 0; go(0); timer = setInterval(() => { i++; if (i >= snaps.length) { clearInterval(timer); return; } go(i); }, 2200); };
      }
    };
    let mode = modes[0]; $$("[role=tab]", host).forEach((t) => t.onclick = () => { mode = t.dataset.m; show(mode); });
    $$(".fs-cmpv [data-cv]", host).forEach((b) => b.onclick = () => { cur = b.dataset.cv; $$(".fs-cmpv [data-cv]", host).forEach((x) => x.setAttribute("aria-pressed", String(x === b))); if (mode === "stages" && stageSc) stageSc.setView(cur, true); else show(mode); });
    $$(".fs-tbtn [data-z]", host).forEach((b) => b.onclick = () => { const z = b.dataset.z; if (z === "max") { const on = host.classList.toggle("fs-max"); b.setAttribute("aria-pressed", String(on)); b.textContent = on ? "Exit full screen" : "Full screen"; window.dispatchEvent(new Event("resize")); return; } navAll((q) => z === "in" ? q.zoomBy(.85) : z === "out" ? q.zoomBy(1.18) : q.resetCam()); });
    host.addEventListener("keydown", (e) => { if (e.key === "Escape" && host.classList.contains("fs-max")) { e.stopPropagation(); $(".fs-tbtn [data-z=max]", host).click(); } });
    show(modes[0]);
  };

  /* ---------- stage modal ---------- */
  const NAMES = { unnecessary: "Unnecessary items in work areas", searchSec: "Tool search time", walkM: "Walking per shift (m)", org: "Workplace organisation (%)", visual: "Visual management (%)", audit: "Audit reference score (%)", found: "Abnormalities found" };
  U.diffBullets = function (a, b) {
    return Object.keys(NAMES).filter((k) => a[k] !== b[k]).map((k) => `<li>${NAMES[k]}: <b>${k === "searchSec" ? fmtT(a[k]) + " \u2192 " + fmtT(b[k]) : a[k] + " \u2192 " + b[k]}</b></li>`).join("");
  };
  const WHY = { 1: "Everything that was not needed is out of the active area, and the bench has room to work. Search time drops because there is less to look through, not because anything is faster.", 2: "Every necessary item now has one home near where it is used, with heavy, precise and flammable items stored the way they should be.", 3: "Cleaning exposed what the dirt was hiding. Hazards are isolated and tagged, and nothing unsafe was touched.", 4: "The improved state is now written down and visible: anyone can see what belongs where and who checks it.", 5: "The area held across eight periods and a verification run. The follow-up plan and audit make the next drift visible." };
  U.stageModal = function (n, score, review) {
    const st = U.st; const a = st.snaps[n - 1], b = st.snaps[n]; const mist = st.log.filter((l) => l.stage === n);
    const box = U.modal(`<p class="fs-kick">${review ? "Review" : "Stage complete"}</p><h2>${FS.STAGES[n - 1].name.toUpperCase()} <i>${FS.STAGES[n - 1].jp}</i> &middot; ${st.scores[n - 1]} / 20</h2><div id="fs-mcmp"></div><p class="fs-why">${WHY[n]}</p><ul class="fs-diff">${U.diffBullets(a.m, b.m)}</ul>${mist.length ? `<details class="fs-mist"><summary>${mist.length} wrong decision(s) in this stage</summary><ul>${mist.slice(0, 12).map((l) => `<li><b>${esc(l.item)}</b>: you chose ${esc(l.chosen)}; better: ${esc(l.correct)}. ${esc(l.why)}</li>`).join("")}</ul></details>` : '<p class="fs-settled">No wrong decisions in this stage.</p>'}<div class="fs-mbtn">${review ? '<button type="button" class="fs-btn" id="fs-replay">Replay this stage</button>' : ""}<button type="button" class="fs-btn gold" id="fs-mcont">${review ? "Close" : n === 5 ? "See the final result" : "Continue to " + FS.STAGES[n].name}</button></div>`, "wide");
    U.mountCompare($("#fs-mcmp", box), st.snaps, n - 1, n, [n === 1 ? "BEFORE SORT" : "BEFORE " + FS.STAGES[n - 1].name.toUpperCase(), "AFTER " + FS.STAGES[n - 1].name.toUpperCase()], ["side", "slider"], { 1: "floor", 2: "all", 3: "machines", 4: "all", 5: "all" }[n]);
    U.afterModal = () => { if (!review) { if (n === 5) U.finishGame(); else { U.sel = null; U.openTask = null; U.lastAns = null; U.scene.setView(FS.Scene.VIEWS.all, true); U.say("Stage " + (n + 1) + ": " + FS.STAGES[n].name + ". " + FS.STAGES[n].obj, "info"); U.render(); $("#fs-head button")?.focus(); } } };
    $("#fs-mcont").onclick = U.closeModal;
    const rp = $("#fs-replay"); if (rp) rp.onclick = () => { U.closeModal(); U.st = E.replay(st, n); U.sel = null; U.openTask = null; U.lastAns = null; U.scene.setView(FS.Scene.VIEWS.all, false); if (U.st.status === "done") U.st.status = "play"; U.enter(); };
  };
  U.reviewStage = function (n) { U.stageModal(n, U.st.scores[n - 1], true); };

  /* ---------- final ---------- */
  U.finishGame = function () {
    const st = U.st; const r = E.result(st);
    if (!st.recorded) { st.recorded = true; const h = U.hist(); h.push({ ts: Date.now(), level: st.level, total: r.total, pass: r.pass, stages: st.scores.slice() }); U.store.set(U.HKEY, h.slice(-20)); U.save(); }
    U.showFinal();
  };
  const ROWS = [["Tool search time (average per search)", "searchSec", fmtT, true], ["Walking distance per shift", "walkM", (v) => v + " m", true], ["Unnecessary items in work areas", "unnecessary", (v) => v, true], ["Tool retrieval time (walk plus search)", "retrieveSec", fmtT, true], ["Workplace organisation score", "org", (v) => v + "%", false], ["Visual management score", "visual", (v) => v + "%", false], ["5S audit score (model reference)", "audit", (v) => v + "%", false], ["Abnormalities identified", "found", (v, m) => v + " of " + m.abn, false], ["Open corrective actions (tracked)", "open", (v, m) => v + (m.assigned ? " (" + m.assigned + " with owner and date)" : ""), null], ["Sustainment performance (condition over periods)", "sustain", (v) => v == null ? "not measured" : v + "%", false]];
  U.showFinal = function () {
    const old = $("#fs-fcmp"); if (old && old.fsDispose) old.fsDispose();
    const st = U.st, r = E.result(st), m0 = st.snaps[0].m, m5 = st.snaps[5].m; const root = $("#fs-final");
    $("#fs-game").hidden = true; $("#fs-start").hidden = true; root.hidden = false;
    const rel = ((m0.searchSec - m5.searchSec) / 60) * m5.searches, relW = ((m0.walkM - m5.walkM) / 1.2) / 60;
    const prev = U.hist().filter((h) => h.level === st.level).slice(-6, -1);
    const bestPrev = prev.length ? Math.max.apply(null, prev.map((h) => h.total)) : null;
    const byStage = st.log.reduce((o, l) => { o[l.stage] = (o[l.stage] || 0) + 1; return o; }, {});
    const names = ["Sort", "Set in Order", "Shine", "Standardize", "Sustain"]; const low = st.scores.map((s, i) => [s, i]).sort((a, b) => a[0] - b[0])[0];
    const recs = [];
    if (low[0] < 18) recs.push(`<b>${names[low[1]]}</b> was your weakest stage (${low[0]} of 20). Replay it and read the reason on each wrong decision.`);
    if (byStage[1]) recs.push("In Sort, " + byStage[1] + " wrong call(s). Decide on condition, frequency of use and ownership together, not on appearance.");
    if (byStage[2]) recs.push("In Set in Order, " + byStage[2] + " placement(s) were refused. Check weight, hazard and distance before dropping an item.");
    if (st.s3.viol) recs.push("You tried to clean near an un-isolated hazard " + st.s3.viol + " time(s). Stop, report, isolate through the authorised procedure, then clean.");
    if (byStage[5]) recs.push("In Sustain, " + byStage[5] + " response(s) treated a symptom. Ask whether the standard, the visual control, the training or the ownership is what failed.");
    if (!recs.length) recs.push("Clean run. Try the next difficulty level, where the same ideas have to hold up against heavy items, uncertain ownership and no hints.");
    root.innerHTML = `<div class="fs-fin"><p class="fs-kick">Lean Sensei &middot; 5S Workplace Transformation</p><h2>5S WORKPLACE TRANSFORMATION ${r.pass ? "COMPLETE" : "FINISHED"}</h2>
      <div class="fs-final-score ${r.pass ? "pass" : "fail"}"><b>${r.total}</b><span>out of 100. ${r.pass ? "Pass: 80 or more, all five stages, nothing safety-critical left open." : r.total >= 80 ? "Not passed: a safety-critical condition was left open." : "Not passed: the pass mark is 80."}</span></div>
      <table class="fs-tbl"><thead><tr>${names.map((n) => `<th>${n}</th>`).join("")}</tr></thead><tbody><tr>${st.scores.map((s) => `<td>${s} / 20</td>`).join("")}</tr></tbody></table>
      ${bestPrev != null ? `<p class="fs-dnote">Your best earlier ${FS.LEVELS[st.level].name.toLowerCase()} score: ${bestPrev}. This run: ${r.total} (${r.total >= bestPrev ? "+" : ""}${Math.round((r.total - bestPrev) * 10) / 10}).</p>` : ""}
      <div class="fs-fbtn"><button type="button" class="fs-btn gold" id="fs-again">Play again</button><button type="button" class="fs-btn" id="fs-review">Review transformation</button><button type="button" class="fs-btn" id="fs-perf">View performance</button><a class="fs-btn" href="/lean-games/">Back to Lean Games</a></div>
      <h3 id="fs-cmp-h">Before and after</h3><div id="fs-fcmp"></div>
      <h3 id="fs-perf-h">Performance comparison</h3><table class="fs-tbl perf"><thead><tr><th>Measure</th><th>Before</th><th>After</th></tr></thead><tbody>${ROWS.map((x) => { const b = m0[x[1]], a = m5[x[1]]; const better = x[3] === null || b == null ? "" : (x[3] ? a < b : a > b) ? "up" : "dn"; return `<tr><td>${x[0]}</td><td>${x[2](b, m0)}</td><td class="${better}">${x[2](a, m5)}</td></tr>`; }).join("")}</tbody></table>
      ${st.s5.audit ? `<p class="fs-dnote">Your own audit scored ${st.s5.audit.pct}% (${st.s5.audit.sum} of ${st.s5.audit.max}). The model's reference score for the finished workplace is ${m5.audit}%.</p>` : ""}
      <div class="fs-time"><b>Time released per shift (illustrative)</b><p>Searching: (${fmtT(m0.searchSec)} \u2212 ${fmtT(m5.searchSec)}) \u00D7 ${m5.searches} searches per shift = <b>${rel.toFixed(1)} minutes</b>. Walking: ${m0.walkM} m down to ${m5.walkM} m at 1.2 m/s = <b>${relW.toFixed(1)} minutes</b>.</p><p>Time released is not money saved. It becomes savings only if the minutes are used for something that earns or avoids cost, such as another repair or fewer overtime hours. Every figure comes from this simulation's own state and the assumptions listed below the game.</p></div>
      <h3>What to take away</h3><ul class="fs-recs">${recs.map((x) => `<li>${x}</li>`).join("")}</ul>
      <h3>Incorrect decisions</h3>${st.log.length ? `<table class="fs-tbl log"><thead><tr><th>Stage</th><th>Item</th><th>You chose</th><th>Better</th><th>Why</th></tr></thead><tbody>${st.log.slice(0, 40).map((l) => `<tr><td>${l.stage}</td><td>${esc(l.item)}</td><td>${esc(l.chosen)}</td><td>${esc(l.correct)}</td><td>${esc(l.why)}</td></tr>`).join("")}</tbody></table>${st.log.length > 40 ? "<p class='fs-dnote'>First 40 shown.</p>" : ""}` : "<p class='fs-settled'>None. Every decision was right the first time.</p>"}
      <h3>Replay a stage</h3><div class="fs-fbtn">${names.map((n, i) => `<button type="button" class="fs-btn small" data-replay="${i + 1}">${n}</button>`).join("")}</div>
      ${U.hist().length > 1 ? `<h3>Your attempts</h3><table class="fs-tbl"><thead><tr><th>Date</th><th>Level</th><th>Score</th><th>Result</th></tr></thead><tbody>${U.hist().slice(-8).reverse().map((h) => `<tr><td>${new Date(h.ts).toLocaleDateString()}</td><td>${FS.LEVELS[h.level].name}</td><td>${h.total}</td><td>${h.pass ? "Pass" : "Not passed"}</td></tr>`).join("")}</tbody></table>` : ""}</div>`;
    U.mountCompare($("#fs-fcmp"), st.snaps, 0, 5, ["BEFORE: original workplace", "AFTER: final workplace"], ["side", "slider", "stages"]);
    $("#fs-again").onclick = () => { $("#fs-fcmp").fsDispose(); U.store.del(U.KEY); U.st = null; U.showStart(); window.scrollTo({ top: $("#fs-app").offsetTop - 70 }); };
    $("#fs-review").onclick = () => $("#fs-cmp-h").scrollIntoView({ behavior: "smooth" }); $("#fs-perf").onclick = () => $("#fs-perf-h").scrollIntoView({ behavior: "smooth" });
    $$("[data-replay]", root).forEach((b) => b.onclick = () => { $("#fs-fcmp").fsDispose(); U.st = E.replay(st, +b.dataset.replay); U.sel = null; U.openTask = null; U.lastAns = null; U.enter(); window.scrollTo({ top: $("#fs-app").offsetTop - 70 }); });
    U.save(); root.scrollIntoView({ block: "start" });
  };

  /* ---------- boot ---------- */
  U.boot = function () { if (!$("#fs-app")) return; U.showStart(); };
  if (typeof document !== "undefined") { if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", U.boot); else U.boot(); }
})(typeof window !== "undefined" ? window : globalThis);
