/* Takt Time Challenge: screen. Panels, dashboard, charts, scoring, run controls, comparison.
   Every number shown comes from the engine (window.TT). Nothing here decides a result. */
import { createView } from "./tt-view.js?v=leanqa1";
const TT = window.TT, RR = window.TTRounds, ROUNDS = RR.ROUNDS, { num, f1, pct, stName, bnNames, bnText } = RR;
const $ = (s, r) => (r || document).querySelector(s), $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", "\"": "&quot;" }[c]));
const mm = TT.fmtMin, money = TT.money, CATS = { takt: "Takt time calculation", bott: "Bottleneck identification", cap: "Capacity analysis", imp: "Improvement decisions", dem: "Customer demand fulfillment" };
const SPS = 120;                         // simulated seconds per real second at 1x
const KEY = "tt-progress-v1";

/* ---------- state ---------- */
const G = { diff: "i", round: 1, step: 0, scn: null, cfg: null, A: null, ev: {}, done: {}, hint: false, takt: false, highlight: null, last: null, baseRes: null, planRes: null, planA: null, planCfg: null, tries: {}, sel7: 0, compare: false, cfgs: {}, stepState: {}, sr: "" };
const run = { state: "idle", speed: 1, acc: 0, sim: null, simB: null };
let view = null, saved = {};
function load() { try { saved = JSON.parse(localStorage.getItem(KEY) || "{}"); } catch (e) { saved = {}; } if (saved.diff) G.diff = saved.diff; }
function persist() { try { saved.diff = G.diff; saved.d = saved.d || {}; saved.d[G.diff] = { done: G.done, ev: G.ev, round: G.round }; localStorage.setItem(KEY, JSON.stringify(saved)); } catch (e) { } }
function restore() { const d = saved.d && saved.d[G.diff]; G.done = d ? d.done || {} : {}; G.ev = d ? d.ev || {} : {}; G.round = d && d.round ? d.round : 1; }

/* ---------- scoring ---------- */
function possible() {
  const P = { takt: 0, bott: 0, cap: 0, imp: 0, dem: 0 };
  ROUNDS.forEach((r) => r.steps.forEach((s) => {
    if ((s.t === "calc" || s.t === "choice") && s.cat) P[s.cat]++;
    if (s.t === "quiz") s.items.forEach((it) => { P[it.cat]++; });
    if (s.t === "plan" && s.cat2 !== "practice") { P.imp++; P.dem++; }
    if (s.t === "trade") P.imp++;
  })); return P;
}
const POSS = possible();
function evTotals() { const g = { takt: 0, bott: 0, cap: 0, imp: 0, dem: 0 }; Object.keys(G.ev).forEach((r) => Object.keys(G.ev[r]).forEach((k) => { const e = G.ev[r][k]; g[e.cat] += e.got; })); return g; }
function score() { const g = evTotals(); let t = 0; const by = {}; Object.keys(g).forEach((c) => { by[c] = POSS[c] ? 20 * Math.min(1, g[c] / POSS[c]) : 0; t += by[c]; }); return { total: Math.round(t * 10) / 10, by }; }
function record(key, cat, got) { (G.ev[G.round] = G.ev[G.round] || {})[key] = { cat, got }; persist(); updateScore(); }

/* ---------- scenario and configuration ---------- */
function setRound(n) {
  G.round = n; G.step = 0; G.stepState = {}; G.highlight = null; G.tries = {}; G.sel7 = 0;
  G.scn = TT.scenario(n, G.diff); G.cfg = G.cfgs[G.diff + n] || TT.defaultConfig(G.scn); G.cfgs[G.diff + n] = G.cfg;
  G.baseRes = TT.runToEnd(G.scn, TT.defaultConfig(G.scn)); G.planRes = null; G.planA = null; G.planCfg = null; G.last = null; G.takt = n > 1;
  resetRun(); refreshA(); view && view.setHighlight(null); persist(); renderAll();
}
function refreshA() { G.A = TT.analyze(G.scn, G.cfg); }
function info(cfg, scn) { const sc = scn || G.scn, A = TT.analyze(sc, cfg); return { par: A.machines[2] === 2, ct: A.ct, takt: G.takt || G.round > 1 ? A.takt : null, demand: sc.demand, net: A.net }; }
function applyScenario7(i) {
  G.sel7 = i; const s = TT.scenario(7, G.diff), c = TT.defaultConfig(s); RR.T7[i].mod(s, c); G.scn = s; G.cfg = c; c.ops = TT.machines(TT.allOpts(s, c)).slice(); G.cfgs[G.diff + 7] = c; G.baseRes = TT.runToEnd(s, TT.defaultConfig(s)); G.last = null; refreshA(); resetRun();
}
/* ---------- helpers for round text ---------- */
G.tableCt = function () { const A = G.A, bn = bnNames(A); return "<table class='tt-tab'><thead><tr><th>Station</th><th>Cycle time (min per unit)</th><th>Against takt (" + mm(A.takt) + ")</th></tr></thead><tbody>" + A.ct.map((v, s) => "<tr class='" + (bn.indexOf(s) >= 0 ? "bn" : "") + "'><td>" + (s + 1) + ". " + TT.ST[s].name + "</td><td>" + mm(v) + (A.machines[s] > 1 ? " per press, " + A.machines[s] + " presses" : "") + "</td><td>" + (v / A.machines[s] > A.takt + 1e-9 ? "Too slow" : "Fast enough") + (bn.indexOf(s) >= 0 ? " (slowest)" : "") + "</td></tr>").join("") + "</tbody></table>"; };
G.lossTable = function () {
  const d = G.scn.dis, rows = TT.ST.map((s, i) => { const bits = []; if (d.brk[i]) bits.push("breakdown every " + Math.round(d.brk[i]) + " min for about " + d.mttr[i] + " min"); if (d.minor[i]) bits.push("a " + Math.round(d.minorDur[i] * 60) + " s stop about every " + Math.round(d.minor[i]) + " min"); if (d.speed[i] < 1) bits.push("runs at " + Math.round(d.speed[i] * 100) + "% speed"); if (i === 0 && d.shortage.length) bits.push(d.shortage.length + " material shortages of " + Math.round(d.shortage[0][1]) + " min"); return "<tr><td>" + s.name + "</td><td>" + (bits.join("; ") || "None") + "</td></tr>"; }).join("");
  return "<table class='tt-tab'><thead><tr><th>Station</th><th>Losses on the data sheet</th></tr></thead><tbody>" + rows + "</tbody></table><p class='tt-small'>Scrap " + (d.scrap * 100).toFixed(1) + "% (found at inspection), rework " + (d.rework * 100).toFixed(1) + "% (adds " + d.reworkMin + " min at inspection). Averages; the actual events are random but the same every time you run the same shift.</p>";
};
G.mixTable = function () {
  const P = G.scn.products, ks = Object.keys(P);
  return "<table class='tt-tab'><thead><tr><th>Minutes per unit</th>" + TT.ST.map((s) => "<th>" + s.short + "</th>").join("") + "<th>Qty</th></tr></thead><tbody>" + ks.map((p) => "<tr><td>" + TT.PRODUCTS[p] + "</td>" + P[p].ct.map((v) => "<td>" + num(v) + "</td>").join("") + "<td>" + P[p].share + "</td></tr>").join("") + "</tbody></table>";
};

