/* Poka-Yoke hands-on game. Six rounds, each one concept. The player makes the mistake, then feels the device stop it.
   Every count on the plant board comes from what happened at the bench in the 3D scene. Values are illustrative. */
import * as THREE from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";

const $ = (id) => document.getElementById(id);
const REDUCED = matchMedia("(prefers-reduced-motion: reduce)").matches;
const SAVE = "ph-progress-v1";
let saved = { done: {} }; try { saved = JSON.parse(localStorage.getItem(SAVE)) || saved; } catch (e) { }
const persist = () => { try { localStorage.setItem(SAVE, JSON.stringify(saved)); } catch (e) { } };

/* ---------------- rounds: text ---------------- */
const ROUNDS = [
  { id: "ed", name: "Error or defect", title: "An error is not yet a defect", task: "Build a LEFT-hand door. Take a panel and load it into the fixture. Try the wrong-hand panel on purpose and follow the door to the customer.",
    card: ["Error and defect are different things", "The error is the slip: loading the wrong-hand panel. The defect is the nonconforming door that comes out of it. An error only turns into a defect if nothing stops it. Poka-yoke works on the error, before it becomes a defect, so nothing has to be sorted out afterwards."],
    apps: ["Left and right door panels, brackets and covers that look alike", "Wrong-variant parts picked from neighbouring bins"] },
  { id: "contact", name: "Contact method", title: "Shape decides what fits", task: "Same job, same wrong panel. Switch the keyed fixture on, then try the wrong-hand panel again.",
    card: ["Contact method (a control)", "A physical characteristic of the part, such as its shape or size, is checked by contact. Here the fixture pocket only takes the right shape, so the wrong part does not go in, the error cannot happen and nobody has to remember anything. It is a control function."],
    apps: ["Keyed connectors and asymmetric locating pins on assembly fixtures", "Go / no-go gauges and shaped nests for look-alike parts"] },
  { id: "fixed", name: "Fixed-value method", title: "The right number, every time", task: "The hinge needs 4 bolts. Install bolts, then send the door on. First try sending it with one bolt left out.",
    card: ["Fixed-value method (counting)", "The parts are counted, or weighed, to confirm the job is complete. Here exactly 4 bolts are counted out in the tray. If anything is left in the tray, a step was missed, and the door is held. The check is built into how the parts are supplied, not into the operator's memory."],
    apps: ["Counted bolt trays and kit boxes", "Torque tools that count tightened fasteners"] },
  { id: "motion", name: "Motion-step method", title: "Steps in the right order", task: "A door needs three steps: harness, latch, trim. You are behind, so try skipping a step, then send the door on.",
    card: ["Motion-step method (sequence)", "The sequence is checked. A step cannot start until the sensor has confirmed that the one before it was done. Skipping or reordering is not possible, so a forgotten step never reaches the next station."],
    apps: ["Interlocked fixtures that release only in sequence", "Guided torque sequences and pick-to-light kitting"] },
  { id: "wc", name: "Warning or control", title: "A warning can be ignored", task: "The truck is waiting. Apply the wrong-hand label to this LEFT door and ship it. Try it with no device, then a warning, then a stop gate.",
    card: ["Warning and control are the two functions", "A warning is a signal, such as a light or a buzzer, and the person can still ship the part, especially when rushed. A control stops the process until the error is corrected. Warnings depend on attention, so use a control wherever the error matters."],
    apps: ["Label and barcode checks that stop the line before shipping", "Andon lights and buzzers as warnings, interlocks as controls"] },
  { id: "insp", name: "Where to inspect", title: "The earlier you check, the fewer bad parts", task: "An error starts at unit 5. Choose where to inspect, run the line, and see how many bad units were made before it was found. Try all four.",
    card: ["Three kinds of inspection", "A self-check is done by the worker right after the work. A successive check is done by the next worker at the next step. Both find an error fast, but only after it has happened. Source inspection checks the conditions before the step runs and holds the process until they are right, so the error never happens. A final inspection at the end of the line is later still: it only sorts good from bad."],
    apps: ["Setup verification and first-off checks before a run (source)", "Operator self-check and next-station check (informative)", "Final inspection and sorting (judgment)"] }
];

/* ---------------- three.js ---------------- */
const stage = $("ph-stage"), canvas = $("ph-canvas"), lblLayer = $("ph-labels");
let renderer;
try { renderer = new THREE.WebGLRenderer({ canvas, antialias: true }); } catch (e) { $("ph-nogl").hidden = false; }
const scene = new THREE.Scene(); scene.background = new THREE.Color(0xcfdcea); scene.fog = new THREE.Fog(0xcfdcea, 30, 70);
const camera = new THREE.PerspectiveCamera(40, 2, 0.1, 120);
if (renderer) {
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 1.5)); renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05; renderer.outputColorSpace = THREE.SRGBColorSpace;
  const pm = new THREE.PMREMGenerator(renderer); scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture; scene.environmentIntensity = 0.55;
}
const sun = new THREE.DirectionalLight(0xfff3e0, 2.0); sun.position.set(-6, 14, 9); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
Object.assign(sun.shadow.camera, { left: -14, right: 14, top: 10, bottom: -8, near: 1, far: 40 }); sun.shadow.bias = -0.0004; scene.add(sun, new THREE.HemisphereLight(0xdfeaf5, 0x8d8a84, 0.9));

