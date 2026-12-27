/* SMED changeover game: controls, plan, numbers, timeline and debrief. */
(function () {
  "use strict";
  var SD = window.SD, doc = document;
  function $(id) { return doc.getElementById(id); }
  function el(tag, cls, txt) { var e = doc.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; }
  function mm(s) { if (s == null) return "-"; s = Math.round(s); return Math.floor(s / 60) + ":" + ("0" + (s % 60)).slice(-2); }
  function min1(s) { return (Math.round(s / 6) / 10).toFixed(1) + " min"; }
  function usd(x) { return "$" + Math.round(x).toLocaleString("en-US"); }
  var scenIdx = 0, sel = [], base, B, mode = "base", simT = 0, running = false, started = false, finished = false, speed = 60, view, lastT = 0, lastUi = 0, st, ranPlan = false, step = 1, maxStep = 1, sortAns = {}, sortDone = false;
  var N = SD.ELS.length, renderedBuild = null, activeCamera = "all";

  function scen() { return SD.SCEN[scenIdx]; }
  function rebuild(resetRun) {
    base = SD.build([], scen()); B = SD.build(sel, scen());
    if (resetRun) { ranPlan = false; maxStep = Math.min(maxStep, 4); if ($("sd-pg5")) $("sd-pg5").disabled = true; simT = 0; running = false; started = false; finished = false; $("sd-done").hidden = true; $("sd-done1").hidden = true; }
    cur(); setRunLabels(); refresh(true);
  }
  function cur() { var b = mode === "base" ? base : B; if (view && renderedBuild !== b) { view.build(b); renderedBuild = b; } st = SD.at(b, simT); return b; }

  /* ---------- plan list ---------- */
  var boxes = {};
  function buildPlan() {
    var host = $("sd-plan"); host.innerHTML = "";
    for (var g = 1; g <= 3; g++) {
      host.appendChild(el("h2", "lf-ph", g + ". " + SD.GROUPS[g]));
      SD.INV.filter(function (it) { return it.grp === g; }).forEach(function (it) {
        var row = el("label", "sd-item"); var cb = el("input"); cb.type = "checkbox"; cb.id = "sd-i-" + it.id; boxes[it.id] = cb;
        var tx = el("span", "sd-it"); tx.appendChild(el("b", null, it.name)); var sub = el("span", "sd-sub", it.what); tx.appendChild(sub);
        var eff = el("span", "sd-eff"); tx.appendChild(eff); it._eff = eff;
        var cost = el("span", "sd-cost", it.cost ? usd(it.cost) : "labour only"); row.appendChild(cb); row.appendChild(tx); row.appendChild(cost); host.appendChild(row);
        cb.addEventListener("change", function () { toggle(it.id, cb.checked); });
        row.addEventListener("click", function (ev) { if (cb.disabled && cb.parentNode.title) { ev.preventDefault(); flash(it.name + ": " + cb.parentNode.title); } });
      });
    }
  }
  function toggle(id, on) {
    var next = sel.filter(function (x) { return x !== id; }); if (on) next.push(id);
    if (!on) { var again = true; while (again) { again = false; next = next.filter(function (x) { var it = SD.byId(SD.INV, x); var bad = it.needs && it.needs.some(function (n) { return next.indexOf(n) < 0; }); if (bad) again = true; return !bad; }); } }
    if (on) { var it0 = SD.byId(SD.INV, id); (it0.excl || []).forEach(function (x) { next = next.filter(function (y) { return y !== x; }); }); }
    var why = SD.check(next, scen().budget);
    if (why) { flash(why); syncPlan(); return; }
    sel = next; mode = "plan"; rebuild(true); syncPlan();
  }
  var flashT; function flash(msg) { var f = $("sd-flash"); f.textContent = msg; f.hidden = false; clearTimeout(flashT); flashT = setTimeout(function () { f.hidden = true; }, 5000); $("sd-sr").textContent = msg; }
  function effText(it) {
    var P = [];
    if (it.conv) { var e = SD.ELS[it.conv - 1]; P.push("Step " + e.id + ": " + e.t + " min moves outside the stop"); }
    if (it.set) for (var k in it.set) P.push("Step " + k + ": " + SD.ELS[k - 1].t + " to " + it.set[k] + " min");
    if (it.sw) P.push("Steps 8 to 11 take 60% of the time with two people");
    return P.join(". ") + ".";
  }
  function syncPlan() {
    var spent = SD.costOf(sel), bud = scen().budget;
    SD.INV.forEach(function (it) {
      var cb = boxes[it.id]; cb.checked = sel.indexOf(it.id) >= 0; var dis = "";
      if (!cb.checked) { var replacementCost = SD.costOf(sel.filter(function (id) { return (it.excl || []).indexOf(id) < 0; })) + it.cost; var why = ""; if (it.needs && it.needs.some(function (n) { return sel.indexOf(n) < 0; })) why = "Needs " + SD.byId(SD.INV, it.needs.filter(function (n) { return sel.indexOf(n) < 0; })[0]).name.toLowerCase() + " first."; else if (replacementCost > bud) why = "Over budget."; dis = why; }
      cb.disabled = !!dis && !cb.checked; cb.parentNode.classList.toggle("off", !!dis && !cb.checked); cb.parentNode.title = dis; it._eff.textContent = effText(it);
      var late = B.per && it.conv && B.per[it.conv] && B.per[it.conv].late && cb.checked; if (late) it._eff.textContent += " Did not fit in the " + scen().window + " minute running window, so it stays in the stop.";
    });
    $("sd-spent").textContent = usd(spent) + " of " + usd(bud); $("sd-bar").style.width = Math.min(100, spent / bud * 100) + "%";
    $("sd-stopnow").textContent = min1(B.stopSec) + " stopped (baseline " + min1(base.stopSec) + ")";
  }
  function buildScen() {
    var host = $("sd-scen"); host.innerHTML = "";
    SD.SCEN.forEach(function (sc, i) {
      var b = el("button", "of-scn"); b.type = "button"; b.setAttribute("aria-pressed", i === scenIdx ? "true" : "false"); b.appendChild(el("b", null, sc.name)); b.appendChild(el("span", null, sc.note)); b.appendChild(el("span", "sd-par", usd(sc.budget) + " budget · " + sc.window + " min to prepare · " + (sc.value >= 10 ? usd(sc.value) : "$" + sc.value.toFixed(2)) + " a stopped minute · " + sc.per + " changes a week"));
      b.addEventListener("click", function () { scenIdx = i; sel = []; markScen(); go(3); rebuild(true); syncPlan(); });
      host.appendChild(b);
    });
  }
  function markScen() { Array.prototype.forEach.call($("sd-scen").children, function (b, i) { b.setAttribute("aria-pressed", i === scenIdx ? "true" : "false"); }); }
  

  /* ---------- running ---------- */
  function setRunLabels() {
    var a = $("sd-run-base"), b = $("sd-run-plan");
    a.textContent = running && mode === "base" ? "Pause" : started && mode === "base" && !finished ? "Resume" : "Watch the changeover";
    b.textContent = running && mode === "plan" ? "Pause" : started && mode === "plan" && !finished ? "Resume" : "Run my plan";
  }
  function startMode(m) {
    if (running && mode === m) { running = false; setRunLabels(); return; }
    if (mode !== m || finished) { mode = m; simT = 0; finished = false; started = false; $("sd-done").hidden = true; $("sd-done1").hidden = true; cur(); }
    started = true; running = true; setRunLabels();
  }
  function activeSeg(b) { return st && st.cur[0] || b.segs.find(function (s) { return s.from > simT; }); }
  function chooseCamera(name) { activeCamera = name; if (view) view.goto(name); Array.prototype.forEach.call(doc.querySelectorAll("[data-cam]"), function (b) { b.setAttribute("aria-pressed", String(b.dataset.cam === name)); }); }
  function focusActivity() { var q = activeSeg(mode === "base" ? base : B); chooseCamera(q ? ({press:"press",panel:"panel",qa:"qa",stage:"store",store:"store",kit:"tools",tools:"tools"}[q.loc] || "all") : "all"); }
  function advanceActivity() { var b = cur(); running = false; started = true;
    var points = b.segs.map(function (s) { return s.from; }).concat(b.tEnd).filter(function (x) { return x > simT + .01; });
    simT = points.length ? points[0] : b.tEnd; if (simT >= b.tEnd) { complete(); return; }
    setRunLabels(); refresh(true);
  }
  function updateActivity(b) {
    var q = st && st.cur[0], next = activeSeg(b), pct = q ? Math.max(0, Math.min(100, (simT-q.from)/(q.to-q.from)*100)) : finished ? 100 : 0;
    $("sd-action-name").textContent = finished ? "Changeover complete" : q ? (q.ext ? "EXTERNAL • " : "INTERNAL • ") + q.name : next ? "Up next: " + next.name : "Ready to compare";
    $("sd-action-progress").textContent = q ? mm(Math.max(0,q.to-simT)) + " remaining in this activity" : finished ? "All 16 activities finished" : "Press Play or step through each activity.";
    $("sd-action-fill").style.width = pct + "%";
    $("sd-advance").disabled = step !== 1 && step !== 4 || finished;
    $("sd-focus").disabled = !view;
  }
  function skip() { var b = cur(); simT = b.tEnd; running = false; started = true; complete(); }
  function complete() { finished = true; running = false; setRunLabels(); showDebrief(); refresh(true); if (mode === "plan" && step === 4) go(5); }

  function showDebrief() {
    var d = $(mode === "base" ? "sd-done1" : "sd-done"), out = [], sc = scen();
    if (mode === "base") {
      out.push("The press was stopped for " + min1(base.stopSec) + " for this one die change, and the crew did every step with it stopped. Some of that work did not need the press stopped at all. Which? That is step 2.");
    } else {
      var e = SD.econ(B, base, sc);
      out.push("Your plan: press stopped " + min1(B.stopSec) + " instead of " + min1(base.stopSec) + ", " + Math.round((1 - B.stopSec / base.stopSec) * 100) + "% less. " + min1(B.extSec) + " of work now happens while the press runs. You spent " + usd(B.cost) + " of " + usd(sc.budget) + ".");
      out.push("At " + sc.per + " changeovers a week and " + (sc.value >= 10 ? usd(sc.value) : "$" + sc.value.toFixed(2)) + " a stopped minute, that is " + usd(e.usdWeek) + " a week. " + (e.payback != null ? "Payback in " + (e.payback < 1 ? "under a week" : e.payback.toFixed(1) + " weeks") + ". Over a year, " + (e.year >= 0 ? usd(e.year) + " ahead." : usd(-e.year) + " behind.") : "Nothing saved yet."));
      var bs = SD.best(sc, "stop"), by = SD.best(sc, "year"), ebs = SD.econ(bs.B, base, sc), eby = SD.econ(by.B, base, sc);
      out.push("The model's search of every allowed plan: the shortest stop is " + min1(bs.B.stopSec) + " (" + usd(bs.B.cost) + "). The best first year is " + usd(eby.year) + " with a stop of " + min1(by.B.stopSec) + " (" + usd(by.B.cost) + ").");
      out.push("What the saved minutes buy: with the changeover at " + min1(B.stopSec) + ", a run of about " + e.batchNow.toLocaleString("en-US") + " parts keeps the changeover to 10% of the press time. At the baseline it takes about " + e.batchBase.toLocaleString("en-US") + ".");
      ranPlan = true;
    }
    d.innerHTML = ""; out.forEach(function (t) { d.appendChild(el("p", null, t)); }); d.hidden = false; $("sd-sr").textContent = "Changeover finished. " + out.join(" ");
  }

  /* ---------- numbers, steps, timeline ---------- */
  var ROWS = [
    ["Press stopped", function (b) { return min1(b.stopSec); }, function (b) { return b.stopSec; }],
    ["Work done while it runs", function (b) { return min1(b.extSec); }, function (b) { return -b.extSec; }],
    ["Parts not made in the stop", function (b) { return Math.round(b.stopSec / 60 * SD.RATE).toLocaleString("en-US"); }, function (b) { return b.stopSec; }],
    ["Spent", function (b) { return usd(b.cost); }, null],
    ["Minutes saved a week", function (b, e) { return e ? e.savedWeek.toFixed(0) : "-"; }, null],
    ["Worth a week", function (b, e) { return e ? usd(e.usdWeek) : "-"; }, null],
    ["Payback", function (b, e) { return e && e.payback != null ? (e.payback < 1 ? "under 1 wk" : e.payback.toFixed(1) + " wk") : "-"; }, null],
    ["First year, after cost", function (b, e) { return e ? (e.year < 0 ? "-" : "") + usd(Math.abs(e.year)) : "-"; }, null],
    ["Run that keeps changeover at 10%", function (b, e) { return (SD.econ(b, base, scen())[b === base ? "batchBase" : "batchNow"]).toLocaleString("en-US") + " parts"; }, null]
  ];
  function buildTable() {
    var t = $("sd-table"); t.innerHTML = "";
    var h = el("thead"), r = el("tr"); ["", "Baseline", "My plan"].forEach(function (x) { r.appendChild(el("th", null, x)); }); h.appendChild(r); t.appendChild(h);
    var tb = el("tbody"); ROWS.forEach(function (row, i) { var tr = el("tr"); tr.appendChild(el("th", null, row[0])); var a = el("td"), b = el("td"); a.id = "sd-c" + i + "a"; b.id = "sd-c" + i + "b"; tr.appendChild(a); tr.appendChild(b); tb.appendChild(tr); }); t.appendChild(tb);
  }
  function fillTable() {
    var e = SD.econ(B, base, scen()), eb = SD.econ(base, base, scen());
    ROWS.forEach(function (row, i) { var a = $("sd-c" + i + "a"), b = $("sd-c" + i + "b"); a.textContent = row[1](base, eb); b.textContent = row[1](B, e); b.className = ""; if (row[2] && B.stopSec !== base.stopSec && row[2](B) < row[2](base)) b.className = "lf-better"; });
  }
  function buildSteps() {
    var host = $("sd-steps"); host.innerHTML = ""; var t = el("table", "sd-steptab");
    var h = el("thead"), r = el("tr"); ["Step", "Before", "After"].forEach(function (x) { r.appendChild(el("th", null, x)); }); h.appendChild(r); t.appendChild(h);
    var tb = el("tbody"); SD.ELS.forEach(function (e) { var tr = el("tr"); tr.id = "sd-r" + e.id; var c1 = el("th"); c1.appendChild(el("span", "sd-n", String(e.id))); c1.appendChild(doc.createTextNode(e.name)); if (e.safe) c1.appendChild(el("em", "sd-lock", " Safety step, never shortened")); tr.appendChild(c1); tr.appendChild(el("td", null, String(e.t))); tr.appendChild(el("td", null)); tb.appendChild(tr); }); t.appendChild(tb); host.appendChild(t);
  }
  function badge(td, ext, txt, better) { var key = String(ext)+"|"+txt+"|"+String(better); if (td._badge === key) return; td._badge=key; td.innerHTML = ""; td.appendChild(el("i", ext ? "sd-ext" : "sd-int", ext ? "EXT" : "INT")); td.appendChild(doc.createTextNode(" " + txt)); td.className = "sd-b" + (better ? " lf-better" : ""); }
  function fillSteps() {
    SD.ELS.forEach(function (e) { var p = B.per[e.id], tr = $("sd-r" + e.id);
      badge(tr.children[1], false, String(e.t), false);
      var shorter = p.t < p.t0; badge(tr.children[2], p.ext, String(Math.round(p.t / 6) / 10), p.ext || shorter);
      tr.classList.toggle("now", !!(st && st.cur.some(function (s) { return s.id === e.id; }))); tr.classList.toggle("done", !!(st && st.done[e.id])); });
  }
  function min(s) { return (Math.round(s / 6) / 10).toFixed(1); }
  function fillCompare() {
    var host = $("sd-cmp"); host.innerHTML = "";
    var moved = [], shorter = [], same = [];
    SD.ELS.forEach(function (e) { var p = B.per[e.id]; if (p.ext) moved.push(e); else if (p.t < p.t0) shorter.push(e); else same.push(e); });
    var intB = base.stopSec, extB = 0, intA = B.stopSec, extA = B.extSec;
    var t = el("table", "sd-cmptab"), h = el("thead"), r = el("tr");
    ["Minutes", "Before", "After"].forEach(function (x) { r.appendChild(el("th", null, x)); }); h.appendChild(r); t.appendChild(h);
    var tb = el("tbody");
    [["Internal (press stopped)", min(intB), min(intA), true], ["External (press running)", min(extB), min(extA), false], ["Activity in total", min(intB + extB), min(intA + extA), false], ["Press stopped", min(base.stopSec), min(B.stopSec), true]].forEach(function (x) {
      var tr = el("tr"); tr.appendChild(el("th", null, x[0])); tr.appendChild(el("td", null, x[1])); var td = el("td", null, x[2]); if (x[3] && B.stopSec < base.stopSec) td.className = "lf-better"; tr.appendChild(td); tb.appendChild(tr); });
    t.appendChild(tb); host.appendChild(t);
    var c = el("canvas"); c.id = "sd-cmpchart"; c.width = 600; c.height = 250; c.setAttribute("role", "img"); c.setAttribute("aria-label", "Bars of internal and external minutes before and after SMED: before " + min(intB) + " internal and 0 external, after " + min(intA) + " internal and " + min(extA) + " external."); host.appendChild(c);
    var g = c.getContext("2d"), w = c.width, hh = c.height, mx = Math.max(intB + extB, intA + extA, 1), X = function (v) { return 150 + (w - 170) * v / mx; };
    g.font = "21px 'IBM Plex Sans',Arial,sans-serif"; g.textBaseline = "middle";
    [["Before", intB, extB, 40], ["After", intA, extA, 140]].forEach(function (r) {
      g.fillStyle = "#e8e2d6"; g.textAlign = "right"; g.fillText(r[0], 136, r[3] + 22);
      g.fillStyle = "#c8503f"; g.fillRect(150, r[3], X(r[1]) - 150, 44);
      g.fillStyle = "#3fa76b"; g.fillRect(X(r[1]), r[3], X(r[1] + r[2]) - X(r[1]), 44);
      g.fillStyle = "#fff"; g.textAlign = "left"; g.fillText(min(r[1]) + (r[2] ? " + " + min(r[2]) : ""), Math.min(X(r[1] + r[2]) + 8, w - 140), r[3] + 22);
    });
    g.fillStyle = "#a9a298"; g.textAlign = "left"; g.fillText("minutes", 150, hh - 16);
    host.appendChild(el("p", "sd-key")); host.lastChild.innerHTML = '<i style="background:#c8503f"></i>Internal<i style="background:#3fa76b"></i>External';
    function list(title, arr, fn, none) { host.appendChild(el("h2", "lf-ph", title)); if (!arr.length) { host.appendChild(el("p", "lf-fine", none)); return; } var ul = el("ul", "sd-list"); arr.forEach(function (e) { ul.appendChild(el("li", null, fn(e))); }); host.appendChild(ul); }
    list("Moved from internal to external", moved, function (e) { return e.id + ". " + e.name + " (" + e.t + " min)"; }, "Nothing yet. Pick a step under 1 in the plan.");
    list("Still internal, but shorter", shorter, function (e) { var p = B.per[e.id]; return e.id + ". " + e.name + ": " + e.t + " to " + min(p.t) + " min" + (p.how ? " (" + p.how + ")" : ""); }, "Nothing yet. Pick equipment or standard work under 2 and 3.");
    list("Still internal, unchanged", same, function (e) { return e.id + ". " + e.name + " (" + e.t + " min)" + (SD.ELS[e.id - 1].safe ? ", safety step" : ""); }, "None.");
    var late = SD.ELS.filter(function (e) { return B.per[e.id].late; }); if (late.length) host.appendChild(el("p", "lf-fine", "Did not fit in the running window, so still internal: " + late.map(function (e) { return e.id; }).join(", ") + "."));
  }
  function drawTimeline() {
    var b = mode === "base" ? base : B, c = $("sd-chart"), g = c.getContext("2d"), w = c.width, h = c.height, pad = { l: 118, r: 14, t: 16, b: 34 };
    g.clearRect(0, 0, w, h); var tmax = Math.max(base.tEnd, B.tEnd), X = function (t) { return pad.l + (w - pad.l - pad.r) * t / tmax; };
    var rows = { A: 0, B: 1, P: 2 }, rh = (h - pad.t - pad.b) / 3;
    g.font = "20px 'IBM Plex Sans',Arial,sans-serif"; g.textBaseline = "middle"; g.textAlign = "right"; g.fillStyle = "#a9a298";
    [["Operator A", 0], ["Operator B", 1], ["Press", 2]].forEach(function (r) { g.fillText(r[0], pad.l - 10, pad.t + rh * (r[1] + 0.5)); g.strokeStyle = "rgba(255,255,255,.1)"; g.beginPath(); g.moveTo(pad.l, pad.t + rh * (r[1] + 1)); g.lineTo(w - pad.r, pad.t + rh * (r[1] + 1)); g.stroke(); });
    function bar(row, f, t, col) { g.fillStyle = col; g.fillRect(X(f), pad.t + rh * row + 7, Math.max(1.5, X(t) - X(f)), rh - 14); }
    b.segs.forEach(function (s) { var col = s.ext ? "#3fa76b" : "#c8503f"; if (s.both) { bar(0, s.from, s.to, col); bar(1, s.from, s.to, col); } else bar(rows[s.op], s.from, s.to, col); });
    bar(2, 0, b.tStop, "#3fa76b"); bar(2, b.tStop, b.tStop + b.stopSec, "#c8503f"); bar(2, b.tStop + b.stopSec, b.tEnd, "#3fa76b");
    g.fillStyle = "#a9a298"; g.textAlign = "center"; g.textBaseline = "alphabetic"; var step = tmax > 5400 ? 1800 : 900; for (var t = 0; t <= tmax; t += step) g.fillText(Math.round(t / 60) + "", X(t), h - 12); 
    var x = X(Math.min(simT, tmax)); g.strokeStyle = "#f2eee6"; g.lineWidth = 2.5; g.beginPath(); g.moveTo(x, pad.t); g.lineTo(x, h - pad.b); g.stroke(); g.lineWidth = 1;
  }
  function boardInfo(b) {
    var s = st, done = 0; for (var k in s.done) done++; var acc = { i: 0, e: 0 }; b.segs.forEach(function (q) { var d = Math.max(0, Math.min(simT, q.to) - q.from); if (q.stopped) acc.i += d; else acc.e += d; });
    var state = s.cur.some(function (q) { return q.id === 15; }) ? "TRIAL PARTS" : s.phase === "stop" ? "PRESS STOPPED" : s.phase === "after" ? "RUNNING, NEW DIE" : (b.prepSec > 0 && simT > 0 ? "RUNNING, CREW PREPARING" : "RUNNING");
    var col = state === "PRESS STOPPED" ? "#e0412f" : state === "TRIAL PARTS" ? "#f0b429" : "#35d07a";
    return { col: col, state: state, clock: mm(s.stoppedFor), l1: "Step " + Math.min(N, done + (s.cur.length ? 1 : 0)) + " of " + N + ", plan: " + (mode === "base" ? "baseline" : "mine"), l2: "Internal " + mm(acc.i) + " · External " + mm(acc.e) };
  }
  function refresh(force) {
    var b = cur(); $("sd-clock").textContent = mm(Math.min(simT, b.tEnd));
    $("sd-stopped").textContent = mm(st.stoppedFor) + " of " + mm(b.stopSec);
    fillTable(); fillSteps(); fillCompare(); drawTimeline(); syncPlan(); updateActivity(b);
  }

  /* ---------- the guided path ---------- */
  var STEPN = ["Watch", "Sort", "Improve", "Run", "Compare"];
  function buildProg() {
    var ol = $("sd-prog"); ol.innerHTML = "";
    STEPN.forEach(function (n, i) { var li = el("li"), b = el("button", null, (i + 1) + " " + n); b.type = "button"; b.id = "sd-pg" + (i + 1); b.addEventListener("click", function () { if (i + 1 <= maxStep) go(i + 1); }); li.appendChild(b); ol.appendChild(li); });
  }
  function tabTo(id) { var b = $(id); if (b && !b.classList.contains("on")) b.click(); }
  function go(n) {
    step = n; $("sd-action").hidden = n !== 1 && n !== 4; maxStep = Math.max(maxStep, n);
    for (var i = 1; i <= 5; i++) { $("sd-s" + i).hidden = i !== n; var pb = $("sd-pg" + i); if (pb) { pb.disabled = i > maxStep; pb.className = i === n ? "on" : i < n ? "past" : ""; if (i === n) pb.setAttribute("aria-current", "step"); else pb.removeAttribute("aria-current"); } }
    var want = n <= 2 ? "base" : "plan";
    if (mode !== want && !(n === 5)) { mode = want; simT = 0; running = false; finished = false; started = false; $("sd-done").hidden = true; }
    if (n !== 1 && n !== 4) running = false;
    if (n === 2) buildSort();
    cur(); setRunLabels(); refresh(true);
    tabTo(n === 5 ? "sd-tab-m" : n === 4 ? "sd-tab-c" : "sd-tab-s");
    $("sd-left").scrollTop = 0; $("sd-sr").textContent = "Step " + n + " of 5: " + STEPN[n - 1];
  }
  function truth(e) { return e.conv ? "ext" : "int"; }
  function buildSort() {
    var host = $("sd-sort"); host.innerHTML = "";
    SD.ELS.forEach(function (e) {
      var row = el("div", "sd-srow"); row.id = "sd-sr" + e.id;
      var nm = el("span", "sd-sname"); nm.appendChild(el("b", null, e.id + ". ")); nm.appendChild(doc.createTextNode(e.name + " ")); nm.appendChild(el("em", null, e.t + " min" + (e.safe ? ", safety step" : ""))); row.appendChild(nm);
      var g = el("span", "sd-sbtn"); ["int", "ext"].forEach(function (k) { var b = el("button", k === "int" ? "sd-int-b" : "sd-ext-b", k === "int" ? "Internal" : "External"); b.type = "button"; b.dataset.k = k; b.setAttribute("aria-pressed", sortAns[e.id] === k ? "true" : "false"); b.addEventListener("click", function () { if (sortDone) return; sortAns[e.id] = k; $("sd-sortmsg").textContent = ""; Array.prototype.forEach.call(g.children, function (x) { x.setAttribute("aria-pressed", x === b ? "true" : "false"); }); }); g.appendChild(b); }); row.appendChild(g);
      var mk = el("span", "sd-mark"); mk.id = "sd-mk" + e.id; row.appendChild(mk); host.appendChild(row);
    });
    $("sd-next2").disabled = !sortDone; $("sd-check").hidden = sortDone;
    if (sortDone) showSortResult(true);
  }
  function showSortResult(quiet) {
    var ok = 0, extMin = 0, intMin = 0;
    SD.ELS.forEach(function (e) { var t = truth(e), mk = $("sd-mk" + e.id), row = $("sd-sr" + e.id); var good = sortAns[e.id] === t; if (good) ok++; if (e.conv) extMin += e.t; else intMin += e.t; mk.textContent = good ? "Right" : "Should be " + (t === "ext" ? "external" : "internal"); mk.className = "sd-mark " + (good ? "good" : "bad"); Array.prototype.forEach.call(row.querySelectorAll("button"), function (b) { b.disabled = true; b.setAttribute("aria-pressed", b.dataset.k === t ? "true" : "false"); }); });
    $("sd-sortmsg").textContent = "You got " + ok + " of " + SD.ELS.length + " right. " + SD.ELS.filter(function (e) { return e.conv; }).length + " activities, " + extMin + " minutes, never needed the press stopped. The other " + intMin + " minutes do. The crew did all of it with the press stopped.";
  }
  function checkSort() {
    var left = SD.ELS.filter(function (e) { return !sortAns[e.id]; }).length;
    if (left) { $("sd-sortmsg").textContent = "Choose internal or external for every activity first. " + left + " left."; return; }
    sortDone = true; $("sd-check").hidden = true; $("sd-next2").disabled = false; showSortResult(); $("sd-sr").textContent = $("sd-sortmsg").textContent;
  }
  function loop(now) {
    var dt = Math.min(0.1, (now - lastT) / 1000); lastT = now;
    if (running) { var b = cur(); simT += dt * speed; if (simT >= b.tEnd) { simT = b.tEnd; complete(); } }
    var b2 = mode === "base" ? base : B; st = SD.at(b2, simT); st.t = simT;
    if (view && !doc.hidden) view.frame(b2, simT, st, { board: boardInfo(b2), speed: speed, playing: running });
    if (now - lastUi > 200) { lastUi = now; $("sd-clock").textContent = mm(Math.min(simT, b2.tEnd)); $("sd-stopped").textContent = mm(st.stoppedFor) + " of " + mm(b2.stopSec); updateActivity(b2); if (running || finished) { fillSteps(); drawTimeline(); } }
    requestAnimationFrame(loop);
  }
  function loadBest(goal) { var r = SD.best(scen(), goal); sel = r.sel; go(3); mode = "plan"; rebuild(true); syncPlan(); flash("Loaded the plan the model found. Go to the next step to run it."); }

  function init() {
    sel = []; buildScen(); buildPlan(); buildTable(); buildSteps();
    var canvas = $("sd-canvas"), stage = $("sd-stage"), lbls = $("sd-lbls");
    var mod = window.SDV && window.SDV.create(canvas, stage, lbls); view = mod || null;
    if (!view) { $("sd-nogl").hidden = false; canvas.hidden = true; }
    base = SD.build([], scen()); B = SD.build(sel, scen()); cur(); syncPlan(); refresh(true); setRunLabels();
    $("sd-run-base").addEventListener("click", function () { startMode("base"); });
    $("sd-run-plan").addEventListener("click", function () { startMode("plan"); });
    $("sd-focus").addEventListener("click", focusActivity); $("sd-advance").addEventListener("click", advanceActivity);
    $("sd-skip").addEventListener("click", skip); $("sd-skip4").addEventListener("click", skip);
    $("sd-next1").addEventListener("click", function () { go(2); }); $("sd-back2").addEventListener("click", function () { go(1); }); $("sd-next2").addEventListener("click", function () { go(3); }); $("sd-back3").addEventListener("click", function () { go(2); });
    $("sd-next3").addEventListener("click", function () { go(4); }); $("sd-back4").addEventListener("click", function () { go(3); }); $("sd-back5").addEventListener("click", function () { go(3); }); $("sd-check").addEventListener("click", checkSort);
    buildProg();
    $("sd-reset").addEventListener("click", function () { sel = []; scenIdx = 0; markScen(); sortAns = {}; sortDone = false; chooseCamera("all"); $("sd-sortmsg").textContent = ""; maxStep = 1; mode = "plan"; go(1); rebuild(true); syncPlan(); });
    $("sd-best-stop").addEventListener("click", function () { loadBest("stop"); }); $("sd-best-year").addEventListener("click", function () { loadBest("year"); });
    Array.prototype.forEach.call(doc.querySelectorAll("[data-speed]"), function (b) { b.addEventListener("click", function () { speed = +b.dataset.speed; Array.prototype.forEach.call(doc.querySelectorAll("[data-speed]"), function (x) { x.setAttribute("aria-pressed", x === b ? "true" : "false"); }); }); });
    Array.prototype.forEach.call(doc.querySelectorAll("[data-cam]"), function (b) { b.addEventListener("click", function () { chooseCamera(b.dataset.cam); }); });
    var app = $("sd-app");
    doc.addEventListener("keydown", function (e) { var tg = e.target && e.target.tagName; if (tg === "INPUT" || tg === "SELECT" || tg === "TEXTAREA") return; if (e.key === "h" || e.key === "H") app.classList.toggle("nopanels"); });
    [["sd-open-left", "sd-left", "sd-open-right", "sd-right"], ["sd-open-right", "sd-right", "sd-open-left", "sd-left"]].forEach(function (a) { $(a[0]).addEventListener("click", function () { var p = $(a[1]), o = $(a[3]); var open = !p.classList.contains("open"); p.classList.toggle("open", open); o.classList.remove("open"); $(a[0]).setAttribute("aria-expanded", open ? "true" : "false"); $(a[2]).setAttribute("aria-expanded", "false"); }); });
    Array.prototype.forEach.call(doc.querySelectorAll("[data-tab]"), function (b) { b.addEventListener("click", function () { Array.prototype.forEach.call(doc.querySelectorAll("[data-tab]"), function (x) { var on = x === b; x.classList.toggle("on", on); x.setAttribute("aria-selected", on ? "true" : "false"); $(x.getAttribute("aria-controls")).hidden = !on; }); drawTimeline(); }); });
    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) $("sd-motion").hidden = false;
    window.SDTEST = { go: function (n) { maxStep = 5; go(n); },  cam: function (n) { if (view) view.goto(n); }, set: function (s, m) { sel = s || []; mode = m || "plan"; rebuild(true); syncPlan(); }, at: function (t) { simT = t; cur(); st = SD.at(mode === "base" ? base : B, simT); }, skip: skip, scen: function (i) { scenIdx = i; sel = []; markScen(); mode = "base"; rebuild(true); syncPlan(); }, mode: function (m) { mode = m; cur(); }, view: function () { return view; }, run: function () { return { B: B, base: base, simT: simT, mode: mode }; } };
    if (window.innerWidth <= 900) { $("sd-left").classList.add("open"); $("sd-open-left").setAttribute("aria-expanded", "true"); }
    chooseCamera("all"); go(1); lastT = performance.now(); requestAnimationFrame(loop);
  }
  if (doc.readyState === "loading") doc.addEventListener("DOMContentLoaded", function () { setTimeout(init, 0); }); else setTimeout(init, 0);
})();