/* ---------- left panel ---------- */
const body = $("#tt-body"), nav = $("#tt-nav");
const curStep = () => ROUNDS[G.round - 1].steps[G.step];
function renderAll() { renderChips(); renderLeft(); renderDemand(); renderTiles(); renderCharts(); updateScore(); updateHead(); updatePace(); transportState(); }
function renderChips() {
  $("#tt-mchips").innerHTML = ROUNDS.map((r) => "<button type='button' class='tt-rb" + (r.n === G.round ? " on" : "") + (G.done[r.n] ? " done" : "") + "' data-r='" + r.n + "' aria-label='Round " + r.n + ": " + esc(r.title) + (G.done[r.n] ? ", complete" : "") + "' aria-current='" + (r.n === G.round) + "'>" + r.n + "</button>").join("");
}
function renderLeft() {
  const R = ROUNDS[G.round - 1], st = curStep();
  const bar = "<div class='tt-stepbar' aria-hidden='true'>" + R.steps.map((s, i) => "<i class='" + (i < G.step ? "past" : i === G.step ? "on" : "") + "'></i>").join("") + "</div>";
  let h = "<div class='tt-rt'><b>Round " + R.n + ": " + esc(R.title) + "</b></div><p class='tt-small'>" + esc(R.goal) + " Step " + (G.step + 1) + " of " + R.steps.length + ".</p>" + bar + "<h2 class='tt-sh'>" + esc(st.h) + "</h2>";
  nav.innerHTML = "";
  const next = (label, fn, dis) => { const b = document.createElement("button"); b.type = "button"; b.className = "lf-btn pri"; b.textContent = label; b.disabled = !!dis; b.addEventListener("click", fn); nav.appendChild(b); return b; };
  const back = () => { if (G.step > 0) { const b = document.createElement("button"); b.type = "button"; b.className = "lf-btn"; b.textContent = "Back"; b.addEventListener("click", () => { G.step--; renderLeft(); }); nav.appendChild(b); } };
  const ss = G.stepState[G.step] = G.stepState[G.step] || {};
  if (st.t === "info") { h += (G.round === 1 && G.step === 0 ? "<div class='tt-quick'><b>Start here</b><ol><li>Read the mission and calculate takt time.</li><li>Use Continue to work through the rounds.</li><li>Run the shift when asked; compare your plan with the baseline.</li></ol><small>Drag to orbit, scroll or pinch to zoom. Choose a station in the camera menu to inspect it.</small></div>" : "") + "<div class='tt-p'>" + st.html(G) + "</div>"; body.innerHTML = h; back(); next(G.step === R.steps.length - 1 ? "Finish round" : "Continue", advance); }
  else if (st.t === "calc") { h += renderCalc(st, ss); body.innerHTML = h; back(); bindCalc(st, ss); }
  else if (st.t === "choice") { h += renderChoice(st, ss, "c"); body.innerHTML = h; back(); bindChoice(st, ss, "c"); }
  else if (st.t === "run") { h += "<div class='tt-p'>" + st.html(G) + "</div><p class='tt-ok2' id='tt-runmsg'>" + (G.baseRes && G.last ? "The shift is finished. Continue to the questions." : "Press Start below the factory view.") + "</p>"; body.innerHTML = h; back(); next("Continue", advance, !G.last); }
  else if (st.t === "quiz") { h += renderQuiz(st, ss); body.innerHTML = h; back(); bindQuiz(st, ss); }
  else if (st.t === "plan") { renderPlan(st, ss, h); }
  else if (st.t === "trade") { h += renderTrade(ss); body.innerHTML = h; back(); bindTrade(ss); }
  else if (st.t === "final") { h += renderFinal(); body.innerHTML = h; back(); bindFinal(); }
  else if (st.t === "review") { h += renderReview(st); body.innerHTML = h; back(); next(G.round < 10 ? "Next round" : "See my results", finishRound); }
  body.scrollTop = 0;
}
function advance() { const R = ROUNDS[G.round - 1]; if (G.step < R.steps.length - 1) { G.step++; renderLeft(); } }
function finishRound() { G.done[G.round] = true; persist(); renderChips(); if (G.round < 10) setRound(G.round + 1); else openResults(); }
const hintsOn = () => G.diff === "b";
function hintBtn(st, ss) { if (G.diff === "a" || !st.hint) return ""; return hintsOn() ? "<p class='tt-hint'>Hint: " + st.hint + "</p>" : "<button type='button' class='lf-btn tt-sm' data-hint>Show a hint</button><p class='tt-hint' hidden>Hint: " + st.hint + "</p>"; }

/* calculation step */
function renderCalc(st, ss) {
  const res = ss.done ? "<div class='tt-fb " + (ss.ok ? "ok" : "bad") + "' role='status'>" + ss.msg + "</div>" : "";
  return "<p>" + st.q(G) + "</p><div class='tt-calc'><label class='tt-lab' for='tt-in'>Your answer</label><input id='tt-in' inputmode='decimal' autocomplete='off' value='" + (ss.val == null ? "" : esc(ss.val)) + "'" + (ss.done ? " disabled" : "") + ">" + (st.units && !ss.done ? "<select id='tt-un' aria-label='Unit'><option value='min'>minutes per unit</option><option value='s'>seconds per unit</option></select>" : "<span class='tt-unit'>" + esc(st.unit) + "</span>") + "<button type='button' class='lf-btn pri' id='tt-chk'" + (ss.done ? " hidden" : "") + ">Check my answer</button></div><div id='tt-msg' aria-live='polite'>" + res + "</div>" + (ss.done ? "" : hintBtn(st, ss));
}
function bindCalc(st, ss) {
  $$("[data-hint]", body).forEach((b) => b.addEventListener("click", () => { b.hidden = true; b.nextElementSibling.hidden = false; }));
  const inp = $("#tt-in"), go = () => {
    const raw = inp.value.trim().replace(",", "."); let v = /^[-+]?(?:\d+(?:\.\d*)?|\.\d+)$/.test(raw) ? Number(raw) : NaN;
    if (!Number.isFinite(v)) { $("#tt-msg").innerHTML = "<div class='tt-fb bad' role='alert'>Enter a number first, for example 2.5.</div>"; return; }
    const un = $("#tt-un"); if (un && un.value === "s") v = v / 60;
    const ans = st.ans(G), tol = st.abs ? st.tol : Math.max(0.005, ans * st.tol), ok = Math.abs(v - ans) <= tol + 1e-9;
    ss.val = inp.value; ss.tries = (ss.tries || 0) + 1;
    const key = G.step + ".c";
    if (ok) { const got = ss.tries === 1 ? 1 : ss.tries === 2 ? 0.5 : 0.25; record(key, st.cat, got); ss.done = true; ss.ok = true; ss.msg = "<b>Correct.</b> " + st.work(G) + (got < 1 ? " Partial credit for needing " + ss.tries + " tries." : ""); if (st.after) st.after(G); renderCalcDone(); }
    else if (ss.tries >= 3) { record(key, st.cat, 0); ss.done = true; ss.ok = false; ss.msg = "<b>Not this time.</b> Here is the calculation. " + st.work(G); if (st.after) st.after(G); renderCalcDone(); }
    else { const dir = v > ans ? "too high" : "too low"; $("#tt-msg").innerHTML = "<div class='tt-fb bad' role='alert'>Your answer is " + dir + ". Check the unit and the inputs, then try again (" + (3 - ss.tries) + " left).</div>"; if (G.diff !== "a" && st.hint) $("#tt-msg").innerHTML += "<p class='tt-hint'>Hint: " + st.hint + "</p>"; }
  };
  const renderCalcDone = () => { renderLeft(); const next = document.createElement("button"); };
  $("#tt-chk") && $("#tt-chk").addEventListener("click", go); inp && inp.addEventListener("keydown", (e) => { if (e.key === "Enter") go(); });
  if (ss.done) { const b = document.createElement("button"); b.type = "button"; b.className = "lf-btn pri"; b.textContent = "Continue"; b.addEventListener("click", () => { advance(); updateAfter(); }); nav.appendChild(b); }
  if (ss.done && st.after) { refreshA(); renderTiles(); view && view.setHighlight(G.highlight); view && view.setInfo(0, info(G.cfg)); updatePace(); renderCharts(); }
}
function updateAfter() { renderTiles(); renderCharts(); }

/* choice step (one answer or several) */
function renderChoice(st, ss, pre) {
  const opts = st.opts(G), multi = st.multi, name = "tt-ch-" + G.step;
  let h = "<p>" + st.q(G) + (multi ? " <span class='tt-small'>Tick all that apply.</span>" : "") + "</p><fieldset class='tt-fs' " + (ss.done ? "disabled" : "") + "><legend class='sr-only'>" + esc(st.q(G)) + "</legend>" + opts.map((o) => "<label class='tt-ck'><input type='" + (multi ? "checkbox" : "radio") + "' name='" + name + "' value='" + o.id + "'" + ((ss.sel || []).indexOf(o.id) >= 0 ? " checked" : "") + "><span>" + esc(o.label) + "</span></label>").join("") + "</fieldset>";
  if (!ss.done) h += "<button type='button' class='lf-btn pri' id='tt-chk'>Check my answer</button><div id='tt-msg' aria-live='polite'></div>"; else h += "<div class='tt-fb " + (ss.ok ? "ok" : "bad") + "' role='status'>" + ss.msg + "</div>";
  return h;
}
function bindChoice(st, ss, pre) {
  const btn = $("#tt-chk"); if (btn) btn.addEventListener("click", () => {
    const sel = $$("input:checked", body).map((i) => i.value); if (!sel.length) { $("#tt-msg").innerHTML = "<div class='tt-fb bad' role='alert'>Choose an answer first.</div>"; return; }
    const cor = st.correct(G).slice().sort().join(","), ok = sel.slice().sort().join(",") === cor; ss.sel = sel; ss.tries = (ss.tries || 0) + 1;
    if (ok || ss.tries >= 2) { record(G.step + ".c", st.cat || "cap", ok ? (ss.tries === 1 ? 1 : 0.5) : 0); ss.done = true; ss.ok = ok; ss.msg = (ok ? "<b>Correct.</b> " : "<b>Not quite.</b> ") + st.explain(G); if (st.after) st.after(G); renderLeft(); if (st.after) { view && view.setHighlight(G.highlight); renderTiles(); renderCharts(); } }
    else $("#tt-msg").innerHTML = "<div class='tt-fb bad' role='alert'>That is not right. Look at the data once more and try again.</div>";
  });
  if (ss.done) { const b = document.createElement("button"); b.type = "button"; b.className = "lf-btn pri"; b.textContent = "Continue"; b.addEventListener("click", advance); nav.appendChild(b); }
}

