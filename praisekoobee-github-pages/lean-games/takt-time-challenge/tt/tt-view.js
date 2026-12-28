/* Takt Time Challenge: 3D scene. It draws the state the engine has computed (units, queues, machine states) and never decides anything.
   Two factories can be shown: the baseline and the current plan, side by side on the same demand and conditions. */
import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { create as createFleet } from "/lean-games/vendor/fleet/lg-fleet.js";
import { applySky } from "/lean-games/lg-sky.js";
import { freeFrame, watchPanels } from "../../lg-free.js?v=leanqa1";
import { buildFactory, STX, BELT_Y, DOCK_X, machineX, Mb } from "./tt-factory.js?v=leanqa1";

const ZOFF = 300, SLOT = 0.98, BATCH = 24, TRANSIT = 60;
const PCOL = { A: 0x6fb0ee, B: 0x4fe0a8, C: 0xf3a04a };
const STATE_TXT = { run: "Running", starved: "Waiting for work", blocked: "Blocked: next queue full", down: "Breakdown", minor: "Minor stop", short: "No material", noop: "No operator" };
const STATE_COL = { run: "#3fd07f", starved: "#e8b83a", blocked: "#e8b83a", down: "#ff6b57", minor: "#ff9a57", short: "#ff9a57", noop: "#ff6b57" };
const NAMES = ["Material Preparation", "Cutting", "Forming", "Inspection", "Packaging"];
const ease = (t) => t * t * (3 - 2 * t);