const mc = {};
const mat = (c, r = 0.6, m = 0, o = {}) => { const k = [c, r, m, JSON.stringify(o)].join("|"); return mc[k] || (mc[k] = new THREE.MeshStandardMaterial(Object.assign({ color: c, roughness: r, metalness: m }, o))); };
const box = (p, w, h, d, x, y, z, m, cast = true) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); o.position.set(x, y, z); o.castShadow = cast; o.receiveShadow = true; p.add(o); return o; };
const cyl = (p, r, h, x, y, z, m, seg = 18) => { const o = new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, seg), m); o.position.set(x, y, z); o.castShadow = true; p.add(o); return o; };
function ctex(w, h, draw) { const c = document.createElement("canvas"); c.width = w; c.height = h; draw(c.getContext("2d"), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; }

const BENCH_Y = 1.0, BELT_Z = -1.9, BELT_Y = 1.05, CUST_X = 6.3;
const root = new THREE.Group(); scene.add(root); const props = new THREE.Group(); scene.add(props);

function floorTex() { const t = ctex(512, 512, (g, w, h) => { g.fillStyle = "#c4c8ca"; g.fillRect(0, 0, w, h); for (let i = 0; i < 2500; i++) { g.fillStyle = "rgba(" + (i % 2 ? "255,255,255" : "0,0,0") + "," + Math.random() * 0.05 + ")"; g.fillRect(Math.random() * w, Math.random() * h, 2, 2); } g.strokeStyle = "rgba(0,0,0,.14)"; g.lineWidth = 3; g.strokeRect(0, 0, w, h); }); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(14, 8); return t; }
function person(x, z) {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = Math.PI; root.add(g);
  const skin = mat(0xe3b999, 0.7), pants = mat(0x2d3a52, 0.8), vest = mat(0xe36a2c, 0.7), white = mat(0xf4f2ee, 0.6);
  box(g, 0.3, 0.9, 0.32, -0.18, 0.45, 0, pants); box(g, 0.3, 0.9, 0.32, 0.18, 0.45, 0, pants); box(g, 0.82, 0.98, 0.44, 0, 1.38, 0, vest); box(g, 0.84, 0.5, 0.46, 0, 1.22, 0, white, false);
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.24, 20, 16), skin); head.position.set(0, 2.1, 0); head.castShadow = true; g.add(head);
  const hat = new THREE.Mesh(new THREE.SphereGeometry(0.28, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2), white); hat.position.set(0, 2.15, 0); g.add(hat);
  const aL = box(g, 0.17, 0.17, 0.85, -0.52, 1.6, -0.4, white), aR = box(g, 0.17, 0.17, 0.85, 0.52, 1.6, -0.4, white); g.userData = { aL, aR }; return g;
}
let worker;
function buildHall() {
  const f = new THREE.Mesh(new THREE.PlaneGeometry(60, 34), new THREE.MeshStandardMaterial({ map: floorTex(), roughness: 0.55 })); f.rotation.x = -Math.PI / 2; f.receiveShadow = true; root.add(f);
  box(root, 60, 9, 0.5, 0, 4.5, -8, mat(0xdfe5ea, 0.9), false); box(root, 60, 1.1, 0.55, 0, 0.9, -8, mat(0x244a73, 0.7), false);
  for (let i = -4; i <= 4; i++) box(root, 3.4, 2.1, 0.1, i * 5, 5.7, -7.7, mat(0x9fc3e0, 0.1, 0.2, { emissive: 0x6d95b8, emissiveIntensity: 0.25 }), false);
  [-18, -6, 6, 18].forEach((x) => { box(root, 0.6, 8.6, 0.6, x, 4.3, -6.2, mat(0x3a4e63, 0.5, 0.4)); box(root, 1, 0.5, 1, x, 0.25, -6.2, mat(0xf0c23a, 0.6)); });
  for (let i = 0; i < 6; i++) { const x = -15 + i * 6; box(root, 0.12, 4.2, 0.9, x, 2.1, -5.2, mat(0x2f6aa8, 0.5, 0.3)); box(root, 5.8, 0.12, 0.9, x + 3, 1.7, -5.2, mat(0xee8b2d, 0.5, 0.3)); box(root, 5.8, 0.12, 0.9, x + 3, 3.2, -5.2, mat(0xee8b2d, 0.5, 0.3)); [1.8, 3.3].forEach((y) => { for (let j = 0; j < 3; j++) box(root, 1.2, 0.8, 0.7, x + 0.9 + j * 1.9, y + 0.4, -5.2, mat(j % 2 ? 0xc99a62 : 0xb9874e, 0.8)); }); }
  // belt behind the bench, running to the customer
  box(root, 18, 0.22, 1.3, 0, BELT_Y - 0.25, BELT_Z, mat(0x24282c, 0.7, 0.2)); box(root, 18, 0.5, 0.1, 0, BELT_Y - 0.5, BELT_Z + 0.68, mat(0x7d8790, 0.4, 0.8)); box(root, 18, 0.5, 0.1, 0, BELT_Y - 0.5, BELT_Z - 0.68, mat(0x7d8790, 0.4, 0.8));
  for (let x = -8; x <= 8; x += 2.4) box(root, 0.14, BELT_Y - 0.4, 0.14, x, (BELT_Y - 0.4) / 2, BELT_Z, mat(0x606a73, 0.5, 0.6));
  // bench with the operator behind it, facing the work
  box(root, 6.6, 0.16, 1.5, 0, BENCH_Y - 0.08, 0.2, mat(0xe9e6df, 0.45, 0.2)); box(root, 6.4, 0.9, 1.3, 0, 0.45, 0.2, mat(0x6d7b88, 0.55, 0.4)); box(root, 6.6, 0.05, 0.05, 0, BENCH_Y + 0.0, 0.95, mat(0xe8b83a, 0.5), false);
  box(root, 0.1, 2.8, 0.1, -3.1, 2.4, -0.4, mat(0x3a4e63, 0.5, 0.4)); box(root, 2.4, 0.08, 0.3, -2.0, 3.8, -0.4, mat(0xfafafa, 0.4, 0, { emissive: 0xffffee, emissiveIntensity: 0.6 }), false);
  worker = person(0, -1.0); worker.position.z = -1.0; worker.rotation.y = 0; worker.position.set(2.3, 0, 1.55); worker.rotation.y = Math.PI;
  // customer dock at the end of the belt
  const cu = new THREE.Group(); cu.position.set(CUST_X + 1.6, 0, BELT_Z); root.add(cu); box(cu, 2.6, 2.4, 2.6, 0.6, 1.2, 0, mat(0xf2f2ef, 0.5, 0.1)); box(cu, 2.6, 0.2, 2.6, 0.6, 2.5, 0, mat(0x2d64a8, 0.5)); const st = ctex(256, 64, (g, w, h) => { g.fillStyle = "#2d64a8"; g.fillRect(0, 0, w, h); g.fillStyle = "#fff"; g.font = "700 38px Arial"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("CUSTOMER", w / 2, h / 2); });
  const sp = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 0.55), new THREE.MeshBasicMaterial({ map: st })); sp.position.set(0.6, 1.9, 1.32); cu.add(sp);
}
buildHall();