/* quiz step (several short questions on one result) */
function renderQuiz(st, ss) {
  const r = G.baseRes && G.last ? G.last.res : G.baseRes;
  return st.items.map((it, i) => { const d = (ss.d = ss.d || {})[it.id], name = "tt-q-" + it.id;
    return "<fieldset class='tt-q' " + (d ? "disabled" : "") + "><legend><b>" + (i + 1) + ".</b> " + esc(it.q) + "</legend>" + (typeof it.opts === "function" ? it.opts(G) : it.opts).map((o) => "<label class='tt-ck'><input type='" + (it.multi ? "checkbox" : "radio") + "' name='" + name + "' value='" + o.id + "'" + (d && d.sel.indexOf(o.id) >= 0 ? " checked" : "") + "><span>" + esc(o.label) + "</span></label>").join("") + (d ? "<div class='tt-fb " + (d.ok ? "ok" : "bad") + "'>" + (d.ok ? "<b>Correct.</b> " : "<b>Not quite.</b> ") + it.explain(G, r) + "</div>" : "") + "</fieldset>"; }).join("") + (ss.all ? "" : "<button type='button' class='lf-btn pri' id='tt-chk'>Check my answers</button><div id='tt-msg' aria-live='polite'></div>");
}
function bindQuiz(st, ss) {
  const r = G.last ? G.last.res : G.baseRes;
  const b = $("#tt-chk"); if (b) b.addEventListener("click", () => {
    let missing = 0; ss.d = ss.d || {};
    st.items.forEach((it) => { const sel = $$("input[name='tt-q-" + it.id + "']:checked", body).map((i) => i.value); if (!sel.length) missing++; });
    if (missing) { $("#tt-msg").innerHTML = "<div class='tt-fb bad' role='alert'>Answer all " + st.items.length + " questions first (" + missing + " left).</div>"; return; }
    st.items.forEach((it) => { const sel = $$("input[name='tt-q-" + it.id + "']:checked", body).map((i) => i.value), ok = sel.slice().sort().join(",") === it.correct(G, r).slice().sort().join(","); ss.d[it.id] = { sel, ok }; record(G.step + "." + it.id, it.cat, ok ? 1 : 0); });
    ss.all = true; renderLeft();
  });
  if (ss.all) { const c = document.createElement("button"); c.type = "button"; c.className = "lf-btn pri"; c.textContent = "Continue"; c.addEventListener("click", advance); nav.appendChild(c); }
}

/* review step: seven headings, as required after every round */
const REV_H = ["What you calculated", "The correct calculation", "What happened in the factory", "Why it happened", "Lean principle shown", "What could be improved", "How this applies in real manufacturing"];
function renderReview(st) { const it = st.items(G); return "<div class='tt-rv'>" + REV_H.map((t, i) => "<h3>" + t + "</h3><p>" + it[i] + "</p>").join("") + "</div>"; }

