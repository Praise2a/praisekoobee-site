/* SMED changeover: the 3D press cell. three.js (MIT, vendored). Every model and texture is built here from basic shapes. */
import { plantFloor } from "/lean-games/lg-plant.js?v=lab1";
import * as THREE from "three";
import { freeFrame, watchPanels } from "/lean-games/lg-free.js?v=leanqa1";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { applySky } from "/lean-games/lg-sky.js";
import { addDock } from "/lean-sensei/shared/ls3d-dock.js";
import { create as createFleet } from "/lean-games/vendor/fleet/lg-fleet.js";

const SDV = (window.SDV = {});
const LOC = {            // where each kind of work happens: [x, z] in metres
  press: [0, 2.9], panel: [6.4, -0.6], store: [-17.4, -1.2], stage: [-9.5, 5.6],
  kit: [10.5, 9.2], tools: [21, 8.4], qa: [15, -6], home: [4.6, 5.6]
};
const PRESETS = {
  all:   { p: [5, 23, 45], t: [2, 0, 1] },
  press: { p: [7, 8, 15], t: [0, 2.6, 0] },
  store: { p: [-9, 9, 22], t: [-13, 1, 1] },
  tools: { p: [26, 10, 26], t: [14, 1, 4] },
  qa: { p: [20, 7, 6], t: [16, 1.1, -6] },
  panel: { p: [11, 6, 9], t: [6.4, 1.6, -0.6] },
  top:   { p: [2, 56, 6], t: [2, 0, 0.01] },
  thumb: { p: [13, 14, 27], t: [0, 2, 1] }
};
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
const ease = (u) => u * u * (3 - 2 * u), clamp01 = (u) => Math.max(0, Math.min(1, u));

