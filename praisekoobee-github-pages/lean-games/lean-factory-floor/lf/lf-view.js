/* Lean Factory Floor v2: a large 3D plant. three.js (MIT, vendored). Every model, texture and layout here is built for this page from basic shapes. */
import * as THREE from "three";
import { freeFrame, watchPanels } from "/lean-games/lg-free.js?v=leanqa1";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { create as createFleet } from "/lean-games/vendor/fleet/lg-fleet.js";

const LF = (window.LF = window.LF || {});
const TOP = 0.85;                                   // work surface height
/* ---------- layout (metres). x runs left to right, z towards the viewer. ---------- */
const ST = [
  { x: 10, z: -12, side: 1 }, { x: 28, z: -12, side: 1 }, { x: 46, z: -12, side: 1 },
  { x: 46, z: 4, side: -1 }, { x: 28, z: 4, side: -1 }
];
const STORE = [ { x: 10, z: -5.6 }, { x: 28, z: -5.6 }, { x: 46, z: -5.6 }, { x: 46, z: 10.2 }, { x: 28, z: 10.2 } ];
const STORE_FRONT = [-6.9, -6.9, -6.9, 8.6, 8.6];  // where the operator stands to pick
// buffer i feeds station i. Points run from the head (next to the station) back along the conveyor.
const BUF = [
  null,
  [[23.0, -12], [13.0, -12]],
  [[43.6, -12], [33.5, -12]],
  [[48.6, 4], [56, 4], [56, -12], [48.6, -12]],
  [[30.4, 4], [43.2, 4]]
];
const ENDBUF = [[25.4, 4], [24.1, 4]];
const RAW_SPAWN = new THREE.Vector3(5.5, TOP + 0.02, -12);
const PRESETS = {
  plant:   { p: [31, 36, 48], t: [31, 0, -2] },
  wide:    { p: [31, 52, 78], t: [31, 0, -1] },
  fab:     { p: [10, 7.5, -2], t: [11, 1.2, -13] },
  paint:   { p: [28, 10, 0], t: [28, 1.6, -12.5] },
  assembly:{ p: [47, 8.5, 14], t: [47, 1, -2] },
  motor:   { p: [46, 7.5, -1], t: [46, 1, -12] },
  pump:    { p: [46, 7.5, -6], t: [46, 1, 4] },
  test:    { p: [28, 7.5, -6], t: [28, 1, 4] },
  fg:      { p: [14, 8, 20], t: [11, 0.8, 8] },
  dock:    { p: [10, 14, 10], t: [-8, 0.5, -3] },
  yard:    { p: [-70, 40, -62], t: [-24, -1, -12] }
};

/* ---------- geometry helpers: everything static is merged by material class, colours are baked into vertices ---------- */
const _c = new THREE.Color(), _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _p = new THREE.Vector3(), _s = new THREE.Vector3();
const BOX = new THREE.BoxGeometry(1, 1, 1), CYL = new THREE.CylinderGeometry(1, 1, 1, 18), SPH = new THREE.SphereGeometry(1, 16, 12);
function T(base, hex, sx, sy, sz, x, y, z, rx, ry, rz) {
  const g = base.clone(); _e.set(rx || 0, ry || 0, rz || 0); _q.setFromEuler(_e); _m.compose(_p.set(x || 0, y || 0, z || 0), _q, _s.set(sx, sy, sz)); g.applyMatrix4(_m);
  _c.set(hex); const n = g.attributes.position.count, a = new Float32Array(n * 3); for (let i = 0; i < n; i++) { a[i * 3] = _c.r; a[i * 3 + 1] = _c.g; a[i * 3 + 2] = _c.b; }
  g.setAttribute("color", new THREE.BufferAttribute(a, 3)); return g;
}
const S = { matte: [], plastic: [], metal: [] };
function box(cls, hex, w, h, d, x, y, z, ry, rx, rz) { S[cls].push(T(BOX, hex, w, h, d, x, y, z, rx, ry, rz)); }
function cyl(cls, hex, r, h, x, y, z, rx, rz, ry) { S[cls].push(T(CYL, hex, r, h, r, x, y, z, rx, ry, rz)); }
function sph(cls, hex, r, x, y, z) { S[cls].push(T(SPH, hex, r, r, r, x, y, z)); }
const VC = (o) => new THREE.MeshStandardMaterial(Object.assign({ vertexColors: true }, o));
const M = { matte: VC({ roughness: 0.92 }), plastic: VC({ roughness: 0.5 }), metal: VC({ roughness: 0.32, metalness: 0.85 }) };

function noiseTexture(size, base, spots, rep, lines) {
  const c = document.createElement("canvas"); c.width = c.height = size; const g = c.getContext("2d");
  g.fillStyle = base; g.fillRect(0, 0, size, size);
  for (let i = 0; i < spots; i++) { const a = Math.random() * 0.04; g.fillStyle = Math.random() < 0.5 ? "rgba(0,0,0," + a + ")" : "rgba(255,255,255," + a + ")"; g.beginPath(); g.arc(Math.random() * size, Math.random() * size, 2 + Math.random() * 18, 0, 6.3); g.fill(); }
  const id = g.getImageData(0, 0, size, size), d = id.data;
  for (let i = 0; i < d.length; i += 4) { const n = (Math.random() - 0.5) * 14; d[i] += n; d[i + 1] += n; d[i + 2] += n; }
  g.putImageData(id, 0, 0);
  if (lines) { g.strokeStyle = "rgba(0,0,0,.30)"; g.lineWidth = 3; g.strokeRect(1, 1, size - 2, size - 2); }
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rep[0], rep[1]); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}
function glowTexture() {
  const c = document.createElement("canvas"); c.width = c.height = 64; const g = c.getContext("2d"), gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  gr.addColorStop(0, "rgba(255,255,255,1)"); gr.addColorStop(0.3, "rgba(255,255,255,.35)"); gr.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(c);
}
function textPlane(text, w, d, fg, size, x, z, ry, opts) {
  opts = opts || {}; const c = document.createElement("canvas"); c.width = 1024; c.height = Math.round(1024 * d / w); const g = c.getContext("2d");
  g.fillStyle = "rgba(0,0,0,0)"; g.fillRect(0, 0, c.width, c.height); g.fillStyle = fg; g.font = "700 " + Math.min(size, Math.floor(980 / (text.length * 0.7))) + "px 'IBM Plex Sans', Arial, sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(text, c.width / 2, c.height / 2);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), new THREE.MeshBasicMaterial({ map: t, transparent: true, opacity: opts.opacity || 0.85, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 }));
  m.rotation.x = -Math.PI / 2; m.rotation.z = ry || 0; m.position.set(x, 0.012, z); m.renderOrder = 2; return m;
}