/* ---------- plan step ---------- */
function optEffect(k) {
  const o = TT.OPT[k], bc = G.scn.ct; const f = (st) => { const b = bc[st], n = Math.round(b * ((TT.BASE[st] + o.delta) / TT.BASE[st]) * 600) / 600; return TT.ST[st].short + " cycle time " + mm(b) + " to " + mm(n) + " min"; };
  if (o.par) return "Forming: a second press, capacity doubles (needs one more operator)"; if (o.delta != null) return f(o.st) + (o.shortage ? ", material shortages halved" : "");
  if (o.mtbf) return "Time between breakdowns doubled (assumption)"; if (o.scrap) return "Scrap rate halved (assumption)"; return "";
}
function renderPlan(st, ss, head) {
  const S = G.scn, C = G.cfg, A = G.A, vio = TT.validate(S, C), cst = TT.cost(S, C), practice = st.cat2 === "practice";
  const isInst = (k) => S.installed.indexOf(k) >= 0;
  let h = head;
  if (st.sel7) h += "<p>Choose a scenario and run the line as it stands. The line is the improved one from earlier rounds: forming has two presses.</p><fieldset class='tt-fs'><legend class='sr-only'>Scenario</legend>" + RR.T7.map((t, i) => "<label class='tt-ck'><input type='radio' name='tt-s7' value='" + i + "'" + (G.sel7 === i ? " checked" : "") + "><span><b>" + t.k + ".</b> " + esc(t.name) + "</span></label>").join("") + "</fieldset>";
  else if (G.round === 4) h += "<p>Tick the improvements you want, then run the shift. Budget " + money(S.budget) + ".</p>";
  else h += "<p>Target: <b>" + S.demand + " good units</b> in " + A.net + " minutes" + (S.budget ? ", budget " + money(S.budget) : "") + ". Set up the line below, then press <b>Run this plan</b>.</p>";
  h += "<h3 class='tt-h3'>Production control panel</h3>";
  const offered = S.offered.concat(S.installed.filter((k) => S.offered.indexOf(k) < 0));
  if (offered.length) h += "<div class='tt-sect'><b>Improvement options</b>" + TT.OPT_ORDER.filter((k) => offered.indexOf(k) >= 0).map((k) => { const o = TT.OPT[k], on = isInst(k) || (C.opts || []).indexOf(k) >= 0; return "<div class='tt-opt" + (on ? " on" : "") + "'><label class='tt-ck'><input type='checkbox' data-opt='" + k + "'" + (on ? " checked" : "") + (isInst(k) ? " disabled" : "") + "><span><b>Option " + k + ": " + esc(o.name) + "</b> <em>" + (isInst(k) ? "Installed" : money(o.cost)) + "</em><br><small>" + esc(optEffect(k)) + "</small></span></label><details><summary>Constraints and assumptions</summary><small>Needs: " + esc(o.needs) + "<br>Limit: " + esc(o.limit) + "</small></details></div>"; }).join("") + "</div>";
  const m = A.machines;
  h += "<div class='tt-sect'><b>Operators</b> <span class='tt-small'>" + C.ops.reduce((a, b) => a + b, 0) + " of " + S.pool + " per shift</span>" + TT.ST.map((s, i) => "<div class='tt-op'><span>" + s.name + (m[i] > 1 ? " (" + m[i] + " presses)" : "") + "</span><span class='tt-step'><button type='button' class='lf-btn tt-sm' data-op='" + i + "' data-d='-1' aria-label='Fewer operators at " + s.name + "'>-</button><output>" + C.ops[i] + "</output><button type='button' class='lf-btn tt-sm' data-op='" + i + "' data-d='1' aria-label='More operators at " + s.name + "'>+</button></span></div>").join("") + "<p class='tt-small'>Each machine needs one operator. An extra operator on a machine does not shorten its cycle time, and costs " + money(TT.OP_COST) + ".</p></div>";
  h += "<div class='tt-sect'><b>Line settings</b><label class='tt-row'>Queue space between stations <select id='tt-buf'>" + [4, 8, 12].map((v) => "<option" + (C.buf === v ? " selected" : "") + ">" + v + "</option>").join("") + "</select> units</label>";
  if (S.otMax) h += "<label class='tt-row'>Authorized overtime <select id='tt-ot'>" + [0, 30, 60, 90].map((v) => "<option value='" + v + "'" + (C.overtime === v ? " selected" : "") + ">" + v + " min" + (v ? " (" + money(Math.ceil(v / 30) * TT.OT_COST) + ")" : "") + "</option>").join("") + "</select></label>";
  if (S.mixSeq) h += "<fieldset class='tt-fs'><legend>Production sequence</legend><label class='tt-ck'><input type='radio' name='tt-seq' value='batch'" + (C.seq === "batch" ? " checked" : "") + "><span>Batch by product: all A, then all B, then all C (fewest changeovers)</span></label><label class='tt-ck'><input type='radio' name='tt-seq' value='mix'" + (C.seq === "mix" ? " checked" : "") + "><span>Mixed pattern: repeating sequence that follows the demand mix</span></label></fieldset>";
  if (S.dis.brk.some((v) => v) || S.dis.scrap) h += "<label class='tt-row'>Planning availability assumption <input type='range' id='tt-as' min='70' max='100' step='1' value='" + C.assume + "'> <output>" + C.assume + "%</output></label><p class='tt-small'>Used only for the capacity estimate. It does not change the factory.</p>";
  h += "</div>";
  const bn = bnNames(A);
  h += "<div class='tt-sect'><b>Capacity analysis</b><table class='tt-tab'><thead><tr><th>Station</th><th>Cycle</th><th>Machines</th><th>Output rate</th></tr></thead><tbody>" + TT.ST.map((s, i) => "<tr class='" + (bn.indexOf(i) >= 0 ? "bn" : "") + "'><td>" + s.short + "</td><td>" + mm(A.ct[i]) + "</td><td>" + A.machines[i] + "</td><td>" + (60 / (A.ct[i] / A.machines[i])).toFixed(1) + "/h" + (bn.indexOf(i) >= 0 ? " (slowest)" : "") + "</td></tr>").join("") + "</tbody></table><p class='tt-small'>Takt " + mm(A.takt) + ". Bottleneck " + bnText(A) + " at " + mm(A.bottleneckCt) + ". Theoretical capacity " + f1(A.capShift) + " units, estimate after losses " + f1(A.estShift) + " units, demand " + S.demand + ".</p></div>";
  if (S.budget) h += "<div class='tt-bud'><div class='tt-bud-h'><span>Plan cost</span><b>" + money(cst.total) + " of " + money(S.budget) + "</b></div><div class='tt-bar'><i style='width:" + Math.min(100, cst.total / S.budget * 100) + "%;background:" + (cst.total > S.budget ? "#e5533d" : "#89ede0") + "'></i></div></div>";
  if (vio.length) h += "<div class='tt-fb bad' role='alert'><b>This plan cannot run.</b><ul>" + vio.map((v) => "<li>" + esc(v.text) + "</li>").join("") + "</ul></div>";
  h += "<div id='tt-planres'>" + (ss.res ? planSummary(st, ss) : "") + "</div>";
  body.innerHTML = h;
  const bk = document.createElement("button"); bk.type = "button"; bk.className = "lf-btn"; bk.textContent = "Back"; if (G.step > 0) { bk.addEventListener("click", () => { G.step--; renderLeft(); }); nav.appendChild(bk); }
  const rb = document.createElement("button"); rb.type = "button"; rb.className = "lf-btn pri"; rb.textContent = "Run this plan"; rb.disabled = vio.length > 0 || run.state === "running"; rb.id = "tt-runplan"; rb.addEventListener("click", () => startRun()); nav.appendChild(rb);
  const rs = document.createElement("button"); rs.type = "button"; rs.className = "lf-btn"; rs.textContent = "Reset plan"; rs.addEventListener("click", () => { G.cfg = TT.defaultConfig(G.scn); G.cfgs[G.diff + G.round] = G.cfg; if (st.sel7) applyScenario7(G.sel7); planChanged(); }); nav.appendChild(rs);
  if (ss.res) { const c = document.createElement("button"); c.type = "button"; c.className = "lf-btn pri"; c.textContent = "Continue"; c.addEventListener("click", () => { commitPlan(st, ss); advance(); }); nav.appendChild(c); }
  // controls
  $$("[data-opt]", body).forEach((i) => i.addEventListener("change", () => { const k = i.dataset.opt, s = new Set(G.cfg.opts); if (i.checked) s.add(k); else s.delete(k); G.cfg.opts = Array.from(s); const m2 = TT.machines(TT.allOpts(G.scn, G.cfg)); G.cfg.ops = G.cfg.ops.map((v, j) => Math.max(v, 1)); if (m2[2] === 2 && G.cfg.ops[2] < 2 && (G.cfg.opts.indexOf("D") >= 0)) G.cfg.ops[2] = 2; if (m2[2] === 1 && G.cfg.ops[2] === 2 && k === "D") G.cfg.ops[2] = 1; planChanged(); }));
  $$("[data-op]", body).forEach((b) => b.addEventListener("click", () => { const i = +b.dataset.op; G.cfg.ops[i] = Math.max(0, Math.min(3, G.cfg.ops[i] + (+b.dataset.d))); planChanged(); }));
  $("#tt-buf") && $("#tt-buf").addEventListener("change", (e) => { G.cfg.buf = +e.target.value; planChanged(); });
  $("#tt-ot") && $("#tt-ot").addEventListener("change", (e) => { G.cfg.overtime = +e.target.value; planChanged(); });
  $$("[name=tt-seq]", body).forEach((i) => i.addEventListener("change", () => { G.cfg.seq = i.value; planChanged(); }));
  $("#tt-as") && $("#tt-as").addEventListener("input", (e) => { G.cfg.assume = +e.target.value; e.target.nextElementSibling.textContent = e.target.value + "%"; refreshA(); renderTiles(); });
  $$("[name=tt-s7]", body).forEach((i) => i.addEventListener("change", () => { applyScenario7(+i.value); ss.res = null; renderLeft(); renderDemand(); renderTiles(); renderCharts(); updatePace(); }));
}
function planChanged() { refreshA(); resetRun(); renderDemand(); const ss = G.stepState[G.step]; if (ss) ss.res = null; G.last = null; renderLeft(); renderTiles(); renderCharts(); view && view.setInfo(0, info(G.cfg)); updatePace(); }
function planSummary(st, ss) {
  const r = ss.res, S = G.scn; let h = "<div class='tt-fb " + (r.met || G.round === 4 ? "ok" : "bad") + "' role='status'><b>Result of the run</b><br>Delivered <b>" + r.delivered + "</b> of " + S.demand + " good units" + (r.good > r.delivered ? " (" + r.good + " finished, " + (r.good - r.delivered) + " above what was needed)" : "") + ". " + (S.minOnTime ? "On-time delivery " + pct(r.onTimePct) + " (needs " + pct(S.minOnTime) + "). " : "On-time completion " + pct(r.onTimePct) + ". ") + (r.met ? "<b>The order was delivered.</b>" : (G.round === 4 ? "" : "<b>The order was not delivered.</b> Shortfall " + r.shortfall + " units.")) + "</div>";
  if (G.round === 4) { const base = G.baseRes.good; h += "<div class='tt-sect'><b>Each option tested on its own</b><table class='tt-tab'><thead><tr><th>Option</th><th>Good units</th><th>Change</th></tr></thead><tbody>" + S.offered.map((k) => { const c = Object.assign(TT.defaultConfig(S), { opts: [k] }); c.ops = TT.machines(TT.allOpts(S, c)).slice(); const x = TT.runToEnd(S, c).good; return "<tr class='" + (x > base ? "ok" : "") + "'><td>" + k + ". " + esc(TT.OPT[k].name) + "</td><td>" + x + "</td><td>" + (x - base >= 0 ? "+" : "") + (x - base) + (x > base ? " (raises throughput)" : " (no change)") + "</td></tr>"; }).join("") + "</tbody></table><p class='tt-small'>Baseline " + base + " units. Options that change a station other than the bottleneck leave output where it was.</p></div>"; }
  if (r.queued) h += "<p class='tt-small'>Queues at the end: " + r.queued.map((q, i) => TT.ST[i].short + " " + q).join(", ") + ". " + (ss.wasted && ss.wasted.length ? "Options that did not change the outcome: " + ss.wasted.join(", ") + "." : "") + "</p>";
  h += "<button type='button' class='lf-btn' id='tt-cmpbtn'>Compare with the baseline factory</button>"; return h;
}
function commitPlan(st, ss) {
  if (st.cat2 === "practice") return; const r = ss.res, S = G.scn; G.planRes = r; G.planA = ss.A; const key = G.step;
  let dem, imp; const base = G.baseRes.good;
  if (G.round === 4) { dem = Math.max(0, Math.min(1, (r.good - base) / (S.demand - base))); const chosen = G.cfg.opts || []; let eff = 0; chosen.forEach((k) => { const c = Object.assign(TT.defaultConfig(S), { opts: [k] }); c.ops = TT.machines(TT.allOpts(S, c)).slice(); if (TT.runToEnd(S, c).good > base) eff++; }); imp = chosen.length ? eff / chosen.length : 0; if (chosen.length > 1 && eff === chosen.length) imp = 1; }
  else { dem = Math.min(1, r.delivered / S.demand) * (r.met ? 1 : 0.75); const w = ss.wasted || []; imp = r.met ? Math.max(0.4, 1 - 0.3 * w.length) : Math.min(0.5, 0.5 * (r.delivered / S.demand)); }
  record(key + ".imp", "imp", Math.round(imp * 100) / 100); record(key + ".dem", "dem", Math.round(dem * 100) / 100);
}

