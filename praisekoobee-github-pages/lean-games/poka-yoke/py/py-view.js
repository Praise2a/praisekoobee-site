/* Poka-Yoke: The Error-Proofing Factory. 3D scene, replay, camera and picking.
   The view draws what the engine has already computed. It never decides anything. */
import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { create as createFleet } from "/lean-games/vendor/fleet/lg-fleet.js";
import { freeFrame, watchPanels } from "../../lg-free.js?v=leanqa1";
import { buildFactory, applyPlan, STPOS, PATH, mat, Mb, tex } from "./py-factory.js?v=leanqa1";

const PYV = (window.PYV = {});
const ZOFF = 300;                       // the "after" factory sits beside the "before" one, for the side-by-side view
const V = 6.5, DW = 0.9, DT = 0.7, IV = 0.35;
const COL = { ok: 0x9fb3c6, bad: 0xe5533d, held: 0xe8b83a, fixed: 0x7fd6a0 };
const CARTON = { ok: 0xb8905a, bad: 0xe5533d, held: 0xe8b83a, fixed: 0x7fd6a0 };
const NAMES = ["", "Material ID", "Orientation", "Assembly", "Fasteners", "Machining", "Inspection", "Packaging", "Shipping"];
const FULL = ["", "Material identification", "Component orientation", "Assembly", "Fastener installation", "Machine processing", "Inspection", "Packaging and labeling", "Shipping"];
const EVCOL = { prev: 0x3fd07f, det: 0xe8b83a, miss: 0xe5533d, leak: 0xe5533d, fa: 0x5dd5ff };
const ease = (t) => t * t * (3 - 2 * t);