/* ---------- people: one vertex-coloured material, 10 meshes each ---------- */
const SKIN = ["#e0ac8c", "#c68863", "#8d5a3b", "#f0c8a8", "#6b4128"];
const WMAT = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.7 });
const CAPS = {};
function cap(r, len) { const k = r + "/" + len; return CAPS[k] || (CAPS[k] = new THREE.CapsuleGeometry(r, len, 4, 10)); }
function merged(list) { return mergeGeometries(list, false); }
function makeWorker(o) {
  o = o || {}; const skin = o.skin || SKIN[0], pants = o.pants || "#27303f", shirt = o.shirt || "#2f3c52", vest = o.vest || "#f26a1b", hat = o.hat || "#f2f0ea", boot = "#1b1a19", strip = "#e8ecee";
  const root = new THREE.Group(), hips = new THREE.Group(); hips.position.y = 0.93; root.add(hips); const W = { root, hips };
  function M1(geo) { const m = new THREE.Mesh(geo, WMAT); m.castShadow = true; return m; }
  function leg(sx) {
    const th = new THREE.Group(); th.position.set(sx * 0.085, -0.02, 0); hips.add(th);
    th.add(Object.assign(M1(T(cap(0.068, 0.34), pants, 1, 1, 1, 0, -0.22, 0)), {}));
    const kn = new THREE.Group(); kn.position.y = -0.44; th.add(kn);
    kn.add(M1(merged([T(cap(0.056, 0.34), pants, 1, 1, 1, 0, -0.21, 0), T(BOX, boot, 0.1, 0.07, 0.25, 0, -0.44, 0.04)])));
    return { th, kn };
  }
  W.L = leg(-1); W.R = leg(1);
  const torso = new THREE.Group(); hips.add(torso); W.torso = torso;
  torso.add(M1(merged([T(BOX, pants, 0.3, 0.16, 0.19, 0, 0, 0), T(cap(0.15, 0.3), vest, 1, 1, 0.66, 0, 0.32, 0), T(CYL, strip, 0.157, 0.035, 0.157 * 0.66, 0, 0.25, 0), T(CYL, strip, 0.152, 0.035, 0.152 * 0.66, 0, 0.42, 0)])));
  function arm(sx) {
    const sh = new THREE.Group(); sh.position.set(sx * 0.215, 0.52, 0); torso.add(sh);
    sh.add(M1(merged([T(SPH, shirt, 0.058, 0.058, 0.058, 0, 0, 0), T(cap(0.048, 0.2), shirt, 1, 1, 1, 0, -0.15, 0)])));
    const el = new THREE.Group(); el.position.y = -0.3; sh.add(el);
    el.add(M1(merged([T(cap(0.042, 0.2), shirt, 1, 1, 1, 0, -0.13, 0), T(SPH, skin, 0.046, 0.046, 0.046, 0, -0.29, 0)])));
    return { sh, el };
  }
  W.AL = arm(-1); W.AR = arm(1);
  const head = new THREE.Group(); head.position.y = 0.68; torso.add(head); W.head = head;
  head.add(M1(merged([T(CYL, skin, 0.04, 0.09, 0.04, 0, -0.06, 0), T(SPH, skin, 0.092, 0.108, 0.098, 0, 0.07, 0.005), T(SPH, "#1a1210", 0.013, 0.013, 0.013, -0.035, 0.09, 0.09), T(SPH, "#1a1210", 0.013, 0.013, 0.013, 0.035, 0.09, 0.09), T(SPH, hat, 0.108, 0.075, 0.108, 0, 0.115, 0), T(CYL, hat, 0.125, 0.012, 0.125, 0, 0.105, 0.03)])));
  if (o.seated) { W.L.th.rotation.x = -1.5; W.R.th.rotation.x = -1.5; W.L.kn.rotation.x = 1.5; W.R.kn.rotation.x = 1.5; hips.position.y = 0.62; }
  return W;
}
function poseWorker(W, mode, ph, t) {
  const L = W.L, R = W.R;
  if (mode === "walk") {
    const s = Math.sin(ph), c = Math.cos(ph);
    L.th.rotation.x = s * 0.55; R.th.rotation.x = -s * 0.55; L.kn.rotation.x = Math.max(0, -c) * 0.8 + 0.05; R.kn.rotation.x = Math.max(0, c) * 0.8 + 0.05;
    W.AL.sh.rotation.x = -s * 0.5; W.AR.sh.rotation.x = s * 0.5; W.AL.el.rotation.x = -0.25; W.AR.el.rotation.x = -0.25; W.AL.sh.rotation.z = 0.05; W.AR.sh.rotation.z = -0.05;
    W.hips.position.y = 0.93 + Math.abs(Math.cos(ph)) * 0.025; W.torso.rotation.x = 0.06; W.head.rotation.x = 0; W.head.rotation.y = 0;
  } else if (mode === "work") {
    L.th.rotation.x = 0.02; R.th.rotation.x = 0.02; L.kn.rotation.x = 0.03; R.kn.rotation.x = 0.03; W.hips.position.y = 0.93;
    W.torso.rotation.x = 0.2 + Math.sin(t * 2.1) * 0.03;
    W.AL.sh.rotation.x = -1.05 + Math.sin(t * 5.3) * 0.16; W.AR.sh.rotation.x = -1.0 + Math.sin(t * 5.3 + 1.7) * 0.2;
    W.AL.sh.rotation.z = 0.06; W.AR.sh.rotation.z = -0.06; W.AL.el.rotation.x = -0.75 + Math.sin(t * 5.3 + 1) * 0.15; W.AR.el.rotation.x = -0.8 + Math.sin(t * 5.3 + 2.6) * 0.15;
    W.head.rotation.x = 0.28; W.head.rotation.y = Math.sin(t * 1.3) * 0.08;
  } else if (mode === "sit") {
    W.torso.rotation.x = 0.1; W.AL.sh.rotation.x = -0.7; W.AR.sh.rotation.x = -0.7; W.AL.el.rotation.x = -0.6; W.AR.el.rotation.x = -0.6; W.head.rotation.x = 0; W.head.rotation.y = 0;
  } else {
    L.th.rotation.x = 0; R.th.rotation.x = 0; L.kn.rotation.x = 0.02; R.kn.rotation.x = 0.02; W.hips.position.y = 0.93 + Math.sin(t * 1.6) * 0.004;
    W.torso.rotation.x = 0.02 + Math.sin(t * 1.6) * 0.01; W.AL.sh.rotation.x = Math.sin(t * 1.1) * 0.04; W.AR.sh.rotation.x = -Math.sin(t * 1.1) * 0.04; W.AL.sh.rotation.z = 0.05; W.AR.sh.rotation.z = -0.05;
    W.AL.el.rotation.x = -0.12; W.AR.el.rotation.x = -0.12; W.head.rotation.x = 0.04; W.head.rotation.y = Math.sin(t * 0.7) * 0.5;
  }
}

/* ---------- paths ---------- */
function polyInfo(pts) { const seg = []; let tot = 0; for (let i = 0; i < pts.length - 1; i++) { const dx = pts[i + 1][0] - pts[i][0], dz = pts[i + 1][1] - pts[i][1], l = Math.hypot(dx, dz); seg.push({ a: pts[i], dx: dx / l, dz: dz / l, l, s: tot }); tot += l; } return { seg, tot }; }
function atDist(info, d) { d = Math.max(0, Math.min(info.tot - 0.001, d)); for (const s of info.seg) if (d <= s.s + s.l) { const u = d - s.s; return { x: s.a[0] + s.dx * u, z: s.a[1] + s.dz * u, dx: s.dx, dz: s.dz }; } const s = info.seg[info.seg.length - 1]; return { x: s.a[0] + s.dx * s.l, z: s.a[1] + s.dz * s.l, dx: s.dx, dz: s.dz }; }
const SLOTS = BUF.map(function (pts) {
  if (!pts) return null; const info = polyInfo(pts), out = [];
  for (let k = 0; k < 12; k++) { const pr = k >> 1, lane = (k & 1) ? 1 : -1, a = atDist(info, 0.7 + pr * 1.0); out.push({ x: a.x - a.dz * lane * 0.36, z: a.z + a.dx * lane * 0.36, yaw: Math.atan2(-a.dz, a.dx) }); }
  return out;
});