/* trade-offs and final recommendation (round 10) */
const TRADES = [
  { id: "a", t: "Overtime delivers the order this shift but does not add capacity. The bottleneck is just as slow tomorrow.", ok: true },
  { id: "b", t: "A second forming press adds capacity at the bottleneck. It needs floor space, an operator and money.", ok: true },
  { id: "c", t: "Maintenance and mistake-proofing protect the bottleneck's output and cost less than new equipment, but their effect is an assumption until measured.", ok: true },
  { id: "d", t: "Extra operators on a machine-paced station shorten its cycle time.", ok: false },
  { id: "e", t: "Takt time should be reduced because breakdowns make the line slower.", ok: false },
  { id: "f", t: "A faster cutting station raises output when forming is the bottleneck.", ok: false }
];
function renderTrade(ss) {
  return "<p>Tick every statement that is true.</p><fieldset class='tt-fs' " + (ss.done ? "disabled" : "") + ">" + TRADES.map((t) => "<label class='tt-ck'><input type='checkbox' value='" + t.id + "'" + ((ss.sel || []).indexOf(t.id) >= 0 ? " checked" : "") + "><span>" + esc(t.t) + "</span></label>").join("") + "</fieldset>" + (ss.done ? "<div class='tt-fb " + (ss.ok ? "ok" : "bad") + "'>" + ss.msg + "</div>" : "<button type='button' class='lf-btn pri' id='tt-chk'>Check my answers</button>");
}
function bindTrade(ss) {
  const b = $("#tt-chk"); if (b) b.addEventListener("click", () => { const sel = $$("input:checked", body).map((i) => i.value), want = TRADES.filter((t) => t.ok).map((t) => t.id); const ok = sel.slice().sort().join() === want.sort().join(); ss.sel = sel; ss.done = true; ss.ok = ok; ss.msg = ok ? "<b>Correct.</b> Overtime and equipment solve different problems, and extra operators or cycle-time cuts at non-constraint stations do not raise output." : "<b>Not quite.</b> The true statements are the first three. Extra operators do not change a machine's cycle, breakdowns do not change takt, and a faster station other than the bottleneck does not raise output."; record(G.step + ".t", "imp", ok ? 1 : 0.5 * sel.filter((i) => want.indexOf(i) >= 0).length / want.length); renderLeft(); });
  if (ss.done) { const c = document.createElement("button"); c.type = "button"; c.className = "lf-btn pri"; c.textContent = "Continue"; c.addEventListener("click", advance); nav.appendChild(c); }
}
function renderFinal() {
  const r = G.planRes, A = G.planA, B = G.baseRes, S = G.scn; if (!r) return "<p>Run a plan in the earlier step first, then come back for the recommendation.</p>";
  const C = G.planCfg || G.cfg, cs = TT.cost(S, C);
  return "<div class='tt-rec'><h3>Recommendation</h3><p><b>Situation.</b> Demand is " + S.demand + " units in " + (A ? A.net : 450) + " minutes (takt " + mm(A ? A.takt : 450 / S.demand) + "). The base line delivered " + B.delivered + " good units against that, short by " + B.shortfall + ".</p><p><b>Decision.</b> " + ((C.opts || []).length ? "Buy " + C.opts.map((k) => "option " + k + " (" + TT.OPT[k].name.toLowerCase() + ")").join(", ") : "Buy nothing") + (C.overtime ? ", authorize " + C.overtime + " minutes of overtime" : "") + ". Cost " + money(cs.total) + " of " + money(S.budget) + ".</p><p><b>Result.</b> " + r.delivered + " of " + S.demand + " good units delivered (" + (r.met ? "demand met" : "short by " + r.shortfall) + "), on-time completion " + pct(r.onTimePct) + ", " + r.scrap + " scrapped, bottleneck " + (A ? bnText(A) : "-") + ".</p><p><b>Risks.</b> " + (C.overtime ? "Overtime is a one-shift fix, not capacity. " : "") + "The effect of maintenance and mistake-proofing options is an assumption until measured on the floor. Margin over demand: " + (r.delivered - S.demand + (r.good - r.delivered)) + " units, which is the buffer against the next breakdown.</p><p class='tt-small'>This text is built from your run. Copy it into your own notes if you want to keep it.</p></div><button type='button' class='lf-btn' id='tt-copy'>Copy recommendation</button>";
}
function bindFinal() {
  const c = $("#tt-copy"); c && c.addEventListener("click", () => { const t = $(".tt-rec", body).innerText; navigator.clipboard && navigator.clipboard.writeText(t).then(() => { c.textContent = "Copied"; }); });
  const b = document.createElement("button"); b.type = "button"; b.className = "lf-btn pri"; b.textContent = "Finish round"; b.addEventListener("click", finishRound); nav.appendChild(b);
}

/* ---------- right panel: demand card, tiles, charts ---------- */
function renderDemand() {
  const S = G.scn, A = G.A, hide = G.round === 1 && !G.takt;
  $("#tt-demand").innerHTML = "<dl class='tt-kv'><div><dt>Customer demand</dt><dd>" + S.demand + " good units</dd></div><div><dt>Shift duration</dt><dd>" + (A.opts ? (S.shiftMin * (G.cfg.shifts || 1)) : S.shiftMin) + " min</dd></div><div><dt>Break time</dt><dd>" + (S.breakMin * (G.cfg.shifts || 1)) + " min</dd></div><div><dt>Overtime</dt><dd>" + (G.cfg.overtime || 0) + " min</dd></div><div><dt>Net available time</dt><dd>" + A.net + " min</dd></div><div><dt>Required takt time</dt><dd>" + (hide ? "Calculate it in this round" : mm(A.takt) + " per unit") + "</dd></div></dl>";
}
function ind(kind, txt) { const sym = { ok: "\u25CF", warn: "\u25B2", bad: "\u25A0", n: "\u25CB" }[kind]; return "<span class='tt-ind " + kind + "'><span aria-hidden='true'>" + sym + "</span> " + txt + "</span>"; }
let tileCache = "";
function renderTiles() {
  const S = G.scn, A = G.A, sim = run.sim, r = sim ? sim.result() : null, hide = G.round === 1 && !G.takt, tk = hide ? "To calculate" : mm(A.takt) + " per unit";
  const iv = sim ? sim.interval() : null, due = sim ? sim.dueCount() : 0, good = sim ? sim.good : 0, behind = sim ? Math.max(0, Math.min(due, S.demand) - good) : 0;
  const cst = TT.cost(S, G.cfg), bn = bnNames(A), sc = score();
  const row = (l, v, i, w) => "<div class='tt-tile" + (w ? " wide" : "") + "'><span class='tt-tl'>" + l + "</span><span class='tt-tv'>" + v + (i ? "<br>" + i : "") + "</span></div>";
  let u = ""; if (sim) { const ut = sim.util(); u = ut.map((x, i) => "<div class='tt-ub'><span>" + TT.ST[i].short + "</span><i><u style='width:" + Math.round(x * 100) + "%'></u></i><b>" + Math.round(x * 100) + "%</b></div>").join(""); } else u = "<span class='tt-small'>Appears when the shift runs.</span>";
  const down = sim ? (sim.stat.reduce((a, x) => a + x.mach.reduce((b, mc) => b + mc.sec.down + mc.sec.minor, 0), 0) / 60 / sim.stat.reduce((a, x) => a + x.mach.length, 0)) : 0;
  const inspected = sim ? sim.good + sim.scrap : 0;
  const ontime = sim && due ? Math.min(1, sim.onTime / Math.max(1, Math.min(due, S.demand))) : null;
  const html = [
    row("Customer demand", S.demand + " good units"),
    row("Net available production time", A.net + " min"),
    row("Takt time", tk),
    row("Station cycle times (min per unit)", "<span class='tt-ct'>" + TT.ST.map((s, i) => "<span class='" + (bn.indexOf(i) >= 0 ? "bn" : "") + "'>" + s.short + " " + mm(A.ct[i]) + (A.machines[i] > 1 ? " x" + A.machines[i] : "") + (bn.indexOf(i) >= 0 ? " (slowest)" : "") + "</span>").join("") + "</span>", "", 1),
    row("Bottleneck cycle time", mm(A.bottleneckCt) + " per unit", ind(hide ? "n" : A.bottleneckCt <= A.takt + 1e-9 ? "ok" : "bad", hide ? "Compare after Round 1" : A.bottleneckCt <= A.takt + 1e-9 ? "Meets takt" : "Slower than takt")),
    row("Actual line cycle time (last 10 good units)", iv ? mm(iv / 60) + " per unit" : "Not yet", iv ? ind(iv / 60 <= A.takt * 1.03 ? "ok" : iv / 60 <= A.takt * 1.2 ? "warn" : "bad", iv / 60 <= A.takt * 1.03 ? "At takt" : iv / 60 <= A.takt * 1.2 ? "Slightly slow" : "Too slow") : ""),
    row("Theoretical capacity", f1(A.capShift) + " units per shift<br>" + f1(A.capHour) + " per hour", ind(A.capShift >= S.demand ? "ok" : "bad", A.capShift >= S.demand ? "Above demand" : "Below demand")),
    row("Effective capacity estimate", f1(A.estShift) + " units per shift", "<span class='tt-small'>at " + (G.cfg.assume) + "% availability, after scrap</span>"),
    row("Completed good units", good + " of " + S.demand, sim ? ind(good >= S.demand ? "ok" : behind === 0 ? "ok" : behind <= 3 ? "warn" : "bad", good >= S.demand ? "Demand met" : behind === 0 ? "On pace" : "Behind pace") : ""),
    row("Production gap", sim ? (sim.done ? "Shortfall " + Math.max(0, S.demand - sim.delivered()) + " units" : behind + " units behind pace") : "None yet", sim ? ind(sim.done ? (S.demand - sim.delivered() > 0 ? "bad" : "ok") : behind === 0 ? "ok" : behind <= 3 ? "warn" : "bad", sim.done ? (S.demand - sim.delivered() > 0 ? "Short of demand" : "No shortfall") : behind === 0 ? "On pace" : "Falling behind") : ""),
    row("Work in progress", sim ? sim.wip() + " units<br><span class='tt-small'>Queues: " + sim.queued().map((q, i) => TT.ST[i].short + " " + q).join(", ") + "</span>" : "0 units", "", 1),
    row("Station utilization (time running)", "<div class='tt-ubs'>" + u + "</div>", "", 1),
    row("Downtime per machine", sim ? f1(down) + " min" : "Not yet"),
    row("Scrap and rework", sim ? sim.scrap + " scrapped" + (inspected ? " (" + (sim.scrap / Math.max(1, inspected) * 100).toFixed(1) + "%)" : "") + ", " + sim.rework + " reworked" : "Not yet"),
    row("On-time completion", ontime == null ? "Not yet" : pct(ontime), ontime == null ? "" : ind(ontime >= 0.9 ? "ok" : ontime >= 0.7 ? "warn" : "bad", ontime >= 0.9 ? "On time" : ontime >= 0.7 ? "Some late" : "Mostly late")),
    row("Improvement cost", money(cst.total) + (S.budget ? " of " + money(S.budget) : ""), S.budget ? ind(cst.total > S.budget ? "bad" : cst.total > S.budget * 0.85 ? "warn" : "ok", cst.total > S.budget ? "Over budget" : cst.total > S.budget * 0.85 ? "Near the limit" : "Within budget") : ""),
    row("Game score", sc.total + " of 100", ind(sc.total >= 80 ? "ok" : "n", sc.total >= 80 ? "Passing" : "Pass mark 80"))
  ].join("");
  if (html !== tileCache) { $("#tt-tiles").innerHTML = html; tileCache = html; }
}

