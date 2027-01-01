/* Lean Factory Floor: page controls, numbers and tables. */
(function (root) {
  "use strict";
  var LF = root.LF, P = LF.params, doc = document;
  var SEEDS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10], LIVE_SEED = 3;
  var cfg = { balance: false, pull: false, pou: false, jidoka: false };
  var sim, view, running = false, speed = 120, lastT = 0, acc = 0, stageVisible = true, lastNumbers = -Infinity, lastRender = -Infinity, baseAvg, curAvg, lastLogLen = 0, lastSummary = 0;

  function $(id) { return doc.getElementById(id); }
  function el(tag, cls, txt) { var e = doc.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; }
  function clock(sec) { var h = Math.floor(sec / 3600), m = Math.floor((sec % 3600) / 60); return h + ":" + (m < 10 ? "0" : "") + m; }
  function pct(x) { return Math.round(x * 100) + "%"; }

  var SW = [
    { key: "balance", name: "Balance the line", what: "Spread the same 240 seconds of work evenly: 48 s at each of the five stations instead of 38, 52, 34, 66 and 50. Nobody works faster. The work moves.", term: "Line balancing" },
    { key: "pull", name: "Pull, with two cards between stations", what: "Stations cannot release a unit into a full buffer. Space between stations drops from " + P.pushCap + " units to " + P.pullCap + ", and the first station starts only when its output buffer has room. Finished-line stock is also card-limited.", term: "Pull and kanban" },
    { key: "pou", name: "Parts at the point of use (5S)", what: "Parts sit at the bench in marked bins. The " + P.walk + " s walk to the parts store each cycle drops to " + P.pouWalk + " s, and a part that is not where it should be goes from " + pct(P.searchProb) + " of cycles to " + pct(P.pouSearchProb) + ".", term: "5S and point of use" },
    { key: "jidoka", name: "Stop and fix at the source (jidoka)", what: "Each station checks its own work (" + P.checkTime + " s a cycle). A defect it catches stops the station for " + P.andonStop + " s to fix, and " + pct(P.detectProb) + " of defects are caught. Without it, a defect travels to the end of the line.", term: "Jidoka and andon" }
  ];
  var ROWS = [
    { k: "onTime", label: "Customer orders filled on time", f: function (v) { return pct(v); }, good: 1 },
    { k: "filled", label: "Orders filled (of " + P.demand + ")", f: function (v) { return Math.round(v); }, good: 1 },
    { k: "wip", label: "Work in process at end of shift, units", f: function (v) { return v.toFixed(1); }, good: -1 },
    { k: "avgLeadTime", label: "Mean lead time through the line, min", f: function (v) { return (v / 60).toFixed(0); }, good: -1 },
    { k: "fpy", label: "First-pass yield", f: function (v) { return (v * 100).toFixed(1) + "%"; }, good: 1 },
    { k: "reworkHours", label: "Rework labour, hours", f: function (v) { return v.toFixed(1); }, good: -1 },
    { k: "walkMin", label: "Fetching and searching for parts, min per shift", f: function (v) { return v.toFixed(0); }, good: -1 },
    { k: "stock", label: "Finished stock at end of shift, units", f: function (v) { return Math.round(v); }, good: 0 }
  ];

  function buildSwitches() {
    var host = $("lf-switches");
    SW.forEach(function (d, n) {
      var card = el("div", "lf-sw"), b = el("button", "lf-swbtn"); b.type = "button"; b.setAttribute("role", "switch"); b.setAttribute("aria-checked", "false"); b.id = "lf-sw-" + d.key; b.setAttribute("aria-describedby", "lf-swd-" + d.key);
      var knob = el("span", "lf-knob"); knob.setAttribute("aria-hidden", "true");
      var top = el("span", "lf-swtop"); top.appendChild(el("span", "lf-swno", String(n + 1))); top.appendChild(el("span", "lf-swname", d.name)); top.appendChild(el("span", "lf-state", "Off")); top.appendChild(knob);
      b.appendChild(top); card.appendChild(b);
      var p = el("p", "lf-swwhat", d.what); p.id = "lf-swd-" + d.key; card.appendChild(p);
      b.addEventListener("click", function () { cfg[d.key] = !cfg[d.key]; b.setAttribute("aria-checked", cfg[d.key] ? "true" : "false"); b.querySelector(".lf-state").textContent = cfg[d.key] ? "On" : "Off"; card.classList.toggle("on", cfg[d.key]); restart(running); });
      host.appendChild(card);
    });
  }
  function buildTiles() {
    var defs = [["orders", "Orders filled on time"], ["shipped", "Good units shipped"], ["wip", "Work in process"], ["lead", "Lead time, last 30 units"], ["fpy", "First-pass yield"], ["stock", "Finished stock"], ["walk", "Fetching and searching for parts"], ["andon", "Stops to fix a defect"]];
    var host = $("lf-tiles");
    defs.forEach(function (d) { var t = el("div", "lf-tile"); var l = el("div", "lf-tl", d[1]); t.appendChild(l); var v = el("div", "lf-tv", "-"); v.id = "lf-t-" + d[0]; t.appendChild(v); var s = el("div", "lf-ts", ""); s.id = "lf-s-" + d[0]; t.appendChild(s); host.appendChild(t); });
    var ub = $("lf-util"), flow = $("lf-flow");
    P.names.forEach(function (n, i) {
      var b = el("button", "", (i+1) + " " + ["Weld","Paint","Motor","Pump","Test"][i]); b.type = "button"; b.id = "lf-flow-" + i; b.addEventListener("click", function(){ selectCamera(["fab","paint","motor","pump","test"][i]); }); flow.appendChild(b);
      var r = el("div", "lf-urow"); r.setAttribute("role","img"); r.appendChild(el("span", "lf-un", (i + 1) + "  " + n));
      var bar = el("span", "lf-ubar"); ["busy", "blocked", "starved"].forEach(function (k) { var s = el("span", "lf-u-" + k); s.id = "lf-u" + i + k; bar.appendChild(s); });
      r.appendChild(bar); var pv = el("span", "lf-up", ""); pv.id = "lf-up" + i; r.appendChild(pv); ub.appendChild(r);
    });
  }
  function setT(id, txt) { var e = $(id); if (e && e.textContent !== txt) e.textContent = txt; }

  function updateNumbers() {
    var m = sim.metrics(), i;
    setT("lf-clock", clock(m.t) + " of " + clock(P.shiftSeconds)); setT("lf-mobile-clock", clock(m.t) + " / " + clock(P.shiftSeconds) + " · " + m.filled + " filled");
    $("lf-prog").style.width = (100 * m.t / P.shiftSeconds) + "%";
    setT("lf-t-orders", m.orders ? pct(m.onTime) : "-"); setT("lf-s-orders", m.filled + " of " + m.orders + " asked for so far");
    setT("lf-t-shipped", String(m.filled)); setT("lf-s-shipped", "Demand for the shift: " + P.demand);
    setT("lf-t-wip", String(m.wip)); setT("lf-s-wip", "units on the line (excludes rework)");
    setT("lf-t-lead", m.leadTime ? (m.leadTime / 60).toFixed(0) + " min" : "-"); setT("lf-s-lead", "work content is 4 min");
    setT("lf-t-fpy", m.produced ? (m.fpy * 100).toFixed(1) + "%" : "-"); setT("lf-s-fpy", m.escaped + " defects reached the end");
    setT("lf-t-stock", String(m.stock)); setT("lf-s-stock", "started the shift at " + P.startFG);
    setT("lf-t-walk", m.walkMin.toFixed(0) + " min"); setT("lf-s-walk", m.searches + " missing-part searches");
    setT("lf-t-andon", String(m.andons)); setT("lf-s-andon", cfg.jidoka ? "caught at the station" : "stop-and-fix is off");
    for (i = 0; i < 5; i++) {
      var stationButton = $("lf-flow-" + i); stationButton.dataset.state = sim.st[i].state; setT(stationButton.id,(i+1)+" "+["Weld","Paint","Motor","Pump","Test"][i]+" · "+({working:"working",starved:"waiting",blocked:"blocked",andon:"fixing"})[sim.st[i].state]); stationButton.setAttribute("aria-label", P.names[i] + " — " + sim.st[i].state + ". View station");
      var S = sim.st[i], T = Math.max(1, m.t), b = S.busy / T, bl = S.blocked / T, sv = S.starved / T;
      $("lf-u" + i + "busy").style.width = (b * 100) + "%"; $("lf-u" + i + "blocked").style.width = (bl * 100) + "%"; $("lf-u" + i + "starved").style.width = (sv * 100) + "%";
      setT("lf-up" + i, Math.round(b * 100) + "% busy");
      $("lf-up" + i).parentElement.setAttribute("aria-label", P.names[i] + ": " + pct(b) + " busy, " + pct(bl) + " blocked, " + pct(sv) + " starved");
    }
    var lg = $("lf-log");
    if (sim.log.length !== lastLogLen || (sim.log.length && lg.firstChild && lg.firstChild.dataset.t !== String(sim.log[sim.log.length - 1].t))) {
      lg.textContent = ""; lastLogLen = sim.log.length;
      if (!sim.log.length) lg.appendChild(el("li", "lf-logempty", "Nothing yet. Events show up here as they happen."));
      for (i = sim.log.length - 1; i >= Math.max(0, sim.log.length - 8); i--) { var li = el("li", "", clock(sim.log[i].t) + "  " + sim.log[i].msg); if (i === sim.log.length - 1) li.dataset.t = sim.log[i].t; lg.appendChild(li); }
    }
    if (m.t - lastSummary > 3600 || m.done) { lastSummary = m.t; setT("lf-sr", "Shift time " + clock(m.t) + ". Orders filled " + m.filled + " of " + m.orders + ". Work in process " + m.wip + " units. Finished stock " + m.stock + "."); }
    $("lf-done").hidden = !m.done;
    if (m.done) { running = false; syncButtons(); setT("lf-quick", "Shift complete. Review the numbers, then turn on another improvement and Run again."); setT("lf-donetxt", "Shift over: " + m.filled + " of " + P.demand + " orders filled, " + m.wip + " units still on the floor, " + m.stock + " finished units left in stock. The table below averages ten shifts, so it will not match this one exactly."); }
  }

  function renderTable(host, a, b, aHead, bHead) {
    host.textContent = "";
    var tb = el("table", "lf-table"), cap = el("caption", "sr-only", "Average of ten simulated shifts"); tb.appendChild(cap);
    var th = el("thead"), tr = el("tr"); ["Measure", aHead, bHead, "Change"].forEach(function (h) { var c = el("th", "", h); c.scope = "col"; tr.appendChild(c); }); th.appendChild(tr); tb.appendChild(th);
    var body = el("tbody");
    ROWS.forEach(function (r) {
      var row = el("tr"), n = el("th", "", r.label); n.scope = "row"; row.appendChild(n);
      row.appendChild(el("td", "", r.f(a[r.k]))); row.appendChild(el("td", "lf-cur", r.f(b[r.k])));
      var d = b[r.k] - a[r.k], rel = a[r.k] ? d / Math.abs(a[r.k]) : 0, txt, cls = "";
      if (Math.abs(rel) < 0.02 && Math.abs(d) < 0.5) txt = "about the same";
      else if (Math.abs(a[r.k]) < 5 && r.k !== "onTime" && r.k !== "fpy") txt = (d > 0 ? "up " : "down ") + Math.abs(d).toFixed(1).replace(/\.0$/, "");
      else {
        var arrow = d > 0 ? "up " : "down "; var sh = r.k === "onTime" || r.k === "fpy" ? Math.abs(d * 100).toFixed(1) + " points" : (Math.abs(rel) * 100).toFixed(0) + "%";
        txt = arrow + sh; if (r.good) cls = (d * r.good > 0) ? "lf-better" : "lf-worse";
      }
      row.appendChild(el("td", cls, txt)); body.appendChild(row);
    });
    tb.appendChild(body); host.appendChild(tb);
  }
  function refreshAverages() {
    baseAvg = baseAvg || LF.averageShift({}, SEEDS);
    curAvg = LF.averageShift(cfg, SEEDS);
    var none = !(cfg.balance || cfg.pull || cfg.pou || cfg.jidoka);
    $("lf-avgnote").textContent = none ? "All four switches are off, so both columns are the same. Turn something on." : "";
    renderTable($("lf-avg"), baseAvg, curAvg, "All switches off", "Your setup");
    var ll = $("lf-little"), a = baseAvg;
    var thr = a.produced / P.shiftSeconds;
    ll.textContent = "Little's law check, all switches off: time-average line WIP of " + a.avgWip.toFixed(1) + " units divided by an output of " + a.produced.toFixed(0) + " units a shift (" + (thr * 60).toFixed(2) + " a minute) gives about " + (a.avgWip / thr / 60).toFixed(0) + " minutes. The mean measured lead time of completed units is " + (a.avgLeadTime / 60).toFixed(0) + " minutes. A finite shift begins empty and ends with unfinished work, so these values need not match exactly.";
  }
  var comboBuilt = false;
  function buildCombos() {
    var rows = [], m;
    for (m = 0; m < 16; m++) { var c = { balance: !!(m & 1), pull: !!(m & 2), pou: !!(m & 4), jidoka: !!(m & 8) }; var a = LF.averageShift(c, SEEDS); rows.push({ c: c, a: a }); }
    rows.sort(function (x, y) { return (y.a.onTime - x.a.onTime) || (x.a.avgLeadTime - y.a.avgLeadTime); });
    var host = $("lf-combos"); host.textContent = "";
    var tb = el("table", "lf-table"); var cap = el("caption", "sr-only", "All sixteen combinations of the four switches, best first"); tb.appendChild(cap);
    var th = el("thead"), tr = el("tr"); ["Balance", "Pull", "Point of use", "Jidoka", "Orders on time", "Lead time, min", "First-pass yield", "Stock at end"].forEach(function (h) { var c = el("th", "", h); c.scope = "col"; tr.appendChild(c); }); th.appendChild(tr); tb.appendChild(th);
    var body = el("tbody");
    rows.forEach(function (r) {
      var row = el("tr"); ["balance", "pull", "pou", "jidoka"].forEach(function (k) { row.appendChild(el("td", r.c[k] ? "lf-yes" : "lf-no", r.c[k] ? "On" : "Off")); });
      row.appendChild(el("td", "", pct(r.a.onTime))); row.appendChild(el("td", "", (r.a.avgLeadTime / 60).toFixed(0))); row.appendChild(el("td", "", (r.a.fpy * 100).toFixed(1) + "%")); row.appendChild(el("td", "", String(Math.round(r.a.stock))));
      body.appendChild(row);
    });
    tb.appendChild(body); host.appendChild(tb); comboBuilt = true;
  }

  function syncButtons() { $("lf-run").textContent = running ? "Pause" : (sim.t >= P.shiftSeconds ? "Run again" : "Run"); setT("lf-mobile-run", $("lf-run").textContent); $("lf-run").setAttribute("aria-label", running ? "Pause the shift" : (sim.t >= P.shiftSeconds ? "Run the shift again" : "Run the shift")); }
  function restart(go) { sim = LF.create(cfg, LIVE_SEED); view.reset(sim); acc = 0; lastLogLen = -1; lastSummary = -9999; running = !!go; setT("lf-quick", go ? "Watch the line and orders. Pause to inspect a station or finish to compare results." : "Run this setup, or finish the shift immediately to compare the numbers below."); syncButtons(); refreshAverages(); updateNumbers(); lastT = performance.now(); if (stageVisible && !doc.hidden) view.frame(sim, performance.now() / 1000, 0); }

  function loop(now) {
    var dt = Math.max(0, Math.min(1, (now - lastT) / 1000)); lastT = now;
    if (running && !doc.hidden) { acc += dt * speed; var n = Math.min(4000, Math.floor(acc)); acc -= n; if (n > 0) sim.run(n); }
    if (!doc.hidden) {
      if (stageVisible && now-lastRender >= (running ? 15 : 30)) {lastRender=now; view.frame(sim, now / 1000, running ? acc : 0);}
      if (now - lastNumbers >= 200 || (running && sim.t >= P.shiftSeconds)) { lastNumbers = now; updateNumbers(); }
    }
    root.requestAnimationFrame(loop);
  }

  function selectCamera(name) {
    view.goto(name);
    Array.prototype.forEach.call(doc.querySelectorAll("[data-cam]"), function(b){ b.setAttribute("aria-pressed", b.dataset.cam === name ? "true" : "false"); });
  }
  function init() {
    var canvas = $("lf-canvas"); view = LF.View && LF.View(canvas, $("lf-stage"));
    if (!view) { $("lf-nogl").hidden = false; canvas.hidden = true; $("lf-app").classList.add("lf-no3d"); view = { frame: function () {}, resize: function () {}, reset: function () {}, goto: function () {} }; }
    var mo = $("lf-motion"); if (mo && view.fleet) { mo.textContent = "Vehicles: " + (view.fleet.motion ? "on" : "off"); mo.setAttribute("aria-pressed", view.fleet.motion); mo.addEventListener("click", function () { view.fleet.setMotion(!view.fleet.motion); mo.textContent = "Vehicles: " + (view.fleet.motion ? "on" : "off"); mo.setAttribute("aria-pressed", view.fleet.motion); }); }
    Array.prototype.forEach.call(doc.querySelectorAll("[data-cam]"), function (b) { b.addEventListener("click", function () { selectCamera(b.dataset.cam); }); }); selectCamera("plant"); Array.prototype.forEach.call(doc.querySelectorAll("[data-view-action]"), function (b) { b.addEventListener("click", function () { if (view.adjust) { view.adjust(b.dataset.viewAction); Array.prototype.forEach.call(doc.querySelectorAll("[data-cam]"), function(c){c.setAttribute("aria-pressed","false");}); } }); }); buildSwitches(); buildTiles();
    function toggleRun() { if (sim.t >= P.shiftSeconds) { restart(true); return; } running = !running; lastT = performance.now(); syncButtons(); if (running) setT("lf-quick", "Watch the line and orders. Pause to inspect a station or finish to compare results."); }
    $("lf-run").addEventListener("click", toggleRun); $("lf-mobile-run").addEventListener("click", toggleRun);
    $("lf-reset").addEventListener("click", function () { running = false; restart(false); });
    function finish() { sim.run(P.shiftSeconds); running = false; syncButtons(); updateNumbers(); }
    $("lf-skip").addEventListener("click", finish); $("lf-mobile-finish").addEventListener("click", finish);
    Array.prototype.forEach.call(doc.querySelectorAll("[data-speed]"), function (b) { b.addEventListener("click", function () { speed = +b.dataset.speed; Array.prototype.forEach.call(doc.querySelectorAll("[data-speed]"), function (x) { x.setAttribute("aria-pressed", x === b ? "true" : "false"); }); }); });
    var terms = doc.querySelector(".lf-terms"); if (terms) $("lf-pt").appendChild(terms.cloneNode(true));
    function tab(n) { $("lf-pn").hidden = !n; $("lf-pt").hidden = n; $("lf-tab-n").classList.toggle("on", n); $("lf-tab-t").classList.toggle("on", !n); $("lf-tab-n").setAttribute("aria-selected", n ? "true" : "false"); $("lf-tab-t").setAttribute("aria-selected", n ? "false" : "true"); $("lf-tab-n").tabIndex = n ? 0 : -1; $("lf-tab-t").tabIndex = n ? -1 : 0; }
    $("lf-tab-n").addEventListener("click", function () { tab(true); }); $("lf-tab-t").addEventListener("click", function () { tab(false); });
    tab(true);
    [$("lf-tab-n"), $("lf-tab-t")].forEach(function (b) { b.addEventListener("keydown", function (e) {
      if (["ArrowLeft", "ArrowRight", "Home", "End"].indexOf(e.key) === -1) return;
      e.preventDefault(); var n = e.key === "Home" || (e.key !== "End" && b.id === "lf-tab-t"); tab(n); $(n ? "lf-tab-n" : "lf-tab-t").focus();
    }); });
    var app = $("lf-app");
    function hidePanels(on) { app.classList.toggle("nopanels", on); $("lf-hide").setAttribute("aria-pressed", on ? "true" : "false"); $("lf-hide").textContent = on ? "Show panels" : "Hide panels"; }
    $("lf-hide").addEventListener("click", function () { hidePanels(!app.classList.contains("nopanels")); });
    doc.addEventListener("keydown", function (e) { if (!e.ctrlKey && !e.metaKey && !e.altKey && !e.repeat && (e.key === "h" || e.key === "H") && $("lf-app").contains(e.target) && !/INPUT|TEXTAREA|SELECT/.test((e.target || {}).tagName || "")) hidePanels(!app.classList.contains("nopanels")); });
    [["lf-open-left", "lf-left", "lf-open-right", "lf-right"], ["lf-open-right", "lf-right", "lf-open-left", "lf-left"]].forEach(function (a) { $(a[0]).addEventListener("click", function () { var p = $(a[1]), on = !p.classList.contains("open"); p.classList.toggle("open", on); $(a[2]).setAttribute("aria-expanded", "false"); $(a[3]).classList.remove("open"); this.setAttribute("aria-expanded", on ? "true" : "false"); }); });
    $("lf-combo-btn").addEventListener("click", function () { if (!comboBuilt) buildCombos(); var h = $("lf-combos"); h.hidden = !h.hidden; this.setAttribute("aria-expanded", h.hidden ? "false" : "true"); this.textContent = h.hidden ? "Show all 16 combinations" : "Hide the 16 combinations"; });
    root.addEventListener("resize", function () { view.resize(); });
    if (root.ResizeObserver) new ResizeObserver(function () { view.resize(); }).observe($("lf-stage"));
    var reduce = root.matchMedia && root.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (root.IntersectionObserver) new IntersectionObserver(function (entries) { stageVisible = entries[0].isIntersecting; }, { threshold: 0 }).observe($("lf-stage"));
    doc.addEventListener("visibilitychange", function () { lastT = performance.now(); });
    restart(false); setT("lf-quick", "Run the baseline shift. Pause to inspect a station. Finish to compare, then turn on an improvement."); lastT = performance.now(); root.requestAnimationFrame(loop);
    if (reduce) $("lf-motion-note").hidden = false;
  }
  if (doc.readyState === "loading") doc.addEventListener("DOMContentLoaded", init); else init();
})(window);
