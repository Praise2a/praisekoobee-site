/* Lean Factory Floor: 3D view of the engine state. three.js (MIT, vendored), all models built here from basic shapes. */
import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";

const LF = (window.LF = window.LF || {});
const XS = [1.6, 4.6, 7.6, 10.6, 13.6];      // station centres along the line
const TOP = 0.82;                              // work surface height
const PRESETS = {
  floor:  { p: [9.4, 9.2, 12.6], t: [9.4, 0.3, 0.6] },
  assembly: { p: [10.9, 2.5, 3.9], t: [10.6, 0.95, 0] },
  store: { p: [6.8, 3.4, 10.2], t: [8.2, 1.0, 4.8] },
  dock: { p: [15.5, 3.8, 8.2], t: [18.6, 0.9, 0] }
};

function mat(color, o) { return new THREE.MeshStandardMaterial(Object.assign({ color, roughness: 0.6, metalness: 0 }, o || {})); }
function mesh(geo, m, x, y, z, parent, shadow) {
  const k = new THREE.Mesh(geo, m); k.position.set(x || 0, y || 0, z || 0); k.castShadow = shadow !== false; k.receiveShadow = true; if (parent) parent.add(k); return k;
}
function boxm(w, h, d, m, x, y, z, parent) { return mesh(new THREE.BoxGeometry(w, h, d), m, x, y, z, parent); }
function cylm(r, h, m, x, y, z, parent, seg) { return mesh(new THREE.CylinderGeometry(r, r, h, seg || 20), m, x, y, z, parent); }

function noiseTexture(size, base, spots, rep, lines) {
  const c = document.createElement("canvas"); c.width = c.height = size; const g = c.getContext("2d");
  g.fillStyle = base; g.fillRect(0, 0, size, size);
  for (let i = 0; i < spots; i++) { const a = Math.random() * 0.035; g.fillStyle = Math.random() < 0.5 ? "rgba(0,0,0," + a + ")" : "rgba(255,255,255," + a + ")"; g.beginPath(); g.arc(Math.random() * size, Math.random() * size, 2 + Math.random() * 14, 0, 6.3); g.fill(); }
  const id = g.getImageData(0, 0, size, size), d = id.data;
  for (let i = 0; i < d.length; i += 4) { const n = (Math.random() - 0.5) * 16; d[i] += n; d[i + 1] += n; d[i + 2] += n; }
  g.putImageData(id, 0, 0);
  if (lines) { g.strokeStyle = "rgba(0,0,0,.35)"; g.lineWidth = 3; g.strokeRect(1, 1, size - 2, size - 2); }
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rep[0], rep[1]); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}
function glowTexture() {
  const c = document.createElement("canvas"); c.width = c.height = 64; const g = c.getContext("2d"), gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  gr.addColorStop(0, "rgba(255,255,255,1)"); gr.addColorStop(0.3, "rgba(255,255,255,.35)"); gr.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = gr; g.fillRect(0, 0, 64, 64);
  return new THREE.CanvasTexture(c);
}