/* flat charts with axes and labels */
function setup(canvas, h) { const w = canvas.parentElement.clientWidth || 300, d = Math.min(2, window.devicePixelRatio || 1); canvas.style.height = h + "px"; canvas.width = Math.round(w * d); canvas.height = Math.round(h * d); const g = canvas.getContext("2d"); g.setTransform(d, 0, 0, d, 0, 0); g.clearRect(0, 0, w, h); return { g, w, h }; }
function lineChart(canvas, o) {
  const { g, w, h } = setup(canvas, o.h || 190), L = 40, Rt = 10, T = 12, B = 38, pw = w - L - Rt, ph = h - T - B;
  g.font = "12px 'IBM Plex Sans',Arial,sans-serif"; g.fillStyle = "#cfdde7"; g.strokeStyle = "rgba(255,255,255,.14)"; g.lineWidth = 1;
  const X = (v) => L + v / o.xmax * pw, Y = (v) => T + ph - v / o.ymax * ph;
  const ys = Math.ceil(o.ymax / 4 / 10) * 10 || 1; for (let v = 0; v <= o.ymax + 0.01; v += ys) { g.beginPath(); g.moveTo(L, Y(v)); g.lineTo(w - Rt, Y(v)); g.stroke(); g.textAlign = "right"; g.fillText(Math.round(v), L - 5, Y(v) + 4); }
  const xs = o.xmax > 600 ? 120 : 60; g.textAlign = "center"; for (let v = 0; v <= o.xmax + 0.01; v += xs) { g.fillText(v, X(v), h - B + 15); }
  g.fillText(o.xlabel, L + pw / 2, h - B + 31); g.save(); g.translate(11, T + ph / 2); g.rotate(-Math.PI / 2); g.fillText(o.ylabel, 0, 0); g.restore();
  o.series.forEach((s) => { g.strokeStyle = s.color; g.lineWidth = 2.2; g.setLineDash(s.dash || []); g.beginPath(); s.pts.forEach((p, i) => { const x = X(p[0]), y = Y(p[1]); i ? g.lineTo(x, y) : g.moveTo(x, y); }); g.stroke(); });
  g.setLineDash([]); if (o.hline) { g.strokeStyle = "#ff9a57"; g.setLineDash([3, 3]); g.beginPath(); g.moveTo(L, Y(o.hline.v)); g.lineTo(w - Rt, Y(o.hline.v)); g.stroke(); g.setLineDash([]); g.fillStyle = "#ff9a57"; g.textAlign = "left"; g.fillText(o.hline.t, L + 4, Y(o.hline.v) - 4); }
}
function barChart(canvas, o) {
  const { g, w, h } = setup(canvas, o.h || 170), L = 40, Rt = 8, T = 16, B = 30, pw = w - L - Rt, ph = h - T - B, n = o.bars.length, bw = pw / n * 0.62;
  g.font = "12px 'IBM Plex Sans',Arial,sans-serif"; g.strokeStyle = "rgba(255,255,255,.14)"; g.fillStyle = "#cfdde7";
  const Y = (v) => T + ph - v / o.ymax * ph; for (let k = 0; k <= 4; k++) { const v = o.ymax / 4 * k; g.beginPath(); g.moveTo(L, Y(v)); g.lineTo(w - Rt, Y(v)); g.stroke(); g.textAlign = "right"; g.fillText((Math.round(v * 10) / 10).toString(), L - 5, Y(v) + 4); }
  o.bars.forEach((b, i) => { const x = L + pw / n * (i + 0.5) - bw / 2; (b.vals || [b.v]).forEach((v, j, a) => { const ww = bw / a.length; g.fillStyle = b.cols ? b.cols[j] : b.c; g.fillRect(x + j * ww, Y(v), ww - 1, Y(0) - Y(v)); g.fillStyle = "#f0f4f7"; g.textAlign = "center"; g.fillText(o.fmt ? o.fmt(v) : v, x + j * ww + ww / 2, Y(v) - 4); }); g.fillStyle = b.bn ? "#ffd23f" : "#cfdde7"; g.textAlign = "center"; g.fillText(b.l, L + pw / n * (i + 0.5), h - B + 15); if (b.bn) g.fillText("Slowest", L + pw / n * (i + 0.5), h - B + 28); });
  if (o.ref != null) { g.strokeStyle = "#ffd23f"; g.setLineDash([5, 4]); g.lineWidth = 1.6; g.beginPath(); g.moveTo(L, Y(o.ref)); g.lineTo(w - Rt, Y(o.ref)); g.stroke(); g.setLineDash([]); g.lineWidth = 1; g.fillStyle = "#ffd23f"; g.textAlign = "right"; g.fillText(o.refLabel, w - Rt - 2, Y(o.ref) - 4); }
}
function paceSeries() {
  const S = G.scn, sim = run.sim, r = sim ? sim.series.concat([sim.snapshot()]) : [], net = G.A.net;
  const due = [[0, 0]], good = [[0, 0]]; r.forEach((p) => { due.push([p.t / 60, p.due]); good.push([p.t / 60, p.good]); });
  const series = [{ pts: due, color: "#e8b83a", dash: [6, 4] }, { pts: good, color: "#3fd07f" }];
  if (G.cmpBase && sim) series.push({ pts: [[0, 0]].concat(G.cmpBase.series.filter((p) => !sim || p.t <= sim.t + 1).map((p) => [p.t / 60, p.good])), color: "#9fb3c6" });
  return series;
}
function renderCharts() {
  const c1 = $("#tt-c1"), c2 = $("#tt-c2"); if (!c1 || !c1.parentElement.clientWidth || $("#tt-dchart").hidden) return; const S = G.scn, A = G.A;
  lineChart(c1, { xmax: A.net, ymax: Math.max(S.demand, 10) * 1.05, series: paceSeries(), xlabel: "Shift time (min)", ylabel: "Units", hline: { v: S.demand, t: "Customer demand " + S.demand } });
  const bn = bnNames(A), hide = G.round === 1 && !G.takt;
  barChart(c2, { ymax: Math.max.apply(null, A.ct.map((v, i) => v / A.machines[i]).concat([A.takt])) * 1.25, bars: TT.ST.map((s, i) => ({ l: s.short, v: A.ct[i] / A.machines[i], c: bn.indexOf(i) >= 0 ? "#89ede0" : "#7f95a8", bn: bn.indexOf(i) >= 0 })), fmt: (v) => mm(v), ref: hide ? null : A.takt, refLabel: "Takt " + mm(A.takt) });
}
function renderCharts3() { }

/* ---------- header, score, pace strip ---------- */
function updateHead() { $("#tt-mode").textContent = "Round " + G.round + " of 10: " + ROUNDS[G.round - 1].title; $("#tt-diff").value = G.diff; }
function updateScore() { const s = score(); $("#tt-score").textContent = s.total + " / 100"; }
function updateClock() { const sim = run.sim; $("#tt-clock").textContent = sim ? mm(sim.t / 60) + " of " + mm(sim.net / 60) : "Not started"; }
function updatePace() {
  const S = G.scn, A = G.A, sim = run.sim, hide = G.round === 1 && !G.takt, tk = hide ? "?" : mm(A.takt);
  let t = "<span><b>Takt</b> " + tk + " per unit</span>";
  if (sim) { const due = Math.min(sim.dueCount(), S.demand), good = sim.good, gap = Math.max(0, due - good), nxt = (() => { const k = Object.keys(sim.goodBy)[0], lead = sim.dueFn(k, 1); return sim.t < lead ? lead - sim.t : lead + (Math.floor((sim.t - lead) / sim.takt) + 1) * sim.takt - sim.t; })();
    t += "<span><b>Customer wants</b> " + due + "</span><span><b>Good units</b> " + good + "</span>" + ind(gap === 0 ? "ok" : gap <= 3 ? "warn" : "bad", gap === 0 ? "On pace" : "Behind by " + gap) + "<span><b>Next pull in</b> " + mm(nxt / 60) + "</span>"; }
  else t += "<span>Press Start to run the shift.</span>";
  if (S.products) t += "<span class='tt-pk'>Units: " + Object.keys(S.products).map((p) => "<i class='pc-" + p + "'></i>" + TT.PRODUCTS[p]).join(" ") + "</span>";
  $("#tt-pace").innerHTML = t;
}

