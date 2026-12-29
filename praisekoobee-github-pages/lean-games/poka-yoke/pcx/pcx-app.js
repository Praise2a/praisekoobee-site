/* Poka-Yoke: Prevent the Mistake. Game flow, interface and replay. Rules live in pcx-engine.js; the plant is drawn by pcx-scene.js. */
import * as THREE from "three";
import { addLife } from "./pcx-life.js?v=3";
import { bracketGeometry } from "./pcx-detail.js?v=3";
import { createScene, ST_X, BELT, STATIONS, box, mat, ctex } from "./pcx-scene.js?v=3";

const E = window.PCX, $ = (id) => document.getElementById(id), REDUCED = matchMedia("(prefers-reduced-motion: reduce)").matches;
const S3 = createScene($("pcx-stage"), $("pcx-canvas"), $("pcx-nogl")), { scene, camera, controls, renderer, stationG, people, unitPool, unitPoolB, pickables, makeDevice } = S3; camera.layers.enableAll();
const SAVE = "pcx-progress-v1"; let saved = { best: 0, done: false }; try { saved = JSON.parse(localStorage.getItem(SAVE)) || saved; } catch (e) { }
const persist = () => { try { localStorage.setItem(SAVE, JSON.stringify(saved)); } catch (e) { } };
const $$ = (sel, el) => [...(el || document).querySelectorAll(sel)];
const money = (n) => "$" + Math.round(n).toLocaleString("en-US");

/* ---------- labels over the scene ---------- */
const lay = $("pcx-labels"), tmp = new THREE.Vector3(), flo = [], tags = [];
function flag(text, kind, pos, life) { const el = document.createElement("div"); el.className = "pcx-f " + kind; el.textContent = text; lay.appendChild(el); flo.push({ el, pos: pos.clone(), born: performance.now(), life: life || 2400 }); while (flo.length > 5) flo.shift().el.remove(); }
function tag(text, pos) { const el = document.createElement("div"); el.className = "pcx-tag"; el.textContent = text; lay.appendChild(el); tags.push({ el, pos: pos.clone() }); }
function clearTags() { tags.splice(0).forEach((t) => t.el.remove()); }
function proj(el, v, w, h, pad) { tmp.copy(v).project(camera); el.style.transform = "translate(" + Math.max(pad, Math.min(w - pad, (tmp.x * 0.5 + 0.5) * w)) + "px," + ((-tmp.y * 0.5 + 0.5) * h) + "px) translate(-50%,-100%)"; el.style.display = tmp.z > 1 ? "none" : ""; }
function labelsFrame(now) { const w = $("pcx-stage").clientWidth, h = $("pcx-stage").clientHeight; tags.forEach((t) => proj(t.el, t.pos, w, h, 50)); for (let i = flo.length - 1; i >= 0; i--) { const f = flo[i], a = (now - f.born) / f.life; if (a > 1) { f.el.remove(); flo.splice(i, 1); continue; } tmp.copy(f.pos); tmp.y += a * 0.5; proj(f.el, tmp, w, h, 90); f.el.style.opacity = a < 0.85 ? 1 : (1 - a) / 0.15; } }
const stPos = (i, y, z) => new THREE.Vector3(ST_X[i - 1], y == null ? 3 : y, z == null ? 0.3 : z);

/* ---------- tweens and camera ---------- */
const tweens = [];
function tw(obj, to, ms, cb) { const from = {}; Object.keys(to).forEach((k) => { from[k] = k === "ry" ? obj.rotation.y : obj.position[k]; }); tweens.push({ obj, from, to, t0: performance.now(), ms: REDUCED ? 1 : ms, cb }); }
const mv = (obj, to, ms) => new Promise((r) => tw(obj, to, ms, r)); const wait = (ms) => new Promise((r) => setTimeout(r, REDUCED ? 1 : ms));
function stepTw(now) { for (let i = tweens.length - 1; i >= 0; i--) { const t = tweens[i], k = Math.min(1, (now - t.t0) / t.ms), e = 1 - Math.pow(1 - k, 3); Object.keys(t.to).forEach((a) => { const v = t.from[a] + (t.to[a] - t.from[a]) * e; if (a === "ry") t.obj.rotation.y = v; else t.obj.position[a] = v; }); if (k >= 1) { tweens.splice(i, 1); if (t.cb) t.cb(); } } }
let camAnim = null;
function view(kind, st) {
  const a = camera.aspect || 1.9, tanH = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * a; let tg, ps;
  if (kind === "overview") { const d = Math.max(23, 22 / tanH); tg = new THREE.Vector3(2.5, 2.2, -0.8); ps = new THREE.Vector3(2.5+d*.27, 2.2+d*.52, -0.8+d*.83); }
  else { const x=ST_X[st-1], d=Math.max(7.8,4.6/tanH,3.4/Math.tan(THREE.MathUtils.degToRad(camera.fov/2)));tg=new THREE.Vector3(x+.05,1.43,-.2);ps=new THREE.Vector3(x-d*.30,1.4+d*.40,-.2+d*.92); }
  camAnim = { t0: performance.now(), ms: REDUCED ? 1 : 900, p0: camera.position.clone(), t0v: controls ? controls.target.clone() : tg, p1: ps, t1: tg };
  $$(".pcx-tb button[data-st]").forEach((b) => b.setAttribute("aria-pressed", String(kind !== "overview" && +b.dataset.st === st)));
}
function camStep(now) { if (!camAnim) return; const k = Math.min(1, (now - camAnim.t0) / camAnim.ms), e = 1 - Math.pow(1 - k, 3); camera.position.lerpVectors(camAnim.p0, camAnim.p1, e); if (controls) { controls.target.lerpVectors(camAnim.t0v, camAnim.t1, e); } else camera.lookAt(camAnim.t1); if (k >= 1) camAnim = null; }

/* ---------- state ---------- */
const CH = ["c1", "c2", "c3", "c4"], STAGES = ["intro", "c1", "c2", "c3", "c4", "final", "done"];
let G = null;
function fresh() { return { stage: "intro", slide: 0, pts: { c1: null, c2: null, c3: null, c4: null, final: null }, c: {}, f: { seen: {}, picks: {}, base: null, after: null, wrong: 0, runs: 0 }, running: false, concept: {}, done: {} }; }
const newC = () => ({ phase: "identify", picked: null, wrong: 0, sawError: false, tested: {}, result: null, config: ["secure", "verify", "position"], before: null, done: false });
let installed = [];     // {id, st, d}
let comp = null, plainFix = null, comp1 = { back: false, busy: false };

