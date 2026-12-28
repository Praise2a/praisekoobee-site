/* Takt Time Challenge, "Catch the Hook": page logic. The engine (HK) decides everything; the view only draws it. */
import { createView, X, XG, XE, XR } from "./hk-view.js?v=hk32";
const HK = window.HK, $ = (s, r) => (r || document).querySelector(s), $$ = (s, r) => [...(r || document).querySelectorAll(s)];
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const f1 = (x) => (Math.round(x * 10) / 10).toFixed(1);
const TASK_COL = ["#e0a43a", "#4aa3df", "#9b7bd6", "#e0654f", "#e58a2e", "#7a8a99", "#45b07c", "#d16fa6", "#3fb8b0"];
const TAIL = 6, KEY = "hk-progress-v1", RATE = 2.5;        // 2.5 minutes of shift time per second at normal speed

const canvas = $("#hk-canvas"), stage = $("#hk-stage"), view = createView(canvas, stage);
if (!view) $("#hk-nogl").hidden = false;
const G = { level: 1, counts: null, sim: null, clock: 0, state: "plan", speed: 1, picked: null, done: {} };
try { G.done = JSON.parse(localStorage.getItem(KEY) || "{}").done || {}; } catch (e) { G.done = {}; }
const save = () => { try { localStorage.setItem(KEY, JSON.stringify({ done: G.done })); } catch (e) { /* storage not available */ } };

/* ---------- levels bar ---------- */
function renderLevels() {
  $("#hk-levels").innerHTML = HK.LEVELS.map((l) => `<button type="button" class="hk-lv${l.n === G.level ? " on" : ""}${G.done[l.n] ? " done" : ""}" data-lv="${l.n}" aria-current="${l.n === G.level ? "step" : "false"}"><i>${G.done[l.n] ? "&#10003;" : l.n}</i><span>${esc(l.name)}</span></button>`).join("");
  $$("[data-lv]").forEach((b) => b.addEventListener("click", () => setLevel(+b.dataset.lv)));
}

/* ---------- the say bar: one instruction and one or two actions ---------- */
function say(h, p, actions, tone) {
  $("#hk-say-h").textContent = h; $("#hk-say-p").innerHTML = p; $("#hk-say").dataset.tone = tone || "";
  const a = $("#hk-say-a"); a.innerHTML = "";
  (actions || []).forEach((x) => { const b = document.createElement("button"); b.type = "button"; b.className = "hk-btn" + (x.pri ? " pri" : "") + (x.big ? " big" : ""); b.textContent = x.label; if (x.aria) b.setAttribute("aria-label", x.aria); if (x.off) b.disabled = true; b.addEventListener("click", x.fn); a.appendChild(b); });
}

/* ---------- operator cards ---------- */
function renderOps() {
  const lv = HK.level(G.level), box = $("#hk-ops");
  if (G.level === 1) { box.hidden = true; return; } box.hidden = false;
  const an = HK.analyse(lv, G.counts), groups = HK.groups(G.counts), locked = G.state === "running";
  box.innerHTML = groups.map((g, i) => {
    const t = an.times[i], over = t > an.takt + 1e-9;
    return `<div class="hk-op${over ? " over" : ""}" data-op="${i}"><div class="hk-op-h"><span>Operator ${i + 1}</span><b>${f1(t)} min</b></div>
      <p class="hk-op-s">${over ? "&#9650; Too slow: over takt by " + f1(t - an.takt) + " min" : "&#10003; Keeps up with takt"}</p>
      <ul>${g.map((s) => `<li><i style="background:${TASK_COL[HK.TASKS.findIndex((q) => q.id === s.id)]}"></i>${esc(s.name)}<em>${f1(s.min)}</em></li>`).join("")}</ul>
      <div class="hk-op-b"><button type="button" class="hk-btn hk-sm" data-pass="${i}:-1" ${i === 0 || g.length < 2 || locked ? "disabled" : ""} aria-label="Give ${esc(g[0].name)} to operator ${i}">&#9664; Pass left</button><button type="button" class="hk-btn hk-sm" data-pass="${i}:1" ${i === groups.length - 1 || g.length < 2 || locked ? "disabled" : ""} aria-label="Give ${esc(g[g.length - 1].name)} to operator ${i + 2}">Pass right &#9654;</button></div></div>`;
  }).join("");
  $$("[data-pass]", box).forEach((b) => b.addEventListener("click", () => { const [i, d] = b.dataset.pass.split(":").map(Number), c = HK.pass(G.counts, i, d); if (!c) return; G.counts = c; afterChange(true); const bb = $(`[data-pass="${i + d}:${-d}"]`) || b; void bb; }));
  placeOps();
}
function placeOps() {
  const box = $("#hk-ops"), cards = $$(".hk-op", box); if (box.hidden || !cards.length) return;
  if (true) { box.classList.add("grid"); cards.forEach((c) => { c.style.left = ""; c.style.width = ""; }); return; }
  box.classList.remove("grid"); const W = stage.clientWidth, xs = X.map((x) => view.project(x + 1.6, 0, 0).x), w = Math.max(196, Math.min(250, (xs[1] - xs[0]) * 0.96));
  cards.forEach((c, i) => { c.style.width = w + "px"; c.style.left = Math.max(2, Math.min(W - w - 2, xs[i] - w / 2)) + "px"; });
  box.style.height = Math.max(...cards.map((c) => c.offsetHeight)) + "px";
}