/* ---------- run controls ---------- */
function resetRun() { run.state = "idle"; run.sim = null; run.simB = null; run.acc = 0; if (view) { view.bind(0, null, info(G.cfg)); view.bind(1, null, info(TT.defaultConfig(G.scn))); view.setInfo(0, info(G.cfg)); view.setInfo(1, info(TT.defaultConfig(G.scn))); } updateClock(); transportState(); }
function startRun() {
  const vio = TT.validate(G.scn, G.cfg); if (vio.length) { toast("This plan cannot run: " + vio[0].text); return; }
  G.A = TT.analyze(G.scn, G.cfg); G.planCfg = JSON.parse(JSON.stringify(G.cfg));
  run.sim = TT.create(G.scn, G.cfg); run.acc = 0; run.state = "running"; if (view) { view.bind(0, run.sim, info(G.cfg)); }
  if (G.compare) { const bc = TT.defaultConfig(G.scn); run.simB = TT.create(G.scn, bc); view.bind(1, run.simB, info(bc)); }
  G.cmpBase = null; renderCharts(); transportState(); announce("Shift started.");
}
function setState(s) { run.state = s; transportState(); }
function toggleRun() { if (run.state === "idle" || run.state === "done") startRun(); else if (run.state === "running") setState("paused"); else if (run.state === "paused") setState("running"); }
function skipToEnd() { if (run.state === "idle" || run.state === "done") { startRun(); } if (!run.sim || run.state === "idle") return; let n = 0; while (!run.sim.done && n++ < 200000) { run.sim.step(1); if (run.simB && !run.simB.done) run.simB.step(1); } while (run.simB && !run.simB.done) run.simB.step(1); onFinish(); }
function onFinish() {
  run.state = "done"; const r = run.sim.result(); const A = G.A, st = curStep(), ss = G.stepState[G.step] || (G.stepState[G.step] = {});
  G.last = { cfg: JSON.parse(JSON.stringify(G.cfg)), res: r, A };
  if (G.round === 3 && st.t === "run") { G.baseRes = r; }
  if (st.t === "plan") { ss.res = r; ss.A = A; ss.wasted = G.round === 4 ? [] : TT.wasted(G.scn, G.cfg, r); if (G.round !== 4 && !r.met) ss.wasted = []; }
  G.cmpBase = G.baseRes; announce("Shift finished. " + r.delivered + " of " + G.scn.demand + " good units delivered" + (r.met ? ", demand met." : ", demand not met."));
  renderLeft(); renderTiles(); renderCharts(); updatePace(); updateClock(); transportState();
}
function transportState() {
  const s = run.state; $("#tt-start").hidden = !(s === "idle" || s === "done"); $("#tt-start").textContent = s === "done" ? "Run again" : "Start"; $("#tt-pause").hidden = s !== "running"; $("#tt-resume").hidden = s !== "paused";
  $("#tt-rrun").disabled = s === "idle"; $("#tt-skip").disabled = s === "done" || !!TT.validate(G.scn, G.cfg).length; $("#tt-replay").disabled = !(s === "done" || s === "paused" || s === "running"); $("#tt-cmp").disabled = !G.last && !G.baseRes; $("#tt-start").disabled = !!TT.validate(G.scn, G.cfg).length;
  $$("[data-speed]").forEach((b) => b.setAttribute("aria-pressed", String(+b.dataset.speed === run.speed)));
  const rp = $("#tt-runplan"); if (rp) rp.disabled = s === "running" || !!TT.validate(G.scn, G.cfg).length;
}
function announce(t) { $("#tt-sr").textContent = t; }
let toastT = null; function toast(t) { const el = $("#tt-toast"); el.textContent = t; el.hidden = false; clearTimeout(toastT); toastT = setTimeout(() => { el.hidden = true; }, 5000); }

/* ---------- compare ---------- */
function cmpData() {
  const S = G.scn, bc = TT.defaultConfig(S), cc = G.last ? G.last.cfg : G.cfg, bA = TT.analyze(S, bc), cA = TT.analyze(S, cc), bR = TT.runToEnd(S, bc), cR = TT.runToEnd(S, cc);
  return { S, bc, cc, bA, cA, bR, cR };
}
function openCompare() {
  const d = cmpData(), dlg = $("#tt-cmpd"), { S, bA, cA, bR, cR } = d;
  const row = (l, a, b) => "<tr><th scope='row'>" + l + "</th><td>" + a + "</td><td>" + b + "</td></tr>";
  const ct = (A) => TT.ST.map((s, i) => s.short + " " + mm(A.ct[i]) + (A.machines[i] > 1 ? " x" + A.machines[i] : "")).join("<br>");
  dlg.innerHTML = "<div class='tt-dlgi'><div class='tt-dh'><h2>Baseline factory against your improved factory</h2><button type='button' class='lf-btn' data-close>Close</button></div><p class='tt-small'>Both use the same demand (" + S.demand + " units), the same net time rules and the same breakdown and scrap events, so the difference comes only from your decisions.</p><div class='tt-two'><table class='tt-tab tt-cmpt'><thead><tr><th></th><th>Baseline</th><th>Your plan</th></tr></thead><tbody>" +
    row("Station cycle times (min)", ct(bA), ct(cA)) + row("Bottleneck", bnText(bA) + " " + mm(bA.bottleneckCt), bnText(cA) + " " + mm(cA.bottleneckCt)) + row("Theoretical capacity (units per shift)", f1(bA.capShift), f1(cA.capShift)) + row("Completed good units", bR.good, cR.good) + row("Work in progress at the end", bR.wip, cR.wip) + row("Customer demand", S.demand, S.demand) + row("Delivery performance", bR.delivered + " of " + S.demand + " (" + pct(bR.onTimePct) + " on time)", cR.delivered + " of " + S.demand + " (" + pct(cR.onTimePct) + " on time)") + row("Improvement cost", money(bR.cost), money(cR.cost)) +
    "</tbody></table><div><h3 class='tt-h3'>Workload on each station</h3><p class='tt-small'>Minutes of work the demand needs per machine, as a share of net time. Above 100% the station cannot finish the order.</p><canvas id='tt-d1' aria-label='Bar chart of station workload before and after'></canvas><div class='tt-key'><i style='background:#7f95a8'></i>Baseline <i style='background:#89ede0'></i>Your plan</div></div></div><div class='tt-two'><div><h3 class='tt-h3'>Output through the shift</h3><canvas id='tt-d2' aria-label='Line chart of cumulative good units, baseline and improved, against customer pace'></canvas><div class='tt-key'><i style='background:#e8b83a'></i>Customer pace <i style='background:#9fb3c6'></i>Baseline <i style='background:#3fd07f'></i>Your plan</div></div><div><h3 class='tt-h3'>Where the bottleneck moved</h3><div class='tt-mig'><div><small>Baseline</small><b>" + bnText(bA) + "</b><span>" + mm(bA.bottleneckCt) + " per unit</span></div><div class='tt-arrow' aria-hidden='true'>\u2192</div><div><small>Your plan</small><b>" + bnText(cA) + "</b><span>" + mm(cA.bottleneckCt) + " per unit</span></div></div><p class='tt-small'>" + (bnNames(bA).join() === bnNames(cA).join() ? "The constraint did not move, so the line still has the same limiting station." : "The constraint moved after your improvements. The next improvement has to target the new station.") + "</p></div></div><p><button type='button' class='lf-btn pri' id='tt-split'>Show the two factories side by side</button> <button type='button' class='lf-btn' data-close>Close</button></p></div>";
  dlg.showModal(); $$("[data-close]", dlg).forEach((b) => b.addEventListener("click", () => dlg.close()));
  barChart($("#tt-d1"), { ymax: Math.max(1.3, Math.max.apply(null, bA.load.concat(cA.load)) * 1.15), bars: TT.ST.map((s, i) => ({ l: s.short, vals: [bA.load[i], cA.load[i]], cols: ["#7f95a8", "#89ede0"] })), fmt: (v) => Math.round(v * 100) + "%", ref: 1, refLabel: "100% of net time", h: 200 });
  const sr = (r, c) => [[0, 0]].concat(r.series.map((p) => [p.t / 60, p.good]));
  lineChart($("#tt-d2"), { xmax: bA.net, ymax: Math.max(S.demand, bR.good, cR.good) * 1.05, h: 200, xlabel: "Shift time (min)", ylabel: "Good units", series: [{ pts: [[0, 0]].concat(cR.series.map((p) => [p.t / 60, p.due])), color: "#e8b83a", dash: [6, 4] }, { pts: sr(bR), color: "#9fb3c6" }, { pts: sr(cR), color: "#3fd07f" }], hline: { v: S.demand, t: "Demand " + S.demand } });
  $("#tt-split").addEventListener("click", () => { dlg.close(); enterSplit(); });
}
function enterSplit() {
  G.compare = true; $("#tt-main").classList.add("tt-split", "nopanels"); view.setCompare(true); view.go("split", true); resetRun(); $("#tt-cmpbar").hidden = false; renderCmpBar(); $("#tt-exitsplit").hidden = false;
  view.bind(1, null, info(TT.defaultConfig(G.scn))); view.setInfo(1, info(TT.defaultConfig(G.scn))); view.setInfo(0, info(G.last ? G.last.cfg : G.cfg)); G.cfg = JSON.parse(JSON.stringify(G.last ? G.last.cfg : G.cfg)); refreshA();
  toast("Press Start to run both factories together. Left: baseline. Right: your plan.");
}
function exitSplit() { G.compare = false; $("#tt-main").classList.remove("tt-split", "nopanels"); view.setCompare(false); view.go("all", true); $("#tt-cmpbar").hidden = true; $("#tt-exitsplit").hidden = true; resetRun(); renderLeft(); renderTiles(); }
function renderCmpBar() { const d = cmpData(); $("#tt-cmpbar").innerHTML = "<span><b>Left: baseline.</b> Bottleneck " + bnText(d.bA) + " " + mm(d.bA.bottleneckCt) + ", " + d.bR.delivered + " of " + d.S.demand + " units at the end</span><span><b>Right: your plan.</b> Bottleneck " + bnText(d.cA) + " " + mm(d.cA.bottleneckCt) + ", " + d.cR.delivered + " of " + d.S.demand + " units, cost " + money(d.cR.cost) + "</span>"; }

