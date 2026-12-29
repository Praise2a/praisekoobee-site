/* One-piece flow vs batch: the 3D hall. three.js (MIT, vendored). Every model and texture is built here from basic shapes. */
import { plantFloor } from "/lean-games/lg-plant.js?v=lab1";
import * as THREE from "three";
import { freeFrame, watchPanels } from "/lean-games/lg-free.js?v=leanqa2";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { applySky } from "/lean-games/lg-sky.js";
import { addDock } from "/lean-sensei/shared/ls3d-dock.js";
import { create as createFleet } from "/lean-games/vendor/fleet/lg-fleet.js";

const OFV = (window.OFV = {});
const X = [6, 19, 32, 45];            // station x (metres)
const LZ = [-7.5, 7.5];               // line centre lines
const VCOL = [0xe07b2c, 0x2aa198, 0xe6e0cf];
const ACC = [0xc9a961, 0x3b82d6];
const ACCS = ["#c9a961", "#4c93ea"];
const NAMES = ["SAW", "PRESS", "WELD", "INSPECT"];
const TOPY = 0.84;                    // conveyor top
const PRESETS = {
  all:   { p: [31, 34, 50], t: [31, 0, -1] },
  a:     { p: [30, 17, 20], t: [30, 0, -7.5] },
  b:     { p: [30, 17, 36], t: [30, 0, 7.5] },
  top:   { p: [31, 66, 3], t: [31, 0, 0.01] },
  start: { p: [-12, 8, 20], t: [8, 1, 0] },
  end:   { p: [60, 9, 22], t: [46, 1, 0] },
  dock:  { p: [98, 10, 16], t: [72, 1, 0] },
  thumb: { p: [27, 20, 44], t: [27, 0, -1] }
};

/* ---------- small helpers ---------- */
function tint(g, c) { const col = new THREE.Color(c), n = g.attributes.position.count, a = new Float32Array(n * 3); for (let i = 0; i < n; i++) { a[i * 3] = col.r; a[i * 3 + 1] = col.g; a[i * 3 + 2] = col.b; } g.setAttribute("color", new THREE.BufferAttribute(a, 3)); return g; }
function box(L, w, h, d, x, y, z, c) { L.push(tint(new THREE.BoxGeometry(w, h, d).translate(x, y, z), c)); }
function cyl(L, rt, rb, h, x, y, z, c, rx, rz, seg) { const g = new THREE.CylinderGeometry(rt, rb, h, seg || 14); if (rx) g.rotateX(rx); if (rz) g.rotateZ(rz); g.translate(x, y, z); L.push(tint(g, c)); }
function merged(L, mat) { const g = mergeGeometries(L, false); const m = new THREE.Mesh(g, mat); m.castShadow = true; m.receiveShadow = true; return m; }
const MAT = {
  matte: new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.92 }),
  plastic: new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.5 }),
  metal: new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.34, metalness: 0.85 })
};
const matCache = {};
function mat(c, r, m, e) { const k = c + "|" + r + "|" + m + "|" + (e || 0); return matCache[k] || (matCache[k] = new THREE.MeshStandardMaterial({ color: c, roughness: r == null ? 0.6 : r, metalness: m || 0, emissive: e ? c : 0x000000, emissiveIntensity: e || 0 })); }
function canvasTex(w, h, draw) { const c = document.createElement("canvas"); c.width = w; c.height = h; const g = c.getContext("2d"); draw(g, w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return { c, g, t }; }
function concrete(size, rep) {
  const o = canvasTex(size, size, (g) => {
    g.fillStyle = "#8d8f90"; g.fillRect(0, 0, size, size);
    for (let i = 0; i < 700; i++) { const a = Math.random() * 0.05; g.fillStyle = Math.random() < 0.5 ? "rgba(0,0,0," + a + ")" : "rgba(255,255,255," + a + ")"; g.beginPath(); g.arc(Math.random() * size, Math.random() * size, 2 + Math.random() * 26, 0, 6.3); g.fill(); }
    const id = g.getImageData(0, 0, size, size), d = id.data; for (let i = 0; i < d.length; i += 4) { const n = (Math.random() - 0.5) * 12; d[i] += n; d[i + 1] += n; d[i + 2] += n; } g.putImageData(id, 0, 0);
    g.strokeStyle = "rgba(0,0,0,.28)"; g.lineWidth = 3; g.strokeRect(1, 1, size - 2, size - 2);
  });
  o.t.wrapS = o.t.wrapT = THREE.RepeatWrapping; o.t.repeat.set(rep[0], rep[1]); return o.t;
}
function rollerTex() {
  const o = canvasTex(64, 256, (g, w, h) => { g.fillStyle = "#2b2f33"; g.fillRect(0, 0, w, h); for (let i = 0; i < 8; i++) { const y = i * 32; const gr = g.createLinearGradient(0, y, 0, y + 28); gr.addColorStop(0, "#5d646b"); gr.addColorStop(0.5, "#aab2b9"); gr.addColorStop(1, "#5d646b"); g.fillStyle = gr; g.fillRect(2, y + 2, w - 4, 26); } });
  o.t.wrapS = o.t.wrapT = THREE.RepeatWrapping; return o.t;
}
function glowTex() { const o = canvasTex(64, 64, (g) => { const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, "rgba(255,255,255,1)"); gr.addColorStop(0.25, "rgba(255,230,160,.6)"); gr.addColorStop(1, "rgba(255,200,100,0)"); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); }); return o.t; }