/* ---------- chips drawn over the 3D view (text is real page text) ---------- */
const chips = {};
function chip(id, cls) { const e = document.createElement("div"); e.className = "hk-chip " + (cls || ""); e.id = "hk-c-" + id; $("#hk-labels").appendChild(e); chips[id] = e; return e; }
["s0", "s1", "s2", "s3"].forEach((k) => chip(k, "st"));
for (let i = 0; i < 10; i++) chip("h" + i, "hk"); chip("takt", "tk"); chip("gate", "gt"); chip("orders", "or"); chip("ship", "sh"); chip("truck", "tr");
function placeChips() {
  if (!view) return; const lv = HK.level(G.level), an = G.counts ? HK.analyse(lv, G.counts) : null, show = G.level > 1;
  X.forEach((x, i) => { const e = chips["s" + i]; e.style.display = show ? "" : "none"; if (!show) return; const p = view.project(x + 2.6, view.stackTop(i) + 0.5, 1.5), t = an.times[i], over = t > an.takt + 1e-9; e.textContent = f1(t) + " min" + (over ? " ▲" : ""); e.classList.toggle("bad", over); pos(e, p); });
  const tk = chips.takt; tk.style.display = show ? "" : "none"; if (show) { tk.textContent = "Takt line " + f1(an.takt) + " min"; pos(tk, view.project(X[0] - 2.2, view.taktHeight() + 0.2, 1.5), 0, 0); }
  const narrow = stage.clientWidth < 700; ["takt", "ship"].forEach((k) => { chips[k].style.display = narrow ? "none" : ""; }); if (narrow) chips.takt.style.display = "none";
  for (let i = 0; i < 10; i++) chips["h" + i].style.display = "none"; if (false) { const hv = view.hooksShown(); for (let i = 0; i < 10; i++) { const e = chips["h" + i], q = hv[i]; if (!q || q.x < -17.5 || q.x > 22 || (narrow && q.k % 3 !== 0)) { e.style.display = "none"; continue; } e.style.display = ""; e.className = "hk-chip hk " + q.state; e.textContent = q.state === "caught" ? "\u2713 Caught" : q.state === "missed" ? "\u2717 Missed" : "Order " + (q.k + 1); pos(e, view.project(q.x, 7.5, -0.1), 0, 0); } }
  chips.gate.textContent = "Finish line"; pos(chips.gate, view.project(X[3] + 3.8, 0.1, 2.6)); chips.orders.style.display = "none";
  { const ti = view.truckInfo(), e = chips.truck; if (!ti || narrow) e.style.display = "none"; else { e.style.display = ""; e.textContent = ti.text; pos(e, view.project(ti.x + 1.5, 2.6, -9.0), 0, 0); } }
  chips.ship.textContent = G.sim ? "Shipped: " + shipped() : "Shipped orders"; pos(chips.ship, view.project(XE + 5.4, 0.1, 3.6));
}
function pos(e, p, dx, dy) { e.style.left = (p.x + (dx || 0)) + "px"; e.style.top = (p.y + (dy || 0)) + "px"; e.style.visibility = p.behind ? "hidden" : "visible"; }