/* ---------- people ---------- */
const SKIN = ["#e0ac8c", "#c68863", "#8d5a3b", "#f0c8a8", "#6b4128"];
function makeWorker(o) {
  o = o || {};
  const skin = mat(o.skin || SKIN[0], { roughness: 0.7 }), pants = mat(o.pants || "#27303f", { roughness: 0.85 }), shirt = mat(o.shirt || "#2f3c52", { roughness: 0.9 });
  const vest = mat(o.vest || "#f26a1b", { roughness: 0.7, emissive: o.vest || "#f26a1b", emissiveIntensity: 0.12 }), strip = mat("#dfe3e6", { roughness: 0.35, metalness: 0.2, emissive: "#9aa0a4", emissiveIntensity: 0.25 });
  const boot = mat("#1b1a19", { roughness: 0.6 }), hat = mat(o.hat || "#f2f0ea", { roughness: 0.4 });
  const root = new THREE.Group(), hips = new THREE.Group(); hips.position.y = 0.93; root.add(hips);
  const W = { root, hips };
  boxm(0.3, 0.16, 0.19, pants, 0, 0, 0, hips);
  function leg(sx) {
    const th = new THREE.Group(); th.position.set(sx * 0.085, -0.02, 0); hips.add(th);
    mesh(new THREE.CapsuleGeometry(0.068, 0.34, 4, 10), pants, 0, -0.22, 0, th);
    const kn = new THREE.Group(); kn.position.y = -0.44; th.add(kn);
    mesh(new THREE.CapsuleGeometry(0.056, 0.34, 4, 10), pants, 0, -0.21, 0, kn);
    boxm(0.1, 0.07, 0.25, boot, 0, -0.44, 0.04, kn);
    return { th, kn };
  }
  W.L = leg(-1); W.R = leg(1);
  const torso = new THREE.Group(); hips.add(torso); W.torso = torso;
  const body = new THREE.Group(); body.scale.set(1, 1, 0.66); torso.add(body);
  mesh(new THREE.CapsuleGeometry(0.15, 0.3, 6, 14), vest, 0, 0.32, 0, body);
  mesh(new THREE.CylinderGeometry(0.157, 0.157, 0.035, 16, 1, true), strip, 0, 0.25, 0, body); mesh(new THREE.CylinderGeometry(0.152, 0.152, 0.035, 16, 1, true), strip, 0, 0.42, 0, body);
  function arm(sx) {
    const sh = new THREE.Group(); sh.position.set(sx * 0.215, 0.52, 0); torso.add(sh);
    mesh(new THREE.SphereGeometry(0.058, 12, 10), shirt, 0, 0, 0, sh);
    mesh(new THREE.CapsuleGeometry(0.048, 0.2, 4, 8), shirt, 0, -0.15, 0, sh);
    const el = new THREE.Group(); el.position.y = -0.3; sh.add(el);
    mesh(new THREE.CapsuleGeometry(0.042, 0.2, 4, 8), shirt, 0, -0.13, 0, el);
    mesh(new THREE.SphereGeometry(0.046, 10, 8), skin, 0, -0.29, 0, el);
    return { sh, el };
  }
  W.AL = arm(-1); W.AR = arm(1);
  const head = new THREE.Group(); head.position.y = 0.68; torso.add(head); W.head = head;
  cylm(0.04, 0.09, skin, 0, -0.06, 0, head, 10);
  const hd = mesh(new THREE.SphereGeometry(0.098, 18, 14), skin, 0, 0.07, 0.005, head); hd.scale.set(0.92, 1.1, 1);
  mesh(new THREE.SphereGeometry(0.014, 6, 6), mat("#1a1210"), -0.035, 0.09, 0.09, head, false); mesh(new THREE.SphereGeometry(0.014, 6, 6), mat("#1a1210"), 0.035, 0.09, 0.09, head, false);
  mesh(new THREE.SphereGeometry(0.108, 18, 10, 0, 6.2832, 0, 1.45), hat, 0, 0.1, 0, head);
  mesh(new THREE.CylinderGeometry(0.125, 0.125, 0.012, 20), hat, 0, 0.105, 0.03, head);
  if (o.seated) { W.L.th.rotation.x = -1.5; W.R.th.rotation.x = -1.5; W.L.kn.rotation.x = 1.5; W.R.kn.rotation.x = 1.5; hips.position.y = 0.62; }
  return W;
}
/* mode: idle | work | walk | sit ; ph is a phase in radians */
function poseWorker(W, mode, ph, t) {
  const L = W.L, R = W.R;
  if (mode === "walk") {
    const s = Math.sin(ph), c = Math.cos(ph);
    L.th.rotation.x = s * 0.55; R.th.rotation.x = -s * 0.55; L.kn.rotation.x = Math.max(0, -c) * 0.8 + 0.05; R.kn.rotation.x = Math.max(0, c) * 0.8 + 0.05;
    W.AL.sh.rotation.x = -s * 0.5; W.AR.sh.rotation.x = s * 0.5; W.AL.el.rotation.x = -0.25; W.AR.el.rotation.x = -0.25;
    W.hips.position.y = 0.93 + Math.abs(Math.cos(ph)) * 0.025; W.torso.rotation.x = 0.06; W.head.rotation.x = 0; W.head.rotation.y = 0;
  } else if (mode === "work") {
    L.th.rotation.x = 0.02; R.th.rotation.x = 0.02; L.kn.rotation.x = 0.03; R.kn.rotation.x = 0.03; W.hips.position.y = 0.93;
    W.torso.rotation.x = 0.2 + Math.sin(t * 2.1) * 0.03;
    W.AL.sh.rotation.x = -1.05 + Math.sin(t * 5.3) * 0.16; W.AR.sh.rotation.x = -1.0 + Math.sin(t * 5.3 + 1.7) * 0.2;
    W.AL.sh.rotation.z = 0.06; W.AR.sh.rotation.z = -0.06; W.AL.el.rotation.x = -0.75 + Math.sin(t * 5.3 + 1) * 0.15; W.AR.el.rotation.x = -0.8 + Math.sin(t * 5.3 + 2.6) * 0.15;
    W.head.rotation.x = 0.28; W.head.rotation.y = Math.sin(t * 1.3) * 0.08;
  } else if (mode === "sit") {
    W.torso.rotation.x = 0.1; W.AL.sh.rotation.x = -0.7; W.AR.sh.rotation.x = -0.7; W.AL.el.rotation.x = -0.6; W.AR.el.rotation.x = -0.6; W.head.rotation.x = 0; W.head.rotation.y = 0;
  } else {  // idle: weight shift, arms down, looks around
    L.th.rotation.x = 0; R.th.rotation.x = 0; L.kn.rotation.x = 0.02; R.kn.rotation.x = 0.02; W.hips.position.y = 0.93 + Math.sin(t * 1.6) * 0.004;
    W.torso.rotation.x = 0.02 + Math.sin(t * 1.6) * 0.01; W.AL.sh.rotation.x = Math.sin(t * 1.1) * 0.04; W.AR.sh.rotation.x = -Math.sin(t * 1.1) * 0.04; W.AL.sh.rotation.z = 0.05; W.AR.sh.rotation.z = -0.05;
    W.AL.el.rotation.x = -0.12; W.AR.el.rotation.x = -0.12; W.head.rotation.x = 0.04; W.head.rotation.y = Math.sin(t * 0.7) * 0.5;
  }
}

