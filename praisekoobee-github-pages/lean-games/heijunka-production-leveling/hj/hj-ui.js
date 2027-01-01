/* Heijunka Production Leveling Challenge: screen, controls, board, dashboard, replay, compare and progress.
   The engine (hj-engine.js) decides everything. This file only shows it and collects the learner's choices. */
(function () {
  "use strict";
  const HJ = window.HJ, D = HJ.D, A = window.HJA, $ = (id) => document.getElementById(id);
  const { pc, f0, f1, chip, DAYS, NAMEP, PCOL, DIFF, ROUNDS } = A;
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const PAT = ["A", "B", "A", "C", "B", "A"];
  const WORK = HJ.WORK, SN = A.SN;

  /* ---------- state ---------- */
  const S = (A.S = {
    diff: "intermediate", round: 1, step: 0, wipCap: 40, res: null, t: 0, playing: false, speed: 20, pre: null, ans: {}, runs: {}, scores: {}, showAll: false, view2d: false, dock: true, dirty: false,
    cfg: {
      1: { batch: 240 }, 2: { rule: "arrival", ot: 0 }, 3: { rate: 96, open: [0, 0, 0], ot: 0, paced: false },
      4: { pattern: ["A", "A", "A", "B", "B", "C"], q: 16, rate: 96, open: [22, 15, 7], ot: 0, paced: false },
      5: { N: 16, cols: [null, null, null, null, null, null], atPitch: true, open: [22, 15, 7], ot: 0 },
      6: { scn: "combo", H: 5, N: 16, buffer: 44, otMax: 30, pattern: PAT.slice(), atPitch: true, open: [22, 15, 7] },
      7: { dis: ["bk", "ms", "qd"], H: 5, N: 16, buffer: 44, otMax: 30, pattern: PAT.slice(), atPitch: true, open: [22, 15, 7], resp: { lookahead: false, reliab: false, quick: false } },
      8: { smedIds: [], q: 4, pattern: PAT.slice(), open: [22, 15, 7] },
      9: { Q: [8, 8, 8], K: [3, 2, 1], W: 60, lag: 15, ot: 0, limit: null },
      10: { plan: "pattern", scn: "base", dis: [], batch: 240, rate: 96, pattern: PAT.slice(), q: 8, N: 16, cols: [null, null, null, null, null, null], atPitch: true, H: 5, buffer: 44, otMax: 30, open: [22, 15, 7] }
    }
  });
  const DEF = JSON.parse(JSON.stringify(S.cfg));
  let store = { diff: "intermediate", done: {}, best: {}, saved: [] };
  try { const x = JSON.parse(localStorage.getItem("hj-v1") || "null"); if (x) store = Object.assign(store, x); } catch (e) { }
  function save() { try { localStorage.setItem("hj-v1", JSON.stringify(store)); } catch (e) { } }
  S.diff = DIFF[store.diff] ? store.diff : "intermediate";

  /* ---------- small helpers ---------- */
  const getp = (o, path) => path.split(".").reduce((a, k) => (a == null ? a : a[k]), o);
  function setp(o, path, v) { const ks = path.split("."); let a = o; for (let i = 0; i < ks.length - 1; i++) a = a[ks[i]]; a[ks[ks.length - 1]] = v; }
  const cfgNow = () => S.cfg[S.round];
  const R = () => ROUNDS[S.round];
  const stepsOf = () => R().steps;
  const clk = (t, cal) => { const d = cal.dayOf(t), m = Math.max(0, t - cal.start(d)), mm = 7 * 60 + m; return DAYS[d] + " " + String(Math.floor(mm / 60)).padStart(2, "0") + ":" + String(Math.floor(mm % 60)).padStart(2, "0"); };
  function live(msg) { const e = $("hj-sr"); if (e) e.textContent = msg; }

  /* ---------- running ---------- */
  function wins(res) { return res.cal.wins; }
  function wTot(res) { return wins(res).reduce((a, w) => a + (w[1] - w[0]), 0); }
  function wToT(res, w) { let acc = 0; for (const x of wins(res)) { const L = x[1] - x[0]; if (w <= acc + L + 1e-9) return x[0] + Math.max(0, w - acc); acc += L; } return res.cal.end(4); }
  function tToW(res, t) { let acc = 0; for (const x of wins(res)) { if (t <= x[0]) return acc; if (t <= x[1]) return acc + (t - x[0]); acc += x[1] - x[0]; } return acc; }
  function samples(res) {
    if (res.sm) return res.sm; const out = [], U = res.units; let ps = 0;
    for (let d = 0; d < 5; d++) for (let t = res.cal.start(d); t <= res.cal.end(d) + 1e-6; t += 15) {
      let wip = 0; for (const u of U) { if (u.rel > t) break; if (u.leave > t) wip++; }
      let fg = res.series[0].fg; for (const s of res.series) { if (s.t <= t) fg = s.fg; else break; }
      out.push({ t, w: tToW(res, t), wip, fg: fg[0] + fg[1] + fg[2] });
    }
    return (res.sm = out);
  }

  function runRound(n) {
    const res = A.runN(n); res.round = n;
    const sc = n === 8 ? null : null; S.runs[n] = { res, cfg: JSON.parse(JSON.stringify(S.cfg[n])), wip: S.wipCap, diff: S.diff };
    return res;
  }
  function decisionRatio(n) { const a = S.ans[n] || {}, ids = ROUNDS[n].steps.filter((s) => s.t === "calc" || s.t === "predict").map((s) => s.id); if (!ids.length) return 0.5; return ids.filter((id) => a[id] && a[id].ok).length / ids.length; }
  function scoreOf(n, res) { return HJ.score(res, { volumeOnly: n === 3, decision: decisionRatio(n) }); }
  function doRun() {
    const n = S.round, res = runRound(n);
    // evaluate the prediction made before the run
    const st = stepsOf().find((s) => s.t === "predict"); if (st) { S.ans[n] = S.ans[n] || {}; const a = S.ans[n][st.id]; const corr = st.correct(res); S.ans[n][st.id] = { val: a ? a.val : null, ok: !!a && a.val === corr, correct: corr, made: !!a }; }
    const sc = scoreOf(n, res); S.scores[n] = sc; S.res = res; S.dirty = false;
    if (!store.best[n] || sc.total > store.best[n]) store.best[n] = sc.total; if (sc.pass || n <= 2) store.done[n] = true; save();
    view && view.setResult && view.setResult(res); setBoardView();
    S.t = 0; S.playing = true; S.step = stepsOf().length - 1; onTime(true); renderAll();
    live("Run finished. Score " + sc.total + " out of 100. The replay is playing.");
  }

  /* ---------- left panel ---------- */
  function ctlHTML(c, cfg) {
    const id = "c_" + c.k.replace(/\./g, "_");
    if (c.type === "seg") {
      const cur = c.k === "wipCap" ? S.wipCap : getp(cfg, c.k);
      return '<div class="hj-ctl"><div class="hj-cl" id="' + id + '">' + esc(c.label) + '</div><div class="hj-seg" role="group" aria-labelledby="' + id + '">' + c.opts.map((o) => { const v = Array.isArray(o) ? o[0] : o, lb = Array.isArray(o) ? o[1] : o; return '<button type="button" class="lf-btn" data-ctl="' + c.k + '" data-val=\'' + JSON.stringify(v) + '\' aria-pressed="' + (JSON.stringify(cur) === JSON.stringify(v)) + '">' + esc(lb) + "</button>"; }).join("") + "</div>" + (c.hint ? '<p class="hj-hint">' + esc(c.hint) + "</p>" : "") + "</div>";
    }
    if (c.type === "range") {
      const cur = c.k === "wipCap" ? S.wipCap : getp(cfg, c.k);
      return '<div class="hj-ctl"><label class="hj-cl" for="' + id + '">' + esc(c.label) + ' <output id="' + id + '_o">' + cur + (c.unit ? " " + c.unit : "") + '</output></label><input id="' + id + '" type="range" class="hj-rng" data-ctl="' + c.k + '" min="' + c.min + '" max="' + c.max + '" step="' + c.step + '" value="' + cur + '" data-unit="' + (c.unit || "") + '">' + (c.hint ? '<p class="hj-hint">' + esc(c.hint) + "</p>" : "") + "</div>";
    }
    if (c.type === "select") {
      const cur = getp(cfg, c.k);
      return '<div class="hj-ctl"><label class="hj-cl" for="' + id + '">' + esc(c.label) + '</label><select id="' + id + '" class="hj-sel" data-ctl="' + c.k + '">' + c.opts.map((o) => '<option value="' + o[0] + '"' + (o[0] === cur ? " selected" : "") + ">" + esc(o[1]) + "</option>").join("") + "</select>" + (c.k === "scn" ? '<p class="hj-hint">' + esc(A.SCN_TXT ? A.SCN_TXT[cur] : "") + "</p>" : "") + "</div>";
    }
    if (c.type === "multi") {
      const cur = getp(cfg, c.k) || [];
      return '<fieldset class="hj-ctl hj-fs"><legend class="hj-cl">' + esc(c.label) + "</legend>" + c.opts.map((o) => '<label class="hj-ck"><input type="checkbox" data-ctl="' + c.k + '" data-multi="' + o[0] + '"' + (cur.indexOf(o[0]) >= 0 ? " checked" : "") + '><span><b>' + esc(o[1]) + "</b><br><small>" + esc(o[2]) + "</small></span></label>").join("") + "</fieldset>";
    }
    if (c.type === "pattern") {
      const cur = getp(cfg, c.k);
      return '<div class="hj-ctl"><div class="hj-cl">' + esc(c.label) + '</div><div class="hj-pat" role="group" aria-label="Pattern slots">' + cur.map((p, i) => '<button type="button" class="hj-slot" data-slot="' + i + '" draggable="true" style="--pc:' + PCOL["ABC".indexOf(p)] + '" aria-label="Slot ' + (i + 1) + ", Product " + p + '. Press to change.">' + p + "<small>" + (i + 1) + "</small></button>").join("") + '</div><div class="hj-tray" aria-label="Cards to drag into a slot">' + ["A", "B", "C"].map((p) => '<span class="hj-card" draggable="true" data-card="' + p + '" style="--pc:' + PCOL["ABC".indexOf(p)] + '">' + p + "</span>").join("") + '<span class="hj-hint">Drag a card into a slot, or press a slot to change it.</span></div><div class="hj-mixline">' + mixLine(cur) + "</div></div>";
    }
    return "";
  }
  function mixLine(pat) { const n = [0, 0, 0]; pat.forEach((p) => n["ABC".indexOf(p)]++); const ok = n[0] === 3 && n[1] === 2 && n[2] === 1; return "Pattern: " + n[0] + " A, " + n[1] + " B, " + n[2] + " C. " + (ok ? '<b class="hj-ok">Matches 3 : 2 : 1.</b>' : '<b class="hj-bad">Demand is 3 : 2 : 1.</b>'); }

  function checkHTML() {
    const n = S.round, pre = S.pre; if (!pre) return "";
    const m = pre.m, f = HJ.feasibility(pre), wl = m.load.weld, tot = wl.reduce((a, x) => a + x, 0), av = [0, 1, 2, 3, 4].reduce((a, d) => a + (pre.cal.end(d) - pre.cal.start(d)), 0);
    const by = [0, 0, 0]; pre.units.forEach((u) => by[u.p]++);
    const dayMax = Math.max(...wl), per = pre.units.length ? m.co.weld.n / 5 : 0;
    let h = '<div class="hj-chk" role="status"><div class="hj-chk-h">Check before you run</div><ul>';
    h += "<li>Planned this week: <b>" + pre.planned + "</b> units (" + by.join(" A, ").replace(/(\d+) A, (\d+) A, /, "$1 A, $2 B, ") + ")</li>";
    h = h.replace(/<li>Planned this week[^]*?<\/li>/, "<li>Planned this week: <b>" + pre.planned + "</b> units: " + by[0] + " A, " + by[1] + " B, " + by[2] + " C (demand 240, 160, 80).</li>");
    if (n !== 1 && n !== 9) h += "<li>Welding needs <b>" + f0(tot) + "</b> min of work and changeovers (" + pc(av ? tot / av : 0) + " of " + f0(av) + " min). Busiest planned day: " + f0(dayMax) + " of 450 min. About " + f1(per) + " weld changeovers a day.</li>";
    h += f.ok ? '<li class="hj-ok">Feasible: every station has the time it needs, day by day.</li>' : '<li class="hj-bad">Not feasible: ' + (f.issues[0] ? "by " + DAYS[f.issues[0].d] + " the " + SN[f.issues[0].s].toLowerCase() + " station needs " + f0(f.issues[0].need) + " min and has " + f0(f.issues[0].have) + ". A plan like this scores no capacity points and is capped below passing." : "") + "</li>";
    if (f.shortOfDemand > 0) h += '<li class="hj-bad">The plan builds ' + f0(f.shortOfDemand) + " fewer units than the week's demand.</li>";
    h += "</ul></div>";
    return h;
  }

  function stepBody() {
    const st = stepsOf()[S.step], n = S.round, cfg = cfgNow();
    if (!st) return "";
    if (st.t === "read") return "<h3 class=\"hj-sh\">" + esc(st.h) + "</h3>" + st.html();
    if (st.t === "calc") {
      const a = (S.ans[n] || {})[st.id];
      return '<h3 class="hj-sh">' + esc(st.h) + '</h3><p>' + esc(st.q) + '</p><div class="hj-calc"><input type="number" step="any" id="hj-in" aria-label="Your answer in ' + esc(st.unit) + '" value="' + (a && a.val != null ? a.val : "") + '" inputmode="decimal"> <span>' + esc(st.unit) + '</span> <button type="button" class="lf-btn pri" data-act="check">Check</button></div>' +
        (a && a.checked ? '<div class="hj-fb ' + (a.ok ? "ok" : "bad") + '" role="status"><b>' + (a.ok ? "Right." : "Not quite.") + "</b> " + esc(st.exp) + "</div>" : "") + (DIFF[S.diff].hints && !(a && a.checked) ? '<p class="hj-hint">Hint: ' + hintCalc(st) + "</p>" : "");
    }
    if (st.t === "predict") {
      const a = (S.ans[n] || {})[st.id];
      return '<h3 class="hj-sh">' + esc(st.h) + "</h3><p>" + esc(st.q) + '</p><div class="hj-seg" role="group" aria-label="Your prediction">' + st.opts.map((o) => '<button type="button" class="lf-btn" data-act="predict" data-val="' + esc(o) + '" aria-pressed="' + (a && a.val === o) + '">' + esc(o) + "</button>").join("") + '</div><p class="hj-hint">Your guess is checked after the run. It counts toward decision quality.</p>';
    }
    if (st.t === "set") {
      let h = '<h3 class="hj-sh">' + esc(st.h) + "</h3>";
      if (DIFF[S.diff].hints && st.hint) h += '<p class="hj-hint hj-hl">' + esc(st.hint) + "</p>";
      h += st.ctl.map((c) => ctlHTML(c, cfg)).join("");
      if (st.unsafe) h += '<div class="hj-ctl hj-lock"><div class="hj-cl">Not available</div><button type="button" class="lf-btn" disabled aria-disabled="true">Skip inspection or bypass a guard to catch up</button><p class="hj-hint">The plant does not run a machine with a guard bypassed or ship parts that have not been inspected. These options are not offered.</p></div>';
      if (st.adv && st.adv.length) h += '<details class="hj-more"><summary>More controls</summary>' + st.adv.map((c) => ctlHTML(c, cfg)).join("") + "</details>";
      h += checkHTML();
      return h;
    }
    if (st.t === "run") {
      return '<h3 class="hj-sh">Run the week</h3><p>' + esc(R().mission) + '</p><p class="hj-small">The week runs on a fixed clock with no randomness (unless the difficulty adds some, and then it is the same every time). Run it, watch the plant, and read what happened.</p><p><button type="button" class="lf-btn pri hj-big" data-act="run">Run the week</button></p>' + checkHTML();
    }
    if (st.t === "review") return reviewHTML();
    return "";
  }
  function hintCalc(st) { return st.id === "takt" ? "net time ÷ demand." : st.id === "avg" ? "total ÷ number of days." : st.id === "gap" ? "subtract running totals and take the largest gap." : st.id === "mixB" ? "6 units × the share of B." : st.id === "pitch" ? "takt × pack-out." : "work it through with the numbers shown."; }

  function reviewHTML() {
    const n = S.round, res = S.runs[n] && S.runs[n].res; if (!res) return '<p>Run the week first.</p><p><button type="button" class="lf-btn pri" data-act="run">Run the week</button></p>';
    const sc = S.scores[n] || scoreOf(n, res), rv = R().review(res, sc), P = sc.parts, mx = { demand: 25, level: 20, inventory: 15, changeover: 15, capacity: 15, decision: 10 };
    const NM = { demand: "Demand fulfillment", level: "Production leveling", inventory: "Inventory management", changeover: "Changeover management", capacity: "Capacity feasibility", decision: "Decision quality" };
    let h = '<div class="hj-score"><div class="hj-big-n ' + (sc.pass ? "ok" : "bad") + '">' + sc.total + '<small>/100</small></div><div><b>' + (sc.pass ? "Passed" : "Not yet passing") + "</b><br><span class=\"hj-small\">Pass mark 80 and a feasible plan." + (n <= 2 ? " Rounds 1 and 2 are baselines: the result is saved so later rounds can be compared with it." : "") + (sc.flags.indexOf("infeasible") >= 0 ? " Capped at 49: the plan is not feasible." : "") + (sc.flags.indexOf("service") >= 0 ? " Capped at 79: on-time delivery is under 90 percent." : "") + "</span></div></div>";
    h += '<div class="hj-cats">' + Object.keys(mx).map((k) => '<div class="hj-cat"><span>' + NM[k] + "</span><i><u style=\"width:" + Math.round((P[k] / mx[k]) * 100) + '%"></u></i><b>' + f1(P[k]) + "/" + mx[k] + "</b></div>").join("") + "</div>";
    const a = S.ans[n] || {}, wrong = [];
    stepsOf().forEach((s) => { if (s.t === "calc" && !(a[s.id] && a[s.id].ok)) wrong.push("Calculation \"" + s.h.toLowerCase() + "\": " + (a[s.id] && a[s.id].checked ? "your answer was off. " : "not answered. ") + s.exp); if (s.t === "predict") { const x = a[s.id]; if (!x || !x.ok) wrong.push("Prediction: you said " + (x && x.val ? "\"" + x.val + "\"" : "nothing") + ", the run says \"" + (x ? x.correct : "") + "\"."); } });
    if (!sc.feasible) wrong.push("The plan was not feasible, so capacity points were not awarded.");
    if (res.m.service < 0.9) wrong.push("On-time delivery was " + pc(res.m.service) + ", under the 90 percent line.");
    h += '<div class="hj-rv"><h4>What you attempted</h4><p>' + esc(rv.attempt) + "</p><h4>What happened</h4><p>" + esc(rv.happened) + "</p><h4>Why it happened</h4><p>" + esc(rv.why) + "</p><h4>The Heijunka principle</h4><p>" + esc(rv.principle) + "</p><h4>The trade-offs</h4><p>" + esc(rv.tradeoffs) + "</p><h4>What could be better</h4><p>" + esc(rv.improve) + "</p><h4>In a real plant</h4><p>" + esc(rv.real) + "</p>";
    if (rv.qa) h += "<h4>Questions to think about</h4><dl>" + rv.qa.map((x) => "<dt>" + esc(x.q) + "</dt><dd>" + esc(x.a) + "</dd>").join("") + "</dl>";
    if (wrong.length) h += "<h4>What to look at again</h4><ul>" + wrong.map((x) => "<li>" + esc(x) + "</li>").join("") + "</ul>";
    h += "<h4>How the numbers work</h4><p>" + esc(rv.calc) + "</p></div>";
    h += '<div class="hj-nav"><button type="button" class="lf-btn" data-act="again">Change something and run again</button> <button type="button" class="lf-btn" data-act="savescn">Save this run</button> <button type="button" class="lf-btn" data-act="compare">Compare strategies</button> ' + (n < 10 ? '<button type="button" class="lf-btn pri" data-act="nextround">Next round: ' + esc(ROUNDS[n + 1].title) + "</button>" : "") + "</div>";
    return h;
  }

  function roundBar() {
    return '<nav class="hj-rounds" aria-label="Rounds">' + Object.keys(ROUNDS).map((k) => '<button type="button" class="hj-rb' + (+k === S.round ? " on" : "") + (store.done[k] ? " done" : "") + '" data-round="' + k + '" aria-label="Round ' + k + ", " + esc(ROUNDS[k].title) + (store.done[k] ? ", passed" : "") + '" aria-current="' + (+k === S.round) + '">' + k + "</button>").join("") + "</nav>";
  }
  function renderLeft() {
    const r = R(), st = stepsOf(), i = S.step, last = i >= st.length - 1, isRun = st[i].t === "run", isRev = st[i].t === "review";
    let h = '<header><p class="lf-kick">Lean Games &middot; Production leveling</p><h1>Heijunka Challenge</h1></header>' + roundBar();
    h += '<div class="hj-rt"><b>Round ' + r.no + ". " + esc(r.title) + '</b><p class="hj-small">' + esc(r.mission) + '</p></div>';
    h += '<div class="hj-stepbar" aria-hidden="true">' + st.map((s, k) => '<i class="' + (k < i ? "past" : k === i ? "on" : "") + '"></i>').join("") + '</div><p class="hj-small hj-stepno">Step ' + (i + 1) + " of " + st.length + "</p>";
    h += '<p class="hj-next">' + (isRev ? "Read the result, compare strategies, then retry or advance to the next round." : isRun ? "Run the week. The replay controls let you pause, step or jump to Friday." : "Read the task, make your choice or enter your answer, then choose Next.") + '</p><div class="hj-body" id="hj-body" tabindex="0" role="region" aria-label="Current round instructions and task">' + stepBody() + "</div>";
    if (!isRev) h += '<div class="hj-nav">' + (i > 0 ? '<button type="button" class="lf-btn" data-act="back">Back</button>' : "") + (!isRun ? '<button type="button" class="lf-btn pri" data-act="next">' + (st[i + 1] && st[i + 1].t === "run" ? "Go to the run" : "Next") + "</button>" : "") + "</div>";
    else h += '<div class="hj-nav"><button type="button" class="lf-btn" data-act="back">Back to controls</button></div>';
    $("hj-left").innerHTML = h;
    const sr = $("hj-sr"); const body = $("hj-body"); if (body) body.scrollTop = 0;
  }

  /* ---------- the production schedule strip and the Heijunka box (dock) ---------- */
  function rle(units, n) {
    let out = [], cur = null, c = 0;
    units.slice(0, n).forEach((u) => { if (u === cur) c++; else { if (cur != null) out.push([cur, c]); cur = u; c = 1; } }); if (cur != null) out.push([cur, c]); return out;
  }
  function showBox() { const n = S.round, st = stepsOf()[S.step]; return (n === 5) || (n === 10 && cfgNow().plan === "box"); }
  function dockHTML() {
    const n = S.round, pre = S.pre; if (!pre) return "";
    const c = cfgNow(); let h = "";
    if (n === 9) {
      h += '<div class="hj-dk-h"><b>Kanban board</b> <span class="hj-small">One card is one container. The supermarket starts full: cards × container = starting stock. Takt ' + f1(D.takt) + " min per unit, pitch " + f1(pre.pitch || D.takt * c.Q[0]) + " min for a container of " + c.Q[0] + ".</span></div><div class=\"hj-kb\">";
      for (let p = 0; p < 3; p++) h += '<div class="hj-kbr"><b style="background:' + PCOL[p] + '">' + NAMEP[p] + "</b>" + Array.from({ length: c.K[p] }, () => '<span class="hj-kc" style="--pc:' + PCOL[p] + '" title="Kanban card: one container of ' + c.Q[p] + '">' + c.Q[p] + "</span>").join("") + '<span class="hj-small">' + c.K[p] + (c.K[p] === 1 ? " card × " : " cards × ") + c.Q[p] + " = " + c.K[p] * c.Q[p] + " units</span></div>";
      return h + "</div>";
    }
    if (showBox()) {
      const N = c.N, cols = A.boxCols(c), pitch = A.pitchOf(N), cnt = [0, 0, 0]; cols.forEach((x) => { if (x) cnt["ABC".indexOf(x)]++; });
      h += '<div class="hj-dk-h"><b>Heijunka box</b> <span class="hj-small">Takt = 450 ÷ 96 = 4.69 min per unit. Pitch = takt × pack-out = 4.69 × ' + N + " = <b>" + f1(pitch) + " min</b>. " + cols.length + " pitches in a 450 min shift. One card per pitch.</span> <button type=\"button\" class=\"lf-btn\" data-act=\"fill\">Fill 3:2:1</button> <button type=\"button\" class=\"lf-btn\" data-act=\"clear\">Clear</button></div>";
      h += '<div class="hj-box" style="--n:' + cols.length + '" role="grid" aria-label="Heijunka box: rows are products, columns are pitches">';
      h += '<div class="hj-bh"></div>' + cols.map((x, j) => '<div class="hj-bh" role="columnheader">' + clockMin(j * pitch) + "</div>").join("");
      for (let p = 0; p < 3; p++) {
        h += '<div class="hj-bp" role="rowheader"><b style="background:' + PCOL[p] + '">' + NAMEP[p] + "</b></div>";
        cols.forEach((x, j) => { const on = x === NAMEP[p]; h += '<button type="button" class="hj-cell' + (on ? " on" : "") + '" role="gridcell" data-col="' + j + '" data-row="' + NAMEP[p] + '" ' + (on ? 'draggable="true" ' : "") + 'style="--pc:' + PCOL[p] + '" aria-label="Product ' + NAMEP[p] + ", pitch " + (j + 1) + (on ? ", card placed. Press to remove." : ", empty. Press to place a card.") + '">' + (on ? N : "") + "</button>"; });
      }
      h += "</div>";
      const need = [48, 32, 16], got = cnt.map((k) => k * N);
      h += '<div class="hj-bchk">Units a day: ' + [0, 1, 2].map((p) => chip(p) + " <b class=\"" + (got[p] === need[p] ? "hj-ok" : "hj-bad") + '">' + got[p] + "</b>/" + need[p]).join(" &nbsp; ") + " &nbsp;|&nbsp; Weld work in one card: " + [0, 1, 2].map((p) => chip(p) + " " + f0(N * D.proc.weld[p]) + " min" + (N * D.proc.weld[p] > pitch ? ' <b class="hj-bad">(longer than the pitch)</b>' : "")).join(" ") + (N === 12 ? ' &nbsp;|&nbsp; <b class="hj-bad">12 does not divide 32 or 16: the mix cannot match.</b>' : "") + "</div>";
      return h;
    }
    // generic: the weekly production schedule from the plan
    const u = pre.units, byD = [0, 1, 2, 3, 4].map(() => [0, 0, 0]); u.forEach((x) => byD[Math.min(4, x.pd)][x.p]++);
    h += '<div class="hj-dk-h"><b>Production schedule</b> <span class="hj-small">Units planned each day, with customer demand beside it. The strip shows what the line builds first on Monday.</span></div>';
    h += '<table class="hj-tab hj-sched"><thead><tr><th></th>' + DAYS.map((d) => "<th>" + d + "</th>").join("") + "</tr></thead><tbody>" +
      "<tr><th>Plan</th>" + byD.map((x) => "<td>" + x.join(" / ") + "<br><b>" + (x[0] + x[1] + x[2]) + "</b></td>").join("") + "</tr>" +
      "<tr><th>Demand</th>" + pre.P.demand.map((x) => "<td>" + x.join(" / ") + "<br><b>" + (x[0] + x[1] + x[2]) + "</b></td>").join("") + "</tr></tbody></table>";
    const mon = u.filter((x) => x.pd === 0 || (n === 1 && x.pd === 0)).map((x) => "ABC"[x.p]);
    const seq = rle(mon.length ? mon : u.map((x) => "ABC"[x.p]), 120);
    h += '<div class="hj-strip" aria-label="First part of the sequence">' + seq.map((s) => '<span class="hj-run" style="--pc:' + PCOL["ABC".indexOf(s[0])] + ";flex:" + Math.max(1, Math.min(s[1], 30)) + '" title="' + s[0] + " × " + s[1] + '">' + s[0] + "<small>" + s[1] + "</small></span>").join("") + "</div>";
    return h;
  }
  const clockMin = (m) => { const mm = 7 * 60 + Math.round(m); return Math.floor(mm / 60) + ":" + String(mm % 60).padStart(2, "0"); };
  function renderDock() { const d = $("hj-dock"); if (!d) return; d.innerHTML = dockHTML(); d.hidden = !S.dock; $("hj-dock-t").setAttribute("aria-expanded", String(S.dock)); }
  function boardData() { const c = cfgNow(), n = S.round; if (showBox()) return { cols: A.boxCols(c), N: c.N, atPitch: c.atPitch, pitch: A.pitchOf(c.N) }; if (n === 4 || n === 8 || n === 10) { const q = c.q || 16, pat = c.pattern || PAT, cols = []; for (let i = 0; i < Math.min(24, Math.ceil(96 / q)); i++) cols.push(pat[i % pat.length]); return { cols, N: q, atPitch: false, pitch: 0 }; } if (n === 6 || n === 7) { const cols = []; for (let i = 0; i < Math.ceil(96 / c.N); i++) cols.push(c.pattern[i % 6]); return { cols, N: c.N, atPitch: c.atPitch, pitch: A.pitchOf(c.N) }; } if (n === 9) { const cols = []; for (let i = 0; i < 12; i++) cols.push(PAT[i % 6]); return { cols, N: c.Q[0], atPitch: true, pitch: A.pitchOf(c.Q[0]) }; } return { cols: [], N: 0, atPitch: false, pitch: 0 }; }
  function setBoardView() { if (view && view.setBoard) view.setBoard(boardData()); }

  /* ---------- the right panel: dashboard ---------- */
  function tile(l, v, s) { return '<div class="lf-tile"><div class="lf-tl">' + l + '</div><div class="lf-tv">' + v + "</div>" + (s ? '<div class="lf-ts">' + s + "</div>" : "") + "</div>"; }
  function metricsNow() { return S.res ? HJ.metrics(S.res, S.t) : null; }
  function tiles(m) {
    const z = !m, v = (x) => (z ? "–" : x), res = S.res;
    const key = [
      tile("Customer demand", v(f0(m && m.demandToDate) + " of " + f0(m && m.demandTotal))),
      tile("Good units produced", v(f0(m && m.good)), z ? "" : "units produced " + f0(m.produced)),
      tile("On-time delivery", v(m && m.demandToDate ? pc(m.service) : "–"), z ? "" : "late " + f0(m.late) + ", owed " + f0(m.backlogTotal)),
      tile("Work in process", v(f0(m && m.wip)), z ? "" : "average " + f1(m.wipAvg)),
      tile("Finished goods", v(f0(m && m.fgTotal)), z ? "" : "A " + m.fg[0] + ", B " + m.fg[1] + ", C " + m.fg[2]),
      tile("Production lead time", v(f0(m && m.lead) + " min"), z ? "" : "release to packed"),
      tile("Changeovers", v(f0(m && m.coCount)), z ? "" : f0(m.coTime) + " min stopped"),
      tile("Bottleneck utilization", v(pc(m && m.bottleneckUtil)), z ? "" : SN[m.bottleneck])
    ];
    const more = [
      tile("Schedule adherence", v(pc(m && m.adherence)), "good units completed on time / weekly plan"),
      tile("Overtime", v(f0(m && m.otUsed) + " min"), ""), tile("Material shortages", v(f0(m && m.shortDeferred)), "units that had to wait for material"),
      tile("Back orders", v(f0(m && m.backlogTotal)), ""), tile("Average equipment use", v(pc(m && m.utilAvg)), "five stations"),
      tile("Daily volume variation", v(z ? "" : f1(m.volCV * 100) + "%"), "completed days only; lower is more level"), tile("Product mix adherence", v(pc(m && m.mixAdh)), "3 : 2 : 1; completed days only"),
      tile("Estimated operating cost", v("$" + f0(m && m.cost)), "through replay time; illustrative"), tile("Scrap", v(f0(m && m.scrap)), ""),
      tile("Round score", S.scores[S.round] ? S.scores[S.round].total + "/100" : "–", "after the run")
    ];
    return key.join("") + '<button type="button" class="lf-btn hj-all" data-act="all" aria-expanded="' + S.showAll + '">' + (S.showAll ? "Show fewer measures" : "Show all 20 measures") + "</button>" + (S.showAll ? more.join("") : "");
  }
  function chartSVG(res, t) {
    const sm = samples(res), W = 300, H = 160, L = 34, Rr = 8, T = 10, B = 28, iw = W - L - Rr, ih = H - T - B, tw = tToW(res, res.cal.end(4)) || 2250;
    const my = Math.max(20, ...sm.map((s) => Math.max(s.fg, s.wip))) * 1.1, yy = (y) => T + ih - (y / my) * ih, xx = (w) => L + (w / tw) * iw;
    const path = (k) => "M" + sm.filter((s) => s.t <= t + 1e-6).map((s) => xx(s.w).toFixed(1) + "," + yy(s[k]).toFixed(1)).join("L");
    let g = ""; const yt = [0, 0.5, 1].map((f) => Math.round(my * f / 1.1 / 10) * 10);
    yt.forEach((y) => { g += '<line x1="' + L + '" x2="' + (W - Rr) + '" y1="' + yy(y) + '" y2="' + yy(y) + '" class="gl"/><text x="' + (L - 4) + '" y="' + (yy(y) + 4) + '" text-anchor="end">' + y + "</text>"; });
    for (let d = 0; d < 5; d++) g += '<text x="' + xx((tToW(res,res.cal.start(d)) + tToW(res,res.cal.end(d)))/2) + '" y="' + (H - 12) + '" text-anchor="middle">' + DAYS[d] + '</text><line x1="' + xx(tToW(res,res.cal.start(d))) + '" x2="' + xx(tToW(res,res.cal.start(d))) + '" y1="' + T + '" y2="' + (T + ih) + '" class="gl"/>';
    const nw = tToW(res, t); g += '<line x1="' + xx(nw) + '" x2="' + xx(nw) + '" y1="' + T + '" y2="' + (T + ih) + '" class="now"/>';
    return '<svg class="hj-chart" viewBox="0 0 ' + W + " " + H + '" role="img" aria-label="Units on the line and in finished goods during the week, up to the current time">' + g + '<path d="' + path("fg") + '" class="l1"/><path d="' + path("wip") + '" class="l2"/><text x="' + L + '" y="' + (H - 1) + '" class="ax">Working day, units on the vertical axis</text></svg><div class="hj-key"><i class="l1"></i>Finished goods <i class="l2"></i>Work in process</div>';
  }
  function dailyChart(res) {
    const W = 300, H = 150, L = 34, T = 10, B = 26, iw = W - L - 8, ih = H - T - B, dem = D.demand.map((x) => x[0] + x[1] + x[2]); const dd = res.P.demand.map((x) => x[0] + x[1] + x[2]), out = res.m.dailyOut;
    const my = Math.max(100, ...dd, ...out) * 1.1, yy = (y) => T + ih - (y / my) * ih, bw = iw / 5; let g = "";
    [0, 50, 100, 150].filter((y) => y < my).forEach((y) => { g += '<line x1="' + L + '" x2="' + (W - 8) + '" y1="' + yy(y) + '" y2="' + yy(y) + '" class="gl"/><text x="' + (L - 4) + '" y="' + (yy(y) + 4) + '" text-anchor="end">' + y + "</text>"; });
    for (let d = 0; d < 5; d++) { const x = L + d * bw; g += '<rect x="' + (x + 6) + '" y="' + yy(dd[d]) + '" width="' + (bw / 2 - 7) + '" height="' + (yy(0) - yy(dd[d])) + '" class="bd"/><rect x="' + (x + bw / 2) + '" y="' + yy(out[d]) + '" width="' + (bw / 2 - 7) + '" height="' + (yy(0) - yy(out[d])) + '" class="bo"/><text x="' + (x + bw / 2) + '" y="' + (H - 11) + '" text-anchor="middle">' + DAYS[d] + "</text>"; }
    return '<svg class="hj-chart" viewBox="0 0 ' + W + " " + H + '" role="img" aria-label="Customer demand and good units produced for each day">' + g + '</svg><div class="hj-key"><i class="bd"></i>Demand <i class="bo"></i>Good units built (end of week)</div>';
  }
  function liveStationState(res,t) {
    const status={},counts={}; const working=res.cal.wins.some(w=>t>=w[0]&&t<w[1]);
    WORK.forEach(k=>{status[k]=working?"idle":"off";counts[k]=0;});
    (res.P.downs||[]).forEach(d=>{if(t>=d.t0&&t<d.t1&&status[d.s]==="idle")status[d.s]="down";});
    res.coLog.forEach(c=>{if(t>=c.t0&&t<c.t1&&status[c.s]==="idle")status[c.s]="co";});
    res.units.forEach(u=>{if(u.rel>t||u.leave<=t)return; for(let j=0;j<WORK.length;j++){if(u.fin[j]==null||t<u.fin[j]){const k=WORK[j]; if(u.st[j]!=null&&Number.isFinite(u.st[j])&&t>=u.st[j]) {if(status[k]==="idle")status[k]="run";} else counts[k]++; break;}}});
    return {status,counts};
  }
  function stationInfo(k) {
    const res = S.res; if (!k) return '<p class="hj-small">Select a station in the plant, or here, to see its times.</p>';
    const i = WORK.indexOf(k); const nm = D.stations.find((s) => s.id === k).name; let h = "<b>" + esc(nm) + "</b>";
    if (i >= 0) {
      const m = metricsNow(); const co = D.co[k]; const live = res ? liveStationState(res,S.t) : null;
      h += '<table class="hj-tab"><tr><th>Minutes per unit</th><td>' + [0, 1, 2].map((p) => chip(p) + " " + D.proc[k][p].toFixed(1)).join(" ") + "</td></tr><tr><th>Changeover</th><td>A to B " + f1(HJ.coTime(k, 0, 1, DIFF[S.diff].co)) + ", to or from C " + f1(HJ.coTime(k, 0, 2, DIFF[S.diff].co)) + " min</td></tr>" + (m ? "<tr><th>Use so far</th><td>" + pc(m.util[k]) + ", " + m.co[k].n + " changeovers</td></tr>" : "") + (live ? "<tr><th>Now</th><td>" + ({ run: "Running", co: "Changing over", down: "Stopped (breakdown)", idle: "Waiting for work", off: "Off shift" }[live.status[k]] || "") + ", queue " + (live.counts[k] || 0) + "</td></tr>" : "") + "</table>";
    } else if (k === "fg") h += "<p class=\"hj-small\">Finished goods stock is what customer pickups are filled from. Nothing ships that is not here.</p>";
    else if (k === "raw") h += "<p class=\"hj-small\">Steel bar and plate. Material arrives on schedule unless a shortage is set.</p>";
    else h += "<p class=\"hj-small\">Three pickups a day, at 2.5, 5 and 7.5 hours into the shift.</p>";
    return h;
  }
  let selStation = null;
  function renderRight() {
    const m = metricsNow(), res = S.res;
    $("hj-tiles").innerHTML = tiles(m);
    $("hj-chartbox").innerHTML = res ? chartSVG(res, S.t) + dailyChart(res) : '<p class="hj-small">Charts appear after you run the week.</p>';
    $("hj-sel").innerHTML = stationInfo(selStation);
    $("hj-chips").innerHTML = D.stations.map((s) => '<button type="button" class="lf-chip' + (selStation === s.id ? " on" : "") + '" data-st="' + s.id + '">' + esc(s.name.split(" ")[0]) + "</button>").join("");
  }
  let lastRight = 0;

  /* ---------- header and transport ---------- */
  function renderHead() {
    const r = R();
    $("hj-mode").textContent = "Round " + r.no + " · " + r.mode;
    $("hj-diff").value = S.diff;
    const sc = S.scores[S.round]; $("hj-score").textContent = sc ? sc.total + "/100" : "–";
    const done = Object.keys(store.done).length; $("hj-prog").textContent = done + " of 10 passed";
    const t = $("hj-time"); t.textContent = S.res ? clk(S.t, S.res.cal) : "Not started";
  }
  function onTime(force) {
    const res = S.res || A.blank; const t = S.t;
    if (view && !S.view2d && stageVisible) { view.setTime(t); }
    $("hj-scrub").value = S.res ? tToW(S.res, t) : 0;
    $("hj-scrub").max = S.res ? wTot(S.res) : 2250;
    $("hj-scrub").setAttribute("aria-valuetext", S.res ? clk(t, S.res.cal) : "not started");
    $("hj-play").textContent = S.playing ? "Pause" : (S.res && tToW(S.res, t) >= wTot(S.res) - 0.5 ? "Replay" : "Play");
    $("hj-play").setAttribute("aria-pressed", String(S.playing));
    renderHead();
    const now = performance.now(); if (force || now - lastRight > 250) { lastRight = now; renderRight(); if (S.view2d) render2d(); }
  }
  let last = performance.now(), stageVisible = true;
  function loop() {
    const now = performance.now(), dt = Math.min(0.1, (now - last) / 1000); last = now;
    if (S.playing && S.res) {
      const reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
      const w = tToW(S.res, S.t) + S.speed * dt * (reduce ? 1 : 1);
      if (w >= wTot(S.res)) { S.t = S.res.cal.end(4); S.playing = false; onTime(true); } else { S.t = wToT(S.res, w); onTime(false); }
    }
    if (view && !S.view2d && !document.hidden && stageVisible) view.frame();
    requestAnimationFrame(loop);
  }

  /* ---------- 2D fallback ---------- */
  function render2d() {
    const el = $("hj-2d"); if (!el) return; const res = S.res || A.blank, m = metricsNow() || { fg: [0, 0, 0] };
    const vs = liveStationState(res,S.t);
    const card = (k) => { const s = D.stations.find((x) => x.id === k), st = vs ? vs.status[k] : "idle", q = vs ? vs.counts[k] || 0 : 0; return '<button type="button" class="hj-st ' + (st || "idle") + '" data-st="' + k + '"><b>' + esc(s.name) + "</b><span>" + ({ run: "Running", co: "Changing over", down: "Stopped", idle: "Waiting", off: "Off shift", undefined: "" }[st] || "") + '</span><i class="hj-q"><u style="width:' + Math.min(100, q * 6) + '%"></u></i><small>' + (WORK.indexOf(k) >= 0 ? "queue " + q : "") + "</small></button>"; };
    const fg = vs && vs.fg ? vs.fg : m.fg || [0, 0, 0];
    el.innerHTML = '<div class="hj-2d-row">' + ["raw", "cut", "form", "weld", "insp"].map(card).join('<span class="hj-ar">&rarr;</span>') + '</div><div class="hj-2d-row">' + ["pack"].map(card).join("") + '<span class="hj-ar">&rarr;</span><div class="hj-st fgb"><b>Finished goods warehouse</b>' + [0, 1, 2].map((p) => '<div class="hj-fgr">' + chip(p) + '<i><u style="width:' + Math.min(100, fg[p] * 1.2) + "%;background:" + PCOL[p] + '"></u></i><b>' + fg[p] + "</b></div>").join("") + '</div><span class="hj-ar">&rarr;</span>' + card("ship") + "</div>";
  }

  /* ---------- compare ---------- */
  const STRATS = [["batch", "Batch", 1], ["mixed", "Mixed-model", 2], ["volume", "Volume leveled", 3], ["vm", "Volume and mix leveled", 4]];
  const cmp = { open: [22, 15, 7], ot: 0, res: {}, left: "batch", right: "vm", views: null };
  function stratP(id) {
    const base = () => { const b = A.build(1).p; return { seed: 7, wipCap: S.wipCap, coFactor: DIFF[S.diff].co, timeVar: DIFF[S.diff].tv, scrap: DIFF[S.diff].scrap, downs: DIFF[S.diff].downs.slice(), shortages: DIFF[S.diff].short.slice(), pickups: 3, open: cmp.open.slice(), ot: [0, 1, 2, 3, 4].map(() => cmp.ot) }; };
    const p = base(), c = S.cfg;
    if (id === "batch") p.entries = HJ.plans.batch(c[1].batch);
    else if (id === "mixed") p.entries = HJ.plans.orders(D.demand, c[2].rule, 7);
    else if (id === "volume") p.entries = HJ.plans.volume(c[3].perDay || [c[3].rate, c[3].rate, c[3].rate, c[3].rate, c[3].rate], c[3].paced);
    else { const bx = A.boxCols(c[5]); if (bx.every(Boolean)) p.entries = HJ.plans.box(bx, c[5].N, c[5].atPitch, A.pitchOf(c[5].N)); else p.entries = HJ.plans.pattern([c[4].rate, c[4].rate, c[4].rate, c[4].rate, c[4].rate], c[4].pattern, c[4].q, c[4].paced); }
    return p;
  }
  function stratNote(id) { const c = S.cfg; if (id === "batch") return "batches of " + c[1].batch; if (id === "mixed") return c[2].rule === "arrival" ? "orders as they arrive" : "grouped by product"; if (id === "volume") return c[3].rate + " a day, product by product"; const bx = A.boxCols(c[5]); return bx.every(Boolean) ? "your Heijunka box, pack-out " + c[5].N : "pattern " + c[4].pattern.join("") + " × " + c[4].q; }
  function runCompare() { STRATS.forEach((s) => { cmp.res[s[0]] = HJ.run(stratP(s[0])); }); }
  function cmpHTML() {
    const rs = cmp.res; const rows = [["On-time delivery", (m) => m.service, pc, 1], ["Units shipped by Friday", (m) => m.fillRate, pc, 1], ["Average finished goods", (m) => m.fgAvg, f0, -1], ["Average work in process", (m) => m.wipAvg, f1, -1], ["Production lead time (min)", (m) => m.lead, f0, -1], ["Changeovers (all stations)", (m) => m.coCount, f0, -1], ["Changeover time (min)", (m) => m.coTime, f0, -1], ["Bottleneck utilization", (m) => m.bottleneckUtil, pc, -1], ["Daily volume variation", (m) => m.volCV, (x) => f1(x * 100) + "%", -1], ["Mix adherence", (m) => m.mixAdh, pc, 1], ["Overtime (min)", (m) => m.otUsed, f0, -1], ["Estimated cost, illustrative ($)", (m) => m.cost, f0, -1]];
    let h = '<table class="hj-tab hj-cmp"><thead><tr><th></th>' + STRATS.map((s) => "<th>" + s[1] + "<br><small>" + esc(stratNote(s[0])) + "</small></th>").join("") + "</tr></thead><tbody>";
    rows.forEach((r) => { const vals = STRATS.map((s) => r[1](rs[s[0]].m)), best = r[3] > 0 ? Math.max(...vals) : Math.min(...vals); h += "<tr><th>" + r[0] + "</th>" + vals.map((v) => "<td" + (Math.abs(v - best) < 1e-9 && vals.filter((x) => Math.abs(x - best) < 1e-9).length < 4 ? ' class="best"' : "") + ">" + r[2](v) + "</td>").join("") + "</tr>"; });
    const sc = STRATS.map((s) => HJ.score(rs[s[0]], { decision: 0.7, volumeOnly: s[0] === "volume" }));
    h += "<tr><th>Score (decision quality set to 7 of 10)</th>" + sc.map((x) => "<td" + (x.pass ? ' class="best"' : "") + ">" + x.total + (x.feasible ? "" : " (infeasible)") + "</td>").join("") + "</tr>";
    h += "<tr><th>Feasible?</th>" + STRATS.map((s) => { const f = HJ.feasibility(rs[s[0]]); return "<td class=\"" + (f.ok ? "" : "bad") + "\">" + (f.ok ? "Yes" : "No: " + SN[f.issues[0].s].toLowerCase() + " by " + DAYS[f.issues[0].d]) + "</td>"; }).join("") + "</tr>";
    h += "</tbody></table>";
    h += '<div class="hj-cmp-ch">' + STRATS.map((s) => "<div><b>" + s[1] + "</b>" + dailyMini(rs[s[0]]) + "</div>").join("") + '</div><p class="hj-small">Same customer demand, same opening stock, same overtime, same line, same changeover times for all four. Best value in each row is shaded. The plan for each strategy is the one you built in its own round (or its starting setting).</p>';
    return h;
  }
  function dailyMini(res) { const W = 220, H = 100, L = 24, T = 6, B = 18, iw = W - L - 4, ih = H - T - B, out = res.m.dailyOut, dd = res.P.demand.map((x) => x[0] + x[1] + x[2]), my = Math.max(120, ...dd, ...out) * 1.05, yy = (y) => T + ih - (y / my) * ih, bw = iw / 5; let g = "";[0, 60, 120].forEach((y) => { g += '<line x1="' + L + '" x2="' + (W - 4) + '" y1="' + yy(y) + '" y2="' + yy(y) + '" class="gl"/><text x="' + (L - 3) + '" y="' + (yy(y) + 4) + '" text-anchor="end">' + y + "</text>"; }); for (let d = 0; d < 5; d++) { const x = L + d * bw; g += '<rect x="' + (x + 3) + '" y="' + yy(dd[d]) + '" width="' + (bw / 2 - 3) + '" height="' + (yy(0) - yy(dd[d])) + '" class="bd"/><rect x="' + (x + bw / 2) + '" y="' + yy(out[d]) + '" width="' + (bw / 2 - 3) + '" height="' + (yy(0) - yy(out[d])) + '" class="bo"/><text x="' + (x + bw / 2) + '" y="' + (H - 5) + '" text-anchor="middle">' + DAYS[d].slice(0, 2) + "</text>"; } return '<svg class="hj-chart" viewBox="0 0 ' + W + " " + H + '" role="img" aria-label="Demand and units built by day">' + g + "</svg>"; }
  function savedHTML() {
    if (!store.saved.length) return '<p class="hj-small">No saved runs yet. Press "Save this run" after a round.</p>';
    return '<table class="hj-tab"><thead><tr><th>Saved run</th><th>Score</th><th>On time</th><th>Stock</th><th>Lead</th><th></th></tr></thead><tbody>' + store.saved.map((s, i) => "<tr><td>" + esc(s.name) + "</td><td>" + s.score + "</td><td>" + pc(s.service) + "</td><td>" + f0(s.fg) + "</td><td>" + f0(s.lead) + ' min</td><td><button type="button" class="lf-btn" data-load="' + i + '">Load</button> <button type="button" class="lf-btn" data-del="' + i + '" aria-label="Delete saved run ' + esc(s.name) + '">Delete</button></td></tr>').join("") + "</tbody></table>";
  }
  function replayHTML() {
    const ks = Object.keys(S.runs); if (!ks.length) return '<p class="hj-small">Your own runs from each round appear here so you can watch them again.</p>';
    return '<div class="hj-seg">' + ks.map((k) => '<button type="button" class="lf-btn" data-replay="' + k + '">Replay round ' + k + " (" + (S.scores[k] ? S.scores[k].total : "–") + ")</button>").join("") + "</div>";
  }
  function renderCompare() {
    const dlg = $("hj-cmp"); if (!cmp.res.batch) runCompare();
    $("hj-cmp-body").innerHTML = '<div class="hj-ctls"><label>Opening stock for all four <select id="cmp-open"><option value="0">None (0, 0, 0)</option><option value="44" selected>Covers Monday (22, 15, 7)</option><option value="96">One day (48, 32, 16)</option></select></label> <label>Overtime for all <select id="cmp-ot"><option value="0">None</option><option value="30">30 min a day</option><option value="60">60 min a day</option></select></label></div><div id="cmp-tab">' + cmpHTML() + '</div><h3 class="hj-sh">Watch two side by side</h3><div class="hj-ctls"><label>Left <select id="cmp-l">' + STRATS.map((s) => '<option value="' + s[0] + '"' + (cmp.left === s[0] ? " selected" : "") + ">" + s[1] + "</option>").join("") + '</select></label> <label>Right <select id="cmp-r">' + STRATS.map((s) => '<option value="' + s[0] + '"' + (cmp.right === s[0] ? " selected" : "") + ">" + s[1] + "</option>").join("") + '</select></label> <button type="button" class="lf-btn" id="cmp-play">Play</button> <input type="range" id="cmp-scrub" min="0" max="2250" value="0" aria-label="Time in the week" class="hj-rng"> <output id="cmp-clk"></output></div><div class="hj-two"><div class="hj-stage2" id="cmp-s1"><canvas id="cmp-c1" role="img" aria-label="Left plant view"></canvas><div class="lf-lbls" id="cmp-l1"></div><span class="hj-tagv" id="cmp-t1"></span></div><div class="hj-stage2" id="cmp-s2"><canvas id="cmp-c2" role="img" aria-label="Right plant view"></canvas><div class="lf-lbls" id="cmp-l2"></div><span class="hj-tagv" id="cmp-t2"></span></div></div><h3 class="hj-sh">Your replays</h3>' + replayHTML() + '<h3 class="hj-sh">Saved runs</h3><div id="cmp-saved">' + savedHTML() + "</div>";
    $("cmp-open").value = String(cmp.open[0] === 0 ? 0 : cmp.open[0] === 48 ? 96 : 44); $("cmp-ot").value = String(cmp.ot);
  }
  let cmpPlay = false, cmpW = 0;
  function cmpSetViews() {
    if (!cmp.views) { cmp.views = [null, null]; if (window.HJV) { cmp.views[0] = HJV.create($("cmp-c1"), $("cmp-s1"), $("cmp-l1"), { lite: true }); cmp.views[1] = HJV.create($("cmp-c2"), $("cmp-s2"), $("cmp-l2"), { lite: true }); } }
    [cmp.left, cmp.right].forEach((id, i) => { const v = cmp.views[i]; if (v) { v.setResult(cmp.res[id]); v.resize(); v.setView("line"); } $("cmp-t" + (i + 1)).textContent = STRATS.find((s) => s[0] === id)[1]; });
    cmpTime(cmpW);
  }
  function cmpTime(w) {
    cmpW = w; const r0 = cmp.res[cmp.left], t = wToT(r0, w); $("cmp-scrub").value = w; $("cmp-clk").textContent = clk(t, r0.cal);
    cmp.views && cmp.views.forEach((v, i) => { if (v) { const r = cmp.res[i ? cmp.right : cmp.left]; v.setTime(wToT(r, w)); } });
  }
  function cmpLoop() { const dlg = $("hj-cmp"); if (!dlg.open) return; if (cmpPlay) { cmpW += 40 / 60; if (cmpW >= 2250) { cmpW = 2250; cmpPlay = false; $("cmp-play").textContent = "Replay"; } cmpTime(cmpW); } cmp.views && cmp.views.forEach((v) => v && v.frame()); requestAnimationFrame(cmpLoop); }
  function openCompare() { const dlg = $("hj-cmp"); runCompare(); renderCompare(); if (!dlg.open) dlg.showModal(); cmpSetViews(); cmpPlay = false; requestAnimationFrame(cmpLoop); }

  /* ---------- actions ---------- */
  function refreshPre() { try { S.pre = A.runN(S.round); S.pre.round = S.round; } catch (e) { S.pre = null; console.error(e); } }
  function renderAll() { renderLeft(); renderDock(); renderRight(); renderHead(); setBoardView(); onTime(true); }
  function replan(light) { S.dirty = true; refreshPre(); const s = stepsOf()[S.step]; if (light) { const b = $("hj-body"); const chk = b && b.querySelector(".hj-chk"); if (chk) { const tmp = document.createElement("div"); tmp.innerHTML = checkHTML(); if (tmp.firstChild) chk.replaceWith(tmp.firstChild); } renderDock(); setBoardView(); } else renderAll(); }
  function gotoRound(n) { S.round = n; S.step = 0; S.dock = n === 5 || n === 9; const run = S.runs[n]; S.res = run ? run.res : null; S.t = run ? run.res.cal.end(4) : 0; S.playing = false; selStation = null; refreshPre(); if (view) view.setResult(S.res || A.blank); renderAll(); live("Round " + n + ": " + ROUNDS[n].title); }
  function setCtl(k, val, extra) {
    if (k === "wipCap") { S.wipCap = +val; A._b1 = null; A._db = null; } else if (extra && extra.multi) { const arr = getp(cfgNow(), k).slice(), i = arr.indexOf(extra.multi); if (val && i < 0) arr.push(extra.multi); if (!val && i >= 0) arr.splice(i, 1); setp(cfgNow(), k, arr); } else setp(cfgNow(), k, val);
    const c = cfgNow();
    if (k === "N" && (S.round === 5 || S.round === 10)) { const n = Math.ceil(96 / c.N); c.cols = (c.cols || []).slice(0, n); while (c.cols.length < n) c.cols.push(null); if (c.cols.some(Boolean)) c.cols = c.cols.map(() => null); }
    A._b1 = null; A._db = null;
  }
  function onAct(act, el) {
    const n = S.round, st = stepsOf();
    if (act === "next") { S.step = Math.min(st.length - 1, S.step + 1); refreshPre(); renderAll(); }
    else if (act === "back") { S.step = Math.max(0, S.step - 1); if (st[S.step].t === "review" && !S.runs[n]) S.step--; refreshPre(); renderAll(); }
    else if (act === "run") doRun();
    else if (act === "again") { S.step = st.findIndex((s) => s.t === "set"); if (S.step < 0) S.step = 0; refreshPre(); renderAll(); }
    else if (act === "nextround") gotoRound(Math.min(10, n + 1));
    else if (act === "check") {
      const s = st[S.step], v = parseFloat(($("hj-in") || {}).value); S.ans[n] = S.ans[n] || {}; const ok = isFinite(v) && Math.abs(v - s.ans) <= s.tol; S.ans[n][s.id] = { val: isFinite(v) ? v : null, ok, checked: true }; renderLeft(); live(ok ? "Right." : "Not quite.");
    } else if (act === "predict") { const s = st[S.step]; S.ans[n] = S.ans[n] || {}; S.ans[n][s.id] = { val: el.dataset.val, ok: false }; renderLeft(); }
    else if (act === "all") { S.showAll = !S.showAll; renderRight(); }
    else if (act === "fill") { const c = cfgNow(), cn = A.boxCols(c).length, N = c.N, need = [48 / N, 32 / N, 16 / N].map((x) => Math.round(x)); const seq = []; const base = ["A", "B", "A", "C", "B", "A"]; for (let i = 0; i < cn; i++) seq.push(base[i % 6]); c.cols = seq; replan(true); }
    else if (act === "clear") { const c = cfgNow(); c.cols = c.cols.map(() => null); replan(true); }
    else if (act === "compare") openCompare();
    else if (act === "savescn") {
      const res = S.runs[n] && S.runs[n].res; if (!res) return; const sc = S.scores[n];
      store.saved.push({ name: "Round " + n + ", " + R().mode + " " + (store.saved.length + 1), round: n, cfg: JSON.parse(JSON.stringify(S.cfg[n])), wip: S.wipCap, diff: S.diff, score: sc.total, service: res.m.service, fg: res.m.fgAvg, lead: res.m.lead }); store.saved = store.saved.slice(-10); save(); live("Run saved."); const b = el; b.textContent = "Saved"; setTimeout(() => (b.textContent = "Save this run"), 1500);
    }
  }
  function placeCard(col, prod, from) { const c = cfgNow(); if (from != null && from !== col) c.cols[from] = null; c.cols[col] = prod; replan(true); }

  /* ---------- wiring ---------- */
  let view = null, dragSrc = null;
  function wire() {
    const left = $("hj-left");
    left.addEventListener("click", (e) => {
      const b = e.target.closest("[data-act],[data-ctl],[data-round],[data-slot]"); if (!b) return;
      if (b.dataset.act) return onAct(b.dataset.act, b);
      if (b.dataset.round) return gotoRound(+b.dataset.round);
      if (b.dataset.slot != null) { const c = cfgNow(), i = +b.dataset.slot, o = ["A", "B", "C"]; c.pattern[i] = o[(o.indexOf(c.pattern[i]) + 1) % 3]; replan(false); return; }
      if (b.dataset.ctl && b.tagName === "BUTTON") { setCtl(b.dataset.ctl, JSON.parse(b.dataset.val)); replan(false); }
    });
    left.addEventListener("input", (e) => { const t = e.target; if (t.matches('input[type="range"][data-ctl]')) { const o = $(t.id + "_o"); if (o) o.textContent = t.value + (t.dataset.unit ? " " + t.dataset.unit : ""); setCtl(t.dataset.ctl, +t.value); replan(true); } });
    left.addEventListener("change", (e) => { const t = e.target; if (t.matches("select[data-ctl]")) { setCtl(t.dataset.ctl, t.value); replan(false); } else if (t.matches("input[data-multi]")) { setCtl(t.dataset.ctl, t.checked, { multi: t.dataset.multi }); replan(false); } });
    left.addEventListener("keydown", (e) => { if (e.key === "Enter" && e.target.id === "hj-in") { e.preventDefault(); onAct("check"); } });
    // drag and drop for pattern slots and the box
    left.addEventListener("dragstart", (e) => { const c = e.target.closest("[data-card],[data-slot]"); if (!c) return; dragSrc = { p: c.dataset.card || cfgNow().pattern[+c.dataset.slot] }; e.dataTransfer.setData("text/plain", dragSrc.p); });
    left.addEventListener("dragover", (e) => { if (e.target.closest("[data-slot]")) e.preventDefault(); });
    left.addEventListener("drop", (e) => { const s = e.target.closest("[data-slot]"); if (!s || !dragSrc) return; e.preventDefault(); cfgNow().pattern[+s.dataset.slot] = dragSrc.p; dragSrc = null; replan(false); });
    const dock = $("hj-dock");
    dock.addEventListener("click", (e) => { const b = e.target.closest("[data-col],[data-act]"); if (!b) return; if (b.dataset.act) return onAct(b.dataset.act, b); const c = cfgNow(), j = +b.dataset.col, p = b.dataset.row; c.cols[j] = c.cols[j] === p ? null : p; replan(true); });
    dock.addEventListener("dragstart", (e) => { const c = e.target.closest("[data-col]"); if (!c) return; dragSrc = { p: c.dataset.row, from: +c.dataset.col }; e.dataTransfer.setData("text/plain", c.dataset.row); });
    dock.addEventListener("dragover", (e) => { if (e.target.closest("[data-col]")) e.preventDefault(); });
    dock.addEventListener("drop", (e) => { const c = e.target.closest("[data-col]"); if (!c || !dragSrc) return; e.preventDefault(); placeCard(+c.dataset.col, c.dataset.row, dragSrc.from); dragSrc = null; });
    // tray cards dragged onto the box rows
    left.addEventListener("dragstart", () => { });
    $("hj-dock-t").addEventListener("click", () => { S.dock = !S.dock; renderDock(); if (view) view.resize(); });
    $("hj-right").addEventListener("click", (e) => { const b = e.target.closest("[data-act],[data-st]"); if (!b) return; if (b.dataset.act) return onAct(b.dataset.act, b); selStation = b.dataset.st; if (view && WORK.indexOf(selStation) >= 0 || selStation === "fg" || selStation === "ship" || selStation === "raw") view && view.focus && view.focus(selStation); renderRight(); });
    document.querySelectorAll("[data-cam]").forEach((b) => b.addEventListener("click", () => { if (view) view.setView(b.dataset.cam); document.querySelectorAll("[data-cam]").forEach((x) => x.setAttribute("aria-pressed", String(x === b))); }));
    $("hj-play").addEventListener("click", () => { if (!S.res) return; if (tToW(S.res, S.t) >= wTot(S.res) - 0.5) S.t = 0; S.playing = !S.playing; onTime(true); });
    $("hj-step").addEventListener("click", () => { if (!S.res) return; S.playing = false; S.t = wToT(S.res, Math.min(wTot(S.res), tToW(S.res, S.t) + 15)); onTime(true); });
    $("hj-stepb").addEventListener("click", () => { if (!S.res) return; S.playing = false; S.t = wToT(S.res, Math.max(0, tToW(S.res, S.t) - 15)); onTime(true); });
    $("hj-rst").addEventListener("click", () => { S.playing = false; S.t = 0; onTime(true); });
    $("hj-spd").addEventListener("change", (e) => { S.speed = +e.target.value; });
    $("hj-scrub").addEventListener("input", (e) => { if (!S.res) return; S.playing = false; S.t = wToT(S.res, +e.target.value); onTime(true); });
    $("hj-diff").addEventListener("change", (e) => { S.diff = e.target.value; store.diff = S.diff; save(); A._b1 = null; A._db = null; S.runs = {}; S.res = null; S.scores = {}; cmp.res = {}; gotoRound(S.round); live("Difficulty " + DIFF[S.diff].name + ". " + DIFF[S.diff].note); });
    $("hj-help").addEventListener("click", () => $("hj-helpd").showModal());
    $("hj-reset").addEventListener("click", () => { if (!confirm("Reset this round to its starting settings?")) return; S.cfg[S.round] = JSON.parse(JSON.stringify(DEF[S.round])); delete S.runs[S.round]; delete S.scores[S.round]; S.ans[S.round] = {}; gotoRound(S.round); });
    $("hj-cmpb").addEventListener("click", openCompare);
    $("hj-view2d").addEventListener("click", (e) => { if (!view) return; S.view2d = !S.view2d; e.currentTarget.setAttribute("aria-pressed", String(S.view2d)); $("hj-2d").hidden = !S.view2d; $("hj-canvas").style.visibility = S.view2d ? "hidden" : "visible"; $("hj-lbls").style.display = S.view2d ? "none" : ""; if (view && !S.view2d) view.setTime(S.t); render2d(); });
    $("hj-2d").addEventListener("click", (e) => { const b = e.target.closest("[data-st]"); if (b) { selStation = b.dataset.st; renderRight(); } });
    { const mo = $("hj-motion"); if (mo) mo.addEventListener("click", () => { if (!view || !view.fleet) return; view.fleet.setMotion(!view.fleet.motion); mo.textContent = "Vehicles: " + (view.fleet.motion ? "on" : "off"); mo.setAttribute("aria-pressed", String(view.fleet.motion)); }); }
    $("hj-hide").addEventListener("click", (e) => { const a = $("hj-app"), on = !a.classList.contains("nopanels"); a.classList.toggle("nopanels", on); e.currentTarget.setAttribute("aria-pressed", String(on)); if (view) view.resize(); });
    $("hj-open-left").addEventListener("click", () => sheet("hj-left")); $("hj-open-right").addEventListener("click", () => sheet("hj-right"));
    document.querySelectorAll(".hj-x").forEach((b) => b.addEventListener("click", () => document.querySelectorAll(".lf-panel").forEach((p) => p.classList.remove("open"))));
    $("hj-helpd").addEventListener("click", (e) => { if (e.target.matches("[data-close]") || e.target === $("hj-helpd")) $("hj-helpd").close(); });
    $("hj-cmp").addEventListener("click", (e) => {
      const t = e.target; if (t.matches("[data-close]") || t === $("hj-cmp")) { $("hj-cmp").close(); return; }
      if (t.dataset.replay) { const n = +t.dataset.replay; $("hj-cmp").close(); gotoRound(n); S.step = stepsOf().length - 1; renderAll(); S.t = 0; S.playing = true; onTime(true); }
      if (t.dataset.load != null) { const sv = store.saved[+t.dataset.load]; $("hj-cmp").close(); S.diff = sv.diff; S.wipCap = sv.wip; S.cfg[sv.round] = JSON.parse(JSON.stringify(sv.cfg)); $("hj-diff").value = S.diff; gotoRound(sv.round); S.step = stepsOf().findIndex((s) => s.t === "set"); doRun(); }
      if (t.dataset.del != null) { store.saved.splice(+t.dataset.del, 1); save(); $("cmp-saved").innerHTML = savedHTML(); }
      if (t.id === "cmp-play") { cmpPlay = !cmpPlay; if (cmpW >= 2250) cmpW = 0; t.textContent = cmpPlay ? "Pause" : "Play"; }
    });
    $("hj-cmp").addEventListener("change", (e) => {
      const t = e.target;
      if (t.id === "cmp-open") { const v = +t.value; cmp.open = v === 0 ? [0, 0, 0] : v === 96 ? [48, 32, 16] : [22, 15, 7]; runCompare(); $("cmp-tab").innerHTML = cmpHTML(); cmpSetViews(); }
      if (t.id === "cmp-ot") { cmp.ot = +t.value; runCompare(); $("cmp-tab").innerHTML = cmpHTML(); cmpSetViews(); }
      if (t.id === "cmp-l") { cmp.left = t.value; cmpSetViews(); } if (t.id === "cmp-r") { cmp.right = t.value; cmpSetViews(); }
    });
    $("hj-cmp").addEventListener("input", (e) => { if (e.target.id === "cmp-scrub") { cmpPlay = false; $("cmp-play").textContent = "Play"; cmpTime(+e.target.value); } });
    // keyboard for the plant: space plays, arrows step, 1 to 5 change view
    $("hj-stage").addEventListener("keydown", (e) => {
      if (e.key === " ") { e.preventDefault(); $("hj-play").click(); } else if (e.key === "ArrowRight") { e.preventDefault(); $("hj-step").click(); } else if (e.key === "ArrowLeft") { e.preventDefault(); $("hj-stepb").click(); }
      else if (/^[1-5]$/.test(e.key)) document.querySelectorAll("[data-cam]")[+e.key - 1].click();
    });
  }
  function sheet(id) { const p = $(id), open = !p.classList.contains("open"); document.querySelectorAll(".lf-panel").forEach((x) => x.classList.remove("open")); if (open) p.classList.add("open"); $("hj-open-left").setAttribute("aria-expanded", String($(id) === $("hj-left") && open)); $("hj-open-right").setAttribute("aria-expanded", String($(id) === $("hj-right") && open)); if (view) view.resize(); }

  /* ---------- start ---------- */
  function start() {
    A.blank = HJ.run({ entries: [], open: [0, 0, 0] }); A.blank.sm = null;
    const cv = $("hj-canvas");
    view = window.HJV ? HJV.create(cv, $("hj-stage"), $("hj-lbls"), {}) : null;
    if (!view) { S.view2d = true; $("hj-2d").hidden = false; cv.style.visibility = "hidden"; $("hj-nogl").hidden = false; $("hj-view2d").setAttribute("aria-pressed", "true"); $("hj-view2d").disabled = true; $("hj-view2d").textContent = "2D (WebGL unavailable)"; } else { view.onPick = (k) => { selStation = k; renderRight(); }; view.setResult(A.blank); }
    wire(); refreshPre(); gotoRound(1);
    if (window.IntersectionObserver) new IntersectionObserver(es=>{stageVisible=es[0].isIntersecting;if(stageVisible&&view&&!S.view2d)view.setTime(S.t);}).observe($("hj-stage"));
    requestAnimationFrame(loop);
    window.HJ_TEST = { S, view, doRun, gotoRound, onAct, cmp, runCompare, store, setCtl, replan, renderAll };
    document.documentElement.dataset.hjReady = "1";
  }
  if (window.HJV) start(); else document.addEventListener("hjv-ready", start, { once: true });
  setTimeout(() => { if (!document.documentElement.dataset.hjReady) start(); }, 3000);
})();