PYV.NAMES = NAMES;
PYV.create = function (canvas, stage, labelRoot, opts) {
  opts = opts || {};
  let renderer;
  try { renderer = new THREE.WebGLRenderer({ canvas, antialias: !opts.lite, powerPreference: "high-performance" }); } catch (e) { return null; }
  const reduced = !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  const coarse = matchMedia("(pointer:coarse)").matches;
  const MAXPR = Math.min(window.devicePixelRatio || 1, opts.lite || coarse ? 1 : 1.35); let pr = MAXPR; renderer.setPixelRatio(pr);
  renderer.shadowMap.enabled = !opts.lite; renderer.shadowMap.type = THREE.PCFShadowMap; renderer.shadowMap.autoUpdate = false;
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.0; renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.setClearColor(0x14181c, 1);
  const scene = new THREE.Scene(); scene.background = new THREE.Color(0xcfdbe6); scene.fog = new THREE.Fog(0xcfdbe6, 260, 560);
  const pm = new THREE.PMREMGenerator(renderer); scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture; scene.environmentIntensity = 0.7;
  scene.add(new THREE.HemisphereLight(0xf2f6ff, 0x8a8478, 0.95));
  const sun = new THREE.DirectionalLight(0xfff4e2, 2.8); sun.position.set(18, 52, 30); sun.castShadow = !opts.lite; sun.shadow.mapSize.set(coarse ? 1024 : 1536, coarse ? 1024 : 1536);
  const sc = sun.shadow.camera; sc.left = -55; sc.right = 55; sc.top = 34; sc.bottom = -34; sc.near = 5; sc.far = 150; sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.04; scene.add(sun, sun.target);
  const surround = new THREE.Mesh(new THREE.PlaneGeometry(1400, 1400), new THREE.MeshStandardMaterial({ color: 0xb4bcc2, roughness: 1 })); surround.rotation.x = -Math.PI / 2; surround.position.y = -0.05; surround.position.z = 150; scene.add(surround);

  const camA = new THREE.PerspectiveCamera(34, 1.7, 0.5, 900), camB = new THREE.PerspectiveCamera(34, 1.7, 0.5, 900);
  const controls = new OrbitControls(camA, canvas); controls.enableDamping = true; controls.dampingFactor = 0.08; controls.maxPolarAngle = Math.PI * 0.49; controls.minDistance = 4; controls.maxDistance = 150; controls.screenSpacePanning = false;
  controls.keys = { LEFT: "ArrowLeft", UP: "ArrowUp", RIGHT: "ArrowRight", BOTTOM: "ArrowDown" }; controls.listenToKeyEvents(stage);
  const clampT = { min: new THREE.Vector3(-70, 0, -40), max: new THREE.Vector3(70, 10, 60) };

  /* ---------- presets ---------- */
  const PRESETS = { all: { p: [-8, 28, 35], t: [-8, 0, 1] }, line: { p: [-2, 82, 20], t: [-2, 0, 0] }, dock: { p: [-14, 9, -2], t: [-26, 1.4, 12] }, hero: { p: [-12, 7.5, -8], t: [-19, 1.6, -15] } };
  for (let n = 1; n <= 8; n++) { const s = STPOS[n], top = n <= 5; PRESETS["s" + n] = n === 8 ? { p: [s[0] - 10, 9, s[1] + 17], t: [s[0], 1.2, s[1] + 2] } : { p: [s[0] + (top ? 1.2 : -1.2), 6.6, s[1] + (top ? 10.5 : -9.5)], t: [s[0] + (top ? 0.8 : -0.8), 0.4, s[1] - (top ? 1.2 : -1.2)] }; }
  let tween = null, view = "all";
  function go(name, instant) {
    const q = PRESETS[name]; if (!q) return; view = name; const dz = split && false ? 0 : 0;
    const p1 = new THREE.Vector3(q.p[0], q.p[1], q.p[2] + dz), t1 = new THREE.Vector3(q.t[0], q.t[1], q.t[2] + dz);
    if (name === "all" || name === "line") { const W0 = stage.clientWidth || 1200, sr0 = stage.getBoundingClientRect(); let L0 = 0, R0 = 0; if (W0 >= 900) document.querySelectorAll(".lf-panel").forEach((pn) => { const cs = getComputedStyle(pn); if (cs.display === "none") return; const r = pn.getBoundingClientRect(); if (r.width < 10) return; if (r.left + r.width / 2 < sr0.left + W0 / 2) L0 = Math.max(L0, r.right - sr0.left); else R0 = Math.max(R0, sr0.right - r.left); }); const frac = Math.max(0.2, (W0 - L0 - R0 - 24) / W0), f = Math.min(2, Math.max(1, 0.58 / frac)); p1.sub(t1).multiplyScalar(f).add(t1); }
    if (instant || reduced) { camA.position.copy(p1); controls.target.copy(t1); tween = null; } else tween = { t: 0, p0: camA.position.clone(), p1, t0: controls.target.clone(), t1 };
  }
  camA.position.set(...PRESETS.all.p); controls.target.set(...PRESETS.all.t);

  /* ---------- two factories: before (A) and after (B) ---------- */
  const inst = [];
  function makeInstance(k) {
    const I = { k, F: buildFactory(), tl: [], ev: [], evi: 0, res: null, labels: [], wk: {}, floats: [], rings: [], units: null, cartons: null, show: true, walkers: [], step: 0, cam: k ? camB : camA };
    I.root = I.F.root; I.root.position.z = k ? ZOFF : 0; scene.add(I.root);
    // fleet for the dock (truck) and one for the floor (forklift, supervisor)
    const fgrp = new THREE.Group(); fgrp.position.set(STPOS[8][0], 1.2, STPOS[8][1] + 2.9); fgrp.rotation.y = Math.PI / 2; I.root.add(fgrp);
    I.dockFleet = createFleet(THREE, { scene: fgrp, mergeGeometries, yardY: -1.2, reduced });
    I.dock = I.dockFleet.addDock({ name: "Customer pickup", bare: true, wallX: 0, zd: 0, k: 1, mode: "load", cab: 0x2d5a8a, logo: "CUSTOMER", logoBg: "#eceae4", logoFg: "#2d5a8a", palletGeo: I.dockFleet.palletGeo("carton"), palletMat: I.dockFleet.matte, trips: 3, target: [4.6, 0], park: [2.6, 2.6], parkHeading: Math.PI / 2, fkColor: 0xe8b83a, vest: 0x2fb870 });
    const yq = I.dockFleet.addAsphalt(-80, -16.5, -36, 36); yq.position.y = -1.18; I.dockFleet.addRoad({ wallX: 0, zMin: -36, zMax: 36, lamps: [-30, 0, 30] });
    I.floor = createFleet(THREE, { scene: I.root, mergeGeometries, yardY: 0, reduced });
    for (let n = 1; n <= 8; n++) { if (n === 8) continue; const top = n <= 5, p = STPOS[n]; I.wk[n] = I.floor.addWorker({ x: p[0] + (n === 5 ? -3.0 : 1.5), z: p[1] + (top ? 3.9 : -3.9), rot: top ? -Math.PI / 2 : Math.PI / 2, scale: 1.45, vest: n === 6 ? 0x3a7bd5 : 0xe5b83a, shirt: 0xe9ecef, hat: n % 2 ? 0xf2f2f2 : 0xe5b83a, phase: n * 1.3 }); }
    I.floor.addWalker({ pts: [[-44, 0.6], [-20, 0.2], [4, 0.8], [30, 0.4]], speed: 1.1, vest: 0xf08c28, shirt: 0xf3f3f0, hat: 0xffffff, phase: 0.2 });
    I.floor.addWalker({ pts: [[-6, 20], [10, 20.5], [26, 19.5]], speed: 0.8, vest: 0x2fb870, shirt: 0xe9ecef, hat: 0xffffff, phase: 1.1 });
    I.floor.addWalker({ pts: [[-30, -17], [-10, -17.5], [18, -16.8]], speed: 0.9, vest: 0x3a7bd5, shirt: 0xe9ecef, hat: 0xe5b83a, phase: 2.4 });
    I.floor.addWorker({ x: 29.5, z: 6, rot: Math.PI / 2, scale: 1.45, vest: 0xe5b83a, shirt: 0xe9ecef, hat: 0xf2f2f2, phase: 0.7 });
    I.haul = I.floor.addHauler({ home: [-40, -12], heading: 0, color: 0xe5a62a, vest: 0xf08c28, palletGeo: I.floor.palletGeo("parts"), palletMat: I.floor.matte });
    I.nextHaul = 4;
    I.hand = {}; for (let n = 1; n <= 7; n++) { const hm = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.14, 0.26), new THREE.MeshStandardMaterial({ color: n === 3 ? 0x4aa3df : 0xc9d1d8, roughness: 0.35, metalness: 0.7 })); hm.castShadow = true; hm.visible = false; I.root.add(hm); I.hand[n] = hm; }
    // units (brackets) and cartons
    const bl = new Mb(); bl.box(0.7, 0.14, 0.5, 0, 0.07, 0, 0xffffff, "metal"); bl.box(0.14, 0.4, 0.5, -0.28, 0.34, 0, 0xffffff, "metal"); bl.box(0.3, 0.07, 0.3, 0.26, 0.12, 0.36, 0xffffff, "metal"); bl.box(0.34, 0.22, 0.34, 0.1, 0.25, 0, 0xffffff, "metal");
    const bg = mergeGeometries(bl.l.metal.map((q) => (q.index ? q.toNonIndexed() : q)), false);
    I.units = new THREE.InstancedMesh(bg, new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.38, metalness: 0.75, vertexColors: true }), 260); I.units.castShadow = true; I.units.frustumCulled = false; I.units.count = 0; I.root.add(I.units);
    const cg = new THREE.BoxGeometry(0.85, 0.55, 0.65); cg.translate(0, 0.27, 0);
    I.cartons = new THREE.InstancedMesh(cg, new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.8 }), 260); I.cartons.castShadow = true; I.cartons.frustumCulled = false; I.cartons.count = 0; I.root.add(I.cartons);
    // burst rings for events
    for (let i = 0; i < 20; i++) { const m = new THREE.Mesh(new THREE.RingGeometry(0.5, 0.62, 32), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0, side: THREE.DoubleSide, depthWrite: false })); m.rotation.x = -Math.PI / 2; m.visible = false; I.root.add(m); I.rings.push({ m, life: 0 }); }
    // DOM labels
    for (let n = 1; n <= 8; n++) { const el = document.createElement("div"); el.className = "lf-lbl lf-plate py-plate"; el.textContent = n + " " + NAMES[n]; labelRoot.appendChild(el); I.labels.push({ el, st: n, x: STPOS[n][0], y: 5.4 + (n <= 5 ? (n % 2) * 1.7 : 0), z: STPOS[n][1] + (n === 8 ? 0 : 0) }); }
    I.root.updateMatrixWorld(true);
    return I;
  }
  inst.push(makeInstance(0)); inst.push(makeInstance(1)); inst[1].root.visible = false; inst[1].labels.forEach((l) => { l.el.style.display = "none"; });
  let split = false;

  /* ---------- hands-on bench for the orientation mission ---------- */
  const hero = (() => {
    const g = new THREE.Group(); g.position.set(-19, 0, -16.5); g.visible = false; inst[0].root.add(g);
    const b = new Mb(); b.box(3.0, 0.9, 1.9, 0, 0.45, 0, 0x59626a); b.box(3.1, 0.08, 2.0, 0, 0.94, 0, 0xd7dcdf, "metal"); b.box(1.5, 0.12, 1.0, 0, 1.04, 0, 0x424b53, "metal"); for (const sx of [-0.4, 0.4]) b.cyl(0.09, 0.09, 0.05, sx, 1.1, 0, 0x0f1114, "matte"); b.box(0.12, 0.1, 0.3, 0.8, 1.1, 0, 0x2a2f35, "metal"); b.build(g);
    const key = new THREE.Group(); const kb = new Mb(); kb.box(0.16, 0.34, 0.26, 0.8, 1.22, 0, 0xe8b83a, "metal"); kb.cyl(0.07, 0.07, 0.32, -0.4, 1.28, 0.12, 0xe8b83a); kb.cyl(0.07, 0.07, 0.32, 0.4, 1.28, -0.12, 0xe8b83a); kb.build(key); key.visible = false; g.add(key);
    const part = new THREE.Group(); const pb = new Mb(); pb.box(1.3, 0.2, 0.9, 0, 0.1, 0, 0x9fb3c6, "metal"); pb.box(0.2, 0.62, 0.9, -0.55, 0.45, 0, 0x9fb3c6, "metal"); pb.box(0.5, 0.12, 0.5, 0.45, 0.1, 0.62, 0x9fb3c6, "metal"); pb.box(0.2, 0.06, 0.2, 0.65, 0.23, 0.0, 0xe8b83a, "matte"); pb.cyl(0.07, 0.07, 0.04, -0.3, 0.22, 0.2, 0x0f1114, "matte"); pb.build(part);
    const flag = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.3, 4), new THREE.MeshStandardMaterial({ color: 0x3fd07f, emissive: 0x3fd07f, emissiveIntensity: 0.6 })); flag.position.set(0.65, 0.5, 0); part.add(flag);
    part.position.set(0, 1.9, 0); g.add(part);
    const pad = new THREE.Mesh(new THREE.CircleGeometry(0.5, 20), new THREE.MeshBasicMaterial({ color: 0xe5533d, transparent: true, opacity: 0 })); pad.rotation.x = -Math.PI / 2; pad.position.set(0, 1.12, 0); g.add(pad);
    const H = { g, part, key, rot: 0, anim: null, pad, result: null };
    H.setRot = (k) => { H.rot = ((k % 4) + 4) % 4; H.target = H.rot * Math.PI / 2; };
    H.show = (on, keyed) => { g.visible = on; key.visible = !!keyed; H.part.rotation.y = 0; H.setRot(0); H.part.position.set(0, 1.9, 0); H.anim = null; };
    H.attempt = (mode) => { H.anim = { t: 0, mode, y0: H.part.position.y }; };   // mode: "seat" | "block"
    H.update = (dt) => {
      if (!g.visible) return;
      const d = H.target - H.part.rotation.y; H.part.rotation.y += Math.abs(d) < 0.01 ? d : d * Math.min(1, dt * 9);
      const a = H.anim; if (!a) return;
      a.t += dt; const u = Math.min(1, a.t / 0.9);
      if (a.mode === "seat") { H.part.position.y = 1.9 - ease(u) * 0.78; if (u >= 1) { H.anim = null; H.done && H.done("seat"); } }
      else { const lim = u < 0.55 ? ease(u / 0.55) * 0.5 : 0.5 - Math.sin((u - 0.55) * 14) * 0.03 * (1 - u); H.part.position.y = 1.9 - lim; pad.material.opacity = u > 0.5 ? 0.6 * (1 - u) * 2 : 0; if (u >= 1) { H.anim = null; pad.material.opacity = 0; H.done && H.done("block"); } }
    };
    return H;
  })();

  /* ---------- replay ---------- */
  const NP = PATH.length;
  function buildTimeline(rec) {
    let t = 0, pos = [PATH[0].p[0], PATH[0].y, PATH[0].p[1]]; const segs = [], states = [{ t: 0, s: "ok" }], evs = [], seenErr = {}, visit = {}; let gone = null, k = 1;
    const push = (to, dur) => { segs.push({ t0: t, t1: t + dur, a: pos, b: to }); t += dur; pos = to; };
    const stop = (dur) => { segs.push({ t0: t, t1: t + dur, a: pos, b: pos }); t += dur; };
    for (; k < NP && gone == null; k++) {
      const n = PATH[k], to = [n.p[0], n.y, n.p[1]]; const d = Math.hypot(to[0] - pos[0], to[2] - pos[2]); push(to, Math.max(0.3, d / V));
      if (!n.st) continue;
      const here = rec.ev.filter((e) => e.st === n.st); const tEv = t + 0.35; visit[n.st] = tEv;
      here.forEach((e) => evs.push({ t: tEv, c: e.c, st: e.st, o: e.o, fm: e.fm, by: e.by, w: e.w, sc: e.sc }));
      rec.ev.forEach((e) => { if (e.o === n.st && e.c !== "prev") states.push({ t: tEv, s: "bad" }); });
      rec.ev.forEach((e) => { if (e.o === n.st && e.c !== "prev" && e.c !== "fa" && e.fm && !seenErr[e.fm + n.st]) { seenErr[e.fm + n.st] = 1; evs.push({ t: t - 0.5, c: "err", st: n.st, fm: e.fm }); } });
      const fa = here.some((e) => e.c === "fa");
      const det = here.find((e) => e.c === "det");
      stop(DW + (fa ? 1.0 : 0));
      if (det) {
        states.push({ t: tEv + 0.05, s: "held" });
        const top = n.st <= 5, side = top ? 1 : -1; const dp = [n.p[0], n.y - 0.05, n.p[1] + side * 2.5];
        push(dp, DT);
        if (det.sc) { stop(1.1); gone = t; states.push({ t, s: "ok" }); }
        else { stop(1.6); states.push({ t, s: "fixed" }); push([n.p[0], n.y, n.p[1]], DT); }
      }
    }
    evs.forEach((ev) => { ev.g = (ev.o && visit[ev.o] != null) ? visit[ev.o] : ev.t; });
    return { segs, states, evs, end: gone != null ? gone : t, scrap: gone != null, tStations: null };
  }
  function pose(T, tr, out) {
    const s = T.segs; if (tr <= 0) { out[0] = s[0].a[0]; out[1] = s[0].a[1]; out[2] = s[0].a[2]; return true; }
    for (let i = 0; i < s.length; i++) { const q = s[i]; if (tr <= q.t1) { const u = q.t1 > q.t0 ? (tr - q.t0) / (q.t1 - q.t0) : 1, e = q.a === q.b ? 0 : ease(u); out[0] = q.a[0] + (q.b[0] - q.a[0]) * e; out[1] = q.a[1] + (q.b[1] - q.a[1]) * e; out[2] = q.a[2] + (q.b[2] - q.a[2]) * e; return true; } }
    return false;
  }
  const dummy = new THREE.Object3D(), col = new THREE.Color(), tmp = [0, 0, 0];
  let showHidden = true;
  const S7T = PATH.findIndex((n) => n.st === 7);

  function setReplay(I, res) {
    I.res = res; I.tl = []; I.ev = []; I.evi = 0; I.lastTr = -1;
    if (!res) { I.units.count = 0; I.cartons.count = 0; return; }
    res.recs.forEach((r, u) => { const T = buildTimeline(r); T.u = u; T.t0 = u * IV; I.tl.push(T); T.evs.forEach((e) => I.ev.push({ T: T.t0 + e.t, G: T.t0 + (e.g != null ? e.g : e.t), c: e.c, st: e.st, fm: e.fm, by: e.by, w: e.w, u })); });
    I.ev.sort((a, b) => a.T - b.T);
    I.duration = res.recs.length * IV + Math.max.apply(null, I.tl.map((x) => x.end));
    I.exit = I.tl.map((T) => T.t0 + T.end);
  }

  function burst(I, x, y, z, hex, big) { const r = I.rings.find((q) => q.life <= 0); if (!r) return; r.life = 1; r.big = big ? 1.8 : 1; r.m.position.set(x, y, z); r.m.material.color.setHex(hex); r.m.visible = true; }
  const floatPool = []; function floatText(I, st, text, cls) {
    if (I.k && !split) return; const el = document.createElement("div"); el.className = "lf-lbl lf-float " + cls; el.textContent = text; labelRoot.appendChild(el); const p = STPOS[st];
    I.floats.push({ el, x: p[0] + 3.8, y: 3.0, z: p[1], life: 2.2 }); if (I.floats.length > 6) { const q = I.floats.shift(); q.el.remove(); }
  }
  const FT = { err: ["", "bad"], prev: ["Prevented", "ok"], det: ["Detected", "warn"], miss: ["Missed", "bad"], leak: ["Contained? No", "bad"], fa: ["False alarm", "info"] };
  function fire(I, e) {
    const S = I.F.st[e.st]; if (!S) return; const p = STPOS[e.st];
    if (e.c === "err") { burst(I, p[0], 0.1, p[1], 0xe5533d, false); S.flash = 0.8; S.flashCol = 0; if (!(I.k && !split)) floatText(I, e.st, "Mistake: " + ((window.PYD && PYD.FM[e.fm] && PYD.FM[e.fm].name) || "error"), "bad"); return; }
    burst(I, p[0], 0.1, p[1], EVCOL[e.c] || 0xffffff, e.c === "miss" || e.c === "leak");
    S.flash = 1; S.flashCol = e.c === "prev" ? 2 : e.c === "det" || e.c === "fa" ? 1 : 0;
    S.props.forEach((q) => { if (q.id === e.by || (e.c === "det" && q.id === "autorej")) q.pulse(EVCOL[e.c]); });
    if (e.c !== "miss" || true) { const f = FT[e.c]; if (f && (e.c !== "prev" || Math.random() < 0.55)) floatText(I, e.st, f[0], f[1]); }
  }

  function stepReplay(I, tr, prev, playing) {
    if (!I.res) return;
    if (playing && tr >= prev && tr - prev < 1.5) { while (I.evi < I.ev.length && I.ev[I.evi].T <= tr) { if (I.ev[I.evi].T > prev) fire(I, I.ev[I.evi]); I.evi++; } }
    else { I.evi = 0; while (I.evi < I.ev.length && I.ev[I.evi].T <= tr) I.evi++; }
    // draw units
    let nu = 0, nc = 0; const N = I.tl.length; const occ = {}; I.idU = []; I.idC = [];
    for (let u = Math.max(0, Math.floor((tr - 60) / IV)); u < N; u++) {
      const T = I.tl[u], rel = tr - T.t0; if (rel < 0) break; if (rel > T.end) continue;
      if (!pose(T, rel, tmp)) continue;
      for (let q = 1; q <= 7; q++) if (Math.abs(tmp[0] - STPOS[q][0]) < 1.8 && Math.abs(tmp[2] - STPOS[q][1]) < 1.8) occ[q] = 1;
      let st = "ok"; for (let i = T.states.length - 1; i >= 0; i--) if (T.states[i].t <= rel) { st = T.states[i].s; break; }
      if (!showHidden && st === "bad") st = "ok";
      // after packaging the unit is in a carton
      const seg = T.segs; let inCarton = false; for (let i = 0; i < seg.length; i++) if (seg[i].t0 <= rel && Math.abs(seg[i].b[0] - STPOS[7][0]) < 0.01 && Math.abs(seg[i].b[2] - STPOS[7][1]) < 0.01 && rel > seg[i].t1) { inCarton = true; break; }
      if (!inCarton && rel > T.end * 0.5) { const q7 = seg.find((q) => Math.abs(q.b[0] - STPOS[7][0]) < 0.01 && Math.abs(q.b[2] - STPOS[7][1]) < 0.01); if (q7 && rel > q7.t1) inCarton = true; }
      dummy.position.set(tmp[0], tmp[1] + 0.02, tmp[2]); dummy.rotation.set(0, (tmp[0] > 24 || tmp[0] < -26 && false) ? Math.PI / 2 : 0, 0);
      const seg0 = T.segs.find((q) => rel <= q.t1); if (seg0 && seg0.a !== seg0.b) { const dx = seg0.b[0] - seg0.a[0], dz = seg0.b[2] - seg0.a[2]; dummy.rotation.y = -Math.atan2(dz, dx); }
      dummy.updateMatrix();
      if (inCarton) { if (nc < 260) { I.cartons.setMatrixAt(nc, dummy.matrix); col.setHex(CARTON[st]); I.cartons.setColorAt(nc, col); I.idC[nc] = u; nc++; } }
      else if (nu < 260) { I.units.setMatrixAt(nu, dummy.matrix); col.setHex(COL[st]); I.units.setColorAt(nu, col); I.idU[nu] = u; nu++; }
    }
    for (let q = 1; q <= 7; q++) if (I.wk[q]) I.wk[q].active = occ[q] ? 1 : 0.2;
    I.units.count = nu; I.cartons.count = nc; I.units.instanceMatrix.needsUpdate = true; I.cartons.instanceMatrix.needsUpdate = true;
    if (I.units.instanceColor) I.units.instanceColor.needsUpdate = true; if (I.cartons.instanceColor) I.cartons.instanceColor.needsUpdate = true;
  }

  /* ---------- labels and layout ---------- */
  let W = 0, H = 0, rect = { x: 0, y: 0, w: 1, h: 1 }, vp = [];
  function freeRegion() {
    let L = 0, R = 0; const sr = stage.getBoundingClientRect();
    if (W >= 900) document.querySelectorAll(".lf-panel").forEach((p) => { const cs = getComputedStyle(p); if (cs.display === "none" || cs.visibility === "hidden") return; const r = p.getBoundingClientRect(); if (r.width < 10 || r.height < 10) return; if (r.left + r.width / 2 < sr.left + W / 2) L = Math.max(L, r.right - sr.left); else R = Math.max(R, sr.right - r.left); });
    if (W - L - R < 380) { L = 0; R = 0; }
    return { x: L, w: W - L - R };
  }
  let layoutStack = true;
  function resize() {
    const r = stage.getBoundingClientRect(); W = Math.max(300, Math.round(r.width)); H = Math.max(260, Math.round(r.height));
    renderer.setPixelRatio(pr); renderer.setSize(W, H, false); canvas.style.height = H + "px";
    if (!split) { vp = [{ x: 0, y: 0, w: W, h: H }]; camA.aspect = W / H; camA.updateProjectionMatrix(); freeFrame(camA, stage, W, H); }
    else {
      const f = freeRegion(); camA.clearViewOffset();
      if (layoutStack) vp = [{ x: f.x, y: 56, w: f.w, h: (H - 56 - 40) / 2 }, { x: f.x, y: 56 + (H - 56 - 40) / 2, w: f.w, h: (H - 56 - 40) / 2 }];
      else vp = [{ x: f.x, y: 56, w: f.w / 2, h: H - 56 - 70 }, { x: f.x + f.w / 2, y: 56, w: f.w / 2, h: H - 56 - 70 }];
      vp.forEach((v, i) => { const cam = i ? camB : camA; cam.aspect = v.w / v.h; cam.updateProjectionMatrix(); });
    }
    badges();
  }
  const badgeEls = ["Before: no new controls", "After: with your controls"].map((t) => { const el = document.createElement("div"); el.className = "lf-lbl lf-plate py-badge"; el.textContent = t; el.style.display = "none"; labelRoot.appendChild(el); return el; });
  function badges() { badgeEls.forEach((el, i) => { const v = vp[i]; if (!split || !v) { el.style.display = "none"; return; } el.style.display = ""; el.style.transform = "translate(" + Math.round(v.x + 10) + "px," + Math.round(v.y + (v.y < 90 ? Math.max(8, 100 - v.y) : 8)) + "px)"; }); }
  const projV = new THREE.Vector3();
  function placeLabels(I, cam, v) {
    const place = (el, x, y, z, show, minY) => {
      if (!show) { el.style.visibility = "hidden"; return; } projV.set(x, y, z + I.root.position.z).project(cam);
      if (projV.z > 1 || projV.z < -1) { el.style.visibility = "hidden"; return; }
      const sx = v.x + (projV.x * 0.5 + 0.5) * v.w, sy = v.y + (-projV.y * 0.5 + 0.5) * v.h;
      if (sx < v.x + 4 || sx > v.x + v.w - 4 || sy < v.y + (minY || 4) || sy > v.y + v.h) { el.style.visibility = "hidden"; return; }
      el.style.visibility = "visible"; el.style.transform = "translate(" + Math.round(sx) + "px," + Math.round(sy) + "px) translate(-50%,-100%)";
    };
    I.labels.forEach((l) => place(l.el, l.x, l.y, l.z, true, 96));
    (I.tlabels || []).forEach((l) => { const d = Math.hypot(cam.position.x - l.x, cam.position.z - (l.z + I.root.position.z)); place(l.el, l.x, l.y, l.z, d < 34 && (!(I.k && !split)), 96); });
    I.floats.forEach((f) => { f.life -= 0; const d = Math.hypot(cam.position.x - f.x, cam.position.z - (f.z + I.root.position.z)); place(f.el, f.x, f.y + (1.6 - f.life) * 1.1, f.z, d < 42, 100); });
  }

  /* ---------- picking ---------- */
  const ray = new THREE.Raycaster(), ptr = new THREE.Vector2(); let downAt = null; const api = { fps: 0, sun, inst, scene };
  canvas.addEventListener("pointerdown", (e) => { downAt = { x: e.clientX, y: e.clientY }; });
  canvas.addEventListener("pointerup", (e) => {
    if (!downAt || Math.hypot(e.clientX - downAt.x, e.clientY - downAt.y) > 6) return; const r = canvas.getBoundingClientRect(); const px = e.clientX - r.left;
    const py = e.clientY - r.top; let vi = 0; vp.forEach((v, i) => { if (px >= v.x && px <= v.x + v.w && py >= v.y && py <= v.y + v.h) vi = i; }); const v = vp[vi] || vp[0]; if (!v) return;
    ptr.set(((px - v.x) / v.w) * 2 - 1, -((py - v.y) / v.h) * 2 + 1); const I = inst[vi], cam = vi ? camB : camA; ray.setFromCamera(ptr, cam);
    // a unit first, then an install pad, then a station
    const uh = ray.intersectObject(I.units, false)[0] || ray.intersectObject(I.cartons, false)[0];
    if (uh && uh.instanceId != null && api.onUnit) { api.onUnit(unitIdAt(I, uh.object === I.cartons ? "c" : "u", uh.instanceId), vi); return; }
    const hs = ray.intersectObjects(I.F.hits, false); const sl = hs.find((h) => h.object.userData.slot), sh = hs.find((h) => h.object.userData.st);
    if (sl && api.padsOn && api.onSlot) { api.onSlot(sl.object.userData.slot); return; }
    if (sh && api.onStation) api.onStation(sh.object.userData.st);
  });
  canvas.style.cursor = "grab";
  function unitIdAt(I, kind, idx) { return kind === "c" ? I.idC[idx] : I.idU[idx]; }

  /* ---------- the public handle ---------- */
  let tr = 0, playing = false, speed = 2, lastFrame = performance.now(), clockT = performance.now(), frames = 0, acc = 0;
  api.scene = scene; api.camera = camA; api.controls = controls; api.hero = hero;
  api.setView = (n, instant) => { go(n, instant); if (api.onView) api.onView(view); };
  api.view = () => view;
  api.resetView = () => api.setView("all");
  api.setSplit = (on) => {
    split = !!on; inst[1].root.visible = split; inst[1].labels.forEach((l) => { l.el.style.display = split ? "" : "none"; });
    sun.castShadow = !opts.lite && !split; resize();
  };
  api.isSplit = () => split;
  api.setLayout = (stack) => { layoutStack = !!stack; resize(); };
  api.layout = () => (layoutStack ? "stack" : "side");
  watchPanels(stage, () => resize());
  const TN = {}; function toolLabels(I) {
    (I.tlabels || []).forEach((l) => l.el.remove()); labelRoot.querySelectorAll('.py-tl[data-k="' + I.k + '"]').forEach((e) => e.remove()); I.tlabels = [];
    Object.values(I.F.st).forEach((S) => S.props.forEach((p, ji) => { const el = document.createElement("div"); el.className = "lf-lbl lf-plate-s py-tl"; el.dataset.k = I.k; el.style.visibility = "hidden"; el.textContent = TN[p.id] || p.id; labelRoot.appendChild(el); const w = new THREE.Vector3(); p.group.getWorldPosition(w); I.tlabels.push({ el, x: w.x, y: 2.9 + (ji % 3) * 0.6, z: w.z - I.root.position.z, st: S.n }); }));
  }
  api.setToolNames = (m) => { Object.assign(TN, m); };
  api.setPlan = (plan, which) => { const I = inst[which == null ? 1 : which]; applyPlan(I.F, plan); I.root.updateMatrixWorld(true); toolLabels(I); };
  api.setPlanBoth = (plan) => { [0, 1].forEach((k) => { applyPlan(inst[k].F, plan); inst[k].root.updateMatrixWorld(true); toolLabels(inst[k]); }); };
  api.setReplay = (resA, resB) => { setReplay(inst[0], resA); setReplay(inst[1], resB); tr = 0; playing = false; api.tr = 0; };
  api.setHidden = (on) => { showHidden = !!on; };
  api.setPads = (on, sts) => { api.padsOn = !!on; inst.forEach((I) => { Object.values(I.F.st).forEach((S) => { const sh = on && (!sts || sts.indexOf(S.n) >= 0); S.ring.visible = sh; S.plus.visible = sh; }); }); };
  api.setSelected = (n) => { api.selStation = n; inst.forEach(I=>I.labels.forEach(l=>l.el.classList.toggle("py-plate-selected",l.st===n))); };
  api.setFocusStations = (sts) => { inst.forEach(I => I.labels.forEach(l=>l.el.classList.toggle("py-plate-focus",sts.includes(l.st)))); };
  api.play = (on) => { playing = on == null ? !playing : !!on; return playing; };
  api.isPlaying = () => playing;
  api.setSpeed = (s) => { speed = s; inst.forEach((I) => { I.floor.ts = 1; }); };
  api.seek = (t) => { tr = Math.max(0, Math.min(api.duration(), t)); api.tr = tr; stepReplay(inst[0], tr, tr, false); if (split) stepReplay(inst[1], tr, tr, false); };
  api.step = (dt) => api.seek(tr + dt);
  api.duration = () => Math.max(inst[0].duration || 0, split ? (inst[1].duration || 0) : 0);
  api.time = () => tr;
  /* Display only: mistakes, prevented and detected counted at the moment each one happens in the replay. At the end of the shift they equal the totals. */
  api.evCounts = (which, t) => { const I = inst[which]; const o = { gen: 0, prev: 0, det: 0 }; if (!I.res) return o; for (let i = 0; i < I.ev.length; i++) { const e = I.ev[i]; if (!e.fm || e.c === "err" || e.c === "fa") continue; if (e.G <= t) o.gen++; if (e.T <= t) { if (e.c === "prev") o.prev++; else if (e.c === "det" || e.c === "leak") o.det++; } } return o; };
  api.exitedBy = (which, t) => { const I = inst[which]; if (!I.res) return []; const out = []; for (let u = 0; u < I.exit.length; u++) if (I.exit[u] <= t) out.push(I.res.recs[u]); return out; };
  api.resize = resize;
  api.hero = hero;
  api.rendererInfo = () => renderer.info.render;
  api.dispose = () => { try { renderer.dispose(); } catch (e) { } };
  api.stationNames = FULL;
  api.setLabelsVisible = (on) => { labelRoot.style.display = on ? "" : "none"; };
  api.frame = function (dtOverride, draw) {
    const now = performance.now(), dt = dtOverride != null ? dtOverride : Math.min(0.1, (now - clockT) / 1000); clockT = now;
    if (dtOverride == null) { frames++; acc += dt; if (acc > 1.5) { const fps = frames / acc; api.fps = fps; if (fps < 24 && pr > 0.7) { pr = Math.max(0.7, pr * 0.85); resize(); } else if (fps > (coarse ? 27 : 52) && pr < MAXPR) { pr = Math.min(MAXPR, pr * 1.1); resize(); } frames = 0; acc = 0; } }
    if (tween) { tween.t = Math.min(1, tween.t + dt / 1.0); const k = ease(tween.t); camA.position.lerpVectors(tween.p0, tween.p1, k); controls.target.lerpVectors(tween.t0, tween.t1, k); if (tween.t >= 1) tween = null; }
    controls.target.clamp(clampT.min, clampT.max); controls.update();
    // camera B mirrors camera A, shifted to the other factory
    camB.position.copy(camA.position).z += ZOFF; camB.quaternion.copy(camA.quaternion);
    if (playing) { const prev = tr; tr += dt * speed; if (tr >= api.duration()) { tr = api.duration(); playing = false; api.onEnd && api.onEnd(); } api.tr = tr; stepReplay(inst[0], tr, prev, true); if (split) stepReplay(inst[1], tr, prev, true); }
    inst.forEach((I) => {
      if (I.k && !split) return;
      if (playing) { I.nextTruck = (I.nextTruck == null ? 14 : I.nextTruck) - dt * speed; if (I.nextTruck <= 0) { I.nextTruck = 22; I.dock.request(3); } }
      for (let n = 1; n <= 7; n++) { const w = I.wk[n], hm = I.hand[n]; if (!w || !hm) continue; if (w.active > 0.5 && playing) { const top = n <= 5, side = top ? 1 : -1, p = STPOS[n], tz = p[1] + side * 2.3, ph = ((performance.now() / 1000) * 0.7 + n * 0.37) % 1; const a = [p[0] - 1.1, 1.55, tz + side * 0.2], b = [p[0] + 0.5, 1.45, tz - side * 0.1]; const k = ph < 0.55 ? ph / 0.55 : 1; hm.visible = true; hm.position.set(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k + Math.sin(k * Math.PI) * 0.55, a[2] + (b[2] - a[2]) * k); hm.rotation.y = k * 1.2; if (ph > 0.55) hm.position.y = b[1] + (ph - 0.55) * -0.15; } else hm.visible = false; }
      I.floor.update(dt); I.dockFleet.update(dt); if (!reduced) { I.nextHaul -= dt; if (I.nextHaul <= 0) { I.nextHaul = 16; I.haul.haul([-41.5, -17.5], [STPOS[1][0] - 3.5, -13.5], I.floor.palletGeo("parts")); } }
      Object.values(I.F.st).forEach((S) => {
        S.props.forEach((p) => p.update(dt));
        const f = S.flash; if (f > 0) S.flash = Math.max(0, f - dt * 1.3);
        const on = S.flash > 0 ? S.flashCol : 2;
        S.lamps[0].material.emissiveIntensity = on === 0 ? 0.4 + S.flash * 3 : 0.1; S.lamps[1].material.emissiveIntensity = on === 1 ? 0.4 + S.flash * 3 : 0.1; S.lamps[2].material.emissiveIntensity = on === 2 ? (S.flash > 0 ? 0.9 + S.flash * 2 : 0.9) : 0.1;
        if (S.ring.visible) { const sel = api.selStation === S.n; S.ring.material.opacity = reduced ? 0.75 : 0.55 + Math.sin(now / 280) * 0.3; S.plus.material.opacity = sel ? 0.4 : 0.22; }
      });
      I.rings.forEach((r) => { if (r.life > 0) { r.life -= dt * 1.1; const k = 1 - r.life; r.m.scale.setScalar((1 + k * 3.2) * r.big); r.m.material.opacity = Math.max(0, r.life) * 0.85; if (r.life <= 0) r.m.visible = false; } });
      I.floats.forEach((f) => { f.life -= dt; }); I.floats = I.floats.filter((f) => { if (f.life <= 0) { f.el.remove(); return false; } return true; });
    });
    hero.update(dt);
    if (draw === false) return;
    if (dtOverride != null || tween || playing) renderer.shadowMap.needsUpdate = true;
    renderer.setScissorTest(false); renderer.setViewport(0, 0, W, H); renderer.clear(); renderer.setScissorTest(true);
    vp.forEach((v, i) => { sun.position.set(18, 52, 30 + (i ? ZOFF : 0)); sun.target.position.set(0, 0, i ? ZOFF : 0); sun.target.updateMatrixWorld(); sun.updateMatrixWorld(); const gy = H - v.y - v.h; renderer.setViewport(v.x, gy, v.w, v.h); renderer.setScissor(v.x, gy, v.w, v.h); const cam = i ? camB : camA; renderer.render(scene, cam); placeLabels(inst[i], cam, v); });
    if (!split) { (inst[1].tlabels || []).forEach((l) => { l.el.style.visibility = "hidden"; }); inst[1].labels.forEach((l) => { l.el.style.visibility = "hidden"; }); }
  };
  api.inst = inst;
  new ResizeObserver(resize).observe(stage); resize(); go("all", true);
  return api;
};
document.dispatchEvent(new Event("pyv-ready"));