/* ---------- board ---------- */
const bd = { gen: 0, prev: 0, det: 0, def: 0, esc: 0, cost: 0 };
function board(v) { Object.assign(bd, v || {}); $("pcx-n-gen").textContent = bd.gen; $("pcx-n-prev").textContent = bd.prev; $("pcx-n-det").textContent = bd.det; $("pcx-n-def").textContent = bd.def; $("pcx-n-esc").textContent = bd.esc; $("pcx-n-cost").textContent = money(bd.cost); }
function chart(before, after, title) {
  const el = $("pcx-chart"); if (!before || !after) { el.innerHTML = "<h4>" + (title || "Before and after the device") + '</h4><p class="pcx-muted">Run the process without and with a device and the two results appear side by side here.</p>'; return; }
  const rows = [["Errors generated", "generated"], ["Prevented", "prevented"], ["Detected and held", "detected"], ["Defects escaped", "escaped"]], mx = Math.max(1, before.tally.generated, after.tally.generated);
  const bar = (v, c) => '<span class="pcx-bb"><i class="' + c + '" style="width:' + Math.max(v ? 6 : 0, v / mx * 100) + '%">' + v + "</i></span>";
  el.innerHTML = "<h4>" + (title || "Before and after the device") + '</h4><div class="pcx-cg">' + rows.map((r) => '<span class="pcx-cl">' + r[0] + "</span>" + '<span class="pcx-pair">' + bar(before.tally[r[1]], "b") + bar(after.tally[r[1]], r[1] === "escaped" ? (after.tally.escaped ? "r" : "g") : "g") + "</span>").join("") + '</div><div class="pcx-key"><span><i class="b"></i>Before: no device</span><span><i class="g"></i>After</span></div>';
}

/* ---------- devices in the plant ---------- */
function install(id, st) {
  const d = makeDevice(id); stationG[st - 1].add(d.group); d.group.scale.setScalar(0.01); const t0 = performance.now(); (function grow() { const k = Math.min(1, (performance.now() - t0) / 400); d.group.scale.setScalar(Math.max(0.01, k)); if (k < 1) requestAnimationFrame(grow); })();
  installed.push({ id, st, d }); showDevice(d,"ready");d.group.traverse(o=>{if(o.isMesh){o.userData.info={name:E.DEVICES[id].name,text:E.DEVICES[id].how};pickables.push(o);}}); if (id === "keyed" && plainFix) plainFix.visible = false; if (d.tag) tag(d.tag, new THREE.Vector3(ST_X[st - 1] + (id === "label_gate" ? 1.6 : 0.4), id === "label_gate" ? 3.3 : 3.2, 0.9)); return d;
}
function uninstall() { installed.forEach(i=>{i.d.group.traverse(o=>{const k=pickables.indexOf(o);if(k>=0)pickables.splice(k,1);if(o.isMesh){o.geometry.dispose();if(o.material?.map){o.material.map.dispose();o.material.dispose();}}});if(i.d.group.parent)i.d.group.parent.remove(i.d.group);}); installed = []; if (plainFix) plainFix.visible = true; clearTags(); }
function setupBench() {
  // plain fixture and the bracket at station 1
  const g = stationG[0]; if (!comp) {
    plainFix = new THREE.Group(); box(plainFix, 1.7, 0.16, 1.2, 0, 1.08, 0.3, mat(0x3f4a54, 0.5, 0.6)); box(plainFix, 1.4, 0.05, 0.9, 0, 1.18, 0.3, mat(0x1d232a, 0.7)); g.add(plainFix);
    comp = new THREE.Group(); const bracket=new THREE.Mesh(bracketGeometry(),mat(0xbfc8ca,.34,.76));bracket.castShadow=true;bracket.receiveShadow=true;comp.add(bracket);box(comp,.20,.018,.26,-.65,.087,0,mat(0xd9ac41,.55,.28)); const arr = new THREE.Mesh(new THREE.PlaneGeometry(0.6, 0.3), new THREE.MeshBasicMaterial({ map: ctex(128, 64, (c, w, h) => { c.fillStyle = "#fff"; c.fillRect(0, 0, w, h); c.fillStyle = "#111"; c.font = "700 30px Arial"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText("<- TAB", w / 2, h / 2 + 2); }) })); arr.rotation.x = -Math.PI / 2; arr.position.set(0.15, 0.1, 0); comp.add(arr); g.add(comp); comp.userData.info = { name: "Bracket", text: "The tab must be on the left. Installed the other way round, the assembly is nonconforming." }; comp.children.forEach((c) => { c.userData.info = comp.userData.info; pickables.push(c); });
  }
  comp.visible = true; plainFix.visible = true; comp.position.set(-1.35, 1.2, 0.5); comp.rotation.y = 0; comp1 = { back: false, busy: false };
}
function hideBench() { if (comp) comp.visible = false; if (plainFix) plainFix.visible = false; }
const home = new THREE.Vector3(-1.35, 1.2, 0.5);
async function rotateComp() { if (comp1.busy) return; comp1.busy = true; comp1.back = !comp1.back; await mv(comp, { ry: comp1.back ? Math.PI : 0 }, 500); comp1.busy = false; render(); }
async function insertComp() {
  if (comp1.busy) return; const C = G.c.c1, keyed = installed.some((i) => i.id === "keyed"); comp1.busy = true; G.running = true; render();
  await mv(comp, { x: 0, y: 2.1, z: 0.3 }, 500);
  if (keyed && comp1.back) { await mv(comp, { y: 1.53 }, 300); flag("Blocked: it will not go in backward", "ok", stPos(1, 3.2)); await mv(comp, { y: 1.75 }, 200); await mv(comp, { y: 1.53 }, 200); await wait(250); say("The keyed fixture refused the backward bracket. The error was prevented, not just noticed.", "ok"); C.manualBlocked = true; await mv(comp, { x: home.x, y: 2.0, z: home.z }, 450); await mv(comp, { y: home.y }, 250); }
  else { await mv(comp, { y: 1.28 }, 300); await wait(400); if (comp1.back) { flag("Installed backward: defect", "bad", stPos(1, 3.2)); C.sawError = true; say(keyed ? "" : "Nothing stopped it: the bracket went in backward. This is the error. The defect follows if it goes downstream.", "bad"); } else { flag("Installed correctly", "ok", stPos(1, 3.2)); say("Correct orientation. The risk is the next time someone is rushed or tired.", ""); }
    await wait(700); await mv(comp, { x: home.x, y: 2.0, z: home.z }, 450); await mv(comp, { y: home.y }, 250); }
  comp.rotation.y = 0; comp1.back = false; comp1.busy = false; G.running = false; render();
}

