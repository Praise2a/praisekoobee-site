/* Value stream map game: free build. A blank map or a ready example, every name and number editable, current and future state, undo and redo.
   It uses the same model as the guided path (vm-engine.js) and the same map drawing (vm-map.js). */
(function () {
  "use strict";
  var VM = window.VM, MAP = window.MAP, X = window.VMX, $ = null, F = { cur: null, fut: null, sel: 0, tab: "cur", ex: "chairs", disrupt: true, hist: [], pos: -1, started: false }, U = null;
  function esc(s) { return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;"); }
  function fmt(n) { return Math.round(n).toLocaleString("en-US"); }
  function f1(n) { return (Math.round(n * 10) / 10).toString(); }

  function mk(o) {
    var s = { name: "", procs: o.procs.map(function (p) { return { id: "p", name: p[0], ct: p[1], co: p[2], up: p[3], ops: p[4], batch: p[5] }; }), stocks: o.stocks.slice(), links: [0, 1, 2, 3, 4, 5].map(function () { return { type: "push" }; }),
      supplier: { every: o.every || 5 }, control: { mode: "mrp", pace: null }, level: false, pitch: 100, kaizen: [], demand: o.demand, avail: o.avail, unit: o.unit, custName: o.cust, supName: o.sup, ctrlName: "Production control" };
    return s;
  }
  function lanes(s, spec) { spec.forEach(function (x) { s.links[x[0]] = x[1] === "push" ? { type: "push" } : { type: x[1], max: x[2], cont: x[3] || 50 }; }); }
  var EX = {
    chairs: { label: "Chair plant (the guided game's plant)", build: function () { var c = VM.current(), f = VM.future(VM.reference()); [c, f].forEach(function (x) { x.demand = VM.DEMAND; x.avail = VM.AVAIL; x.unit = "chairs"; x.custName = "Northline Furniture"; x.supName = "Tube mill"; }); return { cur: c, fut: f }; } },
    brackets: { label: "Machine shop: steel brackets", build: function () {
      var cur = mk({ demand: 600, avail: 27000, unit: "brackets", cust: "Fabrication customer", sup: "Steel service centre", stocks: [1200, 900, 1500, 600, 500, 800],
        procs: [["Shear", 8, 600, 0.96, 1, 400], ["Punch", 30, 1500, 0.88, 2, 300], ["Form", 28, 900, 0.92, 2, 250], ["Weld", 38, 300, 0.80, 3, 150], ["Finish and pack", 25, 120, 0.98, 2, 100]] });
      var fut = VM.clone(cur); fut.name = "Future state"; lanes(fut, [[1, "fifo", 60, 40], [2, "fifo", 80, 40], [3, "super", 200, 40], [4, "fifo", 80, 40], [5, "super", 300, 50]]);
      fut.control = { mode: "pacemaker", pace: 4 }; fut.procs[0].co = 200; fut.procs[1].co = 150; fut.procs[2].co = 300; fut.procs[3].co = 90; fut.procs[3].up = 0.93; fut.procs[4].co = 60;
      fut.procs.forEach(function (p, i) { var l = fut.links[i + 1]; if (l.type !== "push") p.batch = l.cont; }); fut.stocks[0] = 300; fut.supplier.every = 1; fut.links[0] = { type: "super", max: 300, cont: 300 };
      fut.kaizen = [{ at: "p1", text: "Quick changeover" }, { at: "p3", text: "Jig change and fixture care" }, { at: "L0", text: "Daily delivery" }];
      return { cur: cur, fut: fut }; } },
    cartons: { label: "Carton line: printed cartons", build: function () {
      var cur = mk({ demand: 2400, avail: 54000, unit: "cartons", cust: "Food packer", sup: "Board mill", stocks: [6000, 4800, 5200, 3600, 3000, 5400],
        procs: [["Cut", 9, 300, 0.95, 1, 400], ["Print", 14, 1800, 0.90, 2, 1200], ["Fold", 16, 600, 0.93, 2, 800], ["Glue", 20, 240, 0.88, 3, 500], ["Pack", 18, 120, 0.97, 3, 300]] });
      var fut = VM.clone(cur); fut.name = "Future state"; lanes(fut, [[1, "fifo", 400, 200], [2, "super", 1200, 200], [3, "fifo", 400, 200], [4, "fifo", 400, 200], [5, "super", 1200, 200]]);
      fut.control = { mode: "pacemaker", pace: 4 }; fut.procs[1].co = 600; fut.procs[3].up = 0.95; fut.procs[3].ct = 18;
      fut.procs.forEach(function (p, i) { var l = fut.links[i + 1]; if (l.type !== "push") p.batch = l.cont; }); fut.stocks[0] = 2000;
      fut.kaizen = [{ at: "p1", text: "Plate change in 10 min" }, { at: "p3", text: "Standard work, glue head care" }];
      return { cur: cur, fut: fut }; } },
    blank: { label: "Blank map", build: function () {
      var cur = mk({ demand: 1000, avail: 27000, unit: "units", cust: "Customer", sup: "Supplier", stocks: [0, 0, 0, 0, 0, 0], procs: [["Process 1", 20, 0, 1, 1, 1], ["Process 2", 20, 0, 1, 1, 1], ["Process 3", 20, 0, 1, 1, 1], ["Process 4", 20, 0, 1, 1, 1], ["Process 5", 20, 0, 1, 1, 1]] });
      var fut = VM.clone(cur); fut.name = "Future state"; return { cur: cur, fut: fut }; } }
  };

  function num(v, lo, hi, dflt) { var n = parseFloat(String(v).replace(/,/g, "")); if (!isFinite(n)) n = dflt; return Math.min(hi, Math.max(lo, n)); }
  function norm(s) {
    s.demand = num(s.demand, 1, 1e7, 1000); s.avail = num(s.avail, 60, 86400, 27000); s.supplier.every = Math.round(num(s.supplier.every, 1, 60, 5)); s.shipEvery = Math.round(num(s.shipEvery || 1, 1, 60, 1)); ["lblFc", "lblFo", "lblSf", "lblOrd", "lblSch", "lblShip"].forEach(function (k) { if (s[k] != null) { s[k] = String(s[k]).slice(0, 44); if (!s[k].trim()) delete s[k]; } });
    s.procs.forEach(function (p) { p.ct = num(p.ct, 0.1, 1e5, 30); p.co = num(p.co, 0, 1e6, 0); p.up = num(p.up, 0.05, 1, 1); p.ops = Math.round(num(p.ops, 0, 99, 1)); p.batch = Math.round(num(p.batch, 1, 1e6, 1)); });
    s.stocks = s.stocks.map(function (q) { return num(q, 0, 1e7, 0); });
    s.links.forEach(function (l) { if (l.type !== "push") { l.max = num(l.max, 1, 1e7, 100); l.cont = l.cont || 50; } });
    s.level = !!s.level; s.pitch = Math.round(num(s.pitch, 1, 1e5, 100));
    s.mapStocks = s.stocks.map(function (q, i) { return s.links[i].type !== "push" ? s.links[i].max : q; });
    s.simStocks = s.stocks;
    return s;
  }
  function S() { return F.tab === "fut" ? F.fut : F.cur; }
  function snapshot() { return JSON.stringify({ cur: F.cur, fut: F.fut, ex: F.ex }); }
  function commit() { var j = snapshot(); if (F.hist[F.pos] === j) return; F.hist = F.hist.slice(0, F.pos + 1); F.hist.push(j); if (F.hist.length > 80) F.hist.shift(); F.pos = F.hist.length - 1; U.runs = null; btns(); }
  function restore(j) { var o = JSON.parse(j); F.cur = o.cur; F.fut = o.fut; F.ex = o.ex; norm(F.cur); norm(F.fut); F.hist[F.pos] = snapshot(); U.runs = null; }
  function btns() { $("vm-undo").disabled = F.pos <= 0; $("vm-redo").disabled = F.pos >= F.hist.length - 1; }
  function load(key) { var b = EX[key].build(); F.cur = norm(b.cur); F.fut = norm(b.fut); F.cur.name = "Current state"; F.fut.name = "Future state"; F.ex = key; F.sel = 0; U.runs = null; commit(); }

  /* ---------- the map and the live numbers ---------- */
  function drawMap() {
    var body = $("vm-dockbody"), s = S(); norm(s); var A = VM.analyze(s), fut = F.tab === "fut";
    body.innerHTML = '<div class="vm-map" id="vm-svgwrap">' + MAP.render(s, A, { reveal: { all: true }, future: fut, showCap: true, mark: { bottleneck: A.bottleneck }, hl: "proc" + F.sel }) + "</div>";
    X.applyZoom && X.applyZoom();
    var sv = body.querySelector("svg"); if (sv) sv.addEventListener("click", function (e) { var g = e.target.closest && e.target.closest("[data-sym]"); var m = g && /^proc(\d)$/.exec(g.getAttribute("data-sym")); if (m) { F.sel = +m[1]; render(); drawMap(); } });
  }
  function drawDock() { if (F.tab === "run") { U.disrupt = F.disrupt; X.drawRun(); } else drawMap(); }
  function results() {
    var s = S(); norm(s); var A = VM.analyze(s), el = $("fb-res"); if (!el) return;
    var ms = VM.diagnose(s, null), h = '<div class="vm-live"><span>Takt time</span><b>' + f1(A.takt) + " s</b><span>Lead time</span><b>" + f1(A.ltDays) + " days</b><span>Process time</span><b>" + fmt(A.ptSec) + " s</b><span>Value-adding share</span><b>" + (A.vaPct < 1 ? A.vaPct.toFixed(2) : f1(A.vaPct)) + " %</b><span>Slowest process</span><b class=\"" + (A.caps[A.bottleneck] >= A.demand ? "good" : "bad") + '">' + esc(s.procs[A.bottleneck].name) + " " + fmt(A.caps[A.bottleneck]) + " a day</b></div>";
    ms.forEach(function (m) { h += '<div class="vm-fb ' + (m.k === "bad" ? "bad" : "warn") + '"><p>' + esc(m.t) + "</p></div>"; });
    el.innerHTML = h;
    var cm = $("fb-cap"); if (cm) { var c = A.caps[F.sel]; cm.innerHTML = esc(s.procs[F.sel].name) + " can make <b class=\"" + (c >= A.demand ? "good" : "bad") + '">' + fmt(c) + "</b> a day (plant needs " + fmt(A.demand) + ")"; }
  }
  function refresh() { norm(S()); results(); if (F.tab !== "run") drawMap(); }

  /* ---------- the form ---------- */
  function inp(id, v, cls, extra) { return '<input class="vm-in ' + (cls || "") + '" id="' + id + '" value="' + esc(v) + '" ' + (extra || 'inputmode="decimal"') + ' autocomplete="off">'; }
  function render() {
    var s = S(), p = s.procs[F.sel], A = VM.analyze(norm(s)), fut = F.tab === "fut", h = '<div class="vm-fbx"><div class="vm-step">Free build</div><h2 class="vm-h">Build your own map</h2>';
    h += '<p class="vm-p">Every name and number is editable, on the current map and on the future map. Pick a starting point, then change it. The map, the numbers below and the 40-day run all follow what you type. The 3D plant always shows the chair plant, with its stock and people from your numbers.</p>';
    h += '<label for="fb-ex"><span>Start from</span></label><select id="fb-ex">' + Object.keys(EX).map(function (k) { return '<option value="' + k + '"' + (k === F.ex ? " selected" : "") + ">" + esc(EX[k].label) + "</option>"; }).join("") + '</select><div class="vm-btns"><button type="button" class="lf-btn pri" id="fb-load">Load it</button><button type="button" class="lf-btn" id="fb-copy">Copy current to future</button></div>';
    h += '<p class="vm-p">Editing the <b>' + (fut ? "future" : "current") + '</b> state. Switch with the tabs above the map.</p>';
    h += "<h3>The plant</h3>" + '<div class="row"><label><span>Customer</span>' + inp("fb-cust", s.custName || "", "l", 'type="text"') + '</label><label><span>Supplier</span>' + inp("fb-sup", s.supName || "", "l", 'type="text"') + "</label></div>";
    h += '<div class="row"><label><span>Demand per day</span>' + inp("fb-dem", s.demand) + '</label><label><span>Available seconds per day</span>' + inp("fb-av", s.avail) + '</label></div><div class="row"><label><span>Unit name</span>' + inp("fb-unit", s.unit || "units", "l", 'type="text"') + '</label><label><span>Supplier delivers every (days)</span>' + inp("fb-ev", s.supplier.every) + '</label></div><div class="row"><label><span>Trucks to the customer every (days)</span>' + inp("fb-sev", s.shipEvery || 1) + "</label></div>";
    h += "<h3>Processes</h3>" + '<div class="ptabs" role="group" aria-label="Process">' + s.procs.map(function (q, i) { return '<button type="button" data-p="' + i + '" aria-pressed="' + (i === F.sel) + '">' + (i + 1) + " " + esc(q.name.slice(0, 9)) + "</button>"; }).join("") + "</div>";
    h += '<div class="row"><label><span>Name</span>' + inp("fb-pn", p.name, "l", 'type="text"') + '</label><label><span>Operators</span>' + inp("fb-ops", p.ops) + '</label></div><div class="row"><label><span>Cycle time C/T (s)</span>' + inp("fb-ct", p.ct) + '</label><label><span>Changeover C/O (s)</span>' + inp("fb-co", p.co) + '</label></div><div class="row"><label><span>Uptime (%)</span>' + inp("fb-up", Math.round(p.up * 100)) + '</label><label><span>Lot size (pieces)</span>' + inp("fb-lot", p.batch) + '</label></div><p class="vm-p" id="fb-cap"></p>';
    h += "<h3>Stock and flow between processes</h3><p class=\"vm-p\">Push is a plain pile with no limit. A FIFO lane or a supermarket has a maximum, and the process behind it stops when it is full.</p>";
    for (var k = 0; k < 6; k++) { var lk = s.links[k], nm = k === 0 ? "Before " + s.procs[0].name : (k === 5 ? "After " + s.procs[4].name : s.procs[k - 1].name + " to " + s.procs[k].name); h += '<div class="vm-fbrow"><span class="lnk">' + esc(nm) + '</span><div class="row3"><select data-lt="' + k + '" aria-label="' + esc(nm) + ' type"><option value="push"' + (lk.type === "push" ? " selected" : "") + '>Push pile</option><option value="fifo"' + (lk.type === "fifo" ? " selected" : "") + '>FIFO lane</option><option value="super"' + (lk.type === "super" ? " selected" : "") + ">Supermarket</option></select>" + inp("fb-sq" + k, s.stocks[k], "", 'inputmode="numeric" aria-label="' + esc(nm) + ' starting stock" title="Stock today"') + (lk.type === "push" ? "<span class=\"lnk\">stock today</span>" : inp("fb-sm" + k, lk.max, "", 'inputmode="numeric" aria-label="' + esc(nm) + ' maximum" title="Maximum"')) + "</div></div>"; }
    h += "<h3>Information flow</h3>" + '<p class="vm-p">Labels on the information arrows: what is sent and how often. Leave one empty to get the default.</p><label><span>Customer forecast to production control</span>' + inp("fb-lfc", s.lblFc || "", "l", 'type="text" placeholder="Forecast, weekly"') + '</label><label><span>Customer firm order to production control</span>' + inp("fb-lfo", s.lblFo || "", "l", 'type="text" placeholder="Firm order, daily"') + '</label><label><span>Production control forecast to supplier</span>' + inp("fb-lsf", s.lblSf || "", "l", 'type="text" placeholder="Forecast, monthly"') + '</label><label><span>Production control order to supplier</span>' + inp("fb-lor", s.lblOrd || "", "l", 'type="text" placeholder="Order, weekly"') + '</label><label><span>Schedule to the processes</span>' + inp("fb-lsc", s.lblSch || "", "l", 'type="text" placeholder="Weekly schedule"') + '</label><label><span>Daily ship schedule</span>' + inp("fb-lsh", s.lblShip || "", "l", 'type="text" placeholder="Daily ship schedule"') + "</label>" + '<p class="vm-p" style="margin-top:8px">All of these are electronic (a zigzag arrow) unless someone carries paper. Tick the ones that go on paper (a straight arrow).</p><div class="row3" style="grid-template-columns:1fr 1fr">' + [["fc", "Customer forecast"], ["fo", "Customer firm order"], ["sf", "Supplier forecast"], ["ord", "Order to supplier"], ["sch", "Schedule to processes"], ["ship", "Daily ship schedule"]].map(function (q) { return '<label class="lnk" style="display:flex;gap:6px;align-items:center"><input type="checkbox" data-paper="' + q[0] + '"' + ((s.paper || {})[q[0]] ? " checked" : "") + "> " + q[1] + " on paper</label>"; }).join("") + "</div>" + '<label for="fb-ctl"><span>Who gets the schedule</span></label><select id="fb-ctl"><option value="mrp"' + (s.control.mode === "mrp" ? " selected" : "") + ">A weekly schedule to every process</option>" + s.procs.map(function (q, i) { return '<option value="' + i + '"' + (s.control.mode !== "mrp" && s.control.pace === i ? " selected" : "") + ">One schedule, to " + esc(q.name) + " (pacemaker)</option>"; }).join("") + "</select>";
    h += '<div class="row3" style="grid-template-columns:1fr 1fr"><label class="lnk" style="display:flex;gap:6px;align-items:center"><input type="checkbox" id="fb-lvl"' + (s.level ? " checked" : "") + '> Load levelling box</label><label><span>Pitch (pieces)</span>' + inp("fb-pit", s.pitch) + "</label></div>";
    h += "<h3>Kaizen bursts</h3>" + (s.kaizen.length ? s.kaizen.map(function (z, i) { return '<div class="kz"><span>' + esc(z.at === "L0" ? "Supplier" : s.procs[+z.at.slice(1)].name) + ": " + esc(z.text) + '</span><button type="button" class="lf-btn" data-kz="' + i + '" aria-label="Remove burst ' + esc(z.text) + '">Remove</button></div>'; }).join("") : '<p class="vm-p lnk">None yet.</p>');
    h += '<div class="row"><select id="fb-kat" aria-label="Burst at">' + s.procs.map(function (q, i) { return '<option value="p' + i + '">' + esc(q.name) + "</option>"; }).join("") + '<option value="L0">Supplier side</option></select>' + inp("fb-ktx", "", "l", 'type="text" placeholder="Improvement idea" aria-label="Burst text"') + '</div><div class="vm-btns"><button type="button" class="lf-btn" id="fb-kadd">Add burst</button></div>';
    h += "<h3>What the map says</h3><div class=\"res\" id=\"fb-res\"></div>";
    h += '<div class="vm-btns"><button type="button" class="lf-btn pri" id="fb-run">Run both maps for 40 days</button></div><button type="button" class="vm-chk" role="checkbox" aria-checked="' + F.disrupt + '" id="fb-dis"><i>' + (F.disrupt ? "&#10003;" : "") + '</i><span>Include two breakdowns<small>Day 10: process 3 down 4 hours. Day 22: process 4 down 3 hours.</small></span></button><p class="vm-p lnk" style="margin-top:8px">The run starts from the stock on each map and uses a weekly pattern of orders around your daily demand.</p></div>';
    X.panel(h); $("vm-prog").style.display = "none"; bind(); results();
  }
  function bind() {
    var B = $("vm-body"), s = function () { return S(); };
    function chg(id, fn) { var e = $(id); if (e) e.addEventListener("change", function () { fn(e.value); norm(s()); commit(); refresh(); if (/^fb-(dem|av|ev|ops|ct|co|up|lot|sq[0-5]|sm[0-5]|sev|pit|pn)$/.test(id)) { var z = s(), q = z.procs[F.sel], values = { dem:z.demand, av:z.avail, ev:z.supplier.every, ops:q.ops, ct:q.ct, co:q.co, up:Math.round(q.up*10000)/100, lot:q.batch, sev:z.shipEvery, pit:z.pitch, pn:q.name }; var k=id.slice(3); e.value = /^sq/.test(k) ? z.stocks[+k.slice(2)] : /^sm/.test(k) ? z.links[+k.slice(2)].max : values[k]; } if (id === "fb-pn") render(); }); }
    chg("fb-cust", function (v) { s().custName = v; }); chg("fb-sup", function (v) { s().supName = v; }); chg("fb-dem", function (v) { s().demand = v; }); chg("fb-av", function (v) { s().avail = v; }); chg("fb-unit", function (v) { s().unit = v || "units"; }); chg("fb-ev", function (v) { s().supplier.every = v; });
    chg("fb-pn", function (v) { s().procs[F.sel].name = v || "Process " + (F.sel + 1); }); chg("fb-ops", function (v) { s().procs[F.sel].ops = v; }); chg("fb-ct", function (v) { s().procs[F.sel].ct = v; }); chg("fb-co", function (v) { s().procs[F.sel].co = v; }); chg("fb-up", function (v) { s().procs[F.sel].up = num(v, 5, 100, 100) / 100; }); chg("fb-lot", function (v) { s().procs[F.sel].batch = v; });
    for (var k = 0; k < 6; k++) (function (k) { chg("fb-sq" + k, function (v) { s().stocks[k] = v; }); chg("fb-sm" + k, function (v) { s().links[k].max = v; }); })(k);
    chg("fb-sev", function (v) { s().shipEvery = v; }); chg("fb-lfc", function (v) { s().lblFc = v; }); chg("fb-lor", function (v) { s().lblOrd = v; }); chg("fb-lsc", function (v) { s().lblSch = v; }); chg("fb-lfo", function (v) { s().lblFo = v; }); chg("fb-lsf", function (v) { s().lblSf = v; }); chg("fb-lsh", function (v) { s().lblShip = v; });
    Array.prototype.forEach.call(B.querySelectorAll("[data-paper]"), function (e) { e.addEventListener("change", function () { var ss = s(); ss.paper = ss.paper || {}; ss.paper[e.getAttribute("data-paper")] = e.checked; commit(); refresh(); }); });
    chg("fb-pit", function (v) { s().pitch = v; });
    Array.prototype.forEach.call(B.querySelectorAll("[data-lt]"), function (e) { e.addEventListener("change", function () { var k = +e.getAttribute("data-lt"), t = e.value, ss = s(); ss.links[k] = t === "push" ? { type: "push" } : { type: t, max: ss.links[k].max || Math.max(50, Math.round(ss.stocks[k] / 4)), cont: 50 }; norm(ss); commit(); render(); drawMap(); }); });
    $("fb-ctl").addEventListener("change", function () { var v = $("fb-ctl").value; s().control = v === "mrp" ? { mode: "mrp", pace: null } : { mode: "pacemaker", pace: +v }; commit(); refresh(); });
    $("fb-lvl").addEventListener("change", function () { s().level = $("fb-lvl").checked; commit(); refresh(); });
    Array.prototype.forEach.call(B.querySelectorAll("[data-p]"), function (e) { e.addEventListener("click", function () { F.sel = +e.getAttribute("data-p"); render(); drawMap(); }); });
    Array.prototype.forEach.call(B.querySelectorAll("[data-kz]"), function (e) { e.addEventListener("click", function () { s().kaizen.splice(+e.getAttribute("data-kz"), 1); commit(); render(); drawMap(); }); });
    $("fb-kadd").addEventListener("click", function () { var t = $("fb-ktx").value.trim(); if (!t) { $("fb-ktx").focus(); return; } s().kaizen.push({ at: $("fb-kat").value, text: t.slice(0, 40) }); commit(); render(); drawMap(); });
    $("fb-load").addEventListener("click", function () { load($("fb-ex").value); render(); drawDock(); });
    $("fb-copy").addEventListener("click", function () { var c = VM.clone(F.cur); c.name = "Future state"; F.fut = norm(c); commit(); if (F.tab === "cur") { F.tab = "fut"; X.setTab("fut"); } render(); drawDock(); });
    $("fb-dis").addEventListener("click", function () { F.disrupt = !F.disrupt; U.runs = null; render(); drawDock(); });
    $("fb-run").addEventListener("click", function () { runBoth(); });
  }
  function runBoth() {
    norm(F.cur); norm(F.fut);
    var rc = VM.simulate(F.cur, 40, { disrupt: F.disrupt }), rf = VM.simulate(F.fut, 40, { disrupt: F.disrupt });
    U.runs = { cur: rc, fut: rf, curA: VM.analyze(F.cur), futA: VM.analyze(F.fut) }; U.disrupt = F.disrupt; F.tab = "run"; X.setTab("run"); X.dockView("map");
  }

  /* ---------- the plant in 3D follows the numbers ---------- */
  function scene() { var v = X.getView(); if (!v) return; var s = S(); norm(s); v.setState(s, s.simStocks || s.stocks); v.showNames(false); v.setDataLabels([null, null, null, null, null]); v.showQty([1, 1, 1, 1, 1, 1].map(function () { return true; })); }

  F.enter = function () {
    U = X.U; $ = X.$; F.guidedRuns = U.runs; F.guidedDisrupt = U.disrupt; U.runs = F.runs || null; U.disrupt = F.disrupt; U.free = true;
    if (!F.cur) { load("chairs"); }
    F.tab = U.tab === "fut" ? "fut" : "cur"; if (F.tab === "run") F.tab = "cur";
    X.setTab(F.tab); X.dockView(window.innerWidth <= 900 ? "plant" : "map"); render(); scene(); btns();
    $("vm-app").classList.add("free", "pnl"); $("vm-left").classList.add("open"); $("vm-open-left").setAttribute("aria-expanded", "true"); $("vm-open-left").textContent = "Hide editor";
  };
  F.leave = function () { if (!U.free) return; F.runs = U.runs; U.runs = F.guidedRuns; U.disrupt = F.guidedDisrupt; U.free = false; $("vm-app").classList.remove("free", "pnl"); $("vm-open-left").textContent = "Steps"; $("vm-left").classList.remove("open"); var v = X.getView(); if (v) v.showNames(true); };
  F.drawDock = function () { var t = U.tab; if (t !== "run") { F.tab = t; render(); } else F.tab = "run"; scene(); drawDock(); };
  function undo() { if (F.pos > 0) { F.pos--; restore(F.hist[F.pos]); btns(); render(); scene(); drawDock(); } }
  function redo() { if (F.pos < F.hist.length - 1) { F.pos++; restore(F.hist[F.pos]); btns(); render(); scene(); drawDock(); } }
  window.VMF = F; F.EX = EX; F.norm = norm; F.undo = undo; F.redo = redo;
  function init() { U = X.U; $ = X.$; document.getElementById("vm-undo").addEventListener("click", undo); document.getElementById("vm-redo").addEventListener("click", redo); document.addEventListener("keydown", function (e) { if (!X.U || X.U.mode !== "free") return; var t = e.target && e.target.tagName; if (t === "INPUT" || t === "SELECT" || t === "TEXTAREA") return; if ((e.ctrlKey || e.metaKey) && (e.key === "z" || e.key === "Z")) { e.preventDefault(); e.shiftKey ? redo() : undo(); } else if ((e.ctrlKey || e.metaKey) && (e.key === "y" || e.key === "Y")) { e.preventDefault(); redo(); } }); }
  if (X.U) init(); else { var t = setInterval(function () { if (window.VMX && window.VMX.U) { clearInterval(t); init(); } }, 50); }
})();