LF.View = function (canvas, stage) {
  let renderer;
  try { renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance" }); } catch (e) { return null; }
  const compact = window.matchMedia("(max-width:900px)").matches;
  const MAXPR = Math.min(window.devicePixelRatio || 1, compact ? 1 : 1.25); let pr = MAXPR; renderer.setPixelRatio(pr);
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap; renderer.shadowMap.autoUpdate = false;
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.0; renderer.outputColorSpace = THREE.SRGBColorSpace;
  const scene = new THREE.Scene(); scene.background = (function () { const c = document.createElement("canvas"); c.width = 8; c.height = 256; const g = c.getContext("2d"), q = g.createLinearGradient(0, 0, 0, 256); q.addColorStop(0, "#6a8fba"); q.addColorStop(0.55, "#bccfe1"); q.addColorStop(1, "#e4ebf1"); g.fillStyle = q; g.fillRect(0, 0, 8, 256); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; })(); scene.fog = new THREE.Fog("#cfdbe6", 120, 280);
  const pm = new THREE.PMREMGenerator(renderer); scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture; scene.environmentIntensity = 0.38;
  const camera = new THREE.PerspectiveCamera(36, 16 / 9, 0.3, 260);
  const controls = new OrbitControls(camera, canvas); controls.enableDamping = true; controls.dampingFactor = 0.08; controls.maxPolarAngle = 1.5; controls.minDistance = 2.5; controls.maxDistance = 95; controls.screenSpacePanning = false;
  controls.keys = { LEFT: "ArrowLeft", UP: "ArrowUp", RIGHT: "ArrowRight", BOTTOM: "ArrowDown" }; controls.listenToKeyEvents(canvas); controls.keyPanSpeed = 20; canvas.tabIndex = 0;
  camera.position.set(...PRESETS.plant.p); controls.target.set(...PRESETS.plant.t); controls.update();
  const clampT = new THREE.Box3(new THREE.Vector3(-35, 0, -35), new THREE.Vector3(70, 6, 28));

  /* ---- light ---- */
  scene.add(new THREE.HemisphereLight("#dce8f4", "#756d63", 0.7));
  const sunDir = new THREE.Vector3(0.38, -0.62, 0.68).normalize();
  const sun = new THREE.DirectionalLight("#fff0d6", 2.7); sun.target.position.set(31, 0, -1); sun.position.copy(sun.target.position).addScaledVector(sunDir, -85); scene.add(sun, sun.target);
  sun.castShadow = true; sun.shadow.mapSize.set(compact ? 1024 : 2048, compact ? 1024 : 2048); const sc = sun.shadow.camera; sc.left = -52; sc.right = 52; sc.top = 36; sc.bottom = -36; sc.near = 20; sc.far = 190; sun.shadow.bias = -0.0003; sun.shadow.normalBias = 0.05;
  const fill = new THREE.DirectionalLight("#c8dcf5", 0.5); fill.position.set(70, 30, 60); scene.add(fill);

  /* ---- hall shell ---- */
  const HX0 = -6, HX1 = 68, HZ0 = -24, HZ1 = 22;
  const floorTex = noiseTexture(512, "#8b8984", 300, [74 / 4, 50 / 4], true);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(HX1 - HX0, HZ1 - HZ0), new THREE.MeshStandardMaterial({ map: floorTex, roughness: 0.58, bumpMap: floorTex, bumpScale: 0.5 })); floor.rotation.x = -Math.PI / 2; floor.position.set((HX0 + HX1) / 2, 0, (HZ0 + HZ1) / 2); floor.receiveShadow = true; scene.add(floor);
  const YARD = -1.2;
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(900, 900), new THREE.MeshStandardMaterial({ color: "#6a7a58", roughness: 1 })); ground.rotation.x = -Math.PI / 2; ground.position.y = YARD - 0.06; ground.receiveShadow = true; scene.add(ground);
  { // the hall stands on a plinth so the dock doors meet trailer floors; the yard is asphalt at road level
    const ac = document.createElement("canvas"); ac.width = ac.height = 512; const ag = ac.getContext("2d"); ag.fillStyle = "#4a4d50"; ag.fillRect(0, 0, 512, 512); for (let i = 0; i < 5200; i++) { const v = 60 + Math.random() * 40 | 0; ag.fillStyle = "rgba(" + v + "," + v + "," + (v + 3) + ",.55)"; ag.fillRect(Math.random() * 512, Math.random() * 512, 2, 2); }
    const at = new THREE.CanvasTexture(ac); at.colorSpace = THREE.SRGBColorSpace; at.wrapS = at.wrapT = THREE.RepeatWrapping; at.repeat.set(14, 18); const am = new THREE.MeshStandardMaterial({ map: at, roughness: 0.92 });
    [[-6.6 - 40, 0, 80, 150], [31, -24.4 - 25, 76, 50], [31, 22.4 + 22, 76, 44], [68.6 + 20, 0, 40, 150]].forEach(function (a) { const q = new THREE.Mesh(new THREE.PlaneGeometry(a[2], a[3]), am); q.rotation.x = -Math.PI / 2; q.position.set(a[0], YARD, a[1]); q.receiveShadow = true; scene.add(q); });
    box("matte", "#a5a7a4", 75.4, 1.18, 46.9, 31, YARD / 2 - 0.02, -1); box("matte", "#c4c6c2", 75.6, 0.1, 47.1, 31, -0.08, -1);
  }
  const WH = 12;
  box("matte", "#b7b2aa", HX1 - HX0, 3.4, 0.4, (HX0 + HX1) / 2, 1.7, HZ0); box("metal", "#a3b2bd", HX1 - HX0, WH - 3.4, 0.4, (HX0 + HX1) / 2, 3.4 + (WH - 3.4) / 2, HZ0);
  box("matte", "#b7b2aa", 0.4, 3.4, HZ1 - HZ0, HX1, 1.7, (HZ0 + HZ1) / 2); box("metal", "#a3b2bd", 0.4, WH - 3.4, HZ1 - HZ0, HX1, 3.4 + (WH - 3.4) / 2, (HZ0 + HZ1) / 2);
  // back wall windows
  const winMat = new THREE.MeshStandardMaterial({ color: "#d4e8fa", emissive: "#e4f1ff", emissiveIntensity: 1.7, roughness: 0.2 }), winGeos = [];
  for (let i = 0; i < 9; i++) { const x = 2 + i * 8; winGeos.push(T(BOX, "#fff", 5.2, 4.4, 0.08, x, 6.2, HZ0 + 0.22)); box("metal", "#3a4249", 5.4, 0.12, 0.2, x, 8.45, HZ0 + 0.25); box("metal", "#3a4249", 5.4, 0.12, 0.2, x, 3.95, HZ0 + 0.25); box("metal", "#3a4249", 0.12, 4.6, 0.2, x - 2.65, 6.2, HZ0 + 0.25); box("metal", "#3a4249", 0.12, 4.6, 0.2, x + 2.65, 6.2, HZ0 + 0.25); box("metal", "#3a4249", 0.08, 4.4, 0.2, x, 6.2, HZ0 + 0.25); box("metal", "#3a4249", 5.2, 0.08, 0.2, x, 6.2, HZ0 + 0.25); }
  scene.add(new THREE.Mesh(merged(winGeos.map((g) => { g.deleteAttribute("color"); return g; })), winMat));
  // sun patches on the floor under each window
  const patchG = []; for (let i = 0; i < 9; i++) { const x0 = 2 + i * 8 - 2.6, w = 5.2, k = 0.61, y0 = 4, y1 = 8.4, z0 = HZ0 + 1.6 * y0 * 0.72 / 0.62 * 0.9, z1 = HZ0 + 1.6 * y1 * 0.72 / 0.62 * 0.9; const sh = (y) => k * y; const pts = [[x0 + sh(y0), z0], [x0 + w + sh(y0), z0], [x0 + w + sh(y1), z1], [x0 + sh(y1), z1]]; const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute([pts[0][0], 0.02, pts[0][1], pts[1][0], 0.02, pts[1][1], pts[2][0], 0.02, pts[2][1], pts[0][0], 0.02, pts[0][1], pts[2][0], 0.02, pts[2][1], pts[3][0], 0.02, pts[3][1]], 3)); patchG.push(g); }
  const patch = new THREE.Mesh(mergeGeometries(patchG), new THREE.MeshBasicMaterial({ color: "#fff1c8", transparent: true, opacity: 0.16, blending: THREE.AdditiveBlending, depthWrite: false })); patch.renderOrder = 1; scene.add(patch);
  // columns with painted bases, crane rail, roof steel stubs
  [4, 19, 37, 55, 66].forEach(function (x) { [-7.5].forEach(function (z) { box("metal", "#7d8993", 0.36, WH, 0.36, x, WH / 2, z); box("matte", "#e8b923", 0.5, 0.9, 0.5, x, 0.45, z); box("matte", "#26292c", 0.52, 0.14, 0.52, x, 0.25, z); box("matte", "#26292c", 0.52, 0.14, 0.52, x, 0.65, z); }); });
  /* ---- floor markings ---- */
  function tape(x, z, w, d, hex) { box("matte", hex, w, 0.012, d, x, 0.006, z); }
  const Y = "#e5b83a", GREEN = "#2f8a58";
  [[31, -16.8, 70, 0.14], [31, -7.2, 70, 0.14], [31, 0.2, 70, 0.14], [31, 7.2, 70, 0.14]].forEach(function (a) { tape(a[0], a[1], a[2], a[3], Y); });
  tape(31, -3.5, 70, 2.6, "#4a7a5e"); tape(31, -2.3, 70, 0.1, "#d8d3c8"); tape(31, -4.7, 70, 0.1, "#d8d3c8");   // main walkway
  // storage zones: hatched yellow boxes
  function zone(x, z, w, d) { tape(x, z - d / 2, w, 0.12, Y); tape(x, z + d / 2, w, 0.12, Y); tape(x - w / 2, z, 0.12, d, Y); tape(x + w / 2, z, 0.12, d, Y); }
  zone(12, 11, 16, 9); zone(3, -15.5, 8, 9); zone(60, -19.5, 11, 5); zone(2.5, 10, 8, 9);
  // Direction-coded floor arrows alongside the conveyor, outside the operator path.
  // Geometry is merged with existing floor markings; there are no extra draw calls.
  function routeArrow(x,z,angle) {
    const c=Math.cos(angle), sn=Math.sin(angle), q=(dx,dz)=>[x+dx*c-dz*sn,z+dx*sn+dz*c];
    const a=q(-0.35,0); box("matte","#d4e6ed",0.95,0.014,0.13,a[0],0.011,a[1],-angle);
    [-1,1].forEach(function(sign){ const b=q(0.25,sign*0.20); box("matte","#d4e6ed",0.58,0.014,0.13,b[0],0.011,b[1],-angle+sign*0.6); });
  }
  [16,20,36,40].forEach(x=>routeArrow(x,-14.3,0));
  [-8,-3,1].forEach(z=>routeArrow(58.5,z,Math.PI/2));
  [39,35,23,20].forEach(x=>routeArrow(x,6.5,Math.PI));
  // stencils
  [["FABRICATION", 10, -20, 11], ["PAINT AND CURE", 28, -20, 12], ["MOTOR AND PUMP ASSEMBLY", 46, -20, 18], ["TEST AND PACK", 28, 14.6, 13], ["PUMP FITTING", 46, 14.6, 12], ["FINISHED GOODS", 11.5, 16.8, 13], ["INBOUND DOCK", 1, -21, 9], ["OUTBOUND DOCK", 1.5, 15.5, 10], ["REWORK", 60, -22, 5]].forEach(function (a) { scene.add(textPlane(a[0], a[3], 1.7, "#f3ead2", 150, a[1], a[2], 0, { opacity: 0.72 })); });

  /* ---- conveyors ---- */
  function conveyor(pts) {
    const info = polyInfo(pts);
    info.seg.forEach(function (s) {
      const cx = s.a[0] + s.dx * s.l / 2, cz = s.a[1] + s.dz * s.l / 2, ang = Math.atan2(-s.dz, s.dx);
      box("metal", "#cfd4d8", s.l, 0.12, 0.08, cx - s.dz * 0.52, TOP - 0.1, cz + s.dx * 0.52, ang); box("metal", "#cfd4d8", s.l, 0.12, 0.08, cx + s.dz * 0.52, TOP - 0.1, cz - s.dx * 0.52, ang);
      for (let u = 0.15; u < s.l; u += 0.22) { const rx = s.a[0] + s.dx * u, rz = s.a[1] + s.dz * u; cyl("metal", "#7f8890", 0.035, 0.98, rx, TOP - 0.1, rz, 0, Math.PI / 2, ang + Math.PI / 2); }
      for (let u = 0.4; u < s.l; u += 1.8) { const lx = s.a[0] + s.dx * u, lz = s.a[1] + s.dz * u; [-0.5, 0.5].forEach(function (o) { box("metal", "#3f474f", 0.06, TOP - 0.15, 0.06, lx - s.dz * o, (TOP - 0.15) / 2, lz + s.dx * o); }); }
    });
  }
  BUF.forEach(function (pts) { if (pts) conveyor(pts); });

  /* ---- stations ---- */
  const sparkGlow = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTexture(), color: "#9fc8ff", blending: THREE.AdditiveBlending, transparent: true, depthWrite: false, opacity: 0 })); sparkGlow.scale.set(1.3, 1.3, 1); scene.add(sparkGlow);
  const mistMat = new THREE.MeshBasicMaterial({ color: "#7fb4ff", transparent: true, opacity: 0, depthWrite: false }); const mist = new THREE.Mesh(new THREE.BoxGeometry(1.4, 1.6, 1.6), mistMat); scene.add(mist);
  function bench(x, z, side, len) { // work table, tool rack and light
    box("plastic", "#d9d6cf", len, 0.05, 0.95, x, TOP - 0.025, z); box("metal", "#59626b", len - 0.1, 0.05, 0.9, x, TOP - 0.075, z);
    [-1, 1].forEach(function (a) { [-1, 1].forEach(function (b) { box("metal", "#3f474f", 0.07, TOP - 0.1, 0.07, x + a * (len / 2 - 0.1), (TOP - 0.1) / 2, z + b * 0.4); }); }); box("metal", "#3f474f", len - 0.2, 0.04, 0.04, x, 0.3, z + 0.4); box("metal", "#3f474f", len - 0.2, 0.04, 0.04, x, 0.3, z - 0.4);
  }
  // S1 weld cell
  (function () { const s = ST[0], x = s.x, z = s.z; bench(x, z, 1, 2.6);
    box("matte", "#e8b923", 2.4, 2.2, 0.06, x - 0.4, 1.1, z - 1.7); 
    box("metal", "#3a4650", 1.0, 0.1, 0.7, x - 0.4, TOP + 0.05, z - 0.05); box("metal", "#8a8d90", 0.9, 0.05, 0.08, x - 0.4, TOP + 0.13, z - 0.2); box("metal", "#8a8d90", 0.9, 0.05, 0.08, x - 0.4, TOP + 0.13, z + 0.1); box("metal", "#566069", 0.1, 0.35, 0.1, x + 0.8, TOP + 0.2, z - 0.25);
    cyl("metal", "#c0392b", 0.18, 1.0, x + 2.0, 0.5, z - 1.4); cyl("metal", "#2f6fb3", 0.18, 1.0, x + 2.5, 0.5, z - 1.4); box("metal", "#3a4650", 0.9, 0.9, 0.6, x + 2.1, 0.45, z - 0.6);
    box("metal", "#7b8791", 0.8, 0.12, 0.8, x, 4.0, z - 1.5); cyl("metal", "#7b8791", 0.28, 0.9, x, 4.55, z - 1.5);  // fume hood
  })();
  // S2 paint booth (open on the operator side)
  (function () { const s = ST[1], x = s.x, z = s.z; box("plastic", "#f0f2f3", 8.4, 4.4, 0.2, x, 2.2, z - 3.1); box("plastic", "#f0f2f3", 0.2, 4.4, 6.2, x - 4.2, 2.2, z); box("plastic", "#f0f2f3", 0.2, 4.4, 6.2, x + 4.2, 2.2, z); box("plastic", "#e3e6e8", 8.6, 0.25, 0.5, x, 4.5, z + 3.0); box("plastic", "#e3e6e8", 8.6, 0.25, 0.5, x, 4.5, z - 3.0); box("plastic", "#e3e6e8", 0.5, 0.25, 6.4, x - 4.0, 4.5, z); box("plastic", "#e3e6e8", 0.5, 0.25, 6.4, x + 4.0, 4.5, z);
    box("matte", "#1f2a33", 7.8, 0.05, 5.8, x, 0.03, z); [-3, -1, 1, 3].forEach(function (o) { box("matte", "#55606a", 0.04, 4.2, 0.06, x + o, 2.1, z - 2.95); });
    box("metal", "#8a9399", 1.2, 1.8, 1.2, x - 2.6, 5.5, z - 2.2); cyl("metal", "#8a9399", 0.5, 4.0, x - 2.6, 7.9, z - 2.2); box("matte", "#3b4854", 1.4, 0.1, 5.8, x, 1.3, z - 0.4);
    box("metal", "#48535c", 2.0, 0.05, 1.0, x, 0.35, z); bench(x + 0.0, z + 0.6, 1, 1.8);
    box("metal", "#cfd4d8", 0.1, 2.2, 0.1, x + 3.3, 1.1, z - 1.4); box("plastic", "#e8b923", 0.7, 0.9, 0.4, x + 3.3, 1.0, z - 1.0); cyl("plastic", "#2f6fb3", 0.22, 0.7, x - 3.3, 0.35, z - 1.5); cyl("plastic", "#2f6fb3", 0.22, 0.7, x - 3.0, 0.35, z - 1.9);
    box("plastic", "#ffe9b8", 6.4, 0.06, 0.4, x, 4.35, z - 2.0);
  })();
  // S3 motor mount with a small gantry hoist
  (function () { const s = ST[2], x = s.x, z = s.z; bench(x, z, 1, 2.6); box("metal", "#e0701c", 0.12, 3.0, 0.12, x - 1.5, 1.5, z - 0.9); box("metal", "#e0701c", 0.12, 3.0, 0.12, x + 1.5, 1.5, z - 0.9); box("metal", "#e0701c", 3.2, 0.14, 0.14, x, 3.0, z - 0.9); box("metal", "#2f353a", 0.3, 0.3, 0.3, x, 2.85, z - 0.9); cyl("metal", "#b5bbc0", 0.01, 1.0, x, 2.2, z - 0.9);
    cyl("plastic", "#1f8f86", 0.2, 0.45, x + 0.7, TOP + 0.2, z - 0.2, 0, Math.PI / 2); cyl("plastic", "#1f8f86", 0.2, 0.45, x + 0.7, TOP + 0.2, z + 0.22, 0, Math.PI / 2); box("metal", "#3a4650", 0.5, 0.08, 0.5, x - 0.7, TOP + 0.04, z - 0.1); })();
  // S4 pump fitting
  (function () { const s = ST[3], x = s.x, z = s.z; bench(x, z, -1, 2.6); box("metal", "#2f6fb3", 0.1, 1.4, 0.1, x - 1.0, TOP + 0.7, z + 0.2); box("metal", "#2f6fb3", 0.1, 1.4, 0.1, x + 1.0, TOP + 0.7, z + 0.2); box("metal", "#2f6fb3", 2.1, 0.1, 0.1, x, TOP + 1.4, z + 0.2); cyl("metal", "#b5bbc0", 0.05, 0.5, x, TOP + 1.1, z + 0.2);
    box("plastic", "#c46f2d", 0.12, 0.12, 1.2, x + 1.1, TOP + 0.1, z - 0.2); box("plastic", "#c46f2d", 0.12, 0.12, 1.2, x + 1.1, TOP + 0.3, z - 0.2); cyl("plastic", "#b98a2e", 0.2, 0.2, x - 1.0, TOP + 0.15, z - 0.2); cyl("plastic", "#b98a2e", 0.2, 0.2, x - 1.0, TOP + 0.4, z - 0.2); })();
  // S5 test and pack
  (function () { const s = ST[4], x = s.x, z = s.z; bench(x, z, -1, 2.6); box("metal", "#262b30", 0.9, 0.5, 0.6, x - 0.7, TOP + 0.25, z + 0.1); box("metal", "#262b30", 0.5, 0.35, 0.06, x - 0.7, TOP + 0.75, z + 0.3); cyl("metal", "#262b30", 0.02, 0.3, x - 0.7, TOP + 0.6, z + 0.3);
    for (let k = 0; k < 4; k++) box("matte", k % 2 ? "#b78d58" : "#a57d4c", 0.6, 0.4, 0.5, x + 1.9, 0.2 + (k >> 1) * 0.4, z - 0.9 - (k & 1) * 0.55 + 0.5); })();
  const screen = new THREE.Mesh(new THREE.PlaneGeometry(0.46, 0.3), new THREE.MeshStandardMaterial({ color: "#071a10", emissive: "#2dd47a", emissiveIntensity: 1.0 })); screen.position.set(ST[4].x - 0.7, TOP + 0.77, ST[4].z + 0.335); scene.add(screen);

  /* ---- parts stores (one per area, short walk), big racking, pallets ---- */
  const CB = ["#b78d58", "#a57d4c", "#9c7648"];
  function rackBlock(x, z, w, levels, lh, depth, upright, beam, loadDens) {
    for (let a = 0; a <= w; a += 1.5) { box("metal", upright, 0.09, levels * lh + 0.15, 0.09, x - w / 2 + a, (levels * lh + 0.15) / 2, z - depth / 2); box("metal", upright, 0.09, levels * lh + 0.15, 0.09, x - w / 2 + a, (levels * lh + 0.15) / 2, z + depth / 2); }
    for (let l = 0; l < levels; l++) { const y = 0.3 + l * lh; box("metal", beam, w, 0.11, 0.07, x, y, z - depth / 2); box("metal", beam, w, 0.11, 0.07, x, y, z + depth / 2); box("matte", "#5f5a52", w, 0.03, depth, x, y + 0.04, z);
      for (let a = 0.4; a < w - 0.4; a += 0.7) if (((a * 7 + l * 3 + x) % 5) < loadDens) box("matte", CB[Math.floor(a * 3 + l) % 3], 0.56, lh * 0.62, depth * 0.78, x - w / 2 + a + 0.35, y + 0.05 + lh * 0.31, z); }
  }
  STORE.forEach(function (p, i) { rackBlock(p.x, p.z, 4.5, 2, 0.8, 0.9, "#1f5da8", "#e0701c", 4); [0, 1, 2].forEach(function (b) { box("plastic", ["#2f8f5b", "#2f6fb3", "#e8b923"][b], 0.4, 0.22, 0.32, p.x - 1.5 + b * 1.4, 0.19 + 0.8 + 0.0, p.z + 0.15); }); });
  rackBlock(58, -16.5, 12, 4, 1.35, 1.2, "#1f5da8", "#e0701c", 5); rackBlock(58, -13.4, 12, 4, 1.35, 1.2, "#1f5da8", "#e0701c", 5);   // bulk store
  rackBlock(22, -22, 20, 3, 1.4, 1.2, "#1f5da8", "#e0701c", 4);
  const wood = "#a47c4a";
  function pallet(x, z, boxes, ry) { for (let i = 0; i < 3; i++) box("matte", wood, 1.2, 0.07, 0.12, x, 0.12, z - 0.33 + i * 0.33, ry); for (let i = 0; i < 3; i++) { const o = -0.5 + i * 0.5; box("matte", wood, 0.12, 0.1, 0.8, x + Math.cos(ry || 0) * o, 0.05, z - Math.sin(ry || 0) * o, ry); } for (let l = 0; l < boxes; l++) for (let a = 0; a < 2; a++) for (let b = 0; b < 2; b++) box("matte", CB[(a + b + l) % 3], 0.54, 0.36, 0.37, x + (-0.29 + a * 0.58), 0.36 + l * 0.37, z + (-0.2 + b * 0.4)); }
  [[1, -16], [3.5, -16], [1, -13.3], [3.5, -13.3], [6, -17.5], [5.2, -12]].forEach(function (a, i) { pallet(a[0], a[1], 1 + (i % 3), 0); });
  [[56, -2], [60, 2.5], [61, -2.5], [63, 8]].forEach(function (a, i) { pallet(a[0], a[1], 2 + (i % 2), 0); });
  for (let i = 0; i < 5; i++) pallet(6 + (i % 3) * 3.4, 12.5 + Math.floor(i / 3) * 0, 0, 0);       // FG pallet bases
  [[8, 8], [11.5, 8], [15, 8], [8, 13.5], [11.5, 13.5], [15, 13.5]].forEach(function (a) { pallet(a[0], a[1], 0, 0); });
  // west wall with two dock door openings, then the fleet: trucks, forklifts and the yard road
  box("matte", "#b7b2aa", 0.4, 3.4, 7, HX0 - 0.2, 1.7, -20.5); box("matte", "#b7b2aa", 0.4, 3.4, 19, HX0 - 0.2, 1.7, -2.5); box("matte", "#b7b2aa", 0.4, 3.4, 10, HX0 - 0.2, 1.7, 17);
  box("metal", "#a3b2bd", 0.4, WH - 3.4, HZ1 - HZ0, HX0 - 0.2, 3.4 + (WH - 3.4) / 2, (HZ0 + HZ1) / 2);
  [[-14.5], [9.5]].forEach(function (a) { box("matte", "#b7b2aa", 0.4, 0.9, 5, HX0 - 0.2, 3.85, a[0]); box("matte", "#e8b923", 0.45, 0.12, 5.1, HX0 - 0.2, 4.35, a[0]); });
  const reducedMotion = !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  const fleet = createFleet(THREE, { scene, mergeGeometries, yardY: YARD, reduced: reducedMotion });
  const palIn = merged([T(BOX, "#b08a55", 1.2, 0.14, 1.0, 0, 0.07, 0), T(BOX, "#8e969b", 1.1, 0.5, 0.9, 0, 0.42, 0), T(BOX, "#c2c9cf", 1.0, 0.3, 0.8, 0, 0.82, 0)]);
  const palOut = merged([T(BOX, "#b08a55", 1.2, 0.14, 1.0, 0, 0.07, 0), T(BOX, "#c9a468", 0.54, 0.42, 0.9, -0.28, 0.37, 0), T(BOX, "#c9a468", 0.54, 0.42, 0.9, 0.28, 0.37, 0), T(BOX, "#c9a468", 0.54, 0.42, 0.9, -0.28, 0.8, 0), T(BOX, "#c9a468", 0.54, 0.42, 0.9, 0.28, 0.8, 0)]);
  const dockIn = fleet.addDock({ name: "Inbound", wallX: -6.7, zd: -14.5, k: -1, mode: "unload", cab: 0x2d5f94, logo: "PARTS SUPPLY", logoBg: "#eceae4", logoFg: "#2d5f94", palletGeo: palIn, palletMat: M.matte, trips: 3, target: [2.8, -14.5], park: [-2.0, -19.5], parkHeading: Math.PI / 2, fkColor: 0xf0b400, vest: 0xf26a1b, doorH: 4.3 });
  const dockOut = fleet.addDock({ name: "Outbound", wallX: -6.7, zd: 9.5, k: 1, mode: "load", cab: 0xb0382a, logo: "PUMP SETS", logoBg: "#eceae4", logoFg: "#b0382a", palletGeo: palOut, palletMat: M.matte, trips: 3, target: [4.4, 9.5], park: [-2.0, 14.5], parkHeading: Math.PI / 2, fkColor: 0xe0701c, vest: 0xf26a1b, doorH: 4.3 });
  fleet.addRoad({ wallX: -6.7, zMin: -75, zMax: 75, lamps: [-45, -15, 15, 45], containers: [[-58, -50, 1], [-51.4, -50, 0], [-58, -47.4, 0]] });
  LF.fleet = fleet;
  // safety, first aid, signs on the back wall
  [8, 20, 36, 52].forEach(function (x) { box("plastic", "#2f8a58", 1.6, 0.8, 0.06, x, 2.4, HZ0 + 0.25); box("plastic", "#c0392b", 0.35, 0.55, 0.18, x + 1.2, 1.2, HZ0 + 0.3); });
  // rework bench
  box("plastic", "#d9d6cf", 3.2, 0.05, 1.1, 61, TOP - 0.025, -19.8); [-1, 1].forEach(function (a) { [-1, 1].forEach(function (b) { box("metal", "#3f474f", 0.07, TOP - 0.1, 0.07, 61 + a * 1.5, (TOP - 0.1) / 2, -19.8 + b * 0.5); }); });
  // Practical utilities and station shadow boards, behind cells and outside travel aisles.
  // Static, vertex-coloured detail shares the existing three material meshes.
  [-23.65,-23.48].forEach((z,i)=>{
    box("metal",i ? "#c7a041" : "#6f899e",65,0.13,0.14,31,3.4+i*0.24,z);
    [3,15,27,39,51,63].forEach(x=>box("metal","#53606a",0.15,0.24,0.24,x,3.4+i*0.24,z));
  });
  [10,28,46].forEach(x=>{
    box("metal","#687784",0.13,1.3,0.13,x,2.75,-23.48);
    box("plastic","#d8dfe2",0.68,0.83,0.24,x,1.9,-23.55);
    box("plastic","#273c47",0.36,0.16,0.05,x,2.05,-23.4);
    box("plastic","#2f8f5b",0.11,0.11,0.05,x-0.12,1.76,-23.39);
    box("plastic","#b84835",0.11,0.11,0.05,x+0.12,1.76,-23.39);
  });
  // Dock opening impact-protection posts sit beside, not inside, vehicle lanes.
  [-17.3,-11.7,6.7,12.3].forEach(z=>{
    cyl("metal","#e5b83a",0.13,1.05,-5.3,0.53,z);
    cyl("matte","#242a2d",0.14,0.16,-5.3,0.78,z);
    cyl("metal","#393b3d",0.22,0.06,-5.3,0.03,z);
  });

  // merged static meshes
  ["matte", "plastic", "metal"].forEach(function (k) { const g = merged(S[k]); const m = new THREE.Mesh(g, M[k]); m.castShadow = true; m.receiveShadow = true; scene.add(m); });

  /* ---- dynamic: towers ---- */
  const dark = new THREE.MeshStandardMaterial({ color: "#262b30", roughness: 0.5, metalness: 0.6 });
  const towers = ST.map(function (s) {
    const g = new THREE.Group(); g.position.set(s.x + 1.5, TOP, s.z - 0.5 * s.side); scene.add(g);
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 1.0, 8), dark); pole.position.y = 0.5; g.add(pole);
    const lamps = []; ["#2ee06f", "#ffbe1f", "#ff3b2b"].forEach(function (c, n) { const m = new THREE.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: 0.05, roughness: 0.3 }); const l = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.09, 14), m); l.position.y = 1.0 + n * 0.1; g.add(l); lamps.push(l); });
    const glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTexture(), color: "#2ee06f", blending: THREE.AdditiveBlending, transparent: true, depthWrite: false, opacity: 0.8 })); glow.scale.set(1.0, 1.0, 1); glow.position.y = 1.05; g.add(glow);
    return { lamps, glow };
  });
  // kanban squares on every conveyor (pull)
  const kanG = new THREE.Group(); scene.add(kanG); kanG.visible = false;
  for (let i = 1; i < 5; i++) for (let k = 0; k < 2; k++) { const p = SLOTS[i][k]; const sq = new THREE.Mesh(new THREE.PlaneGeometry(1.0, 0.66), new THREE.MeshBasicMaterial({ color: "#e8b923" })); sq.rotation.x = -Math.PI / 2; sq.rotation.z = p.yaw; sq.position.set(p.x, TOP + 0.01, p.z); kanG.add(sq); const inn = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.56), new THREE.MeshStandardMaterial({ color: "#5d6770", roughness: 0.7 })); inn.rotation.x = -Math.PI / 2; inn.rotation.z = p.yaw; inn.position.set(p.x, TOP + 0.014, p.z); kanG.add(inn); }
  // parts at the point of use (5S): bins on every bench
  const binGeos = []; ST.forEach(function (s) { for (let k = 0; k < 3; k++) { const z = s.z + s.side * (0.62 + 0.0); binGeos.push(T(BOX, "#2f8f5b", 0.46, 0.2, 0.3, s.x - 1.3 + k * 0.55, TOP + 0.1 + 0.0, s.z + s.side * 0.78)); binGeos.push(T(BOX, "#f2f0ea", 0.46, 0.05, 0.02, s.x - 1.3 + k * 0.55, TOP + 0.13, s.z + s.side * 0.78 + s.side * 0.16)); } box("plastic", "#2f8f5b", 0.02, 0.02, 0.02, 0, -5, 0); });
  const binMesh = new THREE.Mesh(merged(binGeos), M.plastic); binMesh.castShadow = true; binMesh.visible = false; scene.add(binMesh);

  /* ---- overhead plan / actual board ---- */
  const boardC = document.createElement("canvas"); boardC.width = 640; boardC.height = 200; const bg = boardC.getContext("2d"), boardT = new THREE.CanvasTexture(boardC); boardT.colorSpace = THREE.SRGBColorSpace; boardT.anisotropy = 8;
  const boardGrp = new THREE.Group(); boardGrp.position.set(36, 0, -3.3); scene.add(boardGrp);
  [-3.3, 3.3].forEach(function (o) { const p = new THREE.Mesh(new THREE.BoxGeometry(0.2, 6, 0.2), dark); p.position.set(o, 3, 0); p.castShadow = true; boardGrp.add(p); });
  const bf = new THREE.Mesh(new THREE.BoxGeometry(7.4, 2.4, 0.3), new THREE.MeshStandardMaterial({ color: "#1b1e21", roughness: 0.5 })); bf.position.y = 6.2; bf.castShadow = true; boardGrp.add(bf);
  const bs = new THREE.Mesh(new THREE.PlaneGeometry(7.0, 2.0), new THREE.MeshBasicMaterial({ map: boardT })); bs.position.set(0, 6.2, 0.16); boardGrp.add(bs);
  let boardLast = -1;
  function drawBoard(s) {
    const P = LF.params, plan = Math.min(P.demand, Math.floor(s.t / P.takt)), act = s.filled, gap = act - plan;
    bg.fillStyle = "#0e1114"; bg.fillRect(0, 0, 640, 200); bg.font = "600 22px 'IBM Plex Sans',Arial"; bg.fillStyle = "#9aa4ab"; bg.textAlign = "center";
    ["TAKT", "PLAN", "ACTUAL", "GAP"].forEach(function (h, i) { bg.fillText(h, 80 + i * 160, 38); });
    bg.font = "700 64px 'IBM Plex Sans',Arial"; bg.fillStyle = "#ffbe1f"; bg.fillText(P.takt + " s", 80, 118); bg.fillStyle = "#e8edf0"; bg.fillText(String(plan), 240, 118); bg.fillStyle = "#2ee06f"; bg.fillText(String(act), 400, 118); bg.fillStyle = gap < 0 ? "#ff5b49" : "#2ee06f"; bg.fillText((gap > 0 ? "+" : "") + gap, 560, 118);
    bg.font = "500 20px 'IBM Plex Sans',Arial"; bg.fillStyle = "#9aa4ab"; bg.fillText("Orders: plan is one per takt, actual is orders filled", 320, 176); boardT.needsUpdate = true;
  }

  /* ---- people ---- */
  const ops = ST.map(function (s, i) { const w = makeWorker({ skin: SKIN[i % 5], hat: i % 2 ? "#f2f0ea" : "#f2d21b", pants: i % 2 ? "#27303f" : "#3a3a42", vest: "#f26a1b" }); w.cur = { x: s.x, z: s.z + s.side * 0.95 }; w.root.position.set(w.cur.x, 0, w.cur.z); w.root.rotation.y = s.side > 0 ? Math.PI : 0; w.ph = i * 1.3; scene.add(w.root); return w; });
  const lead = makeWorker({ vest: "#e6e8ea", hat: "#2b6cc4", skin: SKIN[3], shirt: "#d9d4c8", pants: "#222831" }); scene.add(lead.root); lead.root.position.set(20, 0, -3.5); lead.ph = 0; let leadTarget = 36, leadWait = 0;
  const reworkW = makeWorker({ vest: "#2a8f4c", hat: "#e8c800", skin: SKIN[2], pants: "#3a3a42" }); reworkW.root.position.set(61, 0, -19.0); reworkW.root.rotation.y = Math.PI; scene.add(reworkW.root);
  const checker = makeWorker({ vest: "#f0c000", hat: "#e8c800", skin: SKIN[4], pants: "#2a3340" }); checker.root.position.set(-1.6, 0, -11.2); checker.root.rotation.y = -Math.PI / 2; scene.add(checker.root);
  const picker = makeWorker({ vest: "#f26a1b", hat: "#f2f0ea", skin: SKIN[1], pants: "#3a3a42" }); scene.add(picker.root); picker.ph = 0;

  /* ---- forklifts ---- */
  function makeForklift(color) {
    const g = new THREE.Group(), vc = [];
    vc.push(T(BOX, color, 1.9, 0.6, 1.1, 0, 0.7, 0), T(BOX, "#26292c", 0.9, 0.4, 1.1, -0.6, 1.1, 0), T(BOX, "#26292c", 0.1, 2.3, 0.1, 0.55, 1.9, -0.45), T(BOX, "#26292c", 0.1, 2.3, 0.1, 0.55, 1.9, 0.45), T(BOX, "#26292c", 0.1, 1.2, 0.1, -0.7, 1.9 - 0.55, -0.45), T(BOX, "#26292c", 0.1, 1.2, 0.1, -0.7, 1.9 - 0.55, 0.45), T(BOX, "#26292c", 1.5, 0.07, 1.1, -0.05, 2.5, 0), T(BOX, "#26292c", 0.1, 2.6, 0.1, 1.05, 1.4, -0.3), T(BOX, "#26292c", 0.1, 2.6, 0.1, 1.05, 1.4, 0.3), T(BOX, "#26292c", 0.1, 0.1, 0.8, 1.05, 2.6, 0), T(BOX, "#f0f0f0", 0.7, 0.4, 0.9, -0.85, 0.95, 0));
    [[-0.6, -0.52], [-0.6, 0.52], [0.55, -0.52], [0.55, 0.52]].forEach(function (p) { vc.push(T(CYL, "#161616", 0.3, 0.24, 0.3, p[0], 0.3, p[1], Math.PI / 2, 0, 0)); });
    const body = new THREE.Mesh(merged(vc), WMAT); body.castShadow = true; g.add(body);
    const forks = new THREE.Group(); forks.position.set(1.2, 0.15, 0); g.add(forks);
    const fm = new THREE.Mesh(merged([T(BOX, "#26292c", 1.2, 0.05, 0.14, 0.6, 0, -0.33), T(BOX, "#26292c", 1.2, 0.05, 0.14, 0.6, 0, 0.33)]), WMAT); fm.castShadow = true; forks.add(fm);
    const load = new THREE.Group(); forks.add(load); (function () { const l = []; for (let i = 0; i < 3; i++) l.push(T(BOX, wood, 0.12, 0.1, 0.8, 0.2 + i * 0.4, 0.1, 0)); l.push(T(BOX, wood, 1.2, 0.05, 0.8, 0.6, 0.19, 0)); for (let a = 0; a < 2; a++) for (let b = 0; b < 2; b++) for (let c = 0; c < 2; c++) l.push(T(BOX, CB[(a + b + c) % 3], 0.54, 0.36, 0.37, 0.3 + a * 0.58, 0.42 + c * 0.38, -0.2 + b * 0.4)); const m = new THREE.Mesh(merged(l), WMAT); m.castShadow = true; load.add(m); })();
    const drv = makeWorker({ seated: true, vest: "#f26a1b", skin: SKIN[1] }); drv.root.position.set(-0.55, 0.45, 0); drv.root.rotation.y = Math.PI / 2; g.add(drv.root); poseWorker(drv, "sit", 0, 0);
    scene.add(g); return { g, forks, load, drv, pos: 0, dir: 1, wait: 0 };
  }
  function runFork(f, info, speed, dt) {
    f.wait -= dt; if (f.wait <= 0) { f.pos += f.dir * speed * dt; if (f.pos >= info.tot) { f.pos = info.tot; f.dir = -1; f.wait = 2.2; f.load.visible = false; } else if (f.pos <= 0) { f.pos = 0; f.dir = 1; f.wait = 2.2; f.load.visible = true; } }
    const a = atDist(info, f.pos), yaw = Math.atan2(-f.dir * a.dz, f.dir * a.dx); f.g.position.set(a.x, 0, a.z); f.g.rotation.y = yaw; f.forks.position.y = 0.15 + (f.load.visible ? 0.15 : 0);
  }

  /* ---- units: instanced parts, so the pump set visibly gains parts ---- */
  const CAPU = 140, UM = new THREE.MeshStandardMaterial({ roughness: 0.45, metalness: 0.45 });
  function part(list, col) { const g = merged(list); g.deleteAttribute("color"); const m = new THREE.InstancedMesh(g, new THREE.MeshStandardMaterial({ roughness: 0.42, metalness: 0.5 }), CAPU); m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); m.castShadow = true; m.count = 0; m.frustumCulled = false; scene.add(m); return m; }
  const IFRAME = part([T(BOX, "#fff", 0.95, 0.05, 0.55, 0, 0.025, 0), T(BOX, "#fff", 0.95, 0.07, 0.06, 0, 0.085, 0.24), T(BOX, "#fff", 0.95, 0.07, 0.06, 0, 0.085, -0.24), T(BOX, "#fff", 0.06, 0.07, 0.5, 0.45, 0.085, 0), T(BOX, "#fff", 0.06, 0.07, 0.5, -0.45, 0.085, 0)]);
  const IMOTOR = part([T(CYL, "#fff", 0.17, 0.46, 0.17, -0.2, 0.3, 0, 0, 0, Math.PI / 2), T(CYL, "#fff", 0.13, 0.08, 0.13, -0.47, 0.3, 0, 0, 0, Math.PI / 2), T(BOX, "#fff", 0.16, 0.12, 0.16, -0.18, 0.5, 0)]);
  const IPUMP = part([T(CYL, "#fff", 0.2, 0.2, 0.2, 0.22, 0.3, 0, Math.PI / 2, 0, 0), T(CYL, "#fff", 0.07, 0.3, 0.07, 0.42, 0.3, 0, 0, 0, Math.PI / 2)]);
  const IPIPE = part([T(CYL, "#fff", 0.045, 0.34, 0.045, 0.22, 0.55, 0), T(SPH, "#fff", 0.07, 0.07, 0.07, 0.22, 0.73, 0), T(CYL, "#fff", 0.04, 0.3, 0.04, 0.0, 0.73, 0, 0, 0, Math.PI / 2)]);
  const IGAUGE = part([T(CYL, "#fff", 0.07, 0.04, 0.07, 0.22, 0.8, 0, Math.PI / 2, 0, 0), T(BOX, "#fff", 0.1, 0.07, 0.02, -0.3, 0.2, 0.28)]);
  const IBAD = part([T(BOX, "#fff", 0.02, 0.45, 0.02, -0.42, 0.3, 0.24), T(BOX, "#fff", 0.2, 0.14, 0.02, -0.33, 0.5, 0.24)]);
  const cRaw = new THREE.Color("#8c9094"), cPaint = new THREE.Color("#2a6db3"), cMotor = new THREE.Color("#1f8f86"), cPump = new THREE.Color("#b98a2e"), cPipe = new THREE.Color("#c46f2d"), cGauge = new THREE.Color("#e6eaec"), cBad = new THREE.Color("#d6402f");
  const units = new Map(), gone = [];
  const dummy = new THREE.Object3D(); const ZERO = new THREE.Matrix4().makeScale(0, 0, 0);
  function ensureUnit(u, spawn, yaw) { let r = units.get(u.id); if (!r) { r = { u, pos: spawn.clone(), yaw: yaw || 0, tgt: new THREE.Vector3(), tyaw: yaw || 0 }; units.set(u.id, r); } r.u = u; return r; }
  function writeUnit(i, r) {
    dummy.position.copy(r.pos); dummy.rotation.set(0, r.yaw, 0); dummy.scale.set(1, 1, 1); dummy.updateMatrix(); const mx = dummy.matrix, st = r.u.stage;
    IFRAME.setMatrixAt(i, mx); IFRAME.setColorAt(i, st >= 2 ? cPaint : cRaw);
    IMOTOR.setMatrixAt(i, st >= 3 ? mx : ZERO); IMOTOR.setColorAt(i, cMotor);
    IPUMP.setMatrixAt(i, st >= 4 ? mx : ZERO); IPUMP.setColorAt(i, cPump); IPIPE.setMatrixAt(i, st >= 4 ? mx : ZERO); IPIPE.setColorAt(i, cPipe);
    IGAUGE.setMatrixAt(i, st >= 5 ? mx : ZERO); IGAUGE.setColorAt(i, cGauge); IBAD.setMatrixAt(i, r.u.defect ? mx : ZERO); IBAD.setColorAt(i, cBad);
  }
  // finished cartons
  const FGPOS = []; [[8, 8], [11.5, 8], [15, 8], [8, 13.5], [11.5, 13.5], [15, 13.5]].forEach(function (p) { for (let k = 0; k < 8; k++) FGPOS.push(new THREE.Vector3(p[0] - 0.29 + (k & 1) * 0.58, 0.19 + 0.17 + (k >> 2) * 0.38, p[1] - 0.2 + ((k >> 1) & 1) * 0.4)); });
  const cartons = new THREE.InstancedMesh(new THREE.BoxGeometry(0.54, 0.36, 0.37), new THREE.MeshStandardMaterial({ color: "#c9a468", roughness: 0.85 }), FGPOS.length); cartons.castShadow = true; cartons.count = 0; scene.add(cartons);
  const rwBoxes = []; for (let k = 0; k < 6; k++) { const m = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.3, 0.37), new THREE.MeshStandardMaterial({ color: "#b5483c", roughness: 0.6 })); m.position.set(59.9 + (k % 3) * 0.6, TOP + 0.15, -19.5 - (k >> 1 > 0 ? 0 : 0) + (k > 2 ? 0.45 : -0.1)); m.castShadow = true; scene.add(m); rwBoxes.push(m); }

  /* ---- labels (HTML over the canvas) ---- */
  const lblHost = document.createElement("div"); lblHost.className = "lf-lbls"; lblHost.setAttribute("aria-hidden","true"); stage.appendChild(lblHost);
  function label(cls) { const d = document.createElement("div"); d.className = "lf-lbl " + (cls || ""); lblHost.appendChild(d); return d; }
  const tags = ST.map(function () { return label("lf-tag"); });
  const leadTag = label("lf-tag lf-tag-n"), fkATag = label("lf-tag lf-tag-n"), fkBTag = label("lf-tag lf-tag-n"), rwTag = label("lf-tag lf-tag-n");
  leadTag.textContent = "Team leader"; fkATag.textContent = "Moving pallets"; fkBTag.textContent = "Loading the truck";
  const zoneLbl = [["Weld frame", 10, 5.2, -12.5, ""], ["Paint and cure", 28, 7.3, -12.5, ""], ["Mount motor", 46, 5.2, -12.5, ""], ["Fit pump and pipes", 46, 3.9, 4, ""], ["Test and pack", 28, 3.9, 4, ""]];
  const plates = zoneLbl.map(function (z, i) { const d = label("lf-plate"); const b = document.createElement("b"); b.textContent = String(i + 1); const sp = document.createElement("span"); sp.className = "nm"; sp.textContent = "  " + z[0]; d.appendChild(b); d.appendChild(sp); return d; });
  const stockLbl = label("lf-plate lf-plate-s"), storeLbls = STORE.map(function (p, i) { const d = label("lf-plate lf-plate-s"); d.textContent = "Parts store"; return d; });
  const v3 = new THREE.Vector3(); let W = 1000, H = 560, lastW = 0, lastH = 0, lastPR = 0;
  function place(el, x, y, z) { v3.set(x, y, z).project(camera); if (v3.z > 1 || v3.z < -1 || Math.abs(v3.x) > 1.1 || Math.abs(v3.y) > 1.1) { el.style.visibility = "hidden"; return; } el.style.visibility = "visible"; el.style.transform = "translate(" + ((v3.x * 0.5 + 0.5) * W) + "px," + ((-v3.y * 0.5 + 0.5) * H) + "px) translate(-50%,-100%)"; }
  function floatNote(txt, cls) { const d = label("lf-float " + cls); d.textContent = txt; v3.set(-2, 3.2, 9.5).project(camera); d.style.left = ((v3.x * 0.5 + 0.5) * W) + "px"; d.style.top = ((-v3.y * 0.5 + 0.5) * H) + "px"; setTimeout(function () { d.remove(); }, 1500); }
  function setTag(el, txt, cls) { if (el._t !== txt || el._c !== cls) { el.textContent = txt; el.className = "lf-lbl lf-tag " + cls; el._t = txt; el._c = cls; } }

  /* ---- sizing, presets, adaptive quality ---- */
  function resize() {
    W = stage.clientWidth || 1000; H = stage.clientHeight || Math.round(W * 0.5625); if (W !== lastW || H !== lastH || pr !== lastPR) { if (pr !== lastPR) renderer.setPixelRatio(pr); renderer.setSize(W, H, false); lastW=W;lastH=H;lastPR=pr; } canvas.style.width = "100%"; canvas.style.height = "100%";
    camera.aspect = W / H; camera.fov = W / H < 1 ? 60 : 36; camera.updateProjectionMatrix(); freeFrame(camera, stage, W, H);
  }
  resize(); watchPanels(stage, resize);
  let tween = null;
  function goto(name) { const p = PRESETS[name]; if (!p) return; if (reducedMotion) { tween=null;camera.position.set(...p.p);controls.target.set(...p.t);controls.update();return; } tween = { t: 0, p0: camera.position.clone(), t0: controls.target.clone(), p1: new THREE.Vector3(...p.p), t1: new THREE.Vector3(...p.t) }; }
  function adjust(action) { tween = null; if (action === "left") controls.rotateLeft(Math.PI/8); else if (action === "right") controls.rotateLeft(-Math.PI/8); else if (action === "in") controls.dollyIn(0.8); else if (action === "out") controls.dollyOut(0.8); controls.update(); }
  controls.addEventListener("start",()=>{tween=null;});
  let lastFilled = 0, lastMissed = 0, clockT = performance.now(), frames = 0, acc = 0, shadowTick = 0, pickT = 0;
  LF.fps = 60;
  function reset(s) { units.forEach(function (r) { }); units.clear(); gone.length = 0; lastFilled = s ? s.filled : 0; lastMissed = s ? s.missed : 0; boardLast = -1; shadowTick = 0; }

  function frame(s, tReal, frac) {
    const now = performance.now(), actualDt = Math.max(0,(now-clockT)/1000), dt = Math.min(0.1,actualDt); clockT = now; const t = now / 1000, P = LF.params, c = s.cfg, f = frac || 0;
    if(actualDt>2){frames=0;acc=0;} else {frames++; acc += actualDt;} if (acc > 1.5) { const fps = frames / acc; LF.fps = fps; if (fps < 24 && pr > 0.7) { pr = Math.max(0.7, pr * 0.85); resize(); } else if (fps > 52 && pr < MAXPR) { pr = Math.min(MAXPR, pr * 1.1); resize(); } frames = 0; acc = 0; }
    if (tween) { tween.t = Math.min(1, tween.t + dt / 1.5); const k = tween.t * tween.t * (3 - 2 * tween.t); camera.position.lerpVectors(tween.p0, tween.p1, k); controls.target.lerpVectors(tween.t0, tween.t1, k); if (tween.t >= 1) tween = null; }
    controls.target.clamp(clampT.min, clampT.max); controls.update();
    binMesh.visible = c.pou; kanG.visible = c.pull;
    sparkGlow.material.opacity = 0; mistMat.opacity = 0;
    for (let i = 0; i < 5; i++) {
      const S = s.st[i], st = ST[i], w = ops[i]; let mode = "idle", tx = st.x, tz = st.z + st.side * 0.95, face = st.side > 0 ? Math.PI : 0;
      const prog = S.unit && !S.hold ? S.dur - S.rem + f : 0; let walking = false;
      if (S.state === "working" || S.state === "andon") {
        mode = "work";
        if (S.walkT > 2 && prog < S.walkT) {
          const u = prog / S.walkT, sz = STORE_FRONT[i], leg = u < 0.45 ? u / 0.45 : (u > 0.55 ? 1 - (u - 0.55) / 0.45 : 1), e = leg * leg * (3 - 2 * leg);
          tz = st.z + st.side * 0.95 + (sz - (st.z + st.side * 0.95)) * e; walking = true; mode = (u > 0.45 && u < 0.55) ? "idle" : "walk"; face = (u < 0.5) ? (sz > tz ? 0 : Math.PI) : (sz > st.z ? Math.PI : 0); if (u >= 0.5) face = (st.z + st.side * 0.95 > tz) ? 0 : Math.PI; if (mode === "idle") face = sz > st.z ? 0 : Math.PI;
        }
        if (S.state === "andon") mode = "idle";
        if (!walking && S.state === "working") { // process effects
          if (i === 0) { sparkGlow.position.set(st.x - 0.4, TOP + 0.35, st.z - 0.1); sparkGlow.material.opacity = 0.5 + Math.random() * 0.5; sparkGlow.scale.setScalar(0.8 + Math.random() * 0.9); }
          if (i === 1) { mist.position.set(st.x, 1.3, st.z - 0.7); mistMat.opacity = 0.06 + Math.random() * 0.04; }
        }
      }
      const k = 1 - Math.exp(-dt * 10); w.cur.x += (tx - w.cur.x) * k; w.cur.z += (tz - w.cur.z) * k; w.root.position.set(w.cur.x, 0, w.cur.z);
      let dy = face - w.root.rotation.y; dy = Math.atan2(Math.sin(dy), Math.cos(dy)); w.root.rotation.y += dy * (1 - Math.exp(-dt * 9));
      if (mode === "walk") w.ph += dt * 9; poseWorker(w, mode, w.ph, t + i * 0.9);
      const lamp = S.state === "andon" ? 2 : (S.state === "working" ? 0 : 1), tw = towers[i], cols = ["#2ee06f", "#ffbe1f", "#ff3b2b"];
      for (let L = 0; L < 3; L++) tw.lamps[L].material.emissiveIntensity = L === lamp ? 2.8 : 0.05;
      tw.glow.material.color.set(cols[lamp]); tw.glow.position.y = 1.0 + lamp * 0.1 + 0.05; tw.glow.material.opacity = 0.55 + (lamp === 2 ? 0.3 * Math.sin(t * 9) : 0);
      let txt, cls; if (S.state === "andon") { txt = "Andon: fixing a defect"; cls = "bad"; } else if (S.state === "starved") { txt = "Waits for work"; cls = "warn"; } else if (S.state === "blocked") { txt = "Waits: next is full"; cls = "warn"; } else if (walking && mode === "walk") { txt = "Walking to the parts store"; cls = "info"; } else { txt = P.verbs[i] + (S.unit && S.dur ? " · " + Math.floor(Math.min(1,prog/S.dur)*20)*5 + "%" : ""); cls = "ok"; }
      setTag(tags[i], txt, cls); place(tags[i], w.cur.x, 2.05, w.cur.z); place(plates[i], zoneLbl[i][1], zoneLbl[i][2], zoneLbl[i][3]);
    }
    // team leader
    leadWait -= dt; if (leadWait <= 0) { const d = leadTarget - lead.root.position.x; if (Math.abs(d) < 0.08) { leadWait = 3; leadTarget = 6 + Math.random() * 46; lead.root.rotation.y = Math.PI; poseWorker(lead, "idle", 0, t); } else { lead.root.position.x += Math.sign(d) * dt * 1.2; lead.root.rotation.y = d > 0 ? Math.PI / 2 : -Math.PI / 2; lead.ph += dt * 7; poseWorker(lead, "walk", lead.ph, t); } } else poseWorker(lead, "idle", 0, t);
    lead.root.position.z = -3.6; place(leadTag, lead.root.position.x, 2.05, -3.6);
    fleet.update(dt); { const a = dockIn.K.group.position, b = dockOut.K.group.position; place(fkATag, a.x, 2.9, a.z); place(fkBTag, b.x, 2.9, b.z); if (!dockIn.busy()) fkATag.style.visibility = "hidden"; if (!dockOut.busy()) fkBTag.style.visibility = "hidden"; }
    { [dockIn, dockOut].forEach(function (D, i) { D.amb = D.amb == null ? (i ? 26 : 4) : D.amb - dt; if (D.amb <= 0) { D.amb = 85; D.request(); } }); }
    if (s.filled < (LF.shipMark || 0)) LF.shipMark = 0;
    if (s.filled - (LF.shipMark || 0) >= 8) { LF.shipMark = s.filled; dockOut.request(); }
    const rwN = s.rework.length; poseWorker(reworkW, rwN ? "work" : "idle", 0, t); setTag(rwTag, rwN ? "Reworking defects (" + rwN + " waiting)" : "Rework: nothing waiting", rwN ? "ok" : "warn"); place(rwTag, 61, 2.05, -19.0);
    poseWorker(checker, "idle", 0, t + 1);
    pickT += dt; const pz = 11 + Math.sin(pickT * 0.25) * 1.5, px = 17.5 + Math.sin(pickT * 0.18) * 3; picker.root.position.set(px, 0, pz); picker.root.rotation.y = Math.cos(pickT * 0.18) > 0 ? Math.PI / 2 : -Math.PI / 2; picker.ph += dt * 5.5; poseWorker(picker, "walk", picker.ph, t);
    for (let k = 0; k < 6; k++) rwBoxes[k].visible = k < rwN;
    // cartons
    const nC = Math.min(FGPOS.length, s.fg); cartons.count = nC; for (let k = 0; k < nC; k++) { dummy.position.copy(FGPOS[k]); dummy.rotation.set(0, 0, 0); dummy.scale.set(1, 1, 1); dummy.updateMatrix(); cartons.setMatrixAt(k, dummy.matrix); } cartons.instanceMatrix.needsUpdate = true;
    // units
    const seen = new Set(), kk = 1 - Math.exp(-dt * 9);
    for (let i = 0; i < 5; i++) {
      const S = s.st[i], st = ST[i];
      if (S.unit) { const r = ensureUnit(S.unit, i === 0 ? RAW_SPAWN : new THREE.Vector3(st.x - st.side * 0, TOP + 0.02, st.z), 0); r.tgt.set(st.x, TOP + 0.02, st.z); r.tyaw = i >= 3 ? Math.PI : 0; seen.add(S.unit.id); }
      if (i > 0) for (let k = 0; k < s.q[i].length && k < 12; k++) { const sl = SLOTS[i][k], u = s.q[i][k], r = ensureUnit(u, new THREE.Vector3(sl.x, TOP + 0.02, sl.z), sl.yaw); r.tgt.set(sl.x, TOP + 0.02, sl.z); r.tyaw = sl.yaw; seen.add(u.id); }
    }
    for (let k = 0; k < s.endBuf.length && k < 2; k++) { const u = s.endBuf[k], r = ensureUnit(u, new THREE.Vector3(ENDBUF[0][0] + 1.5, TOP + 0.02, 4), Math.PI); r.tgt.set(ENDBUF[k][0], TOP + 0.02, ENDBUF[k][1]); r.tyaw = Math.PI; seen.add(u.id); }
    units.forEach(function (r, id) { if (!seen.has(id)) { units.delete(id); r.age = 0; r.tgt.copy(r.u.defect ? new THREE.Vector3(60.3, TOP + 0.2, -19.7) : (FGPOS[Math.min(FGPOS.length - 1, Math.max(0, s.fg))] || FGPOS[0])).add(new THREE.Vector3(0, 0.1, 0)); gone.push(r); } });
    let n = 0;
    function yawLerp(r, ty, k) { let d = ty - r.yaw; d = Math.atan2(Math.sin(d), Math.cos(d)); r.yaw += d * k; }
    units.forEach(function (r) { if (n < CAPU) { r.pos.lerp(r.tgt, kk); yawLerp(r, r.tyaw, kk); writeUnit(n++, r); } });
    for (let g = gone.length - 1; g >= 0; g--) { const r = gone[g]; r.age += dt; r.pos.lerp(r.tgt, 1 - Math.exp(-dt * 6)); if (r.age > 1.1 || r.pos.distanceTo(r.tgt) < 0.2) { gone.splice(g, 1); continue; } if (n < CAPU) writeUnit(n++, r); }
    [IFRAME, IMOTOR, IPUMP, IPIPE, IGAUGE, IBAD].forEach(function (m) { m.count = n; m.instanceMatrix.needsUpdate = true; if (m.instanceColor) m.instanceColor.needsUpdate = true; });
    // board, other labels
    const bk = Math.floor(s.t / 20) + "|" + s.filled; if (bk !== boardLast) { boardLast = bk; drawBoard(s); }
    place(stockLbl, 11.5, 2.4, 10.7); stockLbl.textContent = "Finished stock: " + (s.fg + s.endBuf.length);
    STORE.forEach(function (p, i) { place(storeLbls[i], p.x, 2.25, p.z); storeLbls[i].textContent = c.pou ? "Parts store (refills only)" : "Parts store"; });
    if (s.filled > lastFilled) floatNote("Order filled", "ok"); if (s.missed > lastMissed) floatNote("Order missed", "bad");
    lastFilled = s.filled; lastMissed = s.missed;
    LF.info = renderer.info.render;
    const far = camera.position.distanceTo(controls.target) > 55; storeLbls.forEach(function (d) { if (far) d.style.visibility = 'hidden'; }); if (far) { stockLbl.style.visibility = 'hidden'; }
    shadowTick++; if (shadowTick % (LF.fps < 28 || compact ? 4 : 2) === 0) renderer.shadowMap.needsUpdate = true;
    renderer.render(scene, camera); LF.renderFrames = (LF.renderFrames || 0) + 1;
  }
  if (reducedMotion) fleet.setMotion(false);
  return { frame, resize, reset, goto, adjust, canvas, renderer, fleet };
};
