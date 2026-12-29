/* Run the Funnel: panels, the four steps each month, numbers, and the year-end comparison. */
(function () {
  "use strict";
  var RF = window.RF, doc = document, V = null;
  function $(id) { return doc.getElementById(id); }
  function el(tag, cls, txt) { var e = doc.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; }
  function html(tag, cls, h) { var e = doc.createElement(tag); if (cls) e.className = cls; e.innerHTML = h; return e; }
  function k$(x) { return "$" + Math.round(x).toLocaleString("en-US") + "k"; }
  function cw(x) { x = Math.round(x * 10) / 10; return (x % 1 === 0 ? x.toFixed(0) : x.toFixed(1)); }
  var DRV = { safety: "#e5533d", quality: "#3f8fe0", cost: "#2fb870", delivery: "#9a6ee0", people: "#e8b83a" };
  var STEPS = ["New ideas", "Pull into G3", "Hand over", "Run the month"];
  var S = { mode: "intro", g: null, frames: [], notes: [], sel: null, replay: null, lastMsg: "" };
  var timer = null;
  function sr(m) { $("rf-sr").textContent = m; }
  function pct(x) { return Math.round(x * 100) + "%"; }
  function pay(m) { return m === Infinity ? "never" : (m < 10 ? (Math.round(m * 10) / 10) : Math.round(m)) + " months"; }
  function finLine(f, lead) { return "<b>" + lead + "</b> cost " + k$(f.cost) + " \u00b7 benefit " + k$(f.benefit) + " a year \u00b7 ROI " + pct(f.roi) + " \u00b7 payback " + pay(f.pay); }
  function chip(drv) { var c = el("span", "rf-chip", drv ? RF.DRIVERS[drv] : "No case"); c.style.borderColor = drv ? DRV[drv] : "#8d949b"; c.style.color = drv ? DRV[drv] : "#a9a298"; return c; }
  function btn(txt, cls, fn) { var b = el("button", "lf-btn " + (cls || ""), txt); b.type = "button"; b.addEventListener("click", fn); return b; }
  function push() { var g = S.g; V.set(RF.snapshot(g)); V.setZones(RF.zoneText(g)); }
  function focusCard() { var h = $("rf-card").querySelector("h2"); if (h) { h.tabIndex = -1; h.focus(); } }

  /* ---------- chart (flat, with axes, units and a legend) ---------- */
  function chart(series, opt) {
    var w = 320, h = 200, L = 46, R = 10, T = 12, B = 34, n = RF.MONTHS, max = opt.max || 100;
    series.forEach(function (s) { s.v.forEach(function (v) { if (v > max) max = v; }); });
    var step = opt.step || 200; max = Math.ceil(max / step) * step || step;
    function X(i) { return L + (w - L - R) * (i / (n - 1)); }
    function Y(v) { return T + (h - T - B) * (1 - v / max); }
    var o = '<svg class="rf-chart" viewBox="0 0 ' + w + " " + h + '" role="img" aria-label="' + opt.label + '">';
    for (var t = 0; t <= 4; t++) { var v = max * t / 4; o += '<line x1="' + L + '" x2="' + (w - R) + '" y1="' + Y(v) + '" y2="' + Y(v) + '" stroke="rgba(255,255,255,.14)"/><text x="' + (L - 6) + '" y="' + (Y(v) + 4) + '" text-anchor="end" font-size="12" fill="#d6cfc3">' + Math.round(v) + "</text>"; }
    for (var i = 0; i < n; i += 1) if (i === 0 || i === 5 || i === 11 || i === 2 || i === 8) o += '<text x="' + X(i) + '" y="' + (h - 17) + '" text-anchor="middle" font-size="12" fill="#d6cfc3">' + (i + 1) + "</text>";
    o += '<text x="' + ((L + w - R) / 2) + '" y="' + (h - 3) + '" text-anchor="middle" font-size="12" fill="#a9a298">Month</text>';
    series.forEach(function (s) { if (!s.v.length) return; var d = s.v.map(function (v, i) { return (i ? "L" : "M") + X(i).toFixed(1) + " " + Y(v).toFixed(1); }).join(" "); o += '<path d="' + d + '" fill="none" stroke="' + s.c + '" stroke-width="' + (s.w || 2.5) + '"' + (s.dash ? ' stroke-dasharray="5 4"' : "") + "/>"; var li = s.v.length - 1; o += '<circle cx="' + X(li) + '" cy="' + Y(s.v[li]) + '" r="3.5" fill="' + s.c + '"/>'; });
    return o + "</svg>";
  }
  function legend(series) { var d = el("p", "rf-key"); series.forEach(function (s) { var i = el("i"); i.style.background = s.c; d.appendChild(i); d.appendChild(doc.createTextNode(s.n)); }); return d; }

  /* ---------- panels that always show ---------- */
  function head() {
    var host = $("rf-track"); host.innerHTML = "";
    var g = S.g, m = g ? Math.min(g.month + 1, RF.MONTHS) : 1;
    host.appendChild(el("div", "rf-fault", S.mode === "play" ? "Month " + m + " of " + RF.MONTHS : S.mode === "result" ? "Year finished" : S.mode === "replay" ? "Replay" : "Before the year"));
    if (S.mode === "play") {
      var ph = g.phase, cur = ph === "ideas" ? 1 : ph === "pull" ? 2 : ph === "close" ? 3 : 4;
      var ol = el("ol", "rf-steps"); STEPS.forEach(function (t, i) { var li = el("li", cur === i + 1 ? "on" : cur > i + 1 ? "past" : ""); if (cur === i + 1) li.setAttribute("aria-current", "step"); li.appendChild(el("b", null, cur > i + 1 ? "✓" : String(i + 1))); li.appendChild(el("span", null, t)); ol.appendChild(li); }); host.appendChild(ol);
      var bar = el("div", "rf-bar"); var f = el("i"); f.style.width = (g.month / RF.MONTHS * 100) + "%"; bar.appendChild(f); host.appendChild(bar);
      var cues = ["Review incoming ideas and decide whether their business cases justify initiation.", "Choose work that fits G3 capacity; check whether feasibility is complete.", "Review the result and choose transfer and sustainment activities.", "Review the crew forecast, then run the month to advance time."];
      host.appendChild(el("p", "rf-next", "Next: " + cues[cur - 1]));
      $("rf-line").textContent = "Month " + m + " · " + STEPS[cur - 1] + " · Step " + cur + "/4";
      $("rf-open-left").textContent = "Decide · " + cur + "/4";
      if (V.setActive) V.setActive([0,2,4,3][cur - 1]);
    } else {
      $("rf-line").textContent = S.mode === "replay" ? "Replay · Watch projects move through the gates" : S.mode === "result" ? "Year complete · Compare results" : "Six gates · One year · Your portfolio";
      $("rf-open-left").textContent = "Decide";
      if (V.setActive) V.setActive(null);
    }
    limitCtl(host);
  }
  function limitCtl(host) {
    var g = S.g; if (!g || S.mode !== "play") return;
    var box = el("div", "rf-limit"); box.appendChild(html("div", "rf-ll", "<b>G3 limit</b> projects running at once"));
    var row = el("div", "rf-lrow"); row.setAttribute("role", "group"); row.setAttribute("aria-label", "G3 work-in-progress limit");
    [1, 2, 3, 4, 5, 6, Infinity].forEach(function (n) {
      var b = el("button", "lf-btn rf-lb", n === Infinity ? "None" : String(n)); b.type = "button"; b.setAttribute("aria-pressed", String(g.limit === n));
      b.addEventListener("click", function () { RF.setLimit(g, n); push(); card(); head(); numbers(); var selectedLimit = $("rf-track").querySelector(".rf-lb[aria-pressed=true]"); if (selectedLimit) selectedLimit.focus(); }); row.appendChild(b);
    });
    box.appendChild(row); box.appendChild(el("p", "rf-fine2", "Work moves from G2 to G3 only while G3 is under this number. You can change it any month."));
    host.appendChild(box);
  }

  /* ---------- the step card ---------- */
  function card() {
    var host = $("rf-card"); host.innerHTML = ""; var g = S.g; if (S.mode !== "play") return;
    if (S.lastMsg) { host.appendChild(html("p", "rf-last", S.lastMsg)); }
    var ph = g.phase;
    if (ph === "ideas") ideaCard(host); else if (ph === "pull") pullCard(host); else if (ph === "close") closeCard(host); else runCard(host);
  }
  function ideaCard(host) {
    var g = S.g, list = RF.of(g, "g0"), p = list[0]; V.focus(p.id);
    host.appendChild(html("h2", "rf-h", "New idea: stop or go to G1"));
    host.appendChild(el("p", "rf-meta", "Idea 1 of " + list.length + " this month. Step 1 of 4."));
    host.appendChild(el("p", "rf-name", p.name)); var r = el("div", "rf-row"); r.appendChild(chip(p.driver)); host.appendChild(r);
    host.appendChild(html("p", "rf-p", "<b>Why it is needed (DIFT view):</b> " + p.why + "."));
    if (p.nocase) {
      host.appendChild(html("p", "rf-warn", "<b>No business case.</b> Nothing enters G1 without a case tied to safety, quality, cost, delivery or people, so it cannot go forward as it stands."));
      var o = el("div", "rf-opts");
      o.appendChild(btn("Ask for a business case. It comes back next month.", "rf-opt", function () { var q = p.name; RF.askCase(g, p.id); after("Sent back for a business case: " + q + "."); }));
      o.appendChild(btn("Park it", "rf-opt", function () { RF.park(g, p.id); after("Parked: " + p.name + "."); }));
      host.appendChild(o);
    } else {
      host.appendChild(html("p", "rf-p", "<b>Business case (One-Page Gate Case):</b> " + RF.DRIVERS[p.driver] + ". Effort about " + cw(p.effort) + " crew-weeks."));
      host.appendChild(html("p", "rf-fin", finLine(RF.fin(p.estCost, p.estBenefit), "Estimated financial impact:") + ". Illustrative: crews at $" + RF.CREW + "k a crew-week plus materials."));
      host.appendChild(html("p", "rf-p2", "Taking it to G1 gives it an owner. It then waits in G2 for feasibility. Crews are limited, so every idea you take on is one more that has to wait or be pulled."));
      var o2 = el("div", "rf-opts");
      o2.appendChild(btn("Take it to G1", "pri rf-opt", function () { RF.admit(g, p.id); after("Taken to G1: " + p.name + "."); }));
      o2.appendChild(btn("Park it", "rf-opt", function () { RF.park(g, p.id); after("Parked: " + p.name + "."); }));
      host.appendChild(o2);
    }
  }
  function pullCard(host) {
    var g = S.g, list = RF.of(g, "g2"), wip = RF.wip(g); V.focus(null);
    host.appendChild(html("h2", "rf-h", "Pull a project into G3"));
    var lim = g.limit === Infinity ? "no limit" : "limit " + g.limit;
    host.appendChild(html("p", "rf-meta", "Step 2 of 4. G3 has <b>" + wip + "</b> running (" + lim + "). " + (wip >= g.limit ? "It is full. Finish work, or raise the limit." : "You can pull " + (g.limit === Infinity ? "any number" : (g.limit - wip) + " more") + ".")));
    var ul = el("ul", "rf-list");
    list.slice().sort(function (a, b) { return (RF.feasible(b) - RF.feasible(a)) || (RF.ratio(b) - RF.ratio(a)); }).forEach(function (p) {
      var li = el("li"); var top = el("div", "rf-ltop"); top.appendChild(chip(p.driver)); top.appendChild(el("b", null, p.name)); li.appendChild(top);
      var feas = RF.feasible(p), known = RF.known(p);
      var d = feas ? "Feasibility finished (G2 Readiness Filter). " + (p.hidden ? "It found that " + p.finding + ", so effort is " + cw(known) + " crew-weeks, not " + cw(p.effort) + "." : "Effort " + cw(known) + " crew-weeks.") : "Feasibility not finished. Estimate " + cw(p.effort) + " crew-weeks, unchecked.";
      if (p.reworked) d = "Back from G4 for proper planning. " + d; li.appendChild(el("p", feas ? "rf-lt ok" : "rf-lt warn", d));
      var ef = RF.est(p); li.appendChild(el("p", "rf-lt", "Current estimate: cost " + k$(ef.cost) + " \u00b7 benefit " + k$(ef.benefit) + " a year \u00b7 ROI " + pct(ef.roi) + " \u00b7 payback " + pay(ef.pay)));
      var b = btn(wip >= g.limit ? "G3 is full" : "Pull into G3", wip >= g.limit ? "" : "pri", function () { RF.pull(g, p.id); after("Pulled into G3" + (feas ? "" : " before feasibility was finished") + ": " + p.name + "."); }); b.disabled = wip >= g.limit; li.appendChild(b);
      li.addEventListener("mouseenter", function () { V.focus(p.id); }); li.addEventListener("focusin", function () { V.focus(p.id); });
      ul.appendChild(li);
    });
    host.appendChild(ul);
    host.appendChild(html("p", "rf-p2", "A project that has not finished feasibility can be pulled, but if it hides a problem you find it halfway through G3 and pay 60% more effort instead of 30%."));
    host.appendChild(btn("Pull nothing more this month", "rf-opt", function () { RF.endPull(g); after(""); }));
  }
  var ACTS = [
    ["k", "Knowledge", "G4. Train the line, write the standard and hand over the drawings, spares and procedures.", function () { return RF.ACT.k + " crew-weeks once"; }],
    ["a", "Ability", "G4. The line runs it without the project team, and the result is measured against the original baseline.", function () { return RF.ACT.a + " crew-weeks once"; }],
    ["r", "Reinforcement", "G5. Ownership moves to the line, the measure stays live and the new way is audited for " + RF.KAR_MONTHS + " months.", function () { return RF.KAR_COST + " crew-weeks a month for " + RF.KAR_MONTHS + " months"; }]
  ];
  var pick = { k: true, a: true, r: true };
  function failCard(host, g, list, p) {
    var plan = p.failType === "plan", rew = Math.round(p.effort * RF.REWORK * 10) / 10, gainBack = plan ? p.benefit : Math.round(p.benefit * RF.WEAKSHARE), meas = RF.measured(p);
    host.appendChild(html("h2", "rf-h", "Failed the G4 check"));
    host.appendChild(el("p", "rf-meta", "Step 3 of 4. Project 1 of " + list.length + " at the G4 gate."));
    host.appendChild(el("p", "rf-name", p.name)); var r = el("div", "rf-row"); r.appendChild(chip(p.driver)); host.appendChild(r);
    host.appendChild(html("p", "rf-warn", plan
      ? "<b>What the check found.</b> The line cannot hold the result: it works on some shifts and not others. The cause traces to <b>" + p.finding + "</b>, which planning did not cover because it was pulled into G3 before feasibility was finished. Measured gain so far: $0k."
      : "<b>What the check found.</b> The work was done to plan and it runs, but the measured gain is <b>" + k$(meas) + " a year</b> against " + k$(p.benefit) + " in the business case. The case overstated the benefit. Nothing is wrong with the execution."));
    host.appendChild(html("p", "rf-p2", "Spent so far: about " + k$((p.sunk + p.real) * RF.CREW) + " in crew time."));
    var o = el("div", "rf-opts");
    o.appendChild(btn("Send it back to G2 for proper planning", "pri rf-opt", function () { var q = p.name; RF.sendBack(g, p.id); after("Sent back to G2 for proper planning: " + q + "."); }));
    o.appendChild(html("p", "rf-os", "<b>Cost:</b> about " + cw(rew) + " crew-weeks of rework (half the original effort), a month in G2 for the plan, then it waits for a free G3 slot again. <b>Benefit:</b> " + (plan ? "the cause is fixed, so the full " + k$(gainBack) + " a year is still there to earn." : "only " + k$(gainBack) + " a year, because the case was overstated. The rework buys little.")));
    o.appendChild(btn("Take it out of the funnel", "rf-opt", function () { var q = p.name; RF.removeOut(g, p.id); after("Taken out of the funnel after failing G4: " + q + "."); }));
    o.appendChild(html("p", "rf-os", "<b>Cost:</b> gives up " + k$(gainBack) + " a year and the work already done. <b>Benefit:</b> no more crew time, and the G3 slot stays free for something better."));
    host.appendChild(o);
  }
  function closeCard(host) {
    var g = S.g, list = RF.of(g, "g4"), p = list[0]; V.focus(p.id);
    if (p.failType) return failCard(host, g, list, p);
    host.appendChild(html("h2", "rf-h", "G3 is done. Move it through G4 and G5"));
    host.appendChild(el("p", "rf-meta", "Step 3 of 4. Project 1 of " + list.length + " now at the G4 gate."));
    host.appendChild(el("p", "rf-name", p.name)); var r = el("div", "rf-row"); r.appendChild(chip(p.driver)); host.appendChild(r);
    host.appendChild(html("p", "rf-p", "Execution is finished. Case: " + k$(p.benefit) + " a year. Choose the activities that move it to G4, then G5. Each takes crew time from G3."));
    var keep = el("p", "rf-keep");
    function upd() { var f = 0.4 + 0.2 * (pick.k + pick.a + pick.r); keep.innerHTML = "Gain kept after four months: <b>" + Math.round(f * 100) + "%</b> (" + k$(p.benefit * f) + " a year)."; }
    ACTS.forEach(function (a) {
      var b = el("button", "rf-act"); b.type = "button"; b.setAttribute("aria-pressed", String(pick[a[0]]));
      b.appendChild(html("span", "rf-at", "<b>" + a[1] + "</b> <em>" + a[3]() + "</em>")); b.appendChild(el("span", "rf-ad", a[2]));
      b.addEventListener("click", function () { pick[a[0]] = !pick[a[0]]; b.setAttribute("aria-pressed", String(pick[a[0]])); upd(); }); host.appendChild(b);
    });
    host.appendChild(keep); upd();
    host.appendChild(btn("Sign off and move on", "pri rf-opt", function () { var q = p.name; RF.signoff(g, p.id, pick.k, pick.a, pick.r); after("Moved through G4" + (pick.r ? " and G5" : "") + " with " + (["k", "a", "r"].filter(function (x) { return pick[x]; }).map(function (x) { return { k: "Knowledge", a: "Ability", r: "Reinforcement" }[x]; }).join(", ") || "no activities") + ": " + q + "."); }));
    host.appendChild(el("p", "rf-os", "Skipping an activity frees crew time now. The gain slips back toward " + 40 + "% with none, and each activity keeps another 20%."));
  }
  function runCard(host) {
    var g = S.g; V.focus(null);
    host.appendChild(html("h2", "rf-h", "Run month " + (g.month + 1)));
    var plan = RF.capacity(g), n = plan.n, kar = plan.kar, pool = plan.pool, per = plan.per;
    host.appendChild(el("p", "rf-meta", "Step 4 of 4."));
    var g5 = RF.of(g, "g5"); if (g5.length) host.appendChild(html("p", "rf-p2", "<b>In G5 this month:</b> " + g5.length + " project" + (g5.length > 1 ? "s" : "") + " under Reinforcement (audit, live measure, ownership with the line): " + g5.map(function (q) { return q.name + " (" + (RF.KAR_MONTHS - q.karLeft + 1) + " of " + RF.KAR_MONTHS + ")"; }).join("; ") + "."));
    host.appendChild(html("p", "rf-p", n ? "<b>" + n + " project" + (n > 1 ? "s" : "") + " in G3</b> share " + cw(pool) + " crew-weeks of capacity" + ((kar || plan.once) ? " (after " + cw(RF.KAR_COST * kar + plan.once) + " for G4/G5 activities)" : "") + ". Each gets about <b>" + cw(per) + "</b> crew-weeks this month." + (n > 1 ? " Each extra project running at once costs " + Math.round(RF.SWITCH * 100) + "% of capacity in switching." : "") : "<b>Nothing is running in G3.</b> " + ((kar || plan.once) ? "Crew time is still committed to G4/G5 activities." : "The crews have no scheduled project work this month.")));
    if (n) { var ul = el("ul", "rf-prog"); RF.of(g, "g3").forEach(function (q) { var left = q.real - q.done, mo = per > 0 ? Math.ceil(left / per - 1e-9) : 99; var li = el("li"); li.appendChild(html("span", null, "<b>" + q.name + "</b>")); var bar = el("div", "rf-pbar"); var f = el("i"); f.style.width = Math.round(q.done / q.real * 100) + "%"; bar.appendChild(f); li.appendChild(bar); li.appendChild(el("small", null, Math.round(q.done / q.real * 100) + "% done. " + (per <= 0 ? "No execution capacity this month." : "At this pace " + (mo <= 1 ? "it finishes this month and moves to G4." : "about " + mo + " more months before it moves to G4.")))); ul.appendChild(li); }); host.appendChild(ul); }
    host.appendChild(btn(g.month + 1 >= RF.MONTHS ? "Run month 12 and finish the year" : "Run month " + (g.month + 1), "pri rf-opt", function () { runMonth(); }));
  }
  function after(note) {
    var g = S.g; if (note) S.notes.push(note); logAdd(note); push();
    head(); card(); numbers(); focusCard(); sr(note + " " + $("rf-card").textContent.slice(0, 120));
  }
  function runMonth() {
    var g = S.g; if (!g || S.mode !== "play" || g.phase !== "run") return; S.frames.push(RF.snapshot(g)); var m = g.month, rec = RF.run(g);
    var msg = "Month " + (m + 1) + ": " + (rec.wip ? rec.wip + " in G3 got " + cw(rec.per) + " crew-weeks each. " : "No work in G3. ") + (rec.fin.length ? rec.fin.length + " finished: " + rec.fin.map(function (id) { return g.p[id].name; }).join("; ") + ". " : "") + "Gain running " + k$(rec.rate) + " a year.";
    logAdd(msg, rec.fin.length ? "ok" : "");
    (rec.ver || []).forEach(function (id) { var q = g.p[id], e = RF.fin(q.estCost, q.estBenefit), a = RF.fin(q.actCost, q.actBenefit); logAdd("Verified in G5 after transfer to Operations: " + q.name + ". Estimated ROI " + pct(e.roi) + ", payback " + pay(e.pay) + ". Actual ROI " + pct(a.roi) + ", payback " + pay(a.pay) + " (cost " + k$(q.actCost) + ", gain " + k$(q.actBenefit) + " a year).", "ok"); }); S.lastMsg = "<b>Month " + (m + 1) + " result.</b> " + (rec.wip ? rec.wip + " running in G3 got " + cw(rec.per) + " crew-weeks each" : "Nothing ran in G3") + (rec.fin.length ? "; " + rec.fin.length + " finished" : "") + ".";
    push();
    if (g.phase === "done") { S.frames.push(RF.snapshot(g)); S.lastMsg = ""; return result(); }
    head(); card(); numbers(); focusCard(); sr(msg);
  }

  /* ---------- numbers panel ---------- */
  var LOG = [];
  function logAdd(m, c) { if (!m) return; var g = S.g; LOG.unshift({ t: "M" + (g ? Math.min(g.month + 1, RF.MONTHS) : 1), m: m, c: c || "" }); if (LOG.length > 40) LOG.pop(); var ol = $("rf-log"); ol.innerHTML = ""; LOG.forEach(function (l) { var li = el("li", l.c); li.appendChild(el("b", null, l.t + "  ")); li.appendChild(doc.createTextNode(l.m)); ol.appendChild(li); }); }
  function numbers() {
    var g = S.g, host = $("rf-tiles"); host.innerHTML = ""; if (!g) return; renderInspector();
    var last = g.hist[g.hist.length - 1], sm = RF.summary(g);
    var rows = [["Gain running now", k$(sm.rate), "a year, from finished projects"], ["Banked so far", k$(g.banked), "earned in the months so far"], ["Running in G3", RF.wip(g) + (g.limit === Infinity ? "" : " of " + g.limit), "limit set by you"], ["Finished so far", String(sm.finished), "through G3"], ["Half-done in G3", k$(sm.stuck), "of yearly benefit not running yet"], ["Waiting in G2", String(RF.of(g, "g2").length), "feasibility finished or in progress"], ["Verified at G5", String(RF.finance(g).ver.length), RF.finance(g).ver.length ? "portfolio ROI " + pct(RF.finance(g).act.roi) + ", payback " + pay(RF.finance(g).act.pay) : "after Reinforcement ends in G5"]];
    rows.forEach(function (r) { var d = el("div", "lf-tile"); d.appendChild(el("span", "lf-tl", r[0])); d.appendChild(el("span", "lf-tv", r[1])); d.appendChild(el("span", "lf-ts", r[2])); host.appendChild(d); });
    var ch = $("rf-chartbox"); ch.innerHTML = "";
    if (g.hist.length) {
      var ser = [{ n: "Gain running, $k a year", c: "#e0c786", v: sm.rateByMonth }]; ch.appendChild(html("h3", "rf-ph2", "Gain running, by month")); ch.appendChild(html("div", "", chart(ser, { label: "Gain running by month, in thousands of dollars a year", max: 400, step: 200 }))); ch.appendChild(legend(ser));
      var wser = [{ n: "Projects running in G3", c: "#6fb3ff", v: sm.wipByMonth }]; ch.appendChild(html("h3", "rf-ph2", "Projects running in G3, by month")); ch.appendChild(html("div", "", chart(wser, { label: "Projects running in G3 by month", max: 4, step: 4 }))); ch.appendChild(legend(wser));
    }
  }

  /* ---------- intro, result, replay ---------- */
  function intro() {
    S.mode = "intro"; S.g = null; S.sel = null; S.replay = null; pick = { k:true, a:true, r:true }; V.focus(null); V.select(null); clearInterval(timer); S.lastMsg = ""; $("rf-sel").innerHTML = "";
    var preview = RF.newGame(4); V.set(RF.snapshot(preview)); V.setZones(RF.zoneText(preview)); LOG = []; $("rf-log").innerHTML = ""; $("rf-tiles").innerHTML = ""; $("rf-chartbox").innerHTML = "";
    head();
    var c = $("rf-card"); c.innerHTML = "";
    c.appendChild(html("h2", "rf-h", "You run the portfolio for a year"));
    c.appendChild(html("p", "rf-p", "Maximise the lasting annual benefit of your improvement portfolio over 12 simulated months. The crew has limited capacity."));
    c.appendChild(btn("Start the year", "pri rf-opt", start));
    c.appendChild(html("ol", "rf-quick", "<li><b>Review</b> new ideas and business cases.</li><li><b>Pull</b> planned projects into G3 when there is capacity.</li><li><b>Transfer</b> finished work to the line.</li><li><b>Run</b> the month and repeat.</li>"));
    c.appendChild(html("p", "rf-p", "Two things punish you. <b>Too much running at once</b> slows every project, and past a point almost none of them finish. <b>Closing too early</b> lets the gain slip back. At the end, the same year is played again with and without a G3 limit."));
    c.appendChild(html("p", "rf-p2", "Use a camera preset, drag to orbit, pinch or scroll to zoom. Tap a crate or select it in Numbers. Filled crates show completed work; colour shows the business case driver."));
    c.appendChild(el("p", "rf-ph3", "Or just watch one first"));
    var d = RF.sampleDecisions(17);
    c.appendChild(btn("Watch a year with a G3 limit of 3", "rf-opt", function () { watch(d, { limit: 3, early: false, order: "ratio" }, "A sample year with a G3 limit of 3"); }));
    c.appendChild(btn("Watch the same year with no G3 limit", "rf-opt", function () { watch(d, { limit: Infinity, early: false, order: "ratio" }, "The same year with no G3 limit"); }));
  }
  function start() { clearInterval(timer); S.mode = "play"; S.sel = null; S.replay = null; pick = { k:true, a:true, r:true }; V.select(null); S.g = RF.newGame(4); S.frames = []; S.notes = []; LOG = []; S.lastMsg = ""; logAdd("The year starts. Two projects are already in G3 and four are waiting in G2."); push(); head(); card(); numbers(); V.goto("all"); focusCard(); }
  function stats(s) { return RF.summary(s); }
  function result() {
    S.mode = "result"; var g = S.g; V.focus(null); clearInterval(timer); head();
    var A = g, B = RF.play(g.dec, { limit: Infinity, early: false, order: "ratio" }), C = RF.play(g.dec, { limit: 3, early: false, order: "ratio" });
    S.cmp = { A: A, B: B, C: C }; var a = stats(A), b = stats(B), c3 = stats(C);
    var host = $("rf-card"); host.innerHTML = "";
    host.appendChild(html("h2", "rf-h", "Your year: " + k$(a.rate) + " a year running"));
    host.appendChild(html("p", "rf-p", "The same admission decisions, compared with two feasibility-first pulling policies. Recorded handover/failure choices are reused; newly encountered G4 decisions use the model defaults."));
    var rows = [["Gain running at year end", a.rate, b.rate, c3.rate, k$, 1], ["Gain banked during the year", a.banked, b.banked, c3.banked, k$, 1], ["Projects finished", a.finished, b.finished, c3.finished, String, 1], ["Average months in G3", a.cycle, b.cycle, c3.cycle, function (x) { return x ? cw(x) : "none"; }, -1], ["Most running at once", a.peak, b.peak, c3.peak, String, 0], ["Half-done in G3 at the end", a.stuck, b.stuck, c3.stuck, k$, -1]];
    var tb = el("table", "rf-tab"); tb.innerHTML = "<thead><tr><th></th><th>Your year</th><th>No G3 limit</th><th>Limit of 3</th></tr></thead>"; var tbd = el("tbody");
    rows.forEach(function (r) { var tr = el("tr"); tr.appendChild(el("th", null, r[0])); [r[1], r[2], r[3]].forEach(function (v, i) { var td = el("td", null, r[4](v)); if (i === 0 && r[5] !== 0 && !(r[5] === -1 && r[2] === 0)) { var diff = (v - r[2]) * r[5]; if (v !== r[2]) td.className = diff > 0 ? "lf-better" : "lf-worse"; } tr.appendChild(td); }); tbd.appendChild(tr); });
    tb.appendChild(tbd); var sc = el("div", "lf-scroll"); sc.appendChild(tb); host.appendChild(sc);
    host.appendChild(html("p", "rf-fine2", "Green or red on your column compares you with the no-limit year."));
    var lines = [], p = A.order.map(function (id) { return A.p[id]; });
    var closedNow = p.filter(function (q) { return q.closeMode === "now"; }), lost = closedNow.reduce(function (t, q) { return t + q.benefit * (1 - RF.retention(q, RF.MONTHS)); }, 0);
    lines.push("With no G3 limit, up to " + b.peak + " projects ran at once and " + (b.finished ? b.finished + " finished" : "none finished") + ". With a limit of 3, " + c3.finished + " finished.");
    lines.push("You took " + a.admitted + " new ideas into G1 and parked " + a.parked + ".");
    lines.push("The most you had running in G3 was " + a.peak + (A.limit === Infinity ? " with no limit set" : " with a limit of " + A.limit + " at the end") + ".");
    if (a.sent || a.out) lines.push((a.sent ? a.sent + " project" + (a.sent > 1 ? "s" : "") + " failed G4 and went back to G2" : "") + (a.sent && a.out ? ", " : "") + (a.out ? a.out + " failed G4 and " + (a.out > 1 ? "were" : "was") + " taken out of the funnel" : "") + ".");
    if (a.early) lines.push(a.early + " project" + (a.early > 1 ? "s" : "") + " went into G3 before feasibility was finished and hit a hidden problem halfway through.");
    if (closedNow.length) lines.push(closedNow.length + " finished project" + (closedNow.length > 1 ? "s were" : " was") + " signed off without all of Knowledge, Ability and Reinforcement. Their gain slips back, which costs about " + k$(lost) + " a year by month 12.");
    if (a.stuck) lines.push("At year end " + a.wipEnd + " project" + (a.wipEnd > 1 ? "s are" : " is") + " still in G3, holding " + k$(a.stuck) + " a year of benefit that is not running.");
    var ul = el("ul", "rf-norm"); lines.filter(Boolean).forEach(function (t) { ul.appendChild(el("li", null, t)); }); host.appendChild(ul);
    var F = RF.finance(A);
    host.appendChild(el("h3", "rf-ph3", "Financial metrics"));
    if (F.ver.length) {
      var ft = el("table", "rf-tab"); ft.innerHTML = "<thead><tr><th></th><th>Estimated at G1</th><th>Verified at G5</th></tr></thead>"; var fb = el("tbody");
      [["Implementation cost", k$(F.est.cost), k$(F.act.cost)], ["Benefit a year", k$(F.est.benefit), k$(F.act.benefit)], ["ROI, first year", pct(F.est.roi), pct(F.act.roi)], ["Payback", pay(F.est.pay), pay(F.act.pay)]].forEach(function (r) { var tr = el("tr"); r.forEach(function (c, i) { tr.appendChild(el(i ? "td" : "th", null, c)); }); fb.appendChild(tr); });
      ft.appendChild(fb); var fs = el("div", "lf-scroll"); fs.appendChild(ft); host.appendChild(fs);
      host.appendChild(html("p", "rf-fine2", "Across " + F.ver.length + " project" + (F.ver.length > 1 ? "s" : "") + " verified in G5 after transfer to Operations. Estimates come from the business case; actuals count real crew time, including rework and the G4 and G5 activities."));
    } else host.appendChild(html("p", "rf-fine2", "No project was verified in G5 this year. Verification needs Reinforcement, and enough months left in the year."));
    if (F.unv.length) host.appendChild(html("p", "rf-fine2", "<b>" + F.unv.length + " finished project" + (F.unv.length > 1 ? "s were" : " was") + " not verified</b> (" + k$(F.unv.reduce(function (t, q) { return t + q.estBenefit; }, 0)) + " a year of estimated benefit). Nobody measured the actual result, so the estimate is all you have."));
    if (F.writeOff) host.appendChild(html("p", "rf-fine2", "<b>Written off:</b> " + k$(F.writeOff) + " of crew time spent on projects taken out of the funnel."));
    host.appendChild(el("h3", "rf-ph3", "Watch it in 3D"));
    host.appendChild(btn("Watch your year again", "rf-opt", function () { replay(S.frames, "Your year"); }));
    host.appendChild(btn("Same choices, no G3 limit", "rf-opt", function () { watch(A.dec, { limit: Infinity, early: false, order: "ratio" }, "Your choices with no G3 limit"); }));
    host.appendChild(btn("Same choices, G3 limit of 3", "rf-opt", function () { watch(A.dec, { limit: 3, early: false, order: "ratio" }, "Your choices with a G3 limit of 3"); }));
    host.appendChild(btn("Play again", "pri rf-opt", start));
    host.appendChild(html("p", "rf-fine2", "Illustrative model. Capacity, effort, benefit and slip-back figures are assumptions chosen to show the mechanisms, not data from any site."));
    // right panel chart
    var ch = $("rf-chartbox"); ch.innerHTML = ""; $("rf-tiles").innerHTML = "";
    var ser = [{ n: "Your year", c: "#e0c786", v: a.rateByMonth, w: 3 }, { n: "No G3 limit", c: "#e5533d", v: b.rateByMonth, dash: true }, { n: "Limit of 3", c: "#6fd29c", v: c3.rateByMonth, dash: true }];
    ch.appendChild(html("h3", "rf-ph2", "Gain running, by month")); ch.appendChild(html("div", "", chart(ser, { label: "Gain running by month in thousands of dollars a year, your year against no limit and a limit of 3", max: 400, step: 200 }))); ch.appendChild(legend(ser));
    ch.appendChild(html("p", "rf-read", "Read it as: the line shows the yearly benefit of projects that have finished and stuck. Where it stays flat at zero, nothing finished."));
    renderInspector(); focusCard(); sr("Year finished. Gain running " + k$(a.rate) + " a year, against " + k$(b.rate) + " with no G3 limit and " + k$(c3.rate) + " with a limit of 3.");
  }
  function watch(dec, pol, title) { var fr = []; RF.play(dec, pol, fr); replay(fr, title); }
  function replay(frames, title) {
    clearInterval(timer); S.mode = "replay"; S.sel = null; V.select(null); S.replay = { f: frames, i: 0, title: title, playing: true }; head();
    var c = $("rf-card"); c.innerHTML = "";
    c.appendChild(html("h2", "rf-h", title)); var now = el("p", "rf-now"); now.id = "rf-now"; c.appendChild(now);
    var sl = el("input"); sl.type = "range"; sl.min = 0; sl.max = frames.length - 1; sl.value = 0; sl.className = "rf-slide"; sl.setAttribute("aria-label", "Month"); c.appendChild(sl);
    var row = el("div", "rf-tport"); var pp = btn("Pause", "", function () { S.replay.playing = !S.replay.playing; pp.textContent = S.replay.playing ? "Pause" : "Play"; }); row.appendChild(pp); row.appendChild(btn("Back to start", "", function () { intro(); focusCard(); })); c.appendChild(row);
    c.appendChild(html("p", "rf-p2", "Crates move from G0 on the left to G5 on the right. Filled crates are work done."));
    function show(i) { var f = frames[i]; S.replay.i = i; sl.value = i; V.set(f); V.setZones(f.zones); var lim = f.limit == null ? "no limit" : "limit " + f.limit; now.innerHTML = "<b>Month " + Math.min(i + 1, RF.MONTHS) + " of " + RF.MONTHS + "</b>. G3: " + f.wip + " running, " + lim + ". Finished so far: " + f.items.filter(function (it) { return it.st === "g4" || it.st === "g5" || it.st === "closed"; }).length + "."; renderInspector(); }
    sl.addEventListener("input", function () { S.replay.playing = false; pp.textContent = "Play"; show(+sl.value); });
    show(0); V.goto("all"); focusCard();
    timer = setInterval(function () { if (!S.replay.playing) return; if (S.replay.i >= frames.length - 1) { S.replay.playing = false; pp.textContent = "Play again"; pp.onclick = null; return; } show(S.replay.i + 1); }, 1800);
    pp.addEventListener("click", function () { if (S.replay.playing && S.replay.i >= frames.length - 1) show(0); });
  }

  /* ---------- selected project ---------- */
  function projectItems() {
    if (S.mode === "replay" && S.replay) return S.replay.f[S.replay.i].items;
    return S.g ? RF.snapshot(S.g).items : [];
  }
  function renderInspector() {
    var box = $("rf-sel"), hadFocus = document.activeElement && document.activeElement.id === "rf-inspect-pick"; box.innerHTML = "";
    var items = projectItems().filter(function (p) { return ["g0","g1","g2","g3","g4","g5","closed"].indexOf(p.st) >= 0; });
    if (!items.length) { S.sel = null; V.select(null); return; }
    if (!items.some(function (p) { return p.id === S.sel; })) S.sel = null;
    var label = el("label", "rf-ph2", "Inspect project"); label.htmlFor = "rf-inspect-pick";
    var select = el("select", "rf-project-select"); select.id = "rf-inspect-pick";
    var empty = el("option", null, "Choose a project"); empty.value = ""; select.appendChild(empty);
    items.forEach(function (p) { var o = el("option", null, p.st.toUpperCase() + " · " + p.name); o.value = p.id; select.appendChild(o); });
    select.value = S.sel || ""; select.addEventListener("change", function () { selected(this.value); });
    box.appendChild(label); box.appendChild(select); var detail = el("div"); detail.id = "rf-inspect-detail"; box.appendChild(detail); selected(S.sel); if (hadFocus) select.focus({preventScroll:true});
  }
  function selected(id) {
    var box = $("rf-inspect-detail"), select = $("rf-inspect-pick"); if (!box) return;
    box.innerHTML = "";
    var p = projectItems().find(function (v) { return v.id === id; });
    if (!p || !select || !Array.from(select.options).some(function (o) { return o.value === id; })) { S.sel = null; if (select) select.value = ""; V.select(null); return; }
    S.sel = id; select.value = id; V.select(id);
    var st = { g0: "G0 Concept", g1: "G1 Initiation", g2: "G2 Planned", g3: "G3 Execution", g4: "G4 Transfer and tracking", g5: "G5 Sustainment", closed: "Closed" }[p.st];
    box.appendChild(el("p", "rf-name", p.name)); var r = el("div", "rf-row"); r.appendChild(chip(p.drv)); r.appendChild(el("span", "rf-chip2", st)); box.appendChild(r);
    var actual = S.mode !== "replay" && S.g ? S.g.p[id] : null;
    box.appendChild(el("p", "rf-p2", p.noCase ? "No business case yet." : (actual ? k$(actual.benefit) + " a year · " : "") + "Effort " + cw(p.effort) + " crew-weeks" + (p.st === "g3" ? " · " + Math.round(p.fill * 100) + "% done" : "")));
  }

  /* ---------- page wiring ---------- */
  function init() {
    try { V = window.RFV.create($("rf-canvas"), $("rf-stage"), $("rf-lbls")); } catch (e) { V = null; }
    if (!V) { $("rf-nogl").hidden = false; V = { set: function () {}, setZones: function () {}, goto: function () {}, focus: function () {}, select: function () {} }; }
    else V.onPick = function (id) {
      selected(id);
      if (innerWidth <= 900 && !$("rf-app").classList.contains("nopanels") && !$("rf-right").classList.contains("open")) $("rf-open-right").click();
    };
    doc.querySelectorAll("[data-cam]").forEach(function (b) {
      b.disabled = !window.RFV.ready;
      b.setAttribute("aria-pressed", String(b.dataset.cam === "all"));
      b.addEventListener("click", function () { V.goto(b.dataset.cam); });
    });
    if (!window.RFV.ready) $("rf-hide").disabled = true;
    $("rf-hide").addEventListener("click", function () { var a = $("rf-app"), on = a.classList.toggle("nopanels"); this.textContent = on ? "Show panels" : "Hide panels"; this.setAttribute("aria-pressed", String(on)); });
    var L = $("rf-left"), R = $("rf-right"), ol = $("rf-open-left"), or = $("rf-open-right");
    function toggle(p, btn2, other, obtn) { var o = p.classList.toggle("open"); btn2.setAttribute("aria-expanded", o); if (o) { other.classList.remove("open"); obtn.setAttribute("aria-expanded", "false"); } }
    ol.addEventListener("click", function () { toggle(L, ol, R, or); }); or.addEventListener("click", function () { toggle(R, or, L, ol); });
    if (window.innerWidth <= 900) { L.classList.add("open"); ol.setAttribute("aria-expanded", "true"); }
    window.RFUI = { S: S, start: start, intro: intro, runMonth: runMonth, watch: watch, result: result };
    intro(); doc.dispatchEvent(new Event("rfui-ready"));
  }
  if (window.RFV && window.RFV.create) init(); else doc.addEventListener("rfv-ready", init);
})();