/* ---------------- tween + labels ---------------- */
const tweens = [];
const ease = (t) => 1 - Math.pow(1 - t, 3);
function tween(obj, to, ms, cb, from) { const o = { obj, from: from || { x: obj.position.x, y: obj.position.y, z: obj.position.z }, to, t0: performance.now(), ms: REDUCED ? 1 : ms, cb }; tweens.push(o); return o; }
function stepTweens(now) { for (let i = tweens.length - 1; i >= 0; i--) { const t = tweens[i], k = Math.min(1, (now - t.t0) / t.ms), e = ease(k); ["x", "y", "z"].forEach((a) => { if (t.to[a] != null) t.obj.position[a] = t.from[a] + (t.to[a] - t.from[a]) * e; }); if (k >= 1) { tweens.splice(i, 1); if (t.cb) t.cb(); } } }
const wait = (ms) => new Promise((r) => setTimeout(r, REDUCED ? 1 : ms));
const move = (obj, to, ms) => new Promise((r) => tween(obj, to, ms, r));
const flo = [], fixedTags = [], tmp = new THREE.Vector3();
function flag(text, kind, pos) { const el = document.createElement("div"); el.className = "ph-f " + kind; el.textContent = text; lblLayer.appendChild(el); flo.push({ el, pos: pos.clone(), born: performance.now(), life: 2600 }); if (flo.length > 6) flo.shift().el.remove(); }
function tag(text, pos) { const el = document.createElement("div"); el.className = "ph-tag"; el.textContent = text; lblLayer.appendChild(el); fixedTags.push({ el, pos: pos.clone() }); }
function clearTags() { fixedTags.splice(0).forEach((t) => t.el.remove()); flo.splice(0).forEach((t) => t.el.remove()); }
function place(el, v, w, h, clampPad) { tmp.copy(v).project(camera); const x = Math.max(clampPad, Math.min(w - clampPad, (tmp.x * 0.5 + 0.5) * w)), y = (-tmp.y * 0.5 + 0.5) * h; el.style.transform = "translate(" + x + "px," + y + "px) translate(-50%,-100%)"; }
function updateLabels(now) {
  const w = stage.clientWidth, h = stage.clientHeight; fixedTags.forEach((t) => place(t.el, t.pos, w, h, 60));
  for (let i = flo.length - 1; i >= 0; i--) { const f = flo[i], age = (now - f.born) / f.life; if (age > 1) { f.el.remove(); flo.splice(i, 1); continue; } tmp.copy(f.pos); tmp.y += age * 0.5; place(f.el, tmp, w, h, 90); f.el.style.opacity = age < 0.85 ? 1 : (1 - age) / 0.15; }
}

/* ---------------- parts ---------------- */
function doorPanel(hand, color) {
  const g = new THREE.Group(), c = color || 0x2d64a8;
  const body = box(g, 1.7, 0.1, 1.0, 0, 0, 0, mat(c, 0.35, 0.5)); box(g, 1.1, 0.04, 0.5, 0.1, 0.07, 0, mat(0xaec6d8, 0.15, 0.2));
  const tabX = hand === "L" ? -0.95 : 0.95; box(g, 0.3, 0.1, 0.3, tabX, 0, 0, mat(0xcfd3d6, 0.3, 0.8));
  const t = ctex(128, 64, (c2, w, h) => { c2.fillStyle = "#fff"; c2.fillRect(0, 0, w, h); c2.fillStyle = "#111"; c2.font = "700 44px Arial"; c2.textAlign = "center"; c2.textBaseline = "middle"; c2.fillText(hand + "H", w / 2, h / 2 + 3); });
  const lab = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.25), new THREE.MeshBasicMaterial({ map: t })); lab.rotation.x = -Math.PI / 2; lab.position.set(hand === "L" ? 0.5 : -0.5, 0.075, 0.25); g.add(lab);
  g.userData = { hand, body, tabX }; g.traverse((o) => { if (o.isMesh) { o.material = o.material.clone(); o.userData.c0 = o.material.color.clone(); } }); return g;
}
function tint(g, hex) { g.traverse((o) => { if (o.isMesh && o.userData.c0 && o.geometry.type === "BoxGeometry" && o.position.y === 0 && o.geometry.parameters.width > 1.5) o.material.color.set(hex); }); }
function fixture(keyed) {
  const g = new THREE.Group(); g.position.set(0, BENCH_Y, 0.1); props.add(g);
  box(g, 2.7, 0.16, 1.5, 0, 0.08, 0, mat(0x3f4a54, 0.5, 0.6)); box(g, 2.25, 0.05, 1.15, 0, 0.17, 0, mat(0x1d232a, 0.7)); box(g, 0.4, 0.05, 0.4, -1.12, 0.17, 0, mat(0x1d232a, 0.7)); box(g, 0.4, 0.05, 0.4, 1.12, 0.17, 0, mat(0x1d232a, 0.7));
  if (keyed) { box(g, 0.34, 0.2, 0.36, 1.12, 0.2, 0, mat(0xf0c23a, 0.4, 0.2)); }
  g.userData = { keyed }; return g;
}
const FX = { x: 0, y: BENCH_Y + 0.22, z: 0.1 };
const RACK = { x: -2.3, y: BENCH_Y + 0.35, z: 0.2 };

/* ---------------- state and plant board ---------------- */
let cur = 0, mode = 0, tried = {}, busy = false, unit = null;
const log = [];  // {r, mode, out: stopped|shipped|good|warned}
function record(out) { log.push({ r: cur, mode, out }); renderBoard(); }
function renderBoard() {
  const c = { good: 0, stopped: 0, def: 0, warn: 0 }; log.forEach((e) => { if (e.out === "good") c.good++; else if (e.out === "stopped") c.stopped++; else if (e.out === "shipped") c.def++; else if (e.out === "warned") c.warn++; });
  $("ph-n-good").textContent = c.good; $("ph-n-stop").textContent = c.stopped; $("ph-n-warn").textContent = c.warn; $("ph-n-def").textContent = c.def;
  let h = "";
  if (cur === 5) { const rows = inspRuns; h += "<h4>Bad units made before the error was found (this run: line of 14 units)</h4>"; ["source", "self", "succ", "final"].forEach((k) => { const v = rows[k]; h += '<div class="ph-row"><span>' + INSP[k].name + '</span><span class="ph-seg">' + (v == null ? '<i style="width:100%;background:#e8eaec;color:#666;font-weight:400">not tried yet</i>' : '<i class="' + (v === 0 ? "g" : v <= 2 ? "a" : "r") + '" style="width:' + Math.max(8, v / 12 * 100) + '%">' + v + "</i>") + "</span></div>"; }); }
  else { h += "<h4>What happened to the door you tried to build</h4>"; ROUNDS.slice(0, 5).forEach((r, i) => { const es = log.filter((e) => e.r === i); const s = es.filter((e) => e.out === "stopped").length, d = es.filter((e) => e.out === "shipped").length, w = es.filter((e) => e.out === "warned").length, g2 = es.filter((e) => e.out === "good").length, n = Math.max(1, s + d + w + g2); h += '<div class="ph-row"><span>' + (i + 1) + " " + r.name + '</span><span class="ph-seg">' + (es.length ? (d ? '<i class="r" style="width:' + d / n * 100 + '%">' + d + "</i>" : "") + (w ? '<i class="a" style="width:' + w / n * 100 + '%">' + w + "</i>" : "") + (s ? '<i class="g" style="width:' + s / n * 100 + '%">' + s + "</i>" : "") + (g2 ? '<i style="width:' + g2 / n * 100 + '%;background:#6b7a86">' + g2 + "</i>" : "") : '<i style="width:100%;background:#e8eaec;color:#666;font-weight:400">no tries yet</i>') + "</span></div>"; }); h += '<div class="ph-key"><span><i style="background:#b4352a"></i>Defect reached the customer</span><span><i style="background:#c07f00"></i>Warned, still shipped</span><span><i style="background:#1b7f4a"></i>Stopped by a device</span><span><i style="background:#6b7a86"></i>Good door</span></div>'; }
  $("ph-chart").innerHTML = h;
}