/* ---------- run the process ---------- */
const X0 = -16.5, SPEED = 6.5; let run = null;
function play(plan, units, seed, opt) {
  opt = opt || {}; const res = E.simulate(units, plan, seed); const SP = units > 45 ? 0.16 : 0.2; const tin = (u) => 0.5 + u * SP, tAt = (u, st) => tin(u) + (ST_X[st - 1] - X0) / SPEED, tEnd = (u) => tin(u) + (BELT.x1 - 1 - X0) / SPEED;
  const evs = res.events.map((e) => ({ ...e, t: tAt(e.u, E.ERRORS[e.err].station) + 0.04, st: E.ERRORS[e.err].station })).sort((a, b) => a.t - b.t);
  const byU = {}; evs.forEach((e) => { (byU[e.u] = byU[e.u] || []).push(e); });
  const stopsDev = plan.some((p) => p.dev && E.DEVICES[p.dev].stops);
  const total = tEnd(units - 1) + 1.2; board({ gen: 0, prev: 0, det: 0, def: 0, esc: 0, cost: 0 }); const defU = new Set(), escU = new Set();
  installed.forEach(x=>{x.d.manualUntil=0;showDevice(x.d,"ready");});G.running = true; $("pcx-skip").hidden = false; render();
  return new Promise((resolve) => {
    run = { t: 0, total, evs, fired: 0, byU, res, tin, done: false, resolve, defU, escU, plan, units, stopsDev, opt, SP };
    if (opt.cmp) { const rb = E.simulate(units, opt.cmp, seed), eb = rb.events.map((e) => ({ ...e, t: tAt(e.u, E.ERRORS[e.err].station) + 0.04, st: E.ERRORS[e.err].station })), bu = {}; eb.forEach((e) => { (bu[e.u] = bu[e.u] || []).push(e); }); run.cmpB = { byU: bu }; }
    unitPool.concat(unitPoolB).forEach((m) => { m.visible = false; m.material.color.set(0xc5cbd0); m.userData.gone = false; m.position.z = BELT.z; });
  });
}
function fire(e, quiet) {
  const dv = run.plan.find((p) => p.err === e.err), dev = dv && dv.dev ? E.DEVICES[dv.dev] : null, I = installed.find((i) => i.d.id === (dv && dv.dev));
  if (e.type === "prevented") { bd.gen++; bd.prev++; if (!quiet) { flag("Prevented: " + E.ERRORS[e.err].short, "ok", stPos(e.st, 3.3)); if (I && I.d.ghost) bounce(I.d); } }
  else if (e.type === "detected") { bd.gen++; bd.det++; bd.cost += E.COST.rework + (dev && dev.stops ? E.COST.stop : 0); run.defU.add(e.u); if (!quiet) { flag(dev && dev.kind === "W" ? "Warning heeded: corrected" : "Detected: held for rework", "warn", stPos(e.st, 3.3));  } }
  else { bd.gen++; bd.esc += 0; run.defU.add(e.u); run.escU.add(e.u); bd.cost += E.COST.escape; if (!quiet) flag(e.warned ? "Warned, but it went on" : "Not stopped: " + E.ERRORS[e.err].short, "bad", stPos(e.st, 3.3)); }
  bd.def = run.defU.size; bd.esc = run.escU.size; board();
}
function lamp(d,mode){
  if(!d.light)return;let ls=d.light.userData.lenses;
  if(ls)ls.forEach((m,k)=>m.material.emissiveIntensity=k===mode?1.35:.035);
  else {let c=[0x27ac67,0xe8a21a,0xd84937][mode];d.light.material.color.setHex(c);d.light.material.emissive.setHex(c);}
}
function showDevice(d,status){
  // status = ready, pass, hold, blocked or warning, based on actual challenge/run result.
  d.status=status;const bad=status==="hold"||status==="blocked",warning=status==="warning";
  lamp(d,bad?2:warning?1:0);
  if(d.id==="counter"){const n=status==="ready"?0:bad?3:4;d.setScreen?.(n+" / 4"+(bad?"  HOLD":""),bad);d.bolts?.forEach((b,i)=>b.visible=i<n);}
  if(d.id==="seq"){
    d.leds?.forEach((l,k)=>{let c=status==="ready"?0x637078:bad&&k===2?0xd84937:0x30c98c;l.material.color.setHex(c);l.material.emissive.setHex(c);l.material.emissiveIntensity=status==="ready"?.1:.95;});
    if(d.bar)d.bar.position.y=bad?1.38:1.76;
  }
  if(d.id==="label_gate"){
    d.gateTarget=bad?1.43:2.0;d.setScreen?.(status==="ready"?"AWAIT SCAN":bad?"MISMATCH · HOLD":"MATCH · RELEASE",bad);
    if(d.laser)d.laser.material.color.setHex(bad?0xff6953:0x49d4b4);
  }
  if(d.sample){d.sample.visible=!!d.manualUntil&&performance.now()<d.manualUntil&&status!=="ready";d.sample.position.x=(bad||warning)?1.06:1.90;d.sample.userData.setLabel?.(bad||warning?"ORD B":"ORD A",bad||warning);}
}
function updateDeviceDisplays(){
  for(const I of installed){
    let d=I.d;
    if(run&&run.done!==true){
      const t=run.t,at=.5+(ST_X[I.st-1]-X0)/SPEED,i=Math.min(run.units-1,Math.floor((t-at)/run.SP));
      let relevant=null;if(i>=0){
        // Keep an abnormal outcome visible while the physical hold/rework action takes place.
        for(let u=i;u>=Math.max(0,i-5);u--){const ev=(run.byU[u]||[]).find(q=>q.st===I.st&&q.t<=t&&t-q.t<=.75);if(ev){relevant=ev;break;}}
      }
      let status=i<0?"ready":relevant?relevant.type==="prevented"?"blocked":relevant.warned?"warning":relevant.type==="detected"?"hold":"warning":"pass";
      if(d.status!==status)showDevice(d,status);
    }else if(!d.manualUntil||performance.now()>d.manualUntil){if(d.status!=="ready")showDevice(d,"ready");}
    if(d.gate)d.gate.position.y=REDUCED?(d.gateTarget??2):d.gate.position.y+((d.gateTarget??2)-d.gate.position.y)*.22;
  }
}
function bounce(d) { if (!d.ghostBounce) { d.ghostBounce = true; setTimeout(() => { d.ghostBounce = false; }, 600); } }
function place(units, tin, byU, pool, t) {
  for (let u = 0; u < units; u++) {
    const m = pool[u], x = X0 + (t - tin(u)) * SPEED; if (x < X0 - 0.2 || x > BELT.x1 + 0.2) { m.visible = false; continue; }
    let z = BELT.z, col = 0xc5cbd0, hide = false, xx = x, yy = BELT.y+.24; (byU[u] || []).forEach((e) => { if (t >= e.t) { if (e.type === "escaped") col = 0xd9402e; if (e.type === "detected") { col = 0xe8a21a; const age=t-e.t,k=Math.min(1,Math.max(0,(age-.18)/.70)); z=BELT.z-1.3*k; xx=ST_X[e.st-1]+2.45*Math.min(1,age/.88); yy=BELT.y+.24-.18*k; if(age>1.40)hide=true; } } });
    m.visible = !hide; m.position.set(xx, yy, z); m.material.color.set(col);
  }
}
function frameRun(now, dt) {
  if (!run || run.done) return; run.t += dt * (run.opt.skip ? 40 : 1);
  const t = run.t; while (run.fired < run.evs.length && run.evs[run.fired].t <= t) { fire(run.evs[run.fired], run.opt.skip || run.opt.quiet); run.fired++; }
  place(run.units, run.tin, run.byU, unitPool, t); if (run.cmpB) place(run.units, run.tin, run.cmpB.byU, unitPoolB, t);
  if (t > run.total) endRun();
}
function endRun() {
  const r = run; r.done = true; run = null; const R = r.res; $("pcx-skip").hidden = true; G.running = false; board({ gen: R.tally.generated, prev: R.tally.prevented, det: R.tally.detected, def: R.defectiveUnits, esc: R.escapedUnits, cost: R.qualityCost });
  unitPool.concat(unitPoolB).forEach((m) => { if (!r.opt.keep) m.visible = false; }); r.resolve(R); render();
}
$("pcx-skip").addEventListener("click", () => { if (run) run.opt.skip = true; });

