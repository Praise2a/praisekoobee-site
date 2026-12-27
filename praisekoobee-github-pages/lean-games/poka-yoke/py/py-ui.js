/* Poka-Yoke: The Error-Proofing Factory. Panels, steps, dialogs, progress.
   Reads the engine and the scorer; the 3D view only draws their results. */
(function () {
  "use strict";
  const D = window.PYD, E = window.PYE, SC = window.PYS;
  const $ = (id) => document.getElementById(id);
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const money = (x) => "$" + Math.round(x).toLocaleString("en-US");
  const pct = (x, d) => (x * 100).toFixed(d == null ? 1 : d) + "%";
  const r1 = (x) => Math.round(x * 10) / 10;
  const KEY = "pk-pyfactory-v1";
  const DIFFN = { b: "Beginner", i: "Intermediate", a: "Advanced" };
  const STEPN = { observe: "Observe", identify: "Identify", cause: "Investigate", design: "Design", test: "Test", improve: "Improve", review: "Review" };
  let V = null;                      // the 3D view, once loaded
  const U = { simple: (function () { try { return localStorage.getItem("py-simple") !== "off"; } catch (e) { return true; } })(), diff: "i", mi: 0, tab: "mission", stepI: 0, sel: null, mode: "before", sess: {}, prog: load(), muted: false, lastDash: 0, challStation: null };

  /* ---------- saved progress ---------- */
  function load() { try { const p = JSON.parse(localStorage.getItem(KEY)); if (p && p.v === 1 && DIFFN[p.diff] && ["best", "tested", "concepts", "designs"].every((k) => p[k] && typeof p[k] === "object" && !Array.isArray(p[k])) && Array.isArray(p.scen)) return p; } catch (e) { } return { v: 1, diff: "i", best: {}, ident: 0, tested: {}, concepts: {}, designs: {}, scen: [], final: "not started" }; }
  function save() { try { U.prog.diff = U.diff; localStorage.setItem(KEY, JSON.stringify(U.prog)); } catch (e) { } }
  U.diff = U.prog.diff || "i";

  /* ---------- mission session ---------- */
  const M = () => D.MISSIONS[U.mi];
  const key = () => M().id + "_" + U.diff;
  function stepsOf(m) { return m.final ? ["observe", "identify", "cause", "design", "test", "improve", "review"] : ["observe", "identify", "cause", "design", "test", "review"]; }
  function S() {
    const k = key(); if (!U.sess[k]) { U.sess[k] = { step: 0, picks: [], stPicks: [], prio: [], cause: [], causeM8: {}, plan: { tools: (U.prog.designs[k] || []).map((q) => Object.assign({}, q)) }, base: null, cmp: null, chall: null, ready: null, score: null, identDone: false, causeDone: false, observed: false, runs: 0, heroTried: 0 }; if (U.sess[k].plan.tools.length) U.sess[k].restored = true; }
    return U.sess[k];
  }
  const fmsOf = () => E.activeFms(M(), U.diff);
  const primary = () => D.FM[M().fm[0]];
  const seedOf = () => D.DIFF[U.diff].seed + M().n * 7;
  const dd = () => D.DIFF[U.diff];
  function announce(t) { const e = $("py-sr"); if (e) e.textContent = t; }
  function toast(t) { const e = $("py-toast"); if (!e) return; e.textContent = t; e.hidden = false; clearTimeout(toast.t); toast.t = setTimeout(() => { e.hidden = true; }, 3800); announce(t); }

  /* ---------- 3D link ---------- */
  function ensurePlanInView() {
    if (!V) return; const s = S();
    if (U.mode === "before") { V.setPlan({ tools: [] }, 0); } else if (U.mode === "after") { V.setPlan(s.plan, 0); } else { V.setPlan({ tools: [] }, 0); V.setPlan(s.plan, 1); }
  }
  function showReplay(mode) { { const mm = document.getElementById("py-main"); if (mm) mm.classList.toggle("py-split", mode === "split"); }
    const s = S(); U.mode = mode; if (!V) { syncModeBtns(); renderDash(); return; } const c = s.cmp;
    if (mode === "before") { V.setSplit(false); V.setReplay(s.base || (c && c.base) || null, null); }
    else if (mode === "after") { V.setSplit(false); V.setReplay(c ? c.after : null, null); }
    else { V.setSplit(true); V.setReplay(c ? c.base : s.base, c ? c.after : null); }
    ensurePlanInView(); syncModeBtns(); renderDash();
  }
  function syncModeBtns() { document.querySelectorAll("[data-vm]").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.vm === U.mode))); const c = S().cmp; document.querySelectorAll("[data-vm=after],[data-vm=split]").forEach((b) => { b.disabled = !c; }); }
  function playFresh(speed) { if (!V) return; V.seek(0); if (speed) V.setSpeed(speed); V.play(true); $("py-play").textContent = "Pause"; $("py-play").setAttribute("aria-pressed", "true"); }

  /* ---------- header ---------- */
  function renderHead() {
    const m = M(), s = S();
    $("py-mode").textContent = "Mission " + m.n + " of 8";
    $("py-diff").value = U.diff;
    const sc = s.score, best = U.prog.best[key()];
    $("py-score").textContent = sc ? sc.total + (sc.pass ? " (passed)" : sc.unacceptable ? " (not acceptable)" : "") : best ? "best " + best.total : "-";
    renderClock();
  }
  function renderClock() {
    if (!V) return; const s = S(); const res = V.inst[0].res; if (!res) { $("py-time").textContent = "Shift not started"; return; }
    const f = V.duration() ? V.time() / V.duration() : 0, tm = f * (res.summary.timeMin), hh = 6 + Math.floor(tm / 60), mm = Math.floor(tm % 60);
    $("py-time").textContent = String(hh).padStart(2, "0") + ":" + String(mm).padStart(2, "0") + " (" + Math.round(tm) + " min)";
  }

  /* ---------- left panel ---------- */
  function renderChips() {
    $("py-mchips").innerHTML = D.MISSIONS.map((m, i) => { const b = U.prog.best[m.id + "_" + U.diff]; return '<button type="button" class="py-rb' + (i === U.mi ? " on" : "") + (b && b.pass ? " done" : "") + '" data-act="mission" data-i="' + i + '" aria-label="Mission ' + m.n + ": " + esc(m.title) + (b && b.pass ? ", passed" : "") + '"' + (i === U.mi ? ' aria-current="step"' : "") + ">" + m.n + "</button>"; }).join("");
  }
  function renderLeft() {
    renderChips(); renderHead();
    const t = U.tab; document.querySelectorAll("[data-tab]").forEach((b) => b.setAttribute("aria-selected", String(b.dataset.tab === t)));
    $("py-body").hidden = t !== "mission"; $("py-tbx").hidden = t !== "tools"; $("py-nav").hidden = t !== "mission";
    if (t === "mission") renderStep(); else renderToolbox();
  }
  function stepBar(steps, i) { return '<div class="py-stepbar" aria-hidden="true">' + steps.map((x, j) => '<i class="' + (j < i ? "past" : j === i ? "on" : "") + '"></i>').join("") + "</div>"; }
  function nowBox(id, s, m) {
    let t, d = false;
    if (id === "observe") { d = !!s.base; t = d ? "You saw the mistakes. Press Next: Identify." : "Press the gold button below. Watch the 3D factory: red units carry a mistake."; }
    else if (id === "identify") { d = s.identDone; t = d ? "Read the result below, then press Next." : "Tick the boxes that could cause the mistake, then press Submit."; }
    else if (id === "cause") { d = s.causeDone; t = d ? "Read the result below, then press Next." : "Read the evidence, pick the most likely root cause, then press Submit."; }
    else if (id === "design") { const useful = s.plan.tools.some((q) => E.applicable(q.id, q.st, m, U.diff).length > 0); d = useful && s.plan.tools.every(configured); t = d ? "Add another only if it is needed, then press Next: Test." : s.plan.tools.some((q) => !configured(q)) ? "Set every installed device that needs configuration." : s.plan.tools.length ? "That tool does nothing for this mistake. Remove it and pick another." : "1. Press Open the toolbox.  2. Pick a tool.  3. Install it at the lit station."; }
    else if (id === "test") { d = !!s.cmp; t = d ? "Compare the before and after numbers, then press Next." : "Press Run the test. The same shift runs again with your tool installed."; }
    else if (id === "improve") { d = !!s.cmp; t = d ? "Press Next when you are happy with the line." : "Fix the biggest remaining risk, then run the test again."; }
    else { d = !!s.score; t = d ? "Read the feedback below. Press Replay this mission to try a different tool, or open the next mission." : "Choose whether the solution is ready to release, then press Show my score."; }
    return '<p class="py-now' + (d ? " done" : "") + '"><b>' + (d ? "Done" : "Do this now") + "</b> " + esc(t) + "</p>";
  }
  /* Phone held upright: fold the mission sheet away while a shift plays so the factory shows, then bring it back at the end. */
  let peekTimer = 0;
  function peekSheet() {
    if (!matchMedia("(max-width:900px)").matches || matchMedia("(orientation:landscape)").matches) return;
    const left = $("py-left"), btn = $("py-open-left"); if (!left || !left.classList.contains("open")) return;
    left.classList.remove("open"); if (btn) btn.setAttribute("aria-expanded", "false"); clearInterval(peekTimer);
    setTimeout(() => { peekTimer = setInterval(() => { if (!V || V.duration() <= 0 || V.time() >= V.duration() - 0.01) { clearInterval(peekTimer); left.classList.add("open"); if (btn) btn.setAttribute("aria-expanded", "true"); toast("The shift is done. The mission panel is back."); } }, 400); }, 1500);
  }
  function renderStep() {
    const m = M(), s = S(), steps = stepsOf(m), id = steps[s.step];
    let h = '<div class="py-rt"><b>' + esc(m.title) + '</b><span class="py-small">' + DIFFN[U.diff] + "</span></div>" + stepBar(steps, s.step) + '<p class="py-small py-stepno">Step ' + (s.step + 1) + " of " + steps.length + ": " + STEPN[id] + "</p>";
    h = h.replace(/(<p class="py-small py-stepno">.*?<\/p>)/, "$1" + nowBox(id, s, m));
    h += STEP[id](m, s);
    $("py-body").innerHTML = h;
    document.body.classList.toggle("py-hascmp", !!s.cmp);
    const nav = [];
    if (s.step > 0) nav.push('<button type="button" class="lf-btn" data-act="back">Back</button>');
    if (s.step < steps.length - 1) { const ok = canNext(id, s); nav.push('<button type="button" class="lf-btn pri" data-act="next"' + (ok ? "" : " disabled") + ">Next: " + STEPN[steps[s.step + 1]] + "</button>"); if (!ok) nav.push('<span class="py-small py-why">' + esc(nextWhy(id)) + "</span>"); }
    $("py-nav").innerHTML = nav.join("");
    if (V) { V.setFocusStations(primaryStations()); V.setPads(id === "design" || id === "improve", id === "design" || id === "improve" ? (m.final ? [1, 2, 3, 4, 5, 6, 7] : m.st.concat(U.diff === "a" ? [D.FM[D.EXTRA_FM[m.id]].st] : [])) : null); V.hero.show(false); if (id === "cause" && m.id === "m2" || (id === "design" && m.id === "m2")) { V.hero.show(true, heroKeyed()); V.setView("hero"); } }
    $("py-body").scrollTop = 0;
  }
  function configured(q) { const t = D.TOOL[q.id]; return !t.cfg || (t.cfg === "sequence" ? Array.isArray(q.cfg && q.cfg.order) && q.cfg.order.length === 5 : D.CFG[t.cfg].opts.some((x) => x.id === (q.cfg && q.cfg.opt))); }
  function canNext(id, s) { const m = M(); return id === "observe" ? s.observed : id === "identify" ? s.identDone : id === "cause" ? s.causeDone : id === "design" ? s.plan.tools.length > 0 && s.plan.tools.every(configured) : id === "test" ? !!s.cmp : id === "improve" ? !!s.cmp : true; }
  function nextWhy(id) { return id === "observe" ? "Run the baseline shift and watch it first." : id === "identify" ? "Submit your answer to go on." : id === "cause" ? "Submit your answer to go on." : id === "design" ? "Install at least one countermeasure and set every device that needs configuration." : "Run the test first."; }

  const STEP = {};
  STEP.observe = function (m, s) {
    let h = '<p class="py-sh">What is going wrong</p><p>' + esc(m.scenario) + '</p><details class="py-ill"><summary>Why this matters</summary><p>' + esc(m.learn) + "</p></details>";
    if (dd().hints) h += '<p class="py-hint py-hl">Hint: watch the highlighted ' + (m.final ? "stations" : "Station " + m.st[0]) + ". Red units carry an error that nobody has caught yet.</p>";
    h += "<p>You are the quality and process improvement engineer. Run the baseline shift first: " + m.units + " units, no new controls, only the final inspection at Station 6 that every line already has.</p>";
    h += '<p><button type="button" class="lf-btn pri py-big" data-act="runbase">' + (s.base ? "Watch the baseline again" : "Run the baseline shift") + "</button></p>";
    if (s.base) { const b = s.base.summary; h += '<div class="py-chk"><div class="py-chk-h">Baseline shift</div><ul><li>' + b.gen + " operator mistakes in " + b.units + " units.</li><li>" + b.defective + " defective units made. " + b.escaped + " reached the customer.</li><li>First-pass yield " + pct(b.rate.fpy) + ". Cost of poor quality " + money(b.copq) + ".</li></ul></div><p class=\"py-small\">Click a red unit in the 3D view to see where its error began and how it ended. Defects are invisible in real life: switch hidden defects off to see what an operator sees.</p>"; }
    return h;
  };
  STEP.identify = function (m, s) {
    if (m.final) return identM8(m, s);
    const f = primary(), c = f.candidates; const order = shuffled(c.length, m.n); let h = '<p class="py-sh">Find the error opportunities</p><p>Which of these are error opportunities in this process? Tick every one that creates a chance for the mistake. Use Show me to look at the place.</p>';
    h += '<div class="py-cands">' + order.map((i) => { const x = c[i], chk = s.picks.indexOf(i) >= 0; const res = s.identDone ? (x.yes ? (chk ? "ok" : "miss") : (chk ? "bad" : "")) : ""; return '<div class="py-cand ' + res + '"><label class="py-ck"><input type="checkbox" data-pick="' + i + '"' + (chk ? " checked" : "") + (s.identDone ? " disabled" : "") + "><span>" + esc(x.t) + '</span></label><button type="button" class="lf-btn py-sm" data-act="look" data-st="' + (m.st[0]) + '">Show me</button>' + (s.identDone ? '<p class="py-small">' + (x.yes ? (chk ? "Right. " : "You missed this one. ") : (chk ? "Not an error opportunity. " : "")) + esc(x.why) + "</p>" : "") + "</div>"; }).join("") + "</div>";
    if (!s.identDone) h += '<p><button type="button" class="lf-btn pri" data-act="submit-ident"' + ">Submit</button></p>"; else h += '<p class="py-fb ok">Error identification: ' + SC.identification({ m, picks: s.picks }) + " of 20 points.</p>";
    return h;
  };
  function identM8(m, s) {
    let h = '<p class="py-sh">Analyze the line</p><p><b>1. Which stations have an error opportunity?</b> Tick them, or click the stations in the 3D view.</p><div class="py-stlist">';
    for (let n = 1; n <= 8; n++) { const chk = s.stPicks.indexOf(n) >= 0, truth = m.st.indexOf(n) >= 0, res = s.identDone ? (truth ? (chk ? "ok" : "miss") : (chk ? "bad" : "")) : ""; h += '<label class="py-ck py-stc ' + res + '"><input type="checkbox" data-stp="' + n + '"' + (chk ? " checked" : "") + (s.identDone ? " disabled" : "") + "><span>" + n + " " + esc(D.STATIONS[n - 1].short) + "</span></label>"; }
    h += "</div>";
    const base = s.base ? s.base.summary.perFm : null; const rows = fmsOf().map((id) => ({ id, cost: base ? base[id].cost : 0 })).sort((a, b) => b.cost - a.cost);
    h += "<p><b>2. Prioritize.</b> Pick the three error types that cost the most in the baseline shift. The bars show what each one cost.</p>";
    if (!base) h += '<p class="py-fb bad">Run the baseline shift in step 1 first.</p>';
    else { const mx = rows[0].cost || 1; h += '<div class="py-par">' + rows.map((r) => { const chk = s.prio.indexOf(r.id) >= 0, top = rows.slice(0, 3).map((x) => x.id).indexOf(r.id) >= 0; return '<label class="py-par-r ' + (s.identDone ? (top ? (chk ? "ok" : "miss") : (chk ? "bad" : "")) : "") + '"><input type="checkbox" data-prio="' + r.id + '"' + (chk ? " checked" : "") + (s.identDone ? " disabled" : "") + '><span class="py-par-n">' + esc(D.FM[r.id].name) + '</span><i style="width:' + Math.round(r.cost / mx * 100) + '%"></i><b>' + money(r.cost) + "</b></label>"; }).join("") + "</div>"; }
    if (!s.identDone) h += '<p><button type="button" class="lf-btn pri" data-act="submit-ident"' + (base ? "" : " disabled") + ">Submit</button></p>"; else h += '<p class="py-fb ok">Analysis: ' + SC.identification(m8ctx()) + " of 20 points.</p>";
    return h;
  }
  function m8ctx() { const s = S(), m = M(); const base = s.base ? s.base.summary.perFm : {}; const top = fmsOf().map((id) => ({ id, c: base[id] ? base[id].cost : 0 })).sort((a, b) => b.c - a.c).slice(0, 3).map((x) => x.id); return { m, stationPicks: s.stPicks, prio: s.prio, topTruth: top }; }
  STEP.cause = function (m, s) {
    if (m.final) return causeM8(m, s);
    const f = primary(); let h = '<p class="py-sh">Why does it happen?</p><p>Read the evidence, then choose the root cause. Fixing the right cause is what makes a countermeasure last.</p><div class="py-chk"><div class="py-chk-h">Evidence</div><ul>' + f.evidence.map((x) => "<li>" + esc(x) + "</li>").join("") + "</ul></div>";
    const order = shuffled(f.causes.length, m.n + 3);
    h += '<fieldset class="py-ctl"><legend class="py-cl">Root cause</legend>' + order.map((i) => { const c = f.causes[i], chk = s.cause[0] === i; const res = s.causeDone ? (c.v === 20 ? "ok" : chk ? "bad" : "") : ""; return '<label class="py-ck py-opt ' + res + '"><input type="radio" name="py-cause" data-cause="' + i + '"' + (chk ? " checked" : "") + (s.causeDone ? " disabled" : "") + "><span>" + esc(c.t) + (s.causeDone && (chk || c.v === 20) ? '<small class="py-small">' + esc(c.why) + "</small>" : "") + "</span></label>"; }).join("") + "</fieldset>";
    if (m.id === "m2") h += heroPanel(s);
    if (!s.causeDone) h += '<p><button type="button" class="lf-btn pri" data-act="submit-cause"' + (s.cause.length ? "" : " disabled") + ">Submit</button></p>"; else h += '<p class="py-fb ok">Root cause understanding: ' + SC.rootCause({ cause: [f.causes[s.cause[0]].v] }) + " of 20 points.</p>";
    return h;
  };
  function causeM8(m, s) {
    const base = s.base ? s.base.summary.perFm : {}; const top = (s.prio.length ? s.prio : fmsOf().slice(0, 3));
    let h = '<p class="py-sh">Why do the top three happen?</p><p>For each of your three priorities, choose the root cause.</p>';
    top.forEach((id) => { const f = D.FM[id], ch = s.causeM8[id]; h += '<fieldset class="py-ctl"><legend class="py-cl">' + esc(f.name) + '</legend><select class="py-sel" data-c8="' + id + '"' + (s.causeDone ? " disabled" : "") + '><option value="">Choose a cause</option>' + f.causes.map((c, i) => '<option value="' + i + '"' + (ch === i ? " selected" : "") + ">" + esc(c.t) + "</option>").join("") + "</select>" + (s.causeDone ? '<p class="py-small ' + (f.causes[ch].v === 20 ? "py-ok" : "py-bad") + '">' + esc(f.causes[ch].why) + "</p>" : "") + "</fieldset>"; });
    const ready = top.every((id) => s.causeM8[id] != null);
    if (!s.causeDone) h += '<p><button type="button" class="lf-btn pri" data-act="submit-cause"' + (ready ? "" : " disabled") + ">Submit</button></p>"; else h += '<p class="py-fb ok">Root cause understanding: ' + SC.rootCause({ cause: top.map((id) => D.FM[id].causes[s.causeM8[id]].v) }) + " of 20 points.</p>";
    return h;
  }
  function causeVals(s, m) { if (m.final) return (s.prio.length ? s.prio : fmsOf().slice(0, 3)).map((id) => D.FM[id].causes[s.causeM8[id]] ? D.FM[id].causes[s.causeM8[id]].v : 0); const f = primary(); return [f.causes[s.cause[0]] ? f.causes[s.cause[0]].v : 0]; }

  /* ----- hands-on bench for Mission 2 ----- */
  function heroKeyed() { const s = S(); return s.plan.tools.some((q) => q.id === "keyed" || q.id === "pins"); }
  function heroPanel(s) {
    return '<div class="py-chk"><div class="py-chk-h">Hands-on bench</div><p class="py-small">Turn the bracket and try to seat it in the fixture. The green marker shows the weld flange side. Only the marker facing the key notch is correct.</p><div class="py-seg"><button type="button" class="lf-btn" data-act="hturn" data-d="-1">Turn left 90</button><button type="button" class="lf-btn" data-act="hturn" data-d="1">Turn right 90</button><button type="button" class="lf-btn" data-act="hturn" data-d="2">Turn 180</button><button type="button" class="lf-btn pri" data-act="hinsert">Seat the part</button></div><p class="py-fb" id="py-hmsg" role="status">Turn the part, then press Seat the part.</p></div>';
  }
  function heroAttempt() {
    if (!V) return; const s = S(), H = V.hero, rot = H.rot; const msg = $("py-hmsg"); const wrongWay = rot === 2, askew = rot % 2 === 1;
    s.heroTried++;
    if (askew) { H.attempt("block"); H.done = () => { setMsg("bad", "It does not fit at 90 degrees. The outline of the fixture stops it. Only two orientations are physically possible."); }; return; }
    if (!wrongWay) { H.attempt("seat"); H.done = () => setMsg("ok", "Seated correctly. The flange faces the key notch."); return; }
    // wrong way round: what stops it depends on the countermeasure
    const tools = s.plan.tools.filter((q) => q.st === 2).map((q) => ({ q, e: E.effect(q, "orient", U.diff) })).filter((x) => x.e);
    const P = tools.filter((x) => x.e.k === "P").sort((a, b) => b.e.p - a.e.p)[0];
    if (P && (P.e.p >= 0.9 || E.hr(77, s.heroTried, 3, 1) < P.e.p)) { H.attempt("block"); H.done = () => setMsg("ok", D.TOOL[P.q.id].name + " blocks it. The part will not go in turned this way, so the error cannot happen. That is prevention by contact, with no reliance on the operator."); }
    else { H.attempt("seat"); H.done = () => { const Dt = tools.find((x) => x.e.k === "D"), Wt = tools.find((x) => x.e.k === "W"); setMsg("bad", "It goes in the wrong way round. " + (P ? D.TOOL[P.q.id].name + " is only a partial guide and was forced past this time. " : "") + (Dt ? D.TOOL[Dt.q.id].name + " will flag it afterwards, but the part is already in the fixture. That is detection, not prevention." : Wt ? "The warning only asks the operator to notice. The part is in." : "Nothing stops it. This unit is now nonconforming.")); }; }
    function setMsg(c, t) { const e = $("py-hmsg"); if (e) { e.className = "py-fb " + c; e.textContent = t; } announce(t); }
  }

  /* ----- design step ----- */
  const primaryStations = () => { const m = M(), l = m.st.slice(); if (U.diff === "a" && !m.final) l.push(D.FM[D.EXTRA_FM[m.id]].st); return l; };
  STEP.design = function (m, s) {
    const bud = E.budget(m, U.diff), spent = s.plan.tools.reduce((a, q) => a + D.TOOL[q.id].cost, 0), cyc = E.cycleSeconds(s.plan, U.diff);
    let h = '<p class="py-sh">' + (m.final ? "Allocate the improvement budget" : "Design the countermeasure") + "</p>";
    if (U.simple) h += "<p class=\"py-small\">Prevention first. Detection only where prevention is not feasible. " + (m.final ? "Gold pads in the 3D view show where tools can go." : "Station " + m.st[0] + " is lit in the 3D view.") + "</p>"; else h += "<p>Choose tools in the Toolbox tab and install them at a station. " + (m.final ? "Click a gold pad in the 3D view, or use Install on a tool card." : "Station " + m.st[0] + " is lit in the 3D view.") + " Prevention first. Detection where prevention is not feasible. Containment for whatever gets flagged.</p>";
    if (U.diff === "a" && !m.final) h += '<p class="py-hint py-hl">Advanced: a second error type is running at Station ' + D.FM[D.EXTRA_FM[m.id]].st + " (" + esc(D.FM[D.EXTRA_FM[m.id]].name.toLowerCase()) + "). It counts in the results.</p>";
    h += '<div class="py-bud"><div class="py-bud-h"><span>Budget</span><b class="' + (spent > bud ? "py-bad" : "") + '">' + money(spent) + " of " + money(bud) + '</b></div><div class="py-ubar"><i style="width:' + Math.min(100, spent / bud * 100) + '%;background:' + (spent > bud ? "#e0705a" : "#c9a961") + '"></i></div><p class="py-small py-adv">Cycle time per unit: ' + cyc.toFixed(1) + " s (base " + D.TAKT_S + " s). Shift capacity allows " + r1(E.avail(m) * 60 / m.units) + " s per unit including stops.</p></div>";
    h += '<div class="py-chk"><div class="py-chk-h">Installed (' + s.plan.tools.length + ")</div>" + (s.plan.tools.length ? '<ul class="py-inst">' + s.plan.tools.map((q, i) => { const t = D.TOOL[q.id], eff = E.applicable(q.id, q.st, m, U.diff); return "<li><b>" + esc(t.name) + "</b> at Station " + q.st + " <span class=\"py-small\">" + money(t.cost) + (eff.length ? "" : " · no effect here") + "</span>" + (t.cfg ? ' <button type="button" class="lf-btn py-sm" data-act="cfg" data-i="' + i + '">' + (q.cfg && Object.keys(q.cfg).length ? "Settings" : "Set") + "</button>" : "") + ' <button type="button" class="lf-btn py-sm" data-act="remove" data-i="' + i + '" aria-label="Remove ' + esc(t.name) + '">Remove</button></li>'; }).join("") + "</ul>" : '<p class="py-small">Nothing yet. Open the Toolbox tab.</p>') + "</div>";
    h += '<p class="py-seg"><button type="button" class="lf-btn" data-act="tab" data-t="tools">Open the toolbox</button><button type="button" class="lf-btn" data-act="compare">Compare solutions</button></p>';
    if (m.id === "m2") h += heroPanel(s);
    const v = E.violations(m, U.diff, s.plan); if (v.length && s.plan.tools.length) h += '<div class="py-fb bad"><b>Not acceptable yet.</b> ' + v.map((x) => esc(x.msg)).join(" ") + "</div>";
    return h;
  };
  function renderToolbox() {
    const m = M(), s = S(); let ids = (m.offer && !dd().showAll) ? m.offer.slice() : D.TOOLS.map((t) => t.id);
    if (m.final) ids = D.TOOLS.map((t) => t.id);
    const total = ids.length, trimmed = U.simple && !m.final && !U.moreTools && ids.length > 5; if (trimmed) { const keep = ids.slice(0, 5); SC.refPlan(m, U.diff).tools.forEach((q) => { if (keep.indexOf(q.id) < 0) keep.push(q.id); }); ids = keep; }
    $("py-tbx").innerHTML = '<p class="py-small">Each tool has a purpose, a cost, an effectiveness assumption and a limit. All numbers are illustrative training assumptions. Pick a tool, then install it at a station.</p>' + (U.simple && !m.final ? '' : '') + ids.map((id) => {
      const t = D.TOOL[id], al = m.aliases && m.aliases[id], sel = U.sel === id; const where = D.FM_ORDER.filter((f) => t.fx[f] && fmsOf().indexOf(f) >= 0).map((f) => D.FM[f].st).filter((x, i, a) => a.indexOf(x) === i);
      return '<div class="py-tool' + (sel ? " sel" : "") + '"><div class="py-tool-h"><b>' + esc(t.name) + '</b><span class="py-cost">' + money(t.cost) + '</span></div><div class="py-small py-kind">' + esc(t.kind) + (al && dd().hints ? " · matches \u201c" + esc(al) + "\u201d" : "") + "</div><p>" + esc(t.purpose) + '</p><details><summary>Details</summary><p><b>Application:</b> ' + esc(t.application) + "</p><p><b>Effectiveness assumption:</b> " + esc(t.eff) + "</p><p><b>Limitations:</b> " + esc(t.limit) + "</p>" + (t.cycle ? "<p><b>Cycle time:</b> adds about " + t.cycle + " s per unit.</p>" : "") + "</details>" + (dd().hints ? '<p class="py-small ' + (where.length ? "py-ok" : "py-bad") + '">' + (where.length ? "Acts on errors at Station " + where.join(", ") : "Has no effect on the errors in this mission") + "</p>" : "") + '<div class="py-seg">' + (m.final ? '<select class="py-sel py-stsel" data-tsel="' + id + '" aria-label="Station for ' + esc(t.name) + '">' + [1, 2, 3, 4, 5, 6, 7, 8].map((n) => "<option value=\"" + n + '"' + ((where[0] || 3) === n ? " selected" : "") + ">Station " + n + "</option>").join("") + "</select>" : "") + '<button type="button" class="lf-btn pri py-sm" data-act="install" data-id="' + id + '">' + (m.final ? "Install" : "Install at Station " + (primaryStations().length > 1 ? "" : m.st[0])) + "</button>" + (!m.final && primaryStations().length > 1 ? '<select class="py-sel py-stsel" data-tsel="' + id + '">' + primaryStations().map((n) => "<option value=\"" + n + '">Station ' + n + "</option>").join("") + "</select>" : "") + "</div></div>";
    }).join("") + (U.simple && !m.final && (total > ids.length || U.moreTools) && total > 5 ? '<p><button type="button" class="lf-btn" data-act="moretools">' + (trimmed ? "Show " + (total - ids.length) + " more tools" : "Show fewer tools") + "</button></p>" : "");
  }
  function install(id, st) {
    const m = M(), s = S(); if (s.cmp && !m.final) { /* a changed design needs a fresh test */ }
    const t = D.TOOL[id]; if (!t) return;
    if (s.plan.tools.some((q) => q.id === id && q.st === st)) { toast(t.name + " is already installed at Station " + st + "."); return; }
    if (s.plan.tools.length >= 10) { toast("That is enough devices for one line. Remove one first."); return; }
    const q = { id, st, cfg: {} }; s.plan.tools.push(q); U.prog.tested[id] = (U.prog.tested[id] || 0) + 1;
    s.cmp = null; s.chall = null; s.ready = null; s.score = null; save();
    const al = E.applicable(id, st, m, U.diff);
    toast(t.name + " installed at Station " + st + (al.length ? "." : ". It has no effect on any error at this station."));
    if (V) { ensurePlanInView(); V.setPlan(s.plan, U.mode === "split" ? 1 : 0); V.setView("s" + st); }
    if (t.cfg) openCfg(s.plan.tools.length - 1);
    persistDesign(); renderLeft(); renderDash(); if (m.id === "m2" && V) V.hero.show(true, heroKeyed());
  }
  function persistDesign() { U.prog.designs[key()] = S().plan.tools.map((q) => ({ id: q.id, st: q.st, cfg: q.cfg })); save(); }

  /* ----- configuration dialog ----- */
  let cfgIdx = -1, seqTmp = [];
  function openCfg(i) {
    cfgIdx = i; const q = S().plan.tools[i], t = D.TOOL[q.id], C = D.CFG[t.cfg]; const dlg = $("py-cfgd");
    let h = '<div class="py-dlgi"><h2>' + esc(t.name) + ": " + esc(C.title) + "</h2><p>" + esc(C.q) + "</p>";
    if (t.cfg === "sequence") { seqTmp = (q.cfg && q.cfg.order) ? q.cfg.order.slice() : []; const sh = [2, 0, 4, 1, 3]; h += '<div class="py-seqs" id="py-seqs">' + sh.map((k) => '<button type="button" class="lf-btn" data-seq="' + k + '">' + esc(D.FM.seqSkip.steps[k]) + "</button>").join("") + '</div><ol class="py-seqo" id="py-seqo"></ol><p class="py-small">Click a step to add it to the order. A sequence that is wrong blocks good work and lets the real skip through.</p><p><button type="button" class="lf-btn" data-act="seqreset">Start again</button> <button type="button" class="lf-btn pri" data-act="cfgok" id="py-seqok" disabled>Set the sequence</button></p>'; }
    else { h += C.opts.map((o) => '<label class="py-ck py-opt"><input type="radio" name="py-cfg" value="' + o.id + '"' + (q.cfg && q.cfg.opt === o.id ? " checked" : "") + "><span>" + esc(o.t) + "</span></label>").join("") + '<p><button type="button" class="lf-btn pri" data-act="cfgok">Set it</button></p>'; }
    dlg.innerHTML = h + '<p class="py-small" id="py-cfgm"></p><p><button type="button" class="lf-btn" data-close>Close</button></p></div>'; if (t.cfg === "sequence") seqDraw(); dlg.onchange = () => { const m = $("py-cfgm"); if (m) m.textContent = ""; }; dlg.showModal();
  }
  function seqDraw() { const o = $("py-seqo"); o.innerHTML = seqTmp.map((k) => "<li>" + esc(D.FM.seqSkip.steps[k]) + "</li>").join(""); document.querySelectorAll("[data-seq]").forEach((b) => { b.disabled = seqTmp.indexOf(+b.dataset.seq) >= 0; }); $("py-seqok").disabled = seqTmp.length < 5; }
  function cfgOk() {
    const s = S(), q = s.plan.tools[cfgIdx], t = D.TOOL[q.id], C = D.CFG[t.cfg]; let msg;
    if (t.cfg === "sequence") { q.cfg = { order: seqTmp.slice() }; const c = E.seqCorrectness(seqTmp, 5); msg = c === 1 ? "The sequence matches the work. Verification will confirm each step." : "This order is not the work as it must be done (" + Math.round(c * 100) + "% of the steps follow in the right order). The check will block good units and miss skipped steps."; }
    else { const v = document.querySelector("input[name=py-cfg]:checked"); if (!v) { $("py-cfgm").textContent = "Choose one."; return; } q.cfg = { opt: v.value }; const o = C.opts.find((x) => x.id === v.value); msg = o.why; }
    s.cmp = null; s.chall = null; s.ready = null; s.score = null; persistDesign(); $("py-cfgd").close(); toast(msg); renderLeft(); renderDash();
  }
  function shuffled(n, seed) { const a = Array.from({ length: n }, (_, i) => i); for (let i = n - 1; i > 0; i--) { const j = Math.floor(E.hr(seed, i, 9, 9) * (i + 1)); const t = a[i]; a[i] = a[j]; a[j] = t; } return a; }

  /* ----- compare solutions ----- */
  function openCompare(st) {
    const m = M(), s = S(); st = st || primaryStations()[0] || 3;
    const c = SC.compareTools(m, U.diff, st, seedOf()); const bs = c.base;
    let h = '<div class="py-dlgi py-dlgi-w"><div class="py-dh"><h2>Compare solutions at Station ' + st + '</h2><button type="button" class="lf-btn" data-close>Close</button></div><p class="py-small">Each tool tested alone, on the same shift as your baseline: the same ' + bs.gen + " operator mistakes. Detected is not prevented, and the unit still has to be reworked or scrapped.</p>";
    if (m.final) h += '<p><label>Station <select class="py-sel" id="py-cmpst">' + [1, 2, 3, 4, 5, 7].map((n) => '<option value="' + n + '"' + (n === st ? " selected" : "") + ">" + n + " " + D.STATIONS[n - 1].short + "</option>").join("") + "</select></label></p>";
    h += '<div class="py-tw"><table class="py-tab"><thead><tr><th>Tool</th><th>Type</th><th>Cost</th><th>Prevented</th><th>Detected</th><th>Reached customer</th><th>False alarms</th><th>FPY</th><th>Saved per shift</th><th>Cycle s</th><th></th></tr></thead><tbody>';
    c.rows.forEach((r) => { h += "<tr><th>" + esc(r.name) + "</th><td>" + r.cls + "</td><td>" + money(r.cost) + "</td><td>" + r.prev + "</td><td>" + r.det + '</td><td class="' + (r.esc < bs.escaped ? "best" : "") + '">' + r.esc + "</td><td>" + r.fa + "</td><td>" + pct(r.fpy) + '</td><td class="' + (r.saved > 0 ? "best" : "bad") + '">' + money(r.saved) + "</td><td>" + r.cycle.toFixed(1) + '</td><td><button type="button" class="lf-btn py-sm" data-act="install-c" data-id="' + r.id + '" data-st="' + st + '">Install</button></td></tr>'; });
    h += "</tbody></table></div><p class=\"py-small\">Baseline: " + bs.escaped + " defective units reached the customer, cost of poor quality " + money(bs.copq) + ". One shift is one sample: a good result on one shift is not proof.</p></div>";
    const d = $("py-cmpd"); d.innerHTML = h; if (!d.open) d.showModal();
    const sel = $("py-cmpst"); if (sel) sel.addEventListener("change", () => openCompare(+sel.value));
  }

  /* ----- test step ----- */
  const METRIC_ROWS = [
    ["Error occurrence rate", (s) => pct(s.rate.occurrence, 2), "errors that occurred ÷ error opportunities (units × error types)"],
    ["Defective unit rate", (s) => pct(s.rate.defective, 2), "units with at least one error that occurred ÷ units"],
    ["Detection rate", (s) => pct(s.rate.detection, 1), "errors detected ÷ errors that occurred"],
    ["False-positive rate", (s) => pct(s.rate.falsePos, 2), "good units stopped by a false alarm ÷ units with no error"],
    ["False-negative rate", (s) => pct(s.rate.falseNeg, 1), "errors missed ÷ errors that occurred"],
    ["Defect escape rate", (s) => pct(s.rate.escape, 1), "defective units that reached the customer ÷ defective units"],
    ["First-pass yield", (s) => pct(s.rate.fpy, 1), "units good the first time, never held, reworked or scrapped ÷ units started"],
    ["Scrap rate", (s) => pct(s.rate.scrap, 2), "units scrapped ÷ units started"],
    ["Rework rate", (s) => pct(s.rate.rework, 2), "units reworked ÷ units started"],
    ["Cost of poor quality", (s) => money(s.copq), "rework + scrap + customer escapes + false alarm handling + line stops"]
  ];
  STEP.test = function (m, s) {
    let h = '<p class="py-sh">Test the countermeasure</p><p>Run the same shift again with your controls installed. The operators make exactly the same mistakes, so any change is down to your design.</p>';
    h += '<p><button type="button" class="lf-btn pri py-big" data-act="runtest">' + (s.cmp ? "Run the test again" : "Run the test") + "</button></p>";
    if (!s.cmp) return h;
    const c = s.cmp, b = c.base.summary, a = c.after.summary, v = E.verdict(m, U.diff, s.plan, c.after, c);
    h += renderVerdict(v, a, c);
    h += '<div class="py-tw"><table class="py-tab"><thead><tr><th>Measure</th><th>Before</th><th>After</th></tr></thead><tbody>' + METRIC_ROWS.map((r) => '<tr><th title="' + esc(r[2]) + '">' + r[0] + '<small class="py-small">' + esc(r[2]) + "</small></th><td>" + r[1](b) + "</td><td>" + r[1](a) + "</td></tr>").join("") + "</tbody></table></div>";
    const vs = c.vAfter.summary, vb = c.vBase.summary;
    h += '<p class="py-small"><b>Validation shift</b> (a different shift, new random mistakes): ' + vb.escaped + " defective units reached the customer before, " + vs.escaped + " after. First-pass yield " + pct(vb.rate.fpy) + " to " + pct(vs.rate.fpy) + ".</p>";
    h += '<div class="py-chk"><div class="py-chk-h">Challenge test with known bad units</div><p class="py-small">Verify the device the way an engineer would: feed it 40 units that all carry the error.</p>' + (fmsOf().length > 1 ? '<select class="py-sel" aria-label="Error for challenge test" id="py-chfm">' + fmsOf().map((id) => '<option value="' + id + '"' + (U.challFm === id ? " selected" : "") + ">" + esc(D.FM[id].name) + "</option>").join("") + "</select> " : "") + '<button type="button" class="lf-btn" data-act="challenge">Run the challenge test</button>' + (s.chall ? '<p class="py-fb ' + (s.chall.reached === 0 ? "ok" : "bad") + '" role="status">' + chText(s.chall) + "</p>" : "") + "</div>";
    return h;
  };
  function chText(c) { return (c.fm ? D.FM[c.fm].name + ": " : "") + c.n + " known bad units: " + c.blocked + " blocked before the error happened, " + (c.caught) + " detected afterwards, " + c.missed + " missed, " + c.leaked + " flagged but not contained. " + c.reached + " reached the customer."; }
  function renderVerdict(v, a, c) {
    const li = (ok, t) => '<li class="' + (ok ? "py-ok" : "py-bad") + '">' + (ok ? "Pass. " : "Fail. ") + esc(t) + "</li>";
    return '<div class="py-chk"><div class="py-chk-h">Acceptance checks</div><ul>' + li(a.escaped <= E.allow(v.target, a.units), "In this shift, " + a.escaped + " of " + a.units + " units (" + pct(a.rate.escapePerUnit, 2) + ") reached the customer. Limit " + pct(v.target, 2) + ", plus normal shift-to-shift variation: up to " + E.allow(v.target, a.units) + " units.") + (c ? li(c.vAfter.summary.escaped <= E.allow(v.target * 1.5, c.vAfter.summary.units), "In the validation shift (new random mistakes), " + c.vAfter.summary.escaped + " of " + c.vAfter.summary.units + " units (" + pct(c.vAfter.summary.rate.escapePerUnit, 2) + ") reached the customer. The limit is 1.5 times " + pct(v.target, 2) + ", plus the same variation: up to " + E.allow(v.target * 1.5, c.vAfter.summary.units) + " units.") : "") + li(v.checks.safe, v.violations.length ? v.violations[0].msg : "Safety-critical and quality-critical requirements are met.") + li(v.checks.budget, "Spent " + money(a.invest) + " of " + money(v.budget) + ".") + li(v.checks.capacity, "Shift needs " + Math.round(a.timeMin) + " min of " + v.avail + " min available (cycle " + a.cycleS.toFixed(1) + " s, " + Math.round(a.dt) + " min of stops).") + "</ul></div>";
  }
  STEP.improve = function (m, s) {
    let h = '<p class="py-sh">Improve the design</p>';
    if (!s.cmp) return h + '<p>Run the test first.</p><button type="button" class="lf-btn" data-act="gotodesign">Back to Design</button>';
    const a = s.cmp.after.summary, rows = fmsOf().map((id) => ({ id, p: a.perFm[id] })).sort((x, y) => y.p.cost - x.p.cost);
    h += "<p>This is where the line stands. The bars show what each error type still costs after your controls. The cheapest next improvement is usually at the top.</p>";
    const mx = rows[0].p.cost || 1; h += '<div class="py-par">' + rows.map((r) => '<div class="py-par-r"><span class="py-par-n">' + esc(D.FM[r.id].name) + '</span><i style="width:' + Math.round(r.p.cost / mx * 100) + '%"></i><b>' + money(r.p.cost) + "</b></div>").join("") + "</div>";
    h += "<ul class=\"py-list\">" + rows.slice(0, 3).filter((r) => r.p.missed || r.p.esc).map((r) => "<li><b>" + esc(D.FM[r.id].name) + ":</b> " + r.p.gen + " mistakes, " + r.p.prev + " prevented, " + r.p.det + " detected, " + r.p.missed + " missed.</li>").join("") + "</ul>";
    const v = E.verdict(m, U.diff, s.plan, s.cmp.after, s.cmp); if (!v.ok) h += '<p class="py-fb bad">The line does not yet meet every check. Go back to Design and change it, then test again.</p>'; else h += '<p class="py-fb ok">Every check passes. You can still improve it, or move on and review.</p>';
    h += '<p><button type="button" class="lf-btn" data-act="gotodesign">Back to Design</button></p>';
    return h;
  };
  STEP.review = function (m, s) {
    let h = '<p class="py-sh">Review and score</p>';
    if (!s.cmp) return h + "<p>Run the test in step " + (stepsOf(m).indexOf("test") + 1) + " first.</p>";
    const v = E.verdict(m, U.diff, s.plan, s.cmp.after, s.cmp);
    if (!s.score) {
      h += "<p><b>Decision.</b> Based on the results, is this solution ready to release to production?</p>";
      h += '<fieldset class="py-ctl"><label class="py-ck py-opt"><input type="radio" name="py-rel" data-rel="yes"' + (s.ready && s.ready.release ? " checked" : "") + '><span>Release it. The checks pass.</span></label><label class="py-ck py-opt"><input type="radio" name="py-rel" data-rel="no"' + (s.ready && s.ready.release === false ? " checked" : "") + '><span>Not yet. It needs more work.</span></label></fieldset>';
      if (s.ready && s.ready.release === false) h += '<label class="py-cl">The main reason <select class="py-sel" id="py-why"><option value="">Choose</option><option value="safe"' + (s.ready.why === "safe" ? " selected" : "") + '>A safety or quality-critical requirement is not met</option><option value="target"' + (s.ready.why === "target" ? " selected" : "") + '>Defects still reach the customer</option><option value="budget"' + (s.ready.why === "budget" ? " selected" : "") + '>It costs more than the budget</option><option value="capacity"' + (s.ready.why === "capacity" ? " selected" : "") + '>It does not fit in the shift</option></select></label>';
      h += '<p><button type="button" class="lf-btn pri" data-act="score"' + (s.ready && (s.ready.release || s.ready.why) ? "" : " disabled") + ">Show my score</button></p>";
      return h;
    }
    const sc = s.score; h += '<div class="py-score"><div class="py-big-n ' + (sc.pass ? "ok" : "bad") + '">' + sc.total + "<small> / 100</small></div><div><b>" + (sc.unacceptable ? "Not acceptable: a safety-critical requirement is not met." : sc.pass ? "Passed. The pass mark is 80 and every check holds." : "Not passed yet. " + (v.ok ? "Score is under 80." : "A check fails.")) + "</b></div></div>";
    h += '<div class="py-cats">' + [["Error identification", sc.ident, 20], ["Root cause understanding", sc.cause, 20], ["Countermeasure design", sc.design.total, 25], ["Verification effectiveness", sc.verif, 20], ["Operational tradeoffs", sc.trade, 15]].map((r) => '<div class="py-cat"><span>' + r[0] + '</span><i><u style="width:' + Math.round(r[1] / r[2] * 100) + '%"></u></i><b>' + r[1] + "/" + r[2] + "</b></div>").join("") + "</div>";
    if (sc.design.waste.length) h += '<p class="py-small">Not worth its cost here: ' + sc.design.waste.map((id) => esc(D.TOOL[id].name)).join(", ") + ". More controls do not earn more points. Proportionate, evidence-based ones do.</p>";
    h += '<div class="py-rv">' + SC.feedback({ m, diff: U.diff, plan: s.plan, base: s.cmp.base, after: s.cmp.after, alternatives: SC.compareTools(m, U.diff, primaryStations()[0] || 3, seedOf()).rows.sort((a, b) => b.saved - a.saved) }).map((f) => "<h4>" + f.h + "</h4><p>" + esc(f.t) + "</p>").join("") + "</div>";
    h += '<h4 class="py-cl">Concepts in this mission</h4><ul class="py-list">' + m.concepts.map((id) => { const c = D.CONCEPTS.find((x) => x.id === id); return "<li><b>" + esc(c.t) + ":</b> " + esc(c.x) + "</li>"; }).join("") + "</ul>";
    h += '<p class="py-seg"><button type="button" class="lf-btn" data-act="replay">Replay this mission</button>' + (U.mi < 7 ? '<button type="button" class="lf-btn pri" data-act="nextmission">Next mission</button>' : "") + '<button type="button" class="lf-btn" data-act="progress">My progress</button><button type="button" class="lf-btn" data-act="savescen">Save this design</button></p>';
    return h;
  };
  function finishScore() {
    const m = M(), s = S(); const v = E.verdict(m, U.diff, s.plan, s.cmp.after, s.cmp);
    const ctx = { m, diff: U.diff, plan: s.plan, picks: s.picks, cause: causeVals(s, m), cmp: s.cmp, chall: !!s.chall, ready: s.ready, verdict: v, base: s.cmp.base, after: s.cmp.after, stationPicks: s.stPicks, prio: s.prio, topTruth: m8ctx().topTruth };
    const sc = SC.total(ctx); s.score = sc;
    const k = key(), old = U.prog.best[k]; if (!old || (sc.pass && !old.pass) || (sc.pass === old.pass && sc.total > old.total)) U.prog.best[k] = { total: sc.total, pass: sc.pass, when: Date.now() };
    U.prog.ident = (U.prog.ident || 0) + (m.final ? m.st.filter((x) => s.stPicks.indexOf(x) >= 0).length : (s.picks.filter((i) => primary().candidates[i].yes).length));
    m.concepts.forEach((id) => { const cur = U.prog.concepts[id]; U.prog.concepts[id] = sc.pass ? "mastered" : (cur === "mastered" ? "mastered" : "improve"); });
    if (sc.cause < 10) U.prog.concepts["error-defect"] = U.prog.concepts["error-defect"] === "mastered" ? "mastered" : "improve";
    if (sc.design.hier < 4) U.prog.concepts["prevention"] = U.prog.concepts["prevention"] === "mastered" ? "mastered" : "improve";
    if (m.final && (sc.pass || U.prog.final !== "passed")) U.prog.final = sc.pass ? "passed" : "attempted, not passed"; save(); renderHead(); renderChips();
  }

  /* ---------- run helpers ---------- */
  function runBase() {
    const m = M(), s = S(); s.base = E.run({ mission: m, diff: U.diff, seed: seedOf(), plan: { tools: [] } }); s.observed = true; showReplay("before"); playFresh(U.speedPref || 3); renderLeft(); V && V.setView(m.final ? "all" : "s" + m.st[0]); announce("Baseline shift started."); if (m.final === undefined) { }
  }
  function runTest() {
    const m = M(), s = S(); s.cmp = E.compare({ mission: m, diff: U.diff, seed: seedOf(), plan: s.plan }); s.runs++; s.score = null; s.ready = null;
    showReplay("split"); playFresh(U.speedPref || 3); V && V.setView("all"); renderLeft(); announce("Test shift started, before and after side by side.");
  }

  /* ---------- right panel: live numbers ---------- */
  function tile(l, a, b, cls) { return '<div class="lf-tile"><span class="lf-tl">' + l + '</span><b class="lf-tv ' + (cls || "") + '">' + a + "</b>" + (b != null ? '<span class="lf-ts">After: <b>' + b + "</b></span>" : "") + "</div>"; }
  const CORE = ["Good units", "Defective units", "Errors generated", "Errors prevented", "Errors detected", "Defects escaping downstream", "Cost of poor quality"];
  function renderDash() {
    if (!$("py-tiles")) return; const m = M(), s = S(); U.lastDash = performance.now();
    let sa = null, sb = null, split = U.mode === "split", t = V ? V.time() : 0;
    const dur = V ? V.duration() : 0;
    const sum = (which, res) => { if (!res || !V) return null; const done = t >= dur && dur > 0; const recs = done ? res.recs : V.exitedBy(which, t); const x = E.summarize(recs, res.plan, m, U.diff, null); if (done) return x; const c = V.evCounts(which, t); return Object.assign({}, x, { gen: c.gen, prev: c.prev, det: c.det }); };
    const resA = V ? V.inst[0].res : (U.mode === "after" && s.cmp ? s.cmp.after : s.base), resB = V ? V.inst[1].res : (s.cmp && s.cmp.after);
    if (resA) sa = V ? sum(0, resA) : resA.summary; if (split && resB) sb = V ? sum(1, resB) : resB.summary;
    const rows = [["Units produced", (x) => x.units], ["Good units", (x) => x.good], ["Defective units", (x) => x.defective], ["Errors generated", (x) => x.gen], ["Errors prevented", (x) => x.prev], ["Errors detected", (x) => x.det], ["Defects escaping downstream", (x) => x.passedSource], ["Rework (units)", (x) => x.reworked], ["Scrap (units)", (x) => x.scrapped], ["Production downtime", (x) => r1(x.dt) + " min"], ["Cost of poor quality", (x) => money(x.copq)]];
    let h = ""; if (!sa) h = '<p class="py-small">Run a shift to see the numbers. They count only what has happened in the replay so far.</p>';
    else rows.forEach((r) => { if (U.simple && CORE.indexOf(r[0]) < 0) return; h += tile(r[0], r[1](sa), sb ? r[1](sb) : null, ""); });
    if (sa && !V) h = '<p class="py-small">Completed shift totals (3D replay unavailable).</p>' + h;
    if (sa && split) h = '<p class="py-small">Left value: before. Second line: after.</p>' + h;
    $("py-tiles").innerHTML = h;
    $("py-prog").textContent = resA ? "Units handled " + (sa ? sa.units : 0) + " of " + resA.units : "";
    renderCharts(); renderClock();
  }
  function bar(label, a, b, max, fmt) { const w = (x) => Math.round(x / (max || 1) * 100); return '<div class="py-bc"><span>' + label + '</span><div><i class="b" style="width:' + w(a) + '%"></i><em>' + fmt(a) + "</em></div>" + (b != null ? '<div><i class="a" style="width:' + w(b) + '%"></i><em>' + fmt(b) + "</em></div>" : "") + "</div>"; }
  function renderCharts() {
    const el = $("py-chartbox"); const s = S(); if (!s.cmp) { el.innerHTML = '<p class="py-small">Charts appear after your test: before and after on identical conditions, and where each error went.</p>'; return; }
    const b = s.cmp.base.summary, a = s.cmp.after.summary, f = (x) => Math.round(x);
    const mx = (k) => Math.max(b[k], a[k], 1);
    let h = '<div class="py-legend"><i class="b"></i>Before <i class="a"></i>After</div>';
    [["Defective units", "defective"], ["Reached the customer", "escaped"], ["Reworked", "reworked"], ["Scrapped", "scrapped"], ["False alarms", "faUnits"]].forEach((r) => { h += bar(r[0], b[r[1]], a[r[1]], mx(r[1]), f); });
    h += bar("Cost of poor quality", b.copq, a.copq, Math.max(b.copq, a.copq, 1), money); h += bar("Downtime (min)", b.dt, a.dt, Math.max(b.dt, a.dt, 1), (x) => r1(x));
    h += '<h3 class="lf-ph">Where the errors went (after)</h3><div class="py-stk">' + fmsOf().map((id) => { const p = a.perFm[id], tot = Math.max(1, p.gen); return '<div class="py-sk"><span>' + esc(D.FM[id].name) + '</span><div><i class="p" style="width:' + p.prev / tot * 100 + '%" title="prevented"></i><i class="d" style="width:' + p.det / tot * 100 + '%" title="detected"></i><i class="m" style="width:' + p.missed / tot * 100 + '%" title="missed"></i></div><em>' + p.prev + " / " + p.det + " / " + p.missed + "</em></div>"; }).join("") + '</div><p class="py-small"><i class="py-sw p"></i>prevented <i class="py-sw d"></i>detected <i class="py-sw m"></i>missed. A detected error is not a prevented one.</p>';
    el.innerHTML = h;
  }
  function showUnit(u, which) {
    const I = V.inst[which]; if (!I || !I.res) return; const r = I.res.recs[u]; if (!r) return;
    const parts = r.ev.filter((e) => e.fm).map((e) => { const f = D.FM[e.fm]; const where = "Station " + (e.o || f.st); return esc(f.name) + " (" + where + "): " + (e.c === "prev" ? "prevented" + (e.by ? " by " + esc(D.TOOL[e.by].name) : "") : e.c === "det" ? "detected at " + (e.w === "final" ? "final inspection" : "Station " + e.st) + (e.by && e.by !== "final" ? " by " + esc(D.TOOL[e.by].name) : "") + (e.sc ? ", scrapped" : ", reworked") : e.c === "leak" ? "flagged but not contained, shipped" : "not caught, passed on"); });
    const disp = { good: "Good first time", held: "Held by a false alarm, then released", rework: "Reworked and shipped", scrap: "Scrapped", escaped: "Defective unit shipped to the customer" }[r.disp];
    $("py-sel").innerHTML = '<h3 class="lf-ph">Unit ' + (u + 1) + (split3() ? (which ? " (after)" : " (before)") : "") + '</h3><p class="py-small">' + (parts.length ? parts.join("<br>") : "No error on this unit.") + "</p><p><b>" + disp + "</b></p>";
  }
  const split3 = () => U.mode === "split";
  function showStation(n) {
    if (V) V.setSelected(n);
    const m = M(), s = S(); const st = D.STATIONS[n - 1]; const f = fmsOf().filter((id) => D.FM[id].st === n); const tools = s.plan.tools.filter((q) => q.st === n);
    let h = '<h3 class="lf-ph">Station ' + n + ": " + esc(st.name) + "</h3>";
    h += f.length ? "<p class=\"py-small\">Error opportunities: " + f.map((id) => esc(D.FM[id].name)).join("; ") + ".</p>" : "<p class=\"py-small\">No error type is modelled here. " + (n === 6 ? D.INSPECT_NOTE : "") + "</p>";
    h += "<p class=\"py-small\">Installed: " + (tools.length ? tools.map((q) => esc(D.TOOL[q.id].name)).join(", ") : "nothing") + ".</p>";
    const run = s.cmp ? s.cmp.after.summary : s.base ? s.base.summary : null; if (run) f.forEach((id) => { const p = run.perFm[id]; h += '<p class="py-small">' + esc(D.FM[id].name) + ": " + p.gen + " mistakes, " + p.prev + " prevented, " + p.det + " detected, " + p.missed + " missed.</p>"; });
    $("py-sel").innerHTML = h;
  }

  /* ---------- progress dialog ---------- */
  function openProgress() {
    const p = U.prog; const done = D.MISSIONS.filter((m) => ["b", "i", "a"].some((d) => p.best[m.id + "_" + d] && p.best[m.id + "_" + d].pass)).length;
    let h = '<div class="py-dlgi py-dlgi-w"><div class="py-dh"><h2>My progress</h2><button type="button" class="lf-btn" data-close>Close</button></div><p>Missions passed (any difficulty): <b>' + done + " of 8</b>. Current difficulty: <b>" + DIFFN[U.diff] + "</b>. Final challenge: <b>" + esc(p.final) + "</b>. Error opportunities identified: <b>" + (p.ident || 0) + "</b>. Countermeasures tested: <b>" + Object.values(p.tested).reduce((a, b) => a + b, 0) + "</b>.</p>";
    h += '<div class="py-tw"><table class="py-tab"><thead><tr><th>Mission</th><th>Beginner</th><th>Intermediate</th><th>Advanced</th></tr></thead><tbody>' + D.MISSIONS.map((m) => "<tr><th>" + m.n + " " + esc(m.title) + "</th>" + ["b", "i", "a"].map((d) => { const b = p.best[m.id + "_" + d]; return "<td class=\"" + (b && b.pass ? "best" : "") + "\">" + (b ? b.total + (b.pass ? " passed" : "") : "-") + "</td>"; }).join("") + "</tr>").join("") + "</tbody></table></div>";
    const mast = D.CONCEPTS.filter((c) => p.concepts[c.id] === "mastered"), imp = D.CONCEPTS.filter((c) => p.concepts[c.id] === "improve");
    h += "<h3 class=\"py-cl\">Concepts mastered</h3><p class=\"py-small\">" + (mast.length ? mast.map((c) => esc(c.t)).join(", ") : "None yet.") + "</p><h3 class=\"py-cl\">Concepts to revisit</h3><p class=\"py-small\">" + (imp.length ? imp.map((c) => esc(c.t)).join(", ") : "None flagged.") + "</p>";
    h += '<h3 class="py-cl">Saved designs</h3>' + (p.scen.length ? "<ul class=\"py-list\">" + p.scen.map((x, i) => "<li><b>" + esc(x.name) + "</b> · mission " + x.mission + ", " + DIFFN[x.diff] + ", " + x.tools.length + " tools <button type=\"button\" class=\"lf-btn py-sm\" data-act=\"loadscen\" data-i=\"" + i + "\">Load</button> <button type=\"button\" class=\"lf-btn py-sm\" data-act=\"delscen\" data-i=\"" + i + "\">Delete</button></li>").join("") + "</ul>" : '<p class="py-small">None yet. Use Save this design on the review step.</p>');
    h += '<p><button type="button" class="lf-btn" data-act="resetprog">Reset all progress</button></p><p class="py-small">Progress and saved designs stay in this browser only.</p></div>';
    const d = $("py-progd"); d.innerHTML = h; if (!d.open) d.showModal();
  }

  /* ---------- events ---------- */
  function resetMission() { delete U.sess[key()]; delete U.prog.designs[key()]; save(); go(U.mi); toast("Mission reset. Your best score is kept."); }
  function go(i) { U.mi = i; U.tab = "mission"; { const fs = $("py-focus"), ps = $("py-sel"); if (fs) fs.value = ""; if (ps) ps.innerHTML = ""; } const m = M(), s = S(); U.mode = "before"; $("py-main").classList.remove("py-split"); V && V.play(false); V && V.setReplay(s.base || null, null); V && V.setSplit(false); ensurePlanInView(); renderLeft(); renderDash(); syncModeBtns(); V && V.setView(m.final ? "all" : "s" + m.st[0]); }
  document.addEventListener("click", (e) => {
    const c = e.target.closest("[data-close]"); if (c) { const d = c.closest("dialog"); if (d) d.close(); return; }
    const vm = e.target.closest("[data-vm]"); if (vm && !vm.disabled) { showReplay(vm.dataset.vm); if (vm.dataset.vm !== "before") playFresh(U.speedPref || 3); return; }
    const tb = e.target.closest("[data-tab]"); if (tb) { U.tab = tb.dataset.tab; renderLeft(); return; }
    const b = e.target.closest("[data-act]"); if (!b) return; const a = b.dataset.act, s = S(), m = M();
    if (a === "mission") { go(+b.dataset.i); }
    else if (a === "next") { s.step = Math.min(stepsOf(m).length - 1, s.step + 1); if (stepsOf(m)[s.step] === "improve") renderLeft(); renderLeft(); }
    else if (a === "back") { s.step = Math.max(0, s.step - 1); renderLeft(); }
    else if (a === "hidepanel") { if (matchMedia("(max-width:900px)").matches) { document.querySelectorAll(".lf-panel").forEach((x) => x.classList.remove("open")); document.querySelectorAll(".lf-mbtn").forEach((x) => x.setAttribute("aria-expanded", "false")); } else { const hb = [...document.querySelectorAll(".lf-topbar button")].find((x) => /Hide panels/.test(x.textContent)); hb && hb.click(); } }
    else if (a === "runbase") { runBase(); peekSheet(); }
    else if (a === "runtest") { runTest(); peekSheet(); }
    else if (a === "look") V && V.setView("s" + b.dataset.st);
    else if (a === "submit-ident") { s.identDone = true; save(); renderLeft(); }
    else if (a === "submit-cause") { s.causeDone = true; renderLeft(); }
    else if (a === "hturn") { if (V) { const d = +b.dataset.d; V.hero.setRot(V.hero.rot + d); } }
    else if (a === "hinsert") heroAttempt();
    else if (a === "install") { const sel = document.querySelector('[data-tsel="' + b.dataset.id + '"]'); const st = sel ? +sel.value : m.st[0]; install(b.dataset.id, st); }
    else if (a === "install-c") { $("py-cmpd").close(); install(b.dataset.id, +b.dataset.st); }
    else if (a === "remove") { const q = s.plan.tools.splice(+b.dataset.i, 1)[0]; s.cmp = null; s.chall = null; s.score = null; s.ready = null; persistDesign(); ensurePlanInView(); if (V) V.setPlan(s.plan, U.mode === "split" ? 1 : 0); renderLeft(); renderDash(); toast(D.TOOL[q.id].name + " removed."); if (m.id === "m2" && V) V.hero.show(true, heroKeyed()); }
    else if (a === "cfg") openCfg(+b.dataset.i);
    else if (a === "cfgok") cfgOk();
    else if (a === "seqreset") { seqTmp = []; seqDraw(); }
    else if (a === "moretools") { U.moreTools = !U.moreTools; renderLeft(); }
    else if (a === "tab") { U.tab = b.dataset.t; renderLeft(); }
    else if (a === "compare") openCompare();
    else if (a === "challenge") { const id = $("py-chfm") ? $("py-chfm").value : m.fm[0]; U.challFm = id; const st = D.FM[id].st; s.chall = E.challenge(m, U.diff, s.plan, id, 40); renderLeft(); announce(chText(s.chall)); }
    else if (a === "gotodesign") { s.step = stepsOf(m).indexOf("design"); renderLeft(); }
    else if (a === "score") { finishScore(); renderLeft(); }
    else if (a === "replay") { delete U.sess[key()]; U.prog.designs[key()] = []; save(); go(U.mi); toast("Mission reset. Your best score is kept."); }
    else if (a === "nextmission") { go(Math.min(7, U.mi + 1)); }
    else if (a === "progress") openProgress();
    else if (a === "savescen") { const name = prompt0("Name this design", "Design " + (U.prog.scen.length + 1)); if (name) { U.prog.scen.push({ name, mission: m.n, diff: U.diff, tools: s.plan.tools.map((q) => ({ id: q.id, st: q.st, cfg: q.cfg })) }); if (U.prog.scen.length > 8) U.prog.scen.shift(); save(); toast("Saved: " + name); } }
    else if (a === "loadscen") { const x = U.prog.scen[+b.dataset.i]; if (x) { $("py-progd").close(); U.diff = x.diff; U.mi = x.mission - 1; const k = key(); delete U.sess[k]; U.prog.designs[k] = x.tools; save(); go(U.mi); const ss = S(); ss.step = stepsOf(M()).indexOf("design"); renderLeft(); toast("Loaded " + x.name + ". Run the baseline and the test again to check it."); } }
    else if (a === "delscen") { U.prog.scen.splice(+b.dataset.i, 1); save(); openProgress(); }
    else if (a === "resetprog") { U.prog = { v: 1, diff: U.diff, best: {}, ident: 0, tested: {}, concepts: {}, designs: {}, scen: [], final: "not started" }; U.sess = {}; save(); $("py-progd").close(); go(0); toast("Progress cleared."); }
    else if (a === "help") $("py-helpd").showModal();
    else if (a === "concepts") openConcepts();
    else if (a === "reset") { resetMission(); }
    else if (a === "cam") { V && V.setView(b.dataset.cam); }
    else if (a === "layout") { const on = b.getAttribute("aria-pressed") !== "true"; b.setAttribute("aria-pressed", String(on)); V && V.setLayout(!on); }
    else if (a === "hidden") { const on = b.getAttribute("aria-pressed") !== "true"; b.setAttribute("aria-pressed", String(on)); V && V.setHidden(on); V && V.seek(V.time()); }
  });
  function prompt0(msg, def) { try { return window.prompt(msg, def); } catch (e) { return def; } }
  function openConcepts() {
    const d = $("py-conc"), G = [
      ["Part 1. What poka-yoke is", "The idea, where it came from, and the difference between an error and a defect.", ["definition", "origin", "error-defect"]],
      ["Part 2. Prevent, detect, contain", "Prevention comes first. Detection is the fallback. Containment limits the damage when both fail.", ["prevention", "source", "self", "successive", "containment", "layered"]],
      ["Part 3. Methods", "How a device recognises that something is wrong.", ["contact", "fixed", "motion", "sequence"]],
      ["Part 4. Devices", "What you can install, from strongest to weakest.", ["physical", "sensor", "interlock", "control", "warning", "visual"]],
      ["Part 5. Measuring and testing", "How to tell whether a countermeasure works.", ["effectiveness", "false", "verification", "fma", "prioritize"]],
      ["Part 6. Limits and judgment", "Where poka-yoke stops, and what else has to hold.", ["limits", "tradeoff", "safety", "traceability", "jidoka"]]
    ], by = {}; D.CONCEPTS.forEach((c) => { by[c.id] = c; });
    const used = {}; let h = '<div class="py-dlgi py-dlgi-w py-conc"><div class="py-dh"><h2 class="py-h1">The principles behind the game</h2><button type="button" class="lf-btn" data-close>Close</button></div><p class="py-lead">Each idea below comes up in at least one mission.</p>';
    G.forEach((g) => { h += '<section class="py-sec"><h3 class="py-h2">' + esc(g[0]) + '</h3><p class="py-sub">' + esc(g[1]) + "</p>"; g[2].forEach((id) => { const c = by[id]; if (!c) return; used[id] = 1; h += '<h4 class="py-h3">' + esc(c.t) + '</h4><p class="py-small2">' + esc(c.x) + "</p>"; }); h += "</section>"; });
    const rest = D.CONCEPTS.filter((c) => !used[c.id]); if (rest.length) { h += '<section class="py-sec"><h3 class="py-h2">More</h3>'; rest.forEach((c) => { h += '<h4 class="py-h3">' + esc(c.t) + '</h4><p class="py-small2">' + esc(c.x) + "</p>"; }); h += "</section>"; }
    h += '<p class="py-small">Source for the history: Shigeo Shingo, Zero Quality Control: Source Inspection and the Poka-Yoke System, Productivity Press, 1986.</p></div>'; d.innerHTML = h; d.showModal();
  }
  document.addEventListener("change", (e) => {
    const t = e.target, s = S(), m = M();
    if (t.dataset.pick != null) { const i = +t.dataset.pick; const k = s.picks.indexOf(i); if (t.checked && k < 0) s.picks.push(i); else if (!t.checked && k >= 0) s.picks.splice(k, 1); }
    else if (t.dataset.stp != null) { const n = +t.dataset.stp, k = s.stPicks.indexOf(n); if (t.checked && k < 0) s.stPicks.push(n); else if (!t.checked && k >= 0) s.stPicks.splice(k, 1); }
    else if (t.dataset.prio != null) { const id = t.dataset.prio, k = s.prio.indexOf(id); if (t.checked) { if (s.prio.length >= 3) { t.checked = false; toast("Pick three. Untick one first."); return; } s.prio.push(id); } else if (k >= 0) s.prio.splice(k, 1); }
    else if (t.dataset.cause != null) { s.cause = [+t.dataset.cause]; renderLeft(); }
    else if (t.dataset.c8) { s.causeM8[t.dataset.c8] = t.value === "" ? null : +t.value; renderLeft(); }
    else if (t.dataset.rel) { s.ready = { release: t.dataset.rel === "yes", why: null }; renderLeft(); }
    else if (t.id === "py-why") { s.ready.why = t.value; const b = document.querySelector('[data-act="score"]'); if (b) b.disabled = !t.value; }
    else if (t.id === "py-diff") { U.diff = t.value; save(); go(U.mi); }
    else if (t.id === "py-spd") { U.speedPref = +t.value; V && V.setSpeed(+t.value); }
    else if (t.dataset.seq != null) { }
    if (t.dataset.pick != null || t.dataset.stp != null || t.dataset.prio != null) renderNavOnly();
  });
  function renderNavOnly() { /* nothing to redraw: submit buttons stay enabled */ }
  document.addEventListener("click", (e) => { const q = e.target.closest("[data-seq]"); if (q && !q.disabled) { seqTmp.push(+q.dataset.seq); seqDraw(); } });

  /* ---------- replay controls ---------- */
  function wireReplay() {
    $("py-play").addEventListener("click", () => { if (!V) return; const d = V.duration(); if (!d) { toast("Run a shift first."); return; } if (V.time() >= d) V.seek(0); const on = V.play(); $("py-play").textContent = on ? "Pause" : "Play"; $("py-play").setAttribute("aria-pressed", String(on)); });
    $("py-rst").addEventListener("click", () => { V && V.seek(0); renderDash(); });
    $("py-end").addEventListener("click", () => { if (!V) return; V.play(false); V.seek(V.duration()); $("py-play").textContent = "Play"; $("py-play").setAttribute("aria-pressed", "false"); renderDash(); });
    $("py-stepb").addEventListener("click", () => { V && V.step(-4); renderDash(); }); $("py-step").addEventListener("click", () => { V && V.step(4); renderDash(); });
    $("py-scrub").addEventListener("input", (e) => { if (!V) return; V.play(false); $("py-play").textContent = "Play"; V.seek(+e.target.value / 1000 * V.duration()); renderDash(); });
    document.querySelectorAll("[data-cam]").forEach((b) => b.addEventListener("click", () => V && V.setView(b.dataset.cam)));
    $("py-reset-view").onclick = () => V && V.resetView();
    $("py-jump-mission").onclick = () => { U.tab = "mission"; renderLeft(); if ($("py-main").classList.contains("nopanels")) $("py-main").querySelector(".lg-showpanels")?.click(); if (matchMedia("(max-width:900px)").matches && !$("py-left").classList.contains("open")) $("py-open-left").click(); $("py-main").scrollIntoView({block:"start"}); const h=$("py-body"); h.setAttribute("tabindex","-1"); h.focus({preventScroll:true}); };
    $("py-focus").addEventListener("change", (e) => { if (e.target.value && V) { V.setView(e.target.value); const n = +e.target.value.slice(1); if (n) showStation(n); } });
    const setSimple = () => { document.body.classList.toggle("py-simple", U.simple); const b = $("py-simple"); b.setAttribute("aria-pressed", String(U.simple)); b.textContent = "Simple view: " + (U.simple ? "on" : "off"); try { localStorage.setItem("py-simple", U.simple ? "on" : "off"); } catch (e) { } };
    $("py-simple").addEventListener("click", () => { U.simple = !U.simple; setSimple(); renderDash(); }); setSimple();
    $("py-help").addEventListener("click", () => $("py-helpd").showModal()); $("py-reset").addEventListener("click", resetMission);
    $("py-conc-b").addEventListener("click", openConcepts); $("py-prog-b").addEventListener("click", openProgress);
    document.querySelectorAll(".lf-mbtn").forEach((b) => b.addEventListener("click", () => { const p = $(b.id.indexOf("left") > 0 ? "py-left" : "py-right"); const on = !p.classList.contains("open"); document.querySelectorAll(".lf-panel").forEach((x) => x.classList.remove("open")); document.querySelectorAll(".lf-mbtn").forEach((x) => x.setAttribute("aria-expanded", "false")); if (on) p.classList.add("open"); b.setAttribute("aria-expanded", String(on)); }));
    $("py-stage").addEventListener("keydown", (e) => { if (["INPUT", "SELECT", "TEXTAREA", "BUTTON", "A"].includes(e.target.tagName) || e.ctrlKey || e.metaKey || e.altKey) return; if (e.key === " ") { e.preventDefault(); $("py-play").click(); } else if (e.key === ",") { $("py-stepb").click(); } else if (e.key === ".") { $("py-step").click(); } else if (/^[1-8]$/.test(e.key)) { V && V.setView("s" + e.key); showStation(+e.key); } else if (e.key === "0") V && V.resetView(); });
  }
  let lastT = -1, onScreen = true, lastDraw = 0;
  const touchBudget = matchMedia("(pointer:coarse)").matches;
  function tick() {
    requestAnimationFrame(tick); if (!V || document.hidden || !onScreen) return;
    const now = performance.now(); if (touchBudget && now - lastDraw < 30) return; lastDraw = now;
    try { V.frame(); } catch (e) { console.error(e); }
    const d = V.duration(), t = V.time(); if (d) $("py-scrub").value = Math.round(t / d * 1000);
    if (V.isPlaying() || t !== lastT) { if (performance.now() - U.lastDash > 220) renderDash(); lastT = t; }
    if (!V.isPlaying() && $("py-play").textContent === "Pause") { $("py-play").textContent = "Play"; $("py-play").setAttribute("aria-pressed", "false"); renderDash(); }
  }

  /* ---------- start ---------- */
  function start() {
    renderLeft(); renderDash(); wireReplay(); syncModeBtns();
    const canvas = $("py-canvas"), stage = $("py-stage");
    const boot = () => {
      const lite = /[?&]lite=1/.test(location.search); const v = window.PYV && PYV.create(canvas, stage, $("py-lbls"), { lite });
      if (!v) { $("py-nogl").hidden = false; return; } V = v;
      if (window.IntersectionObserver) { const io = new IntersectionObserver(([e]) => { onScreen = e.isIntersecting; }); io.observe(stage); }
      V.onView = (name) => { const n = /^s[1-8]$/.test(name) ? +name.slice(1) : 0; const label = n ? "Station " + n + " · " + D.STATIONS[n-1].short : ({all:"Factory",line:"Overhead",dock:"Shipping dock",hero:"Orientation fixture"}[name] || "Factory"); $("py-active-camera").textContent = "Camera: " + label; $("py-focus").value = n ? name : ""; document.querySelectorAll("[data-cam]").forEach(b => b.setAttribute("aria-pressed",String(b.dataset.cam === name))); V.setSelected(n || null); };
      const names = {}; D.TOOLS.forEach((t) => { names[t.id] = t.name; }); V.setToolNames(names);
      V.onStation = (n) => { if (U.padsMode) { } V.setView("s" + n); showStation(n); const s = S(), m = M(), steps = stepsOf(m); if (steps[s.step] === "identify" && m.final && !s.identDone) { const k = s.stPicks.indexOf(n); if (k >= 0) s.stPicks.splice(k, 1); else s.stPicks.push(n); renderLeft(); } };
      V.onSlot = (n) => { if (!U.sel) { toast("Pick a tool in the Toolbox tab first, then click the pad."); U.tab = "tools"; renderLeft(); return; } install(U.sel, n); };
      V.onUnit = (u, w) => showUnit(u, w);
      V.onEnd = () => { renderDash(); $("py-play").textContent = "Play"; $("py-play").setAttribute("aria-pressed", "false"); announce("Replay finished."); };
      V.hero.done = null; go(U.mi); requestAnimationFrame(tick); window.PYAPP = { U, V, S, M, E, D, SC };
      document.documentElement.setAttribute("data-py", "ready");
    };
    if (window.PYV) boot(); else document.addEventListener("pyv-ready", boot, { once: true });
  }
  // select a tool with a click on its card heading
  document.addEventListener("click", (e) => { const c = e.target.closest(".py-tool"); if (c && !e.target.closest("button,select,summary,details")) { const b = c.querySelector("[data-act=install]"); U.sel = b.dataset.id; document.querySelectorAll(".py-tool").forEach((x) => x.classList.toggle("sel", x === c)); } });
  document.addEventListener("click", (e) => { const b = e.target.closest("[data-act=install]"); if (b) U.sel = b.dataset.id; }, true);
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start); else start();
})();