/* ---------------- UI helpers ---------------- */
const acts = $("ph-acts"), modes = $("ph-modes"), out = $("ph-out");
function say(t, k) { out.textContent = t; out.className = "ph-out" + (k ? " " + k : ""); }
function mkBtn(parent, label, fn, cls, dis) { const b = document.createElement("button"); b.type = "button"; b.className = "ph-b" + (cls ? " " + cls : ""); b.textContent = label; b.disabled = !!dis; b.addEventListener("click", () => { if (!busy) fn(); }); parent.appendChild(b); return b; }
function setBusy(v) { busy = v; document.querySelectorAll(".ph-b").forEach((b) => { if (v) { b.dataset.was = b.disabled ? "1" : "0"; b.disabled = true; } else if (b.dataset.was != null) { b.disabled = b.dataset.was === "1"; delete b.dataset.was; } }); }
function renderDots() { const d = $("ph-dots"); d.innerHTML = ""; ROUNDS.forEach((r, i) => { const b = document.createElement("button"); b.type = "button"; b.textContent = i + 1; b.className = (i === cur ? "on " : "") + (saved.done[r.id] ? "done" : ""); b.setAttribute("aria-label", "Round " + (i + 1) + ": " + r.name); b.addEventListener("click", () => go(i)); d.appendChild(b); }); }
function reveal() {
  const r = ROUNDS[cur]; saved.done[r.id] = true; persist(); renderDots();
  $("ph-card").hidden = false; $("ph-card").innerHTML = "<h3>" + r.card[0] + "</h3><p>" + r.card[1] + "</p><ul>" + r.apps.map((a) => "<li>" + a + "</li>").join("") + "</ul>";
  $("ph-next").disabled = false; $("ph-next").textContent = cur === ROUNDS.length - 1 ? "Finish" : "Next round";
}

/* ---------------- rounds ---------------- */
let rackPanels = [], doorObj = null, devObj = {};
function clearProps() { while (props.children.length) { const c = props.children.pop(); props.remove(c); } tweens.length = 0; rackPanels = []; doorObj = null; devObj = {}; clearTags(); unit = null; }
function toCustomer(door, goodMsg, bad) {
  return move(door, { x: CUST_X, y: BELT_Y + 0.12, z: BELT_Z }, 2600).then(() => { const p = new THREE.Vector3(CUST_X, 2.6, BELT_Z); if (bad) { flag("Customer finds: " + bad, "bad", p); tint(door, 0xd9402e); } else flag(goodMsg || "Good door shipped", "ok", p); });
}
async function slideOntoBelt(door) { await move(door, { x: 0, y: FX.y + 1.0, z: 0.1 }, 400); await move(door, { x: 1.8, y: BELT_Y + 0.55, z: BELT_Z }, 900); }

/* R1 & R2: load the panel */
function setupLoad(keyed) {
  fixture(keyed); const rackL = doorPanel("L"), rackR = doorPanel("R"); rackL.position.set(RACK.x, RACK.y, RACK.z + 0.35); rackR.position.set(RACK.x, RACK.y + 0.3, RACK.z + 0.35); rackL.scale.setScalar(1.2); rackR.scale.setScalar(1.2); props.add(rackL, rackR); rackPanels = [rackL, rackR];
  tag("Left-hand panel", new THREE.Vector3(RACK.x, RACK.y + 0.2, RACK.z + 0.35)); tag("Wrong-hand panel", new THREE.Vector3(RACK.x, RACK.y + 0.75, RACK.z + 0.35)); if (keyed) tag("Keyed fixture", new THREE.Vector3(0, BENCH_Y + 0.85, 0.1));
  tag("Left-hand door job", new THREE.Vector3(0, BENCH_Y + 2.3, 0.1));
}
async function load(hand) {
  const keyed = !!(mode === 1 && cur === 1), p = rackPanels.find((x) => x.userData.hand === hand); if (!p || !p.visible) return; setBusy(true);
  const home = p.position.clone(); await move(p, { x: 0, y: FX.y + 1.4, z: FX.z }, 600);
  if (keyed && hand === "R") {
    await move(p, { x: 0, y: FX.y + 0.4, z: FX.z }, 380); flag("Blocked: it will not go in the wrong way", "ok", new THREE.Vector3(0, 3.0, 0.1)); tint(p, 0xe8a21a);
    await move(p, { y: FX.y + 0.9 }, 220); await move(p, { y: FX.y + 0.4 }, 180); await wait(300); tint(p, 0x2d64a8); await move(p, { x: home.x, y: home.y, z: home.z }, 700);
    record("stopped"); tried.block = true; say("You tried the wrong-hand panel. The key stopped it, so the error never happened and no defect was made.", "ok"); setBusy(false); afterTry(); return;
  }
  await move(p, { x: 0, y: FX.y, z: FX.z }, 380); p.visible = true; await wait(250); say("Panel seated. Sending the door on to the customer…", "");
  const d = p; rackPanels = rackPanels.filter((x) => x !== p); await slideOntoBelt(d);
  if (hand === "R") { await toCustomer(d, "", "a right-hand panel on a left-hand door"); record("shipped"); tried.wrong = true; say(cur === 0 ? "The error: you loaded the wrong-hand panel. The defect: the customer received a door that doesn't fit. Nothing in the process could stop it." : "Without the keyed fixture the wrong panel went in, and the defect reached the customer.", "bad"); }
  else { await toCustomer(d, "Good door shipped"); record("good"); tried.right = true; say("The correct panel went in and the door is fine. The risk is the next time someone is tired or in a hurry.", "ok"); }
  await wait(600); d.visible = false; resetLoad(); setBusy(false); afterTry();
}
function resetLoad() { rackPanels.forEach((p) => props.remove(p)); const keyed = !!(mode === 1 && cur === 1); [...props.children].forEach((c) => props.remove(c)); clearTags(); tweens.length = 0; setupLoad(keyed); }
function loadActs() { acts.innerHTML = ""; mkBtn(acts, "Take the left-hand panel", () => load("L")); mkBtn(acts, "Take the right-hand panel", () => load("R"), "bad"); }