SDV.create = function (canvas, stage, labelRoot) {
  let renderer;
  try { renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance" }); } catch (e) { return null; }
  const compact = stage.clientWidth < 900 || matchMedia("(pointer: coarse)").matches;
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const MAXPR = Math.min(window.devicePixelRatio || 1, compact ? 1.1 : 1.5); let pr = MAXPR; renderer.setPixelRatio(pr);
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap; renderer.shadowMap.autoUpdate = false;
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.0; renderer.outputColorSpace = THREE.SRGBColorSpace;
  const scene = new THREE.Scene(); applySky(THREE, scene);
  const pm = new THREE.PMREMGenerator(renderer); scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture; scene.environmentIntensity = 0.45;
  const camera = new THREE.PerspectiveCamera(36, 1.7, 0.5, 400); camera.position.set(...PRESETS.all.p);
  const controls = new OrbitControls(camera, canvas); controls.target.set(...PRESETS.all.t); controls.enableDamping = true; controls.dampingFactor = 0.08;
  controls.maxPolarAngle = Math.PI * 0.49; controls.minDistance = 3; controls.maxDistance = 95; controls.screenSpacePanning = false;
  const clampT = { min: new THREE.Vector3(-30, 0, -18), max: new THREE.Vector3(32, 5, 22) };

  /* ---------- light ---------- */
  scene.add(new THREE.HemisphereLight(0xe8eefb, 0x4a443c, 1.1));
  const sun = new THREE.DirectionalLight(0xffe9cc, 2.3); sun.position.set(18, 40, 26); sun.target.position.set(0, 0, 0); sun.castShadow = true;
  sun.shadow.mapSize.set(compact ? 1024 : 1536, compact ? 1024 : 1536); const sc = sun.shadow.camera; sc.left = -36; sc.right = 36; sc.top = 26; sc.bottom = -26; sc.near = 5; sc.far = 110; sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.04;
  scene.add(sun, sun.target);

  /* ---------- hall ---------- */
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(130, 80), new THREE.MeshStandardMaterial({ map: concrete(1024, [26, 16]), roughness: 0.62, metalness: 0.05 }));
  floor.rotation.x = -Math.PI / 2; floor.position.y = -0.01; floor.receiveShadow = true; scene.add(floor);
  plantFloor(THREE, scene, { w: 130, d: 80, cx: 0, cz: 0, ppm: 10, noperim: true, zones: [{ x: 0, z: 0, w: 22, d: 16 }], walkways: [{ x: 0, z: 14, w: 60, d: 1.8 }] });
  const S = [], P = [], MT = [];
  box(S, 70, 12, 0.4, 0, 6, -21, 0xc9ccce); box(S, 0.4, 12, 42, -35, 6, 0, 0xc4c7ca); box(S, 0.4, 12, 17, 35, 6, -12, 0xc4c7ca); box(S, 0.4, 12, 17, 35, 6, 12, 0xc4c7ca); box(S, 0.4, 7, 8, 35, 8.5, 0, 0xc4c7ca); box(S, 0.5, 0.3, 8.4, 35, 5.0, 0, 0xe0b020); box(S, 70, 0.9, 0.5, 0, 0.45, -20.9, 0x56606a);
  for (let i = 0; i < 6; i++) { const x = -30 + i * 12; box(MT, 0.5, 11, 0.5, x, 5.5, -20, 0x39424b); box(MT, 0.9, 0.3, 0.9, x, 0.15, -20, 0x2a3036); }
  box(MT, 70, 0.5, 0.4, 0, 11, -20, 0x39424b);
  const bright = []; for (let i = 0; i < 7; i++) box(bright, 6, 3, 0.1, -30 + i * 10, 7.6, -20.75, 0xffffff);
  const lights = []; for (let i = 0; i < 8; i++) for (const z of [-14, 6]) box(lights, 3.2, 0.18, 0.7, -28 + i * 8, 10.2, z, 0xffffff);
  scene.add(new THREE.Mesh(mergeGeometries(bright.map((g) => { g.deleteAttribute("color"); return g; })), new THREE.MeshBasicMaterial({ color: 0xcfe6ff })));
  scene.add(new THREE.Mesh(mergeGeometries(lights.map((g) => { g.deleteAttribute("color"); return g; })), new THREE.MeshBasicMaterial({ color: 0xfff3da })));
  // overhead crane beam, runs along x
  box(MT, 62, 0.5, 0.5, 0, 9.4, -3.4, 0x39424b); box(MT, 62, 0.5, 0.5, 0, 9.4, 3.4, 0x39424b); box(MT, 0.5, 0.5, 7.3, -31, 9.4, 0, 0x39424b); box(MT, 0.5, 0.5, 7.3, 31, 9.4, 0, 0x39424b);
  // safety frame around the press, green walkway
  for (const dz of [-6, 6]) box(P, 20, 0.012, 0.14, 0, 0.007, dz, 0xe3b53a); for (const dx of [-10, 10]) box(P, 0.14, 0.012, 12.1, dx, 0.007, 0, 0xe3b53a);
  box(P, 0.5, 0.012, 24, -9.5, 0.006, 6, 0x2c8a54); box(P, 0.1, 0.012, 24, -9.9, 0.007, 6, 0xf2f2f2);
  // fire points and signs on columns
  for (let i = 0; i < 6; i += 2) { cyl(P, 0.14, 0.14, 0.6, -30 + i * 12 + 0.45, 1.3, -19.7, 0xc0392b); box(P, 0.5, 0.5, 0.04, -30 + i * 12, 2.6, -19.95, 0x2c8a54); }

  /* ---------- the press ---------- */
  const PRESS_C = 0x3f6a8c, DARK = 0x2a3036;
  const press = new THREE.Group(); scene.add(press);
  { const m = [], mp = [];
    box(m, 5.0, 1.0, 3.4, 0, 0.5, 0, 0x242a30); box(m, 4.4, 0.22, 3.0, 0, 1.11, 0, 0x7e8a94);                 // base and bolster plate
    box(m, 0.55, 5.2, 3.0, -2.15, 3.6, 0, PRESS_C); box(m, 0.55, 5.2, 3.0, 2.15, 3.6, 0, PRESS_C);             // side frames
    box(m, 5.0, 1.1, 3.2, 0, 6.65, 0, PRESS_C); box(m, 3.2, 0.9, 2.0, 0, 7.5, 0, 0x2f5675);                    // crown and gearbox
    cyl(m, 0.45, 0.45, 0.7, 2.7, 7.0, 0, 0x2a3036, 0, Math.PI / 2, 24);                                         // flywheel
    box(mp, 5.04, 0.08, 3.24, 0, 6.15, 0, 0xe3b53a); box(mp, 0.1, 5.0, 0.1, -1.85, 3.6, 1.52, 0xe3b53a);       // yellow stripe
    box(m, 0.9, 1.6, 0.6, 3.15, 0.8, 1.2, 0x303840);                                                            // control stand
    press.add(merged(m, MAT.metal), merged(mp, MAT.plastic)); }
  // slide (ram) and upper dies
  const ram = new THREE.Group(); ram.position.set(0, 4.7, 0); press.add(ram);
  { const m = []; box(m, 3.7, 0.55, 2.7, 0, 0, 0, 0x6a7782); box(m, 0.3, 1.4, 0.3, -1.0, 0.9, 0, 0x9aa4ad); box(m, 0.3, 1.4, 0.3, 1.0, 0.9, 0, 0x9aa4ad); ram.add(merged(m, MAT.metal)); }
  function dieUpper(c) { const g = new THREE.Group(); const m = []; box(m, 2.3, 0.65, 1.7, 0, -0.6, 0, c); box(m, 2.1, 0.12, 1.5, 0, -0.98, 0, 0x9aa4ad); g.add(merged(m, MAT.metal)); return g; }
  const upOld = dieUpper(0x56514c), upNew = dieUpper(0xc4742a); ram.add(upOld, upNew); upNew.visible = false;
  // lower dies (separate, so they can move)
  function dieLower(c) { const g = new THREE.Group(); const m = [], mp = []; box(m, 2.5, 0.75, 1.9, 0, 0.375, 0, c); box(mp, 2.1, 0.08, 1.5, 0, 0.78, 0, 0x9aa4ad); box(mp, 0.25, 0.25, 0.3, -0.7, 0.9, 0.2, 0xe3b53a); box(mp, 0.25, 0.25, 0.3, 0.7, 0.9, -0.2, 0xe3b53a); g.add(merged(m, MAT.metal), merged(mp, MAT.plastic)); g.userData.h = 0.75; return g; }
  const BOLT = 1.22;                                    // bolster top
  const lowOld = dieLower(0x56514c), lowNew = dieLower(0xc4742a); scene.add(lowOld, lowNew);
  // clamps: six blocks around the die, one set per clamp type
  const clampSets = {};
  [["bolt", 0x7d858c, 0.26], ["quick", 0xe3b53a, 0.2], ["hyd", 0x2f78c8, 0.3]].forEach((d) => {
    const g = new THREE.Group(), list = [];
    [[-1.0, 1.1], [1.0, 1.1], [-1.0, -1.1], [1.0, -1.1], [-1.5, 0], [1.5, 0]].forEach((p) => { const m = []; box(m, 0.4, d[2], 0.4, 0, d[2] / 2, 0, d[1]); cyl(m, 0.09, 0.09, 0.3, 0, d[2] + 0.12, 0, 0x24282c); const c = merged(m, MAT.metal); c.position.set(p[0], BOLT, p[1] * (Math.abs(p[1]) > 1 ? 1.22 : 1)); g.add(c); list.push(c); });
    scene.add(g); clampSets[d[0]] = { g, list };
  });
  // locating pins (shown if bought) and rails/cart (if bought)
  const pins = new THREE.Group(); [[-1.4, 1.2], [1.4, -1.2]].forEach((p) => { const c = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.09, 0.35, 12), mat(0xe8c040, 0.3, 0.8)); c.position.set(p[0], BOLT + 0.17, p[1]); pins.add(c); }); scene.add(pins);
  const rails = new THREE.Group(); { const m = []; for (const z of [-0.9, 0.9]) { box(m, 20, 0.12, 0.2, 0, 0.06, z, 0x9aa4ad); for (let x = -9.5; x <= 9.5; x += 0.5) cyl(m, 0.06, 0.06, 0.25, x, 0.02, z, 0x575f66, Math.PI / 2); } rails.add(merged(m, MAT.metal)); rails.position.set(0, BOLT, 0); } scene.add(rails);
  // crane trolley and cable
  const trolley = new THREE.Group(); { const m = []; box(m, 1.4, 0.5, 1.1, 0, 0, 0, 0xe3b53a); trolley.add(merged(m, MAT.plastic)); } scene.add(trolley);
  const cable = new THREE.Mesh(new THREE.BoxGeometry(0.06, 1, 0.06), mat(0x20242a, 0.5, 0.6)); scene.add(cable);
  const hook = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.3, 0.4), mat(0xe3b53a, 0.5)); scene.add(hook);
  // guard gate and light curtain on the front of the press
  const gateL = new THREE.Group(), gateR = new THREE.Group(); { const m = [], l = []; box(l, 0.1, 2.2, 0.1, 0, 1.2, 0, 0xe3b53a); box(l, 1.7, 0.08, 0.08, 0.85, 2.2, 0, 0xe3b53a); box(l, 1.7, 0.08, 0.08, 0.85, 0.35, 0, 0xe3b53a);
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(1.7, 1.8, 0.04), new THREE.MeshStandardMaterial({ color: 0xe3b53a, transparent: true, opacity: 0.22, roughness: 0.3 })); mesh.position.set(0.85, 1.3, 0); gateL.add(merged(l, MAT.plastic), mesh);
    const mesh2 = mesh.clone(); gateR.add(merged(l.map((g) => g.clone()), MAT.plastic), mesh2); }
  gateL.position.set(-1.8, 0, 1.75); gateR.position.set(1.8, 0, 1.75); gateR.scale.x = -1; scene.add(gateL, gateR);
  { const m = []; box(m, 0.18, 2.4, 0.18, -2.5, 1.2, 1.75, 0xe3b53a); box(m, 0.18, 2.4, 0.18, 2.5, 1.2, 1.75, 0xe3b53a); box(m, 5.4, 0.12, 0.12, 0, 2.5, 1.75, 0xe3b53a);
    for (const x of [-2.5, 2.5]) { box(m, 0.18, 2.4, 0.18, x, 1.2, -1.75, 0xe3b53a); } box(m, 5.4, 0.12, 0.12, 0, 2.5, -1.75, 0xe3b53a); box(m, 0.12, 0.12, 3.5, -2.5, 2.5, 0, 0xe3b53a); box(m, 0.12, 0.12, 3.5, 2.5, 2.5, 0, 0xe3b53a);
    for (let z = -1.7; z <= 1.7; z += 0.7) box(m, 0.04, 2.0, 0.04, -2.5, 1.3, z, 0xd6a82e);
    scene.add(merged(m, MAT.plastic)); }
  // lockout panel with padlock
  const panel = new THREE.Group(); panel.position.set(LOC.panel[0] + 0.9, 0, LOC.panel[1] - 1.3); scene.add(panel);
  { const m = [], p = []; box(m, 1.5, 2.2, 0.6, 0, 1.1, 0, 0xb9c0c6); box(p, 0.5, 0.3, 0.06, 0.3, 1.5, 0.33, 0xcc2b22); box(p, 0.4, 0.4, 0.06, -0.35, 1.5, 0.33, 0x222a30); panel.add(merged(m, MAT.metal), merged(p, MAT.plastic)); }
  const lock = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.28, 0.12), mat(0xd62b20, 0.4, 0.2, 0.2)); lock.position.set(0.3, 1.2, 0.38); panel.add(lock); lock.visible = false;
  const panelLamp = new THREE.Mesh(new THREE.SphereGeometry(0.1, 12, 10), new THREE.MeshStandardMaterial({ color: 0x35d07a, emissive: 0x1f9a52 })); panelLamp.position.set(-0.35, 1.5, 0.4); panel.add(panelLamp);
  // shut height display on the press stand (canvas)
  const shutDisp = (() => { const o = canvasTex(256, 128, () => {}); const mm = new THREE.Mesh(new THREE.PlaneGeometry(0.8, 0.4), new THREE.MeshBasicMaterial({ map: o.t, toneMapped: false })); mm.position.set(3.15, 1.35, 1.52); scene.add(mm); return Object.assign(o, { key: "" }); })();
  function drawShut(v) { if (shutDisp.key === v) return; shutDisp.key = v; const g = shutDisp.g; g.fillStyle = "#0c1411"; g.fillRect(0, 0, 256, 128); g.fillStyle = "#35d07a"; g.font = "700 64px Arial"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(v, 128, 78); g.fillStyle = "#9aa3ab"; g.font = "600 22px Arial"; g.fillText("SHUT HEIGHT", 128, 22); shutDisp.t.needsUpdate = true; }
  // andon tower on the crown
  const andon = []; { const m = []; cyl(m, 0.05, 0.05, 1.0, -2.0, 8.3, 1.2, 0x2a3036); scene.add(Object.assign(merged(m, MAT.metal), {})); [0xe0412f, 0xf0b429, 0x35d07a].forEach((c, i) => { const l = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.26, 16), new THREE.MeshStandardMaterial({ color: c, emissive: 0x000000, roughness: 0.3, transparent: true, opacity: 0.95 })); l.position.set(-2.0, 8.45 + i * 0.27, 1.2); scene.add(l); andon.push(l); }); }
  // parts crate
  const crate = []; box(crate, 1.8, 0.1, 1.3, 0, 0.05, 0, 0x6a7782); for (const sx of [-1, 1]) box(crate, 0.08, 0.7, 1.3, sx * 0.86, 0.4, 0, 0x6a7782); for (const sz of [-1, 1]) box(crate, 1.8, 0.7, 0.08, 0, 0.4, sz * 0.61, 0x6a7782); const crateM = merged(crate, MAT.metal); crateM.position.set(4.6, 0, -0.9); scene.add(crateM);
  const partG = (() => { const L = []; box(L, 0.4, 0.05, 0.28, 0, 0.025, 0, 0xffffff); box(L, 0.4, 0.14, 0.05, 0, 0.09, -0.11, 0xffffff); const g = mergeGeometries(L); g.deleteAttribute("color"); return g; })();
  const CAP = 40, parts = new THREE.InstancedMesh(partG, new THREE.MeshStandardMaterial({ color: 0xc8ced3, roughness: 0.35, metalness: 0.8 }), CAP); parts.count = 0; parts.frustumCulled = false; parts.castShadow = true; scene.add(parts);
  const dm = new THREE.Object3D(); for (let i = 0; i < CAP; i++) { dm.position.set(4.6 - 0.65 + (i % 4) * 0.43, 0.12 + Math.floor(i / 12) * 0.07, -0.9 - 0.4 + (Math.floor(i / 4) % 3) * 0.4); dm.updateMatrix(); parts.setMatrixAt(i, dm.matrix); }

  /* ---------- die store with racking ---------- */
  { const m = [], b = [];
    for (let r = 0; r < 2; r++) for (const y of [0.3, 2.0, 3.7]) { box(m, 0.14, 0.1, 9, -21 + r * 3.4, y, -1.2, 0x2f6fb0); }
    for (let r = 0; r < 2; r++) for (const z of [-5.6, -1.2, 3.2]) box(m, 0.14, 4.2, 0.14, -21 + r * 3.4, 2.1, z, 0xd8742a);
    for (let r = 0; r < 2; r++) for (const y of [0.3, 2.0, 3.7]) for (let k = 0; k < 4; k++) if ((r * 7 + k * 3 + Math.round(y * 3)) % 5 !== 1) box(b, 1.2, 0.9, 1.7, -21 + r * 3.4, y + 0.5, -4.8 + k * 2.2, [0x56514c, 0x4a5560, 0x6a5a48][(k + r) % 3]);
    scene.add(merged(m, MAT.metal), merged(b, MAT.matte)); }
  // A thin floor marker shows the work zone without obscuring machinery.
  const nextHalo = new THREE.Mesh(new THREE.RingGeometry(1.65, 1.88, 36), new THREE.MeshBasicMaterial({ color: 0xe3b53a, transparent: true, opacity: .85, depthWrite: false }));
  nextHalo.rotation.x = -Math.PI / 2; nextHalo.position.y = .035; nextHalo.visible = false; scene.add(nextHalo);
  const NEW_STORE = new THREE.Vector3(-17.7, 0.3, -1.2), NEW_STAGE = new THREE.Vector3(-9.5, 0.3, 5.6), OLD_BAY = new THREE.Vector3(9.2, 0.3, -2.2);
  // staging bay marking and old-die bay marking
  box(P, 3.2, 0.012, 2.4, -9.5, 0.008, 5.6, 0xe3b53a); box(P, 3.0, 0.014, 2.2, -9.5, 0.01, 5.6, 0x8d8f90); box(P, 3.2, 0.012, 2.4, 9.2, 0.008, -2.2, 0xcc2b22); box(P, 3.0, 0.014, 2.2, 9.2, 0.01, -2.2, 0x8d8f90);
  // tool crib along the right wall
  { const m = [], b = []; box(m, 6, 2.6, 1.2, 25.5, 1.3, 11.5, 0x4a5560); box(m, 6.2, 0.1, 1.4, 25.5, 2.65, 11.5, 0x7e8a94); for (let i = 0; i < 6; i++) box(b, 0.8, 0.5, 0.06, 23.3 + i, 1.6, 10.85, [0xd8742a, 0x2f6fb0, 0xe3b53a][i % 3]); scene.add(merged(m, MAT.metal), merged(b, MAT.plastic)); }
  // quality bench with a gauge
  { const m = [], p = []; box(m, 3.4, 0.9, 1.4, LOC.qa[0] + 1.3, 0.45, LOC.qa[1] - 1.3, 0xb9c0c6); box(m, 3.5, 0.06, 1.5, LOC.qa[0] + 1.3, 0.93, LOC.qa[1] - 1.3, 0x7e8a94); box(p, 0.5, 0.4, 0.4, LOC.qa[0] + 0.7, 1.16, LOC.qa[1] - 1.3, 0xe8e8e0); box(p, 0.8, 0.55, 0.05, LOC.qa[0] + 2.0, 1.5, LOC.qa[1] - 1.55, 0x0e1a24); scene.add(merged(m, MAT.metal), merged(p, MAT.plastic)); }
  const qaScreen = new THREE.Mesh(new THREE.PlaneGeometry(0.7, 0.45), new THREE.MeshBasicMaterial({ color: 0x1d4d38 })); qaScreen.position.set(LOC.qa[0] + 2.0, 1.5, LOC.qa[1] - 1.52); scene.add(qaScreen);
  // clamp kit cart, tool cart
  function cart(c, withTools) { const g = new THREE.Group(), m = [], p = []; box(m, 1.9, 0.12, 1.0, 0, 0.5, 0, c); box(m, 0.08, 1.2, 0.9, -0.9, 1.0, 0, c); box(m, 0.08, 0.5, 0.9, 0.9, 0.8, 0, c); for (const x of [-0.8, 0.8]) for (const z of [-0.4, 0.4]) cyl(m, 0.1, 0.1, 0.08, x, 0.1, z, 0x222222, Math.PI / 2, 0, 12);
    for (let i = 0; i < 5; i++) box(p, 0.28, 0.2, 0.3, -0.4 + i * 0.32, 0.66, 0, withTools ? [0xd8742a, 0x2f6fb0, 0xe3b53a][i % 3] : 0x8a9096); g.add(merged(m, MAT.metal), merged(p, MAT.plastic)); return g; }
  const kitCart = cart(0x2f6fb0, false), toolCart = cart(0xd8742a, true); scene.add(kitCart, toolCart);
  // loose clutter that the baseline crew has to dig through
  { const m = []; box(m, 1.1, 0.6, 0.8, LOC.kit[0] + 2.2, 0.3, LOC.kit[1] + 1.4, 0x9a7a4a); box(m, 0.9, 0.5, 0.7, LOC.kit[0] + 3.4, 0.25, LOC.kit[1] + 0.8, 0x8a6a3a); box(m, 0.3, 0.2, 1.2, LOC.kit[0] + 1.3, 0.1, LOC.kit[1] - 1.2, 0x7d858c); scene.add(merged(m, MAT.matte)); }
  // forklift
  const fork = new THREE.Group(); { const f = [], fb = []; box(fb, 1.3, 1.0, 2.2, 0, 0.75, -0.2, 0xe0a410); box(fb, 1.1, 0.12, 1.0, 0, 2.0, -0.4, 0x2a3036); for (const sx of [-1, 1]) { box(f, 0.07, 1.5, 0.07, sx * 0.55, 1.45, 0.2, 0x2a3036); box(f, 0.07, 1.5, 0.07, sx * 0.55, 1.45, -0.9, 0x2a3036); } box(f, 0.07, 2.4, 0.07, -0.4, 1.3, 1.25, 0x2a3036); box(f, 0.07, 2.4, 0.07, 0.4, 1.3, 1.25, 0x2a3036);
    const forks = new THREE.Group(); const fk = []; box(fk, 0.14, 0.08, 1.6, -0.35, 0, 0.9, 0x222222); box(fk, 0.14, 0.08, 1.6, 0.35, 0, 0.9, 0x222222); forks.add(merged(fk, MAT.metal)); forks.position.set(0, 0.12, 1.2); fork.add(forks); fork.userData.forks = forks;
    fork.add(merged(f, MAT.metal), merged(fb, MAT.plastic)); [-0.7, 0.7].forEach((dx) => [0.5, -0.9].forEach((dz) => { const w = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.34, 0.25, 14), mat(0x1c1c1c, 0.9)); w.rotation.z = Math.PI / 2; w.position.set(dx, 0.34, dz); fork.add(w); })); }
  fork.position.set(-14.8, 0, -4.2); fork.rotation.y = -Math.PI / 2; scene.add(fork);

  // Durable bay markings and station placards keep staging and inspection distinct.
  [[LOC.kit,0x2f6fb0],[LOC.qa,0x2f8a56],[LOC.tools,0xe3b53a]].forEach(([p,c]) => {
    for(const dx of [-1.8,1.8]) box(P,.09,.016,3.5,p[0]+dx,.017,p[1],c);
    for(const dz of [-1.75,1.75]) box(P,3.6,.016,.09,p[0],.017,p[1]+dz,c);
  });
  scene.add(merged(S, MAT.matte), merged(P, MAT.plastic), merged(MT, MAT.metal));
  const signs = canvasTex(512,128,g=>{g.fillStyle="#263139";g.fillRect(0,0,512,128);g.fillStyle="#e2ba56";g.fillRect(0,0,12,128);g.fillStyle="#f2eee6";g.font="700 42px Arial";g.textAlign="center";g.fillText("FIRST PIECE CHECK",260,77);});
  const qaSign=new THREE.Mesh(new THREE.PlaneGeometry(2.9,.72),new THREE.MeshBasicMaterial({map:signs.t}));qaSign.position.set(LOC.qa[0]+1.3,2.3,LOC.qa[1]-1.48);scene.add(qaSign);
  /* shipping dock in the east wall with a truck and loading forklift, and two people walking the front aisle */
  const dockY = addDock({ THREE, mergeGeometries }, { statics: scene }, { xEdge: 26.5, z: 0, label: "Shipping", logo: "SHIPPING", cab: 0x2f5d8c, ambientFirst: 10, ambientEvery: 55 });
  const walkers = createFleet(THREE, { scene, mergeGeometries, yardY: 0, reduced: window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches });
  walkers.addWalker({ pts: [[-30, 13.5], [-6, 13.5], [26, 13.5]], speed: 1.15, vest: 0xe0a410, phase: 0.2 }); walkers.addWalker({ pts: [[24, 15.5], [0, 15.5], [-28, 15.5]], speed: 1.0, vest: 0x2d8f9f, phase: 0.6 });

  /* ---------- operators ---------- */
  function operator(vest, skin) {
    const g = new THREE.Group(), body = new THREE.Group(); g.add(body);
    const mk = (w, h, d, c, y, mt) => { const gg = []; box(gg, w, h, d, 0, y, 0, c); return merged(gg, mt || MAT.matte); };
    const legL = new THREE.Group(), legR = new THREE.Group(); legL.position.set(-0.12, 0.85, 0); legR.position.set(0.12, 0.85, 0);
    [legL, legR].forEach((l) => { const a = []; box(a, 0.17, 0.8, 0.2, 0, -0.4, 0, 0x2f3a52); box(a, 0.19, 0.1, 0.3, 0, -0.8, 0.05, 0x1b1b1b); l.add(merged(a, MAT.matte)); body.add(l); });
    const tor = []; box(tor, 0.46, 0.62, 0.26, 0, 1.15, 0, 0x3a4a63); box(tor, 0.48, 0.5, 0.3, 0, 1.17, 0, vest); box(tor, 0.48, 0.05, 0.31, 0, 1.1, 0, 0xe8e8e8); body.add(merged(tor, MAT.matte));
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.13, 16, 12), mat(skin, 0.7)); head.position.set(0, 1.62, 0); body.add(head);
    const hat = new THREE.Mesh(new THREE.SphereGeometry(0.15, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2), mat(0xf4f4f0, 0.4)); hat.position.set(0, 1.64, 0); body.add(hat);
    const arms = [-1, 1].map((s) => { const a = new THREE.Group(); a.position.set(s * 0.29, 1.42, 0); const am = []; box(am, 0.11, 0.6, 0.11, 0, -0.3, 0, vest); a.add(merged(am, MAT.matte)); const h = new THREE.Mesh(new THREE.SphereGeometry(0.06, 8, 6), mat(skin, 0.7)); h.position.y = -0.62; a.add(h); body.add(a); return a; });
    return { g, body, head, legL, legR, armL: arms[0], armR: arms[1], ph: 0, pos: new THREE.Vector3(), tgt: new THREE.Vector3(), moving: false, yaw: 0 };
  }
  const OPS = { A: operator(0xf0a11c, 0xd9a982), B: operator(0xe4e83a, 0x8a5a3c) };
  OPS.A.pos.set(LOC.home[0] - 0.8, 0, LOC.home[1]); OPS.B.pos.set(LOC.home[0] + 0.8, 0, LOC.home[1]); scene.add(OPS.A.g, OPS.B.g);

  /* ---------- boards (canvas, text always fitted inside) ---------- */
  function board(w, h, pos, rotY, px) {
    const o = canvasTex(1024, Math.round(1024 * h / w), () => {}); const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: o.t, toneMapped: false })); m.position.copy(pos); if (rotY) m.rotation.y = rotY; scene.add(m);
    const back = new THREE.Mesh(new THREE.BoxGeometry(w + 0.2, h + 0.2, 0.1), mat(0x1a1d20, 0.7)); back.position.copy(pos).add(new THREE.Vector3(0, 0, -0.07)); if (rotY) back.rotation.y = rotY; scene.add(back);
    for (const sx of [-1, 1]) { const p = new THREE.Mesh(new THREE.BoxGeometry(0.1, pos.y, 0.1), mat(0x39424b, 0.5, 0.7)); p.position.set(pos.x + sx * (w / 2 - 0.3), pos.y / 2, pos.z - 0.1); scene.add(p); }
    o.key = ""; return o;
  }
  const mainBoard = board(8.4, 3.78, new THREE.Vector3(-8.2, 5.8, -3.4));
  function fit(g, txt, wt, px, maxW) { let f = px; g.font = wt + " " + f + "px Arial, sans-serif"; while (g.measureText(txt).width > maxW && f > 12) { f -= 2; g.font = wt + " " + f + "px Arial, sans-serif"; } }
  function drawBoard(info) {
    const key = JSON.stringify(info); if (mainBoard.key === key) return; mainBoard.key = key;
    const g = mainBoard.g, w = mainBoard.c.width, h = mainBoard.c.height, pad = 44, inner = w - pad * 2;
    g.fillStyle = "#101214"; g.fillRect(0, 0, w, h); g.fillStyle = info.col; g.fillRect(0, 0, w, 16);
    g.textBaseline = "alphabetic"; g.textAlign = "left";
    g.fillStyle = "#9aa3ab"; fit(g, "PRESS 4 · DIE CHANGE", "600", 40, inner); g.fillText("PRESS 4 · DIE CHANGE", pad, 78);
    g.fillStyle = info.col; fit(g, info.state, "700", 60, inner); g.fillText(info.state, pad, 150);
    g.fillStyle = "#f4efe6"; fit(g, info.clock, "700", 230, inner); g.fillText(info.clock, pad, 340);
    g.fillStyle = "#9aa3ab"; fit(g, "MACHINE STOPPED FOR THIS CHANGE", "500", 36, inner); g.fillText("MACHINE STOPPED FOR THIS CHANGE", pad, 392);
    g.fillStyle = "#cfc7ba"; fit(g, info.l1, "500", 46, inner); g.fillText(info.l1, pad, 462); fit(g, info.l2, "500", 46, inner); g.fillText(info.l2, pad, 520);
    mainBoard.t.needsUpdate = true;
  }
  const mainBoardLabelOk = true;

  /* ---------- labels ---------- */
  const v3 = new THREE.Vector3();
  function lbl(cls) { const d = document.createElement("div"); d.className = cls; labelRoot.appendChild(d); return d; }
  const placeLbls = {
    store: lbl("lf-lbl lf-tag lf-tag-n"), stage: lbl("lf-lbl lf-tag lf-tag-n"), kit: lbl("lf-lbl lf-tag lf-tag-n"), tools: lbl("lf-lbl lf-tag lf-tag-n"), qa: lbl("lf-lbl lf-tag lf-tag-n"), panel: lbl("lf-lbl lf-tag lf-tag-n"), old: lbl("lf-lbl lf-tag lf-tag-n"),
    A: lbl("lf-lbl lf-tag info"), B: lbl("lf-lbl lf-tag info")
  };
  const PL = { store: ["Die store", -17.5, 4.9, -1.2], stage: ["Staging bay", -9.5, 1.6, 5.6], kit: ["Clamps and spacers", LOC.kit[0], 2.2, LOC.kit[1]], tools: ["Tool crib", 25.5, 3.4, 11.5], qa: ["Quality bench", LOC.qa[0] + 1.3, 2.3, LOC.qa[1] - 1.3], panel: ["Lockout panel", LOC.panel[0] + 0.9, 2.8, LOC.panel[1] - 1.3], old: ["Old die", 9.2, 1.6, -2.2] };
  Object.keys(PL).forEach((k) => { placeLbls[k].textContent = PL[k][0]; });
  let W = 1000, H = 600;
  function place(el, x, y, z) { v3.set(x, y, z).project(camera); if (v3.z > 1 || v3.z < -1 || Math.abs(v3.x) > 1.15 || Math.abs(v3.y) > 1.15) { el.style.visibility = "hidden"; return; } el.style.visibility = "visible"; el.style.transform = "translate(" + ((v3.x * 0.5 + 0.5) * W - el.offsetWidth / 2).toFixed(1) + "px," + ((-v3.y * 0.5 + 0.5) * H - el.offsetHeight - 6).toFixed(1) + "px)"; }

  function resize() { W = stage.clientWidth || 1000; H = stage.clientHeight || 600; renderer.setPixelRatio(pr); renderer.setSize(W, H, false); canvas.style.width = "100%"; canvas.style.height = "100%"; camera.aspect = W / H; camera.fov = W / H < 1 ? 62 : 36; camera.updateProjectionMatrix(); freeFrame(camera, stage, W, H); renderer.shadowMap.needsUpdate = true; }
  resize(); watchPanels(stage, resize); if (camera.aspect < 1) { camera.position.set(3, 27, 30); controls.target.set(0, 0, 3); }
  if (window.ResizeObserver) new ResizeObserver(resize).observe(stage);
  let tween = null;
  function goto(name) { let p = PRESETS[name]; if (name === "all" && camera.aspect < 1) p = { p: [3, 27, 30], t: [0, 0, 3] }; if (!p) return; if (reduced) { tween=null; camera.position.set(...p.p); controls.target.set(...p.t); controls.update(); return; } tween = { t: 0, p0: camera.position.clone(), t0: controls.target.clone(), p1: new THREE.Vector3(...p.p), t1: new THREE.Vector3(...p.t) }; }

  /* ---------- the changeover, drawn from the engine's timeline ---------- */
  let clockT = performance.now(), frames = 0, acc = 0, shadowTick = 0, lastSim = 0, ramPh = 0;
  const segBy = {}; let curB = null;
  const A_OFF = { A: -0.9, B: 0.9 };
  function opTarget(op, B, st) {
    let seg = null;
    for (const s of st.cur) { if (s.both || s.op === op) { seg = s; break; } }
    if (!seg) return null;
    const L = LOC[seg.loc], u = clamp01((st.t - seg.from) / Math.max(1, seg.to - seg.from));
    return { x: L[0] + (seg.loc === "press" || seg.loc === "stage" ? A_OFF[op] : seg.loc === "qa" ? 0 : (op === "A" ? -0.4 : 0.4)), z: L[1], seg, u };
  }
  function prog(id, st) { if (st.done[id]) return 1; const s = segBy[id]; if (!s) return 0; if (st.t >= s.from) return clamp01((st.t - s.from) / (s.to - s.from)); return 0; }
  const tmp = new THREE.Vector3();
  function lift(obj, from, to, u, mode, y0, hgt) {   // place a die moving between two points: "rails" slides, "crane" lifts
    const e = ease(u); obj.position.lerpVectors(from, to, e);
    if (mode === "crane") obj.position.y += Math.sin(Math.min(1, e) * Math.PI) * hgt;
  }
  SDV.build = function (B) { curB = B; for (const k in segBy) delete segBy[k]; B.segs.forEach((s) => { segBy[s.id] = s; }); lastSim = 0; };
  const S_ = (B, id) => B.sel.indexOf(id) >= 0;

  function frame(B, simT, st, info) {
    const now = performance.now(), elapsed = (now-clockT)/1000; if (compact && elapsed < 1/32) return; const dt = Math.min(0.1, elapsed); clockT = now; const tt = now / 1000;
    frames++; acc += elapsed; if (acc > 1.5) { const fps = frames / acc; SDV.fps = fps; if (fps < 24 && pr > 0.7) { pr = Math.max(0.7, pr * 0.85); resize(); } else if (fps > (compact ? 29 : 52) && pr < MAXPR) { pr = Math.min(MAXPR, pr * 1.1); resize(); } frames = 0; acc = 0; }
    if (tween) { tween.t = Math.min(1, tween.t + dt / 1.4); const k = ease(tween.t); camera.position.lerpVectors(tween.p0, tween.p1, k); controls.target.lerpVectors(tween.t0, tween.t1, k); if (tween.t >= 1) tween = null; }
    controls.target.clamp(clampT.min, clampT.max); controls.update();
    st.t = simT; const animDt = info.playing ? dt : 0;
    const quick = S_(B, "s1"), hyd = S_(B, "s2"), cset = hyd ? "hyd" : quick ? "quick" : "bolt", railsOn = S_(B, "s3"), mode = railsOn ? "rails" : "crane";
    ["bolt", "quick", "hyd"].forEach((k) => { clampSets[k].g.visible = k === cset; });
    rails.visible = railsOn; pins.visible = S_(B, "s4");
    // press motion
    const running = st.running, trial = st.cur.some((s) => s.id === 15), p1 = prog(1, st);
    const moving = (running && !(st.phase === "after" && false)) || trial;
    if (st.phase === "stop" && !trial) { /* stopped */ } else { ramPh += animDt * (trial ? 3.2 : 5.2); }
    const stopped = st.phase === "stop" && !trial;
    const rv = stopped ? 0 : 0.5 - 0.5 * Math.cos(ramPh);
    ram.position.y = stopped ? 4.7 : 4.7 - 1.65 * rv;
    // dies
    const p3 = prog(3, st), p4 = prog(4, st), p7 = prog(7, st), p9 = prog(9, st), p10 = prog(10, st), p8 = prog(8, st), p11 = prog(11, st);
    const hAbove = 1.0;
    // old die: in press until e9, then out to the old-die bay
    const pressPos = tmp.set(0, BOLT, 0).clone();
    const OLD_PRESS = pressPos.clone(), OLD_OUT = OLD_BAY.clone(); OLD_OUT.y = railsOn ? BOLT : 0.3;
    if (p9 > 0) { lift(lowOld, OLD_PRESS, OLD_OUT, p9, mode, 0, 3.6); } else lowOld.position.copy(OLD_PRESS);
    upOld.visible = p9 < 0.05; upNew.visible = p10 > 0.9;
    // new die: store -> staging (e4) -> press (e10)
    const lifted = new THREE.Vector3();
    if (p10 > 0) { const from = NEW_STAGE.clone(); from.y = railsOn ? BOLT : 0.3; lift(lowNew, from, pressPos, p10, mode, 0, 3.6); if (railsOn) lowNew.position.y = BOLT; }
    else if (p4 > 0) { lowNew.position.lerpVectors(NEW_STORE, NEW_STAGE, ease(p4)); lowNew.position.y = 0.3 + 0.7 * Math.sin(Math.min(1, p4) * Math.PI); }
    else lowNew.position.copy(NEW_STORE);
    lowNew.rotation.y = 0; if (p4 > 0 && p4 < 1) lowNew.rotation.y = 0; lowNew.visible = true;
    // forklift follows e4
    if (p4 > 0 && p4 < 1) { const u = ease(p4); fork.position.set(NEW_STORE.x + 3.0 + (NEW_STAGE.x - NEW_STORE.x - 1.2) * u, 0, -1.2 + (5.6 + 2.6 + 1.2) * u * 0 + (u * 7.6)); fork.rotation.y = Math.atan2(1, 0) + 0; fork.position.z = -1.2 + u * 6.8 + 0; fork.rotation.y = u < 0.55 ? Math.PI / 2 : 0.9; }
    else if (p4 >= 1) { fork.position.set(-12.6, 0, 8.8); fork.rotation.y = 0.3; }
    else { fork.position.set(-14.8, 0, -4.2); fork.rotation.y = -Math.PI / 2; }
    // die glow when it is "found" (e3)
    const activity = st.cur[0];
    nextHalo.visible = !!activity;
    if (activity) { const at = LOC[activity.loc]; nextHalo.position.set(at[0], .035, at[1]); nextHalo.scale.setScalar(activity.loc === "press" ? 1.4 : 1); nextHalo.material.color.setHex(activity.ext ? 0x50dc91 : 0xf07054); }
    // new die dull until cleaned (e7)
    // crane trolley and cable follow whichever die is being lifted
    let crane = null;
    if (!railsOn) { if (p9 > 0 && p9 < 1) crane = lowOld; else if (p10 > 0 && p10 < 1) crane = lowNew; }
    trolley.visible = cable.visible = hook.visible = !!crane;
    if (crane) { const x = crane.position.x, y = crane.position.y + 0.9, z = crane.position.z; trolley.position.set(x, 9.4, z); hook.position.set(x, y + 0.15, z); cable.scale.y = Math.max(0.2, 9.2 - y); cable.position.set(x, y + 0.3 + cable.scale.y / 2, z); }
    // clamps
    const cs = clampSets[cset].list; let nShow;
    if (p11 > 0) nShow = Math.ceil(6 * p11); else if (p10 > 0.99 && !st.done[11] && p8 >= 1) nShow = 0; else if (p8 > 0) nShow = Math.ceil(6 * (1 - p8)); else nShow = 6;
    if (st.done[11]) nShow = 6; if (st.done[8] && !(p11 > 0)) nShow = 0;
    cs.forEach((c, i) => { c.visible = i < nShow; });
    // carts: they move to the press once e5 / e6 are done
    const p5 = prog(5, st), p6 = prog(6, st);
    kitCart.position.set(LOC.kit[0] + (3.4 - LOC.kit[0]) * ease(p5), 0, LOC.kit[1] + (3.6 - LOC.kit[1]) * ease(p5)); kitCart.rotation.y = 0.4 * ease(p5);
    toolCart.position.set(LOC.tools[0] + (-3.2 - LOC.tools[0]) * ease(p6), 0, LOC.tools[1] + (3.7 - LOC.tools[1]) * ease(p6)); toolCart.rotation.y = -0.2 * ease(p6);
    // lock, gates, lamps
    const locked = st.done[2] && !st.done[14]; lock.visible = locked; panelLamp.material.color.setHex(locked ? 0xe0412f : 0x35d07a); panelLamp.material.emissive.setHex(locked ? 0x9a1a10 : 0x1f9a52);
    const gateOpen = st.phase === "stop" && !st.done[14] ? 1 : 0; gateL.rotation.y += ((gateOpen ? -1.45 : 0) - gateL.rotation.y) * (1 - Math.exp(-dt * 5)); gateR.rotation.y += ((gateOpen ? 1.45 : 0) - gateR.rotation.y) * (1 - Math.exp(-dt * 5));
    const lampRun = !stopped && !trial && st.phase !== "stop", lampAmb = trial || (st.phase === "prep" && B.prepSec > 0 && false);
    andon[0].material.emissive.setHex(stopped ? (reduced || Math.sin(tt * 6) > 0 ? 0xe0412f : 0x501008) : 0x000000); andon[1].material.emissive.setHex(trial ? 0xd49a10 : 0x000000); andon[2].material.emissive.setHex(lampRun ? 0x1f9a52 : 0x000000);
    drawShut(st.done[13] ? "412" : "---");
    qaScreen.material.color.setHex(st.done[16] ? 0x3fd08a : st.cur.some((s) => s.id === 16) ? 0xe3b53a : 0x1d4d38);
    // parts in the crate: one more for every few seconds of running
    const runSec = Math.min(simT, B.tStop) + Math.max(0, simT - (B.tStop + B.stopSec)); const nParts = Math.min(CAP, Math.floor(runSec / 12)); parts.count = nParts;
    // operators
    ["A", "B"].forEach((k) => {
      const op = OPS[k], tg = opTarget(k, B, st); let tx, tz, working = false;
      if (tg) { tx = tg.x; tz = tg.z; working = true; } else { tx = LOC.home[0] + (k === "A" ? -0.8 : 0.8); tz = LOC.home[1]; }
      // forklift driver rides along the forklift
      if (tg && tg.seg.id === 4 && p4 > 0 && p4 < 1) { tx = fork.position.x + 1.2; tz = fork.position.z - 0.6; }
      op.tgt.set(tx, 0, tz);
      if (!info.playing) op.pos.copy(op.tgt);
      const dx = op.tgt.x - op.pos.x, dz = op.tgt.z - op.pos.z, dist = Math.hypot(dx, dz), vmax = 5.5 * Math.max(1, (info.speed || 60) / 40), step = Math.min(dist, vmax * dt);
      if (dist > 0.05) { op.pos.x += dx / dist * step; op.pos.z += dz / dist * step; op.yaw = Math.atan2(dx, dz); }
      op.moving = dist > 0.25;
      op.g.position.copy(op.pos);
      if (!op.moving && working) { const want = Math.atan2((tg.seg.loc === "press" ? 0 : LOC[tg.seg.loc][0]) - op.pos.x, (tg.seg.loc === "press" ? -3 : LOC[tg.seg.loc][1] - 2) - op.pos.z); op.yaw += (Math.atan2(Math.sin(want - op.yaw), Math.cos(want - op.yaw))) * (1 - Math.exp(-dt * 6)); }
      op.g.rotation.y = op.yaw;
      op.ph += animDt * (op.moving ? 9 : 4.5);
      if (op.moving) { op.legL.rotation.x = 0.7 * Math.sin(op.ph); op.legR.rotation.x = -0.7 * Math.sin(op.ph); op.armL.rotation.x = -0.6 * Math.sin(op.ph); op.armR.rotation.x = 0.6 * Math.sin(op.ph); op.body.rotation.x = 0.06; op.body.position.y = 0.02 * Math.abs(Math.sin(op.ph)); }
      else if (working) { op.legL.rotation.x = op.legR.rotation.x = 0; op.armL.rotation.x = -0.95 + 0.3 * Math.sin(op.ph); op.armR.rotation.x = -0.95 - 0.3 * Math.sin(op.ph); op.body.rotation.x = 0.16; op.body.position.y = 0; }
      else { op.legL.rotation.x = op.legR.rotation.x = 0; op.armL.rotation.x = 0.05 * Math.sin(op.ph * 0.3); op.armR.rotation.x = -0.05 * Math.sin(op.ph * 0.3); op.body.rotation.x = 0; op.body.position.y = 0; }
      const tag = placeLbls[k];
      const txt = working ? "Operator " + k + " · " + (tg.seg.stopped ? "INTERNAL" : "EXTERNAL") + ": " + tg.seg.name : "Operator " + k + ": waiting";
      if (tag._t !== txt) { tag.textContent = txt; tag._t = txt; }
      const cls = "lf-lbl lf-tag " + (working ? (tg.seg.stopped ? "bad" : "ok") : "lf-tag-n"); if (tag._c !== cls) { tag.className = cls; tag._c = cls; }
      place(tag, op.pos.x, k === "A" ? 2.1 : 2.75, op.pos.z);
    });
    for (const k in PL) place(placeLbls[k], PL[k][1], PL[k][2], PL[k][3]);
    placeLbls.old.style.opacity = p9 >= 1 ? 1 : 0.0;
    drawBoard(info.board);
    if (++shadowTick % (compact ? 5 : 3) === 0) renderer.shadowMap.needsUpdate = true;
    dockY.tick(animDt, true); walkers.update(animDt); renderer.render(scene, camera);
  }
  function reset() { ramPh = 0; }
  return { frame, goto, reset, build: SDV.build, THREE, scene, camera, renderer };
};