/* zone slots: where a part sits while it waits (metres, in the line's own frame) */
function zoneInfo(key) {
  const k = +key.slice(1);
  if (key[0] === "q") return { ox: X[k] - 6.2, oy: TOPY + 0.12, oz: -0.5, cols: 6, rows: 3 };
  if (key[0] === "o") return { ox: X[k] + 2.9, oy: TOPY + 0.12, oz: -0.5, cols: 5, rows: 3 };
  if (key === "ship") return { ox: X[3] + 10.9, oy: 0.52, oz: -0.5, cols: 5, rows: 3 };
  if (key === "scrap") return { ox: X[3] + 10.9, oy: 0.6, oz: 3.0, cols: 5, rows: 3 };
  return null;
}
const PW = 0.56, PD = 0.5, PH = 0.27;

OFV.create = function (canvas, stage, labelRoot) {
  let renderer;
  try { renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance" }); } catch (e) { return null; }
  const MAXPR = Math.min(window.devicePixelRatio || 1, 1.5); let pr = MAXPR; renderer.setPixelRatio(pr);
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap; renderer.shadowMap.autoUpdate = false;
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.0; renderer.outputColorSpace = THREE.SRGBColorSpace;
  const scene = new THREE.Scene(); applySky(THREE, scene);
  const pm = new THREE.PMREMGenerator(renderer); scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture; scene.environmentIntensity = 0.45;
  const camera = new THREE.PerspectiveCamera(36, 1.7, 0.5, 400);
  camera.position.set(...PRESETS.all.p);
  const controls = new OrbitControls(camera, canvas); controls.target.set(...PRESETS.all.t); controls.enableDamping = true; controls.dampingFactor = 0.08;
  controls.maxPolarAngle = Math.PI * 0.49; controls.minDistance = 4; controls.maxDistance = 110; controls.screenSpacePanning = false;
  const clampT = { min: new THREE.Vector3(-10, 0, -20), max: new THREE.Vector3(72, 4, 20) };

  /* ---------- light ---------- */
  scene.add(new THREE.HemisphereLight(0xe8eefb, 0x4a443c, 1.1));
  const sun = new THREE.DirectionalLight(0xffe9cc, 2.3); sun.position.set(26, 44, 24); sun.target.position.set(31, 0, 0); sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048); const sc = sun.shadow.camera; sc.left = -50; sc.right = 50; sc.top = 30; sc.bottom = -30; sc.near = 5; sc.far = 110; sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.04;
  scene.add(sun, sun.target);

  /* ---------- floor, walls, frames ---------- */
  const floorT = concrete(1024, [30, 14]);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(150, 70), new THREE.MeshStandardMaterial({ map: floorT, roughness: 0.62, metalness: 0.05 }));
  floor.rotation.x = -Math.PI / 2; floor.position.set(31, -0.01, 0); floor.receiveShadow = true; scene.add(floor);
  plantFloor(THREE, scene, { w: 85.4, d: 38.4, cx: 31, cz: 0.8, ppm: 14, zones: [{ x: 31, z: -7.5, w: 80, d: 8 }, { x: 31, z: 7.5, w: 80, d: 8 }], walkways: [{ x: 31, z: 0, w: 82, d: 1.8 }], lines: [] });
  const S = [], P = [], MT = [];   // matte, plastic, metal lists
  // walls: back and both ends, windows high up
  box(S, 86, 12, 0.4, 31, 6, -19.2, 0xc9ccce); box(S, 0.4, 12, 40, -11.8, 6, 0, 0xc4c7ca); box(S, 0.4, 12, 16, 73.8, 6, -12, 0xc4c7ca); box(S, 0.4, 12, 16, 73.8, 6, 12, 0xc4c7ca); box(S, 0.4, 7, 8, 73.8, 8.5, 0, 0xc4c7ca); box(S, 0.5, 0.3, 8.4, 73.8, 5.0, 0, 0xe0b020);
  box(S, 86, 0.9, 0.5, 31, 0.45, -19.1, 0x56606a);
  // portal frames, columns and roof beams
  for (let i = 0; i < 7; i++) { const x = -10 + i * 14; box(MT, 0.5, 11, 0.5, x, 5.5, -18.2, 0x39424b); box(MT, 0.9, 0.3, 0.9, x, 0.15, -18.2, 0x2a3036); }
  box(MT, 86, 0.5, 0.4, 31, 11, -18.2, 0x39424b);
  // windows (bright) and ceiling lights (bright)
  const bright = []; for (let i = 0; i < 9; i++) box(bright, 6, 3, 0.1, -6 + i * 9.5, 7.6, -18.95, 0xffffff);
  const lights = []; for (let i = 0; i < 8; i++) for (const z of [-16]) box(lights, 3.2, 0.18, 0.7, 4 + i * 8, 9.2, z, 0xffffff);
  const brightM = new THREE.Mesh(mergeGeometries(bright.map((g) => { g.deleteAttribute("color"); return g; })), new THREE.MeshBasicMaterial({ color: 0xcfe6ff })); scene.add(brightM);
  const lightM = new THREE.Mesh(mergeGeometries(lights.map((g) => { g.deleteAttribute("color"); return g; })), new THREE.MeshBasicMaterial({ color: 0xfff3da })); scene.add(lightM);
  // racking along the back wall with pallets and boxes
  for (let i = 0; i < 7; i++) { const x = 0 + i * 9.5;
    for (const y of [0.4, 2.4, 4.4]) { box(MT, 8, 0.12, 1.4, x, y + 0.1, -17.6, 0x2f6fb0); }
    [-4, 0, 4].forEach((dx) => box(MT, 0.12, 5, 1.4, x + dx, 2.5, -17.6, 0xd8742a));
    for (const y of [0.4, 2.4, 4.4]) for (let b = 0; b < 4; b++) if ((i * 3 + b + y) % 3 !== 0) box(S, 1.5, 1.2, 1.1, x - 3 + b * 2, y + 0.75, -17.6, [0xb28a58, 0xa27a4a, 0xc29a66][(i + b) % 3]);
  }
  // yellow safety frame and green walkway
  for (let l = 0; l < 2; l++) { const z = LZ[l]; for (const dz of [-3.6, 3.6]) box(P, 71, 0.012, 0.14, 31, 0.007, z + dz, ACC[l]);
    box(P, 0.14, 0.012, 7.2, -4.2, 0.007, z, ACC[l]); box(P, 0.14, 0.012, 7.2, 66.4, 0.007, z, ACC[l]); }
  box(P, 71, 0.012, 1.4, 31, 0.006, 0, 0x2c8a54); box(P, 71, 0.012, 0.1, 31, 0.007, -0.8, 0xf2f2f2); box(P, 71, 0.012, 0.1, 31, 0.007, 0.8, 0xf2f2f2);
  // fire points and signs on columns
  for (let i = 1; i < 7; i += 2) { cyl(P, 0.14, 0.14, 0.6, -10 + i * 14 + 0.45, 1.3, -17.7, 0xc0392b); box(P, 0.5, 0.5, 0.04, -10 + i * 14, 2.6, -17.95, 0x2c8a54); }

  /* ---------- the two lines (static parts) ---------- */
  const rollMap = rollerTex(); rollMap.repeat.set(1, 1);
  function conveyor(l, x0, x1) {
    const z = LZ[l], len = x1 - x0, t = rollMap.clone(); t.needsUpdate = true; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(1, len / 1.0);
    const top = new THREE.Mesh(new THREE.PlaneGeometry(2.0, len), new THREE.MeshStandardMaterial({ map: t, roughness: 0.5, metalness: 0.6 }));
    top.rotation.x = -Math.PI / 2; top.rotation.z = Math.PI / 2; top.position.set((x0 + x1) / 2, TOPY - 0.02, z); top.receiveShadow = true; scene.add(top);
    box(MT, len, 0.14, 0.1, (x0 + x1) / 2, TOPY - 0.07, z - 1.05, 0x39424b); box(MT, len, 0.14, 0.1, (x0 + x1) / 2, TOPY - 0.07, z + 1.05, 0x39424b);
    box(MT, len, 0.1, 0.1, (x0 + x1) / 2, TOPY + 0.12, z - 1.05, ACC[l]); box(MT, len, 0.1, 0.1, (x0 + x1) / 2, TOPY + 0.12, z + 1.05, ACC[l]);
    for (let x = x0 + 0.6; x < x1; x += 2.4) { box(MT, 0.1, TOPY - 0.1, 0.1, x, (TOPY - 0.1) / 2, z - 1.05, 0x2a3036); box(MT, 0.1, TOPY - 0.1, 0.1, x, (TOPY - 0.1) / 2, z + 1.05, 0x2a3036); }
  }
  const anim = [[], []], ops = [[], []];
  const spark = glowTex();
  function station(l, k) {
    const z = LZ[l], x = X[k], a = ACC[l], g = new THREE.Group(); g.position.set(x, 0, z); scene.add(g);
    const m = [], mp = [];
    // cabinet and bench
    box(m, 3.4, 0.82, 1.7, 0, 0.41, 0, 0x4a5560); box(m, 3.5, 0.06, 1.8, 0, 0.85, 0, 0x7e8a94); box(mp, 3.4, 0.05, 0.05, 0, 0.5, 0.86, a);
    box(m, 0.9, 1.0, 0.5, -2.3, 0.5, -1.25, 0x303840); box(mp, 0.7, 0.45, 0.06, -2.3, 1.15, -1.0, 0x0f1418);
    const grp = {}; grp.g = g;
    if (k === 0) { // saw: guarded circular blade on a pivot arm
      box(m, 0.3, 1.5, 0.3, -0.9, 1.6, -0.55, 0x6a7782); box(m, 1.9, 0.26, 0.3, 0, 2.3, -0.55, 0x6a7782);
      const arm = new THREE.Group(); arm.position.set(0, 1.9, -0.2); g.add(arm);
      const am = []; box(am, 0.3, 0.5, 0.26, 0, 0.3, -0.3, 0x39424b); arm.add(merged(am, MAT.metal));
      const blade = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.5, 0.025, 36), mat(0xcfd6dc, 0.25, 0.9)); blade.rotation.x = Math.PI / 2; blade.position.set(0, 0, 0); arm.add(blade);
      const guard = new THREE.Mesh(new THREE.CylinderGeometry(0.56, 0.56, 0.09, 24, 1, false, 0, Math.PI), mat(0xe3b53a, 0.5)); guard.rotation.set(Math.PI / 2, 0, Math.PI / 2 * 0 + Math.PI); guard.position.set(0, 0.02, 0); arm.add(guard);
      grp.arm = arm; grp.blade = blade;
    } else if (k === 1) { // press: C frame with a ram
      box(m, 0.35, 2.1, 1.2, -1.0, 1.7, 0, 0x4f6f8f); box(m, 0.35, 2.1, 1.2, 1.0, 1.7, 0, 0x4f6f8f); box(m, 2.35, 0.5, 1.2, 0, 2.9, 0, 0x4f6f8f);
      box(mp, 0.9, 0.12, 0.7, 0, 0.94, 0, 0x2a3036); box(mp, 2.4, 0.07, 1.22, 0, 2.62, 0, a);
      const ram = new THREE.Group(); ram.position.set(0, 2.3, 0); g.add(ram); const rm = []; box(rm, 0.9, 0.5, 0.7, 0, -0.2, 0, 0x9aa4ad); box(rm, 0.2, 0.8, 0.2, 0, 0.3, 0, 0x6a7782); ram.add(merged(rm, MAT.metal)); grp.ram = ram;
    } else if (k === 2) { // weld cell: robot arm in a curtained cell
      box(m, 0.14, 2.6, 0.14, -1.8, 1.3, -0.95, 0x39424b); box(m, 0.14, 2.6, 0.14, 1.8, 1.3, -0.95, 0x39424b); box(m, 3.7, 0.12, 0.14, 0, 2.6, -0.95, 0x39424b);
      const curtain = new THREE.Mesh(new THREE.BoxGeometry(3.5, 1.8, 0.04), new THREE.MeshStandardMaterial({ color: 0xe86a1c, transparent: true, opacity: 0.38, roughness: 0.4 })); curtain.position.set(0, 1.65, -0.95); g.add(curtain);
      cyl(m, 0.35, 0.42, 0.3, -0.6, 1.0, -0.45, 0x2a3036); const sh = new THREE.Group(); sh.position.set(-0.6, 1.15, -0.45); g.add(sh);
      const l1 = []; box(l1, 0.2, 1.1, 0.2, 0, 0.55, 0, a); cyl(l1, 0.17, 0.17, 0.26, 0, 1.1, 0, 0x2a3036, Math.PI / 2); sh.add(merged(l1, MAT.plastic));
      const el = new THREE.Group(); el.position.set(0, 1.1, 0); sh.add(el); const l2 = []; box(l2, 0.9, 0.17, 0.17, 0.4, 0, 0, a); box(l2, 0.08, 0.5, 0.08, 0.88, -0.2, 0, 0x9aa4ad); el.add(merged(l2, MAT.plastic));
      const tip = new THREE.Object3D(); tip.position.set(0.88, -0.48, 0); el.add(tip);
      const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: spark, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true })); sp.scale.set(0.01, 0.01, 1); g.add(sp);
      const pl = new THREE.PointLight(0xaed0ff, 0, 7, 2); g.add(pl);
      grp.sh = sh; grp.el = el; grp.tip = tip; grp.sp = sp; grp.pl = pl;
    } else { // inspect: gauge arch, scanning head and a screen
      box(m, 0.14, 1.6, 0.14, -1.2, 1.65, 0.7, 0x39424b); box(m, 0.14, 1.6, 0.14, 1.2, 1.65, 0.7, 0x39424b); box(m, 2.54, 0.14, 0.14, 0, 2.45, 0.7, 0x39424b);
      const hd = new THREE.Group(); hd.position.set(0, 2.25, 0.7); g.add(hd); const hm = []; box(hm, 0.5, 0.35, 0.4, 0, 0, 0, a); box(hm, 0.1, 0.35, 0.1, 0, -0.35, 0.0, 0xe9edf0); hd.add(merged(hm, MAT.plastic)); grp.hd = hd;
      box(mp, 0.7, 0.5, 0.05, 1.4, 1.35, -0.7, 0x0e1a24); const scr = new THREE.Mesh(new THREE.PlaneGeometry(0.62, 0.42), new THREE.MeshBasicMaterial({ color: 0x3fd08a })); scr.position.set(1.4, 1.35, -0.67); g.add(scr); grp.scr = scr;
    }
    g.add(merged(m, MAT.metal)); g.add(merged(mp, MAT.plastic));
    // andon lamp tower on the cabinet corner
    const post = []; cyl(post, 0.04, 0.04, 0.9, 1.5, 1.3, -0.7, 0x2a3036); g.add(merged(post, MAT.metal));
    const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.17, 16, 12), new THREE.MeshStandardMaterial({ color: 0x555b60, emissive: 0x000000, roughness: 0.35 })); lamp.position.set(1.5, 1.85, -0.7); g.add(lamp); grp.lamp = lamp;
    grp.line = l; grp.k = k; anim[l][k] = grp;
    // operator behind the bench, facing the viewer
    const op = operator(l); op.g.position.set(x - 0.9, 0, z + 1.55); op.g.rotation.y = Math.PI; scene.add(op.g); ops[l][k] = op;
  }
  function operator(l) {
    const g = new THREE.Group(), vest = [0xf0a11c, 0xf0d21c][l], skin = [0xd9a982, 0xb98862, 0x8a5a3c, 0xe3b995][Math.floor(Math.random() * 4)];
    const body = new THREE.Group(); g.add(body);
    const legs = []; box(legs, 0.17, 0.85, 0.2, -0.12, 0.43, 0, 0x2f3a52); box(legs, 0.17, 0.85, 0.2, 0.12, 0.43, 0, 0x2f3a52); box(legs, 0.19, 0.1, 0.3, -0.12, 0.05, 0.05, 0x1b1b1b); box(legs, 0.19, 0.1, 0.3, 0.12, 0.05, 0.05, 0x1b1b1b); g.add(merged(legs, MAT.matte));
    const tor = []; box(tor, 0.46, 0.62, 0.26, 0, 1.15, 0, 0x3a4a63); box(tor, 0.48, 0.5, 0.3, 0, 1.17, 0, vest); box(tor, 0.48, 0.05, 0.31, 0, 1.1, 0, 0xe8e8e8); body.add(merged(tor, MAT.matte));
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.13, 16, 12), mat(skin, 0.7)); head.position.set(0, 1.62, 0); body.add(head);
    const hat = new THREE.Mesh(new THREE.SphereGeometry(0.15, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2), mat(0xf4f4f0, 0.4)); hat.position.set(0, 1.64, 0); body.add(hat);
    const arms = [-1, 1].map((s) => { const a = new THREE.Group(); a.position.set(s * 0.29, 1.4, 0); const am = [], hand = new THREE.Mesh(new THREE.SphereGeometry(0.06, 8, 6), mat(skin, 0.7)); box(am, 0.11, 0.62, 0.11, 0, -0.3, 0, vest); a.add(merged(am, MAT.matte)); hand.position.set(0, -0.64, 0); a.add(hand); body.add(a); return a; });
    return { g, body, head, armL: arms[0], armR: arms[1], ph: Math.random() * 6 };
  }
  for (let l = 0; l < 2; l++) {
    const z = LZ[l];
    for (let k = 0; k < 4; k++) station(l, k);
    conveyor(l, X[0] - 7.2, X[0] - 1.9);
    for (let k = 0; k < 3; k++) conveyor(l, X[k] + 1.9, X[k + 1] - 1.9);
    conveyor(l, X[3] + 1.9, X[3] + 9.4);
    // shipping cage and scrap skip
    const c = []; box(c, 5.4, 0.2, 2.2, X[3] + 12.0, 0.3, z, 0x6a7782); for (const dx of [-2.6, 2.6]) for (const dz of [-1.0, 1.0]) box(c, 0.08, 1.7, 0.08, X[3] + 12.0 + dx, 1.1, z + dz, 0x39424b); box(c, 5.4, 0.06, 0.06, X[3] + 12.0, 1.9, z - 1.0, 0x39424b); box(c, 5.4, 0.06, 0.06, X[3] + 12.0, 1.9, z + 1.0, 0x39424b); box(c, 5.4, 0.06, 0.06, X[3] + 12.0, 1.0, z + 1.0, 0x39424b); scene.add(merged(c, MAT.metal));
    const sk = []; box(sk, 5.2, 0.14, 2.0, X[3] + 12.0, 0.2, z + 3.5, 0x5a1d17); box(sk, 5.2, 0.5, 0.1, X[3] + 12.0, 0.5, z + 2.5, 0xb8372b); box(sk, 5.2, 0.5, 0.1, X[3] + 12.0, 0.5, z + 4.5, 0xb8372b); box(sk, 0.1, 0.5, 2.0, X[3] + 9.4, 0.5, z + 3.5, 0xb8372b); box(sk, 0.1, 0.5, 2.0, X[3] + 14.6, 0.5, z + 3.5, 0xb8372b); scene.add(merged(sk, MAT.matte));
    // raw-material pallet under the first queue
    const pal = []; box(pal, 4.2, 0.14, 2.0, X[0] - 4.5, 0.07, z + 0.0, 0x9a7a4a); scene.add(merged(pal, MAT.matte));
  }
  // forklift parked at the far end, for scale
  { const f = [], fb = []; box(fb, 1.3, 1.0, 2.4, 0, 0.75, 0, 0xe0a410); box(fb, 1.1, 0.12, 1.0, 0, 1.9, -0.2, 0x2a3036); box(f, 0.08, 1.5, 0.08, -0.55, 1.45, 0.4, 0x2a3036); box(f, 0.08, 1.5, 0.08, 0.55, 1.45, 0.4, 0x2a3036); box(f, 0.08, 2.4, 0.08, -0.5, 1.3, 1.3, 0x2a3036); box(f, 0.08, 2.4, 0.08, 0.5, 1.3, 1.3, 0x2a3036); box(f, 0.12, 0.08, 1.2, -0.4, 0.15, 1.9, 0x39424b); box(f, 0.12, 0.08, 1.2, 0.4, 0.15, 1.9, 0x39424b); const m1 = merged(fb, MAT.plastic), m2 = merged(f, MAT.metal); const g = new THREE.Group(); g.add(m1, m2);
    [-0.7, 0.7].forEach((dx) => [0.2, -0.8].forEach((dz) => { const w = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.34, 0.25, 14), mat(0x1c1c1c, 0.9)); w.rotation.z = Math.PI / 2; w.position.set(dx, 0.34, dz); g.add(w); }));
    g.position.set(66, 0, 15); g.rotation.y = -2.4; scene.add(g); }
  scene.add(merged(S, MAT.matte), merged(P, MAT.plastic), merged(MT, MAT.metal));
  /* shipping dock in the east wall: a truck backs onto a raised slab and a forklift loads it as parts ship; two people walk the aisles */
  const dockY = addDock({ THREE, mergeGeometries }, { statics: scene }, { xEdge: 65.3, z: 0, label: "Shipping", logo: "SHIPPING", cab: 0x2f5d8c, ambientFirst: 9, ambientEvery: 55 });
  const walkers = createFleet(THREE, { scene, mergeGeometries, yardY: 0, reduced: window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches });
  walkers.addWalker({ pts: [[-4, 13.2], [20, 13.2], [48, 13.2]], speed: 1.2, vest: 0xe0a410, phase: 0.2 }); walkers.addWalker({ pts: [[52, -13.5], [30, -13.5], [4, -13.5]], speed: 1.0, vest: 0x2d8f9f, phase: 0.5 });
  let shipSeen = 0;

  /* ---------- signs: line banners and shipped counters (canvas textures) ---------- */
  function sign(w, h, draw, pos, rotY) {
    const o = canvasTex(1024, Math.round(1024 * h / w), draw); const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: o.t, toneMapped: false })); m.position.copy(pos); if (rotY) m.rotation.y = rotY; scene.add(m);
    const back = new THREE.Mesh(new THREE.BoxGeometry(w + 0.2, h + 0.2, 0.1), mat(0x1a1d20, 0.7)); back.position.copy(pos).add(new THREE.Vector3(0, 0, -0.07)); scene.add(back);
    return o;
  }
  const banners = [], counters = [];
  for (let l = 0; l < 2; l++) {
    const z = LZ[l];
    [-4.0, 3.0].forEach((dx) => { const c = []; box(c, 0.08, 3.5, 0.08, X[0] + dx - 4.2, 4.6, z - 3, 0x39424b); scene.add(merged(c, MAT.metal)); });
    banners[l] = sign(8, 1.9, () => {}, new THREE.Vector3(X[0] - 4.8, 4.9, z - 3.0));
    counters[l] = sign(5.4, 1.5, () => {}, new THREE.Vector3(X[3] + 12.0, 3.4, z - 1.6));
    const c = []; box(c, 0.08, 2.4, 0.08, X[3] + 9.5, 1.2, z - 1.6, 0x39424b); box(c, 0.08, 2.4, 0.08, X[3] + 14.5, 1.2, z - 1.6, 0x39424b); scene.add(merged(c, MAT.metal));
    // floor decal
    const dec = canvasTex(512, 160, (g, w, h) => { g.fillStyle = "rgba(0,0,0,0)"; g.clearRect(0, 0, w, h); g.fillStyle = ACCS[l]; g.font = "700 120px Arial, sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("LINE " + "AB"[l], w / 2, h / 2 + 6); });
    const dm = new THREE.Mesh(new THREE.PlaneGeometry(5, 1.56), new THREE.MeshBasicMaterial({ map: dec.t, transparent: true, opacity: 0.8 })); dm.rotation.x = -Math.PI / 2; dm.position.set(X[0] - 10.2, 0.02, z + 1.6); scene.add(dm);
  }
  function drawBanner(l, title, sub) {
    const o = banners[l], g = o.g, w = o.c.width, h = o.c.height; g.fillStyle = "#1a1d20"; g.fillRect(0, 0, w, h); g.fillStyle = ACCS[l]; g.fillRect(0, 0, 26, h);
    g.fillStyle = "#f4efe6"; g.font = "700 140px Arial, sans-serif"; g.textBaseline = "alphabetic"; g.textAlign = "left"; g.fillText(title, 62, h * 0.52);
    g.fillStyle = "#cfc7ba"; g.font = "500 70px Arial, sans-serif"; g.fillText(sub, 66, h * 0.88); o.t.needsUpdate = true;
  }
  let lastCnt = ["", ""];
  function drawCounter(l, shipped, n, text) {
    const key = shipped + "|" + text; if (lastCnt[l] === key) return; lastCnt[l] = key;
    const o = counters[l], g = o.g, w = o.c.width, h = o.c.height; g.fillStyle = "#101214"; g.fillRect(0, 0, w, h); g.fillStyle = ACCS[l]; g.fillRect(0, 0, w, 14);
    const fit = (txt, wt, px, maxW) => { let f = px; g.font = wt + " " + f + "px Arial, sans-serif"; while (g.measureText(txt).width > maxW && f > 12) { f -= 2; g.font = wt + " " + f + "px Arial, sans-serif"; } };
    g.textBaseline = "alphabetic"; g.fillStyle = "#9aa3ab"; g.textAlign = "left"; fit("SHIPPED", "600", 44, w - 80); g.fillText("SHIPPED", 40, 66);
    g.fillStyle = shipped >= n ? "#5be08c" : "#f4efe6"; g.textAlign = "right"; fit("24/24", "700", 150, w - 80); g.fillText(shipped + "/" + n, w - 40, 204);
    g.fillStyle = "#9aa3ab"; g.textAlign = "left"; const tx = text || ""; fit(tx, "500", 38, w - 80); g.fillText(tx, 40, h - 26); o.t.needsUpdate = true;
  }

  /* ---------- parts ---------- */
  const partG = (() => { const L = []; box(L, 0.46, 0.07, 0.34, 0, 0.035, 0, 0xffffff); box(L, 0.46, 0.22, 0.07, 0, 0.11, -0.13, 0xffffff); box(L, 0.07, 0.15, 0.2, -0.17, 0.1, 0.03, 0xffffff); box(L, 0.07, 0.15, 0.2, 0.17, 0.1, 0.03, 0xffffff); const g = mergeGeometries(L, false); g.deleteAttribute("color"); return g; })();
  const CAP = 64, inst = [], dummy = new THREE.Object3D(), pv = [[], []], zones = [{}, {}];
  for (let l = 0; l < 2; l++) { const im = new THREE.InstancedMesh(partG, new THREE.MeshStandardMaterial({ roughness: 0.45, metalness: 0.35 }), CAP); im.castShadow = true; im.receiveShadow = true; im.count = 0; im.frustumCulled = false; im.instanceMatrix.setUsage(THREE.DynamicDrawUsage); scene.add(im); inst[l] = im; }
  const RED = new THREE.Color(0xc43a2c), tmpC = new THREE.Color();
  function slotPos(key, slot, out) {
    if (key[0] === "s" && key[1] === "t") { out.set(X[+key.slice(2)], TOPY + 0.2, 0); return out; }
    const zi = zoneInfo(key), per = zi.cols * zi.rows, layer = Math.floor(slot / per), r = slot % per; const col = r % zi.cols, row = Math.floor(r / zi.cols);
    return out.set(zi.ox + col * PW, zi.oy + layer * PH, zi.oz + row * PD);
  }
  function alloc(l, key, id) { const z = zones[l][key] || (zones[l][key] = []); let i = z.indexOf(-1); if (i < 0) { i = z.length; z.push(-1); } z[i] = id; return i; }
  const v3 = new THREE.Vector3(), v3b = new THREE.Vector3();

  /* ---------- labels ---------- */
  const labels = []; function lbl(cls) { const d = document.createElement("div"); d.className = cls; labelRoot.appendChild(d); return d; }
  const stationLbl = [[], []], floatLbl = [null, null];
  for (let l = 0; l < 2; l++) { for (let k = 0; k < 4; k++) stationLbl[l][k] = lbl("lf-lbl lf-tag lf-tag-n"); floatLbl[l] = lbl("lf-lbl lf-tag bad"); floatLbl[l].style.display = "none"; }
  let W = 1000, H = 600;
  function place(el, x, y, z) { v3.set(x, y, z).project(camera); if (v3.z > 1 || v3.z < -1 || Math.abs(v3.x) > 1.15 || Math.abs(v3.y) > 1.15) { el.style.visibility = "hidden"; return; } el.style.visibility = "visible"; el.style.transform = "translate(" + ((v3.x * 0.5 + 0.5) * W).toFixed(1) + "px," + ((-v3.y * 0.5 + 0.5) * H).toFixed(1) + "px) translate(-50%,-100%)"; }
  function setTag(el, txt, cls) { if (el._t !== txt || el._c !== cls) { el.textContent = txt; el.className = "lf-lbl lf-tag " + cls; el._t = txt; el._c = cls; } }

  function resize() { W = stage.clientWidth || 1000; H = stage.clientHeight || 600; renderer.setPixelRatio(pr); renderer.setSize(W, H, false); canvas.style.width = "100%"; canvas.style.height = "100%"; camera.aspect = W / H; camera.fov = W / H < 1 ? 62 : 36; camera.updateProjectionMatrix(); freeFrame(camera, stage, W, H, 1.0); }
  resize(); watchPanels(stage, resize); if (camera.aspect < 1) { camera.position.set(26, 58, 36); controls.target.set(26, 0, 0); }
  if (window.ResizeObserver) new ResizeObserver(resize).observe(stage);
  let tween = null;
  function goto(name) { let p = PRESETS[name]; if (name === "all" && camera.aspect < 1) p = { p: [26, 58, 36], t: [26, 0, 0] }; if (!p) return; tween = { t: 0, p0: camera.position.clone(), t0: controls.target.clone(), p1: new THREE.Vector3(...p.p), t1: new THREE.Vector3(...p.t) }; }
  function reset() { for (let l = 0; l < 2; l++) { pv[l].length = 0; zones[l] = {}; inst[l].count = 0; floatLbl[l].style.display = "none"; seenEv[l] = 0; } lastCnt = ["", ""]; }
  const seenEv = [0, 0], floatUntil = [0, 0];
  let clockT = performance.now(), frames = 0, acc = 0, shadowTick = 0;
  const colTmp = new THREE.Color();

  /* lines: engine objects. simT: fractional second. */
  function frame(lines, simT, info) {
    const now = performance.now(), dt = Math.min(0.1, (now - clockT) / 1000); clockT = now; const tt = now / 1000;
    frames++; acc += dt; if (acc > 1.5) { const fps = frames / acc; OFV.fps = fps; if (fps < 24 && pr > 0.7) { pr = Math.max(0.7, pr * 0.85); resize(); } else if (fps > 52 && pr < MAXPR) { pr = Math.min(MAXPR, pr * 1.1); resize(); } frames = 0; acc = 0; }
    if (tween) { tween.t = Math.min(1, tween.t + dt / 1.4); const k = tween.t * tween.t * (3 - 2 * tween.t); camera.position.lerpVectors(tween.p0, tween.p1, k); controls.target.lerpVectors(tween.t0, tween.t1, k); if (tween.t >= 1) tween = null; }
    controls.target.clamp(clampT.min, clampT.max); controls.update();
    const smooth = 1 - Math.exp(-dt * 9);
    for (let l = 0; l < 2; l++) {
      const L = lines[l]; if (!L) continue; const z = LZ[l], im = inst[l], fr = Math.max(0, Math.min(1, simT - L.t)), ts = L.done ? L.t : L.t + fr;
      for (let i = 0; i < L.parts.length && i < CAP; i++) {
        const p = L.parts[i]; let v = pv[l][i];
        if (!v) { v = pv[l][i] = { key: null, slot: 0, pos: new THREE.Vector3(), from: new THREE.Vector3(), init: false, red: false }; im.setColorAt(i, colTmp.setHex(VCOL[p.v])); }
        let key;
        if (p.loc === "q") key = "q" + p.k; else if (p.loc === "st") key = "st" + p.k; else if (p.loc === "o") key = "o" + p.k; else if (p.loc === "tr") key = p.k === 3 ? "ship" : "q" + (p.k + 1); else if (p.loc === "ship") key = "ship"; else key = "scrap";
        if (key !== v.key) {
          if (v.key && v.key.slice(0, 2) !== "st") { const zz = zones[l][v.key]; if (zz && zz[v.slot] === i) zz[v.slot] = -1; }
          v.from.copy(v.pos);
          if (key.slice(0, 2) === "st") v.slot = 0; else v.slot = alloc(l, key, i);
          v.key = key;
          if (p.loc === "dead" && !v.red) { v.red = true; im.setColorAt(i, RED); im.instanceColor.needsUpdate = true; }
        }
        slotPos(key, v.slot, v3b);
        if (!v.init) { v.pos.copy(v3b); v.from.copy(v3b); v.init = true; }
        if (p.loc === "tr") { const u = Math.max(0, Math.min(1, (ts - p.dep) / Math.max(1, p.arr - p.dep))), e = u * u * (3 - 2 * u); v.pos.lerpVectors(v.from, v3b, e); v.pos.y += Math.sin(e * Math.PI) * 0.03; }
        else v.pos.lerp(v3b, smooth);
        dummy.position.set(v.pos.x, v.pos.y, v.pos.z + z); dummy.rotation.set(0, 0, 0); dummy.scale.setScalar(1); dummy.updateMatrix(); im.setMatrixAt(i, dummy.matrix);
      }
      im.count = Math.min(CAP, L.parts.length); im.instanceMatrix.needsUpdate = true; if (im.instanceColor) im.instanceColor.needsUpdate = true;
      // machines, operators, lamps
      for (let k = 0; k < 4; k++) {
        const s = L.st[k], A = anim[l][k], O = ops[l][k], work = s.status === "work" && !L.done;
        const ph = tt * 5 + O.ph;
        A.lamp.material.color.setHex(work ? 0x35d07a : s.status === "setup" ? 0xf0b429 : s.status === "stopped" ? 0xe0412f : 0x555b60);
        A.lamp.material.emissive.setHex(work ? 0x1f9a52 : s.status === "setup" ? 0xb07d10 : s.status === "stopped" ? (Math.sin(tt * 8) > 0 ? 0xe0412f : 0x400a05) : 0x000000);
        if (k === 0) { A.blade.rotation.y += work ? dt * 30 : 0; A.arm.position.y = 1.9 - (work ? 0.28 * (0.5 + 0.5 * Math.sin(ph * 1.2)) : 0); }
        else if (k === 1) { A.ram.position.y = 2.3 - (work ? 0.55 * Math.max(0, Math.sin(ph * 0.9)) : 0); }
        else if (k === 2) { A.sh.rotation.z = work ? -0.35 + 0.25 * Math.sin(ph * 0.7) : -0.1; A.el.rotation.z = work ? -1.0 + 0.3 * Math.sin(ph * 0.9 + 1) : -0.5; A.sh.rotation.y = work ? 0.5 + 0.5 * Math.sin(ph * 0.5) : 0.5;
          A.tip.getWorldPosition(v3); A.g.worldToLocal(v3); A.sp.position.copy(v3); const f = work ? 0.5 + Math.random() * 0.9 : 0.001; A.sp.scale.set(f, f, 1); A.pl.position.copy(v3); A.pl.intensity = work ? 14 + Math.random() * 22 : 0; }
        else { A.hd.position.x = work ? 0.7 * Math.sin(ph * 0.5) : 0; A.scr.material.color.setHex(s.status === "stopped" ? 0xe0412f : work ? 0x3fd08a : 0x1d4d38); }
        if (work) { O.armL.rotation.x = -0.95 + 0.32 * Math.sin(ph); O.armR.rotation.x = -0.95 - 0.32 * Math.sin(ph); O.body.rotation.x = 0.08; O.body.position.y = 0.01 * Math.sin(ph * 2); }
        else { O.armL.rotation.x = 0.05 * Math.sin(ph * 0.3); O.armR.rotation.x = -0.05 * Math.sin(ph * 0.3); O.body.rotation.x = 0; O.body.position.y = 0; }
        O.head.rotation.y = work ? 0 : 0.5 * Math.sin(tt * 0.6 + O.ph);
        const qn = L.q[k].length, tag = stationLbl[l][k];
        setTag(tag, NAMES[k] + " · " + (L.done ? "Finished" : {work:"Working",setup:"Changeover",stopped:"Repair",starved:"Waiting",idle:"Ready"}[s.status]) + (qn ? " · " + qn + " queued" : ""), work ? "ok" : s.status === "setup" ? "warn" : s.status === "stopped" ? "bad" : "lf-tag-n");
        place(tag, X[k], 3.7, z);
      }
      if (L.events.length > seenEv[l]) { const ev = L.events[L.events.length - 1]; seenEv[l] = L.events.length; floatLbl[l].textContent = "Defect found at Inspect: " + ev.n + " parts scrapped, saw stopped for the fix"; floatLbl[l].style.display = ""; floatUntil[l] = now + 9000; }
      if (floatUntil[l] && now > floatUntil[l]) { floatLbl[l].style.display = "none"; floatUntil[l] = 0; }
      if (floatLbl[l].style.display !== "none") place(floatLbl[l], X[3], 5.2, z);
      drawCounter(l, L.shipped.length, 24, info && info.counterText ? info.counterText[l] : "");
    }
    { let tot = 0; for (const L of lines || []) tot += L.shipped ? L.shipped.length : 0; if (tot < shipSeen) shipSeen = 0; if (Math.floor(tot / 12) > Math.floor(shipSeen / 12)) dockY.request(3); shipSeen = tot; dockY.tick(dt, !(lines && lines[0] && simT > 0)); walkers.update(dt); }
    shadowTick++; if (shadowTick % 2 === 0) renderer.shadowMap.needsUpdate = true;
    renderer.render(scene, camera);
  }
  /* first render with shadows on */
  renderer.shadowMap.needsUpdate = true;
  return { frame, resize, reset, goto, drawBanner, canvas, renderer };
};