LF.View = function (canvas, stage) {
  let renderer;
  try { renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance" }); } catch (e) { return null; }
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.6));
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05; renderer.outputColorSpace = THREE.SRGBColorSpace;
  const scene = new THREE.Scene(); scene.background = new THREE.Color("#b9c2c9"); scene.fog = new THREE.Fog("#b9c2c9", 38, 70);
  const pm = new THREE.PMREMGenerator(renderer); scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture; scene.environmentIntensity = 0.42;
  const camera = new THREE.PerspectiveCamera(38, 16 / 9, 0.1, 120);
  const controls = new OrbitControls(camera, canvas); controls.enableDamping = true; controls.dampingFactor = 0.08; controls.maxPolarAngle = 1.48; controls.minDistance = 2.2; controls.maxDistance = 34; controls.screenSpacePanning = false;
  controls.keys = { LEFT: "ArrowLeft", UP: "ArrowUp", RIGHT: "ArrowRight", BOTTOM: "ArrowDown" }; controls.listenToKeyEvents(canvas); canvas.tabIndex = 0;
  camera.position.set(...PRESETS.floor.p); controls.target.set(...PRESETS.floor.t); controls.update();

  /* ---- lights ---- */
  scene.add(new THREE.HemisphereLight("#dfe9f2", "#6d655c", 0.85));
  const sun = new THREE.DirectionalLight("#fff1dc", 2.6); sun.position.set(-7, 17, 11); sun.target.position.set(9, 0, 0); scene.add(sun, sun.target);
  sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); const sc = sun.shadow.camera; sc.left = -17; sc.right = 17; sc.top = 13; sc.bottom = -13; sc.near = 1; sc.far = 50; sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.03; sun.shadow.radius = 3;
  const fill = new THREE.DirectionalLight("#cfe0f5", 0.55); fill.position.set(18, 9, 14); scene.add(fill);

  /* ---- hall ---- */
  const floorTex = noiseTexture(512, "#8a8782", 260, [7, 4.3], true);
  const floor = mesh(new THREE.PlaneGeometry(27, 17), mat("#ffffff", { map: floorTex, roughness: 0.62, bumpMap: floorTex, bumpScale: 0.6 }), 10.5, 0, 0.5, scene, false);
  floor.rotation.x = -Math.PI / 2;
  function tape(x, z, w, d, col, y) { const m = mesh(new THREE.PlaneGeometry(w, d), mat(col, { roughness: 0.5 }), x, y || 0.004, z, scene, false); m.rotation.x = -Math.PI / 2; return m; }
  tape(8.2, -1.55, 18.5, 0.1, "#e5b83a"); tape(8.2, 1.55, 18.5, 0.1, "#e5b83a"); tape(-1.0, 0, 0.1, 3.1, "#e5b83a");
  tape(8.2, 2.0, 18.5, 0.75, "#3d8a5c").material.opacity = 0.9;           // walkway
  tape(8.2, 6.4, 8.0, 0.08, "#e5b83a"); tape(8.2, 3.7, 8.0, 0.08, "#e5b83a");
  const wallTex = noiseTexture(256, "#9aa3a8", 60, [10, 1], false), ribTex = (function () { const c = document.createElement("canvas"); c.width = 256; c.height = 8; const g = c.getContext("2d"); for (let i = 0; i < 256; i += 16) { g.fillStyle = "#8fa0ab"; g.fillRect(i, 0, 16, 8); g.fillStyle = "#a9b8c2"; g.fillRect(i + 2, 0, 6, 8); } const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(9, 1); t.colorSpace = THREE.SRGBColorSpace; return t; })();
  const wallLow = mat("#b0aba3", { roughness: 0.9, map: wallTex }), wallHigh = mat("#ffffff", { roughness: 0.55, metalness: 0.25, map: ribTex });
  boxm(27, 3.2, 0.3, wallLow, 10.5, 1.6, -8, scene); boxm(27, 3.6, 0.3, wallHigh, 10.5, 5.8, -8, scene);
  boxm(0.3, 3.2, 17, wallLow, -3, 1.6, 0.5, scene); boxm(0.3, 3.6, 17, wallHigh, -3, 5.8, 0.5, scene); boxm(0.3, 3.2, 17, wallLow, 24, 1.6, 0.5, scene); boxm(0.3, 3.6, 17, wallHigh, 24, 5.8, 0.5, scene);
  const winM = new THREE.MeshStandardMaterial({ color: "#bcd8f0", emissive: "#cfe6ff", emissiveIntensity: 1.5, roughness: 0.2 }), frameM = mat("#30363b", { roughness: 0.5, metalness: 0.5 });
  for (let i = 0; i < 6; i++) { const x = 1.2 + i * 4.2; boxm(3.2, 1.6, 0.08, winM, x, 4.5, -7.82, scene).castShadow = false; boxm(0.07, 1.65, 0.12, frameM, x, 4.5, -7.8, scene); boxm(3.25, 0.07, 0.12, frameM, x, 4.5, -7.8, scene); boxm(3.3, 0.1, 0.14, frameM, x, 3.68, -7.8, scene); boxm(3.3, 0.1, 0.14, frameM, x, 5.32, -7.8, scene); }
  // roof steel and lights
  const steel = mat("#47505a", { roughness: 0.5, metalness: 0.6 }), lampM = new THREE.MeshStandardMaterial({ color: "#ffffff", emissive: "#fff6e0", emissiveIntensity: 3.2 });
      for (let i = 0; i < 6; i++) for (let j = 0; j < 3; j++) { const l = boxm(2.8, 0.07, 0.35, lampM, 0.6 + i * 4.2, 6.1, -3.2 + j * 4.2, scene); l.castShadow = false; boxm(0.02, 1.1, 0.02, steel, 0.6 + i * 4.2 - 1.2, 6.65, -3.2 + j * 4.2, scene).castShadow = false; boxm(0.02, 1.1, 0.02, steel, 0.6 + i * 4.2 + 1.2, 6.65, -3.2 + j * 4.2, scene).castShadow = false; }
  // roll-up doors
  const door = mat("#c9ccce", { roughness: 0.45, metalness: 0.5 });
  boxm(0.06, 3.0, 3.4, door, 23.8, 1.5, 0, scene); boxm(0.06, 3.0, 3.0, door, -2.8, 1.5, 0.2, scene); for (let k = 0; k < 10; k++) { boxm(0.04, 0.03, 3.38, frameM, 23.74, 0.2 + k * 0.3, 0, scene).castShadow = false; }

  /* ---- work line ---- */
  const lam = mat("#d9d6cf", { roughness: 0.45 }), leg = mat("#3f474f", { roughness: 0.5, metalness: 0.5 }), alu = mat("#b9bec3", { roughness: 0.3, metalness: 0.85 });
  boxm(15.8, 0.05, 0.92, lam, 7.9, TOP - 0.025, 0, scene); boxm(15.8, 0.04, 0.9, mat("#5a6670", { roughness: 0.6 }), 7.9, TOP - 0.07, 0, scene);
  for (let i = 0; i <= 10; i++) { const x = 0.2 + i * 1.58; boxm(0.06, TOP - 0.08, 0.06, leg, x, (TOP - 0.08) / 2, -0.4, scene); boxm(0.06, TOP - 0.08, 0.06, leg, x, (TOP - 0.08) / 2, 0.4, scene); }
  boxm(15.8, 0.04, 0.04, leg, 7.9, 0.25, -0.4, scene); boxm(15.8, 0.04, 0.04, leg, 7.9, 0.25, 0.4, scene);
  // fixtures
  const blue = mat("#2f5d8a", { roughness: 0.45, metalness: 0.2 }), red = mat("#b8372c", { roughness: 0.5 }), dark = mat("#262b30", { roughness: 0.4, metalness: 0.6 });
  (function () {
    // 1 cut: guillotine
    let g = new THREE.Group(); g.position.set(XS[0] - 0.1, TOP, -0.05); scene.add(g);
    boxm(0.7, 0.1, 0.55, blue, 0, 0.05, 0, g); boxm(0.64, 0.02, 0.5, alu, 0, 0.11, 0, g); boxm(0.06, 0.45, 0.06, dark, -0.28, 0.3, -0.2, g); boxm(0.06, 0.45, 0.06, dark, 0.28, 0.3, -0.2, g); boxm(0.66, 0.08, 0.08, blue, 0, 0.52, -0.2, g);
    const bl = boxm(0.62, 0.015, 0.1, alu, 0, 0.3, -0.05, g); boxm(0.04, 0.25, 0.04, red, 0.42, 0.15, 0.1, g);
    // 2 sub-assembly: jig
    g = new THREE.Group(); g.position.set(XS[1] - 0.1, TOP, -0.05); scene.add(g);
    boxm(0.75, 0.04, 0.55, alu, 0, 0.02, 0, g); for (let k = 0; k < 4; k++) { boxm(0.08, 0.14, 0.08, blue, -0.27 + k * 0.18, 0.11, -0.18, g); boxm(0.06, 0.04, 0.14, red, -0.27 + k * 0.18, 0.2, -0.12, g); } boxm(0.25, 0.3, 0.08, dark, 0.3, 0.19, -0.2, g);
    // 3 fit and seal: dispenser
    g = new THREE.Group(); g.position.set(XS[2] - 0.1, TOP, -0.05); scene.add(g);
    boxm(0.6, 0.05, 0.5, alu, 0, 0.025, 0, g); cylm(0.04, 0.55, dark, -0.2, 0.3, -0.18, g); boxm(0.3, 0.04, 0.06, dark, -0.07, 0.56, -0.18, g); cylm(0.05, 0.22, mat("#e8dfc8", { roughness: 0.4 }), 0.05, 0.46, -0.18, g); cylm(0.012, 0.1, alu, 0.05, 0.3, -0.18, g);
    // 4 final assembly: press
    g = new THREE.Group(); g.position.set(XS[3] - 0.1, TOP, -0.05); scene.add(g);
    boxm(0.7, 0.06, 0.5, dark, 0, 0.03, 0, g); boxm(0.08, 0.7, 0.08, blue, -0.3, 0.4, -0.18, g); boxm(0.08, 0.7, 0.08, blue, 0.3, 0.4, -0.18, g); boxm(0.7, 0.1, 0.1, blue, 0, 0.72, -0.18, g); cylm(0.05, 0.3, alu, 0, 0.55, -0.18, g); boxm(0.14, 0.04, 0.14, dark, 0, 0.36, -0.18, g);
    // 5 test and pack: rig and monitor
    g = new THREE.Group(); g.position.set(XS[4] - 0.1, TOP, -0.05); scene.add(g);
    boxm(0.7, 0.14, 0.5, dark, 0, 0.07, 0, g); boxm(0.4, 0.28, 0.04, dark, -0.1, 0.35, -0.2, g); const scr = boxm(0.36, 0.22, 0.01, new THREE.MeshStandardMaterial({ color: "#0b2c1c", emissive: "#2dd47a", emissiveIntensity: 0.9 }), -0.1, 0.35, -0.175, g); scr.castShadow = false; cylm(0.015, 0.2, dark, -0.1, 0.17, -0.2, g);
  })();
  // parts bins at the point of use
  const binG = new THREE.Group(); scene.add(binG); binG.visible = false;
  const binM = mat("#2f8f5b", { roughness: 0.45 }), partM = mat("#c8ccd0", { roughness: 0.3, metalness: 0.9 });
  XS.forEach(function (x) { for (let k = 0; k < 2; k++) { const b = new THREE.Group(); b.position.set(x - 0.32 + k * 0.5, TOP, 0.62); binG.add(b); boxm(0.4, 0.16, 0.26, binM, 0, 0.1, 0, b); for (let n = 0; n < 5; n++) cylm(0.03, 0.06, partM, -0.13 + n * 0.065, 0.2, (n % 2) * 0.05 - 0.03, b, 10); boxm(0.4, 0.05, 0.02, mat("#f2f0ea"), 0, 0.14, 0.131, b); } });
  // kanban squares (pull)
  const kanG = new THREE.Group(); scene.add(kanG); kanG.visible = false;
  const slot = function (i, k) { const cx = XS[i] - 1.5; return new THREE.Vector3(cx - 0.28 + (k % 2) * 0.56, TOP + 0.015 + Math.floor(k / 6) * 0.2, -0.3 + (Math.floor(k / 2) % 3) * 0.3); };
  for (let i = 1; i < 5; i++) for (let k = 0; k < 2; k++) { const p = slot(i, k), s = mesh(new THREE.PlaneGeometry(0.3, 0.3), new THREE.MeshBasicMaterial({ color: "#e8b923" }), p.x, TOP + 0.003, p.z, kanG, false); s.rotation.x = -Math.PI / 2; const inn = mesh(new THREE.PlaneGeometry(0.25, 0.25), mat("#8a8680", { roughness: 0.7 }), p.x, TOP + 0.004, p.z, kanG, false); inn.rotation.x = -Math.PI / 2; }
  // andon towers
  const towers = XS.map(function (x) {
    const g = new THREE.Group(); g.position.set(x + 0.72, TOP, -0.34); scene.add(g);
    cylm(0.018, 0.75, dark, 0, 0.37, 0, g, 8); const lamps = [];
    ["#2ee06f", "#ffbe1f", "#ff3b2b"].forEach(function (c, n) { const m = new THREE.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: 0.05, roughness: 0.3 }); const l = cylm(0.045, 0.07, m, 0, 0.62 + n * 0.0, 0, g, 14); l.position.y = 0.6 + (2 - n) * 0.08 - 0.08 + 0.08; lamps.push(l); });
    lamps[0].position.y = 0.7; lamps[1].position.y = 0.78; lamps[2].position.y = 0.86; // top is red
    const glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex(), color: "#2ee06f", blending: THREE.AdditiveBlending, transparent: true, depthWrite: false, opacity: 0.8 })); glow.scale.set(0.8, 0.8, 1); glow.position.y = 0.75; g.add(glow);
    return { lamps, glow };
  });
  function glowTex() { if (!glowTex.t) glowTex.t = glowTexture(); return glowTex.t; }

  /* ---- raw dock, store, finished stock, truck, rework ---- */
  const wood = mat("#a47c4a", { roughness: 0.85 }), cardb = mat("#b78d58", { roughness: 0.9 }), cardb2 = mat("#a07a4c", { roughness: 0.9 });
  function pallet(x, z, boxes) {
    const g = new THREE.Group(); g.position.set(x, 0, z); scene.add(g);
    for (let i = 0; i < 3; i++) boxm(1.2, 0.07, 0.12, wood, 0, 0.12, -0.33 + i * 0.33, g); for (let i = 0; i < 3; i++) boxm(0.12, 0.1, 0.8, wood, -0.5 + i * 0.5, 0.05, 0, g); for (let i = 0; i < 6; i++) boxm(0.16, 0.02, 0.8, wood, -0.5 + i * 0.2, 0.17, 0, g);
    for (let l = 0; l < boxes; l++) for (let a = 0; a < 2; a++) for (let b = 0; b < 2; b++) boxm(0.54, 0.34, 0.37, (a + b + l) % 2 ? cardb : cardb2, -0.29 + a * 0.58, 0.36 + l * 0.35, -0.2 + b * 0.4, g);
    return g;
  }
  pallet(-1.3, 0.2, 3); pallet(-1.3, -1.2, 2);
  const sg = new THREE.Group(); scene.add(sg);                       // central store: pallet racking
  const upr = mat("#1f5da8", { roughness: 0.45, metalness: 0.3 }), bm = mat("#e0701c", { roughness: 0.45, metalness: 0.2 });
  const storeX0 = 6.0, storeX1 = 11.0, storeZ = 5.2;
  for (let x = storeX0; x <= storeX1 + 0.01; x += 1.25) { boxm(0.08, 2.1, 0.08, upr, x, 1.05, storeZ - 0.4, sg); boxm(0.08, 2.1, 0.08, upr, x, 1.05, storeZ + 0.4, sg); }
  [0.35, 1.05, 1.75].forEach(function (y, li) { boxm(storeX1 - storeX0, 0.1, 0.06, bm, (storeX0 + storeX1) / 2, y, storeZ - 0.4, sg); boxm(storeX1 - storeX0, 0.1, 0.06, bm, (storeX0 + storeX1) / 2, y, storeZ + 0.4, sg); for (let x = storeX0 + 0.3; x < storeX1 - 0.3; x += 0.62) { boxm(0.5, 0.45 - (li % 2) * 0.08, 0.6, (Math.floor(x * 3) + li) % 2 ? cardb : cardb2, x, y + 0.27, storeZ, sg); } });
  const storeLbl = { pos: new THREE.Vector3(8.5, 2.6, storeZ) };
  // forklift
  const fk = new THREE.Group(); scene.add(fk); const yel = mat("#f0b400", { roughness: 0.4, metalness: 0.2 });
  boxm(1.0, 0.5, 0.8, yel, 0, 0.55, 0, fk); boxm(0.5, 0.3, 0.8, dark, -0.25, 0.9, 0, fk); [[-0.35, -0.38], [-0.35, 0.38], [0.3, -0.38], [0.3, 0.38]].forEach(function (p) { const w = cylm(0.2, 0.16, mat("#161616", { roughness: 0.9 }), p[0], 0.2, p[1], fk, 18); w.rotation.x = Math.PI / 2; });
  [[0.35, -0.37], [0.35, 0.37], [-0.4, -0.37], [-0.4, 0.37]].forEach(function (p) { boxm(0.05, 1.05, 0.05, dark, p[0], 1.3, p[1], fk); }); boxm(0.9, 0.05, 0.8, dark, -0.02, 1.83, 0, fk);
  boxm(0.07, 1.9, 0.07, dark, 0.7, 1.05, -0.22, fk); boxm(0.07, 1.9, 0.07, dark, 0.7, 1.05, 0.22, fk); const forks = new THREE.Group(); forks.position.set(0.8, 0.12, 0); fk.add(forks); boxm(0.9, 0.04, 0.12, dark, 0.4, 0, -0.25, forks); boxm(0.9, 0.04, 0.12, dark, 0.4, 0, 0.25, forks);
  const fkDriver = makeWorker({ seated: true, vest: "#f26a1b", skin: SKIN[1] }); fkDriver.root.position.set(-0.3, 0.2, 0); fkDriver.root.rotation.y = Math.PI / 2; fk.add(fkDriver.root); poseWorker(fkDriver, "sit", 0, 0);
  const fkLoad = pallet(0, 0, 1); scene.remove(fkLoad); fkLoad.position.set(1.25, 0.12, 0); fkLoad.rotation.y = Math.PI / 2; fk.add(fkLoad);
  // finished goods pallet and stock crates
  pallet(17.0, 0.0, 0);
  const crateM = mat("#3f6f9c", { roughness: 0.55 }), crates = [];
  for (let k = 0; k < 24; k++) { const c = boxm(0.38, 0.28, 0.34, k % 5 ? crateM : mat("#3a678f", { roughness: 0.55 }), 16.72 + (k % 3) * 0.4 - 0.0, 0.31 + Math.floor(k / 6) * 0.3, -0.2 + (Math.floor(k / 3) % 2) * 0.4, scene); boxm(0.3, 0.03, 0.02, mat("#f2f0ea"), 0, 0.02, 0.18, c); crates.push(c); }
  // truck
  const trk = new THREE.Group(); scene.add(trk); const wh = mat("#e8eaec", { roughness: 0.35, metalness: 0.2 });
  boxm(3.4, 2.5, 2.2, wh, 20.9, 1.95, 0, trk); boxm(3.36, 0.1, 2.24, mat("#2a2e33"), 20.9, 0.6, 0, trk); boxm(1.1, 1.55, 2.1, mat("#2d5f94", { roughness: 0.35 }), 23.15, 1.4, 0, trk); boxm(0.05, 0.7, 1.7, mat("#0e1a24", { roughness: 0.1, metalness: 0.8 }), 23.72, 1.65, 0, trk);
  [19.6, 22.9].forEach(function (x) { [-1.0, 1.0].forEach(function (z) { const w = cylm(0.5, 0.35, mat("#151515", { roughness: 0.9 }), x, 0.5, z, trk, 24); w.rotation.x = Math.PI / 2; cylm(0.25, 0.37, alu, x, 0.5, z, trk, 16).rotation.x = Math.PI / 2; }); });
  boxm(0.04, 2.0, 2.0, mat("#d3d6d8", { roughness: 0.5 }), 19.18, 1.75, 0, trk);
  // rework bench and technician
  boxm(2.0, 0.06, 0.9, lam, 10.2, TOP - 0.03, -4.6, scene); [[9.3, -5.0], [9.3, -4.2], [11.1, -5.0], [11.1, -4.2]].forEach(function (p) { boxm(0.06, TOP, 0.06, leg, p[0], TOP / 2, p[1], scene); });
  const rwBoxes = []; for (let k = 0; k < 6; k++) { const m = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.14, 0.28), mat("#b5483c", { roughness: 0.5 })); m.position.set(9.6 + (k % 3) * 0.35, TOP + 0.07, -4.75 + Math.floor(k / 3) * 0.38); m.castShadow = true; scene.add(m); rwBoxes.push(m); }
  const rework = makeWorker({ vest: "#2a8f4c", hat: "#e8c800", skin: SKIN[2], pants: "#3a3a42" }); rework.root.position.set(10.2, 0, -3.85); scene.add(rework.root);

  /* ---- people ---- */
  const ops = XS.map(function (x, i) { const w = makeWorker({ skin: SKIN[i % 5], hat: i % 2 ? "#f2f0ea" : "#f2d21b", pants: i % 2 ? "#27303f" : "#3a3a42", vest: "#f26a1b" }); w.root.position.set(x, 0, 0.9); w.root.rotation.y = Math.PI; scene.add(w.root); w.ph = i * 1.3; w.cur = { x: x, z: 0.9 }; return w; });
  const lead = makeWorker({ vest: "#e6e8ea", hat: "#2b6cc4", skin: SKIN[3], shirt: "#d9d4c8", pants: "#222831" }); scene.add(lead.root); lead.root.position.set(8, 0, 2.0); lead.ph = 0;
  const forkAnim = { x: -1.2, dir: 1 };

  /* ---- labels (HTML on top of the canvas) ---- */
  const lblHost = document.createElement("div"); lblHost.className = "lf-lbls"; stage.appendChild(lblHost);
  function label(cls) { const d = document.createElement("div"); d.className = "lf-lbl " + (cls || ""); lblHost.appendChild(d); return d; }
  const plates = XS.map(function (x, i) { const d = label("lf-plate"); const b = document.createElement("b"); b.textContent = String(i + 1); const sp = document.createElement("span"); sp.className = "nm"; sp.textContent = "  " + LF.params.names[i]; d.appendChild(b); d.appendChild(sp); return d; });
  const tags = XS.map(function () { const d = label("lf-tag"); d.style.display = "none"; return d; });
  const sPlate = label("lf-plate lf-plate-s"), tPlate = label("lf-plate lf-plate-s"), cPlate = label("lf-plate lf-plate-s"), rPlate = label("lf-plate lf-plate-s"), fPlate = label("lf-plate lf-plate-s");
  tPlate.textContent = "Customer"; fPlate.textContent = ""; rPlate.textContent = "Rework";
  const v3 = new THREE.Vector3();
  function place(el, x, y, z) {
    v3.set(x, y, z).project(camera);
    if (v3.z > 1 || v3.z < -1) { el.style.visibility = "hidden"; return; }
    el.style.visibility = "visible"; el.style.transform = "translate(" + ((v3.x * 0.5 + 0.5) * W + 0) + "px," + ((-v3.y * 0.5 + 0.5) * H) + "px) translate(-50%,-100%)";
  }
  function floatNote(txt, cls) { const d = label("lf-float " + cls); d.textContent = txt; v3.set(19.0, 3.0, 0).project(camera); d.style.left = ((v3.x * 0.5 + 0.5) * W) + "px"; d.style.top = ((-v3.y * 0.5 + 0.5) * H) + "px"; setTimeout(function () { d.remove(); }, 1500); }

  /* ---- units ---- */
  const trayM = mat("#2d6aa6", { roughness: 0.5 }), metalM = mat("#cfd4d8", { roughness: 0.28, metalness: 0.95 }), capOk = mat("#2f8f5b", { roughness: 0.5 }), capBad = mat("#d6402f", { roughness: 0.5, emissive: "#d6402f", emissiveIntensity: 0.25 });
  const trayG = new THREE.BoxGeometry(0.27, 0.035, 0.27), bodyG = new THREE.CylinderGeometry(0.075, 0.085, 0.13, 20), capG = new THREE.CylinderGeometry(0.05, 0.05, 0.03, 16), portG = new THREE.CylinderGeometry(0.02, 0.02, 0.07, 10);
  function makeUnit() {
    const g = new THREE.Group(); mesh(trayG, trayM, 0, 0.018, 0, g); mesh(bodyG, metalM, 0, 0.1, 0, g); const cap = mesh(capG, capOk, 0, 0.175, 0, g); const p = mesh(portG, metalM, 0.085, 0.11, 0, g); p.rotation.z = Math.PI / 2; g.userData.cap = cap; return g;
  }
  const units = new Map(), gone = [];
  const rawPos = new THREE.Vector3(-0.2, TOP + 0.02, 0);
  function ensureUnit(u, spawn) {
    let r = units.get(u.id);
    if (!r) { const m = makeUnit(); m.scale.setScalar(1.35); m.position.copy(spawn); scene.add(m); r = { m, u, tgt: new THREE.Vector3() }; units.set(u.id, r); }
    r.u = u; const bad = !!u.defect; if (r.bad !== bad) { r.bad = bad; r.m.userData.cap.material = bad ? capBad : capOk; }
    return r;
  }
  const tmp = new THREE.Vector3();

  /* ---- sizing ---- */
  let W = 1000, H = 560;
  function resize() {
    W = stage.clientWidth || 1000; H = Math.max(360, Math.round(W * (W < 640 ? 0.8 : 0.5625)));
    renderer.setSize(W, H, false); canvas.style.width = "100%"; canvas.style.height = H + "px"; camera.aspect = W / H; camera.updateProjectionMatrix();
    camera.fov = W < 640 ? 52 : 38; camera.updateProjectionMatrix();
  }
  resize();

  /* ---- camera presets ---- */
  let tween = null;
  function goto(name) { const p = PRESETS[name]; if (!p) return; tween = { t: 0, p0: camera.position.clone(), t0: controls.target.clone(), p1: new THREE.Vector3(...p.p), t1: new THREE.Vector3(...p.t) }; }

  let lastFilled = 0, lastMissed = 0, clockT = performance.now(), forkWait = 0, leadTarget = 12, leadWait = 0;
  function reset(s) { units.forEach(function (r) { scene.remove(r.m); }); units.clear(); gone.forEach(function (r) { scene.remove(r.m); }); gone.length = 0; lastFilled = s ? s.filled : 0; lastMissed = s ? s.missed : 0; }

  function frame(s, tReal, frac) {
    const now = performance.now(), dt = Math.min(0.1, (now - clockT) / 1000); clockT = now; const t = now / 1000, P = LF.params, c = s.cfg, f = frac || 0;
    if (tween) { tween.t = Math.min(1, tween.t + dt / 1.2); const k = tween.t * tween.t * (3 - 2 * tween.t); camera.position.lerpVectors(tween.p0, tween.p1, k); controls.target.lerpVectors(tween.t0, tween.t1, k); if (tween.t >= 1) tween = null; }
    controls.update();
    binG.visible = c.pou; kanG.visible = c.pull;
    // operators
    for (let i = 0; i < 5; i++) {
      const S = s.st[i], w = ops[i], x = XS[i]; let mode = "idle", tx = x, tz = 0.9, face = Math.PI;
      const prog = S.unit && !S.hold ? S.dur - S.rem + f : 0;
      if (S.state === "working" || S.state === "andon") {
        mode = "work";
        if (S.walkT > 2 && prog < S.walkT) {
          const u = prog / S.walkT, sx = Math.min(Math.max(x, storeX0 + 0.3), storeX1 - 0.3), stz = storeZ - 0.95;
          const leg = u < 0.45 ? u / 0.45 : (u > 0.55 ? 1 - (u - 0.55) / 0.45 : 1), e = leg * leg * (3 - 2 * leg);
          tx = x + (sx - x) * e; tz = 0.9 + (stz - 0.9) * e; mode = (u > 0.45 && u < 0.55) ? "idle" : "walk"; face = u < 0.5 ? Math.atan2(sx - x, stz - 0.9) : Math.atan2(x - sx, 0.9 - stz); if (Math.abs(sx - x) < 0.01 && u < 0.5) face = 0; if (u >= 0.5 && Math.abs(sx - x) < 0.01) face = Math.PI;
          if (mode === "idle") face = 0;
        }
        if (S.state === "andon") mode = "idle";
      }
      const k = 1 - Math.exp(-dt * 10); w.cur.x += (tx - w.cur.x) * k; w.cur.z += (tz - w.cur.z) * k;
      w.root.position.set(w.cur.x, 0, w.cur.z);
      let dy = face - w.root.rotation.y; dy = Math.atan2(Math.sin(dy), Math.cos(dy)); w.root.rotation.y += dy * (1 - Math.exp(-dt * 9));
      if (mode === "walk") w.ph += dt * 9; poseWorker(w, mode, w.ph, t + i * 0.9);
      // andon tower
      const lamp = S.state === "andon" ? 2 : (S.state === "working" ? 0 : 1), tw = towers[i], cols = ["#2ee06f", "#ffbe1f", "#ff3b2b"];
      for (let L = 0; L < 3; L++) tw.lamps[L].material.emissiveIntensity = L === lamp ? 2.6 : 0.05;
      tw.glow.material.color.set(cols[lamp]); tw.glow.position.y = tw.lamps[lamp].position.y; tw.glow.material.opacity = 0.55 + (lamp === 2 ? 0.3 * Math.sin(t * 9) : 0);
      // labels
      place(plates[i], x, 2.25, -0.2);
      const tg = tags[i]; let txt = "", cls = "";
      if (S.state === "andon") { txt = "Andon: stopped to fix a defect"; cls = "bad"; } else if (S.state === "starved") { txt = "Waits for work"; cls = "warn"; } else if (S.state === "blocked") { txt = "Blocked: next is full"; cls = "warn"; } else if (mode === "walk") { txt = "Fetching parts"; cls = "info"; }
      if (txt) { if (tg.textContent !== txt) { tg.textContent = txt; tg.className = "lf-lbl lf-tag " + cls; } tg.style.display = ""; place(tg, w.cur.x, 2.05, w.cur.z); } else tg.style.display = "none";
    }
    // team leader walks the green walkway
    leadWait -= dt; if (leadWait <= 0) { const d = leadTarget - lead.root.position.x; if (Math.abs(d) < 0.05) { leadWait = 2.5; leadTarget = XS[Math.floor(Math.random() * 5)] + 0.8; lead.root.rotation.y = Math.PI; poseWorker(lead, "idle", 0, t); } else { lead.root.position.x += Math.sign(d) * dt * 0.95; lead.root.rotation.y = d > 0 ? Math.PI / 2 : -Math.PI / 2; lead.ph = (lead.ph || 0) + dt * 6.5; poseWorker(lead, "walk", lead.ph, t); } } else poseWorker(lead, "idle", 0, t);
    lead.root.position.z = 2.0;
    // forklift loop in the aisle
    forkWait -= dt; if (forkWait <= 0) { forkAnim.x += forkAnim.dir * dt * 1.5; if (forkAnim.x > 12.5) { forkAnim.dir = -1; forkWait = 1.5; fkLoad.visible = false; } if (forkAnim.x < -1.2) { forkAnim.dir = 1; forkWait = 2; fkLoad.visible = true; } }
    fk.position.set(forkAnim.x, 0, 3.1); fk.rotation.y = forkAnim.dir > 0 ? 0 : Math.PI; forks.position.y = 0.12 + (fkLoad.visible ? 0.18 : 0); fkLoad.position.y = forks.position.y + 0.04;
    // rework tech
    const rwN = s.rework.length; poseWorker(rework, rwN ? "work" : "idle", 0, t); rework.root.rotation.y = Math.PI;
    for (let k = 0; k < 6; k++) rwBoxes[k].visible = k < rwN;
    // stock crates
    const fgN = Math.min(24, s.fg); for (let k = 0; k < 24; k++) crates[k].visible = k < fgN;
    // units
    const seen = new Set(), kk = 1 - Math.exp(-dt * 11);
    for (let i = 0; i < 5; i++) {
      const S = s.st[i];
      if (S.unit) { const r = ensureUnit(S.unit, i === 0 ? rawPos : tmp.set(XS[i] - 0.9, TOP + 0.02, 0)); r.tgt.set(XS[i] + 0.22, TOP + 0.02, 0.08); seen.add(S.unit.id); }
      if (i > 0) for (let k = 0; k < s.q[i].length; k++) { const r = ensureUnit(s.q[i][k], tmp.set(XS[i - 1] + 0.9, TOP + 0.02, 0)); r.tgt.copy(slot(i, k)); r.tgt.y += 0.0; seen.add(s.q[i][k].id); }
    }
    for (let k = 0; k < s.endBuf.length; k++) { const r = ensureUnit(s.endBuf[k], tmp.set(XS[4] + 0.9, TOP + 0.02, 0)); r.tgt.set(XS[4] + 1.3 + k * 0.4, TOP + 0.02, 0); seen.add(s.endBuf[k].id); }
    units.forEach(function (r, id) {
      if (!seen.has(id)) { units.delete(id); r.gone = true; r.age = 0; r.tgt.copy(r.u.defect ? new THREE.Vector3(10.2, TOP + 0.1, -4.6) : new THREE.Vector3(16.8, 1.0, 0)); gone.push(r); return; }
      r.m.position.lerp(r.tgt, kk);
    });
    for (let g = gone.length - 1; g >= 0; g--) { const r = gone[g]; r.age += dt; r.m.position.lerp(r.tgt, 1 - Math.exp(-dt * 7)); if (r.age > 0.9 || r.m.position.distanceTo(r.tgt) < 0.12) { scene.remove(r.m); gone.splice(g, 1); } }
    if (gone.length > 40) { for (let g = 0; g < gone.length - 40; g++) scene.remove(gone[g].m); gone.splice(0, gone.length - 40); }
    // other labels
    place(sPlate, 8.5, 2.5, storeZ); sPlate.textContent = c.pou ? "Central store (refills only)" : "Central store";
    place(tPlate, 20.9, 3.4, 0); place(rPlate, 10.2, 1.5, -4.6); place(fPlate, 17.0, 1.9, 0); fPlate.textContent = "Finished: " + (s.fg + s.endBuf.length);
    if (s.filled > lastFilled) floatNote("Order filled", "ok"); if (s.missed > lastMissed) floatNote("Order missed", "bad");
    lastFilled = s.filled; lastMissed = s.missed;
    renderer.render(scene, camera);
  }
  return { frame, resize, reset, goto, canvas, renderer };
};
window.dispatchEvent(new Event("lf-view-ready"));