/* ---------- panel helpers ---------- */
const out = $("pcx-out"); function say(t, k) { out.textContent = t || ""; out.className = "pcx-out" + (k ? " " + k : ""); out.hidden = !t; }
const STEP_NAMES = ["Learn", "Identify", "Select", "Install", "Test", "Result"];
function steps(i) { $("pcx-steps").innerHTML = STEP_NAMES.map((n, k) => '<li class="' + (k < i ? "done" : k === i ? "on" : "") + '"' + (k === i ? ' aria-current="step"' : "") + ">" + n + "</li>").join(""); }
const btn = (label, act, arg, cls, dis) => '<button type="button" class="pcx-b ' + (cls || "") + '" data-act="' + act + '"' + (arg != null ? ' data-arg="' + arg + '"' : "") + (dis ? " disabled" : "") + ">" + label + "</button>";
const optCard = (id, on, arg, act) => { const d = E.DEVICES[id]; return '<button type="button" class="pcx-opt' + (on ? " on" : "") + '" data-act="' + (act || "pick") + '" data-arg="' + id + '" aria-pressed="' + on + '"><b>' + d.name + "</b><small>" + d.how + "</small>" + (arg ? "<em>" + money(d.cost) + "</em>" : "") + "</button>"; };

/* ---------- content ---------- */
const SLIDES = [
  { h: "What is poka-yoke?", p: "<b>Poka-yoke means mistake-proofing.</b> It involves designing processes so that errors are prevented or detected before they result in defective products. An error is the mistake; a defect is the nonconforming product that results when the error gets through.", l: [["Prevention", "Stop the mistake from occurring."], ["Detection", "Identify the mistake before the defect progresses downstream."]] },
  { h: "Three commonly taught methods", p: "", l: [["Contact method", "Detects or prevents errors using physical characteristics such as shape or position."], ["Fixed-value method", "Verifies that a required number of actions or components is completed."], ["Motion-step method", "Verifies that required process steps are performed in the correct sequence."]] },
  { h: "Warning type or control type", p: "", l: [["Warning type", "Alerts an operator to an abnormal condition."], ["Control type", "Prevents or stops incorrect processing."]], note: "These classifications describe different dimensions of error-proofing and can overlap. A keyed fixture is a contact method and a control. A fastener counter is a fixed-value method that can warn or control." }
];
const WHY = {
  label_warn: "A label only works if the operator reads it and acts on it. It is a warning, not a control. The bracket can still go in backward.",
  checklist: "A checklist finds errors after they are made, and people miss some. Detecting is better than nothing, but the error still happens and has to be reworked.",
  rack: "Storage space does not check anything. Nothing about the process changed, so the same errors happened.",
  fast_belt: "Going faster did not check anything and made rushed errors more likely. It is not an error-proofing device.",
  big_batch: "A bigger batch does not verify the sequence. It lets a skipped step repeat many times before anyone sees it.",
  fast_mach: "More speed leaves less time to verify. It made the skipped step more likely and detects nothing.",
  label_light: "A warning light tells the operator, who can still release the product. When the operator is busy, some warnings are not acted on."
};
const EXPL = {
  c1: ["Contact method", "The fixture's shape decides what fits. The backward bracket physically cannot go in, so the error is prevented, not just noticed. It is a contact method and a control type. Limit: it protects only this one error, and a worn or wrong fixture still needs checking."],
  c2: ["Fixed-value method", "The system counts the required actions: four fasteners. A unit with three is held, so the incomplete assembly cannot be released. The error still happens, so it is detection with containment, and the held unit is reworked. Limit: counting checks quantity, not torque or fastener type."],
  c3: ["Motion-step method", "Each step is confirmed by a sensor, and the next step stays locked until the one before it is done. The verification step cannot be skipped, so the error is prevented. Limit: it only protects the sequence you configured, so a wrong configuration stops good work."],
  c4: ["Warning versus control", "A warning alerts a person, and in the test the operator acted on only about half of them. A control blocks release until the label is corrected, so nothing escaped. The price is held units and line stops. Use a control where an escape is costly."]
};
const TXT = {
  c1: { st: 1, scenario: "At Component assembly, a bracket can be installed backward. A backward bracket makes the assembly nonconforming.", identify: "Rotate the bracket, then insert it backward on purpose. See whether anything stops you." },
  c2: { st: 2, scenario: "A product needs four fasteners. Occasionally an operator installs only three.", identify: "Watch the line with no device and see what reaches the customer." },
  c3: { st: 3, scenario: "Three operations are needed: 1 position the component, 2 secure it, 3 verify the assembly. Sometimes verification is skipped.", identify: "Watch the line with no device and see what reaches the customer." },
  c4: { st: 5, scenario: "A product with an incorrect label approaches the packaging station.", identify: "Watch the line with no device, then test both options and choose." }
};
const REAL_CASE = {
  c1:["Automotive/industrial assembly","A handed pump or actuator bracket fits on only one side. Use an asymmetric nest, deliberately challenge a reversed part, then check a conforming part. A worn key or swapped fixture can defeat it."],
  c2:["Powered fastening station","A four-bolt assembly uses a nutrunner with a completed-fastening count. The release signal must remain inhibited at three. A count alone does not verify torque, screw type or thread condition."],
  c3:["Guarded assembly or machining cell","A position sensor, clamp confirmation and verified completion signal are checked in sequence. Try skipping verification and then perform the normal cycle. Real machine safeguarding requires independent, qualified safety validation."],
  c4:["Order verification at packaging","Scan the product identifier and its shipping label against the active order. A mismatch calls for segregation and authorized correction. Verify a correct label releases and an incorrect one does not."]
};
function realCase(id){const v=REAL_CASE[id];return '<details class="pcx-fieldcase"><summary>Real-life application · '+v[0]+'</summary><p>'+v[1]+'</p></details>';}
const resultLine = (R) => "Of " + R.tally.generated + " errors made by the operator: " + R.tally.prevented + " prevented, " + R.tally.detected + " detected, " + R.tally.escaped + " escaped to the customer.";