/* R3: fixed value */
function setupBolts() {
  fixture(false); const door = doorPanel("L"); door.position.set(FX.x, FX.y, FX.z); props.add(door); doorObj = door; doorObj.userData.bolts = [];
  const n = mode === 1 ? 4 : 8, tray = new THREE.Group(); tray.position.set(-2.4, BENCH_Y + 0.12, 0.2); props.add(tray); box(tray, 1.4, 0.12, 0.9, 0, 0, 0, mat(mode === 1 ? 0xf0c23a : 0x9aa3ab, 0.5, 0.3)); box(tray, 1.2, 0.08, 0.7, 0, 0.05, 0, mat(0x1d232a, 0.7)); devObj.tray = []; devObj.trayGroup = tray;
  for (let i = 0; i < n; i++) { const b = cyl(tray, 0.07, 0.16, -0.5 + (i % 4) * 0.33, 0.16, (i < 4 ? -0.15 : 0.18), mat(0xbfc7ce, 0.3, 0.9), 10); devObj.tray.push(b); }
  tag(mode === 1 ? "Tray counted out: exactly 4 bolts" : "Open bolt bin", new THREE.Vector3(-2.4, BENCH_Y + 1.1, 0.2)); tag("Hinge: 4 bolts needed", new THREE.Vector3(0, BENCH_Y + 1.2, 0.1)); devObj.holes = [-0.55, -0.18, 0.18, 0.55].map((z) => { box(door, 0.08, 0.02, 0.08, -0.75, 0.06, z * 0.8, mat(0x111111, 0.9)); return new THREE.Vector3(-0.75, 0.1, z * 0.8); });
}
async function addBolt() {
  const n = doorObj.userData.bolts.length; if (n >= 4 || !devObj.tray.length) { say(n >= 4 ? "All four holes have a bolt." : "The tray is empty.", ""); return; } setBusy(true);
  const b = devObj.tray.pop(), wp = new THREE.Vector3(); b.getWorldPosition(wp); devObj.trayGroup.remove(b); props.add(b); b.position.copy(wp);
  const hole = doorObj.userData.holes ? null : null; const h = devObj.holes[n].clone().add(new THREE.Vector3(FX.x, FX.y, FX.z));
  await move(b, { x: h.x, y: h.y + 0.6, z: h.z }, 450); await move(b, { y: h.y + 0.08 }, 200); doorObj.userData.bolts.push(b); say("Bolts fitted: " + doorObj.userData.bolts.length + " of 4.", ""); setBusy(false); boltActs();
}
async function sendBolts() {
  const n = doorObj.userData.bolts.length;
  if (mode === 1 && devObj.tray.length > 0) { flag("Held: " + devObj.tray.length + " bolt" + (devObj.tray.length > 1 ? "s" : "") + " still in the tray", "ok", new THREE.Vector3(-2.4, 2.8, 0.2)); say("The counted tray still has " + devObj.tray.length + " bolt(s) in it, so the door is held. A leftover bolt means a step was missed, and the error is found at the source.", "ok"); if (n < 4) { record("stopped"); tried.block = true; } afterTry(); return; }
  setBusy(true); const d = doorObj; props.remove(d); props.add(d); await slideOntoBelt(d);
  if (n < 4) { await toCustomer(d, "", "a door with only " + n + " of 4 bolts"); record("shipped"); tried.wrong = true; say("Only " + n + " bolts went in and nothing noticed. The error reached the customer as a defect.", "bad"); }
  else { await toCustomer(d, "Good door: 4 of 4 bolts"); record("good"); tried.right = true; say("Four bolts in, four checked. Good door.", "ok"); }
  await wait(500); d.visible = false; resetCur(); setBusy(false); afterTry();
}
function boltActs() { acts.innerHTML = ""; const n = doorObj ? doorObj.userData.bolts.length : 0; mkBtn(acts, "Install a bolt (" + n + " of 4)", addBolt, "", n >= 4); mkBtn(acts, "Send the door on", sendBolts, "go"); }

/* R4: motion-step */
const STEPS = ["Fit the wiring harness", "Fit the door latch", "Close the inner trim"];
function setupSteps() {
  fixture(false); const door = doorPanel("L"); door.position.set(FX.x, FX.y, FX.z); props.add(door); doorObj = door; doorObj.userData.done = []; doorObj.userData.parts = [];
  [-1, 0, 1].forEach((k, i) => { const s = box(props, 0.12, 0.12, 0.12, k * 0.9, BENCH_Y + 0.12, 1.05, mat(0x1d232a, 0.7), false); s.userData.led = true; devObj["led" + i] = s; if (mode === 1) { s.material = new THREE.MeshStandardMaterial({ color: 0xcc3322, emissive: 0xcc3322, emissiveIntensity: 0.9 }); tag("Sensor " + (i + 1), new THREE.Vector3(k * 0.9, BENCH_Y + 0.7, 1.05)); } });
  if (mode === 1) tag("Sequence sensors", new THREE.Vector3(0, BENCH_Y + 1.1, 1.05)); tag("Door being built", new THREE.Vector3(0, BENCH_Y + 1.7, 0.1));
}
function stepPart(i) { const d = doorObj, g = new THREE.Group(); if (i === 0) { for (let k = 0; k < 6; k++) box(g, 0.5, 0.04, 0.04, -0.2, 0.07, -0.3 + k * 0.1, mat(0xe8742c, 0.5), false); } else if (i === 1) { box(g, 0.3, 0.12, 0.22, 0.65, 0.1, 0.1, mat(0xbfc7ce, 0.3, 0.9)); } else { box(g, 1.5, 0.05, 0.85, 0.05, 0.18, 0, mat(0x4a4f55, 0.8)); } g.position.set(0, 0, 0); g.scale.setScalar(0.01); d.add(g); tween({ position: { x: 0, y: 0, z: 0 } }, {}, 1); const t0 = performance.now(); const grow = () => { const k = Math.min(1, (performance.now() - t0) / 350); g.scale.setScalar(Math.max(0.01, k)); if (k < 1) requestAnimationFrame(grow); }; grow(); return g; }
function stepActs() {
  acts.innerHTML = ""; const done = doorObj.userData.done;
  STEPS.forEach((s, i) => { const prevOk = i === 0 || done.includes(i - 1), isDone = done.includes(i), locked = mode === 1 && !prevOk; mkBtn(acts, (locked ? "🔒 " : (isDone ? "✓ " : "")) + (i + 1) + ". " + s, () => doStep(i), "", isDone || locked); });
  const sendLocked = mode === 1 && done.length < 3; mkBtn(acts, sendLocked ? "🔒 Send the door on" : "Send the door on", sendSteps, "go", sendLocked);
}
function doStep(i) { const d = doorObj; d.userData.done.push(i); d.userData.parts.push(stepPart(i)); const led = devObj["led" + i]; if (mode === 1 && led) { led.material.color.set(0x22cc55); led.material.emissive.set(0x22cc55); } say("Step " + (i + 1) + " done." + (mode === 1 ? " Sensor " + (i + 1) + " confirms it, so the next step unlocks." : ""), ""); stepActs(); }
async function sendSteps() {
  const d = doorObj, done = d.userData.done, miss = [0, 1, 2].filter((i) => !done.includes(i)), ord = done.join() === [0, 1, 2].slice(0, done.length).join(); setBusy(true); await slideOntoBelt(d);
  if (miss.length || !ord) { await toCustomer(d, "", miss.length ? "a door missing " + miss.map((i) => STEPS[i].toLowerCase().replace("fit the ", "").replace("close the ", "")).join(" and ") : "steps done in the wrong order"); record("shipped"); tried.wrong = true; say("A step was skipped and nothing noticed. The door reached the customer as a defect.", "bad"); }
  else { await toCustomer(d, "Good door: all 3 steps"); record("good"); tried.right = true; if (mode === 1) tried.devRight = true; say("All three steps in order. Good door.", "ok"); }
  await wait(500); d.visible = false; resetCur(); setBusy(false); afterTry();
}
function stepBlockedTry() { /* with sensors: the Send button is locked; record the first attempt to skip when the player tries to skip ahead */ }

