/* Value stream map game: the guided path, the panels, the map dock and the run. Reads everything from VM (vm-engine.js). */
(function () {
  "use strict";
  var VM = window.VM, MAP = window.MAP;
  var $ = function (id) { return document.getElementById(id); };
  function esc(s) { return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;"); }
  function fmt(n) { return Math.round(n).toLocaleString("en-US"); }
  function f1(n) { return (Math.round(n * 10) / 10).toString(); }
  var PHASES = ["Walk", "Draw", "Read", "Design", "Run", "Review"];
  var PH_KEY = ["walk", "draw", "read", "design", "run", "done"];

  /* ---------- state ---------- */
  var U = {
    phase: "intro", step: 0, collected: {}, reading: null, vals: { data: [], stock: [] }, accepted: { data: [], stock: false },
    reveal: { cust: false, sup: false, ctrl: false, proc: [0, 0, 0, 0, 0], data: [0, 0, 0, 0, 0], stock: [0, 0, 0, 0, 0, 0], flow: false, truck: false, info: false, time: false },
    showCap: false, answered: {}, choices: VM.noChoices(), fut: null, runs: null, hour: 0, playing: false, speed: 1, tab: "cur", plant: "cur", disrupt: true, mood: ""
  };
  var cur = VM.current(), curA = VM.analyze(cur);
  var view = null, last = null; window.VMX = window.VMX || {};
  var Z = 1;
  function zoom(z) { Z = z; var zb = document.getElementById("vm-zin"), fb = document.getElementById("vm-zfit"); if (zb) zb.textContent = z > 1 ? "Zoom in (" + Math.round(z * 100) + "%)" : "Zoom in"; if (fb) { fb.setAttribute("aria-pressed", String(z === 1)); fb.classList.toggle("on", z === 1); } var m = document.querySelector("#vm-dockbody .vm-map"); if (m) { m.classList.toggle("z", z > 1); var sv = m.querySelector("svg"); if (sv) sv.style.width = z > 1 ? z * 100 + "%" : "100%"; } }
  window.VMX.applyZoom = function () { zoom(Z); };
  function announce(t) { var s = $("vm-sr"); if (s) s.textContent = t; }

  /* ---------- small symbol icons for the choices ---------- */
  var IC = {
    factory: '<path d="M10 32V16l10-6v6l10-6v6l10-6v-5h6v31z" fill="#2A2622" stroke="#C5BDB2" stroke-width="1.6"/>',
    proc: '<rect x="8" y="6" width="38" height="11" fill="#2A2622" stroke="#C5BDB2" stroke-width="1.6"/><rect x="8" y="17" width="38" height="17" fill="none" stroke="#C5BDB2" stroke-width="1.6"/><path d="M13 23h28M13 29h28" stroke="#8d867c" stroke-width="1.4"/>',
    tri: '<path d="M27 5l15 28H12z" fill="#2A2622" stroke="#E3B341" stroke-width="2"/><text x="27" y="29" font-size="13" font-weight="700" fill="#E3B341" text-anchor="middle" font-family="Arial">I</text>',
    truck: '<rect x="6" y="10" width="26" height="17" fill="#2A2622" stroke="#C5BDB2" stroke-width="1.6"/><rect x="32" y="15" width="14" height="12" fill="#2A2622" stroke="#C5BDB2" stroke-width="1.6"/><circle cx="16" cy="30" r="3.5" fill="#E8E2D6"/><circle cx="40" cy="30" r="3.5" fill="#E8E2D6"/>',
    push: '<defs><pattern id="ph" width="8" height="8" patternUnits="userSpaceOnUse"><rect width="4.5" height="8" fill="#C5BDB2"/></pattern></defs><rect x="5" y="14" width="30" height="12" fill="url(#ph)" stroke="#C5BDB2" stroke-width="1.4"/><path d="M35 9l14 11-14 11z" fill="#2A2622" stroke="#C5BDB2" stroke-width="1.4"/>',
    fifo: '<path d="M5 12h44M5 28h44" stroke="#6FB58A" stroke-width="2.4"/><path d="M10 20h32" stroke="#6FB58A" stroke-width="1.6" marker-end="url(#mg)"/><path d="M42 20l-6-3v6z" fill="#6FB58A"/><text x="27" y="9" font-size="8" font-weight="700" fill="#6FB58A" text-anchor="middle" font-family="Arial">FIFO</text>',
    super: '<path d="M9 6h36v30H9M9 16h36M9 26h36" stroke="#6FB58A" stroke-width="2.4" fill="none"/>',
    kanban: '<defs><pattern id="kh" width="4" height="4" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="4" stroke="#8d867c" stroke-width="1.2"/></pattern></defs><path d="M14 7h18l8 8v18H14z" fill="url(#kh)" stroke="#C5BDB2" stroke-width="1.8"/><rect x="21" y="16" width="12" height="12" fill="#232A22"/><text x="27" y="27" font-size="12" font-weight="700" fill="#E8E2D6" text-anchor="middle" font-family="Arial">W</text>',
    ctrl: '<rect x="7" y="8" width="40" height="15" fill="#2A2622" stroke="#6BA7D6" stroke-width="1.8"/><rect x="5" y="23" width="44" height="6" fill="#2A2622" stroke="#6BA7D6" stroke-width="1.8"/>',
    burst: '<polygon points="27,3 31,12 41,7 38,17 49,19 40,25 47,34 36,31 33,38 27,31 21,38 18,31 7,34 14,25 5,19 16,17 13,7 23,12" fill="#3A2F1A" stroke="#C9A961" stroke-width="1.5"/>',
    zig: '<path d="M5 12h16l12 16h16" fill="none" stroke="#6BA7D6" stroke-width="2"/><path d="M49 28l-6-3v6z" fill="#6BA7D6"/>',
    thin: '<path d="M5 20h40" stroke="#C5BDB2" stroke-width="1.6"/><path d="M49 20l-6-3v6z" fill="#C5BDB2"/>',
    person: '<circle cx="27" cy="12" r="5" fill="none" stroke="#C5BDB2" stroke-width="1.8"/><path d="M17 33q10-22 20 0z" fill="none" stroke="#C5BDB2" stroke-width="1.8"/>'
  };
  function ico(k) { return '<svg viewBox="0 0 54 40" aria-hidden="true">' + IC[k] + "</svg>"; }

  /* ---------- the walk: what each point of the plant shows ---------- */
  function reading(id) {
    var w = VM.WALK.filter(function (x) { return x.id === id; })[0], P = VM.PLANT, r = { title: w.name, rows: [], note: "", watch: null };
    if (id === "customer") { r.rows = [["Orders", fmt(P.customer.month) + " chairs a month"], ["Working days", "20 a month"], ["Per day", fmt(VM.DEMAND) + " chairs"], ["Shipping", P.customer.ship], ["Models", P.models + " (two frames, two colour sets)"]]; r.note = "Orders move through the week: " + VM.WEEK.join(", ") + " from Monday to Friday. The average is " + VM.DEMAND + "."; }
    else if (id === "supplier") { r.rows = [["Supplier", P.supplier.name], ["Delivery", P.supplier.delivery], ["Tube on site", fmt(VM.STOCKS[0].qty) + " chairs' worth"]]; r.note = "The truck brings a week of tube. The tube store holds what is left."; }
    else if (id === "office") { r.rows = [["Plan", "Weekly schedule"], ["Sent to", "Every process"], ["Built from", "90-day forecast and weekly firm orders"], ["Released at", "About 10% over the orders"]]; r.note = "Production control sends each process its own schedule and nobody downstream is asked what it needs."; }
    else if (w.kind === "stock") { var q = VM.STOCKS[w.k].qty; r.rows = [["Pallets counted", String(q / VM.PALLET)], ["Chairs per pallet", String(VM.PALLET)], ["Chairs in stock", fmt(q)], ["Days of demand", f1(q / VM.DEMAND)]]; r.note = "Count the pallets on the floor in the 3D view and check the number."; }
    else { var p = VM.PROCS[w.k]; r.watch = VM.WATCH[p.id]; var avg = r.watch.reduce(function (a, b) { return a + b; }, 0) / r.watch.length; r.rows = [["Stopwatch average", f1(avg) + " s"], ["Cycle time (C/T)", p.ct + " s"], ["Changeover (C/O)", p.co + " s (" + Math.round(p.co / 60) + " min)"], ["Uptime", Math.round(p.up * 100) + " %"], ["Operators", String(p.ops)], ["Lot size per run", fmt(p.batch) + " pcs"]]; r.note = "Five readings: " + r.watch.join(", ") + " seconds. The data box uses the average, rounded."; }
    return r;
  }
  function collectedCount() { return Object.keys(U.collected).length; }
  function have(id) { return !!U.collected[id]; }

  /* ---------- the 3D view ---------- */
  function sceneState() { return U.plant === "fut" && U.fut ? U.fut : cur; }
  function syncScene(qty) {
    if (!view) return; var s = sceneState(); view.setState(s, qty || s.mapStocks || s.stocks); view.showNames(true);
    view.showQty([0, 1, 2, 3, 4, 5].map(function (k) { if (U.phase === "intro") return false; if (U.phase === "walk") return have("s" + k) && U.reading !== null ? true : have("s" + k); if (U.phase === "draw") return !!U.accepted.stock; return true; }));
    var lab = [null, null, null, null, null];
    function L(i) { var p = s.procs[i]; return "C/T " + p.ct + " s &middot; C/O " + (p.co >= 600 ? Math.round(p.co / 60) + " min" : p.co + " s") + "<br>Up " + Math.round(p.up * 100) + "% &middot; " + p.ops + " people &middot; lot " + p.batch; }
    if (U.phase === "walk" && U.reading && /^p\d$/.test(U.reading) && have(U.reading)) lab[+U.reading.charAt(1)] = L(+U.reading.charAt(1));
    if (U.phase === "draw" && U.focus != null && U.accepted.data[U.focus]) lab[U.focus] = L(U.focus);
    if (U.phase === "read" && U.showCap && READ[U.step] && READ[U.step].key === "cap") lab[curA.bottleneck] = "Can make " + fmt(curA.caps[curA.bottleneck]) + " a day<br>Demand " + fmt(VM.DEMAND);
    view.setDataLabels(lab);
  }
  function hasStocks() { return Object.keys(U.collected).some(function (k) { return k.charAt(0) === "s" && k.length === 2; }); }

  /* ---------- the dock: map, future map, run ---------- */
  function dockView(v) { Z = 1; var d = $("vm-dock"); d.setAttribute("data-view", v); $("vm-app").classList.toggle("mapfull", v === "map" && U.mode !== "free"); insets(v); $("vm-v-plant").setAttribute("aria-pressed", String(v === "plant")); $("vm-v-split").setAttribute("aria-pressed", String(v === "split")); $("vm-v-map").setAttribute("aria-pressed", String(v === "map")); }
  function setTab(t) { if (t !== U.tab) Z = 1; U.tab = t; ["cur", "fut", "run"].forEach(function (k) { var b = $("vm-t-" + k); b.setAttribute("aria-selected", String(k === t)); b.classList.toggle("on", k === t); }); drawDock(); }
  function futureState() { U.fut = VM.future(U.choices); return U.fut; }
  /* Future state and Run before the player has reached them: show a finished example, labelled as such, and a way back. Nothing of the player's own answers is touched. */
  function futLocked() { return !(U.phase === "design" || U.phase === "run" || U.phase === "done"); }
  function peekBar(what) { return '<div class="vm-peek"><span><b>Example, not your answer.</b> ' + what + '</span><button class="lf-btn" id="vm-peekback" type="button">Back to my step</button></div>'; }
  function peekBack() { var v = U.peekView; setTab("cur"); if (v && v !== $("vm-dock").getAttribute("data-view")) dockView(v); }
  function drawPeekFut(body) {
    var f = VM.future(VM.reference()), fa = VM.analyze(f);
    body.innerHTML = '<div class="vm-peekwrap">' + peekBar("A finished future-state map for this plant, drawn from one design that works. You will design your own at step 4.") + '<div class="vm-map" id="vm-svgwrap">' + MAP.render(f, fa, { reveal: { all: true }, future: true, showCap: true, mark: { bottleneck: fa.bottleneck } }) + "</div></div>"; zoom(Z);
    $("vm-peekback").addEventListener("click", peekBack);
  }
  function drawPeekRun(body) {
    var c = VM.simulate(VM.current(), 40, { disrupt: true }), f = VM.simulate(VM.future(VM.reference()), 40, { disrupt: true });
    function stock(r) { return f1(r.tail.ltDays); }
    body.innerHTML = '<div class="vm-peekwrap">' + peekBar("The run opens at step 5, after you have designed your future state. This is what it shows for the current plant and for one design that works, over 40 days.") + '<div class="vm-run" style="padding:18px"><table class="vm-tab"><thead><tr><th></th><th>Current plant</th><th>Example design</th></tr></thead><tbody><tr><th>Lead time in the last ten days</th><td>' + stock(c) + ' days</td><td>' + stock(f) + ' days</td></tr><tr><th>Shipped of what was ordered</th><td>' + Math.round(100 * c.tail.fill) + ' %</td><td>' + Math.round(100 * f.tail.fill) + ' %</td></tr></tbody></table><p class="vm-p">Your own run adds the day-by-day charts, the two breakdowns and the play button.</p></div></div>';
    $("vm-peekback").addEventListener("click", peekBack);
  }
  function drawDock() {
    if (U.mode === "free" && window.VMF) return window.VMF.drawDock();
    var body = $("vm-dockbody");
    if (U.tab === "fut" && futLocked()) { drawPeekFut(body); return; }
    if (U.tab === "run" && !U.runs) { drawPeekRun(body); return; }
    if (U.tab === "cur") {
      var o = { reveal: U.reveal, vals: { data: U.vals.data, stock: U.vals.stock.length ? U.vals.stock : null }, showCap: U.showCap, mark: { bottleneck: curA.bottleneck }, hl: U.hl || "" };
      if (U.phase === "design" || U.phase === "run" || U.phase === "done" || U.phase === "read") { o = { reveal: { all: true }, showCap: true, mark: { bottleneck: curA.bottleneck } }; }
      body.innerHTML = '<div class="vm-map" id="vm-svgwrap">' + MAP.render(cur, curA, o) + "</div>"; zoom(Z);
    } else if (U.tab === "fut") {
      var f = futureState(), fa = VM.analyze(f);
      body.innerHTML = '<div class="vm-map" id="vm-svgwrap">' + MAP.render(f, fa, { reveal: { all: true }, future: true, showCap: true, mark: { bottleneck: fa.bottleneck } }) + "</div>"; zoom(Z);
    } else { drawRun(); }
  }
  function mapBlob(cb) {
    var wrap = $("vm-svgwrap"); if (!wrap) return; var svg = wrap.querySelector("svg"); var s = new XMLSerializer().serializeToString(svg);
    var img = new Image(), url = URL.createObjectURL(new Blob([s], { type: "image/svg+xml" }));
    img.onload = function () { var c = document.createElement("canvas"); var vb = svg.viewBox.baseVal; c.width = Math.round(vb.width * 1.5); c.height = Math.round(vb.height * 1.5); var g = c.getContext("2d"); g.drawImage(img, 0, 0, c.width, c.height); URL.revokeObjectURL(url); c.toBlob(cb, "image/png"); };
    img.src = url;
  }

  function insets(v) { if (!view || !view.setInset) return; var w = window.innerWidth, h = $("vm-stage").clientHeight; if (w <= 900) { view.setInset(0, v === "split" ? h * 0.4 : 0); return; } view.setInset(v === "map" || $("vm-app").classList.contains("phide") ? 0 : $("vm-left").offsetWidth + 56, v === "split" ? h * 0.54 : 0); }
  window.addEventListener("resize", function () { insets($("vm-dock").getAttribute("data-view")); });
  /* ---------- left panel helpers ---------- */
  function progress() {
    var idx = PH_KEY.indexOf(U.phase === "intro" ? "walk" : U.phase);
    $("vm-prog").innerHTML = PHASES.map(function (n, i) { return '<li class="' + (U.phase !== "intro" && i < idx ? "past" : (U.phase !== "intro" && i === idx ? "on" : "")) + '"><b>' + (i + 1) + "</b>" + n + "</li>"; }).join("");
  }
  function panel(html) { if (U.mode !== "free" && ((U.tab === "fut" && futLocked()) || (U.tab === "run" && !U.runs))) peekBack(); $("vm-body").innerHTML = html; progress(); var h = $("vm-body").querySelector("h2"); }
  function opts(list, sel, fn) {
    return '<div class="vm-opts" role="group">' + list.map(function (o, i) { return '<button type="button" class="vm-opt' + (sel === i ? " picked" : "") + '" data-i="' + i + '">' + (o.icon ? ico(o.icon) : "") + "<span>" + o.t + (o.s ? "<small>" + o.s + "</small>" : "") + "</span></button>"; }).join("") + "</div>";
  }
  function bindOpts(fn) { Array.prototype.forEach.call($("vm-body").querySelectorAll(".vm-opt"), function (b) { b.addEventListener("click", function () { fn(+b.getAttribute("data-i"), b); }); }); }
  function btn(id, label, pri) { return '<button type="button" class="lf-btn' + (pri ? " pri" : "") + '" id="' + id + '">' + label + "</button>"; }
  function on(id, fn) { var e = $(id); if (e) e.addEventListener("click", fn); }

  /* ---------- phase: intro ---------- */
  function intro() {
    U.phase = "intro"; dockView("plant"); setTab("cur");
    panel('<h2 class="vm-h">Map a plant, then redesign it</h2>' +
      '<p class="vm-p">You are in <b>Prairie Seating</b>, a plant that makes steel-tube stacking chairs for one distributor. Orders are <b>' + fmt(VM.DEMAND) + ' chairs a day</b> and the plant keeps missing them.</p>' +
      '<p class="vm-p">You will <b>walk the floor</b> and collect the data, <b>draw the current-state map</b> from it, read what it says, <b>design a future state</b>, and then <b>run both plants for 40 days</b> to see lead time, stock and deliveries change.</p>' +
      '<p class="vm-p">One action at a time. The map, the 3D plant and every number come from the same data. It is an illustrative model, not a real plant. Choose a camera above the plant or tap a named station. Drag to orbit, scroll or pinch to zoom. For the guided walk, tap the numbered markers or use the checklist.</p>' +
      '<div class="vm-btns">' + btn("vm-go", "Start the walk", 1) + btn("vm-skipall", "I know VSM: show me the finished current map") + "</div>");
    on("vm-go", startWalk); on("vm-skipall", function () { VM.WALK.forEach(function (w) { U.collected[w.id] = true; }); fillAllDraw(); startRead(); });
    syncScene(); view && view.setHot([]); view && view.goto("all");
  }

  /* ---------- phase: walk ---------- */
  function startWalk() { U.phase = "walk"; dockView("plant"); setTab("cur"); walkPanel(); view && view.goto("all"); }
  function walkList() {
    return '<ul class="vm-clip">' + VM.WALK.map(function (w, i) { var d = have(w.id); return '<li class="' + (d ? "done" : "") + '"><b>' + (d ? "&#10003;" : i + 1) + "</b><span>" + esc(w.name) + '</span><button type="button" data-w="' + w.id + '" aria-label="' + (d ? "Look again at " : "Go to ") + esc(w.name) + '">' + (d ? "Again" : "Go") + "</button></li>"; }).join("") + "</ul>";
  }
  function hotList() { return VM.WALK.map(function (w) { return { id: w.id, at: w.at, text: w.name, done: have(w.id), active: U.reading === w.id }; }); }
  function walkPanel() {
    var n = collectedCount(), N = VM.WALK.length, h = '<div class="vm-step">Step 1 of 6 &middot; Walk the plant</div><h2 class="vm-h">Collect the data</h2>';
    if (U.reading) {
      var r = reading(U.reading), done = have(U.reading);
      h += '<div class="vm-rd"><h3>' + esc(r.title) + "</h3><dl>" + r.rows.map(function (x) { return "<dt>" + esc(x[0]) + "</dt><dd>" + esc(x[1]) + "</dd>"; }).join("") + "</dl><p>" + esc(r.note) + "</p>" + (done ? '<p><b>On the clipboard.</b></p>' : '<button type="button" class="lf-btn pri" id="vm-rec">Write it on the clipboard</button>') + "</div>";
    } else h += '<p class="vm-p">Click a numbered marker in the plant, or press <b>Go</b> below. At each point, write down what you see. Start at the shipping dock and walk upstream, or follow the product from the tube store. There are ' + N + " points.</p>";
    h += '<div class="vm-meter" aria-hidden="true"><i style="width:' + Math.round(100 * n / N) + '%"></i></div><p class="vm-p"><b>' + n + " of " + N + "</b> collected.</p>" + walkList();
    if (n === N) h += '<div class="vm-btns">' + btn("vm-todraw", "Draw the current-state map", 1) + "</div>";
    else h += '<div class="vm-btns">' + btn("vm-all", "Collect everything for me") + "</div>";
    panel(h);
    view && view.setHot(hotList(), openReading);
    Array.prototype.forEach.call($("vm-body").querySelectorAll(".vm-clip button"), function (b) { b.addEventListener("click", function () { openReading(b.getAttribute("data-w")); }); });
    on("vm-rec", function () { U.collected[U.reading] = true; announce("Recorded " + reading(U.reading).title); var next = nextUncollected(); U.reading = null; walkPanel(); syncScene(); if (next) { /* leave the camera where it is */ } });
    on("vm-todraw", startDraw); on("vm-all", function () { VM.WALK.forEach(function (w) { U.collected[w.id] = true; }); U.reading = null; walkPanel(); syncScene(); });
    syncScene();
  }
  function nextUncollected() { var w = VM.WALK.filter(function (x) { return !have(x.id); }); return w.length ? w[0].id : null; }
  function openReading(id) { U.reading = id; var w = VM.WALK.filter(function (x) { return x.id === id; })[0]; view && view.goto(w.at); walkPanel(); }

  /* ---------- phase: draw the current-state map ---------- */
  var DRAW = [
    { key: "cust", kind: "choose", q: "Which symbol shows the customer?", s: "Northline Furniture takes " + fmt(VM.DEMAND) + " chairs a day from the shipping dock.", opts: [{ icon: "factory", t: "Customer and supplier symbol", s: "A factory outline", ok: 1 }, { icon: "proc", t: "Process box", s: "Where work is done" }, { icon: "tri", t: "Inventory triangle", s: "Stock waiting" }, { icon: "truck", t: "Truck", s: "Shipment" }], why: "A factory outline is the customer or supplier symbol. The customer goes top right, with the daily demand under it.", apply: function () { U.reveal.cust = true; }, hl: "cust" },
    { key: "sup", kind: "confirm", q: "Place the supplier", s: "Steel tube comes from a tube mill by one truck a week. The supplier uses the same symbol and goes at the upstream end, top left.", btn: "Place the supplier", apply: function () { U.reveal.sup = true; }, hl: "sup" },
    { key: "ctrl", kind: "choose", q: "Which symbol is Production control?", s: "The office in the mezzanine plans for the whole plant.", opts: [{ icon: "proc", t: "Process box" }, { icon: "ctrl", t: "Production control box", s: "A box with a bar under it", ok: 1 }, { icon: "burst", t: "Kaizen burst", s: "An improvement idea" }, { icon: "super", t: "Supermarket" }], why: "Production control is its own box, drawn at the top between customer and supplier, because information flows through it.", apply: function () { U.reveal.ctrl = true; }, hl: "" },
    { key: "procs", kind: "choose", q: "Which symbol shows a process?", s: "Cut, bend, weld, coat, assemble: each is a place where one area works on the chair continuously.", opts: [{ icon: "proc", t: "Process box with a data box", s: "One box per area", ok: 1 }, { icon: "factory", t: "Customer and supplier symbol" }, { icon: "truck", t: "Truck" }, { icon: "fifo", t: "FIFO lane" }], why: "One process box for each area that works the product with its own cycle and its own stock behind it. The data goes in the box under it. Five boxes go left to right.", apply: function () { U.reveal.proc = [1, 1, 1, 1, 1]; }, hl: "" }
  ];
  for (var di = 0; di < 5; di++) DRAW.push({ key: "data" + di, kind: "data", i: di });
  DRAW.push({ key: "tri", kind: "choose", q: "Which symbol shows chairs waiting between processes?", s: "Pallets stand on the floor between every pair of areas, and in front of the saw and after assembly.", opts: [{ icon: "tri", t: "Inventory triangle", s: "A triangle with an I", ok: 1 }, { icon: "super", t: "Supermarket", s: "Stock with a pull signal" }, { icon: "fifo", t: "FIFO lane", s: "Capped lane in sequence" }, { icon: "kanban", t: "Withdrawal kanban" }], why: "Nothing limits these piles and nothing signals when to make more, so each pile is plain inventory, a triangle. Supermarkets and lanes come later, when you design the future state.", apply: function () { U.reveal.stock = [1, 1, 1, 1, 1, 1]; }, hl: "stock" });
  DRAW.push({ key: "qty", kind: "qty" });
  DRAW.push({ key: "push", kind: "choose", q: "Which arrow shows chairs moving on because the schedule says so?", s: "Each process finishes a lot and the lot moves to the next area. Nobody downstream asked for it.", opts: [{ icon: "push", t: "Push arrow", s: "Striped arrow", ok: 1 }, { icon: "kanban", t: "Withdrawal kanban" }, { icon: "fifo", t: "FIFO lane" }, { icon: "thin", t: "Information arrow" }], why: "A striped push arrow means the material moves on a schedule, not on a signal from the next process. Add the two trucks: tube comes in weekly and chairs leave daily.", apply: function () { U.reveal.flow = true; U.reveal.truck = true; }, hl: "" });
  DRAW.push({ key: "info", kind: "choose", q: "How does production control tell the plant what to make?", s: "You read this in the office. Pick the information flow to draw.", opts: [{ icon: "zig", t: "One weekly schedule sent to every process", s: "Forecast and orders in, schedule out", ok: 1 }, { icon: "thin", t: "One schedule to assembly only, the rest pull" }, { icon: "kanban", t: "Each process orders from the one before" }], why: "Every process gets its own schedule, so they run to a plan and not to what the next process needs. The customer's forecast and orders arrive electronically.", apply: function () { U.reveal.info = true; }, hl: "" });
  DRAW.push({ key: "time", kind: "time" });
  DRAW.push({ key: "done", kind: "finish" });

  function startDraw() { U.phase = "draw"; U.step = U.step || 0; dockView("split"); setTab("cur"); view && view.setHot([]); drawStep(); view && view.goto("all"); }
  function fillAllDraw() { DRAW.forEach(function (d) { if (d.apply) d.apply(); }); U.reveal = { cust: 1, sup: 1, ctrl: 1, proc: [1, 1, 1, 1, 1], data: [1, 1, 1, 1, 1], stock: [1, 1, 1, 1, 1, 1], flow: 1, truck: 1, info: 1, time: 1 }; U.accepted.data = [1, 1, 1, 1, 1]; U.accepted.stock = true; U.vals.data = []; U.vals.stock = []; U.step = DRAW.length - 1; }
  function procIds() { return ["p0", "p1", "p2", "p3", "p4"]; }
  function drawStep() {
    var d = DRAW[U.step], n = DRAW.length - 1, _f = (U.focus = d.kind === "data" ? d.i : null), head = '<div class="vm-step">Step 2 of 6 &middot; Draw the current state &middot; ' + (U.step + 1) + " of " + n + "</div>";
    U.hl = d.hl || "";
    if (d.kind === "choose") {
      var done = U.answered[d.key];
      panel(head + '<h2 class="vm-h">' + esc(d.q) + '</h2><p class="vm-p">' + esc(d.s) + "</p>" + opts(d.opts) + '<div id="vm-fb"></div><div class="vm-btns">' + btn("vm-skip", "Place it for me") + "</div>");
      bindOpts(function (i, b) { var o = d.opts[i]; if (o.ok) { U.answered[d.key] = true; d.apply && d.apply(); Array.prototype.forEach.call($("vm-body").querySelectorAll(".vm-opt"), function (x) { x.disabled = true; }); b.classList.add("good"); $("vm-fb").innerHTML = '<div class="vm-fb"><p><b>Yes.</b> ' + esc(d.why) + '</p></div><div class="vm-btns">' + btn("vm-next", "Next", 1) + "</div>"; on("vm-next", nextStep); drawDock(); syncScene(); var nb = $("vm-next"); nb && nb.focus(); } else { b.classList.add("bad"); b.disabled = true; $("vm-fb").innerHTML = '<div class="vm-fb bad"><p>Not that one. ' + esc(o.t) + " is a different symbol. Look at the shapes again and read what the plant is doing.</p></div>"; } });
      on("vm-skip", function () { d.apply && d.apply(); U.answered[d.key] = true; nextStep(); });
    } else if (d.kind === "confirm") {
      panel(head + '<h2 class="vm-h">' + esc(d.q) + '</h2><p class="vm-p">' + esc(d.s) + '</p><div class="vm-btns">' + btn("vm-ok", d.btn, 1) + "</div>"); on("vm-ok", function () { d.apply(); nextStep(); });
    } else if (d.kind === "data") { dataStep(d, head); }
    else if (d.kind === "qty") { qtyStep(head); }
    else if (d.kind === "time") { timeStep(head); }
    else if (d.kind === "finish") { drawDone(); return; }
    drawDock(); syncScene();
    if (d.kind === "data") view && view.goto("p" + d.i); else if (d.key === "cust") view && view.goto("ship"); else if (d.key === "ctrl") view && view.goto("office"); else if (d.key === "tri" || d.key === "qty") view && view.goto("all");
  }
  function nextStep() { U.step++; drawStep(); announce("Next step"); }
  function dataStep(d, head) {
    var i = d.i, p = VM.PROCS[i], got = have("p" + i), v = U.vals.data[i] || {};
    var rows = [["ct", "Cycle time (C/T)", "seconds per chair"], ["co", "Changeover (C/O)", "seconds"], ["up", "Uptime", "percent"], ["ops", "Operators", "people"], ["batch", "Lot size", "chairs per run"]];
    var h = head + '<h2 class="vm-h">Data box: ' + esc(p.name) + "</h2>";
    if (!got) h += '<div class="vm-fb warn"><p>You have not collected this process on the walk. Go back to the plant and record it, or press the button below.</p></div><div class="vm-btns">' + btn("vm-back", "Back to the walk") + btn("vm-fillrec", "Collect it for me", 1) + "</div>";
    else {
      h += '<p class="vm-p">Type what is on your clipboard into the data box. The map and the 3D plant both show it once it is right.</p><div class="vm-form">' + rows.map(function (r) { return '<label for="vd-' + r[0] + '">' + r[1] + "<small>" + r[2] + '</small></label><input class="vm-in" id="vd-' + r[0] + '" inputmode="numeric" autocomplete="off" value="' + (v[r[0]] == null ? "" : esc(v[r[0]])) + '">'; }).join("") + '</div><div id="vm-fb"></div><div class="vm-btns">' + btn("vm-chk", "Check the box", 1) + btn("vm-fill", "Fill it from my notes") + "</div>";
    }
    panel(h);
    on("vm-back", function () { U.phase = "walk"; U.reading = "p" + i; walkPanel(); view && view.goto("p" + i); });
    on("vm-fillrec", function () { U.collected["p" + i] = true; drawStep(); });
    var truth = { ct: p.ct, co: p.co, up: Math.round(p.up * 100), ops: p.ops, batch: p.batch };
    function read() { var o = {}; rows.forEach(function (r) { var e = $("vd-" + r[0]); o[r[0]] = e ? e.value.replace(/[, ]/g, "") : ""; }); return o; }
    function finish() { U.accepted.data[i] = true; U.reveal.data[i] = 1; U.vals.data[i] = truth; announce("Data box " + p.name + " is correct"); $("vm-fb").innerHTML = '<div class="vm-fb"><p><b>That matches the clipboard.</b> ' + (i === 2 ? "Weld has the longest cycle in the plant and an uptime of 85%. Keep that in mind." : (i === 3 ? "A colour change takes 45 minutes, so coating runs long lots." : (i === 0 ? "Tube cut is fast, with a 20 minute changeover." : "The lot size and the changeover go together: look at them again when you read the map."))) + '</p></div><div class="vm-btns">' + btn("vm-next", "Next", 1) + "</div>"; on("vm-next", nextStep); drawDock(); syncScene(); var nb = $("vm-next"); nb && nb.focus(); Array.prototype.forEach.call($("vm-body").querySelectorAll(".vm-in"), function (x) { x.classList.add("good"); x.disabled = true; }); }
    on("vm-chk", function () { var o = read(), bad = []; rows.forEach(function (r) { var e = $("vd-" + r[0]); var ok = String(truth[r[0]]) === o[r[0]]; e.classList.toggle("bad", !ok); e.classList.toggle("good", ok); if (!ok) bad.push(r[1]); }); if (!bad.length) finish(); else $("vm-fb").innerHTML = '<div class="vm-fb bad"><p>Check: ' + bad.join(", ") + ". Compare with the clipboard card from the walk (press Again beside the point on the walk list if you need it).</p></div>"; });
    on("vm-fill", function () { rows.forEach(function (r) { $("vd-" + r[0]).value = truth[r[0]]; }); finish(); });
  }
  function qtyStep(head) {
    var h = head + '<h2 class="vm-h">How much is waiting at each stock point?</h2><p class="vm-p">Chairs in stock = pallets counted &times; ' + VM.PALLET + '. Enter the six counts from your clipboard. The days under each triangle are the stock divided by ' + fmt(VM.DEMAND) + " chairs a day.</p>";
    h += '<div class="vm-form">' + VM.STOCKS.map(function (s, k) { var got = have("s" + k); return '<label for="vq-' + k + '">' + esc(s.name) + "<small>" + (got ? "chairs" : "not collected yet") + '</small></label><input class="vm-in" id="vq-' + k + '" inputmode="numeric" autocomplete="off"' + (got ? "" : " disabled") + ">"; }).join("") + '</div><div id="vm-fb"></div><div class="vm-btns">' + btn("vm-chk", "Check the counts", 1) + btn("vm-fill", "Fill from my notes") + "</div>";
    panel(h);
    function finish() { U.accepted.stock = true; U.vals.stock = VM.STOCKS.map(function (s) { return s.qty; }); $("vm-fb").innerHTML = '<div class="vm-fb"><p><b>Counts match.</b> ' + fmt(VM.STOCKS.reduce(function (a, s) { return a + s.qty; }, 0)) + " chairs are sitting in the plant, " + f1(VM.STOCKS.reduce(function (a, s) { return a + s.qty; }, 0) / VM.DEMAND) + ' days of demand.</p></div><div class="vm-btns">' + btn("vm-next", "Next", 1) + "</div>"; on("vm-next", nextStep); Array.prototype.forEach.call($("vm-body").querySelectorAll(".vm-in"), function (x) { x.classList.add("good"); x.disabled = true; }); drawDock(); syncScene(); }
    on("vm-chk", function () { var bad = []; VM.STOCKS.forEach(function (s, k) { var e = $("vq-" + k); if (e.disabled) { bad.push(s.name + " (collect it first)"); return; } var ok = e.value.replace(/[, ]/g, "") === String(s.qty); e.classList.toggle("bad", !ok); e.classList.toggle("good", ok); if (!ok) bad.push(s.name); }); if (!bad.length) finish(); else $("vm-fb").innerHTML = '<div class="vm-fb bad"><p>Check: ' + bad.join(", ") + ".</p></div>"; });
    on("vm-fill", function () { VM.STOCKS.forEach(function (s, k) { $("vq-" + k).value = s.qty; U.collected["s" + k] = true; }); finish(); });
  }
  function timeStep(head) {
    var days = curA.waitDays;
    var h = head + '<h2 class="vm-h">Add up the timeline</h2><p class="vm-p">The ladder along the bottom has a step up for each wait and a step down for each process. Add the waits in days (the number under each triangle) and the cycle times in seconds.</p>' +
      '<div class="vm-form"><label for="vt-lt">Total lead time<small>days waiting, plus the process time</small></label><input class="vm-in" id="vt-lt" inputmode="decimal" autocomplete="off"><label for="vt-pt">Total process time<small>seconds</small></label><input class="vm-in" id="vt-pt" inputmode="numeric" autocomplete="off"></div><div id="vm-fb"></div><div class="vm-btns">' + btn("vm-chk", "Check", 1) + btn("vm-fill", "Show me the totals") + "</div>";
    panel(h);
    function finish() { U.reveal.time = 1; $("vm-fb").innerHTML = '<div class="vm-fb"><p><b>Lead time ' + f1(curA.ltDays) + " days, process time " + curA.ptSec + " s.</b> Only " + (curA.vaPct < 1 ? curA.vaPct.toFixed(2) : f1(curA.vaPct)) + '% of the time a chair is in the plant is spent being worked on. The map is complete.</p></div><div class="vm-btns">' + btn("vm-next", "Read the map", 1) + "</div>"; on("vm-next", function () { U.step = DRAW.length - 1; drawStep(); }); drawDock(); }
    on("vm-chk", function () { var lt = parseFloat($("vt-lt").value), pt = parseInt($("vt-pt").value, 10); var ok1 = Math.abs(lt - curA.ltDays) <= 0.15, ok2 = Math.abs(pt - curA.ptSec) <= 1; $("vt-lt").classList.toggle("bad", !ok1); $("vt-pt").classList.toggle("bad", !ok2); if (ok1 && ok2) finish(); else $("vm-fb").innerHTML = '<div class="vm-fb bad"><p>' + (!ok2 ? "Process time is the sum of the five cycle times: " + VM.PROCS.map(function (p) { return p.ct; }).join(" + ") + ". " : "") + (!ok1 ? "Lead time is the sum of the six waits (" + curA.stockDays.map(f1).join(" + ") + ") plus the process time, which is a tiny fraction of a day." : "") + "</p></div>"; });
    on("vm-fill", function () { $("vt-lt").value = f1(curA.ltDays); $("vt-pt").value = curA.ptSec; finish(); });
    U.reveal.time = 0;
  }
  function drawDone() { startRead(); }

  /* ---------- phase: read the map ---------- */
  var READ = [
    { key: "takt", q: "What is the takt time?", s: "Available time per day divided by customer demand per day. Two shifts of 7.5 productive hours is " + fmt(VM.AVAIL) + " seconds.", opts: [{ t: f1(curA.takt) + " seconds", ok: 1 }, { t: "58.7 seconds" }, { t: "25.7 seconds" }], why: fmt(VM.AVAIL) + " seconds \u00f7 " + fmt(VM.DEMAND) + " chairs = " + f1(curA.takt) + " seconds. To ship what is ordered, a chair has to leave the last process every " + f1(curA.takt) + " seconds." },
    { key: "cap", q: "Which process cannot make " + fmt(VM.DEMAND) + " chairs a day?", s: "The data box now shows what each process can make in a day: available time \u00d7 uptime \u00f7 (cycle time + changeover spread over the lot).", opts: VM.PROCS.map(function (p, i) { return { t: p.name + " (" + fmt(curA.caps[i]) + " a day)", ok: i === curA.bottleneck ? 1 : 0 }; }), why: "Weld: 48 s plus 900 s of changeover over a lot of 200 is 52.5 s per chair, and at 85% uptime that is 874 chairs a day. Every other process can make more than demand. The weld cell sets what the plant can ship, whatever else is done around it.", pre: function () { U.showCap = true; } },
    { key: "va", q: "Where does most of the 8.8 days go?", s: "Look at the ladder at the bottom of the map.", opts: [{ t: "Waiting in stock between processes", ok: 1 }, { t: "Cycle times at the five processes" }, { t: "Changeovers" }], why: "Process time is " + curA.ptSec + " seconds. The rest is chairs sitting in piles. The longest wait is the pile in front of the weld cell, which is the bottleneck. It is not a coincidence: the schedule keeps releasing work to the process before weld." }
  ];
  function startRead() { U.phase = "read"; U.step = 0; U.showCap = false; dockView("split"); setTab("cur"); view && view.goto("all"); readStep(); }
  function readStep() {
    var d = READ[U.step]; if (!d) { startDesign(); return; }
    d.pre && d.pre();
    panel('<div class="vm-step">Step 3 of 6 &middot; Read the map &middot; ' + (U.step + 1) + " of " + READ.length + '</div><h2 class="vm-h">' + esc(d.q) + '</h2><p class="vm-p">' + esc(d.s) + "</p>" + opts(d.opts) + '<div id="vm-fb"></div>');
    bindOpts(function (i, b) { var o = d.opts[i]; if (o.ok) { Array.prototype.forEach.call($("vm-body").querySelectorAll(".vm-opt"), function (x) { x.disabled = true; }); b.classList.add("good"); $("vm-fb").innerHTML = '<div class="vm-fb"><p><b>Right.</b> ' + esc(d.why) + '</p></div><div class="vm-btns">' + btn("vm-next", U.step === READ.length - 1 ? "Design the future state" : "Next", 1) + "</div>"; on("vm-next", function () { U.step++; readStep(); }); if (d.key === "cap") view && view.goto("p2"); } else { b.classList.add("bad"); b.disabled = true; $("vm-fb").innerHTML = '<div class="vm-fb bad"><p>Not that one. Check the numbers on the map again.</p></div>'; } });
    drawDock(); syncScene();
  }

  /* ---------- phase: design the future state ---------- */
  var FUT = [
    { key: "fg", t: "Finished chairs: a supermarket, or build to the truck?", s: "Customer orders vary by day (" + VM.WEEK.join(", ") + "). A supermarket of finished chairs is refilled from assembly by kanban. Building directly to the truck keeps a small lane only.", kind: "one", opts: [{ t: "Finished-chairs supermarket, pulled by shipping", s: "Sized on the level of the mix in step 5", v: "super" }, { t: "Build to the truck, small lane only", s: "Max " + VM.MAXQ.direct + " chairs", v: "direct" }, { t: "Keep the current pile", s: "Pushed from assembly with no limit", v: "push" }], get: function (c) { return c.fg; }, set: function (c, v) { c.fg = v; } },
    { key: "flow", t: "Where can chairs flow in a lane, in sequence?", s: "A FIFO lane holds a few containers and the process behind it stops when it is full. Choose the links where the next process can take chairs as they come.", kind: "multi", opts: [{ t: "Cut to bend: a cell", s: "Lane of " + VM.MAXQ.cb + ", lots of " + VM.CONT.cb, v: "cb" }, { t: "Bend to weld", s: "Lane of " + VM.MAXQ.bw + ", lots of " + VM.CONT.bw, v: "bw" }, { t: "Coat to assembly", s: "Lane of " + VM.MAXQ.ca + ", lots of " + VM.CONT.ca, v: "ca" }], get: function (c, v) { return !!c.flow[v]; }, set: function (c, v, on2) { c.flow[v] = on2; } },
    { key: "sup", t: "Where do you need a supermarket?", s: "Where a process serves more than one customer or has to run in lots (a long changeover, or a supplier that comes by truck) a supermarket with kanban is the way to pull. Weld to coat is one: coating runs by colour. Coat to assembly is the other: assembly needs a mix of colours, and a lane gives them in the order they were coated.", kind: "multi", opts: [{ t: "After weld, before powder coat", s: "Max " + VM.MAXQ.wc + " frames, containers of " + VM.CONT.wc, v: "wc" }, { t: "After powder coat, before assembly", s: "Max " + VM.MAXQ.cas + " chairs, containers of " + VM.CONT.ca + ". Assembly withdraws, coat refills", v: "ca" }, { t: "Tube store, with a truck every day", s: "Daily delivery, about half a day of tube", v: "raw" }], get: function (c, v) { return !!c.sup[v]; }, set: function (c, v, on2) { c.sup[v] = on2; } },
    { key: "pace", t: "Where is the one point you schedule?", s: "The pacemaker is the single process that gets the schedule. Everything downstream of it flows in sequence. Everything upstream is pulled by kanban.", kind: "one", opts: [{ t: "Tube cut", v: 0 }, { t: "Tube bend", v: 1 }, { t: "Weld", v: 2 }, { t: "Powder coat", v: 3 }, { t: "Assemble and pack", s: "Closest to the customer", v: 4 }, { t: "No one point: keep the weekly schedule to every process", v: null }], get: function (c) { return c.pace; }, set: function (c, v) { c.pace = v; } },
    { key: "level", t: "How will you level the mix at the pacemaker?", s: "Release small, regular amounts instead of one big lot. The pitch is takt time times the pack-out quantity. A smaller pitch needs a quicker changeover at assembly.", kind: "pitch" },
    { key: "imp", t: "Which process improvements does the design need?", s: "Look at the future map and at the 'can make' number on each box. A pull system on a process that cannot keep up with takt does not fix the plant.", kind: "multi", opts: [{ t: "Quick changeover: cut and bend", s: "Cut 20 min to 5 min, bend 30 min to 7.5 min", v: "smed_cb" }, { t: "Quick changeover: weld jigs", s: "15 min to 90 seconds", v: "smed_weld" }, { t: "Quick changeover: powder coat colours", s: "45 min to 15 min", v: "smed_coat" }, { t: "Quick changeover: pack-out at assembly", s: "5 min to 1 min", v: "smed_assy" }, { t: "Standard work at weld", s: "Cycle 48 s to 45 s", v: "std_weld" }, { t: "Planned care of the weld fixtures", s: "Uptime 85% to 94%", v: "tpm_weld" }, { t: "Add a second weld fixture", s: "Cycle about 26 s, five operators instead of three", v: "weld2" }], get: function (c, v) { return !!c.imp[v]; }, set: function (c, v, on2) { c.imp[v] = on2; } }
  ];
  function startDesign() { U.phase = "design"; U.step = 0; U.plant = "fut"; U.showCap = true; dockView("split"); setTab("fut"); designStep(); view && view.goto("all"); }
  function liveFut() { var f = futureState(), A = VM.analyze(f), s = ""; s += '<div class="vm-live"><span>Lead time</span><b>' + f1(A.ltDays) + " days <small>(now " + f1(curA.ltDays) + ")</small></b><span>Weld can make</span><b class=\"" + (A.caps[2] >= VM.DEMAND ? "good" : "bad") + '">' + fmt(A.caps[2]) + " a day</b><span>Slowest process</span><b class=\"" + (A.caps[A.bottleneck] >= VM.DEMAND ? "good" : "bad") + '">' + esc(f.procs[A.bottleneck].name) + " " + fmt(A.caps[A.bottleneck]) + "</b></div>"; return s; }
  function designStep() {
    var d = FUT[U.step]; if (!d) { checkDesign(); return; }
    var head = '<div class="vm-step">Step 4 of 6 &middot; Design the future state &middot; ' + (U.step + 1) + " of " + FUT.length + '</div><h2 class="vm-h">' + esc(d.t) + '</h2><p class="vm-p">' + esc(d.s) + "</p>", h = head, c = U.choices;
    if (d.kind === "one") h += opts(d.opts.map(function (o) { return { t: o.t, s: o.s }; }), d.opts.findIndex ? d.opts.findIndex(function (o) { return o.v === d.get(c); }) : -1);
    else if (d.kind === "multi") h += '<div class="vm-opts">' + d.opts.map(function (o, i) { return '<button type="button" class="vm-chk" role="checkbox" aria-checked="' + d.get(c, o.v) + '" data-i="' + i + '"><i>' + (d.get(c, o.v) ? "&#10003;" : "") + "</i><span>" + o.t + (o.s ? "<small>" + o.s + "</small>" : "") + "</span></button>"; }).join("") + "</div>";
    else if (d.kind === "pitch") {
      h += '<button type="button" class="vm-chk" role="checkbox" aria-checked="' + c.level + '" id="vm-lvl"><i>' + (c.level ? "&#10003;" : "") + "</i><span>Level the mix with a load-levelling box<small>Withdraw a fixed pitch at assembly in a repeating mix</small></span></button>";
      h += '<div class="vm-opts" id="vm-pitch">' + [20, 50, 100].map(function (p) { return '<button type="button" class="vm-opt' + (c.level && c.pitch === p ? " picked" : "") + '" data-p="' + p + '"' + (c.level ? "" : " disabled") + "><span>Pack-out of " + p + " chairs: pitch " + f1(p * curA.takt / 60) + " min<small>takt " + f1(curA.takt) + " s &times; " + p + "</small></span></button>"; }).join("") + "</div>";
    }
    h += liveFut() + '<div class="vm-btns">' + (U.step > 0 ? btn("vm-prev", "Back") : "") + btn("vm-next", U.step === FUT.length - 1 ? "Check my design" : "Next", 1) + (U.step === 0 ? btn("vm-ref", "Show me one that works") : "") + "</div>";
    panel(h);
    if (d.kind === "one") bindOpts(function (i) { d.set(U.choices, d.opts[i].v); designStep(); });
    else if (d.kind === "multi") Array.prototype.forEach.call($("vm-body").querySelectorAll(".vm-chk"), function (b) { b.addEventListener("click", function () { var o = d.opts[+b.getAttribute("data-i")]; d.set(U.choices, o.v, !d.get(U.choices, o.v)); designStep(); var nb = $("vm-body").querySelectorAll(".vm-chk")[+b.getAttribute("data-i")]; nb && nb.focus(); }); });
    else if (d.kind === "pitch") { on("vm-lvl", function () { U.choices.level = !U.choices.level; if (U.choices.level && ![20, 50, 100].includes(U.choices.pitch)) U.choices.pitch = 50; if (!U.choices.level) U.choices.pitch = 100; designStep(); $("vm-lvl").focus(); }); Array.prototype.forEach.call($("vm-pitch").querySelectorAll(".vm-opt"), function (b) { b.addEventListener("click", function () { U.choices.pitch = +b.getAttribute("data-p"); designStep(); }); }); }
    on("vm-next", function () { U.step++; designStep(); }); on("vm-prev", function () { U.step--; designStep(); });
    on("vm-ref", function () { U.choices = VM.reference(); U.step = FUT.length - 1; designStep(); announce("A working design is loaded. Change anything you like."); });
    setTab("fut"); syncScene();
  }
  function checkDesign() {
    var f = futureState(), r = VM.simulate(f, 40, { disrupt: U.disrupt }), ms = VM.diagnose(f, r), A = VM.analyze(f);
    var h = '<div class="vm-step">Step 4 of 6 &middot; Design the future state</div><h2 class="vm-h">Your future state on paper</h2>' + liveFut();
    if (ms.length) h += ms.map(function (m) { return '<div class="vm-fb ' + (m.k === "bad" ? "bad" : "warn") + '"><p>' + esc(m.t) + "</p></div>"; }).join(""); else h += '<div class="vm-fb"><p><b>Nothing the model flags.</b> Every process can make demand, and a pull or a lane limits the stock behind each one. Run it to find out what you have not thought of.</p></div>';
    h += '<div class="vm-btns">' + btn("vm-prev", "Change the design") + btn("vm-run", "Run both plants for 40 days", 1) + "</div>";
    panel(h); on("vm-prev", function () { U.step = FUT.length - 1; designStep(); }); on("vm-run", startRun); setTab("fut");
  }

  /* ---------- phase: run ---------- */
  var SPEEDS = [0.5, 1, 2, 4];
  function startRun() {
    U.phase = "run"; var f = futureState(); U.runs = { cur: VM.simulate(cur, 40, { disrupt: U.disrupt }), fut: VM.simulate(f, 40, { disrupt: U.disrupt }) }; U.runs.curA = curA; U.runs.futA = VM.analyze(f); U.diag = VM.diagnose(f, U.runs.fut);
    U.hour = 0; U.playing = false; U.plant = "cur"; dockView("split"); setTab("run"); runPanel(); runFrame(0); view && view.goto("all");
  }
  function snap(which, hour) { var R = U.runs[which], k = Math.max(0, Math.min(R.hourly.length - 1, Math.floor(hour))); return R.hourly[k]; }
  function curRun() { return U.plant === "fut" ? U.runs.fut : U.runs.cur; }
  function runPanel() {
    var day = Math.min(39, Math.floor(U.hour / 15)), R = U.runs, ev = VM.EVENTS.filter(function (e) { return U.disrupt && e.day === day; })[0];
    var h = '<div class="vm-step">Step 5 of 6 &middot; Run the plants</div><h2 class="vm-h">Day <span id="vm-day">' + (day + 1) + '</span> of 40</h2><p class="vm-p">The plant on the floor is the <b>' + (U.plant === "fut" ? "future state" : "current state") + "</b>. Switch plants to watch the other one. Both start from today's stock and run on the same orders.</p>";
    h += '<div class="vm-btns">' + btn("vm-play", U.playing ? "Pause" : "Play", 1) + btn("vm-rest", "Restart") + '<button type="button" class="lf-btn" id="vm-pl-cur" aria-pressed="' + (U.plant === "cur") + '">Current plant</button><button type="button" class="lf-btn" id="vm-pl-fut" aria-pressed="' + (U.plant === "fut") + '">Future plant</button></div>';
    h += '<label class="vm-p" for="vm-day-r" style="display:block">Day</label><input type="range" id="vm-day-r" min="0" max="599" value="' + Math.floor(U.hour) + '" style="width:100%;accent-color:#c9a961" aria-label="Day of the run">';
    h += '<div class="vm-btns">' + SPEEDS.map(function (s) { return '<button type="button" class="lf-btn" data-sp="' + s + '" aria-pressed="' + (U.speed === s) + '">' + s + "x</button>"; }).join("") + "</div>";
    h += '<button type="button" class="vm-chk" role="checkbox" aria-checked="' + U.disrupt + '" id="vm-dis"><i>' + (U.disrupt ? "&#10003;" : "") + "</i><span>Include two breakdowns<small>Day 10: weld robot down for 4 hours. Day 22: powder coat oven down for 3 hours.</small></span></button>";
    h += '<div id="vm-evt" class="vm-fb warn" ' + (ev ? "" : "hidden") + ">" + (ev ? "<p><b>Day " + (day + 1) + ":</b> " + esc(ev.text) + ".</p>" : "") + '</div><div class="vm-btns">' + btn("vm-prev", "Back to the design") + btn("vm-fin", "See the review", 1) + "</div>";
    panel(h);
    on("vm-play", function () { U.playing = !U.playing; if (U.playing && U.hour >= 599) U.hour = 0; $("vm-play").textContent = U.playing ? "Pause" : "Play"; });
    on("vm-rest", function () { U.hour = 0; U.playing = true; runPanel(); });
    on("vm-pl-cur", function () { U.plant = "cur"; runPanel(); runFrame(0); }); on("vm-pl-fut", function () { U.plant = "fut"; runPanel(); runFrame(0); });
    $("vm-day-r").addEventListener("input", function (e) { U.hour = +e.target.value; U.playing = false; var pb = $("vm-play"); if (pb) pb.textContent = "Play"; runFrame(0); });
    Array.prototype.forEach.call($("vm-body").querySelectorAll("[data-sp]"), function (b) { b.addEventListener("click", function () { U.speed = +b.getAttribute("data-sp"); runPanel(); }); });
    on("vm-dis", function () { U.disrupt = !U.disrupt; startRunKeep(); });
    on("vm-prev", function () { U.phase = "design"; U.playing = false; U.plant = "fut"; U.step = FUT.length - 1; dockView("split"); setTab("fut"); designStep(); });
    on("vm-fin", function () { U.playing = false; U.hour = 599; runFrame(0); startReview(); });
  }
  function startRunKeep() { var h = U.hour, p = U.plant; startRun(); U.hour = h; U.plant = p; runPanel(); runFrame(0); }
  function runFrame(dt) {
    if (U.phase !== "run") return;
    if (U.playing) { U.hour += dt * 6 * U.speed; if (U.hour >= 599) { U.hour = 599; U.playing = false; var pb = $("vm-play"); if (pb) pb.textContent = "Play"; announce("Run finished. Open the review."); } }
    var run = curRun(), which = U.plant === "fut" ? "fut" : "cur", s = snap(which, U.hour), day = Math.min(39, Math.floor(U.hour / 15)), st = which === "fut" ? U.fut : cur;
    var dd = run.daily[day], rate = dd.prod.map(function (q, i) { return Math.min(1, q / VM.cap(st.procs[i])); });
    var status = rate.map(function (r, i) { var down = U.disrupt && VM.EVENTS.some(function (e) { return e.day === day && e.proc === i && (U.hour % 15) >= e.from && (U.hour % 15) < e.from + e.hours; }); return down ? "r" : (r < 0.35 ? "a" : "g"); });
    if (view) { view.setStock(s.st); view.setRun({ rate: rate, status: status, day: day, playing: U.playing, speed: U.speed }); }
    var de = $("vm-day"); if (de) { var nd = String(day + 1); if (de.textContent !== nd) { de.textContent = nd; var ev = VM.EVENTS.filter(function (e) { return U.disrupt && e.day === day; })[0], eb = $("vm-evt"); if (eb) { eb.hidden = !ev; eb.innerHTML = ev ? "<p><b>Day " + (day + 1) + ":</b> " + esc(ev.text) + ".</p>" : ""; } } }
    var sl = $("vm-day-r"); if (sl && U.playing) sl.value = Math.floor(U.hour);
    var cu = $("vm-cursor"); if (cu) { var x = 60 + (U.hour / 599) * (CH.W - 80); cu.setAttribute("x1", x); cu.setAttribute("x2", x); }
    var rd = $("vm-readout"); if (rd) rd.innerHTML = readout(s, dd);
  }
  function readout(s, dd) { var tot = s.st.reduce(function (a, q) { return a + q; }, 0); return "In the plant now: <b>" + fmt(tot) + "</b> chairs (finished: " + fmt(s.st[5]) + "). Shipped today so far: <b>" + fmt(dd.shipped) + "</b> of " + fmt(dd.dem) + " ordered."; }
  var CH = { W: 560, H: 150 };
  function lineChart(title, series, ymax, fmtY, cursor) {
    var W = CH.W, H = CH.H, L = 60, R = 20, T = 20, B = 24, b = '<svg class="vm-ch" viewBox="0 0 ' + W + " " + H + '" role="img" aria-label="' + esc(title) + '">';
    b += '<rect width="' + W + '" height="' + H + '" fill="#14181c"/><text x="' + L + '" y="13" fill="#d6cfc3" font-size="11" font-weight="600" font-family="IBM Plex Sans,Arial">' + esc(title) + "</text>";
    for (var g = 0; g <= 4; g++) { var y = T + (H - T - B) * (1 - g / 4); b += '<line x1="' + L + '" y1="' + y + '" x2="' + (W - R) + '" y2="' + y + '" stroke="#2c2f33"/><text x="' + (L - 6) + '" y="' + (y + 3) + '" text-anchor="end" fill="#a9a298" font-size="9.5" font-family="IBM Plex Sans,Arial">' + fmtY(ymax * g / 4) + "</text>"; }
    [0, 10, 20, 30, 40].forEach(function (d) { var x = L + (W - L - R) * d / 40; b += '<text x="' + x + '" y="' + (H - 8) + '" text-anchor="middle" fill="#a9a298" font-size="9.5" font-family="IBM Plex Sans,Arial">' + d + "</text>"; });
    VM.EVENTS.forEach(function (e) { if (!U.disrupt) return; var x = L + (W - L - R) * (e.day + 0.4) / 40; b += '<line x1="' + x + '" y1="' + T + '" x2="' + x + '" y2="' + (H - B) + '" stroke="#e0705a" stroke-dasharray="2 3"/>'; });
    series.forEach(function (s) { var seg = []; function flush() { if (!seg.length) return; b += '<polyline points="' + seg.join(" ") + '" fill="none" stroke="' + s.c + '" stroke-width="2"/>'; if (seg.length === 1) { var xy=seg[0].split(","); b += '<circle cx="' + xy[0] + '" cy="' + xy[1] + '" r="2.5" fill="' + s.c + '"/>'; } seg=[]; } s.v.forEach(function (v, i) { if (v == null || !isFinite(v)) { flush(); return; } seg.push((L + (W - L - R) * ((i+1) / s.v.length)).toFixed(1) + "," + (T + (H - T - B) * (1 - Math.min(1, v / ymax))).toFixed(1)); }); flush(); });
    if (cursor) b += '<line id="vm-cursor" x1="' + L + '" y1="' + T + '" x2="' + L + '" y2="' + (H - B) + '" stroke="#e3b341" stroke-width="1.5"/>';
    return b + "</svg>";
  }
  function drawRun() {
    var body = $("vm-dockbody"); if (!U.runs) { body.innerHTML = '<div class="vm-run"><p class="vm-p">Run the plants to see the charts.</p></div>'; return; }
    var R = U.runs, c = R.cur, f = R.fut;
    var stockC = c.daily.map(function (d) { return d.st.reduce(function (a, q) { return a + q; }, 0); }), stockF = f.daily.map(function (d) { return d.st.reduce(function (a, q) { return a + q; }, 0); });
    var ymax = Math.max(500, Math.ceil(Math.max.apply(null, stockC.concat(stockF)) / 5000) * 5000);
    var fillC = c.daily.map(function (d) { return d.dem > 0 ? 100 * d.onTime / d.dem : null; }), fillF = f.daily.map(function (d) { return d.dem > 0 ? 100 * d.onTime / d.dem : null; });
    body.innerHTML = '<div class="vm-run"><div>' + lineChart("Stock in the plant, by day (all stock points)", [{ v: stockC, c: "#e0705a" }, { v: stockF, c: "#7fd09c" }], ymax, function (v) { return fmt(v); }, U.mode !== "free") + '<p class="vm-key"><i style="background:#e0705a"></i>Current plant<i style="background:#7fd09c"></i>Future plant <i style="background:#e3b341"></i>Today</p>' + lineChart("Percent of orders due that shipped on time, by day", [{ v: fillC.map(function (v) { return v; }), c: "#e0705a" }, { v: fillF, c: "#7fd09c" }], 100, function (v) { return Math.round(v) + "%"; }, false) + '</div><div>' + resultTable() + '<p class="vm-p" id="vm-readout" aria-live="off"></p></div></div>';
  }
  function resultTable() {
    var R = U.runs, c = R.cur.tail, f = R.fut.tail, A = R.curA, B = R.futA;
    function row(l, a, b, lowerBetter, fm) { var better = lowerBetter ? b < a : b > a, same = a == null || b == null || Math.abs(a - b) < 1e-9; return "<tr><td>" + l + "</td><td>" + fm(a) + '</td><td class="' + (same ? "" : (better ? "lf-better" : "lf-worse")) + '">' + fm(b) + "</td></tr>"; }
    var pct = function (v) { return v == null ? "— (no orders due)" : (v * 100).toFixed(0) + "%"; };
    return '<table class="vm-tab"><thead><tr><th scope="col">Last ten days</th><th scope="col">Current</th><th scope="col">Future</th></tr></thead><tbody>' +
      row("Lead time on the map (days)", A.ltDays, B.ltDays, true, f1) + row("Lead time in the run (days)", c.ltDays, f.ltDays, true, f1) + row("Units in the plant", c.stock, f.stock, true, fmt) + row("Units shipped a day", c.shipped, f.shipped, false, fmt) + row("Orders due shipped on time", c.fill, f.fill, false, pct) + row("Whole run shipped of ordered", R.cur.fill, R.fut.fill, false, pct) + row("Days shipping short", R.cur.shortDays, R.fut.shortDays, true, fmt) + row("People in the plant", A.ops, B.ops, true, fmt) + "</tbody></table>";
  }

  /* ---------- phase: review ---------- */
  function startReview() {
    U.phase = "done"; U.playing = false; dockView("split"); setTab("run");
    var R = U.runs, c = R.cur.tail, f = R.fut.tail, A = R.curA, B = R.futA, h = '<div class="vm-step">Step 6 of 6 &middot; Review</div><h2 class="vm-h">What the run says</h2>';
    h += "<p class=\"vm-p\">The map said <b>" + f1(A.ltDays) + " days</b>. Run for 40 days, the current plant holds <b>" + f1(c.ltDays) + " days</b> of stock and ships <b>" + Math.round(c.fill * 100) + "%</b> of what is ordered in the last ten days. The pile in front of weld keeps growing because the schedule keeps releasing work to the process before it.</p>";
    h += '<p class="vm-p">Your future state holds <b>' + f1(f.ltDays) + " days</b> and ships <b>" + Math.round(f.fill * 100) + "%</b>, with <b>" + fmt(f.stock) + "</b> chairs in the plant instead of <b>" + fmt(c.stock) + ".</b></p>";
    var ms = U.diag; if (ms && ms.length) h += ms.map(function (m) { return '<div class="vm-fb ' + (m.k === "bad" ? "bad" : "warn") + '"><p>' + esc(m.t) + "</p></div>"; }).join(""); else h += '<div class="vm-fb"><p><b>Your design holds.</b> Capacity meets demand at every process, and each link is limited, so nothing piles up. If you left out the breakdowns, run them again: finished stock and the supermarket after weld are what carry the plant through.</p></div>';
    h += '<p class="vm-p">What this model leaves out: scrap and rework, overtime and expediting, supplier delays, variation inside a day, and the people side. See the notes under the game.</p>';
    h += '<div class="vm-btns">' + btn("vm-png", "Save the future map as PNG", 1) + btn("vm-png2", "Save the current map") + btn("vm-again", "Change the design") + btn("vm-restart", "Start over") + "</div>";
    panel(h);
    on("vm-png", function () { setTab("fut"); setTimeout(function () { mapBlob(function (b) { dl(b, "future-state-map.png"); }); }, 50); }); on("vm-png2", function () { setTab("cur"); setTimeout(function () { mapBlob(function (b) { dl(b, "current-state-map.png"); }); }, 50); });
    on("vm-again", function () { U.phase = "design"; U.plant = "fut"; U.step = FUT.length - 1; setTab("fut"); designStep(); });
    on("vm-restart", function () { location.search = location.search.replace(/[?&]review=1/, ""); location.reload(); });
    drawDock();
  }
  function dl(blob, name) { var a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 500); }

  function printMap() {
    var w = $("vm-svgwrap"); if (!w) { setTab(U.tab === "run" ? "cur" : U.tab); w = $("vm-svgwrap"); if (!w) return; }
    var d = document.createElement("div"); d.id = "vm-print-sheet"; d.innerHTML = "<h1 style=\"font:600 18px Arial;margin:0 0 6px\">" + (U.tab === "fut" ? "Future" : "Current") + " state value stream map</h1>" + w.innerHTML + "<p style=\"font:11px Arial\">praisekoobee.com/lean-games/value-stream-map/ &middot; illustrative model</p>";
    document.body.appendChild(d); document.body.classList.add("vm-printing");
    var done = function () { document.body.classList.remove("vm-printing"); d.remove(); window.removeEventListener("afterprint", done); }; window.addEventListener("afterprint", done); window.print(); setTimeout(done, 1500);
  }
  function setMode(m) { if (m === U.mode) return; Z = 1;
    U.mode = m; $("vm-m-guided").classList.toggle("on", m === "guided"); $("vm-m-free").classList.toggle("on", m === "free"); $("vm-m-guided").setAttribute("aria-selected", String(m === "guided")); $("vm-m-free").setAttribute("aria-selected", String(m === "free"));
    ["vm-undo", "vm-redo"].forEach(function (id) { $(id).hidden = m !== "free"; }); $("vm-prog").style.display = m === "free" ? "none" : "";
    if (m === "free") { U.playing = false; view && view.setHot([]); window.VMF.enter(); }
    else { window.VMF && window.VMF.leave(); resume(); }
  }
  function resume() { var ph = U.phase; if (ph === "intro") intro(); else if (ph === "walk") { walkPanel(); } else if (ph === "draw") { dockView("split"); setTab("cur"); drawStep(); } else if (ph === "read") { setTab("cur"); readStep(); } else if (ph === "design") { setTab("fut"); designStep(); } else if (ph === "run") { setTab("run"); runPanel(); runFrame(0); } else { startReview(); } }
  /* ---------- boot ---------- */
  function peekOpen(t) {
    var locked = U.mode !== "free" && (t === "fut" ? futLocked() : !U.runs);
    if (locked) { var d = $("vm-dock"); if (U.tab === "cur" || !U.peekView) U.peekView = d.getAttribute("data-view"); if (d.getAttribute("data-view") === "plant") dockView("split"); }
    setTab(t);
  }
  function wire() {
    Array.prototype.forEach.call(document.querySelectorAll("[data-cam]"), function (b) { b.addEventListener("click", function () { if ($("vm-dock").dataset.view === "map") dockView("plant"); view && view.goto(b.getAttribute("data-cam")); }); });
    var mo = $("vm-motion"); if (mo) { var syncMo = function () { var on = !view || view.motion !== false; mo.setAttribute("aria-pressed", on); mo.textContent = "Vehicles: " + (on ? "on" : "off"); }; mo.addEventListener("click", function () { if (view && view.setMotion) view.setMotion(!view.motion); syncMo(); }); setTimeout(syncMo, 400); }
    $("vm-v-plant").addEventListener("click", function () { dockView("plant"); }); $("vm-v-split").addEventListener("click", function () { dockView("split"); }); $("vm-v-map").addEventListener("click", function () { dockView("map"); });
    $("vm-t-cur").addEventListener("click", function () { setTab("cur"); }); $("vm-t-fut").addEventListener("click", function () { peekOpen("fut"); }); $("vm-t-run").addEventListener("click", function () { peekOpen("run"); });
    function panelHide(h) { $("vm-app").classList.toggle("phide", h); $("vm-show-panel").hidden = !h; $("vm-hide-panel").setAttribute("aria-expanded", String(!h)); $("vm-show-panel").setAttribute("aria-expanded", String(!h)); insets($("vm-dock").getAttribute("data-view")); $("vm-sr").textContent = h ? "Steps panel hidden. Use the Show steps panel button at the top left to bring it back." : "Steps panel shown."; (h ? $("vm-show-panel") : $("vm-hide-panel")).focus(); }
    $("vm-hide-panel").addEventListener("click", function () { panelHide(true); }); $("vm-show-panel").addEventListener("click", function () { panelHide(false); });
    $("vm-open-left").addEventListener("click", function () { var l = $("vm-left"), o = !l.classList.contains("open"); l.classList.toggle("open", o); $("vm-app").classList.toggle("pnl", o); if (U.mode === "free") this.textContent = o ? "Hide editor" : "Show editor"; this.setAttribute("aria-expanded", String(o)); });
    $("vm-png-btn").addEventListener("click", function () { mapBlob(function (b) { dl(b, "value-stream-map.png"); }); });
    $("vm-st-cur").addEventListener("click", function () { U.plant = "cur"; syncScene(); $("vm-st-cur").setAttribute("aria-pressed", "true"); $("vm-st-fut").setAttribute("aria-pressed", "false"); });
    $("vm-st-fut").addEventListener("click", function () { if (!U.fut) futureState(); U.plant = "fut"; syncScene(); $("vm-st-cur").setAttribute("aria-pressed", "false"); $("vm-st-fut").setAttribute("aria-pressed", "true"); });
    $("vm-print").addEventListener("click", printMap);
    $("vm-zin").addEventListener("click", function () { zoom(Z >= 2 ? 2 : (Z < 1.25 ? 1.25 : (Z < 1.5 ? 1.5 : 2))); }); $("vm-zfit").addEventListener("click", function () { zoom(1); });
    $("vm-m-guided").addEventListener("click", function () { setMode("guided"); }); $("vm-m-free").addEventListener("click", function () { setMode("free"); });
    if (window.innerWidth <= 900) { dockView("plant"); $("vm-left").classList.add("open"); $("vm-open-left").setAttribute("aria-expanded", "true"); }
  }
  var tmark = performance.now();
  function tick() { var n = performance.now(), dt = Math.min(0.1, (n - tmark) / 1000); tmark = n; runFrame(dt); requestAnimationFrame(tick); }
  function init() {
    wire();
    var q = location.search;
    function ready(v) { view = v; insets($("vm-dock").getAttribute("data-view")); var ld = $("vm-load"); if (ld) ld.remove(); intro(); requestAnimationFrame(tick); if (/[?&]review=1/.test(q)) { VM.WALK.forEach(function (w) { U.collected[w.id] = true; }); fillAllDraw(); startRead(); } window.VMX = window.VMX || {}; Object.assign(window.VMX, { U: U, $: $, esc: esc, fmt: fmt, f1: f1, btn: btn, on: on, panel: panel, setTab: setTab, dockView: dockView, drawRun: drawRun, getView: function () { return view; }, resetUi: function () { } }); window.VMUI = { U: U, startWalk: startWalk, startDraw: startDraw, startRead: startRead, startDesign: startDesign, startRun: startRun, startReview: startReview, fillAllDraw: fillAllDraw, DRAW: DRAW, setTab: setTab, dockView: dockView }; }
    var vv = null; try { vv = window.VMV && window.VMV.create ? window.VMV.create($("vm-canvas"), $("vm-stage"), $("vm-lbls")) : null; } catch (e) { vv = null; }
    if (vv) ready(vv); else if (window.VMV && window.VMV.create) { $("vm-nogl").hidden = false; ready(null); } else document.addEventListener("vmv-ready", function () { var v2 = null; try { v2 = window.VMV.create($("vm-canvas"), $("vm-stage"), $("vm-lbls")); } catch (e) { } if (v2) ready(v2); else { $("vm-nogl").hidden = false; ready(null); } });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init); else init();
})();