/* ---------- render ---------- */
let lastKey = "";
function render() {
  const s = G.stage, P = $("pcx-body"); const k = s + ":" + (G.f && G.f.after ? "r" : "") ; if (k !== lastKey) { lastKey = k; const sd = document.querySelector(".pcx-side"); if (sd) sd.scrollTop = 0; } $$(".pcx-dots button").forEach((b) => { b.classList.toggle("on", b.dataset.st === s); b.classList.toggle("done", !!G.done && G.done[b.dataset.st]); });
  $("pcx-score").textContent = Object.values(G.pts).reduce((a, v) => a + (v || 0), 0);
  $("pcx-card").hidden = true; $("pcx-next").hidden = true; $("pcx-next").disabled = false; $("pcx-next").textContent = "Next";
  if (s === "intro") return renderIntro(P);
  if (s === "final") return renderFinal(P);
  if (s === "done") return renderDone(P);
  renderChallenge(P, s);
}
function renderIntro(P) {
  const sl = SLIDES[G.slide]; steps(0); $("pcx-title").textContent = sl.h; $("pcx-scn").innerHTML = sl.p || "";
  P.innerHTML = '<dl class="pcx-dl">' + sl.l.map((x) => "<dt>" + x[0] + "</dt><dd>" + x[1] + "</dd>").join("") + "</dl>" + (sl.note ? '<p class="pcx-note">' + sl.note + "</p>" : "") + '<p class="pcx-small">Tip: click any machine in the plant to learn what it does. Drag to rotate, scroll to zoom.</p>';
  $("pcx-acts").innerHTML = (G.slide > 0 ? btn("Back", "slide", G.slide - 1) : "") + (G.slide < SLIDES.length - 1 ? btn("Next: " + SLIDES[G.slide + 1].h, "slide", G.slide + 1, "go") : btn("Start challenge 1", "start", null, "go")); say("");
}
function renderChallenge(P, id) {
  const T = TXT[id], C = G.c[id] || (G.c[id] = newC()), def = E.CHALLENGES[id], busy = G.running;
  $("pcx-title").textContent = ({ c1: "Challenge 1: Contact method", c2: "Challenge 2: Fixed-value method", c3: "Challenge 3: Motion-step method", c4: "Challenge 4: Warning or control" })[id]; $("pcx-scn").textContent = T.scenario;
  const ph = C.phase; steps(ph === "identify" ? 1 : ph === "select" ? 2 : ph === "installed" ? 4 : ph === "tested" ? 5 : 5);
  let h = "", a = "";
  if (ph === "identify") {
    h = '<p class="pcx-task"><b>Identify the error.</b> ' + T.identify + "</p>";
    if (id === "c1") a = btn("Rotate the bracket", "rot", null, "", busy) + btn("Insert the bracket", "ins", null, "go", busy) + (C.sawError ? btn("Choose a solution", "tosel", null, "go", busy) : "") + (!C.sawError ? btn("Or watch the line", "watch", null, "", busy) : "");
    else a = btn("Watch the line, no device", "watch", null, "go", busy) + (C.before ? btn("Choose a solution", "tosel", null, "go", busy) : "");
    if (C.before && id !== "c1") h += '<p class="pcx-note">' + resultLine(C.before) + " Nothing stops the error, so every one of them reaches the customer.</p>";
  } else if (ph === "select" || ph === "installed" || ph === "tested") {
    const inst = C.picked && installed.some((i) => i.id === C.picked);
    if (id === "c4") { h = '<p class="pcx-task"><b>Test both options, then choose.</b> Option A alerts the operator. Option B blocks release until it is resolved.</p><div class="pcx-opts">' + def.options.map((o, k) => '<div class="pcx-opt2"><b>Option ' + "AB"[k] + ": " + E.DEVICES[o].name + "</b><small>" + E.DEVICES[o].how + "</small>" + btn("Test option " + "AB"[k], "t4", o, C.tested[o] ? "on" : "", busy) + "</div>").join("") + "</div>"; if (C.tested.label_light && C.tested.label_gate) { h += '<p class="pcx-task"><b>Which do you choose?</b></p>'; a = btn("Choose A: warning light", "ch4", "label_light", "", busy) + btn("Choose B: verification gate", "ch4", "label_gate", "", busy); } if (C.table) h += C.table; }
    else {
      const pick = C.picked; h = '<p class="pcx-task"><b>Select a device</b>' + (ph === "select" ? ". Pick one and install it." : ".") + '</p><div class="pcx-opts">' + def.options.filter((o) => ph === "select" || o === pick).map((o) => optCard(o, pick === o, false)).join("") + "</div>";
      if (id === "c3" && pick === "seq") h += '<div class="pcx-cfg"><b>Configure the sequence the system must enforce</b>' + [0, 1, 2].map((k) => '<label>Step ' + (k + 1) + ' <select data-cfg="' + k + '" aria-label="Step ' + (k + 1) + '"' + (ph !== "select" || busy ? " disabled" : "") + ">" + [["position", "Position the component"], ["secure", "Secure the component"], ["verify", "Verify the assembly"]].map((o) => '<option value="' + o[0] + '"' + (C.config[k] === o[0] ? " selected" : "") + ">" + o[1] + "</option>").join("") + "</select></label>").join("") + "</div>";
      if (ph === "select") a = btn("Install the selected device", "inst", null, "go", !pick || busy);
      else if (ph === "installed") a = (id === "c1" ? btn("Rotate the bracket", "rot", null, "", busy) + btn("Insert the bracket", "ins", null, "", busy) : "") + btn("Test the process", "test", null, "go", busy) + btn("Choose another device", "back", null, "", busy);
      else a = btn("Test again", "test", null, "", busy) + (C.done ? "" : btn("Choose another device", "back", null, "go", busy));
    }
  }
  h+=realCase(id);
  if(!busy&&ph!=="identify"&&installed.some(x=>["counter","seq","label_gate","label_light"].includes(x.id))){
    const I=installed.find(x=>["counter","seq","label_gate","label_light"].includes(x.id));const descriptions={counter:["Try 3 of 4 fasteners","Try all 4 fasteners"],seq:["Skip verification","Perform all three steps"],label_gate:["Try wrong label (order B)","Try correct label (order A)"],label_light:["Try wrong label (warning)","Try correct label (order A)"]};
    h+='<div class="pcx-manual"><b>Hands-on challenge test</b><p>Try a known-bad and a known-good sample before the production trial.</p><div class="pcx-acts">'+btn(descriptions[I.id][0],"manual","bad")+btn(descriptions[I.id][1],"manual","good")+"</div></div>";
  }
  P.innerHTML = h; $("pcx-acts").innerHTML = a;
  if (C.done) { $("pcx-card").hidden = false; $("pcx-card").innerHTML = "<h3>" + EXPL[id][0] + "</h3><p>" + EXPL[id][1] + "</p><p class=\"pcx-pts\">+" + G.pts[id] + " points</p>"; $("pcx-next").hidden = false; $("pcx-next").textContent = id === "c4" ? "Final challenge" : "Next challenge"; }
}
function renderFinal(P) {
  const F = G.f, Fi = E.FINAL; steps(F.after ? 5 : F.plan ? 3 : 1); $("pcx-title").textContent = "Final challenge: the whole line"; $("pcx-scn").textContent = "The line has three different error opportunities. Inspect each one, then spend a limited improvement budget on solutions that are effective and feasible.";
  const ids = Fi.errors, seen = ids.every((e) => F.seen[e]); let h = '<p class="pcx-task"><b>Identify the errors.</b> Inspect each one.</p><div class="pcx-acts">' + ids.map((e, k) => btn((F.seen[e] ? "✓ " : "") + (k + 1) + ". " + E.ERRORS[e].short + " (station " + E.ERRORS[e].station + ")", "insp", e, F.seen[e] ? "on" : "", G.running)).join("") + "</div>";
  let a = "";
  if (seen) {
    const spend = E.spend(ids.map((e) => ({ err: e, dev: F.picks[e] || null })));
    h += '<p class="pcx-task"><b>Select a solution for each error.</b> Budget <span class="pcx-bud' + (spend > Fi.budget ? " over" : "") + '">' + money(spend) + "</span> of " + money(Fi.budget) + "</p>";
    ids.forEach((e) => { h += '<div class="pcx-grp"><span class="pcx-gl">' + E.ERRORS[e].short + '</span><div class="pcx-opts">' + '<button type="button" class="pcx-opt' + (!F.picks[e] ? " on" : "") + '" data-act="pickf" data-arg="none:' + e + '" aria-pressed="' + !F.picks[e] + '"><b>No device</b><small>Accept the risk.</small><em>$0</em></button>' + Fi.options[e].map((o) => optCard(o, F.picks[e] === o, true, "pickf")).join("") + "</div></div>"; });
    a = btn(F.after ? "Run production again" : "Run production", "runf", null, "go", spend > Fi.budget || G.running) + (spend > Fi.budget ? '<span class="pcx-small">Over budget: remove a device.</span>' : "");
  }
  P.innerHTML = h; $("pcx-acts").innerHTML = a;
  if (F.after) { $("pcx-card").hidden = false; const b = F.base, af = F.after; $("pcx-card").innerHTML = "<h3>Production result</h3><p>" + resultLine(af) + " Without devices " + b.tally.escaped + " would have escaped. Score for this challenge: <b>" + G.pts.final + " of 20</b>.</p>" + (G.pts.final < 16 ? "<p>Some errors still escaped or the plan left an error unprotected. Prevention first, then detection where prevention is not feasible. You can change the plan and run again.</p>" : "<p>Effective and within budget. Prevention where a physical feature can do it, detection where it cannot.</p>"); $("pcx-next").hidden = false; $("pcx-next").textContent = "See the before and after"; }
}
function renderDone(P) {
  const F = G.f, b = F.base, af = F.after, total = Object.values(G.pts).reduce((x, v) => x + (v || 0), 0), pass = total >= E.PASS; steps(5); $("pcx-title").textContent = "POKA-YOKE CHALLENGE COMPLETE"; $("pcx-scn").innerHTML = "<b>Final score: " + total + " of 100.</b> " + (pass ? "Pass (80 needed)." : "Below the 80 needed to pass. Retry any challenge from the numbers at the top.");
  const names = { c1: "Contact method", c2: "Fixed-value method", c3: "Motion-step method", c4: "Warning vs control", final: "Final challenge" };
  const row = (k, x, y, bad) => "<tr><th scope='row'>" + k + "</th><td>" + x + "</td><td" + (bad ? "" : "") + ">" + y + "</td></tr>";
  P.innerHTML = '<table class="pcx-tbl"><caption>Score by challenge</caption>' + Object.keys(names).map((k) => "<tr><th scope='row'>" + names[k] + "</th><td>" + (G.pts[k] == null ? 0 : G.pts[k]) + " / 20</td></tr>").join("") + "</table>" +
    '<table class="pcx-tbl"><caption>The final line, before and after</caption><tr><th></th><th scope="col">Before</th><th scope="col">After</th></tr>' + row("Errors generated", b.tally.generated, af.tally.generated) + row("Errors prevented", b.tally.prevented, af.tally.prevented) + row("Errors detected", b.tally.detected, af.tally.detected) + row("Defective products", b.defectiveUnits, af.defectiveUnits) + row("Defects escaped", b.escapedUnits, af.escapedUnits) + row("Rework units", b.reworkUnits, af.reworkUnits) + row("Quality cost", money(b.qualityCost), money(af.qualityCost)) + row("Device spend", "$0", money(E.spend(E.FINAL.errors.map((e) => ({ err: e, dev: F.picks[e] || null }))))) + "</table>" +
    "<p class='pcx-note'>" + improvement(b, af) + "</p><p class='pcx-small'>Methods learned: contact, fixed-value and motion-step, warning and control, and prevention versus detection.</p>";
  $("pcx-acts").innerHTML = btn("Side by side", "replay", "s", "go", G.running) + btn("Replay before", "replay", "b", "", G.running) + btn("Replay after", "replay", "a", "", G.running) + btn("PLAY AGAIN", "again", null, "go") + btn("REVIEW CONCEPTS", "concepts") + '<a class="pcx-b" href="/lean-games/">BACK TO LEAN GAMES</a>';
  chart(b, af, "Final line: before and after");
}
function improvement(b, a) { const parts = []; parts.push("Before: " + b.tally.generated + " errors, " + b.escapedUnits + " defective units reached the customer."); parts.push("After: " + a.tally.prevented + " errors were prevented, " + a.tally.detected + " were detected and held, and " + a.escapedUnits + " defective units escaped."); parts.push("Quality cost fell from " + money(b.qualityCost) + " to " + money(a.qualityCost) + " (device spend " + money(E.spend(E.FINAL.errors.map((e) => ({ err: e, dev: G.f.picks[e] || null })))) + ")."); return parts.join(" "); }