/* R5: warning or control */
function setupWC() {
  fixture(false); const door = doorPanel("L"); door.position.set(FX.x, FX.y, FX.z); props.add(door); doorObj = door; doorObj.userData.label = null;
  const arch = new THREE.Group(); arch.position.set(3.2, 0, BELT_Z); props.add(arch); box(arch, 0.16, 2.3, 0.16, 0, 1.15, -0.9, mat(0x23282d, 0.5, 0.5)); box(arch, 0.16, 2.3, 0.16, 0, 1.15, 0.9, mat(0x23282d, 0.5, 0.5)); box(arch, 0.2, 0.2, 2.0, 0, 2.3, 0, mat(0x23282d, 0.5, 0.5)); box(arch, 0.5, 0.35, 0.5, 0, 1.95, 0, mat(0x1d2c3c, 0.4, 0.5));
  const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.2, 16, 12), new THREE.MeshStandardMaterial({ color: 0x1fa05a, emissive: 0x1fa05a, emissiveIntensity: 0.8 })); lamp.position.set(0, 2.62, 0); arch.add(lamp); devObj.lamp = lamp;
  const gate = box(arch, 0.12, 0.12, 1.9, 0, 3.2, 0, mat(0xe8a21a, 0.4)); devObj.gate = gate; gate.visible = mode === 2; tag(mode === 0 ? "No scanner" : (mode === 1 ? "Label scanner with warning light" : "Label scanner with stop gate"), new THREE.Vector3(3.2, 3.1, BELT_Z));
  if (mode === 0) arch.visible = false; tag("Left-hand door, label to apply", new THREE.Vector3(0, BENCH_Y + 1.5, 0.1));
}
let labelHand = null;
async function applyLabel(h) { labelHand = h; const t = ctex(128, 64, (c2, w, hh) => { c2.fillStyle = "#fff"; c2.fillRect(0, 0, w, hh); c2.fillStyle = h === "L" ? "#111" : "#b4352a"; c2.font = "700 44px Arial"; c2.textAlign = "center"; c2.textBaseline = "middle"; c2.fillText(h + "H label", w / 2, hh / 2 + 3); }); const l = new THREE.Mesh(new THREE.PlaneGeometry(0.6, 0.3), new THREE.MeshBasicMaterial({ map: t })); l.rotation.x = -Math.PI / 2; l.position.set(0.1, 0.09, -0.3); if (doorObj.userData.lbl) doorObj.remove(doorObj.userData.lbl); doorObj.userData.lbl = l; doorObj.add(l); say("Applied the " + h + "H label." + (h === "R" ? " This door is a LEFT door, so that is the wrong label." : ""), h === "R" ? "warn" : ""); wcActs(); }
function wcActs() { acts.innerHTML = ""; mkBtn(acts, "Apply the LH label (correct)", () => applyLabel("L"), labelHand === "L" ? "on" : ""); mkBtn(acts, "Apply the RH label (wrong)", () => applyLabel("R"), labelHand === "R" ? "bad on" : "bad"); mkBtn(acts, "Ship it, the truck is waiting", shipWC, "go", !labelHand); }
async function shipWC(force) {
  const d = doorObj, wrong = labelHand === "R"; setBusy(true); await slideOntoBelt(d); const p = new THREE.Vector3(3.2, 3.4, BELT_Z);
  if (wrong && mode === 1) { devObj.lamp.material.color.set(0xff3a2d); devObj.lamp.material.emissive.set(0xff3a2d); flag("Warning: label does not match the door", "warn", p); await wait(500); await move(d, { x: 2.5 }, 300); setBusy(false); say("The warning light is on and the scanner beeps, but it is only a warning. Nothing stops you. What do you do?", "warn"); acts.innerHTML = ""; mkBtn(acts, "Ship anyway", async () => { setBusy(true); await move(d, { x: CUST_X, y: BELT_Y + 0.12, z: BELT_Z }, 2200); flag("Customer finds: wrong label on the door", "bad", new THREE.Vector3(CUST_X, 2.6, BELT_Z)); tint(d, 0xd9402e); record("warned"); tried.warn = true; say("You shipped it anyway. A warning only works if the person acts on it, and when the truck is waiting many people won't.", "bad"); await wait(500); d.visible = false; resetCur(); setBusy(false); afterTry(); }, "bad"); mkBtn(acts, "Stop and fix the label", async () => { setBusy(true); await move(d, { x: 0, y: FX.y + 0.1, z: 0.1 }, 700); devObj.lamp.material.color.set(0x1fa05a); devObj.lamp.material.emissive.set(0x1fa05a); labelHand = null; if (d.userData.lbl) { d.remove(d.userData.lbl); d.userData.lbl = null; } tried.warnFix = true; say("You fixed the label. That worked because you chose to.", "ok"); setBusy(false); wcActs(); afterTry(); }, "go"); return; }
  if (wrong && mode === 2) { devObj.gate.position.y = 1.05; await move(devObj.gate, { y: 1.05 }, 1); devObj.lamp.material.color.set(0xff3a2d); devObj.lamp.material.emissive.set(0xff3a2d); flag("Stopped: label does not match the door", "ok", p); await wait(600); setBusy(false); record("stopped"); tried.block = true; say("The gate dropped and the door cannot pass. This is a control: the wrong label cannot ship. The only way forward is to fix it.", "ok"); acts.innerHTML = ""; mkBtn(acts, "Fix the label and release", async () => { setBusy(true); devObj.gate.position.y = 3.2; devObj.lamp.material.color.set(0x1fa05a); devObj.lamp.material.emissive.set(0x1fa05a); await move(d, { x: 0, y: FX.y + 0.1, z: 0.1 }, 700); labelHand = null; if (d.userData.lbl) { d.remove(d.userData.lbl); d.userData.lbl = null; } setBusy(false); say("Label corrected and the door is ready to ship.", ""); wcActs(); }, "go"); return; }
  await toCustomer(d, "Good door shipped", wrong ? "wrong label on the door" : null); if (wrong) { record("shipped"); tried.wrong = true; say("No device: the wrong label went out and the defect reached the customer.", "bad"); } else { record("good"); tried.right = true; say("Right label, good door.", "ok"); } await wait(500); d.visible = false; resetCur(); setBusy(false); afterTry();
}

