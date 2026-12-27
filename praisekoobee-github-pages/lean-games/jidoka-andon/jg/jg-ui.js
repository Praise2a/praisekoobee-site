/* Jidoka game: panels, the four steps, numbers and the before-and-after result. */
(function () {
  "use strict";
  var JG = window.JG, doc = document, V = null;
  function $(id) { return doc.getElementById(id); }
  function el(tag, cls, txt) { var e = doc.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; }
  function html(tag, cls, h) { var e = doc.createElement(tag); if (cls) e.className = cls; e.innerHTML = h; return e; }
  function n0(x) { return Math.round(x).toLocaleString("en-US"); }
  function mins(x) { x = Math.round(x * 10) / 10; return (x % 1 === 0 ? x.toFixed(0) : x.toFixed(1)) + " min"; }
  var CHAPTER = ["Detect an abnormality.", "Stop or prevent further abnormal processing.", "Correct the immediate condition.", "Investigate and prevent recurrence."];
  var TERMS = ["Detect", "Stop", "Correct", "Prevent"];
  var S = { phase: "setup", i: 0, checks: false, ch: [], done: [], plantMin: 0, lagStart: 0, detected: false, wrong: 0, log: [], cum: { made: 0, bad: 0, held: 0, escaped: 0, stopMin: 0 }, hintT: 0 };
  var timer = null;
  function status(arr) { var s = ["g", "g", "g", "g", "g"]; Object.keys(arr || {}).forEach(function (k) { s[+k] = arr[k]; }); return s; }
  function clock(m) { return JG.hhmm(m); }
  function sr(msg) { $("jg-sr").textContent = msg; }
  function logAdd(msg, cls) { S.log.unshift({ t: clock(S.plantMin), m: msg, c: cls || "" }); if (S.log.length > 40) S.log.pop(); renderLog(); }
  function renderLog() { var ol = $("jg-log"); ol.innerHTML = ""; if (!S.log.length) { ol.appendChild(el("li", "lf-logempty", "Nothing has happened yet.")); return; } S.log.forEach(function (l) { var li = el("li", l.c); li.appendChild(el("b", null, l.t + "  ")); li.appendChild(doc.createTextNode(l.m)); ol.appendChild(li); }); }
  function tiles(live) {
    var made = Math.max(0, JG.BPS * 60 * S.plantMin - S.lostSoFar()), bad = S.cum.bad + (live || 0);
    var rows = [["Plant time", clock(S.plantMin), "Shift runs 06:00 to 14:00"], ["Bottles made", n0(made), "At 40 a minute when running"], ["Bad bottles made", n0(bad), "Counted from when the fault began"], ["Held for checking", n0(S.cum.held), "In the hold area"], ["Reached customers", n0(S.cum.escaped), "Bad bottles that were not held"], ["Line stopped", mins(S.cum.stopMin), "Total this shift"]];
    var host = $("jg-tiles"); host.innerHTML = "";
    rows.forEach(function (r) { var d = el("div", "lf-tile"); d.appendChild(el("span", "lf-tl", r[0])); d.appendChild(el("span", "lf-tv", r[1])); d.appendChild(el("span", "lf-ts", r[2])); host.appendChild(d); });
  }
  S.lostSoFar = function () { return S.cum.lost || 0; };
  S.cum.lost = 0;

  /* ---------- tracker ---------- */
  function tracker(step, sub) {
    var host = $("jg-track"); host.innerHTML = "";
    var top = el("div", "jg-fault"); host.appendChild(top);
    if (S.phase === "setup") top.textContent = "Before the shift";
    else if (S.phase === "result") top.textContent = "Shift finished";
    else { top.textContent = "Fault " + (S.i + 1) + " of 3: " + JG.INC[S.i].name; }
    var ol = el("ol", "jg-steps");
    for (var k = 1; k <= 4; k++) { var li = el("li", step === k ? "on" : (step > k || S.phase === "result" ? "past" : "")); li.appendChild(el("b", null, String(k))); li.appendChild(el("span", null, TERMS[k - 1])); ol.appendChild(li); }
    host.appendChild(ol);
    if (step) { host.appendChild(el("p", "jg-chap", "Step " + step + " of 4. " + CHAPTER[step - 1] + (sub ? "  (" + sub + ")" : ""))); }
  }
  function setBoard(step, msg, st) { V && V.set({ board: { clock: clock(S.plantMin), step: step, msg: msg, status: st || ["g", "g", "g", "g", "g"], made: Math.round(Math.max(0, JG.BPS * 60 * S.plantMin - S.cum.lost)), bad: Math.round(S.cum.bad + (S.live || 0)) } }); }

  /* ---------- cards ---------- */
  function card() { var c = $("jg-card"); c.innerHTML = ""; $("jg-left").scrollTop = 0; return c; }
  function choices(host, list, onPick, show) {
    var wrap = el("div", "jg-opts");
    list.forEach(function (o, k) { var b = el("button", "jg-opt"); b.type = "button"; b.appendChild(html("span", "jg-ot", o.t)); if (show && show(o, k)) b.appendChild(el("span", "jg-os", show(o, k))); b.addEventListener("click", function () { wrap.querySelectorAll("button").forEach(function (x) { x.disabled = true; }); b.classList.add("picked"); onPick(k, b); }); wrap.appendChild(b); });
    host.appendChild(wrap); return wrap;
  }
  function result(host, good, text, next, label) {
    var r = el("div", "jg-res " + (good ? "ok" : "bad")); r.appendChild(html("p", null, text)); host.appendChild(r);
    var b = el("button", "lf-btn pri jg-next", label || "Next"); b.type = "button"; b.addEventListener("click", next); host.appendChild(b); b.focus({ preventScroll: true }); sr(r.textContent);
  }

  /* ---------- setup ---------- */
  function setup() {
    S.phase = "setup"; S.i = 0; S.ch = [{}, {}, {}]; S.plantMin = 0; S.cum = { made: 0, bad: 0, held: 0, escaped: 0, stopMin: 0, lost: 0 }; S.log = []; S.live = 0; renderLog(); tiles();
    V && (V.set({ fault: null, mode: "run", stopSt: -1, highlight: -1, hold: 0, leader: -1, mango: true, tag: null }), V.reset(), V.goto("all"));
    setBoard(0, "Running normally. Shift starts 06:00.");
    tracker(0);
    var c = card();
    c.appendChild(html("h2", "jg-h", "Your job: stop bad bottles reaching customers"));
    c.appendChild(html("p", "jg-p", "You are the shift leader on a Mango juice line. Three things will go wrong today. Each time you work through the four steps of Jidoka, one choice at a time."));
    var ol = el("ol", "jg-how"); ["Press <b>Start the shift</b>.", "Watch the line. When a fault starts, <b>click the station that has gone wrong</b> (in the 3D plant or in the list).", "Then <b>pick an option</b> at each step: Stop, Correct, Prevent. Every screen tells you what to pick.", "At the end you see your shift against a plant with no Jidoka."].forEach(function (t) { ol.appendChild(html("li", null, t)); }); c.appendChild(ol);
    var go = el("button", "lf-btn pri jg-next jg-start", "Start the shift"); go.type = "button"; go.addEventListener("click", function () { S.log = []; renderLog(); logAdd("Shift started. Station checks " + (S.checks ? "on" : "off") + ".", ""); startIncident(); }); c.appendChild(go);
    c.appendChild(html("h3", "jg-h3", "Optional: station checks"));
    var lab = el("label", "jg-chk"); var cb = el("input"); cb.type = "checkbox"; cb.checked = S.checks; cb.id = "jg-checks"; lab.appendChild(cb);
    lab.appendChild(html("span", null, "<b>Station checks on.</b> A fill-level camera, torque monitor and barcode scanner flag the fault within about 20 seconds. Leave it off to find it by eye, as most plants do today. Try both."));
    cb.addEventListener("change", function () { S.checks = cb.checked; });
    c.appendChild(lab);
    c.appendChild(html("h3", "jg-h3", "What normal looks like"));
    c.appendChild(html("p", "jg-p", "Bottles go through a rinser, filler, capper, labeller and case packer. Without a standard, nobody can say whether something is wrong, so Detect starts here:"));
    var ul = el("ul", "jg-norm"); JG.INC.forEach(function (inc) { ul.appendChild(html("li", null, "<b>" + JG.STATIONS[inc.st].name + ":</b> " + inc.normal)); }); c.appendChild(ul);
  }

  /* ---------- one fault ---------- */
  var runT = null;
  function startIncident() {
    var inc = JG.INC[S.i]; S.phase = "run"; S.wrong = 0; S.detected = false; S.live = 0;
    tracker(0); var c = card(); c.appendChild(html("h2", "jg-h", "Running the shift"));
    c.appendChild(html("p", "jg-p", "The plant is running normally. Next fault in a moment."));
    V.goto("all"); V.set({ tag: null, highlight: -1 }); setBoard(0, "Running normally");
    var from = S.plantMin, to = inc.onset, t0 = performance.now(), dur = 2800;
    clearInterval(runT); runT = setInterval(function () { var u = Math.min(1, (performance.now() - t0) / dur); S.plantMin = from + (to - from) * u; tiles(); setBoard(0, "Running normally"); if (u >= 1) { clearInterval(runT); beginDetect(); } }, 100);
  }
  function beginDetect() {
    var inc = JG.INC[S.i]; S.phase = "detect"; S.plantMin = inc.onset; V.set({ fault: { kind: inc.kind, st: inc.st, active: true }, mango: inc.kind !== "label" ? true : false });
    var t0 = performance.now(); S.t0 = t0; S.live = 0; logAdd(inc.story.replace(/^At \d\d:\d\d /, "") , "warn");
    tracker(1); var c = card();
    c.appendChild(html("h2", "jg-h", "Something is wrong. Where?"));
    c.appendChild(html("p", "jg-todo", "<b>Your move:</b> click the station where the fault is. Click it in the 3D plant or press its button below."));
    c.appendChild(html("p", "jg-p", S.checks ? "A station check has raised a signal. Confirm which station it is." : "Look at the bottles as they leave each station, then click the station in the 3D plant or choose it below. Every second counts: bad bottles are being made."));
    var stBtns = el("div", "jg-opts");
    var wrongNote = el("p", "jg-wrong"); wrongNote.hidden = true;
    var hint = el("p", "jg-hint"); hint.hidden = true;
    var pointBtn = null;
    function pick(i) {
      if (S.phase !== "detect") return;
      if (i === inc.st) { finishDetect(); }
      else { S.wrong++; wrongNote.hidden = false; wrongNote.textContent = JG.STATIONS[i].name + " looks normal. That cost 20 seconds. " + (S.wrong > 1 ? "Wrong clicks so far: " + S.wrong + "." : ""); V.goto("s" + i); sr(wrongNote.textContent); }
    }
    window.JGV.onPick = pick;
    if (S.checks) {
      V.set({ board: { status: status((function () { var o = {}; o[inc.st] = "a"; return o; })()), msg: "Signal: " + inc.sensorName + " out of range at " + JG.STATIONS[inc.st].short } });
      V.goto("s" + inc.st);
      var b = el("button", "jg-opt"); b.type = "button"; b.appendChild(html("span", "jg-ot", "Confirm: the " + JG.STATIONS[inc.st].name + " is out of standard (" + inc.sensorName + ")")); b.addEventListener("click", function () { pick(inc.st); }); stBtns.appendChild(b);
      S.live = inc.rate * JG.BPS * 20;
    } else {
      JG.STATIONS.forEach(function (s, i) { var b = el("button", "jg-opt jg-st"); b.type = "button"; b.appendChild(html("span", "jg-ot", s.name)); b.addEventListener("click", function () { pick(i); }); stBtns.appendChild(b); });
    }
    c.appendChild(stBtns); c.appendChild(wrongNote); c.appendChild(hint);
    c.appendChild(html("p", "jg-live", "Bad bottles made so far: <b id=\"jg-livenum\">0</b>"));
    setBoard(1, "Abnormality at " + (S.checks ? JG.STATIONS[inc.st].short : "an unknown station"), S.checks ? status((function () { var o = {}; o[inc.st] = "a"; return o; })()) : null);
    clearInterval(timer); timer = setInterval(function () {
      if (S.phase !== "detect") return;
      var secs = (performance.now() - t0) / 1000;
      if (!S.checks) {
        var lag = Math.min(inc.opDetectS, secs * 15 + 20 * S.wrong); S.live = inc.rate * JG.BPS * lag; S.plantMin = inc.onset + lag / 60;
        if (secs > 5 && hint.hidden) { hint.hidden = false; hint.textContent = "What you can see: " + inc.symptom + " Which station makes that?"; }
        if (secs > 14 && !pointBtn) { pointBtn = el("button", "lf-btn", "Point me at the station"); pointBtn.type = "button"; pointBtn.addEventListener("click", function () { V.set({ highlight: inc.st }); V.goto("s" + inc.st); }); c.appendChild(pointBtn); }
        if (lag >= inc.opDetectS) { logAdd("Nobody found it. The operators notice it themselves after " + Math.round(inc.opDetectS / 60) + " minutes.", "warn"); finishDetect(true); return; }
      }
      var ln = $("jg-livenum"); if (ln) ln.textContent = n0(S.live); tiles(S.live); setBoard(1, $("jg-livenum") ? (S.checks ? "Signal at " + JG.STATIONS[inc.st].short : "Abnormality, station not yet found") : "", S.checks ? status((function () { var o = {}; o[inc.st] = "a"; return o; })()) : null);
    }, 200);
  }
  function finishDetect(auto) {
    clearInterval(timer); window.JGV.onPick = null;
    var inc = JG.INC[S.i], secs = (performance.now() - S.t0) / 1000;
    var ch = S.ch[S.i]; ch.wrong = S.wrong; ch.lagS = S.checks ? 20 : Math.min(inc.opDetectS, secs * 15);
    var R = JG.resolve(S.i, ch, { checks: S.checks }); S.live = 0;
    S.plantMin = inc.onset + R.lagS / 60; V.set({ highlight: -1 }); V.goto("s" + inc.st);
    tiles(R.defDetect); logAdd("Found at the " + JG.STATIONS[inc.st].name + " after " + (R.lagS < 90 ? Math.round(R.lagS) + " seconds" : mins(R.lagS / 60)) + ". " + n0(R.defDetect) + " bad bottles made so far.", "ok");
    S.phase = "detect-done"; tracker(1); var c = card();
    c.appendChild(html("h2", "jg-h", "Found: " + JG.STATIONS[inc.st].name));
    c.appendChild(html("p", "jg-p", "<b>" + inc.name + ".</b> " + inc.symptom + " Time from onset to detection: <b>" + (R.lagS < 90 ? Math.round(R.lagS) + " seconds" : mins(R.lagS / 60)) + "</b>. Bad bottles made in that time: <b>" + n0(R.defDetect) + "</b>."));
    if (auto) c.appendChild(html("p", "jg-p", "You did not find it in time, so the operators noticed it themselves."));
    setBoard(1, "Detected: " + inc.name + " at " + JG.STATIONS[inc.st].short, status((function () { var o = {}; o[inc.st] = "a"; return o; })()));
    var b = el("button", "lf-btn pri jg-next", "Next: Stop"); b.type = "button"; b.addEventListener("click", stepStop); c.appendChild(b); b.focus({ preventScroll: true });
  }
  function stSt(code) { var o = {}; o[JG.INC[S.i].st] = code; return status(o); }
  function stepStop() {
    var inc = JG.INC[S.i]; S.phase = "stop"; tracker(2); var c = card();
    c.appendChild(html("h2", "jg-h", "Pull the Andon: how much do you stop?"));
    c.appendChild(html("p", "jg-todo", "<b>Your move:</b> pick one of the three options."));
    c.appendChild(html("p", "jg-p", "Choose the least you need to stop to protect the customer and the people. The bad bottles must not be passed on to the next station."));
    choices(c, JG.STOPS, function (k) {
      S.ch[S.i].stop = k; var R = JG.resolve(S.i, S.ch[S.i], { checks: S.checks }), s = JG.STOPS[k];
      V.set({ mode: k === 0 ? "run" : k === 1 ? "station" : "plant", stopSt: k === 1 ? inc.st : -1, leader: inc.st, board: { status: k === 2 ? ["r", "r", "r", "r", "r"] : stSt(k === 0 ? "a" : "r"), msg: k === 0 ? "Not stopped: " + inc.name + " continues" : "Stopped: " + inc.name + " at " + JG.STATIONS[inc.st].short, step: 2 } });
      S.live = R.defStop; tiles(R.defDetect + R.defStop);
      logAdd("Stop decision: " + s.t.toLowerCase() + ". " + (R.defStop ? n0(R.defStop) + " more bad bottles." : "No more bad bottles."), k === 0 ? "warn" : "ok");
      result(c, k === 1, "<b>" + s.why + "</b> " + (R.defStop ? "Extra bad bottles: " + n0(R.defStop) + "." : ""), stepFix, "Next: Correct");
    }, function (o) { return ""; });
    setBoard(2, "Choose the stop for " + inc.name, stSt("a"));
  }
  function stepFix() {
    var inc = JG.INC[S.i]; S.phase = "fix"; S.live = 0; tracker(3, "part 1 of 3: fix it now"); var c = card();
    c.appendChild(html("h2", "jg-h", "Correct the condition"));
    c.appendChild(html("p", "jg-todo", "<b>Your move:</b> pick the fix."));
    c.appendChild(html("p", "jg-p", "Fix what is wrong right now. This is the correction, not yet the solution. Evidence at the station:"));
    var ul = el("ul", "jg-ev"); inc.evidence.slice(0, 3).forEach(function (e) { ul.appendChild(html("li", null, e)); }); c.appendChild(ul);
    choices(c, inc.fixes, function (k) {
      S.ch[S.i].fix = k; var f = inc.fixes[k]; logAdd("Fix: " + f.t + ".", f.solves ? "ok" : "warn");
      result(c, f.solves, "<b>" + f.why + "</b> Line stopped for this: " + f.min + " min.", stepContain, "Next: contain the suspect bottles");
    }, function (o) { return o.min + " min stopped"; });
    setBoard(3, "Correcting: " + inc.name, stSt("r"));
  }
  function stepContain() {
    var inc = JG.INC[S.i]; S.phase = "contain"; tracker(3, "part 2 of 3: suspect bottles"); var c = card();
    var base = JG.resolve(S.i, { lagS: S.ch[S.i].lagS, wrong: S.ch[S.i].wrong, stop: S.ch[S.i].stop, fix: S.ch[S.i].fix }, { checks: S.checks });
    c.appendChild(html("h2", "jg-h", "Contain the suspect bottles"));
    c.appendChild(html("p", "jg-todo", "<b>Your move:</b> pick how many bottles to hold."));
    c.appendChild(html("p", "jg-p", "Bottles made since the fault began could be bad, and good ones are mixed in with them. Roughly <b>" + n0(base.suspect) + "</b> bottles were made between onset and the stop. Which do you pull into the hold area to check? Checking costs about 3 seconds a bottle."));
    choices(c, JG.CONTAIN, function (k) {
      S.ch[S.i].contain = k; var R = JG.resolve(S.i, S.ch[S.i], { checks: S.checks }); V.set({ hold: (S.cum.held || 0) + R.held });
      logAdd("Held " + n0(R.held) + " bottles for checking. " + (R.escaped >= 1 ? n0(R.escaped) + " bad bottles escape." : "No bad bottles escape."), R.escaped >= 1 ? "warn" : "ok");
      result(c, R.escaped < 1, "Held <b>" + n0(R.held) + "</b> bottles: <b>" + n0(R.heldBad) + "</b> bad, " + n0(R.heldGood) + " good (about " + mins(R.inspectMin) + " of checking). Bad bottles not held, and so shipped: <b>" + n0(R.escaped) + "</b>." + (k === 2 ? " That is a lot of good product checked for no reason." : k === 0 ? " The rest of the suspect bottles are already in cases." : ""), stepRestart, "Next: restart");
    }, null);
  }
  function stepRestart() {
    var inc = JG.INC[S.i]; S.phase = "restart"; tracker(3, "part 3 of 3: restart"); var c = card();
    c.appendChild(html("h2", "jg-h", "Restart"));
    c.appendChild(html("p", "jg-todo", "<b>Your move:</b> pick how to restart."));
    c.appendChild(html("p", "jg-p", "The fix is in. Do you prove it worked before the line runs?"));
    choices(c, JG.RESTART, function (k) {
      S.ch[S.i].restart = k; var R = JG.resolve(S.i, S.ch[S.i], { checks: S.checks }), f = inc.fixes[S.ch[S.i].fix], fail = R.restartFail;
      var msg;
      if (k === 0) msg = f.solves ? "The check bottle is good. The line runs." : "The check bottle fails: the first fix did not work. You go back and do the right fix (" + JG.INC[S.i].fixes.filter(function (x) { return x.solves; })[0].min + " min), then check again. No bad bottles reached the line.";
      else msg = fail ? (f.solves ? "The fix did not hold. About five minutes of bad bottles come off the line before anyone sees it, and the line stops again for 10 minutes." : "The first fix did not work and nobody checked. Five more minutes of bad bottles come off before it is stopped again.") : "It held this time. That was luck: the check would have cost 3 minutes.";
      if (fail) { S.live = R.defRestart; tiles(R.defDetect + R.defStop + R.defRestart); }
      logAdd("Restart " + (k === 0 ? "after a check bottle" : "straight away") + ". " + (fail ? "Failed." : "OK."), fail ? "warn" : "ok");
      result(c, !fail, "<b>" + msg + "</b>" + (fail ? " Extra bad bottles: " + n0(R.defRestart) + "." : ""), function () { finishCorrect(R); }, "Next: Prevent");
    }, function (o, k) { return k === 0 ? "3 min" : "0 min"; });
  }
  function finishCorrect(R) {
    V.set({ mode: "run", stopSt: -1, leader: -1, fault: null, mango: true, board: { status: ["g", "g", "g", "g", "g"], msg: "Restarted after " + JG.INC[S.i].name } });
    S.plantMin += R.down + (R.defStop + R.defRestart) / (JG.INC[S.i].rate * JG.BPS * 60); stepCause();
  }
  function stepCause() {
    var inc = JG.INC[S.i]; S.phase = "cause"; tracker(4, "part 1 of 2: find the cause"); var c = card();
    c.appendChild(html("h2", "jg-h", "Find the cause with evidence"));
    c.appendChild(html("p", "jg-todo", "<b>Your move:</b> read the evidence, then pick the cause that fits it."));
    c.appendChild(html("p", "jg-p", "The line is running again. Without this step you will be stopping for the same reason next week. Which cause fits all of the evidence?"));
    var ul = el("ul", "jg-ev"); inc.evidence.forEach(function (e) { ul.appendChild(html("li", null, e)); }); c.appendChild(ul);
    setBoard(4, "Investigating: " + inc.name);
    choices(c, inc.causes, function (k) {
      S.ch[S.i].cause = k; var o = inc.causes[k]; logAdd("Cause chosen: " + o.t + ".", o.ok ? "ok" : "warn");
      result(c, o.ok, "<b>" + (o.ok ? "Right. " : "Not supported by the evidence. ") + "</b>" + o.why, stepCounter, "Next: countermeasure");
    }, null);
  }
  function stepCounter() {
    var inc = JG.INC[S.i]; S.phase = "counter"; tracker(4, "part 2 of 2: change the process"); var c = card();
    c.appendChild(html("h2", "jg-h", "Change the process so it cannot come back"));
    c.appendChild(html("p", "jg-todo", "<b>Your move:</b> pick the countermeasure."));
    c.appendChild(html("p", "jg-p", "Pick the countermeasure that goes after the cause and that does not depend on someone remembering."));
    choices(c, inc.counters, function (k) {
      S.ch[S.i].counter = k; var R = JG.resolve(S.i, S.ch[S.i], { checks: S.checks }), o = inc.counters[k];
      logAdd("Countermeasure: " + o.t + ".", o.ok ? "ok" : "warn");
      var rep = R.repeat ? " <b>The same fault comes back later this shift:</b> " + n0(R.repDef) + " more bad bottles and " + mins(R.repDown) + " stopped." : " <b>Does not come back this shift.</b>";
      result(c, !R.repeat, "<b>" + o.why + "</b>" + rep, function () { closeIncident(R); }, S.i < 2 ? "Next fault" : "See the result");
    }, null);
  }
  function closeIncident(R) {
    var R2 = JG.resolve(S.i, S.ch[S.i], { checks: S.checks });
    S.cum.bad += R2.defTotal; S.cum.held += R2.held; S.cum.escaped += R2.escaped; S.cum.stopMin += R2.down; S.cum.lost += R2.lost;
    V.set({ hold: S.cum.held, fault: null }); tiles(); S.live = 0;
    if (S.i < 2) { S.i++; startIncident(); } else finish();
  }

  /* ---------- result ---------- */
  function finish() {
    S.phase = "result"; clearInterval(timer); V.set({ mode: "run", stopSt: -1, leader: -1, fault: null, highlight: -1 }); V.goto("all"); S.plantMin = 480;
    var opts = { checks: S.checks }, T = JG.total(S.ch, opts), Bs = JG.baseline(), Rf = JG.total(JG.best(), opts);
    S.cum.bad = T.defective; S.cum.escaped = T.escaped; S.cum.stopMin = T.down; S.cum.lost = T.lost; S.cum.held = T.held; S.live = 0; setBoard(0, "Shift complete", ["g", "g", "g", "g", "g"]); tiles(); tracker(0);
    logAdd("Shift over.", "");
    var c = card();
    c.appendChild(html("h2", "jg-h", "Your shift against a plant with no Jidoka"));
    c.appendChild(html("p", "jg-p", "Same three faults, same line, three ways. <b>No Jidoka:</b> the faults are found at end-of-line inspection or by the customer, the line runs until detection, then a quick fix is the only response. <b>Your shift:</b> the choices you made. <b>Good response:</b> one sound answer to every step" + (S.checks ? ", with station checks on." : ".")));
    var rows = [
      ["Bad bottles made", Bs.defective, T.defective, Rf.defective, n0],
      ["Bad bottles that reached customers", Bs.escaped, T.escaped, Rf.escaped, n0],
      ["Average time to detect", Bs.detectS / 3 / 60, T.detectS / 3 / 60, Rf.detectS / 3 / 60, mins],
      ["Bottles held for checking", Bs.held, T.held, Rf.held, n0],
      ["Minutes the line was stopped", Bs.down, T.down, Rf.down, mins],
      ["Bottles not made because of stops", Bs.lost, T.lost, Rf.lost, n0],
      ["Faults that came back", Bs.repeats, T.repeats, Rf.repeats, n0]
    ];
    var tb = el("table", "jg-tab"); var th = el("thead"); th.innerHTML = "<tr><th></th><th>No Jidoka</th><th>Your shift</th><th>Good response</th></tr>"; tb.appendChild(th); var tbd = el("tbody");
    rows.forEach(function (r) { var tr = el("tr"); tr.appendChild(el("th", null, r[0])); tr.appendChild(el("td", null, r[4](r[1]))); var td = el("td", r[2] < r[1] ? "lf-better" : r[2] > r[1] ? "lf-worse" : "", r[4](r[2])); tr.appendChild(td); tr.appendChild(el("td", null, r[4](r[3]))); tbd.appendChild(tr); });
    tb.appendChild(tbd); var sc = el("div", "lf-scroll"); sc.appendChild(tb); c.appendChild(sc);
    var cut = Bs.escaped > 0 ? Math.round((1 - T.escaped / Bs.escaped) * 100) : 0;
    c.appendChild(html("p", "jg-p", "<b>" + (T.escaped < 1 ? "No bad bottle reached a customer." : n0(T.escaped) + " bad bottles reached customers, " + (cut >= 0 ? cut + "% fewer" : Math.abs(cut) + "% more") + " than with no Jidoka.") + "</b> " + (T.repeats ? T.repeats + " fault" + (T.repeats > 1 ? "s" : "") + " came back because the cause or the countermeasure was not right." : "None of the faults came back.") + " Stopping costs line time, but prevents defects and recurrence. Compare the stop minutes and the bottles not made alongside escapes.", ""));
    // per-fault
    var det = el("details", "jg-det"); det.appendChild(el("summary", null, "Your choices, fault by fault"));
    JG.INC.forEach(function (inc, i) { var ch = S.ch[i], R = T.per[i]; var d = el("div", "jg-pf"); d.appendChild(html("h4", null, (i + 1) + ". " + inc.name + " at the " + JG.STATIONS[inc.st].name));
      var ul = el("ul"); [["Detect", "found after " + (R.lagS < 90 ? Math.round(R.lagS) + " s" : mins(R.lagS / 60)) + (ch.wrong ? ", " + ch.wrong + " wrong click" + (ch.wrong > 1 ? "s" : "") : "")], ["Stop", JG.STOPS[ch.stop].t], ["Correct", inc.fixes[ch.fix].t + "; " + JG.CONTAIN[ch.contain].t.toLowerCase() + "; " + JG.RESTART[ch.restart].t.toLowerCase()], ["Prevent", "cause: " + inc.causes[ch.cause].t + "; countermeasure: " + inc.counters[ch.counter].t]].forEach(function (x) { ul.appendChild(html("li", null, "<b>" + x[0] + ":</b> " + x[1])); }); d.appendChild(ul); det.appendChild(d); });
    c.appendChild(det);
    c.appendChild(html("p", "jg-fine", "Illustrative model. Rates and times are assumptions, not plant data. This challenge compares estimated incident consequences, including later discovery or recurrence; the Simulation tab is the time-bounded eight-hour comparison."));
    var again = el("button", "lf-btn pri jg-next", "Play again" + (S.checks ? " with station checks off" : " with station checks on")); again.type = "button"; again.addEventListener("click", function () { S.checks = !S.checks; setup(); }); c.appendChild(again);
    var same = el("button", "lf-btn jg-next", "Play again, same setting"); same.type = "button"; same.addEventListener("click", setup); c.appendChild(same);
    sr("Shift finished. " + n0(T.escaped) + " bad bottles reached customers against " + n0(Bs.escaped) + " with no Jidoka.");
  }

  /* ---------- page wiring ---------- */
  function init() {
    V = window.JGV.create($("jg-canvas"), $("jg-stage"), $("jg-lbls"));
    if (!V) { window.JGV.detected = {}; $("jg-nogl").hidden = false; V = { set: function () {}, goto: function () {}, reset: function () {} }; window.JGV.onPick = null; }
    var originalGoto = V.goto;
    V.goto = function (name) { originalGoto.call(V, name); doc.querySelectorAll("[data-cam]").forEach(function (x) { x.setAttribute("aria-pressed", String(x.getAttribute("data-cam") === name)); }); };
    doc.querySelectorAll("[data-cam]").forEach(function (b) { b.addEventListener("click", function () { V.goto(b.getAttribute("data-cam")); }); });
    doc.querySelector("[data-cam=all]").setAttribute("aria-pressed", "true");
    var L = $("jg-left"), R = $("jg-right"), ol = $("jg-open-left"), or = $("jg-open-right");
    function toggle(p, btn, other, obtn) { var o = p.classList.toggle("open"); btn.setAttribute("aria-expanded", o); if (o) { other.classList.remove("open"); obtn.setAttribute("aria-expanded", "false"); } }
    ol.addEventListener("click", function () { toggle(L, ol, R, or); }); or.addEventListener("click", function () { toggle(R, or, L, ol); });
    if (window.innerWidth <= 900) { L.classList.add("open"); ol.setAttribute("aria-expanded", "true"); }
    window.JGUI = { S: S, setup: setup, V: V, stop: function () { clearInterval(timer); clearInterval(runT); S.phase = "off"; window.JGV.onPick = null; } };
    doc.dispatchEvent(new Event("jgui-ready"));
    if (!/[?&]mode=sim/.test(location.search) && /[?&]mode=challenge/.test(location.search)) setup(); else if (!window.JGSIM) setup();
  }
  if (window.JGV && window.JGV.create) init(); else doc.addEventListener("jgv-ready", init);
})();