/* ---------- actions ---------- */
function go(stage) {
  G.stage = stage; clearTags(); uninstall(); hideBench(); say(""); unitPool.forEach((m) => { m.visible = false; });
  if (stage === "intro") { view("overview"); board({ gen: 0, prev: 0, det: 0, def: 0, esc: 0, cost: 0 }); chart(); }
  else if (CH.includes(stage)) { const C = G.c[stage] || (G.c[stage] = newC()); view("st", TXT[stage].st); C.phase = C.done ? "tested" : "identify"; C.picked = null; C.result = null; C.table = null; C.tested = {}; C.before = C.before || null; if (stage === "c1") setupBench(); board({ gen: 0, prev: 0, det: 0, def: 0, esc: 0, cost: 0 }); chart(); if (C.done) C.phase = "identify", C.done = false; }
  else if (stage === "final") { view("overview"); board({ gen: 0, prev: 0, det: 0, def: 0, esc: 0, cost: 0 }); chart(); hotspots(true); }
  else { view("overview"); }
  if (stage !== "final") hotspots(false); render();
}
let spots = [];
function hotspots(on) {
  spots.forEach((s) => { s.parent && s.parent.remove(s); const k = pickables.indexOf(s); if (k >= 0) pickables.splice(k, 1); }); spots = []; if (!on) return;
  E.FINAL.errors.forEach((e) => { const st = E.ERRORS[e].station, m = new THREE.Mesh(new THREE.SphereGeometry(0.28, 16, 12), new THREE.MeshBasicMaterial({ color: 0xe0402e })); m.position.set(ST_X[st - 1] - 1.4, 1.9, 0.5); scene.add(m); m.userData.spot = e; m.userData.info = { name: "Possible error", text: E.ERRORS[e].name }; spots.push(m); pickables.push(m); tag(E.ERRORS[e].short, new THREE.Vector3(ST_X[st - 1] - 1.4, 2.6, 0.5)); });
}
async function act(a, arg) {
  const C = G.c[G.stage]; if (G.running && !["skipx"].includes(a)) return;
  if (a === "slide") { G.slide = +arg; render(); }
  else if (a === "start") go("c1");
  else if (a === "rot") await rotateComp();
  else if (a === "ins") await insertComp();
  else if (a === "tosel") { C.phase = "select"; say(""); render(); }
  else if (a === "watch") { const d = E.CHALLENGES[G.stage]; const R = await play([{ err: d.err, dev: null }], d.units, d.seed); C.before = R; C.sawError = true; say(resultLine(R) + " Nothing prevented or caught them.", "bad"); chart(); C.phase = "select"; render(); }
  else if (a === "pick") { C.picked = arg; render(); }
  else if (a === "inst") { const d = E.CHALLENGES[G.stage]; if (G.stage === "c3" && C.picked === "seq" && !E.sequenceOk(C.config)) C.badConfig = true; else C.badConfig = false; install(C.picked, d.station); C.phase = "installed"; say("Installed. Now test the process.", ""); render(); }
  else if (a === "back") { uninstall(); if (G.stage === "c1") { setupBench(); comp.visible = true; plainFix.visible = true; } C.phase = "select"; C.picked = null; say(""); render(); }
  else if(a==="manual"){
    const I=installed.find(x=>["counter","seq","label_gate","label_light"].includes(x.id));if(!I)return;
    const bad=arg==="bad",d=I.d;const badCfg=I.id==="seq"&&C?.badConfig;
    const status=badCfg?"blocked":bad?(I.id==="label_light"?"warning":I.id==="seq"?"blocked":"hold"):"pass";
    d.manualUntil=Infinity;showDevice(d,status);view("st",I.st);
    const msg=badCfg?"Wrong sequence configuration: even the approved sample cannot be released. Return to design and correct the sequence.":I.id==="counter"?(bad?"3 / 4 completed: the release interlock remains closed. Incomplete assemblies go to rework.":"4 / 4 completed: the count criterion is met and release is permitted."):I.id==="seq"?(bad?"Position and secure confirmed; verification is missing. The release interlock remains closed.":"Position → secure → verify: all three signals are confirmed."):I.id==="label_gate"?(bad?"Order B does not match product A: the gate stays lowered and prevents dispatch.":"Order A matches the actual product. The gate opens."):bad?"The warning indicator illuminates but there is no stop gate. The operator still decides whether to act.":"The correct label matches; the warning indicator is clear.";
    flag(badCfg?"Configuration rejected":status==="warning"?"Warning only":bad?"Challenge held":"Valid sample released",badCfg||status==="warning"?"warn":bad?"ok":"ok",stPos(I.st,3.05),3800);
    say(msg,status==="warning"||badCfg?"warn":"ok");
  }
  else if (a === "test") await testChallenge(G.stage, C);
  else if (a === "t4") { await test4(C, arg); }
  else if (a === "ch4") { choose4(C, arg); }
  else if (a === "insp") { G.f.seen[arg] = true; const e = E.ERRORS[arg]; view("st", e.station); flag("Error found", "bad", stPos(e.station, 3.2)); say(e.name + " at station " + e.station + ". The operator makes this on about " + Math.round(e.p * 100) + " of every 100 units (training assumption).", ""); render(); }
  else if (a === "pickf") { const e = arg.startsWith("none:") ? arg.slice(5) : E.FINAL.errors.find((x) => E.FINAL.options[x].includes(arg)); if (arg.startsWith("none:")) delete G.f.picks[e]; else G.f.picks[e] = arg; render(); }
  else if (a === "runf") await runFinal();
  else if (a === "replay" && arg === "s") { await sideBySide(); }
  else if (a === "replay") { const F = G.f; const plan = E.FINAL.errors.map((e) => ({ err: e, dev: arg === "a" ? (F.picks[e] || null) : null })); uninstall(); if (arg === "a") E.FINAL.errors.forEach((e) => F.picks[e] && install(F.picks[e], E.ERRORS[e].station)); view("overview"); flag(arg === "a" ? "After poka-yoke" : "Before poka-yoke", arg === "a" ? "ok" : "bad", new THREE.Vector3(0, 4.2, 0.5), 3000); await play(plan, E.FINAL.units, E.FINAL.seed); }
  else if (a === "again") { G = fresh(); $$(".pcx-dots button")[0].click(); }
  else if (a === "concepts") { $("pcx-concepts").showModal(); }
}
async function testChallenge(id, C) {
  const d = E.CHALLENGES[id]; let dev = C.picked; const sw = id === "c3" && dev === "seq" && C.badConfig;
  view("st", d.station); let R, base = E.simulate(d.units, [{ err: d.err, dev: null }], d.seed);
  if (sw) { await wait(500); const sres = { ...base, tally: { generated: d.units, prevented: 0, detected: d.units, escaped: 0, stops: d.units } }; flag("Every unit stopped", "bad", stPos(3, 3.3)); board({ gen: d.units, prev: 0, det: d.units, def: d.units, esc: 0, cost: d.units * (E.COST.rework + E.COST.stop) }); chart(base, sres); C.wrong++; say("The verification was set to the wrong order, so it stopped every unit, good ones included. Reconfigure it to the real order: position, secure, verify.", "bad"); C.phase = "select"; uninstall(); render(); return; }
  R = await play([{ err: d.err, dev }], d.units, d.seed); C.result = R; C.phase = "tested"; chart(base, R);
  if (dev === d.correct) { C.done = true; G.pts[id] = Math.max(G.pts[id] || 0, E.pointsFor(C.wrong)); G.done = G.done || {}; G.done[id] = true; say(resultLine(R) + " Immediate feedback: this solved it.", "ok"); }
  else { C.wrong++; say(resultLine(R) + " " + WHY[dev], "bad"); }
  render();
}
async function test4(C, dev) {
  const d = E.CHALLENGES.c4; uninstall(); install(dev, 5); view("st", 5); const base = E.simulate(d.units, [{ err: d.err, dev: null }], d.seed); const R = await play([{ err: d.err, dev }], d.units, d.seed); C.tested[dev] = R; chart(base, R);
  const rows = Object.keys(C.tested).map((k) => { const x = C.tested[k].tally; return "<tr><th scope='row'>" + E.DEVICES[k].name + "</th><td>" + x.generated + "</td><td>" + x.generated + "</td><td>" + (k === "label_gate" ? "No, held" : "Yes") + "</td><td>" + x.escaped + "</td></tr>"; }).join("");
  C.table = "<table class='pcx-tbl'><caption>What happened in each test</caption><tr><th></th><th scope='col'>Errors</th><th scope='col'>Detected or alerted</th><th scope='col'>Processing continued</th><th scope='col'>Escaped</th></tr>" + rows + "</table>";
  say(E.DEVICES[dev].name + ": " + resultLine(R), dev === "label_gate" ? "ok" : "warn"); render();
}
function choose4(C, dev) {
  if (dev === "label_gate") { C.done = true; G.pts.c4 = Math.max(G.pts.c4 || 0, E.pointsFor(C.wrong)); G.done = G.done || {}; G.done.c4 = true; say("Correct. " + resultLine(C.tested.label_gate), "ok"); }
  else { C.wrong++; say("A warning alone left " + C.tested.label_light.tally.escaped + " defects escaping, because the operator can still release the product. " + WHY.label_light + " Test the control option and choose again.", "bad"); }
  render();
}
async function runFinal() {
  const F = G.f, Fi = E.FINAL; uninstall(); Fi.errors.forEach((e) => F.picks[e] && install(F.picks[e], E.ERRORS[e].station)); view("overview");
  const plan = Fi.errors.map((e) => ({ err: e, dev: F.picks[e] || null })), base = E.simulate(Fi.units, Fi.errors.map((e) => ({ err: e, dev: null })), Fi.seed);
  const R = await play(plan, Fi.units, Fi.seed); F.base = base; F.after = R; F.runs++; G.pts.final = Math.max(G.pts.final || 0, E.finalScore(base, R)); G.done = G.done || {}; G.done.final = true; chart(base, R, "Final line: before and after"); say(resultLine(R), G.pts.final >= 16 ? "ok" : "warn"); render();
}
$("pcx-body").addEventListener("change", (e) => { const s = e.target.closest("select[data-cfg]"); if (s) { G.c[G.stage].config[+s.dataset.cfg] = s.value; } });
$("pcx-next").addEventListener("click", () => { const s = G.stage; if (s === "final") { if (G.pts.final != null) { finish(); go("done"); } } else go(STAGES[STAGES.indexOf(s) + 1]); });
function finish() { const t = Object.values(G.pts).reduce((a, v) => a + (v || 0), 0); if (t > saved.best) { saved.best = t; } saved.done = true; persist(); }
document.addEventListener("click", (e) => { const b = e.target.closest("[data-act]"); if (b && b.closest("#pcx-panel")) { if (!b.disabled) act(b.dataset.act, b.dataset.arg); } });