/* R6: inspection */
const INSP = { source: { name: "Source inspection", d: "Check the setup before unit 1" }, self: { name: "Self-check at the station", d: "The operator checks each unit" }, succ: { name: "Successive check", d: "The next station checks" }, final: { name: "Final inspection", d: "Sort at the end of the line" } };
let inspRuns = { source: null, self: null, succ: null, final: null }, lineUnits = [], stations6 = [-4.5, -1.5, 1.5, 4.5];
function setupInsp() {
  stations6.forEach((x, i) => { box(props, 1.5, 0.12, 1.2, x, BELT_Y + 0.02, BELT_Z - 0.0, mat(0xe0c786, 0.5), false); tag("Station " + (i + 1), new THREE.Vector3(x, BELT_Y + 1.3, BELT_Z)); });
  tag("Error starts here (unit 5)", new THREE.Vector3(-4.5, BELT_Y + 2.0, BELT_Z));
  const an = new THREE.Mesh(new THREE.SphereGeometry(0.2, 16, 12), new THREE.MeshStandardMaterial({ color: 0x1fa05a, emissive: 0x1fa05a, emissiveIntensity: 0.8 })); an.position.set(-6.5, 2.6, BELT_Z); props.add(an); devObj.andon = an; cyl(props, 0.05, 1.6, -6.5, 1.8, BELT_Z, mat(0x3a3f44, 0.5, 0.6), 8);
  lineUnits = []; for (let i = 0; i < 14; i++) { const m = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.35, 0.7), new THREE.MeshStandardMaterial({ color: 0x8a9097, metalness: 0.7, roughness: 0.4 })); m.castShadow = true; m.visible = false; props.add(m); lineUnits.push(m); }
}
let inspTimer = 0;
function runInsp(k) {
  if (busy) return; setBusy(true); inspTimer++; const my = inspTimer; lineUnits.forEach((m) => { m.visible = false; m.material.color.set(0x8a9097); }); devObj.andon.material.color.set(0x1fa05a); devObj.andon.material.emissive.set(0x1fa05a);
  const START = 4, SP = 3.6, SPAWN = 0.7, X0 = -7, T = lineUnits.map((_, i) => i * SPAWN); let t0 = performance.now(), stopAt = null, bad = 0, ended = false;
  if (k === "source") { flag("Setup checked before unit 1: the error is prevented", "ok", new THREE.Vector3(-4.5, 3.4, BELT_Z)); }
  const timeAt = (i, x) => T[i] + (x - X0) / SP;
  // when does each method find the error (unit START is the first bad one)?
  const found = k === "source" ? null : (k === "self" ? timeAt(START, stations6[0] - 0.6) : k === "succ" ? timeAt(START, stations6[1] - 0.6) : timeAt(START, 7.0));
  const tick = () => {
    if (my !== inspTimer || ended) return; const t = (performance.now() - t0) / 1000 * (REDUCED ? 8 : 1.6);
    if (stopAt == null || t <= stopAt + 0.001) lineUnits.forEach((m, i) => { const x = X0 + (t - T[i]) * SP; const on = x >= X0 - 0.1 && x <= 7.3; m.visible = on; if (on) { m.position.set(x, BELT_Y + 0.28, BELT_Z); if (i >= START && k !== "source") m.material.color.set(0xd9402e); } });
    if (found != null && stopAt == null && t >= found) { stopAt = found; devObj.andon.material.color.set(0xff3a2d); devObj.andon.material.emissive.set(0xff3a2d); bad = lineUnits.filter((_, i) => i >= START && T[i] <= found).length; flag("Error found: line stopped. " + bad + " bad unit" + (bad > 1 ? "s" : "") + " made", bad > 2 ? "bad" : "warn", new THREE.Vector3(-3, 3.4, BELT_Z)); finish(); }
    if (k === "source" && t > T[13] + 3) { bad = 0; finish(); }
    if (!ended) requestAnimationFrame(tick);
  };
  const finish = () => { if (ended) return; ended = true; inspRuns[k] = bad; renderBoard(); const all = Object.values(inspRuns).every((v) => v != null); say(k === "source" ? "Source inspection found the cause before the work started, so 0 bad units were made. It is the only one that prevents the error." : INSP[k].name + ": " + bad + " bad unit" + (bad > 1 ? "s" : "") + " made before the error was found. It finds the problem; it does not prevent it.", bad === 0 ? "ok" : (bad <= 2 ? "warn" : "bad")); setBusy(false); inspActs(); if (all) { tried.all = true; afterTry(); } };
  requestAnimationFrame(tick);
}
function inspActs() { acts.innerHTML = ""; Object.keys(INSP).forEach((k) => mkBtn(acts, ({ source: "Source: check the setup first", self: "Self-check at the station", succ: "Successive: next station checks", final: "Final inspection at the end" })[k] + (inspRuns[k] != null ? "  (" + inspRuns[k] + " bad)" : ""), () => runInsp(k), inspRuns[k] != null ? "on" : "")); }