/* ---------- results, progress, help dialogs ---------- */
function openResults() {
  const s = score(), dlg = $("#tt-resd"), pass = s.total >= 80;
  dlg.innerHTML = "<div class='tt-dlgi'><div class='tt-dh'><h2>Your results: " + (pass ? "pass" : "not yet a pass") + "</h2><button type='button' class='lf-btn' data-close>Close</button></div><p class='tt-score'><b class='" + (pass ? "ok" : "bad") + "'>" + s.total + " / 100</b> <span>Pass mark 80. Difficulty: " + TT.DIFFS[G.diff].name + ".</span></p>" + Object.keys(CATS).map((c) => "<div class='tt-cat'><span>" + CATS[c] + "</span><i><u style='width:" + (s.by[c] / 20 * 100) + "%'></u></i><b>" + (Math.round(s.by[c] * 10) / 10) + " / 20</b></div>").join("") + "<p>" + (pass ? "You showed that you can read takt, find the constraint, size capacity and fix the right station within a budget." : "Look at the category with the lowest points and replay the rounds that feed it. Rounds can be repeated; the score keeps your latest answers.") + "</p><p><button type='button' class='lf-btn pri' data-close>Close</button></p></div>";
  dlg.showModal(); $$("[data-close]", dlg).forEach((b) => b.addEventListener("click", () => dlg.close()));
}
function openProgress() {
  const dlg = $("#tt-progd"); const rows = ["b", "i", "a"].map((d) => { const x = saved.d && saved.d[d]; const done = x ? Object.keys(x.done || {}).length : 0; let t = 0; if (x) { const g = { takt: 0, bott: 0, cap: 0, imp: 0, dem: 0 }; Object.keys(x.ev || {}).forEach((r) => Object.keys(x.ev[r]).forEach((k) => { g[x.ev[r][k].cat] += x.ev[r][k].got; })); Object.keys(g).forEach((c) => { t += 20 * Math.min(1, g[c] / POSS[c]); }); } return "<tr><td>" + TT.DIFFS[d].name + "</td><td>" + done + " of 10</td><td>" + (Math.round(t * 10) / 10) + " / 100</td></tr>"; }).join("");
  dlg.innerHTML = "<div class='tt-dlgi'><div class='tt-dh'><h2>My progress</h2><button type='button' class='lf-btn' data-close>Close</button></div><table class='tt-tab'><thead><tr><th>Difficulty</th><th>Rounds complete</th><th>Score</th></tr></thead><tbody>" + rows + "</tbody></table><p class='tt-small'>Progress is saved in this browser only. Nothing is sent anywhere.</p><p><button type='button' class='lf-btn' id='tt-clear'>Clear my progress</button></p></div>";
  dlg.showModal(); $$("[data-close]", dlg).forEach((b) => b.addEventListener("click", () => dlg.close())); $("#tt-clear").addEventListener("click", () => { if (confirm("Clear all saved progress for this game?")) { localStorage.removeItem(KEY); saved = {}; G.ev = {}; G.done = {}; dlg.close(); setRound(1); } });
}

/* ---------- boot ---------- */
function boot() {
  load(); restore(); $("#tt-diff").value = G.diff;
  const canvas = $("#tt-canvas"), stage = $("#tt-stage");
  try { view = createView(canvas, stage, $("#tt-lbls")); } catch (e) { console.error(e); view = null; }
  if (!view) { $("#tt-nogl").hidden = false; }
  setRound(G.round);
  $("#tt-mchips").addEventListener("click", (e) => { const b = e.target.closest("[data-r]"); if (b) { if (G.compare) exitSplit(); setRound(+b.dataset.r); } });
  $("#tt-diff").addEventListener("change", (e) => { G.diff = e.target.value; G.cfgs = {}; restore(); setRound(1); });
  $("#tt-start").addEventListener("click", startRun); $("#tt-pause").addEventListener("click", () => setState("paused")); $("#tt-resume").addEventListener("click", () => setState("running"));
  $("#tt-rrun").addEventListener("click", () => { if (G.compare) { resetRun(); return; } resetRun(); renderTiles(); renderCharts(); updatePace(); });
  $("#tt-skip").addEventListener("click", skipToEnd); $("#tt-replay").addEventListener("click", () => { startRun(); });
  $("#tt-cmp").addEventListener("click", () => { if (G.compare) { toast("Press Start to replay both factories."); return; } openCompare(); });
  $$("[data-speed]").forEach((b) => b.addEventListener("click", () => { run.speed = +b.dataset.speed; transportState(); }));
  $("#tt-help").addEventListener("click", () => $("#tt-helpd").showModal()); $("#tt-prog-b").addEventListener("click", openProgress);
  $$("#tt-helpd [data-close]").forEach((b) => b.addEventListener("click", () => $("#tt-helpd").close()));
  $("#tt-reset").addEventListener("click", () => { if (G.compare) exitSplit(); G.cfgs[G.diff + G.round] = null; setRound(G.round); });
  $("#tt-exitsplit").addEventListener("click", exitSplit);
  $("#tt-body").addEventListener("click", (e) => { if (e.target.id === "tt-cmpbtn") openCompare(); });
  $$("[data-cam]").forEach((b) => b.addEventListener("click", () => view && view.go(b.dataset.cam)));
  $("#tt-focus").addEventListener("change", (e) => { if (e.target.value && view) view.go(e.target.value); });
  $("#tt-open-left").addEventListener("click", (e) => { const l = $("#tt-left"), on = !l.classList.contains("open"); l.classList.toggle("open", on); e.currentTarget.setAttribute("aria-expanded", on); });
  $$("#tt-dock [data-tab]").forEach((b) => b.addEventListener("click", () => { const t = b.dataset.tab; $("#tt-dock").dataset.tab = t; $$("#tt-dock [data-tab]").forEach((x) => x.setAttribute("aria-selected", String(x === b))); $("#tt-dnum").hidden = t !== "num"; $("#tt-dchart").hidden = t !== "chart"; if (t === "chart") renderCharts(); }));
  $("#tt-dhide").addEventListener("click", (e) => { const d = $("#tt-dock"), on = d.classList.toggle("tt-collapsed"); e.currentTarget.textContent = on ? "Show numbers" : "Hide numbers"; e.currentTarget.setAttribute("aria-expanded", String(!on)); setTimeout(() => window.dispatchEvent(new Event("resize")), 30); });
  $$("[data-act=hidepanel]").forEach((b) => b.addEventListener("click", () => { b.closest(".lf-panel").classList.remove("open"); b.closest(".lf-panel").classList.add("tt-off"); $("#tt-main").classList.add("nopanels"); window.dispatchEvent(new Event("resize")); }));
  stage.addEventListener("keydown", (e) => { if (e.key === " ") { e.preventDefault(); toggleRun(); } else if (e.key >= "1" && e.key <= "5" && view) view.go("s" + (+e.key - 1)); else if (e.key === "0" && view) view.go("all"); });
  window.addEventListener("resize", () => { renderCharts(); });
  let last = performance.now(), tAcc = 0, visualDt = 0, sceneOnScreen = true;
  const visualInterval = window.matchMedia("(max-width:900px), (pointer:coarse)").matches ? 1/30 : 1/60;
  if ("IntersectionObserver" in window) new IntersectionObserver(([e]) => { sceneOnScreen = e.isIntersecting; }).observe(stage);
  function loop(now) {
    const dt = Math.min(0.1, (now - last) / 1000); last = now;
    if (run.state === "running" && run.sim) { run.acc += dt * SPS * run.speed; let n = 0; while (run.acc >= 1 && !run.sim.done && n < 800) { run.sim.step(1); if (run.simB && !run.simB.done) run.simB.step(1); run.acc -= 1; n++; } if (run.acc > 5000) run.acc = 0; if (run.sim.done && (!run.simB || run.simB.done)) onFinish(); }
    tAcc += dt; if (tAcc > 0.25) { tAcc = 0; if (run.sim) { renderTiles(); updatePace(); updateClock(); if (run.state === "running" && (Math.floor(run.sim.t / 60) % 5 === 0)) renderCharts(); } }
    visualDt += dt;
    if (view && !document.hidden && sceneOnScreen && visualDt >= visualInterval - .002) { view.frame(Math.min(.1,visualDt)); visualDt = 0; }
    requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop); window.TTGame = { G, run, view, setRound, startRun, skipToEnd, score, goStep: (n) => { G.step = n; renderLeft(); }, openCompare, enterSplit, openResults };
}
boot();