/* ---------- picking and toolbar ---------- */
const ray = new THREE.Raycaster(), pt = new THREE.Vector2(); let down = null;
$("pcx-canvas").addEventListener("pointerdown", (e) => { down = [e.clientX, e.clientY]; });
$("pcx-canvas").addEventListener("pointerup", (e) => {
  if (!down || Math.hypot(e.clientX - down[0], e.clientY - down[1]) > 5) return; const r = $("pcx-canvas").getBoundingClientRect(); pt.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1); ray.setFromCamera(pt, camera);
  const hit = ray.intersectObjects(pickables, false)[0]; if (!hit) return; const o = hit.object, info = o.userData.info; if (o.userData.spot && G.stage === "final") { act("insp", o.userData.spot); return; }
  if (info) { flag(info.name, "info", hit.point.clone().setY(hit.point.y + 0.8), 3600); say(info.name + ": " + info.text, ""); if (comp && (o === comp || comp.children.includes(o)) && G.stage === "c1") rotateComp(); }
});
$$(".pcx-tb button[data-st]").forEach((b) => b.addEventListener("click", () => { view("st", +b.dataset.st); const s = STATIONS[+b.dataset.st - 1]; say(s.name + ": " + s.text, ""); }));
$("pcx-reset").addEventListener("click", () => view("overview"));
const stageEl=$("pcx-stage"),fsBtn=$("pcx-fullscreen");
function updateFullView(){const yes=document.fullscreenElement===stageEl||stageEl.classList.contains("pcx-expanded");fsBtn.textContent=yes?"Exit full screen":"Full screen";fsBtn.setAttribute("aria-pressed",String(yes));S3.resize();}
fsBtn.addEventListener("click",async()=>{try{if(document.fullscreenElement===stageEl){await document.exitFullscreen();}else if(stageEl.classList.contains("pcx-expanded")){stageEl.classList.remove("pcx-expanded");updateFullView();}else if(stageEl.requestFullscreen){await stageEl.requestFullscreen();}else{stageEl.classList.add("pcx-expanded");updateFullView();}}catch{stageEl.classList.toggle("pcx-expanded");updateFullView();}});
document.addEventListener("fullscreenchange",updateFullView);
document.addEventListener("keydown",e=>{if(e.key==="Escape"&&stageEl.classList.contains("pcx-expanded")){stageEl.classList.remove("pcx-expanded");updateFullView();}});