/* ---------- numbers ---------- */
const counted = () => { if (!G.sim) return { c: 0, m: 0 }; let c = 0, m = 0; G.sim.hooks.forEach((h) => { if (G.clock >= h.due) { h.caught ? c++ : m++; } }); return { c, m }; };
function shipped() { return view ? view.shipped() : 0; }
function hud() {
  const lv = HK.level(G.level), n = counted();
  $("#hk-n-takt").textContent = G.level === 1 && !G.picked ? "?" : f1(HK.takt(lv.net, lv.demand)) + " min";
  $("#hk-n-caught").textContent = G.level === 1 ? "–" : n.c; $("#hk-n-missed").textContent = G.level === 1 ? "–" : n.m;
  $("#hk-n-missed").parentElement.classList.toggle("bad", n.m > 0);
}

/* ---------- flow ---------- */
function afterChange(userMove) {
  const lv = HK.level(G.level); if (G.level > 1) view && view.setLayout(G.counts, HK.takt(lv.net, lv.demand));
  if (userMove) { G.sim = null; G.state = "plan"; view && view.setRun(null, 0); }
  renderOps(); hud(); planSay();
}
function setLevel(n) {
  G.level = n; G.sim = null; G.clock = 0; G.state = "plan"; G.picked = null; const lv = HK.level(n); G.counts = lv.counts ? lv.counts.slice() : [2, 3, 2, 2];
  renderLevels(); const tk = HK.takt(lv.net, lv.demand);
  if (view) { view.setRun(null, 0, n === 1 ? 4.5 : tk); view.setLayout(G.counts, tk); view.showRulers(n > 1); }
  renderOps(); hud(); planSay(); placeChips();
}
function planSay() {
  const lv = HK.level(G.level);
  if (G.level === 1) {
    if (!G.picked) say("Set the pace", `The customer wants <b>${lv.demand} parts</b> this shift. After breaks the line runs <b>${lv.net} minutes</b>. Each hook is one order. How many minutes should pass between hooks?`, [2, 3, 4].map((g) => ({ label: g + " minutes", fn: () => pick(g), big: true })));
    return;
  }
  const an = HK.analyse(lv, G.counts);
  const intro = G.level === 2 ? `Each hook carries one order through all four operators and moves on every <b>${f1(an.takt)} minutes</b>. Pass steps between neighbouring operators until every stack is under the teal takt line, then press Run.` : `Orders go up: the customer now wants <b>${lv.demand} parts</b>. Takt is ${lv.net} ÷ ${lv.demand} = <b>${f1(an.takt)} minutes</b>, so the hooks move on faster. This layout was set up for the old pace. Re-balance the steps, then press Run.`;
  if (G.state === "plan") say(G.level === 2 ? "Catch every hook" : "Orders go up", intro, [{ label: "Run the shift", pri: true, big: true, fn: run }]);
}
function pick(g) {
  const lv = HK.level(1), r = HK.paceCheck(lv, g); G.picked = g; hud(); view && view.setRun(null, 0, g);
  if (r.ok) {
    G.done[1] = true; save(); renderLevels(); $("#hk-n-takt").textContent = "3.0 min";
    say("Right: 3 minutes", `${lv.net} minutes ÷ ${lv.demand} parts = <b>${r.takt} minutes</b> per part. That is takt time. It comes from demand and available time, nothing else. At this pace exactly ${r.passes} hooks pass in the shift, one for each order.`, [{ label: "Next level: catch every hook", pri: true, big: true, fn: () => setLevel(2) }], "ok");
  } else if (r.extra) say("Too fast", `At ${g} minutes, ${r.passes} hooks pass in the shift. The customer only wants ${lv.demand}, so you would build <b>${r.extra} parts nobody ordered</b>. Takt = ${lv.net} ÷ ${lv.demand}. Watch the hooks, then pick again.`, [2, 3, 4].map((x) => ({ label: x + " minutes", fn: () => pick(x), big: true })), "bad");
  else say("Too slow", `At ${g} minutes, only ${r.passes} hooks pass in the shift. The customer wants ${lv.demand}, so <b>${r.short} orders would never be filled</b>. Takt = ${lv.net} ÷ ${lv.demand}. Watch the hooks, then pick again.`, [2, 3, 4].map((x) => ({ label: x + " minutes", fn: () => pick(x), big: true })), "bad");
}
function run() {
  const lv = HK.level(G.level); G.sim = HK.simulate(lv, G.counts); G.clock = 0; G.state = "running"; view && view.setRun(G.sim, 0);
  renderOps(); hud(); runSay();
}
function runSay() {
  say("Running the shift", `Each hook carries one plate through all four operators to the finish line. A part that reaches the finish line with a step missing is set aside as a missed order. A complete part goes to the pallet and onto a truck.`, [{ label: G.speed > 1 ? "Normal speed" : "Faster", fn: () => { G.speed = G.speed > 1 ? 1 : 2; runSay(); } }, { label: "Stop", fn: () => { G.sim = null; G.state = "plan"; view && view.setRun(null, 0); renderOps(); hud(); planSay(); } }]);
}
function finish() {
  G.state = "done"; const lv = HK.level(G.level), s = G.sim, an = HK.analyse(lv, G.counts), slow = an.times.indexOf(an.cycle) + 1; renderOps(); hud();
  if (s.perfect) {
    G.done[G.level] = true; save(); renderLevels();
    const why = G.level === 2 ? `The slowest operator needs ${f1(an.cycle)} minutes, under the ${f1(an.takt)} takt. Takt did not change when you moved work: demand sets it. The slowest operator sets how fast the line can go.` : `Every operator needs ${f1(an.cycle)} minutes, exactly the takt, so there is no spare time. Only one way of sharing the steps works at this pace.`;
    say(`All ${s.N} orders caught`, why, G.level < 3 ? [{ label: "Next level: orders go up", pri: true, big: true, fn: () => setLevel(3) }, { label: "Run again", fn: replay }] : [{ label: "What I learned", pri: true, big: true, fn: () => $("#hk-doned").showModal() }, { label: "Run again", fn: replay }], "ok");
    if (G.level === 3) setTimeout(() => $("#hk-doned").showModal && $("#hk-doned").showModal(), 900);
  } else {
    say(`Missed ${s.missed} of ${s.N} orders`, `Operator ${slow} needs <b>${f1(an.cycle)} minutes</b> per part, but each hook spends only ${f1(an.takt)} at a station. The line keeps moving, so every part leaves Operator ${slow} without ${s.missing.map((id) => HK.TASKS.find((q) => q.id === id).name.toLowerCase()).join(" and ")} and reaches the finish line incomplete. Some plants stop the line instead. Move work away from Operator ${slow} and try again.`, [{ label: "Try again", pri: true, big: true, fn: replay }], "bad");
  }
}
function replay() { G.sim = null; G.state = "plan"; G.clock = 0; view && view.setRun(null, 0); renderOps(); hud(); planSay(); }

