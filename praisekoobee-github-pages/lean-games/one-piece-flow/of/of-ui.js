/* One-piece flow vs batch: controls, numbers, chart and debrief. */
(function () {
  "use strict";
  var OF = window.OF, doc = document, N = OF.N;
  function $(id) { return doc.getElementById(id); }
  function el(tag, cls, txt) { var e = doc.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; }
  function fmt(s) { if (s == null || s < 0) return "-"; s = Math.round(s); return Math.floor(s / 60) + ":" + ("0" + (s % 60)).slice(-2); }
  function pc(x) { return Math.round(x * 100) + "%"; }
  var COL = ["#c9a961", "#4c93ea"], NAME = ["Line A", "Line B"];

  var P = { A: { batch: 8, lot: 0 }, B: { batch: 1, lot: 0 }, time: 10, slow: false, co: 0, defect: 0 };
  var SCEN = [
    { name: "Batch of 8 against one-piece flow", note: "The usual comparison. No changeover, no defect.", set: { A: { batch: 8, lot: 0 }, B: { batch: 1, lot: 0 }, time: 10, slow: false, co: 0, defect: 0 } },
    { name: "Batch of 24 against one-piece flow", note: "The whole order moves as one lot.", set: { A: { batch: 24, lot: 0 }, B: { batch: 1, lot: 0 }, time: 10, slow: false, co: 0, defect: 0 } },
    { name: "A defect nobody sees until Inspect", note: "The saw starts cutting short from part 8. Only the last station can tell.", set: { A: { batch: 8, lot: 0 }, B: { batch: 1, lot: 0 }, time: 10, slow: false, co: 0, defect: 8 } },
    { name: "Changeover of 60 s: batching earns its place", note: "Each change of variant costs a minute at a station. Predict this one carefully.", set: { A: { batch: 8, lot: 0 }, B: { batch: 1, lot: 0 }, time: 10, slow: false, co: 60, defect: 0 } },
    { name: "Same batch, different move lot", note: "Both lines make batches of 8 with a 60 s changeover. Only the move lot differs.", set: { A: { batch: 8, lot: 8 }, B: { batch: 8, lot: 1 }, time: 10, slow: false, co: 60, defect: 0 } }
  ];
  var gridKey = "", lines, simT = 0, running = false, started = false, finished = false, speed = 16, predicted = null, view, lastT = 0, lastUi = 0, lastSec = -1, chartMode = "out", scenIdx = 0;

  function cfgOf(x) { return { batch: x.batch, lot: x.lot, time: P.time, slow: P.slow, changeover: P.co, defectAt: P.defect }; }
  function desc(x) { var m = x.lot || x.batch; return x.batch === 1 && m === 1 ? "One-piece flow" : "Batch of " + x.batch + ", move " + m; }
  function build() {
    lines = [OF.createLine(cfgOf(P.A)), OF.createLine(cfgOf(P.B))]; simT = 0; running = false; started = false; finished = false; predicted = null;
    if (view) { view.reset(); view.drawBanner(0, "LINE A", desc(P.A)); view.drawBanner(1, "LINE B", desc(P.B)); }
    hidePredict(); $("of-sr").textContent = ""; $("of-done").hidden = true; setRunLabel(); refresh(true);
    var gk = P.time + "|" + P.slow; if (gk !== gridKey && $("of-grid1")) { gridKey = gk; buildGrids(); }
  }

  /* ---------- controls ---------- */
  function sel(id, label, opts, get, set) {
    var w = el("label", "of-row"); w.appendChild(el("span", null, label)); var s = el("select", "of-sel"); s.id = id;
    opts.forEach(function (o) { var op = el("option", null, o[1]); op.value = String(o[0]); s.appendChild(op); });
    s.value = String(get()); s.addEventListener("change", function () { set(+s.value); markCustom(); build(); }); w.appendChild(s); return w;
  }
  var sync = [];
  function buildControls() {
    var host = $("of-controls");
    ["A", "B"].forEach(function (L, i) {
      var box = el("div", "of-box of-l" + i); box.appendChild(el("h2", "lf-ph", NAME[i]));
      box.appendChild(sel("of-b" + L, "Batch size", [[1, "1 (one-piece)"], [2, "2"], [4, "4"], [8, "8"], [24, "24 (the whole order)"]], function () { return P[L].batch; }, function (v) { P[L].batch = v; }));
      box.appendChild(sel("of-m" + L, "Move parts on in lots of", [[0, "The batch size"], [1, "1"], [2, "2"], [4, "4"], [8, "8"]], function () { return P[L].lot; }, function (v) { P[L].lot = v; }));
      host.appendChild(box);
    });
    var sh = el("div", "of-box"); sh.appendChild(el("h2", "lf-ph", "The work, same for both lines"));
    sh.appendChild(sel("of-time", "Time per part at a station", [[6, "6 s"], [10, "10 s"], [15, "15 s"]], function () { return P.time; }, function (v) { P.time = v; }));
    sh.appendChild(sel("of-co", "Changeover between variants", [[0, "None"], [10, "10 s"], [30, "30 s"], [60, "60 s"]], function () { return P.co; }, function (v) { P.co = v; }));
    sh.appendChild(sel("of-def", "Hidden defect starts at", [[0, "No defect"], [4, "Part 4"], [8, "Part 8"], [14, "Part 14"]], function () { return P.defect; }, function (v) { P.defect = v; }));
    var cb = el("label", "of-row of-check"); var ck = el("input"); ck.type = "checkbox"; ck.id = "of-slow"; ck.addEventListener("change", function () { P.slow = ck.checked; markCustom(); build(); });
    cb.appendChild(ck); cb.appendChild(el("span", null, "Weld is the slow station (60% longer)")); sh.appendChild(cb);
    host.appendChild(sh);
  }
  function syncControls() {
    $("of-bA").value = P.A.batch; $("of-mA").value = P.A.lot; $("of-bB").value = P.B.batch; $("of-mB").value = P.B.lot;
    $("of-time").value = P.time; $("of-co").value = P.co; $("of-def").value = P.defect; $("of-slow").checked = P.slow;
  }
  function buildScen() {
    var host = $("of-scen");
    SCEN.forEach(function (sc, i) {
      var b = el("button", "of-scn"); b.type = "button"; b.setAttribute("aria-pressed", i === 0 ? "true" : "false"); b.appendChild(el("b", null, sc.name)); b.appendChild(el("span", null, sc.note));
      b.addEventListener("click", function () { scenIdx = i; P = JSON.parse(JSON.stringify(sc.set)); syncControls(); markScen(); build(); });
      host.appendChild(b);
    });
  }
  function markScen() { Array.prototype.forEach.call($("of-scen").children, function (b, i) { b.setAttribute("aria-pressed", i === scenIdx ? "true" : "false"); }); }
  function markCustom() { scenIdx = -1; markScen(); }

  function setRunLabel() { var b = $("of-run"); b.textContent = finished ? "Run it again" : running ? "Pause" : started ? "Resume" : "Run the race"; $("of-next").textContent = finished ? "Compare the results, then try a different scenario or run again." : running ? "Watch the queues and shipment counts. Pause or skip to see the results." : started ? "Resume the race or skip to the results." : "Start with the current settings. Run the race, predict the winner, then compare shipments."; }
  function startRun() { started = true; running = true; setRunLabel(); }
  function onRun() {
    if (finished) { build(); }
    if (running) { running = false; setRunLabel(); return; }
    if (!started && predicted == null && !$("of-predict").dataset.skip) { openPredict(); return; }
    startRun();
  }
  function hidePredict() { $("of-predict").hidden = true; ["of-left", "of-right"].forEach(function (id) { $(id).inert = false; }); }
  function openPredict() { var m = $("of-predict"); m.hidden = false; ["of-left", "of-right"].forEach(function (id) { $(id).inert = true; }); var f = m.querySelector("button"); if (f) f.focus(); }
  function closePredict(ans) { hidePredict(); if (ans) predicted = ans; startRun(); $("of-run").focus(); }
  function skip() {
    if (finished) return; hidePredict(); started = true; running = false;
    lines.forEach(function (L) { while (!L.done) L.step(); }); simT = Math.max(lines[0].t, lines[1].t); complete();
  }
  function complete() { finished = true; running = false; setRunLabel(); showDebrief(); refresh(true); }

  /* ---------- debrief ---------- */
  function winner(a, b) { return Math.abs(a.end - b.end) / Math.max(a.end, b.end) < 0.05 ? "tie" : (a.end < b.end ? "A" : "B"); }
  function showDebrief() {
    var a = lines[0].stats(), b = lines[1].stats(), w = winner(a, b), out = [];
    var tag = function (x) { return x === "tie" ? "a dead heat (within 5%)" : "Line " + x; };
    if (predicted) out.push(predicted === w ? "You called it: " + tag(w) + "." : "You said " + tag(predicted) + ". It was " + (w === "tie" ? "a dead heat (within 5%)" : "Line " + w + " by a clear margin") + ".");
    if (w === "tie") out.push("All " + N + " were shipped at " + fmt(a.end) + " on Line A and " + fmt(b.end) + " on Line B.");
    else { var win = w === "A" ? a : b, lose = w === "A" ? b : a; out.push("Line " + w + " shipped all " + N + " at " + fmt(win.end) + ", " + fmt(lose.end - win.end) + " ahead of Line " + (w === "A" ? "B" : "A") + " (" + fmt(lose.end) + ")."); }
    out.push("First good part out: A at " + fmt(a.first) + ", B at " + fmt(b.first) + ". Average time from first operation to shipping: A " + fmt(a.lead) + ", B " + fmt(b.lead) + ".");
    out.push("Most parts started and not yet shipped: A " + a.peak + ", B " + b.peak + ". In a stable flow Little’s law relates average work in process to average output rate and average time; these peak counts are not average WIP.");
    if (P.defect) out.push("Defect: Line A found it at " + fmt(a.detected) + " and scrapped " + a.scrap + " parts. Line B found it at " + fmt(b.detected) + " and scrapped " + b.scrap + ". Each saw then stopped for 90 s; downstream good work could continue.");
    if (P.co) out.push("Changeovers took " + pc(a.setup) + " of Line A's station time and " + pc(b.setup) + " of Line B's.");
    var d = $("of-done"); d.innerHTML = ""; out.forEach(function (t) { d.appendChild(el("p", null, t)); }); d.hidden = false;
    $("of-sr").textContent = "Race finished. " + out.join(" ");
  }

  /* ---------- numbers and chart ---------- */
  var ROWS = [
    ["Shipped so far", function (s) { return s.shipped + " of " + N; }, null],
    ["First good part out", function (s) { return fmt(s.first); }, function (s) { return s.first; }],
    ["All " + N + " shipped", function (s) { return fmt(s.end); }, function (s) { return s.end; }],
    ["Parts started, not shipped", function (s) { return s.wip; }, null],
    ["Most at once", function (s) { return s.peak; }, function (s) { return s.peak; }],
    ["Average lead time", function (s) { return fmt(s.lead); }, function (s) { return s.lead; }],
    ["Scrapped", function (s) { return s.scrap; }, null],
    ["Station time working", function (s) { return pc(s.work); }, null],
    ["Station time changing over", function (s) { return pc(s.setup); }, null],
    ["Station time waiting for parts", function (s) { return pc(s.wait); }, null],
    ["Station time stopped for repair", function (s) { return pc(s.stopped); }, null]
  ];
  function buildTable() {
    var t = $("of-table"); t.innerHTML = "";
    var h = el("thead"), r = el("tr"); r.appendChild(el("th", null, "")); r.appendChild(el("th", null, "Line A")); r.appendChild(el("th", null, "Line B")); h.appendChild(r); t.appendChild(h);
    var tb = el("tbody"); ROWS.forEach(function (row, i) { var tr = el("tr"); tr.appendChild(el("th", null, row[0])); var a = el("td"), b = el("td"); a.id = "of-c" + i + "a"; b.id = "of-c" + i + "b"; tr.appendChild(a); tr.appendChild(b); tb.appendChild(tr); }); t.appendChild(tb);
  }
  function fillTable() {
    var s = [lines[0].stats(), lines[1].stats()];
    ROWS.forEach(function (row, i) {
      var a = $("of-c" + i + "a"), b = $("of-c" + i + "b"); a.textContent = row[1](s[0]); b.textContent = row[1](s[1]); a.className = b.className = "";
      if (row[2] && finished) { var va = row[2](s[0]), vb = row[2](s[1]); if (va >= 0 && vb >= 0 && Math.abs(va - vb) > 0.5) { (va < vb ? a : b).className = "lf-better"; } }
    });
  }
  function drawChart() {
    var c = $("of-chart"), g = c.getContext("2d"), w = c.width, h = c.height, pad = { l: 64, r: 18, t: 20, b: 48 };
    g.clearRect(0, 0, w, h);
    var tmax = Math.max(60, lines[0].t, lines[1].t); var ymax = N;
    if (chartMode === "wip") { ymax = Math.max(6, lines[0].peakWip, lines[1].peakWip); }
    var tEnd = lines.every(function (L) { return L.done; }) ? tmax : Math.max(tmax, 120); tmax = Math.max(tEnd, 60);
    var X = function (t) { return pad.l + (w - pad.l - pad.r) * t / tmax; }, Y = function (v) { return h - pad.b - (h - pad.t - pad.b) * v / ymax; };
    g.font = "22px 'IBM Plex Sans',Arial,sans-serif"; g.fillStyle = "#a8bccb"; g.strokeStyle = "rgba(255,255,255,.14)"; g.lineWidth = 1.5;
    var ticks = chartMode === "wip" ? Math.min(ymax, 6) : 4; for (var i = 0; i <= ticks; i++) { var v = Math.round(ymax * i / ticks); g.beginPath(); g.moveTo(pad.l, Y(v)); g.lineTo(w - pad.r, Y(v)); g.stroke(); g.textAlign = "right"; g.fillText(String(v), pad.l - 10, Y(v) + 8); }
    var step = tmax > 600 ? 300 : tmax > 240 ? 120 : 60; g.textAlign = "center"; for (var t = 0; t <= tmax; t += step) g.fillText(fmt(t), X(t), h - 14);
    lines.forEach(function (L, li) {
      var arr = chartMode === "wip" ? L.hist.wip : L.hist.ship; g.strokeStyle = COL[li]; g.lineWidth = 4.5; g.beginPath();
      for (var k = 0; k < arr.length; k++) { var x = X(k), y = Y(arr[k]); if (k === 0) g.moveTo(x, y); else { g.lineTo(x, Y(arr[k - 1])); g.lineTo(x, y); } }
      g.stroke();
    });
  }
  function refresh(force) {
    $("of-clock").textContent = fmt(Math.max(lines[0].t, lines[1].t)) + (finished ? " · finished" : "");
    fillTable(); drawChart();
    var host = $("of-stations"); if (host) {
      var label = {work:"Working",setup:"Changeover",stopped:"Repair",starved:"Waiting",idle:"Ready"};
      host.innerHTML = lines.map(function(L,i){return '<div class="of-status-line"><b>Line '+(i===0?'A':'B')+'</b>'+L.st.map(function(st,k){var mode=L.done?'done':st.status; return '<span class="of-status '+mode+'">'+OF.NAMES[k]+'<small>'+(L.done?'Finished':label[mode]||mode)+'</small></span>';}).join('')+'</div>';}).join('');
    }
    var cs = lines.map(function (L) { var s = L.st[0]; return L.stopUntil >= L.t && L.detectedAt >= 0 ? "STOPPED for the fix" : desc(L === lines[0] ? P.A : P.B); });
    window._ofCounter = cs;
  }

  /* ---------- main loop ---------- */
  function advance() {
    var target = Math.floor(simT);
    lines.forEach(function (L) { var guard = 0; while (!L.done && L.t < target && guard++ < 400) L.step(); });
    if (lines.every(function (L) { return L.done; })) { simT = Math.max(lines[0].t, lines[1].t); complete(); }
  }
  var stageVisible = true;
  function loop(now) {
    var dt = Math.min(0.1, (now - lastT) / 1000); lastT = now;
    if (running) { simT += dt * speed; advance(); }
    if (view && !document.hidden && stageVisible) view.frame(lines, simT, { counterText: window._ofCounter || ["", ""] });
    if (now - lastUi > 200) { lastUi = now; if (running) refresh(); }
    requestAnimationFrame(loop);
  }

  /* ---------- the "when does batching pay" grid, computed from the engine ---------- */
  function runEnd(b, lot, co) { var L = OF.createLine({ batch: b, lot: lot, time: P.time, slow: P.slow, changeover: co, defectAt: 0 }); while (!L.done) L.step(); return L.endT; }
  function buildGrid(id, oneAtATime) {
    var host = $(id); host.innerHTML = ""; var cos = [0, 10, 30, 60], bs = [1, 2, 4, 8, 24];
    var t = el("table", "lf-table"); var h = el("thead"), r = el("tr"); r.appendChild(el("th", null, "Batch size")); cos.forEach(function (c) { r.appendChild(el("th", null, c ? c + " s changeover" : "No changeover")); }); h.appendChild(r); t.appendChild(h);
    var data = bs.map(function (b) { return cos.map(function (c) { return runEnd(b, oneAtATime ? 1 : 0, c); }); });
    var tb = el("tbody"); bs.forEach(function (b, i) { var tr = el("tr"); tr.appendChild(el("th", null, b === 1 ? "1 (one-piece)" : b === 24 ? "24 (the whole order)" : String(b))); cos.forEach(function (c, j) { var td = el("td", null, fmt(data[i][j])); var best = Math.min.apply(null, data.map(function (rw) { return rw[j]; })); if (data[i][j] === best) td.className = "lf-yes"; tr.appendChild(td); }); tb.appendChild(tr); });
    t.appendChild(tb); host.appendChild(t);
  }
  function buildGrids() { buildGrid("of-grid1", false); buildGrid("of-grid2", true); }

  /* ---------- wiring ---------- */
  function init() {
    buildControls(); buildScen(); buildTable();
    var canvas = $("of-canvas"), stage = $("of-stage"), lbls = $("of-lbls");
    var mod = window.OFV && window.OFV.create(canvas, stage, lbls); view = mod || null;
    if (!view) { $("of-nogl").hidden = false; canvas.hidden = true; }
    build(); buildGrids();
    $("of-run").addEventListener("click", onRun); $("of-skip").addEventListener("click", skip); $("of-reset").addEventListener("click", function () { $("of-predict").hidden = true; build(); });
    Array.prototype.forEach.call(doc.querySelectorAll("[data-speed]"), function (b) { b.addEventListener("click", function () { speed = +b.dataset.speed; Array.prototype.forEach.call(doc.querySelectorAll("[data-speed]"), function (x) { x.setAttribute("aria-pressed", x === b ? "true" : "false"); }); }); });
    Array.prototype.forEach.call(doc.querySelectorAll("[data-pick]"), function (b) { b.addEventListener("click", function () { closePredict(b.dataset.pick); }); });
    $("of-nopredict").addEventListener("click", function () { closePredict(null); });
    doc.addEventListener("keydown", function (e) { if ($("of-predict").hidden) return;
      if (e.key === "Escape") { e.preventDefault(); hidePredict(); $("of-run").focus(); }
      if (e.key === "Tab") { var b = $("of-predict").querySelectorAll("button"); if (e.shiftKey && doc.activeElement === b[0]) { e.preventDefault(); b[b.length-1].focus(); } else if (!e.shiftKey && doc.activeElement === b[b.length-1]) { e.preventDefault(); b[0].focus(); } } });
    Array.prototype.forEach.call(doc.querySelectorAll("[data-cam]"), function (b) { b.addEventListener("click", function () { if (view) view.goto(b.dataset.cam); }); });
    var app = $("of-app");
    doc.addEventListener("keydown", function (e) { var tg = e.target && e.target.tagName; if (!$("of-predict").hidden || e.ctrlKey || e.metaKey || e.altKey || tg === "INPUT" || tg === "SELECT" || tg === "TEXTAREA") return; if (e.key === "h" || e.key === "H") app.classList.toggle("nopanels"); });
    [["of-open-left", "of-left", "of-open-right", "of-right"], ["of-open-right", "of-right", "of-open-left", "of-left"]].forEach(function (a) { $(a[0]).addEventListener("click", function () { var p = $(a[1]), o = $(a[3]); var open = !p.classList.contains("open"); p.classList.toggle("open", open); o.classList.remove("open"); $(a[0]).setAttribute("aria-expanded", open ? "true" : "false"); $(a[2]).setAttribute("aria-expanded", "false"); }); });
    Array.prototype.forEach.call(doc.querySelectorAll("[data-chart]"), function (b) { b.addEventListener("click", function () { chartMode = b.dataset.chart; Array.prototype.forEach.call(doc.querySelectorAll("[data-chart]"), function (x) { x.setAttribute("aria-pressed", x === b ? "true" : "false"); }); drawChart(); }); });
    Array.prototype.forEach.call(doc.querySelectorAll("[data-tab]"), function (b) { b.addEventListener("click", function () { Array.prototype.forEach.call(doc.querySelectorAll("[data-tab]"), function (x) { var on = x === b; x.classList.toggle("on", on); x.setAttribute("aria-selected", on ? "true" : "false"); x.tabIndex = on ? 0 : -1; $(x.getAttribute("aria-controls")).hidden = !on; }); }); });
    var tabs = Array.from(doc.querySelectorAll("[data-tab]")); tabs.forEach(function (b,i) { b.tabIndex = i === 0 ? 0 : -1; b.addEventListener("keydown", function (e) {
      var j = e.key === "ArrowRight" ? (i+1)%tabs.length : e.key === "ArrowLeft" ? (i+tabs.length-1)%tabs.length : e.key === "Home" ? 0 : e.key === "End" ? tabs.length-1 : -1;
      if (j >= 0) { e.preventDefault(); tabs[j].click(); tabs[j].focus(); }
    }); });
    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) { $("of-motion").hidden = false; }
    window.OFTEST = { cam: function (n) { if (view) view.goto(n); }, lines: function () { return lines; }, step: function (n) { simT += n; advance(); }, skip: skip, build: build, P: function () { return P; } };
    if (window.IntersectionObserver) new IntersectionObserver(function(entries){ stageVisible=entries[0].isIntersecting; }).observe(stage);
    lastT = performance.now(); requestAnimationFrame(loop);
  }
  if (doc.readyState === "loading") doc.addEventListener("DOMContentLoaded", function () { setTimeout(init, 0); }); else setTimeout(init, 0);
})();