$$(".pcx-dots button").forEach((b) => b.addEventListener("click", () => { if (G.running) return; if (b.dataset.st === "done" && !G.f.after) return; go(b.dataset.st); }));
$("pcx-help").addEventListener("click", () => $("pcx-concepts").showModal()); $("pcx-helpx").addEventListener("click", () => $("pcx-concepts").close());
$("pcx-concepts-body").innerHTML = SLIDES.map((s) => "<h3>" + s.h + "</h3><p>" + (s.p || "") + "</p><ul>" + s.l.map((x) => "<li><b>" + x[0] + ":</b> " + x[1] + "</li>").join("") + "</ul>" + (s.note ? "<p>" + s.note + "</p>" : "")).join("") + "<h3>Real factory applications</h3>" + Object.keys(REAL_CASE).map(realCase).join("");

/* ---------- loop ---------- */
let last = performance.now(), lastDraw=0,lastShadow=0; let life = null; try { life = addLife(S3, SPEED); } catch (e) { console.warn("plant activity not drawn", e); }

/* ---------- side by side: the same line with and without the devices, run at the same moment ---------- */
let cmp = false;
async function sideBySide() {
  const F = G.f, Fi = E.FINAL; uninstall(); clearTags(); Fi.errors.forEach((e) => F.picks[e] && install(F.picks[e], E.ERRORS[e].station)); clearTags();
  installed.forEach((i) => i.d.group.traverse((o) => o.layers.set(1)));
  const planA = Fi.errors.map((e) => ({ err: e, dev: F.picks[e] || null })), planB = Fi.errors.map((e) => ({ err: e, dev: null }));
  if(!renderer){say("3D comparison is unavailable on this device. The numeric before/after comparison is still available below.","");await play(planA,Fi.units,Fi.seed,{quiet:true});return;}
  cmp = true; $("pcx-cmp").hidden = false; const sz = renderer.getSize(new THREE.Vector2()); camera.aspect = (sz.x / 2) / sz.y; camera.updateProjectionMatrix(); view("overview");
  try { await play(planA, Fi.units, Fi.seed, { quiet: true, cmp: planB, keep: false }); } finally { cmp = false; $("pcx-cmp").hidden = true; S3.resize(); view("overview"); camera.layers.enableAll(); }
}
function renderFrame() {
  if (!cmp) { renderer.render(scene, camera); return; }
  const sz = renderer.getSize(new THREE.Vector2()), hw = Math.floor(sz.x / 2);const ratio=hw/Math.max(1,sz.y);if(Math.abs(camera.aspect-ratio)>.001){camera.aspect=ratio;camera.updateProjectionMatrix();} renderer.setScissorTest(true);
  renderer.setViewport(0, 0, hw, sz.y); renderer.setScissor(0, 0, hw, sz.y); camera.layers.disableAll(); camera.layers.enable(0); camera.layers.enable(2); renderer.render(scene, camera);
  renderer.setViewport(hw, 0, sz.x - hw, sz.y); renderer.setScissor(hw, 0, sz.x - hw, sz.y); camera.layers.disableAll(); camera.layers.enable(0); camera.layers.enable(1); camera.layers.enable(3); renderer.render(scene, camera);
  renderer.setScissorTest(false); renderer.setViewport(0, 0, sz.x, sz.y); camera.layers.enableAll();
}
function loop(now) {
  requestAnimationFrame(loop); const dt = Math.min(0.1, (now - last) / 1000); last = now; stepTw(now); camStep(now); frameRun(now, dt); if (life) life.update(dt,run);
  people.forEach((p,i)=>{const working=!!run||installed.some(d=>d.st===i+1&&d.d.manualUntil>now);const k=working?Math.sin(now/310+i)*.16:Math.sin(now/1150+i)*.025;
    p.userData.aL.rotation.x=.40+k;p.userData.aR.rotation.x=.40-k;
    if(p.userData.aL.userData.fore)p.userData.aL.userData.fore.rotation.x=.81+k;
    if(p.userData.aR.userData.fore)p.userData.aR.userData.fore.rotation.x=.86-k;
  });updateDeviceDisplays();
  installed.forEach((i) => { const d = i.d; if (d.ghost && comp && G.stage === "c1") { /* the fixture is passive */ } if(d.laser)d.laser.position.z=(d.laser.userData.homeZ??.55)+(run?Math.sin(now/250)*.10:0); });
  if(controls)controls.update();if(renderer&&now-lastDraw>=30){if(now-lastShadow>=100){renderer.shadowMap.needsUpdate=true;lastShadow=now;}renderFrame();lastDraw=now;}labelsFrame(now);
}
G = fresh(); requestAnimationFrame(loop); S3.resize(); go("intro"); document.documentElement.dataset.pcx = "ready";
window.PCXGame = { state: () => G, act, go, E, board: () => ({ ...bd }), view };