/* ---------- loop ---------- */
let last = performance.now();
function loop(now) {
  const dt = Math.min(0.1, (now - last) / 1000); last = now;
  if (G.state === "running" && G.sim) { G.clock = Math.min(G.sim.end + TAIL, G.clock + dt * RATE * G.speed); view && view.setRun(G.sim, G.clock); hud(); if (G.clock >= G.sim.end + TAIL) { G.tail = (G.tail || 0) + dt; if (!view || view.shippingIdle() || G.tail > 150) { G.tail = 0; finish(); } } }
  if (view) { view.tick(now); placeChips(); loop.n = (loop.n || 0) + 1; if (loop.n % 30 === 0) placeOps(); }
  requestAnimationFrame(loop);
}

/* ---------- dialogs and buttons ---------- */
$("#hk-help").addEventListener("click", () => $("#hk-helpd").showModal());
$$("[data-close]").forEach((b) => b.addEventListener("click", () => b.closest("dialog").close()));
$("#hk-again").addEventListener("click", () => { $("#hk-doned").close(); G.done = {}; save(); setLevel(1); });
$("#hk-start-over").addEventListener("click", () => { G.done = {}; save(); setLevel(1); });
$("#hk-home").addEventListener("click", () => view && view.home());
window.addEventListener("resize", () => { placeOps(); });
renderLevels(); setLevel(1); requestAnimationFrame(loop);
window.TTGame = { G, HK, view, setLevel, run, pick, pass: (i, d) => { const c = HK.pass(G.counts, i, d); if (c) { G.counts = c; afterChange(true); } return !!c; }, finishNow: () => { if (G.sim) { G.clock = G.sim.end + TAIL; view && view.setRun(G.sim, G.clock); finish(); } } };
