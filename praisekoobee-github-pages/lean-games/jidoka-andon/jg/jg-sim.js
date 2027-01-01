/* Jidoka game: the running simulation. The plant runs a whole shift by itself, with and without Jidoka, and you change the conditions. */
(function () {
  "use strict";
  window.JGSIM = true;
  var JG = window.JG, doc = document, V = null;
  function $(id) { return doc.getElementById(id); }
  function el(tag, cls, txt) { var e = doc.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; }
  function n0(x) { return Math.round(x).toLocaleString("en-US"); }
  function mins(x) { x = Math.round(x * 10) / 10; return (x % 1 === 0 ? x.toFixed(0) : x.toFixed(1)) + " min"; }
  function clk(m) { return JG.hhmm(m); }
  var reduced = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  var CFG = Object.assign({}, JG.SIMDEF), watch = "on", slow = true, t = 52, playing = false, speed = 6, step = false, follow = !reduced, tlOn, tlOff, series, lastKey = "", lastPhase = "", lastUi = 0, last = performance.now(), active = false;
  var TERMS = ["Detect", "Stop", "Correct", "Prevent"], CHAP = ["Detect an abnormality.", "Stop or prevent further abnormal processing.", "Correct the immediate condition.", "Investigate and prevent recurrence."];
  var refs = {};

  function rebuild() { tlOn = JG.timeline(CFG, true); tlOff = JG.timeline(CFG, false); series = []; for (var m = 0; m <= 480; m += 4) series.push([m, JG.at(tlOff, m).bad, JG.at(tlOn, m).bad]); }
  function group(label, items, cur, onPick, tip) {
    var g = el("div", "lf-grp jg-sg"); g.appendChild(el("span", null, label));
    items.forEach(function (it) { var b = el("button", "lf-btn", it[1]); b.type = "button"; b.setAttribute("aria-pressed", String(it[0] === cur)); b.addEventListener("click", function () { onPick(it[0]); Array.prototype.forEach.call(g.querySelectorAll("button"), function (x, k) { x.setAttribute("aria-pressed", String(items[k][0] === it[0])); }); }); g.appendChild(b); });
    return g;
  }
  function check(label, sub, key) {
    var l = el("label", "jg-chk"), c = el("input"); c.type = "checkbox"; c.checked = !!CFG[key]; l.appendChild(c);
    var s = el("span"); s.innerHTML = "<b>" + label + "</b> " + sub; l.appendChild(s);
    c.addEventListener("change", function () { CFG[key] = c.checked; changed(); }); return l;
  }
  function changed() { rebuild(); lastPhase = ""; drawNow(true); }

  function build() {
    var host = $("jg-sim"); host.innerHTML = "";
    var intro = el("p", "jg-p"); intro.innerHTML = "The plant runs one shift by itself, twice: once <b>without Jidoka</b>, once <b>with</b> it. Watch one of them in 3D. Every bottle has a white ring at the correct fill level, and a bad bottle (low fill, loose cap or wrong label) carries a red arrow. The panel on the right compares both live. Change the conditions below and see what moves."; host.appendChild(intro);
    var tr = el("div", "jg-fault", "The four steps of Jidoka"); host.appendChild(tr);
    var ol = el("ol", "jg-steps"); refs.steps = []; for (var k = 0; k < 4; k++) { var li = el("li"); li.appendChild(el("b", null, String(k + 1))); li.appendChild(el("span", null, TERMS[k])); ol.appendChild(li); refs.steps.push(li); } host.appendChild(ol);
    refs.now = el("p", "jg-now"); host.appendChild(refs.now);
    refs.clock = el("div", "jg-clock"); refs.clock.setAttribute("role","group"); refs.clock.setAttribute("aria-label", "Plant clock"); host.appendChild(refs.clock);
    var tp = el("div", "jg-tport"); var play = el("button", "lf-btn pri", "Play"); play.type = "button"; play.addEventListener("click", function () { if (t >= 480) t = 0; playing = !playing; play.textContent = playing ? "Pause" : "Play"; V.set({visualPaused:!playing}); last = performance.now(); if (!playing) drawNow(false); }); refs.play = play;
    var rs = el("button", "lf-btn", "Restart"); rs.type = "button"; rs.addEventListener("click", function () { t = 0; lastPhase = ""; V.reset(); drawNow(true); });
    var nx = el("button", "lf-btn", "Next event"); nx.type = "button"; nx.addEventListener("click", function () { playing = false; refs.play.textContent = "Play"; var evs = []; (watch === "on" ? tlOn : tlOff).ev.forEach(function (e) { [e.on, e.tDet, e.tFix0, e.fixEnd, e.extraStart, e.secondDownStart, e.restart, e.invEnd].forEach(function (x) { if (x > t + 0.01 && x <= 480) evs.push(x); }); }); evs.sort(function (a, b) { return a - b; }); t = evs.length ? evs[0] : 480; drawNow(true); });
    tp.appendChild(play); tp.appendChild(rs); tp.appendChild(nx);
    var focusBtn = el("button", "lf-btn", "Focus action"); focusBtn.type = "button"; focusBtn.addEventListener("click", function () { var c = JG.at(watch === "on" ? tlOn : tlOff,t).cur; V.goto(c ? "s"+c.e.st : "all"); }); tp.appendChild(focusBtn); host.appendChild(tp);
    host.appendChild(el("p", "jg-fine", "Next event jumps to the next fault or response step. Focus action centers the current station."));
    var sl = el("input", "jg-slide"); sl.type = "range"; sl.min = 0; sl.max = 480; sl.step = 1; sl.value = 0; sl.setAttribute("aria-label", "Plant time"); sl.addEventListener("input", function () { t = +sl.value; drawNow(true); }); refs.slide = sl; host.appendChild(sl);
    host.appendChild(group("Speed", [[2, "Slow"], [6, "Normal"], [15, "Fast"], [40, "Very fast"]], speed, function (v) { speed = v; }));
    host.appendChild(group("Watch in 3D", [["off", "Without Jidoka"], ["on", "With Jidoka"]], watch, function (v) { watch = v; lastPhase = ""; V.reset(); drawNow(true); }));
    var pause = el("label", "jg-chk"), pc = el("input"); pc.type = "checkbox"; pause.appendChild(pc); var ps = el("span"); ps.innerHTML = "<b>Pause at each step.</b> Stops the run whenever the step changes so you can read it."; pause.appendChild(ps); pc.addEventListener("change", function () { step = pc.checked; }); host.appendChild(pause);
    var sw = el("label", "jg-chk"), swc = el("input"); swc.type = "checkbox"; swc.checked = true; sw.appendChild(swc); var ss = el("span"); ss.innerHTML = "<b>Slow down at each fault.</b> Runs in slow motion while a fault is being handled, so the stop is easy to see, and at your speed in between."; sw.appendChild(ss); swc.addEventListener("change", function () { slow = swc.checked; }); host.appendChild(sw);
    var fc = el("label", "jg-chk"), fcb = el("input"); fcb.type = "checkbox"; fcb.checked = follow; fc.appendChild(fcb); var fs = el("span"); fs.innerHTML = "<b>Move the camera to the action.</b>"; fc.appendChild(fs); fcb.addEventListener("change", function () { follow = fcb.checked; }); host.appendChild(fc);
    host.appendChild(el("h3", "jg-h3", "Change the conditions"));
    host.appendChild(group("Faults in the shift", [[1, "1"], [2, "2"], [3, "3"], [4, "4"], [5, "5"], [6, "6"]], CFG.n, function (v) { CFG.n = v; changed(); }));
    host.appendChild(check("Station checks.", "Fill-level camera, torque monitor, barcode scanner: the first bad bottle is flagged at the station exit instead of about 2.5 minutes later, so about 90–99 fewer bottles pass.", "checks"));
    host.appendChild(group("Stop rule", [["station", "Stop the station"], ["plant", "Stop the plant"], ["none", "Keep running"]], CFG.stop, function (v) { CFG.stop = v; changed(); }));
    host.appendChild(group("Responder arrives", [[1, "1 min"], [3, "3 min"], [6, "6 min"], [10, "10 min"]], CFG.resp, function (v) { CFG.resp = v; changed(); }));
    host.appendChild(check("Check bottle before restart.", "3 minutes. Without it, every third fault comes back straight away: 5 more minutes of bad bottles and 10 minutes stopped.", "verify"));
    host.appendChild(check("Hold the suspect bottles.", "Everything made since the fault began, plus one case, is pulled for checking. Without it, bad bottles are only caught at end-of-line inspection.", "contain"));
    host.appendChild(check("Find the cause and install a countermeasure.", "25 minutes of the team's time, no line stop. Without it, the same fault comes back.", "prevent"));
    host.appendChild(el("p", "jg-fine", "Illustrative model. All rates and times are assumptions chosen to show the mechanisms, not data from a plant. The same settings always give the same shift. Overlapping faults use illustrative independent defect rates; overlapping line stops are counted once."));
    var right = $("jg-simright"); right.innerHTML = "";
    right.appendChild(el("h2", "lf-ph", "Same shift, two ways"));
    var tb = el("table", "jg-tab"); tb.innerHTML = "<thead><tr><th></th><th>No Jidoka</th><th>Jidoka</th></tr></thead>"; refs.tb = el("tbody"); tb.appendChild(refs.tb); right.appendChild(tb);
    right.appendChild(el("h2", "lf-ph", "Bad bottles made, running total"));
    var cv = el("canvas"); cv.width = 600; cv.height = 300; cv.id = "jg-chart"; cv.setAttribute("role", "img"); cv.setAttribute("aria-label", "Line chart of bad bottles made through the shift, without Jidoka and with Jidoka."); right.appendChild(cv); refs.cv = cv;
    var key = el("p", "jg-key"); key.innerHTML = "<i style=\"background:#e0705a\"></i>No Jidoka <i style=\"background:#7fd09c\"></i>Jidoka"; right.appendChild(key);
    refs.read = el("p", "jg-read"); right.appendChild(refs.read);
  }

  function text(M, tl, e, ph) {
    var inc = JG.INC[e.i], st = JG.STATIONS[e.st].name;
    if (!e.jidoka) {
      if (ph === "unseen") return "<b>No Jidoka.</b> " + inc.story.replace(/^At \d\d:\d\d /, "") + " Nothing stops it. Bad bottles go into cases. It will be found by end-of-line inspection or a customer about " + inc.baseLagMin + " minutes after it began.";
      return "<b>Found by inspection.</b> A quick fix, then the line runs again. Nobody checks the first bottle or looks for the cause, and the suspect bottles are not pulled back.";
    }
    var c = CFG;
    if (ph === "unseen") return "<b>Step 1, Detect.</b> " + inc.story.replace(/^At \d\d:\d\d /, "") + " " + (c.checks ? "The " + inc.sensorName + " at the station exit checks every bottle. The first bad bottle reaches it and is flagged, and it is held at the sensor." : "By eye, with the written standard, it takes about 2.5 minutes. In that time about " + n0(inc.rate * JG.BPS * 150) + " bad bottles get past the station before anyone sees it.");
    if (ph === "stop") return c.stop === "none" ? "<b>Step 2, Stop.</b> Your rule is to keep running. The Andon is lit, but the " + st.toLowerCase() + " keeps making bad bottles until the team leader arrives in " + c.resp + " min." : "<b>Step 2, Stop.</b> " + (c.stop === "plant" ? "The whole plant stops. Nothing bad moves on, but every station is idle and restart adds 6 minutes." : "The " + st.toLowerCase() + " stops at once, with the flagged bottle held (red arrow), and the Andon light goes red. A red gate holds the bottles behind it, and the bottles in it stay put. Stations after it keep working only until the bottles already past it run out, then they idle too.") + " The team leader walks over (" + c.resp + " min).";
    if (ph === "correct") return "<b>Step 3, Correct.</b> " + inc.fixes.filter(function (f) { return f.solves; })[0].t + ". " + (c.contain ? "The suspect bottles go to the hold area for checking." : "No one holds the suspect bottles, so the bad ones can reach customers.") + " " + (c.verify ? "A check bottle is run before the line restarts." : (e.fail ? "Restarted without a check: the fix did not hold, and 5 more minutes of bad bottles come off the line." : "Restarted without a check."));
    if (ph === "prevent") return c.prevent ? "<b>Step 4, Prevent.</b> The line is running. The team looks at the evidence and finds the cause: " + inc.causes.filter(function (x) { return x.ok; })[0].t.toLowerCase() + ". They install the countermeasure: " + inc.counters.filter(function (x) { return x.ok; })[0].t.toLowerCase() + "." : "<b>Step 4, Prevent</b> is skipped. Nobody looks for the cause, so this fault will come back.";
    return "";
  }
  function drawChart(t) {
    var cv = refs.cv, g = cv.getContext("2d"), W = cv.width, H = cv.height, pad = 70, mx = 1; series.forEach(function (s) { mx = Math.max(mx, s[1], s[2]); }); mx = Math.ceil(mx / 100) * 100 || 100;
    g.fillStyle = "#14181c"; g.fillRect(0, 0, W, H); g.strokeStyle = "rgba(255,255,255,.12)"; g.fillStyle = "#a9a298"; g.font = "22px IBM Plex Sans, Arial, sans-serif"; g.lineWidth = 1;
    for (var k = 0; k <= 4; k++) { var y = H - pad - (H - pad - 12) * k / 4; g.beginPath(); g.moveTo(pad + 4, y); g.lineTo(W - 8, y); g.stroke(); g.textAlign = "right"; g.fillText(n0(mx * k / 4), pad - 2, y + 7); }
    g.textAlign = "center"; [0, 120, 240, 360, 480].forEach(function (m) { var x = pad + 4 + (W - pad - 12) * m / 480; g.fillText(clk(m), x, H - 14); });
    [[1, "#e0705a"], [2, "#7fd09c"]].forEach(function (L) { g.strokeStyle = L[1]; g.lineWidth = 2.5; g.beginPath(); var started = false; series.forEach(function (s) { if (s[0] > t) return; var x = pad + 4 + (W - pad - 12) * s[0] / 480, y = H - pad - (H - pad - 12) * s[L[0]] / mx; if (!started) { g.moveTo(x, y); started = true; } else g.lineTo(x, y); }); var M = JG.at(L[0] === 1 ? tlOff : tlOn, t); g.lineTo(pad + 4 + (W - pad - 12) * t / 480, H - pad - (H - pad - 12) * M.bad / mx); g.stroke(); });
    var cx = pad + 4 + (W - pad - 12) * t / 480; g.strokeStyle = "#c9a961"; g.lineWidth = 1.5; g.beginPath(); g.moveTo(cx, 10); g.lineTo(cx, H - pad); g.stroke();
  }
  function drawNow(force) {
    if (!active) return;
    if (force) tlOn.ev.forEach(function (x) { if (x.tDet > t) delete window.JGV.detected[x.k]; });
    var tl = watch === "on" ? tlOn : tlOff, M = JG.at(tl, t), cur = M.cur, e = cur && cur.e, ph = cur ? cur.phase : "", sp = JG.at(tlOn, t);
    refs.slide.value = Math.round(t); refs.clock.textContent = clk(t) + " • " + Math.round(t / 480 * 100) + "% of shift";
    // state in the 3D plant
    var fault = null, mode = "run", stopSt = -1, leader = -1, st = ["g", "g", "g", "g", "g"], msg = "Running normally", tag = null, mango = true;
    tl.ev.forEach(function (x) {
      if (t < x.on) return;
      var prod = t <= x.prodEnd || (x.extraMin && t >= x.extraStart && t <= x.extraStart + x.extraMin);
      if (prod) { fault = { kind: x.kind, st: x.st, active: true, id: x.k }; if (x.kind === "label") mango = false; }
      if ((t >= x.downStart && t < x.downEnd) || (x.secondDownStart != null && t >= x.secondDownStart && t < x.secondDownEnd)) { if (x.jidoka && CFG.stop === "plant") { mode = "plant"; st = ["r", "r", "r", "r", "r"]; } else { mode = "station"; stopSt = x.st; st[x.st] = "r"; } msg = "Stopped: " + x.name + " at " + JG.STATIONS[x.st].short; }
      if (x.jidoka && t >= x.tDet && t < x.restart) leader = x.st;
      if (x.jidoka && x.cfgStop === "none" && t >= x.tDet && t < x.tFix0) { st[x.st] = "a"; msg = "Andon lit, line still running: " + x.name; }
    });
    if (cur && !(msg !== "Running normally")) msg = ph === "prevent" ? "Line running. Team investigating " + e.name.toLowerCase() : ph === "unseen" && !e.jidoka ? "Running normally (fault not yet seen)" : msg;
    if (cur && cur.phase === "prevent") tag = { st: e.st, text: CFG.prevent ? "Finding the cause" : "No cause search" };
    else if (cur && cur.phase === "unseen" && watch === "off") tag = { st: e.st, text: "Unseen fault: " + e.name };
    else if (cur && cur.phase === "stop" && mode !== "run") tag = { st: e.st, text: "STOPPED: " + e.name };
    else if (cur && cur.phase !== "prevent" && cur.phase !== "quick") tag = { st: e.st, text: e.name };
    var sk = tl.skipped.filter(function (s) { return t >= s.on && t < s.on + 20; })[0];
    if (sk && !cur) { msg = "Same fault did not come back"; tag = { st: sk.st, text: "Countermeasure held: " + sk.name.toLowerCase() + " did not recur" }; }
    V.set({ visualPaused:!playing, markers: true, highlight: cur ? e.st : -1, checks: watch === "on" && CFG.checks, fault: fault, mode: mode, stopSt: stopSt, leader: leader, mango: mango, hold: watch === "on" ? M.held : 0, tag: tag, board: { title: watch === "off" ? "NO JIDOKA  |  NOTHING STOPS THIS LINE ON ITS OWN" : "WITH JIDOKA  |  MANGO LINE 2  |  ANDON", nojd: watch === "off", clock: clk(t), step: cur ? cur.step : 0, msg: msg, status: st, made: Math.round(M.made), bad: Math.round(M.bad) } });
    if (force && !playing) V.reset();
    // camera follows the action when the phase changes
    var key = (cur ? cur.e.k + ph : "") + (sk ? "s" : "");
    if (key !== lastKey) { lastKey = key; if (follow && (force || playing)) { if (cur && ph !== "quick" && ph !== "") V.goto("s" + e.st); else if (!cur) V.goto("all"); } if (step && playing && key) { playing = false; V.set({visualPaused:true}); refs.play.textContent = "Play"; } }
    // panel text
    refs.steps.forEach(function (li, k) { li.className = cur && cur.step === k + 1 && e.jidoka ? "on" : cur && e.jidoka && cur.step > k + 1 ? "past" : ""; });
    var nextText = cur ? text(M, tl, e, ph) + (e.jidoka ? "<span class=\"jg-chapline\">Chapter wording: " + CHAP[cur.step - 1] + "</span>" : "") : sk ? "<b>Prevented.</b> The cause of the " + sk.name.toLowerCase() + " was fixed earlier with a countermeasure, so the fault did not come back at " + clk(sk.on) + "." : t >= 480 ? "<b>Shift over.</b> Compare the two columns. Change a condition and press Restart." : "The plant is running normally." + (watch === "on" ? " With Jidoka on, every step is shown here as it happens." : " Without Jidoka, nothing is watching for faults.");
    if (refs.now._text !== nextText) { refs.now.innerHTML = nextText; refs.now._text = nextText; }
    var bd = $("jg-badge"); bd.textContent = watch === "off" ? "Watching: WITHOUT Jidoka. Nothing here stops the line, so it runs on. That is the problem being shown." : "Watching: WITH Jidoka"; bd.className = "jg-badge " + (watch === "off" ? "off" : "on"); bd.style.display = active ? "block" : "none";
    var cp = $("jg-cap"); var caption = cur ? text(M, tl, e, ph) : ""; if (cp._text !== caption) { cp.innerHTML = caption; cp._text = caption; } cp.style.display = cur ? "block" : "none";
    // numbers
    var A = JG.at(tlOff, t), B = sp;
    var prevB = tlOn.skipped.filter(function (s) { return t >= s.on; }).length;
    var rows = [["Bad bottles made", n0(A.bad), n0(B.bad), B.bad < A.bad], ["Bad bottles that reached customers", n0(A.escaped), n0(B.escaped), B.escaped < A.escaped], ["Held for checking", n0(A.held), n0(B.held), null], ["Line stopped", mins(A.down), mins(B.down), B.down < A.down], ["Bottles not made because of stops", n0(A.lost), n0(B.lost), B.lost < A.lost], ["Average time to detect", A.detected ? mins(A.avgDetect) : "-", B.detected ? mins(B.avgDetect) : "-", B.detected && A.detected ? B.avgDetect < A.avgDetect : null], ["Faults that came back", String(A.repeats), String(B.repeats) + (prevB ? " (" + prevB + " prevented)" : ""), B.repeats < A.repeats], ["Good bottles made", n0(Math.max(0, A.made - A.bad)), n0(Math.max(0, B.made - B.bad)), null]];
    refs.tb.innerHTML = ""; rows.forEach(function (r) { var tr = el("tr"); tr.appendChild(el("th", null, r[0])); tr.appendChild(el("td", null, r[1])); tr.appendChild(el("td", r[3] === true ? "lf-better" : r[3] === false ? "lf-worse" : "", r[2])); refs.tb.appendChild(tr); });
    drawChart(t);
    refs.read.textContent = clk(t) + ". " + (t >= 480 ? "Final: " + n0(A.escaped) + " bad bottles reached customers without Jidoka against " + n0(B.escaped) + " with it. " + (B.down >= A.down ? "Additional stopped time: " + mins(B.down - A.down) : "Stopped time saved: " + mins(A.down - B.down)) + "." : "Running.");
  }
  function tick() {
    var now = performance.now(), dt = Math.min(0.2, (now - last) / 1000); last = now;
    if (active && playing) { var sp = speed; if (slow) { var cc = JG.at(watch === "on" ? tlOn : tlOff, t).cur; if (cc) sp = Math.min(speed, cc.phase === "prevent" ? 3 : cc.phase === "unseen" ? 1.2 : 0.8); } t = Math.min(480, t + sp * dt); if (t >= 480) { playing = false; refs.play.textContent = "Play"; drawNow(false); } }
    if (active && playing && (step || now - lastUi > 140)) { lastUi = now; drawNow(false); }
    requestAnimationFrame(tick);
  }
  function show(sim) {
    var A = $("jg-tab-sim"), C = $("jg-tab-ch"); A.classList.toggle("on", sim); C.classList.toggle("on", !sim); A.setAttribute("aria-selected", sim); C.setAttribute("aria-selected", !sim);
    $("jg-sim").hidden = !sim; $("jg-simright").hidden = !sim; $("jg-track").hidden = sim; $("jg-card").hidden = sim; $("jg-chright").hidden = sim; $("jg-cap").style.display = "none"; $("jg-cap")._text = null; $("jg-badge").style.display = "none";
    active = sim; playing = false; if (refs.play) refs.play.textContent = "Play";
    window.JGUI.stop(); V.reset(); V.set({ visualPaused:sim, markers: sim, checks: false, fault: null, mode: "run", stopSt: -1, leader: -1, hold: 0, tag: null, mango: true, highlight: -1 }); V.goto("all");
    if (sim) { lastKey = ""; rebuild(); drawNow(true); } else window.JGUI.setup();
  }
  function init() {
    V = window.JGUI.V; build(); rebuild();
    $("jg-tab-sim").addEventListener("click", function () { show(true); }); $("jg-tab-ch").addEventListener("click", function () { show(false); });
    window.JGSIMAPI = { cfg: CFG, set: function (k, v) { CFG[k] = v; changed(); }, seek: function (m) { t = m; drawNow(true); }, show: show };
    show(!/[?&]mode=challenge/.test(location.search)); if (active && !reduced) { playing = true; V.set({visualPaused:false}); refs.play.textContent = "Pause"; last = performance.now(); } requestAnimationFrame(tick);
  }
  if (window.JGUI) init(); else doc.addEventListener("jgui-ready", init);
})();