export function createView(canvas, stage, labelRoot, opts) {
  opts = opts || {};
  let renderer; try { renderer = new THREE.WebGLRenderer({ canvas, antialias: !opts.lite, powerPreference: "high-performance" }); } catch (e) { return null; }
  const reduced = !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  const compact = window.matchMedia("(max-width:900px), (pointer:coarse)").matches;
  const MAXPR = Math.min(window.devicePixelRatio || 1, opts.lite || compact ? 1 : 1.5); let pr = MAXPR; renderer.setPixelRatio(pr);
  renderer.shadowMap.enabled = !opts.lite; renderer.shadowMap.type = THREE.PCFShadowMap; renderer.shadowMap.autoUpdate = false;
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.outputColorSpace = THREE.SRGBColorSpace; renderer.setClearColor(0x14181c, 1);
  const scene = new THREE.Scene(); applySky(THREE, scene);
  const pm = new THREE.PMREMGenerator(renderer); scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture; scene.environmentIntensity = 0.75;
  scene.add(new THREE.HemisphereLight(0xf2f6ff, 0x8a8478, 1.0));
  const camA = new THREE.PerspectiveCamera(36, 1.7, 0.5, 900), camB = new THREE.PerspectiveCamera(36, 1.7, 0.5, 900);
  const controls = new OrbitControls(camA, canvas); controls.enableDamping = true; controls.dampingFactor = 0.08; controls.maxPolarAngle = Math.PI * 0.49; controls.minDistance = 5; controls.maxDistance = 170; controls.screenSpacePanning = false;
  controls.keys = { LEFT: "ArrowLeft", UP: "ArrowUp", RIGHT: "ArrowRight", BOTTOM: "ArrowDown" }; controls.listenToKeyEvents(stage);
  const clampT = { min: new THREE.Vector3(-60, 0, -30), max: new THREE.Vector3(60, 12, 40) };
  const PRESETS = { split: { p: [8, 36, 158], t: [8, 2, -3] }, all: { p: [8, 22, 64], t: [10, 3, -3] }, top: { p: [3, 92, 16], t: [3, 0, -1] }, dock: { p: [24, 15, 38], t: [38, 1.5, 6] }, board: { p: [0, 14, 34], t: [0, 13, -24] } };
  STX.forEach((x, s) => { PRESETS["s" + s] = { p: [x + 5, 10, 20], t: [x, 2.0, -1.4] }; });
  let tween = null;
  function go(name, instant) { const q = PRESETS[name]; if (!q) return; const p1 = new THREE.Vector3(...q.p), t1 = new THREE.Vector3(...q.t), W = stage.clientWidth || 1200; if (name === "all" && W < 900) { const f = W < 600 ? 2.4 : 1.55; p1.sub(t1).multiplyScalar(f).add(t1); } if (instant || reduced) { camA.position.copy(p1); controls.target.copy(t1); tween = null; } else tween = { t: 0, started: performance.now(), p0: camA.position.clone(), p1, t0: controls.target.clone(), t1 }; }
  camA.position.set(...PRESETS.all.p); controls.target.set(...PRESETS.all.t);

  /* ---------- factory instances (0: the factory you are working on, 1: the baseline, for the side-by-side view) ---------- */
  const inst = [];
  const bracket = (() => { const b = new Mb(); b.box(0.8, 0.16, 0.56, 0, 0.08, 0, 0xffffff, "metal"); b.box(0.16, 0.46, 0.56, -0.32, 0.38, 0, 0xffffff, "metal"); b.box(0.34, 0.08, 0.34, 0.3, 0.14, 0.4, 0xffffff, "metal"); b.box(0.38, 0.24, 0.38, 0.1, 0.28, 0, 0xffffff, "metal"); return mergeGeometries(b.l.metal.map((q) => (q.index ? q.toNonIndexed() : q)), false); })();
  const cartonG = new THREE.BoxGeometry(0.95, 0.55, 0.72); cartonG.translate(0, 0.28, 0);
  function makeInstance(k) {
    const F = buildFactory(), I = { k, F, sim: null, par: false, cam: k ? camB : camA, px: new Float32Array(900), py: new Float32Array(900), pz: new Float32Array(900), seen: new Uint8Array(900), lab: [], wk: [], lights: [], shipV: 0, lastBoard: -1, cfg: null, scn: null, nextHaulFlag: 0 };
    F.root.position.z = k ? ZOFF : 0; scene.add(F.root);
    const sun = new THREE.DirectionalLight(0xfff4e2, 2.6); sun.position.set(30, 60, 36 + (k ? ZOFF : 0)); sun.target.position.set(-2, 0, k ? ZOFF : 0); sun.castShadow = !opts.lite; sun.shadow.mapSize.set(compact ? 1024 : 2048, compact ? 1024 : 2048);
    const sc = sun.shadow.camera; sc.left = -58; sc.right = 58; sc.top = 40; sc.bottom = -40; sc.near = 5; sc.far = 170; sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.04; scene.add(sun, sun.target); I.sun = sun;
    // fleet: dock with customer truck, floor with operators and a supervisor
    const fg = new THREE.Group(); fg.position.set(DOCK_X, 1.2, 11.9); fg.rotation.y = Math.PI / 2; F.root.add(fg);
    I.dockFleet = createFleet(THREE, { scene: fg, mergeGeometries, yardY: -1.2, reduced });
    I.dock = I.dockFleet.addDock({ name: "Customer pickup", bare: true, wallX: 0, zd: 0, k: 1, mode: "load", cab: 0x2d5a8a, logo: "CUSTOMER", logoBg: "#eceae4", logoFg: "#2d5a8a", palletGeo: I.dockFleet.palletGeo("carton"), palletMat: I.dockFleet.matte, trips: 6, target: [4.6, 0], park: [2.6, 2.6], parkHeading: Math.PI / 2, fkColor: 0xe8b83a, vest: 0x2fb870 });
    I.dock.onState = (D, st) => { if (st === "leaving") I.shipV++; };
    const yq = I.dockFleet.addAsphalt(-60, -16.5, -20, 20); yq.position.y = -1.18; I.dockFleet.addRoad({ wallX: 0, zMin: -20, zMax: 20, lamps: [] });
    I.floor = createFleet(THREE, { scene: F.root, mergeGeometries, yardY: 0, reduced });
    const addW = (s, kk, x) => { const w = I.floor.addWorker({ x: x + 1.2, z: 3.9, rot: -Math.PI / 2, scale: 1.45, vest: s === 3 ? 0x3a7bd5 : 0xe5b83a, shirt: 0xe9e6df, hat: 0xf5f5f0 }); w.s = s; w.k = kk; w.group.visible = true; return w; };
    for (let s = 0; s < 5; s++) { I.wk.push(addW(s, 0, machineX(s, 0, false) )); }
    I.wk2 = addW(2, 1, machineX(2, 1, true)); I.wk2.group.visible = false;
    I.floor.addWalker({ pts: [[-44, 7.0], [-20, 6.8], [10, 7.2], [32, 6.8]], speed: 1.1, vest: 0xf08c28, shirt: 0xf3f3f0, hat: 0xffffff, phase: 0.2 });
    // stack lights above each machine (colour comes from the machine state)
    const mkLight = (x) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.7, 14), new THREE.MeshStandardMaterial({ color: 0x3fd07f, emissive: 0x3fd07f, emissiveIntensity: 1.2 })); m.position.set(x, 5.9, -3.6); F.root.add(m); const p = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 1.7, 8), new THREE.MeshStandardMaterial({ color: 0x59626a })); p.position.set(x, 5.0, -3.6); F.root.add(p); return m; };
    for (let s = 0; s < 5; s++) I.lights.push([mkLight(machineX(s, 0, false))]);
    I.lights[2].push(mkLight(machineX(2, 1, true))); I.lights[2][1].visible = false;
    // instanced units and cartons
    I.units = new THREE.InstancedMesh(bracket, new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.38, metalness: 0.7 }), 420); I.units.castShadow = true; I.units.frustumCulled = false; I.units.count = 0; F.root.add(I.units);
    I.cartons = new THREE.InstancedMesh(cartonG, new THREE.MeshStandardMaterial({ color: 0xb8905a, roughness: 0.8 }), 420); I.cartons.castShadow = true; I.cartons.frustumCulled = false; I.cartons.count = 0; F.root.add(I.cartons);
    I.ghost = new THREE.InstancedMesh(cartonG, new THREE.MeshStandardMaterial({ color: 0xff4d3a, roughness: 0.6, transparent: true, opacity: 0.45, emissive: 0xff2a14, emissiveIntensity: 0.5, depthWrite: false }), 120); I.ghost.frustumCulled = false; I.ghost.count = 0; F.root.add(I.ghost);
    I.ring = new THREE.Mesh(new THREE.RingGeometry(5.6, 6.2, 48), new THREE.MeshBasicMaterial({ color: 0xffd23f, transparent: true, opacity: 0.9, side: THREE.DoubleSide, depthWrite: false })); I.ring.rotation.x = -Math.PI / 2; I.ring.position.y = 0.12; I.ring.visible = false; F.root.add(I.ring);
    // DOM labels
    const mkL = (cls, html) => { const el = document.createElement("div"); el.className = "lf-lbl " + cls; el.innerHTML = html; labelRoot.appendChild(el); return el; };
    for (let s = 0; s < 5; s++) { I.lab.push({ el: mkL("lf-plate tt-plate", "<b>" + (s + 1) + " " + NAMES[s] + "</b><span class=ct></span><em class=st></em>"), x: STX[s], y: 0, z: 5.6, kind: "plate", below: 1, s });
      I.lab.push({ el: mkL("lf-plate-s tt-q", "Queue 0"), x: machineX(s, 0, false) - 4.5, y: 2.5, z: 0, kind: "q", s }); }
    I.lab.push({ el: mkL("lf-plate tt-gap", "Units behind takt"), x: 32.5, y: 2.6, z: 3.0, kind: "gap" });
    I.lab.push({ el: mkL("lf-plate-s tt-fg", "Finished goods waiting"), x: DOCK_X, y: 3.4, z: 9, kind: "fg" });
    I.lab.push({ el: mkL("lf-plate-s tt-scr", "Scrap bin"), x: STX[3] + 7.0, y: 2.0, z: -2.6, kind: "scrap" });
    if (k) I.lab.forEach((l) => { l.el.style.display = "none"; });
    F.root.updateMatrixWorld(true); return I;
  }
  inst.push(makeInstance(0)); inst.push(makeInstance(1)); inst[1].F.root.visible = false; inst[1].sun.visible = false;
  let compare = false, playing = false, speed = 1, highlight = -1;

  function setPar(I, on) {
    I.par = on; const F = I.F; F.press2.visible = on; F.mach[2].position.x = machineX(2, 0, on);
    I.wk[2].group.position.x = machineX(2, 0, on) + 1.2; I.wk2.group.visible = on; I.lights[2][1].visible = on; I.lights[2][0].position.x = machineX(2, 0, on); I.wk2.group.position.x = machineX(2, 1, on) + 1.2;
    I.lab.forEach((l) => { if (l.kind === "q" && l.s === 2) l.x = machineX(2, 0, on) - 4.5; });
  }
  /* sim: engine state from TT.create. info: {par, ct:[min..]} for the labels when nothing runs yet */
  function bind(i, sim, info) { const I = inst[i]; I.sim = sim; I.info = info || I.info; I.shipV = 0; I.waiting = 0; I.shipped = 0; I.seen.fill(0); I.lastBoard = -1; if (info) setPar(I, !!info.par); I.dock.skipped = 0; }
  function setCompare(on) {
    compare = !!on; inst[1].F.root.visible = compare; inst[1].sun.visible = compare; inst[1].lab.forEach((l) => { l.el.style.display = compare ? "" : "none"; });
    controls.target.clamp(clampT.min, clampT.max); renderer.shadowMap.needsUpdate = true; resize();
  }
  function placeUnits(I) {
    const S = I.sim; if (!S) { I.units.count = 0; I.cartons.count = 0; I.ghost.count = 0; return; }
    const dummy = new THREE.Object3D(), col = new THREE.Color(); let n = 0; const dtm = Math.min(0.1, I.dt);
    const kf = 1 - Math.exp(-dtm * (reduced ? 40 : 9));
    const put = (u, x, y, z, ry, c) => {
      const id = u.id; if (!I.seen[id]) { I.seen[id] = 1; I.px[id] = x; I.py[id] = y; I.pz[id] = z; } else { I.px[id] += (x - I.px[id]) * kf; I.py[id] += (y - I.py[id]) * kf; I.pz[id] += (z - I.pz[id]) * kf; }
      dummy.position.set(I.px[id], I.py[id], I.pz[id]); dummy.rotation.set(0, ry || 0, 0); dummy.scale.setScalar(1.7); dummy.updateMatrix(); I.units.setMatrixAt(n, dummy.matrix); I.units.setColorAt(n, col.setHex(c)); n++;
    };
    const par = I.par;
    for (let s = 0; s < 5; s++) {
      const x0 = machineX(s, 0, par), sx = S.stat[s];
      sx.buf.forEach((u, j) => put(u, x0 - 2.9 - (j % 8) * SLOT, BELT_Y + 0.02 + Math.floor(j / 8) * 0.62, 0, 0, PCOL[u.prod]));
      sx.mach.forEach((mc, k) => { const u = mc.unit; if (!u) return; const bob = mc.state === "run" ? Math.sin(performance.now() / 160 + u.id) * 0.04 : 0; put(u, machineX(s, k, par), BELT_Y + 0.02 + bob + (mc.state === "run" ? 0.05 : 0), -0.1, 0, u.reworked && s === 3 ? 0xe8b83a : PCOL[u.prod]); });
    }
    let bi = 0; S.units.forEach((u) => { if (u.loc === "bin" && bi < 40) { put(u, STX[3] + 4.6 + (bi % 3) * 0.38 - 0.4, 1.1 + Math.floor(bi / 9) * 0.18, -2.7 + (Math.floor(bi / 3) % 3) * 0.3 - 0.3, bi, 0xe5533d); bi++; } });
    dummy.scale.setScalar(1); I.units.count = n; I.units.instanceMatrix.needsUpdate = true; if (I.units.instanceColor) I.units.instanceColor.needsUpdate = true;
    // finished units ride the belt to the dock, then wait on the slab for the truck
    let m = 0, r = 0, arrived = 0; const outs = []; S.units.forEach((u) => { if (u.loc === "out") outs.push(u); });
    outs.forEach((u) => { if (u.done + TRANSIT <= S.t) arrived++; });
    const arrivedBatches = Math.floor(arrived / BATCH);
    if (!I.dockFleet.motion) I.shipV = arrivedBatches;
    else if (I.shipV < arrivedBatches && !I.dock.busy() && !I.dock.pending) I.dock.request(6);
    I.shipV = Math.min(I.shipV, arrivedBatches); I.waiting = outs.length - I.shipV * BATCH; I.shipped = I.shipV * BATCH; I.arrived = arrived;
    const first = I.shipV * BATCH;
    for (let q = first; q < outs.length; q++) {
      const u = outs[q], p = Math.min(1, Math.max(0, (S.t - u.done) / TRANSIT));
      let x, z, y = BELT_Y + 0.02;
      const x0 = STX[4] + 3.6, L1 = DOCK_X - x0, L2 = 6.5, tot = L1 + L2, d = p * tot;
      const slot = q - first, sx = DOCK_X - 3.0 + (slot % 5) * 1.05, sz = 7.0 + (Math.floor(slot / 5) % 3) * 0.85, sy = 1.2 + Math.floor(slot / 15) * 0.56;
      if (p >= 1) { x = sx; z = sz; y = sy; } else if (d < L1) { x = x0 + d; z = 0; } else { x = DOCK_X; z = d - L1; y = BELT_Y + Math.max(0, (z - 6)) * 0.4; }
      dummy.position.set(x, y, z); dummy.rotation.set(0, 0, 0); dummy.updateMatrix(); I.cartons.setMatrixAt(m, dummy.matrix); m++; if (m >= 419) break;
    }
    I.cartons.count = m; I.cartons.instanceMatrix.needsUpdate = true;
    // missing units: how far behind the customer's pace the line is
    const gap = Math.min(60, Math.max(0, S.dueCount() - S.good)); I.gap = Math.max(0, S.dueCount() - S.good);
    for (let q = 0; q < gap; q++) { dummy.position.set(30.0 + (q % 6) * 1.05, 0.02, 3.2 + Math.floor(q / 6) * 0.85); dummy.rotation.set(0, 0, 0); dummy.updateMatrix(); I.ghost.setMatrixAt(q, dummy.matrix); }
    I.ghost.count = gap; I.ghost.instanceMatrix.needsUpdate = true;
  }
  function boardDraw(I) {
    const S = I.sim, B = I.F.board, g = B.ctx, W = 2048, H = 640; if (!S) { boardIdle(I); return; }
    const sec = Math.floor(S.t / 5); if (sec === I.lastBoard) return; I.lastBoard = sec;
    const due = Math.min(S.dueCount(), S.scn.demand), good = S.good, gap = Math.max(0, due - good), next = (() => { const T = S.takt; const lead = S.dueFn(S.scn.products ? Object.keys(S.scn.products)[0] : "A", 1); if (S.t < lead) return lead - S.t; const k = Math.floor((S.t - lead) / T) + 1; return lead + k * T - S.t; })();
    const mm = (s) => { s = Math.max(0, Math.round(s)); return Math.floor(s / 60) + ":" + String(s % 60).padStart(2, "0"); };
    g.fillStyle = "#0b1015"; g.fillRect(0, 0, W, H); g.fillStyle = "#89ede0"; g.fillRect(0, 0, W, 10); g.fillRect(0, H - 10, W, 10);
    g.textBaseline = "alphabetic"; g.font = "600 44px 'IBM Plex Sans',Arial"; g.fillStyle = "#9fb3c6";
    g.fillText("TAKT TIME (customer pace)", 60, 80); g.fillText("CUSTOMER DUE", 760, 80); g.fillText("GOOD UNITS DONE", 1180, 80); g.fillText("NEXT PULL IN", 1640, 80);
    g.font = "700 190px 'IBM Plex Sans',Arial"; g.fillStyle = "#f0f4f7"; g.fillText(mm(S.takt), 60, 290); g.fillText(String(due), 760, 290); g.fillStyle = "#5df29a"; g.fillText(String(good), 1180, 290); g.fillStyle = "#ffd23f"; g.fillText(mm(next), 1640, 290);
    g.font = "500 40px 'IBM Plex Sans',Arial"; g.fillStyle = "#c8c2b6"; g.fillText("per unit", 60, 350); g.fillText("by now", 760, 350); g.fillText("shipped as good", 1180, 350);
    // pace bar
    const bx = 60, bw = 1928, by = 420, bh = 70, mx = Math.max(1, S.scn.demand);
    g.fillStyle = "#222a31"; g.fillRect(bx, by, bw, bh); g.fillStyle = "#e8b83a"; g.fillRect(bx, by, bw * Math.min(1, due / mx), bh); g.fillStyle = gap > 0 ? "#2fb870" : "#2fb870"; g.fillRect(bx, by + 38, bw * Math.min(1, good / mx), 32);
    g.fillStyle = "#f0f4f7"; g.font = "500 36px 'IBM Plex Sans',Arial"; g.fillText("Gold: units the customer has asked for so far.  Green: good units finished.  Full bar = " + mx + " units.", 60, 540);
    g.font = "700 64px 'IBM Plex Sans',Arial"; g.fillStyle = gap > 0 ? "#ff6b57" : "#5df29a"; g.fillText(gap > 0 ? "BEHIND by " + gap + " units" : "ON PACE", 60, 600);
    B.t.needsUpdate = true;
  }
  function boardIdle(I) {
    const d = I.info || {}, key = JSON.stringify([d.takt, d.demand, d.net]); if (I.lastBoard === key) return; I.lastBoard = key; const B = I.F.board, g = B.ctx, W = 2048, H = 640;
    const mm = (s) => { s = Math.round(s * 60); return Math.floor(s / 60) + ":" + String(s % 60).padStart(2, "0"); };
    g.fillStyle = "#0b1015"; g.fillRect(0, 0, W, H); g.fillStyle = "#89ede0"; g.fillRect(0, 0, W, 10); g.fillRect(0, H - 10, W, 10);
    g.font = "600 44px 'IBM Plex Sans',Arial"; g.fillStyle = "#9fb3c6"; g.fillText("TAKT TIME (customer pace)", 60, 80); g.fillText("CUSTOMER DEMAND", 760, 80); g.fillText("NET AVAILABLE TIME", 1300, 80);
    g.font = "700 190px 'IBM Plex Sans',Arial"; g.fillStyle = "#f0f4f7"; g.fillText(d.takt ? mm(d.takt) : "?", 60, 290); g.fillText(d.demand || "-", 760, 290); g.fillText(d.net ? d.net : "-", 1300, 290);
    g.font = "500 40px 'IBM Plex Sans',Arial"; g.fillStyle = "#c8c2b6"; g.fillText(d.takt ? "min per unit" : "calculate it", 60, 350); g.fillText("good units", 760, 350); g.fillText("minutes", 1300, 350);
    g.font = "600 52px 'IBM Plex Sans',Arial"; g.fillStyle = "#ffd23f"; g.fillText("Press Start: this board then tracks the customer against the line", 60, 520);
    B.t.needsUpdate = true;
  }
  /* ---------- labels ---------- */
  const v3 = new THREE.Vector3();
  function updateLabels(I, vx, vw, vh, w) {
    const S = I.sim, d = I.info || {};
    I.lab.forEach((l) => {
      if (l.kind === "plate") {
        const st = S ? S.stat[l.s].mach.map((mc) => mc.state) : ["idle"]; let worst = st[0]; const rank = { down: 6, noop: 6, minor: 5, short: 5, blocked: 3, starved: 2, run: 1, idle: 0 }; st.forEach((q) => { if ((rank[q] || 0) > (rank[worst] || 0)) worst = q; });
        const txt = S ? (STATE_TXT[worst] || "") : "Ready"; l.el.querySelector(".st").textContent = txt; l.el.querySelector(".st").style.color = STATE_COL[worst] || "#9fb3c6";
        const ct = d.ct ? d.ct[l.s] : null; l.el.querySelector(".ct").textContent = ct == null ? "" : (window.TT.fmtMin(ct) + " per unit" + (l.s === 2 && I.par ? " x2 presses" : ""));
        l.el.classList.toggle("tt-bn", highlight === l.s);
      } else if (l.kind === "q") { const q = S ? S.stat[l.s].buf.length : 0; l.el.textContent = "Queue " + q; l.el.style.display = q > 0 && (I.k === 0 || compare) ? "" : "none"; l.el.classList.toggle("tt-full", S && q >= S.cap); }
      else if (l.kind === "gap") { const g = I.gap || 0; l.el.textContent = g ? g + " units behind takt (red outlines)" : "On pace"; l.el.style.display = g && (I.k === 0 || compare) ? "" : "none"; }
      else if (l.kind === "fg") { l.el.textContent = "Waiting: " + (S ? Math.max(0, I.waiting || 0) : 0) + " | Shipped: " + (S ? I.shipped || 0 : 0); }
      else if (l.kind === "scrap") { l.el.textContent = "Scrap bin: " + (S ? S.scrap : 0); l.el.style.display = S && S.scrap && (I.k === 0 || compare) ? "" : "none"; }
      v3.set(l.x, l.y, l.z + (I.k ? ZOFF : 0)).project(I.cam);
      const vis = v3.z < 1 && Math.abs(v3.x) < 1.2 && Math.abs(v3.y) < 1.2;
      l.el.style.visibility = vis ? "visible" : "hidden";
      l.el.style.transform = "translate(" + Math.round(vx + (v3.x * 0.5 + 0.5) * vw) + "px," + Math.round((-v3.y * 0.5 + 0.5) * vh) + "px) translate(-50%," + (l.below ? "4px" : "-100%") + ")";
    });
  }
  /* ---------- frame ---------- */
  let clockT = performance.now(), frames = 0, acc = 0, shadowTick = 0, tmr = 0;
  function frame(dtO) {
    const now = performance.now(), dt = dtO != null ? dtO : Math.min(0.1, (now - clockT) / 1000); clockT = now; api.dt = dt;
    if (dtO == null) { frames++; acc += dt; if (acc > 1.5) { const fps = frames / acc; api.fps = fps; if (fps < 24 && pr > 0.7) { pr = Math.max(0.7, pr * 0.85); resize(); } else if (fps > 52 && pr < MAXPR) { pr = Math.min(MAXPR, pr * 1.1); resize(); } frames = 0; acc = 0; } }
    if (tween) { tween.t = Math.min(1, (now-tween.started)/1000); const k = ease(tween.t); camA.position.lerpVectors(tween.p0, tween.p1, k); controls.target.lerpVectors(tween.t0, tween.t1, k); if (tween.t >= 1) tween = null; }
    controls.target.clamp(clampT.min, clampT.max); controls.update();
    camB.position.copy(camA.position).z += ZOFF; camB.quaternion.copy(camA.quaternion);
    inst.forEach((I) => {
      if (I.k && !compare) return; I.dt = dt;
      placeUnits(I); I.floor.update(dt); I.dockFleet.update(dt);
      const S = I.sim;
      for (let s = 0; s < 5; s++) { const mcs = S ? S.stat[s].mach : [], lights = I.lights[s];
        lights.forEach((lm, k) => { const st = mcs[k] ? mcs[k].state : "idle"; if (lm.userData.state !== st) { lm.userData.state = st; lm.material.color.set(STATE_COL[st] || "#9fb3c6"); lm.material.emissive.copy(lm.material.color); } lm.material.emissiveIntensity = st === "down" ? 1.0 + Math.sin(now / 150) * 0.9 : 1.2; });
        const w = k2w(I, s, 0); if (w) w.active = !mcs[0] ? 0.3 : mcs[0].state === "run" ? 1 : 0.15; }
      if (I.par && I.wk2) I.wk2.active = S && S.stat[2].mach[1] && S.stat[2].mach[1].state === "run" ? 1 : 0.15;
      if (I.k === 0) { I.ring.visible = highlight >= 0; if (highlight >= 0) { I.ring.position.x = I.par && highlight === 2 ? STX[2] : STX[highlight]; I.ring.position.z = -2.0; const sc = 1 + Math.sin(now / 280) * 0.07 + (highlight === 2 && I.par ? 0.6 : 0); I.ring.scale.set(sc * (highlight === 2 && I.par ? 1.5 : 1), sc, sc); } }
      else { I.ring.visible = highlight >= 0; if (highlight >= 0) { I.ring.position.x = STX[highlight]; I.ring.position.z = -2.0; } }
      tmr += dt; boardDraw(I);
    });
    shadowTick++; if (shadowTick % (compact ? 6 : 4) === 0) renderer.shadowMap.needsUpdate = true;
    render();
  }
  const k2w = (I, s, k) => I.wk[s];
  function render() {
    const W = canvas.clientWidth, H = canvas.clientHeight; if (!W) return;
    if (compare) {
      const hw = Math.floor(W / 2); camA.aspect = camB.aspect = hw / H; camA.clearViewOffset(); camB.clearViewOffset(); camA.updateProjectionMatrix(); camB.updateProjectionMatrix();
      renderer.setScissorTest(true);
      renderer.setViewport(0, 0, hw, H); renderer.setScissor(0, 0, hw, H); inst[0].F.root.visible = true; inst[1].F.root.visible = true; renderer.render(scene, camB);   // left: baseline (instance 1)
      renderer.setViewport(hw, 0, W - hw, H); renderer.setScissor(hw, 0, W - hw, H); renderer.render(scene, camA);
      renderer.setScissorTest(false);
      updateLabels(inst[1], 0, hw, H, W); updateLabels(inst[0], hw, W - hw, H, W);
    } else {
      camA.aspect = W / H; freeFrame(camA, stage, W, H); renderer.setViewport(0, 0, W, H); renderer.render(scene, camA); updateLabels(inst[0], 0, W, H, W);
    }
  }
  function resize() { const W = stage.clientWidth, H = stage.clientHeight; if (!W || !H) return; renderer.setPixelRatio(pr); renderer.setSize(W, H, false); camA.aspect = W / H; camA.updateProjectionMatrix(); render(); }
  let wb = -1; window.addEventListener("resize", () => { const W = stage.clientWidth, b = W < 600 ? 0 : W < 900 ? 1 : 2; if (b !== wb) { if (wb >= 0 && !api.moved) go("all", true); wb = b; } resize(); }); watchPanels(stage, () => setTimeout(resize, 30));
  const api = { dt: 0.016, fps: 0, go, bind, setCompare, frame, resize, setHighlight: (s) => { highlight = s == null ? -1 : s; }, setPar: (i, on) => setPar(inst[i], on), inst,
    setInfo: (i, info) => { inst[i].info = info; setPar(inst[i], !!info.par); }, stationNames: NAMES, reduced, rendererInfo: () => renderer.info.render, dispose: () => { try { renderer.dispose(); } catch (e) { } },
    setLabelsVisible: (on) => { labelRoot.style.display = on ? "" : "none"; }, freshDock: (i) => { inst[i].shipV = 0; } };
  { const W = stage.clientWidth; wb = W < 600 ? 0 : W < 900 ? 1 : 2; go("all", true); }
  resize(); renderer.shadowMap.needsUpdate = true;
  return api;
}