/* ---------------- round control ---------------- */
function resetCur() { const keep = mode; [...props.children].forEach((c) => props.remove(c)); clearTags(); tweens.length = 0; initScene(); mode = keep; }
function initScene() {
  clearProps(); labelHand = null; const r = ROUNDS[cur].id;
  if (r === "ed") { setupLoad(false); loadActs(); } else if (r === "contact") { setupLoad(mode === 1); loadActs(); }
  else if (r === "fixed") { setupBolts(); boltActs(); } else if (r === "motion") { setupSteps(); stepActs(); } else if (r === "wc") { setupWC(); wcActs(); } else { setupInsp(); inspActs(); }
  frame(); renderBoard();
}
function modeButtons() {
  modes.innerHTML = ""; const r = ROUNDS[cur].id; const defs = { contact: ["Without the device", "With the keyed fixture"], fixed: ["Open bolt bin", "Counted bolt tray"], motion: ["No sensors", "Sequence sensors"], wc: ["No device", "Warning light", "Stop gate"] }[r];
  if (!defs) { modes.hidden = true; return; } modes.hidden = false;
  defs.forEach((l, i) => { const b = mkBtn(modes, l, () => { mode = i; $("ph-hint").textContent = ""; modeButtons(); initScene(); say(i === 0 ? "Device off. Try to make the mistake." : "Device on. Try the same mistake again.", ""); }, i === mode ? "on" : ""); b.setAttribute("aria-pressed", i === mode ? "true" : "false"); });
}
function afterTry() {
  const r = ROUNDS[cur].id; let ok = false;
  if (r === "ed") ok = tried.wrong; else if (r === "contact") ok = tried.wrong && tried.block; else if (r === "fixed") ok = tried.wrong && tried.block;
  else if (r === "motion") ok = tried.wrong && tried.devRight; else if (r === "wc") ok = tried.block && tried.warn; else ok = tried.all;
  if (ok) reveal();
  else { const hint = { contact: tried.wrong ? "Now switch the keyed fixture on and take the right-hand panel again." : "First take the right-hand panel with no device, then switch the keyed fixture on.", fixed: tried.wrong ? "Now switch to the counted tray and send the door with a bolt left out." : "First install only 3 bolts and send the door with the open bin.", motion: tried.wrong ? "Now switch the sequence sensors on. Steps unlock one at a time, so a step cannot be skipped." : "First skip a step with no sensors and send the door on.", wc: !tried.warn ? "Try the wrong label with the warning light, then with the stop gate." : "Now switch to the stop gate and try the wrong label again.", ed: "Try the right-hand panel and follow it to the customer." }[r]; if (hint && r !== "insp") $("ph-hint").textContent = hint; }
}
function go(i) {
  cur = i; mode = 0; tried = {}; busy = false; const r = ROUNDS[cur]; $("ph-title").textContent = r.title; $("ph-task").textContent = r.task; $("ph-card").hidden = true; $("ph-next").disabled = !saved.done[r.id]; $("ph-next").textContent = cur === ROUNDS.length - 1 ? "Finish" : "Next round";
  say("Your move. Make the mistake and see what happens.", ""); $("ph-hint").textContent = ""; renderDots(); modeButtons(); inspRuns = { source: null, self: null, succ: null, final: null }; initScene(); $("ph-final").hidden = true; $("ph-play").hidden = false; if (saved.done[r.id]) { $("ph-card").hidden = false; const rr = ROUNDS[cur]; $("ph-card").innerHTML = "<h3>" + rr.card[0] + "</h3><p>" + rr.card[1] + "</p><ul>" + rr.apps.map((a) => "<li>" + a + "</li>").join("") + "</ul>"; }
}
$("ph-next").addEventListener("click", () => { if (cur === ROUNDS.length - 1) finishGame(); else go(cur + 1); });
function finishGame() {
  $("ph-play").hidden = true; $("ph-final").hidden = false; $("ph-final").innerHTML = '<h2>The poka-yoke ladder</h2><p class="ph-task">You have now tried every idea. From strongest to weakest, the order to reach for is:</p><ul class="ph-card" style="list-style:none;margin:0"><li><b>1. Control that prevents the error</b>: keyed fixture, counted tray, sequence interlock. The mistake cannot happen.</li><li><b>2. Control that stops it early</b>: stop gate, source inspection, successive check. Found at once and fed back.</li><li><b>3. Warning</b>: light or buzzer. Depends on the person acting on it.</li><li><b>4. Final inspection</b>: sorts good from bad after the work is done. Last resort.</li></ul><p class="ph-small">Definitions of the methods, the two functions and the inspection types follow the <a href="https://asq.org/quality-resources/mistake-proofing" style="color:#e0c786">ASQ mistake-proofing page</a>. Unit counts here are illustrative.</p><div class="ph-foot"><button class="ph-b go" id="ph-again" type="button">Play again</button><a class="ph-b" href="full/">Try the full 8-mission game</a></div>';
  $("ph-again").addEventListener("click", () => { log.length = 0; go(0); });
}

/* ---------------- camera and loop ---------------- */
function frame() {
  const w = stage.clientWidth, h = stage.clientHeight; if (!w || !h) return; if (renderer) renderer.setSize(w, h, false); const a = w / h; camera.aspect = a; camera.updateProjectionMatrix();
  const wide = ROUNDS[cur].id === "insp" || ROUNDS[cur].id === "wc"; const need = (wide ? 11.5 : 7.4) / (a < 1 ? 1 : 1), tanH = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * a, d = Math.max(9, need / tanH, 4.1 / Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)));
  const tgt = wide ? new THREE.Vector3(0.4, 1.5, -0.6) : new THREE.Vector3(1.0, 1.15, -0.2); camera.position.set(tgt.x, 4.2 + d * 0.3, tgt.z + d * 0.9); camera.lookAt(tgt);
}
addEventListener("resize", frame); if (window.ResizeObserver) new ResizeObserver(frame).observe(stage);
let last = performance.now();
function loop(now) {
  requestAnimationFrame(loop); last = now; stepTweens(now); if (worker) { const k = Math.sin(now / 380) * 0.1; worker.userData.aL.position.z = -0.4 + k; worker.userData.aR.position.z = -0.4 - k; }
  if (renderer) renderer.render(scene, camera); updateLabels(now);
}
$("ph-help").addEventListener("click", () => $("ph-helpd").showModal()); $("ph-helpx").addEventListener("click", () => $("ph-helpd").close());
$("ph-reset").addEventListener("click", () => { saved = { done: {} }; persist(); log.length = 0; go(0); });
requestAnimationFrame(loop); go(0); document.documentElement.dataset.ph = "ready";
window.PH = { go, state: () => ({ cur, mode, tried, log }), mode: (i) => { mode = i; modeButtons(); initScene(); }, load, sendBolts, addBolt, doStep, sendSteps, applyLabel, shipWC, runInsp, reveal, setBusy };
