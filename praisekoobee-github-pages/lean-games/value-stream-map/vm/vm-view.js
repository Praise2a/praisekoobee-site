/* Value stream map game: the 3D chair plant. three.js (MIT, vendored). Every model and texture is built here from basic shapes.
   The stock on the floor, the people at each process, the lanes and supermarkets all come from the state in vm-engine.js. */
import { plantFloor } from "/lean-games/lg-plant.js?v=lab1";
import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { create as createFleet } from "/lean-games/vendor/fleet/lg-fleet.js";

const VMV = (window.VMV = {});
/* world layout, metres. Row A (z -11) runs east, the plant turns at the east end, row B (z +11) runs west to the dock. */
const POS = {
  recv: [-33, -11], s0: [-28, -11], p0: [-21, -11], s1: [-14, -11], p1: [-7, -11], s2: [0, -11], p2: [9, -11], s3: [19, -11],
  p3: [18, 11], s4: [4, 11], p4: [-8, 11], s5: [-22, 11], ship: [-33, 11], office: [27, 0]
};
const PROC_TOP = [3.4, 3.4, 5.2, 4.6, 4.2];
const CAM = {
  all: { p: [-5, 54, 78], t: [-5, 0, 3] }, thumb: { p: [-14, 12, 27], t: [-2, 0, -5] }, top: { p: [0, 78, 4], t: [0, 0, 0.01] },
  dockR: { p: [-50, 22, -19], t: [-40, 0, -11] }, dockS: { p: [-50, 22, 3], t: [-40, 0, 11] }, yardR: { p: [-90, 36, -52], t: [-52, -1, -10] }, yardS: { p: [-90, 36, 52], t: [-52, -1, 10] }, recv: { p: [-24, 7, -2], t: [-33, 1.5, -11] }, ship: { p: [-24, 7, 22], t: [-33, 1.5, 11] }, office: { p: [14, 8, 14], t: [27, 4, 0] },
  s0: { p: [-26, 9, 2], t: [-28, 1, -11] }, p0: { p: [-15, 6, -1], t: [-21, 1.2, -11] }, s1: { p: [-12, 9, 2], t: [-14, 1, -11] }, p1: { p: [-1, 6, -1], t: [-7, 1.2, -11] },
  s2: { p: [2, 9, 2], t: [0, 1, -11] }, p2: { p: [16, 10, 2], t: [9, 1.5, -11] }, s3: { p: [21, 9, 2], t: [19, 1, -11] }, p3: { p: [20, 14, 28], t: [18, 1.5, 11] },
  s4: { p: [6, 9, 23], t: [4, 1, 11] }, p4: { p: [-4, 8, 22], t: [-8, 1, 11] }, s5: { p: [-20, 9, 23], t: [-22, 1, 11] }
};
const COL = { steel: 0xb7bec4, dark: 0x2b3238, blue: 0x2f5d8c, orange: 0xe07a1f, yellow: 0xe5b83a, red: 0xc0392b, green: 0x2f8f5a, wood: 0xb08a55, carton: 0xb8905a, white: 0xe9e6df, floor: 0x8f9192 };
function tint(g, c) { const col = new THREE.Color(c), n = g.attributes.position.count, a = new Float32Array(n * 3); for (let i = 0; i < n; i++) { a[i * 3] = col.r; a[i * 3 + 1] = col.g; a[i * 3 + 2] = col.b; } g.setAttribute("color", new THREE.BufferAttribute(a, 3)); return g; }
function box(L, w, h, d, x, y, z, c) { L.push(tint(new THREE.BoxGeometry(w, h, d).translate(x, y, z), c)); }
function cyl(L, rt, rb, h, x, y, z, c, rx, rz, seg) { const g = new THREE.CylinderGeometry(rt, rb, h, seg || 14); if (rx) g.rotateX(rx); if (rz) g.rotateZ(rz); g.translate(x, y, z); L.push(tint(g, c)); }
function merged(L, mat, cast) { const g = mergeGeometries(L.map((q) => (q.index ? q.toNonIndexed() : q)), false); const m = new THREE.Mesh(g, mat); m.castShadow = cast !== false; m.receiveShadow = true; return m; }
const MAT = {
  matte: new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.85 }),
  plastic: new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.45 }),
  metal: new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.32, metalness: 0.85 })
};
const mc = {}; function mat(c, r, m, e, ei, o) { const k = [c, r, m, e, ei, o].join("|"); return mc[k] || (mc[k] = new THREE.MeshStandardMaterial({ color: c, roughness: r == null ? 0.6 : r, metalness: m || 0, emissive: e || 0, emissiveIntensity: ei || 1, transparent: o != null, opacity: o == null ? 1 : o })); }
function canvasTex(w, h, draw) { const c = document.createElement("canvas"); c.width = w; c.height = h; const g = c.getContext("2d"); draw(g, w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return { c, g, t }; }
function concrete(size, rep) {
  const o = canvasTex(size, size, (g) => {
    g.fillStyle = "#8d8f90"; g.fillRect(0, 0, size, size);
    for (let i = 0; i < 900; i++) { const a = Math.random() * 0.05; g.fillStyle = Math.random() < 0.5 ? "rgba(0,0,0," + a + ")" : "rgba(255,255,255," + a + ")"; g.beginPath(); g.arc(Math.random() * size, Math.random() * size, Math.random() * 26 + 2, 0, 7); g.fill(); }
    const id = g.getImageData(0, 0, size, size), d = id.data; for (let i = 0; i < d.length; i += 4) { const n = (Math.random() - 0.5) * 12; d[i] += n; d[i + 1] += n; d[i + 2] += n; } g.putImageData(id, 0, 0);
    g.strokeStyle = "rgba(0,0,0,.3)"; g.lineWidth = 3; g.strokeRect(1, 1, size - 2, size - 2);
  });
  o.t.wrapS = o.t.wrapT = THREE.RepeatWrapping; o.t.repeat.set(rep[0], rep[1]); return o.t;
}
const ease = (u) => u * u * (3 - 2 * u);

/* pallet units, one look per stage; built once, drawn as instances */
function palletGeo(stage) {
  const L = [];
  box(L, 1.2, 0.14, 1.0, 0, 0.07, 0, COL.wood); box(L, 1.2, 0.03, 0.12, 0, 0.155, -0.4, 0x8a6a3e); box(L, 1.2, 0.03, 0.12, 0, 0.155, 0.4, 0x8a6a3e);
  if (stage === 0) { for (let r = 0; r < 3; r++) for (let c = 0; c < 5; c++) cyl(L, 0.055, 0.055, 1.15, -0.4 + c * 0.2, 0.28 + r * 0.115, 0, 0xaeb6bd, 0, Math.PI / 2, 10); box(L, 0.03, 0.4, 1.0, -0.3, 0.45, 0, 0x2b6cb0); box(L, 0.03, 0.4, 1.0, 0.3, 0.45, 0, 0x2b6cb0); }
  else if (stage === 1) { box(L, 1.1, 0.5, 0.9, 0, 0.42, 0, 0x3a444c); for (let i = 0; i < 10; i++) box(L, 0.07, 0.07, 0.6, -0.45 + i * 0.1, 0.7, 0, 0xc2c9cf); }
  else if (stage === 2) { box(L, 1.1, 0.12, 0.9, 0, 0.21, 0, 0x2f5d8c); for (let i = 0; i < 6; i++) { cyl(L, 0.02, 0.02, 0.7, -0.45 + i * 0.18, 0.55, 0.3, 0xc2c9cf, 0, 0, 8); cyl(L, 0.02, 0.02, 0.7, -0.45 + i * 0.18, 0.55, -0.3, 0xc2c9cf, 0, 0, 8); box(L, 0.025, 0.025, 0.6, -0.45 + i * 0.18, 0.9, 0, 0xc2c9cf); } for (const x of [-0.53, 0.53]) for (const z of [-0.43, 0.43]) box(L, 0.04, 0.7, 0.04, x, 0.52, z, 0x2f5d8c); }
  else if (stage === 3) { box(L, 1.1, 0.1, 0.9, 0, 0.2, 0, 0x4b5258); for (let i = 0; i < 6; i++) { box(L, 0.025, 0.75, 0.025, -0.45 + i * 0.18, 0.62, 0.3, 0x9aa3aa); box(L, 0.025, 0.75, 0.025, -0.45 + i * 0.18, 0.62, -0.3, 0x9aa3aa); box(L, 0.16, 0.025, 0.62, -0.45 + i * 0.18, 0.5, 0, 0x9aa3aa); box(L, 0.025, 0.4, 0.62, -0.45 + i * 0.18, 0.95, 0, 0x9aa3aa); } for (const x of [-0.53, 0.53]) for (const z of [-0.43, 0.43]) box(L, 0.04, 1.0, 0.04, x, 0.62, z, 0x4b5258); }
  else if (stage === 4) { box(L, 1.1, 0.1, 0.9, 0, 0.2, 0, 0x4b5258); for (let i = 0; i < 6; i++) { box(L, 0.04, 0.75, 0.04, -0.45 + i * 0.18, 0.62, 0.3, 0xc0392b); box(L, 0.04, 0.75, 0.04, -0.45 + i * 0.18, 0.62, -0.3, 0xc0392b); box(L, 0.16, 0.04, 0.62, -0.45 + i * 0.18, 0.5, 0, 0xc0392b); box(L, 0.04, 0.4, 0.62, -0.45 + i * 0.18, 0.95, 0, 0xc0392b); } for (const x of [-0.53, 0.53]) for (const z of [-0.43, 0.43]) box(L, 0.04, 1.0, 0.04, x, 0.62, z, 0x4b5258); }
  else { for (let r = 0; r < 2; r++) for (let c = 0; c < 2; c++) { box(L, 0.54, 0.42, 0.9, -0.28 + c * 0.56, 0.37 + r * 0.43, 0, COL.carton); box(L, 0.05, 0.43, 0.9, -0.28 + c * 0.56, 0.37 + r * 0.43, 0, 0xd9c28f); } }
  return mergeGeometries(L.map((q) => (q.index ? q.toNonIndexed() : q)), false);
}
function person(col) {
  const g = new THREE.Group(), L = [];
  cyl(L, 0.2, 0.17, 0.7, 0, 0.95, 0, col, 0, 0, 10); cyl(L, 0.09, 0.09, 0.7, -0.1, 0.35, 0, 0x2a3a52, 0, 0, 8); cyl(L, 0.09, 0.09, 0.7, 0.1, 0.35, 0, 0x2a3a52, 0, 0, 8);
  box(L, 0.42, 0.1, 0.26, 0, 1.12, 0, 0xe8d24a);
  const m = merged(L, MAT.matte); g.add(m);
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.16, 12, 10), mat(0xd9a77a, 0.7)); head.position.y = 1.55; head.castShadow = true; g.add(head);
  const hat = new THREE.Mesh(new THREE.SphereGeometry(0.18, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2), mat(0xf2f2f2, 0.5)); hat.position.y = 1.6; g.add(hat);
  return g;
}

VMV.create = function (canvas, stage, labelRoot) {
  let renderer;
  try { renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance" }); } catch (e) { return null; }
  const compact = window.matchMedia("(max-width:900px), (pointer:coarse)").matches;
  const MAXPR = Math.min(window.devicePixelRatio || 1, compact ? 1 : 1.5); let pr = MAXPR; renderer.setPixelRatio(pr);
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap; renderer.shadowMap.autoUpdate = false;
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05; renderer.outputColorSpace = THREE.SRGBColorSpace;
  const scene = new THREE.Scene(); scene.background = (() => { const c = document.createElement("canvas"); c.width = 8; c.height = 256; const g = c.getContext("2d"), q = g.createLinearGradient(0, 0, 0, 256); q.addColorStop(0, "#5f86b3"); q.addColorStop(0.55, "#b9cde0"); q.addColorStop(1, "#e4ebf1"); g.fillStyle = q; g.fillRect(0, 0, 8, 256); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; })(); scene.fog = new THREE.Fog(0xcfdbe6, 150, 340);
  const pm = new THREE.PMREMGenerator(renderer); scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture; scene.environmentIntensity = 0.55;
  const camera = new THREE.PerspectiveCamera(36, 1.7, 0.5, 500); camera.position.set(...CAM.all.p);
  const controls = new OrbitControls(camera, canvas); controls.target.set(...CAM.all.t); controls.enableDamping = true; controls.dampingFactor = 0.08;
  controls.maxPolarAngle = Math.PI * 0.49; controls.minDistance = 3; controls.maxDistance = 120; controls.screenSpacePanning = false;
  const clampT = { min: new THREE.Vector3(-82, 0, -50), max: new THREE.Vector3(40, 10, 50) };

  /* ---------- light ---------- */
  scene.add(new THREE.HemisphereLight(0xe8eefb, 0x4a443c, 0.72));
  const sun = new THREE.DirectionalLight(0xffeccf, 2.35); sun.position.set(20, 52, 34); sun.target.position.set(0, 0, 0); sun.castShadow = true;
  sun.shadow.mapSize.set(compact ? 1024 : 2048, compact ? 1024 : 2048); const sc = sun.shadow.camera; sc.left = -46; sc.right = 46; sc.top = 32; sc.bottom = -32; sc.near = 5; sc.far = 130; sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.04;
  scene.add(sun, sun.target);

  /* ---------- hall ---------- */
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(76, 40), new THREE.MeshStandardMaterial({ map: concrete(512, [14, 7.5]), color: 0xc9c9c6, roughness: 0.62, metalness: 0.04 })); floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; scene.add(floor);
  plantFloor(THREE, scene, { w: 76, d: 40, cx: 0, cz: 0, y: 0.01, ppm: 12, noperim: false, walkways: [{ x: 0, z: 0, w: 70, d: 1.6 }] });
  const YARD = -1.15;
  const reducedMotion = !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  const fleet = createFleet(THREE, { scene, mergeGeometries, yardY: YARD, reduced: reducedMotion });
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(900, 900), mat(0x6a7a58, 1)); ground.rotation.x = -Math.PI / 2; ground.position.y = YARD - 0.06; ground.receiveShadow = true; scene.add(ground);
  { // the hall stands on a plinth so the dock doors meet the trailer floors; the yard is asphalt at road level
    const asphalt = canvasTex(512, 512, (g, w, h) => { g.fillStyle = "#4a4d50"; g.fillRect(0, 0, w, h); for (let i = 0; i < 5200; i++) { const v = 60 + Math.random() * 40 | 0; g.fillStyle = "rgba(" + v + "," + v + "," + (v + 3) + ",.55)"; g.fillRect(Math.random() * w, Math.random() * h, 2, 2); } g.strokeStyle = "rgba(20,22,24,.5)"; g.lineWidth = 1.5; for (let i = 0; i < 6; i++) { g.beginPath(); let x = Math.random() * w, y = Math.random() * h; g.moveTo(x, y); for (let j = 0; j < 6; j++) { x += (Math.random() - 0.5) * 80; y += (Math.random() - 0.5) * 80; g.lineTo(x, y); } g.stroke(); } });
    asphalt.t.wrapS = asphalt.t.wrapT = THREE.RepeatWrapping; asphalt.t.repeat.set(14, 18);
    const yard = new THREE.Mesh(new THREE.PlaneGeometry(76, 150), new THREE.MeshStandardMaterial({ map: asphalt.t, roughness: 0.92 })); yard.rotation.x = -Math.PI / 2; yard.position.set(-38.6 - 38, YARD, 0); yard.receiveShadow = true; scene.add(yard);
    const apron = new THREE.Mesh(new THREE.PlaneGeometry(40, 150), new THREE.MeshStandardMaterial({ map: asphalt.t, roughness: 0.92 })); apron.rotation.x = -Math.PI / 2; apron.position.set(38.6 + 20, YARD, 0); apron.receiveShadow = true; scene.add(apron);
    const back = new THREE.Mesh(new THREE.PlaneGeometry(78, 60), new THREE.MeshStandardMaterial({ map: asphalt.t, roughness: 0.92 })); back.rotation.x = -Math.PI / 2; back.position.set(0, YARD, -50); back.receiveShadow = true; scene.add(back);
    const front = new THREE.Mesh(new THREE.PlaneGeometry(78, 40), new THREE.MeshStandardMaterial({ map: asphalt.t, roughness: 0.92 })); front.rotation.x = -Math.PI / 2; front.position.set(0, YARD, 40); front.receiveShadow = true; scene.add(front);
    const PL = []; box(PL, 77.2, 1.15, 40.8, 0, YARD / 2 - 0.02, 0, 0xa5a7a4); box(PL, 77.5, 0.1, 41.1, 0, -0.08, 0, 0xc4c6c2); scene.add(merged(PL, MAT.matte, false));
  }
  { // walls: back (z -24), west, east; front left open for the camera
    const L = [];
    box(L, 76, 9, 0.4, 0, 4.5, -20.2, 0xc9ccc9); box(L, 0.4, 9, 40, 38.2, 4.5, 0, 0xc2c5c3);
    for (const [a, b] of [[-20, -13.5], [-8.5, 8.5], [13.5, 20]]) box(L, 0.4, 9, b - a, -38.2, 4.5, (a + b) / 2, 0xc2c5c3);   // west wall with two dock door openings
    for (const zz of [-11, 11]) box(L, 0.4, 4.7, 5, -38.2, 6.65, zz, 0xc2c5c3);
    for (let i = -7; i <= 7; i++) box(L, 1.1, 8.8, 0.7, i * 5, 4.5, -19.9, 0x8e9498);
    box(L, 76, 0.5, 0.5, 0, 9.1, -20.0, 0x60676c);
    for (const [a, b] of [[-20, -13.5], [-8.5, 8.5], [13.5, 20]]) box(L, 0.45, 0.35, b - a, -38.1, 0.18, (a + b) / 2, 0xe5b83a); box(L, 76, 0.35, 0.45, 0, 0.18, -19.9, 0xe5b83a);
    scene.add(merged(L, MAT.matte, false));
    const win = mat(0x9fd0ff, 0.15, 0, 0x7fb4ea, 0.55);
    for (let i = -6; i <= 6; i++) { const w = new THREE.Mesh(new THREE.BoxGeometry(3.4, 1.8, 0.1), win); w.position.set(i * 5 + 0.0, 6.6, -19.55); scene.add(w); }
    for (let i = -3; i <= 3; i++) { const w = new THREE.Mesh(new THREE.BoxGeometry(0.1, 1.8, 3.2), win); w.position.set(-37.95, 6.6, i * 5); scene.add(w); const w2 = w.clone(); w2.position.x = 37.95; scene.add(w2); }
  }
  { // floor markings
    const L = [], y = 0.012;
    function stripe(x, z, w, d, c) { box(L, w, 0.02, d, x, y, z, c); }
    stripe(0, 0, 72, 0.18, COL.yellow); stripe(0, -4.2, 72, 0.12, 0xf0f0f0); stripe(0, 4.2, 72, 0.12, 0xf0f0f0);
    stripe(0, -18.6, 72, 0.15, COL.yellow); stripe(0, 18.6, 72, 0.15, COL.yellow);
    for (let x = -34; x < 34; x += 2.4) stripe(x, -2, 1.2, 0.12, COL.green), stripe(x, 2, 1.2, 0.12, COL.green);
    scene.add(merged(L, MAT.matte, false));
    // pillars on a grid
    const P = []; for (const x of [-30, -15, 0, 15, 30]) for (const z of [-18, 18]) { box(P, 0.5, 9, 0.5, x, 4.5, z, 0x5d666c); box(P, 0.9, 0.2, 0.9, x, 0.1, z, 0xe5b83a); }
    scene.add(merged(P, MAT.metal));
  }

  /* ---------- docks, office ---------- */
  /* the docks are built after the pallet shapes exist, see "fleet" below */
  { // production office on a mezzanine
    const [ox, oz] = POS.office; const L = [];
    box(L, 11, 0.3, 7, ox, 3.2, oz, 0x6d757b); for (const dx of [-5, 5]) for (const dz of [-3, 3]) box(L, 0.3, 3.2, 0.3, ox + dx, 1.6, oz + dz, 0x5d666c);
    box(L, 11, 0.12, 0.12, ox, 4.5, oz - 3.45, 0xbfc6cb); box(L, 11, 0.12, 0.12, ox, 4.5, oz + 3.45, 0xbfc6cb); box(L, 0.12, 0.12, 7, ox - 5.45, 4.5, oz, 0xbfc6cb); box(L, 0.12, 0.12, 7, ox + 5.45, 4.5, oz, 0xbfc6cb);
    box(L, 11.4, 0.3, 7.4, ox, 5.8, oz, 0x8e9498);
    for (let i = 0; i < 9; i++) box(L, 0.1, 2.6, 0.1, ox - 5.4 + i * 1.35, 4.55, oz + 3.45, 0xbfc6cb);
    for (let s = 0; s < 14; s++) box(L, 1.0, 0.18, 1.1, ox - 6.4 - s * 0.0, 0.1 + s * 0.23, oz + 4.4 - 0, 0x6d757b);
    scene.add(merged(L, MAT.metal));
    const glass = new THREE.Mesh(new THREE.BoxGeometry(10.8, 2.5, 6.8), mat(0x9fd0ff, 0.05, 0.1, 0x000000, 1, 0.16)); glass.position.set(ox, 4.55, oz); scene.add(glass);
    const D = []; for (const dx of [-3, 0, 3]) { box(D, 2, 0.08, 1, ox + dx, 3.95, oz - 1.5, 0xe9e6df); box(D, 0.8, 0.5, 0.06, ox + dx, 4.45, oz - 1.8, 0x15191d); box(D, 0.5, 0.9, 0.5, ox + dx, 3.65, oz - 0.6, 0x2a3138); }
    scene.add(merged(D, MAT.plastic));
    const scr = canvasTex(512, 256, (g, w, h) => { g.fillStyle = "#0e1a26"; g.fillRect(0, 0, w, h); g.fillStyle = "#5fb0ff"; g.font = "bold 26px Arial"; g.fillText("WEEKLY SCHEDULE", 18, 40); g.fillStyle = "#9db8d0"; g.font = "20px Arial"; ["Cut      4 models x 5 days", "Bend     4 models x 5 days", "Weld     4 models x 5 days", "Coat     colours by batch", "Assy     weekly plan"].forEach((s, i) => g.fillText(s, 18, 80 + i * 32)); });
    const sc2 = new THREE.Mesh(new THREE.PlaneGeometry(4.4, 2.2), new THREE.MeshStandardMaterial({ map: scr.t, emissive: 0xffffff, emissiveMap: scr.t, emissiveIntensity: 0.9 })); sc2.position.set(ox + 5.4, 4.7, oz); sc2.rotation.y = -Math.PI / 2; scene.add(sc2);
  }

  /* ---------- machines ---------- */
  const machines = new THREE.Group(); scene.add(machines);
  function at(key, y) { const p = POS[key]; return new THREE.Vector3(p[0], y || 0, p[1]); }
  const towers = [];   // andon-style lamp for each process
  function lampTower(x, y, z) {
    const g = new THREE.Group(); const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 1.2, 8), mat(0x555d63, 0.5, 0.6)); pole.position.y = 0.6; g.add(pole);
    const ls = [0xe0412f, 0xe5b83a, 0x35c27a].map((c, i) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.2, 14), new THREE.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: 0.05, roughness: 0.3 })); m.position.y = 1.3 + i * 0.22; g.add(m); return m; });
    g.position.set(x, y, z); machines.add(g); return ls;
  }
  function fence(L, x0, z0, x1, z1, h) { // yellow posts and a clear rail
    const n = Math.max(2, Math.round(Math.hypot(x1 - x0, z1 - z0) / 1.6));
    for (let i = 0; i <= n; i++) { const x = x0 + (x1 - x0) * i / n, z = z0 + (z1 - z0) * i / n; box(L, 0.1, h, 0.1, x, h / 2, z, COL.yellow); }
    const cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, len = Math.hypot(x1 - x0, z1 - z0), ang = Math.atan2(z1 - z0, x1 - x0);
    const g = new THREE.BoxGeometry(len, 0.06, 0.06); g.rotateY(-ang); g.translate(cx, h - 0.05, cz); L.push(tint(g, COL.yellow));
    const g2 = new THREE.BoxGeometry(len, 0.06, 0.06); g2.rotateY(-ang); g2.translate(cx, h * 0.45, cz); L.push(tint(g2, COL.yellow));
  }
  const anim = { arm: null, hooks: null, belt: null, chairsAssy: null, glow: null, discs: [], rot: [], fix: [] };
  // P0 cut
  { const [x, , z] = at("p0").toArray(), L = [];
    box(L, 4.2, 0.8, 1.2, x, 0.5, z, 0x59626a); box(L, 4.2, 0.1, 1.2, x, 0.95, z, 0xc2c9cf);
    box(L, 1.4, 1.5, 1.4, x + 0.2, 1.7, z - 0.1, 0xc0392b); box(L, 1.0, 0.8, 0.3, x + 0.2, 1.2, z + 0.7, 0x2a3138);
    for (let i = 0; i < 9; i++) cyl(L, 0.09, 0.09, 1.1, x - 4.3 + i * 0.45, 0.95, z, 0x8a9399, Math.PI / 2, 0, 10);
    box(L, 3.4, 0.14, 0.14, x - 4.0, 1.05, z, 0xaeb6bd);
    box(L, 1.0, 0.7, 1.2, x + 3.2, 0.45, z, 0x3a444c);
    box(L, 0.15, 1.4, 0.15, x - 1.9, 0.7, z + 1.6, 0x5d666c); box(L, 0.6, 0.45, 0.1, x - 1.9, 1.5, z + 1.6, 0x15191d);
    fence(L, x - 2.6, z + 1.9, x + 2.6, z + 1.9, 1.5); fence(L, x - 2.6, z - 1.9, x + 2.6, z - 1.9, 1.5);
    machines.add(merged(L, MAT.metal));
    const disc = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.55, 0.05, 28), mat(0xdfe5ea, 0.2, 0.9)); disc.rotation.x = Math.PI / 2; disc.position.set(x + 0.2, 1.4, z + 0.45); machines.add(disc); anim.discs.push(disc);
  }
  // P1 bend
  { const [x, , z] = at("p1").toArray(), L = [];
    box(L, 3.6, 0.9, 1.5, x, 0.55, z, COL.blue); box(L, 1.2, 1.5, 1.3, x + 1.0, 1.65, z, 0x2a3138);
    cyl(L, 0.5, 0.5, 0.3, x + 0.1, 1.2, z + 0.3, 0xc2c9cf, Math.PI / 2, 0, 24); cyl(L, 0.3, 0.3, 0.3, x - 0.7, 1.2, z + 0.3, 0xe07a1f, Math.PI / 2, 0, 18);
    box(L, 3.6, 0.1, 0.4, x - 3.4, 0.95, z, 0xaeb6bd); for (let i = 0; i < 8; i++) cyl(L, 0.08, 0.08, 0.6, x - 4.6 + i * 0.45, 0.8, z, 0x8a9399, Math.PI / 2, 0, 10);
    box(L, 0.6, 1.3, 0.5, x + 2.5, 0.65, z - 0.9, 0x2a3138); box(L, 0.5, 0.35, 0.06, x + 2.5, 1.2, z - 0.62, 0x4aa3ff);
    fence(L, x - 2.8, z + 2.0, x + 2.8, z + 2.0, 1.5); fence(L, x - 2.8, z - 2.0, x + 2.8, z - 2.0, 1.5);
    machines.add(merged(L, MAT.metal));
    const hd = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.3, 18), mat(0xc2c9cf, 0.2, 0.9)); hd.rotation.x = Math.PI / 2; hd.position.set(x + 0.1, 1.2, z + 0.55); machines.add(hd); anim.rot.push(hd);
  }
  // P2 weld cell: fence, two fixtures, one robot
  { const [x, , z] = at("p2").toArray(), L = [];
    fence(L, x - 5, z - 3.6, x + 5, z - 3.6, 2.0); fence(L, x - 5, z + 3.6, x + 5, z + 3.6, 2.0); fence(L, x - 5, z - 3.6, x - 5, z - 1.2, 2.0); fence(L, x - 5, z + 1.2, x - 5, z + 3.6, 2.0); fence(L, x + 5, z - 3.6, x + 5, z - 1.2, 2.0); fence(L, x + 5, z + 1.2, x + 5, z + 3.6, 2.0);
    box(L, 3.0, 0.5, 2.6, x, 0.3, z, 0x3a444c); cyl(L, 0.9, 0.9, 0.5, x - 2.6, 0.7, z, 0xc2c9cf, 0, 0, 24); cyl(L, 0.9, 0.9, 0.5, x + 2.6, 0.7, z, 0xc2c9cf, 0, 0, 24);
    for (const dx of [-2.6, 2.6]) { box(L, 0.1, 1.5, 0.1, x + dx - 0.4, 1.6, z - 0.4, COL.orange); box(L, 0.1, 1.5, 0.1, x + dx + 0.4, 1.6, z + 0.4, COL.orange); box(L, 1.0, 0.1, 0.1, x + dx, 2.2, z, COL.orange); }
    cyl(L, 0.5, 0.6, 0.4, x, 0.9, z, 0xe07a1f, 0, 0, 20);
    box(L, 0.8, 2.0, 0.6, x - 5.6, 1.0, z - 3.9, 0x2a3138); box(L, 0.7, 0.45, 0.06, x - 5.6, 1.7, z - 3.58, 0x4aa3ff);
    machines.add(merged(L, MAT.metal));
    const arm = new THREE.Group(); arm.position.set(x, 1.1, z);
    const seg1 = new THREE.Mesh(new THREE.BoxGeometry(0.35, 1.7, 0.35), mat(0xe07a1f, 0.4, 0.3)); seg1.position.y = 0.85; arm.add(seg1);
    const j2 = new THREE.Group(); j2.position.y = 1.7; arm.add(j2);
    const seg2 = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.28, 0.28), mat(0xe07a1f, 0.4, 0.3)); seg2.position.x = 0.9; j2.add(seg2);
    const torch = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.07, 0.6, 8), mat(0x555d63, 0.4, 0.8)); torch.position.set(1.85, -0.25, 0); j2.add(torch);
    machines.add(arm); anim.arm = { arm, j2 };
    const gl = new THREE.PointLight(0x9fc8ff, 0, 7); gl.position.set(x + 1.2, 1.8, z); machines.add(gl); anim.glow = gl;
    const spark = new THREE.Mesh(new THREE.SphereGeometry(0.1, 8, 6), new THREE.MeshBasicMaterial({ color: 0xcfe6ff })); spark.visible = false; machines.add(spark); anim.spark = spark;
    const fx = new THREE.Group(); fx.position.set(x, 0, z); machines.add(fx); anim.weldFix = fx;
  }
  // P3 coat line along x (flows west)
  { const [x, , z] = at("p3").toArray(), L = [];
    box(L, 5.2, 2.4, 2.4, x + 5.5, 1.3, z, 0x6f8aa0); box(L, 5.2, 0.15, 2.5, x + 5.5, 2.55, z, 0x4b5f70); box(L, 0.3, 1.6, 0.1, x + 8.2, 1.3, z + 1.25, 0x15191d);
    box(L, 4.4, 2.8, 2.6, x - 0.2, 1.5, z, 0xd8dde0); box(L, 3.0, 1.2, 0.08, x - 0.2, 1.7, z + 1.35, 0x9fd0ff); box(L, 0.1, 2.9, 2.5, x - 2.3, 1.5, z, 0xb9c0c5);
    box(L, 6.8, 3.0, 2.8, x - 6.4, 1.6, z, 0xc9ccd0); box(L, 6.8, 0.14, 2.9, x - 6.4, 3.18, z, 0x8e9498); cyl(L, 0.28, 0.28, 1.2, x - 8.5, 3.9, z, 0x8e9498, 0, 0, 14);
    box(L, 1.4, 1.0, 0.8, x + 2.8, 0.55, z + 2.0, 0x2a3138); box(L, 1.0, 0.7, 0.06, x + 2.8, 1.2, z + 1.55, 0xe5b83a);
    // overhead rail with posts
    for (const px of [x + 9.5, x + 2.5, x - 4.5, x - 10.5]) for (const pz of [z - 2.4, z + 2.4]) box(L, 0.15, 5.2, 0.15, px, 2.6, pz, 0x5d666c);
    box(L, 21, 0.14, 0.2, x - 0.5, 5.2, z - 0.9, 0x8e9498); box(L, 21, 0.14, 0.2, x - 0.5, 5.2, z + 0.9, 0x8e9498); box(L, 0.2, 0.14, 1.9, x + 10, 5.2, z, 0x8e9498); box(L, 0.2, 0.14, 1.9, x - 11, 5.2, z, 0x8e9498);
    box(L, 21, 0.3, 0.8, x - 0.5, 0.05, z + 3.6, 0xe5b83a);
    machines.add(merged(L, MAT.matte));
    const hk = [], HN = 18; const HG = []; box(HG, 0.05, 0.9, 0.05, 0, -0.45, 0, 0x5d666c); box(HG, 0.5, 0.04, 0.04, 0, -0.9, 0, 0xc0392b); box(HG, 0.04, 0.5, 0.5, 0.15, -1.15, 0, 0xc0392b); box(HG, 0.04, 0.5, 0.5, -0.15, -1.15, 0, 0xc0392b);
    const hm = new THREE.InstancedMesh(mergeGeometries(HG.map((q) => (q.index ? q.toNonIndexed() : q)), false), MAT.plastic, HN); hm.castShadow = true; hm.frustumCulled = false; machines.add(hm);
    anim.hooks = { mesh: hm, n: HN, x0: x - 11, x1: x + 10, y: 5.1, zA: z - 0.9, zB: z + 0.9, t: 0, count: 0 };
  }
  // P4 assembly belt along x
  { const [x, , z] = at("p4").toArray(), L = [];
    box(L, 15, 0.6, 1.2, x, 0.6, z, 0x4b5258); box(L, 15, 0.06, 1.0, x, 0.93, z, 0x15191d); box(L, 15, 0.08, 0.08, x, 1.0, z - 0.62, COL.orange); box(L, 15, 0.08, 0.08, x, 1.0, z + 0.62, COL.orange);
    for (let i = 0; i < 4; i++) { const px = x - 5 + i * 3.3; box(L, 2.2, 0.08, 0.9, px, 0.95, z + 1.6, 0xc9ccd0); box(L, 0.08, 0.95, 0.8, px - 1.0, 0.48, z + 1.6, 0x5d666c); box(L, 0.08, 0.95, 0.8, px + 1.0, 0.48, z + 1.6, 0x5d666c); box(L, 2.2, 0.06, 0.06, px, 2.4, z + 1.0, 0x5d666c); box(L, 0.06, 1.5, 0.06, px - 1.0, 1.7, z + 1.0, 0x5d666c); box(L, 0.06, 1.5, 0.06, px + 1.0, 1.7, z + 1.0, 0x5d666c); box(L, 0.5, 0.35, 0.3, px, 2.0, z + 1.2, 0x2a3138); }
    box(L, 3.0, 0.05, 0.9, x + 6.0, 0.95, z - 1.7, 0xc9ccd0); box(L, 0.4, 1.7, 0.4, x - 7.3, 0.85, z - 1.6, 0x2a3138); box(L, 0.5, 0.35, 0.06, x - 7.3, 1.5, z - 1.35, 0xe5b83a);
    machines.add(merged(L, MAT.metal));
    const CG = []; box(CG, 0.5, 0.06, 0.5, 0, 0.5, 0, 0x2a3138); box(CG, 0.5, 0.5, 0.06, 0, 0.78, -0.22, 0x2a3138); for (const sx of [-0.2, 0.2]) for (const sz of [-0.2, 0.2]) cyl(CG, 0.02, 0.02, 0.5, sx, 0.25, sz, 0xc0392b, 0, 0, 6); cyl(CG, 0.02, 0.02, 0.4, -0.22, 0.7, -0.22, 0xc0392b, 0, 0, 6); cyl(CG, 0.02, 0.02, 0.4, 0.22, 0.7, -0.22, 0xc0392b, 0, 0, 6);
    const cm = new THREE.InstancedMesh(mergeGeometries(CG.map((q) => (q.index ? q.toNonIndexed() : q)), false), MAT.plastic, 14); cm.castShadow = true; cm.frustumCulled = false; machines.add(cm);
    anim.belt = { mesh: cm, n: 14, x0: x + 7, x1: x - 7, y: 0.96, z, t: 0 };
  }
  // lamp towers and people groups per process
  const procLamps = [];
  for (let i = 0; i < 5; i++) { const p = POS["p" + i]; procLamps.push(lampTower(p[0] + (i === 2 ? -5.4 : 2.6), 0, p[1] + (i === 3 || i === 4 ? 3.3 : -2.2))); }
  const peopleGroups = [new THREE.Group(), new THREE.Group(), new THREE.Group(), new THREE.Group(), new THREE.Group()]; peopleGroups.forEach((g) => scene.add(g));
  const VEST = [0xf08c28, 0x2f8f5a, 0xe5b83a, 0xc0392b, 0x3a7bd5];
  const PPOS = [
    [[-1.3, 1.6]], [[0.6, 1.5], [-0.9, 1.5]],
    [[-2.6, -2.5], [2.6, -2.5], [0, 3.0]],
    [[7.6, 1.9], [-9.0, 1.9]],
    [[-5, 0.4], [-1.7, 0.4], [1.6, 0.4], [4.9, 0.4]]
  ];
  function setPeople(ops) {
    peopleGroups.forEach((g, i) => {
      while (g.children.length) g.remove(g.children[0]);
      const p = POS["p" + i];
      const n = ops[i], slots = PPOS[i].slice(); while (slots.length < n) slots.push([slots[slots.length - 1][0] + 1.6, slots[slots.length - 1][1]]);
      g.userData.w = g.userData.w || []; g.userData.w.forEach((w) => fleet.removeWorker(w)); g.userData.w = [];
      for (let k = 0; k < n; k++) { const sl = slots[k % slots.length]; const w = fleet.addWorker({ x: p[0] + sl[0], z: p[1] + sl[1], rot: (i === 3 ? 0 : (i === 4 ? Math.PI : (sl[1] > 0 ? Math.PI : 0))) - Math.PI / 2, vest: VEST[i], shirt: 0xe9ecef, hat: i === 2 ? 0xe5b83a : 0xf2f2f2, phase: k * 1.7 + i }); g.userData.w.push(w); }
    });
  }
  setPeople([1, 2, 3, 2, 4]);

  /* ---------- stock zones: pallets, lanes, supermarkets, kanban posts ---------- */
  const ZONE_C = 6, ZONE_R = 4, ZONE_L = 2, CAPZ = ZONE_C * ZONE_R * ZONE_L;
  const zones = [];
  const palletMeshes = [];
  for (let k = 0; k < 6; k++) { const m = new THREE.InstancedMesh(palletGeo(k), MAT.matte, CAPZ); m.castShadow = true; m.receiveShadow = true; m.frustumCulled = false; m.count = 0; scene.add(m); palletMeshes.push(m); }
  const zoneFixed = new THREE.Group(); scene.add(zoneFixed);
  const zoneState = []; for (let k = 0; k < 6; k++) zoneState.push({ type: "push", qty: 0 });
  const dummy = new THREE.Object3D();
  function zoneOrigin(k) { const p = POS["s" + k]; return { x: p[0], z: p[1] }; }
  function zoneSlot(k, idx, type) {
    const o = zoneOrigin(k); let c = ZONE_C, r = ZONE_R;
    let lvl = Math.floor(idx / (c * r)), j = idx % (c * r), col = j % c, row = Math.floor(j / c);
    let x = o.x + (col - (c - 1) / 2) * 1.35, z = o.z + (row - (r - 1) / 2) * 1.2;
    return [x, lvl * 1.15, z];
  }
  // a floor outline per zone, lanes and racks per state
  const laneGroup = new THREE.Group(); scene.add(laneGroup);
  function rebuildZones(links) {
    while (laneGroup.children.length) { const c = laneGroup.children[0]; laneGroup.remove(c); if (c.geometry) c.geometry.dispose(); }
    const L = [], R = [];
    for (let k = 0; k < 6; k++) {
      const o = zoneOrigin(k), t = links[k].type; const w = 9.2, d = 6.4;
      const col = t === "push" ? 0xe5b83a : 0x35c27a;
      // outline
      box(L, w, 0.02, 0.1, o.x, 0.02, o.z - d / 2, col); box(L, w, 0.02, 0.1, o.x, 0.02, o.z + d / 2, col); box(L, 0.1, 0.02, d, o.x - w / 2, 0.02, o.z, col); box(L, 0.1, 0.02, d, o.x + w / 2, 0.02, o.z, col);
      if (t === "fifo") { for (let i = 0; i < 3; i++) box(L, w - 0.4, 0.02, 0.1, o.x, 0.02, o.z - 1.6 + i * 1.6, 0x35c27a); const dir = (k >= 4 || k === 3) && k !== 3 ? -1 : 1; for (let i = -3; i <= 3; i++) box(L, 0.5, 0.02, 0.3, o.x + i * 1.2, 0.025, o.z - 0.8, 0x35c27a); }
      if (t === "super") { // rack frame, three shelves, kanban post
        const rw = 8.2, rd = 1.0; for (const rz of [-2.4, 2.4]) { for (let i = 0; i <= 8; i++) box(R, 0.1, 3.6, 0.1, o.x - rw / 2 + i * rw / 8, 1.8, o.z + rz, 0x2f5d8c); for (let lv = 0; lv < 3; lv++) box(R, rw, 0.08, rd, o.x, 0.2 + lv * 1.15, o.z + rz, 0xe07a1f); }
        box(R, 0.1, 1.6, 0.1, o.x + 4.9, 0.8, o.z, 0xe5b83a); box(R, 0.9, 0.7, 0.1, o.x + 4.9, 1.65, o.z, 0x15191d);
        for (let i = 0; i < 4; i++) box(R, 0.18, 0.28, 0.02, o.x + 4.6 + (i % 2) * 0.3, 1.8 - Math.floor(i / 2) * 0.28, o.z + 0.07, i % 2 ? 0x6ba7d6 : 0x6fb58a);
      }
    }
    if (L.length) { const m = merged(L, MAT.matte, false); laneGroup.add(m); }
    if (R.length) { const m = merged(R, MAT.metal); laneGroup.add(m); }
  }
  // put pallets where the numbers say. Racks use their own slot layout.
  function placePallets(qty, links) {
    const over = [];
    for (let k = 0; k < 6; k++) {
      const n = Math.min(CAPZ, Math.round(qty[k] / 100)), m = palletMeshes[k]; m.count = n;
      const t = links[k].type;
      for (let i = 0; i < n; i++) {
        let x, y, z; const o = zoneOrigin(k);
        if (t === "super") { const row = i % 2 ? 2.4 : -2.4, j = Math.floor(i / 2); const lv = Math.floor(j / 8) % 3, ix = j % 8; x = o.x - 3.6 + ix * 1.0 + 0.1; y = 0.28 + lv * 1.15; z = o.z + row; dummy.scale.set(0.8, 1, 0.9); }
        else if (t === "fifo") { const lane = i % 3, j = Math.floor(i / 3); x = o.x - 4.0 + j * 1.3; y = 0; z = o.z - 1.6 + lane * 1.6; dummy.scale.set(1, 1, 1); }
        else { [x, y, z] = zoneSlot(k, i, t); dummy.scale.set(1, 1, 1); }
        dummy.position.set(x, y, z); dummy.rotation.set(0, 0, 0); dummy.updateMatrix(); m.setMatrixAt(i, dummy.matrix);
      }
      m.instanceMatrix.needsUpdate = true; over[k] = Math.round(qty[k] / 100) - n;
    }
    return over;
  }

  /* ---------- moving pallets between zones (a visible stream) ---------- */
  const packetGeos = [0, 1, 2, 3, 4, 5].map((s) => palletGeo(s));
  const flowAcc = [0, 0, 0, 0, 0];

  // Painted material-flow arrows distinguish the outbound and return sides of the U.
  { const a = [], shape = new THREE.Shape();
    shape.moveTo(-1.5,-.23); shape.lineTo(.45,-.23); shape.lineTo(.45,-.65); shape.lineTo(1.5,0); shape.lineTo(.45,.65); shape.lineTo(.45,.23); shape.lineTo(-1.5,.23); shape.closePath();
    for (const [x,z,angle] of [[-25,-7.8,0],[-11,-7.8,0],[4,-7.8,0],[16,-7.8,0],[27,-6,-Math.PI/2],[27,5,-Math.PI/2],[16,7.8,Math.PI],[2,7.8,Math.PI],[-13,7.8,Math.PI],[-26,7.8,Math.PI]]) {
      a.push(tint(new THREE.ShapeGeometry(shape).rotateX(-Math.PI/2).rotateY(angle).translate(x,.055,z),0xf0c84b));
    }
    scene.add(merged(a,MAT.matte,false));
  }

  /* ---------- labels ---------- */
  const v3 = new THREE.Vector3(); let W = 1000, H = 600;
  const labels = [];  // {el, pos:Vector3, off}
  function mk(cls, text, pos, onclick) { const el = document.createElement(onclick ? "button" : "div"); el.className = cls; if (onclick) { el.type = "button"; el.addEventListener("click", onclick); } el.innerHTML = text; labelRoot.appendChild(el); const o = { el, pos: pos.clone() }; labels.push(o); return o; }
  function place(o) { const el = o.el; if (o.hidden) { el.style.visibility = "hidden"; return; } v3.copy(o.pos).project(camera); if (v3.z > 1 || v3.z < -1 || Math.abs(v3.x) > 1.12 || Math.abs(v3.y) > 1.12) { el.style.visibility = "hidden"; return; } el.style.visibility = "visible"; el.style.transform = "translate(" + ((v3.x * 0.5 + 0.5) * W - el.offsetWidth / 2).toFixed(1) + "px," + ((-v3.y * 0.5 + 0.5) * H - el.offsetHeight / 2).toFixed(1) + "px)"; el.style.zIndex = String(Math.round((1 - v3.z) * 1000)); }
  const names = {};
  const NAMEPOS = { recv: [-33, 5.6, -11], ship: [-33, 5.6, 11], office: [27, 7.4, 0], p0: [-21, 4.4, -11], p1: [-7, 4.2, -11], p2: [9, 5.6, -11], p3: [18, 6.9, 11], p4: [-8, 4.7, 11], s0: [-28, 2.9, -11], s1: [-14, 2.9, -11], s2: [0, 2.9, -11], s3: [19, 2.9, -11], s4: [4, 2.9, 11], s5: [-22, 2.9, 11] };
  const NAMES = { recv: "Receiving", ship: "Shipping", office: "Production control", p0: "Tube cut", p1: "Tube bend", p2: "Weld", p3: "Powder coat", p4: "Assemble and pack", s0: "Tube store", s1: "After cut", s2: "After bend", s3: "After weld", s4: "After coat", s5: "Finished chairs" };
  Object.keys(NAMEPOS).forEach((k) => { const p = NAMEPOS[k]; const focus = /^p[0-4]$/.test(k) || ["recv","ship","office"].includes(k); names[k] = mk("vm-lbl vm-name" + (focus ? " vm-focus" : ""), (/^p[0-4]$/.test(k) ? (+k.slice(1)+1) + " · " : "") + NAMES[k], new THREE.Vector3(p[0], p[1], p[2]), focus ? () => goto(k) : null); if (focus) { names[k].el.setAttribute("aria-label","Focus on " + NAMES[k]); names[k].el.title = "Focus camera on " + NAMES[k]; } });
  const qtyLbl = []; for (let k = 0; k < 6; k++) { const p = NAMEPOS["s" + k]; qtyLbl.push(mk("vm-lbl vm-qty", "", new THREE.Vector3(p[0], p[1] - 1.5, p[2]))); }
  const dataLbl = []; for (let i = 0; i < 5; i++) { const p = NAMEPOS["p" + i]; dataLbl.push(mk("vm-lbl vm-data", "", new THREE.Vector3(p[0], p[1] - 1.0, p[2]))); }
  const hotLbl = {}; // hotspots, built on demand


  /* ---------- depth cues: contact shadows under machines and stock, warm task-light pools, racking on the back wall ---------- */
  { const mkTex = (inner, outer) => { const c = document.createElement("canvas"); c.width = c.height = 128; const g = c.getContext("2d"), r = g.createRadialGradient(64, 64, 6, 64, 64, 62); r.addColorStop(0, inner); r.addColorStop(1, outer); g.fillStyle = r; g.fillRect(0, 0, 128, 128); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; };
    const aoM = new THREE.MeshBasicMaterial({ map: mkTex("rgba(10,12,14,.55)", "rgba(10,12,14,0)"), transparent: true, depthWrite: false });
    const poolM = new THREE.MeshBasicMaterial({ map: mkTex("rgba(255,226,170,.30)", "rgba(255,226,170,0)"), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending });
    const decal = (m, x, z, w, d, y, ro) => { const q = new THREE.Mesh(new THREE.PlaneGeometry(w, d), m); q.rotation.x = -Math.PI / 2; q.position.set(x, y, z); q.renderOrder = ro; scene.add(q); };
    const fp = [["p0", 10, 5], ["p1", 9, 5], ["p2", 13, 9], ["p3", 26, 7], ["p4", 18, 6]];
    fp.forEach(([k, w, d]) => { const p = POS[k]; decal(aoM, p[0] + (k === "p3" ? -1 : 0), p[1], w, d, 0.016, 1); decal(poolM, p[0] + (k === "p3" ? -1 : 0), p[1], w * 1.9, d * 2.1, 0.03, 2); });
    for (let k = 0; k < 6; k++) { const p = POS["s" + k]; decal(aoM, p[0], p[1], 11, 8, 0.016, 1); }
    for (const x of [-30, -15, 0, 15, 30]) for (const z of [-18, 18]) decal(aoM, x, z, 2.4, 2.4, 0.016, 1);
    // racking along the back wall with boxes and pallets
    const RK = [], BX = [], pal = [0xc9a468, 0x6f8fb0, 0xb8905a, 0x8a9a6a, 0xcf6a4a];
    [[-31, 4], [-17, 3], [-3, 4], [13, 4], [29, 3]].forEach(([x0, bays]) => { for (let b = 0; b <= bays; b++) for (const dz of [-0.55, 0.55]) box(RK, 0.1, 4.6, 0.1, x0 + b * 2.4, 2.3, -18.5 + dz, 0x2f5d8c);
      for (let lv = 0; lv < 3; lv++) for (const dz of [-0.55, 0.55]) box(RK, bays * 2.4, 0.1, 0.1, x0 + bays * 1.2, 0.5 + lv * 1.45, -18.5 + dz, 0xe07a1f);
      for (let b = 0; b < bays; b++) for (let lv = 0; lv < 3; lv++) { box(RK, 2.2, 0.12, 1.1, x0 + b * 2.4 + 1.2, 0.56 + lv * 1.45, -18.5, COL.wood); if ((b * 3 + lv + Math.round(x0)) % 4 !== 3) { const c = pal[(b + lv * 2 + Math.round(x0 / 7) + 20) % 5]; box(BX, 1.9, 0.85, 0.95, x0 + b * 2.4 + 1.2, 1.05 + lv * 1.45, -18.5, c); box(BX, 1.92, 0.07, 0.97, x0 + b * 2.4 + 1.2, 1.2 + lv * 1.45, -18.5, 0xd9c28f); } } });
    scene.add(merged(RK, MAT.metal)); scene.add(merged(BX, MAT.matte));
    // aisle furniture: gemba board, bins, parts carts, safety station
    const AF = [];
    box(AF, 2.4, 1.5, 0.08, -26, 1.7, 6.4, 0xe9e6df); box(AF, 0.1, 1.2, 0.1, -27, 0.6, 6.4, 0x59626a); box(AF, 0.1, 1.2, 0.1, -25, 0.6, 6.4, 0x59626a); box(AF, 2.2, 0.1, 0.1, -26, 2.35, 6.4, 0x2f8f5a);
    for (const [bx, bz, c] of [[-33, 6.6, 0x2f8f5a], [-32.3, 6.6, 0xc0392b], [-31.6, 6.6, 0x2f5d8c]]) { cyl(AF, 0.28, 0.24, 0.8, bx, 0.4, bz, c, 0, 0, 14); }
    for (const [cx, cz] of [[-8, 5.6], [24, -5.8], [10, 5.8]]) { box(AF, 1.3, 0.08, 0.8, cx, 0.4, cz, 0x59626a); box(AF, 1.3, 0.08, 0.8, cx, 0.9, cz, 0x59626a); for (const dx of [-0.6, 0.6]) for (const dz of [-0.35, 0.35]) box(AF, 0.05, 1.0, 0.05, cx + dx, 0.5, cz + dz, 0x8e9498); box(AF, 0.5, 0.3, 0.4, cx - 0.3, 1.1, cz, 0x6f8fb0); box(AF, 0.4, 0.25, 0.4, cx + 0.3, 0.57, cz, 0xcf6a4a); }
    box(AF, 0.8, 1.6, 0.4, 35.5, 0.8, 6.0, 0x2f8f5a); box(AF, 0.5, 0.5, 0.05, 35.5, 1.3, 5.78, 0xf2f2f2); box(AF, 0.3, 0.1, 0.05, 35.5, 1.3, 5.77, 0x2f8f5a);
    scene.add(merged(AF, MAT.plastic));
  }

  /* ---------- fleet: trucks that arrive, dock and leave; forklifts that carry; people who walk the aisles ---------- */
  const dockR = fleet.addDock({ name: "Receiving", wallX: -38.6, zd: -11, k: -1, mode: "unload", cab: 0x2f5d8c, logo: "TUBE MILL", logoBg: "#eceae4", logoFg: "#2f5d8c", palletGeo: packetGeos[0], palletMat: MAT.matte, trips: 3, target: [-30.6, -11], park: [-34.6, -6.0], parkHeading: Math.PI / 2, fkColor: 0xe5a62a, vest: 0xf08c28 });
  const dockS = fleet.addDock({ name: "Shipping", wallX: -38.6, zd: 11, k: 1, mode: "load", cab: 0xc0392b, logo: "NORTHLINE", logoBg: "#eceae4", logoFg: "#c0392b", palletGeo: packetGeos[5], palletMat: MAT.matte, trips: 3, target: [-25.6, 11], park: [-34.6, 15.5], parkHeading: Math.PI / 2, fkColor: 0xd8d8d2, vest: 0x2f8f5a });
  fleet.addWalker({ pts: [[-31, -1.8], [-12, -2.2], [8, -1.6], [24, -2.0]], speed: 1.15, vest: 0xe5b83a, shirt: 0xf3f3f0, hat: 0xffffff, phase: 0.1 });
  fleet.addWalker({ pts: [[23, 2.2], [6, 1.8], [-14, 2.3], [-31, 1.9]], speed: 1.0, vest: 0x3a7bd5, shirt: 0xdadfe4, hat: 0xf0c431, phase: 0.2 });
  { // yard: lamp posts, bollards at each door, stacked containers, guard hut, fence
    const L = [], M = [], cols = [0x2f5d8c, 0xb5472f, 0x4e7d57, 0xc9a13a];
    for (const z of [-30, 0, 30]) { box(L, 0.2, 9, 0.2, -52, 4.5 + YARD, z, 0x59626a); box(L, 1.6, 0.18, 0.5, -51.2, 9.0 + YARD, z, 0x59626a); box(L, 1.2, 0.08, 0.35, -51.2, 8.88 + YARD, z, 0xfff1c9); }
    for (const zz of [-11, 11]) for (const dz of [-3.4, 3.4]) { cyl(L, 0.13, 0.13, 1.1, -39.6, 0.55 + YARD, zz + dz, 0xe5b83a, 0, 0, 10); }
    for (let i = 0; i < 6; i++) { const x = -96 + (i % 3) * 6.6, z = -46 + Math.floor(i / 3) * 2.6, c = cols[i % 4]; box(M, 6.1, 2.6, 2.44, x, 1.3 + YARD, z, c); for (let r = 0; r < 12; r++) box(M, 0.06, 2.5, 2.5, x - 3 + r * 0.55, 1.3 + YARD, z, (c >> 1) & 0x7f7f7f); if (i > 2) box(M, 6.1, 2.6, 2.44, x, 3.9 + YARD, z, cols[(i + 1) % 4]); }
    box(L, 3.6, 2.6, 2.6, -48, 1.3 + YARD, 44, 0xd9d6cc); box(L, 3.8, 0.2, 2.8, -48, 2.7 + YARD, 44, 0x6d757b); box(L, 0.05, 1.0, 1.6, -46.2, 1.7 + YARD, 44, 0x9fd0ff);
    for (let z = -60; z <= 60; z += 3) if (Math.abs(z) > 24 || z % 6 === 0) { box(L, 0.1, 1.9, 0.1, -101, 0.95 + YARD, z, 0x59626a); }
    box(L, 0.04, 0.04, 120, -101, 1.6 + YARD, 0, 0x8e9498); box(L, 0.04, 0.04, 120, -101, 0.7 + YARD, 0, 0x8e9498);
    scene.add(merged(L, MAT.metal)); scene.add(merged(M, MAT.matte));
    // road and lane marks on the yard
    const R = []; for (let z = -70; z < 70; z += 5) { box(R, 0.16, 0.02, 2.4, -64.2, YARD + 0.02, z, 0xf2f2f2); } box(R, 0.2, 0.02, 140, -58.2, YARD + 0.02, 0, COL.yellow); box(R, 0.2, 0.02, 140, -70.2, YARD + 0.02, 0, COL.yellow);
    scene.add(merged(R, MAT.matte, false));
  }
  const haulers = [[-18, -5.5], [12, -5.5], [-14, 6.6]].map((h, n) => fleet.addHauler({ home: h, heading: 0, color: [0xe5a62a, 0xd9d9d3, 0xe5a62a][n], vest: [0xf08c28, 0x3a7bd5, 0xf08c28][n], palletGeo: packetGeos[1], palletMat: MAT.matte }));
  const FLOWMAP = [0, 0, 1, 1, 2];
  const dockLbl = [dockR, dockS].map((D, i) => { const o = mk("vm-lbl vm-name vm-trucklbl", "", new THREE.Vector3(-45, 4.9, D.c.zd)); o.hidden = true; return o; });
  const noteLbl = mk("vm-lbl vm-note", "", new THREE.Vector3(0, 0, 0)); noteLbl.hidden = true;

  const inset = { left: 0, bottom: 0 };
  function resize() { W = stage.clientWidth || 1000; H = stage.clientHeight || 600; renderer.setPixelRatio(pr); renderer.setSize(W, H, false); canvas.style.width = "100%"; canvas.style.height = "100%"; camera.aspect = W / H; camera.fov = W / H < 1 ? 62 : 36; if (inset.left || inset.bottom) camera.setViewOffset(W, H, -inset.left / 2, inset.bottom / 2, W, H); else camera.clearViewOffset(); camera.updateProjectionMatrix(); renderer.shadowMap.needsUpdate = true; }
  VMV.setInset = function (l, b) { inset.left = l; inset.bottom = b; resize(); };
  resize();
  if (window.ResizeObserver) new ResizeObserver(resize).observe(stage);
  let tween = null;
  function goto(name) { let p = CAM[name]; if (!p) return; if (name === "all" && camera.aspect < 1) p = { p: [3, 70, 90], t: [0, 0, 1] }; if (reducedMotion) { camera.position.set(...p.p); controls.target.set(...p.t); tween = null; controls.update(); } else tween = { t: 0, started: performance.now(), p0: camera.position.clone(), t0: controls.target.clone(), p1: new THREE.Vector3(...p.p), t1: new THREE.Vector3(...p.t) }; }

  /* ---------- state from the game ---------- */
  const S = { every: 5, shipEvery: 1, lastDay: -1, runAt: -1e9, links: null, qty: [2100, 1500, 2100, 1000, 900, 1600], ops: [1, 2, 3, 2, 4], run: null, rate: [1, 1, 1, 1, 1], status: ["g", "g", "g", "g", "g"], paceIdx: null, level: false };
  VMV.setState = function (st, qty) {
    const sig = st.links.map((l) => l.type).join(",");
    if (S.sig !== sig) { S.sig = sig; rebuildZones(st.links); }
    S.links = st.links; S.ops = st.procs.map((p) => p.ops); S.every = Math.max(1, Math.round((st.supplier && st.supplier.every) || 5)); S.shipEvery = Math.max(1, Math.round(st.shipEvery || 1));
    const key = S.ops.join(","); if (S.opsKey !== key) { S.opsKey = key; setPeople(S.ops); }
    S.paceIdx = st.control.mode === "mrp" ? null : st.control.pace; S.level = st.level;
    VMV.setStock(qty || st.stocks);
  };
  VMV.setStock = function (qty) {
    S.qty = qty.slice(); const over = placePallets(S.qty, S.links || [{ type: "push" }, { type: "push" }, { type: "push" }, { type: "push" }, { type: "push" }, { type: "push" }]);
    for (let k = 0; k < 6; k++) { const el = qtyLbl[k].el, q = Math.round(S.qty[k]); el.textContent = q.toLocaleString("en-US") + " chairs"; if (over[k] > 0) el.textContent += " (" + Math.round(S.qty[k] / 100) + " pallets, not all drawn)"; }
  };
  VMV.setRun = function (o) {
    S.rate = o.rate || S.rate; S.status = o.status || S.status; S.runAt = performance.now();
    if (o.day == null) return;
    const d = o.day, fwd = o.playing && (d === S.lastDay + 1 || (d === 0 && S.lastDay !== 0));
    fleet.ts = Math.min(8, Math.max(3, 3 * (o.speed || 1)));
    if (d !== S.lastDay) {
      S.lastDay = d; const nx = (n) => (d % n === 0 ? d : (Math.floor(d / n) + 1) * n) + 1;
      dockLbl[0].el.textContent = "Tube truck every " + (S.every === 1 ? "day" : S.every + " days") + " \u00b7 next: day " + nx(S.every);
      dockLbl[1].el.textContent = "Truck leaves " + (S.shipEvery === 1 ? "every day" : "every " + S.shipEvery + " days") + " \u00b7 next: day " + nx(S.shipEvery);
      if (fwd) { if (d % S.every === 0) dockR.request(1); if (d % S.shipEvery === 0) dockS.request(1); }
    }
  };
  VMV.setMotion = function (on) { fleet.setMotion(on); VMV.motion = !!on; };
  VMV.motion = !reducedMotion; if (reducedMotion) fleet.setMotion(false);
  VMV.setDataLabels = function (arr) { for (let i = 0; i < 5; i++) { const o = dataLbl[i]; if (!arr || !arr[i]) { o.hidden = true; } else { o.hidden = false; o.el.innerHTML = arr[i]; } } };
  VMV.showQty = function (on) { qtyLbl.forEach((o, k) => { o.hidden = Array.isArray(on) ? !on[k] : !on; }); };
  VMV.showNames = function (on) { Object.keys(names).forEach((k) => { names[k].hidden = !on; }); };
  VMV.setHot = function (list, onpick) { // [{id, text, done, active}]
    Object.keys(hotLbl).forEach((k) => { hotLbl[k].el.remove(); labels.splice(labels.indexOf(hotLbl[k]), 1); delete hotLbl[k]; });
    (list || []).forEach((h, i) => { const p = NAMEPOS[h.at], pos = new THREE.Vector3(p[0], p[1] + 1.3, p[2]); const o = mk("vm-lbl vm-hot" + (h.done ? " done" : "") + (h.active ? " now" : ""), h.done ? "&#10003;" : String(i + 1), pos, () => onpick && onpick(h.id)); o.el.setAttribute("aria-label", (h.done ? "Collected: " : "Collect: ") + h.text); hotLbl[h.id] = o; });
  };
  VMV.goto = goto; VMV.camera = camera; VMV.fleet = fleet;
  VMV.highlight = null;
  VMV.reset = function () { flowAcc.fill(0); };

  /* ---------- frame ---------- */
  const tmpV = new THREE.Vector3(); let clockT = performance.now(), frames = 0, acc = 0, shadowTick = 0, tclock = 0;
  const hookD = new THREE.Object3D();
  function frame(dtOverride) {
    const now = performance.now(), dt = dtOverride != null ? dtOverride : Math.min(0.1, (now - clockT) / 1000); clockT = now; tclock += dt; const tt = tclock;
    if (dtOverride == null) { frames++; acc += dt; if (acc > 1.5) { const fps = frames / acc; VMV.fps = fps; if (fps < 24 && pr > 0.7) { pr = Math.max(0.7, pr * 0.85); resize(); } else if (fps > (compact ? 27 : 52) && pr < MAXPR) { pr = Math.min(MAXPR, pr * 1.1); resize(); } frames = 0; acc = 0; } }
    if (tween) { tween.t = Math.min(1, dtOverride == null ? (now-tween.started)/1200 : tween.t + dt / 1.2); const k = ease(tween.t); camera.position.lerpVectors(tween.p0, tween.p1, k); controls.target.lerpVectors(tween.t0, tween.t1, k); if (tween.t >= 1) tween = null; }
    controls.target.clamp(clampT.min, clampT.max); controls.update();
    const rate = S.rate, st = S.status;
    // robot
    if (anim.arm) { const r = rate[2]; anim.arm.arm.rotation.y = Math.sin(tt * 1.3 * (0.2 + r)) * 0.9 * (r > 0.02 ? 1 : 0.05); anim.arm.j2.rotation.z = -0.4 + Math.sin(tt * 2.1 * (0.2 + r)) * 0.25 * (r > 0.02 ? 1 : 0); const on = r > 0.05 && Math.sin(tt * 18) > -0.2; anim.glow.intensity = on ? 18 : 0; anim.spark.visible = on; const a = anim.arm.arm.rotation.y; anim.spark.position.set(POS.p2[0] + Math.cos(-a) * 2.0, 0.9 + 1.7 - 0.55 - 0.3, POS.p2[1] + Math.sin(-a) * 2.0); anim.glow.position.copy(anim.spark.position); }
    anim.discs.forEach((d) => { d.rotation.y += dt * 25 * rate[0]; }); anim.rot.forEach((d) => { d.rotation.y += dt * 3 * rate[1]; });
    // hooks on the overhead rail
    if (anim.hooks) { const h = anim.hooks; h.t += dt * 0.9 * (0.05 + rate[3]); const len = h.x1 - h.x0, loop = 2 * len + 2 * 1.8; for (let i = 0; i < h.n; i++) { let u = (h.t * 2 + i * (loop / h.n)) % loop, x, z; if (u < len) { x = h.x1 - u; z = h.zA; } else if (u < len + 1.8) { x = h.x0; z = h.zA + (u - len); } else if (u < 2 * len + 1.8) { x = h.x0 + (u - len - 1.8); z = h.zB; } else { x = h.x1; z = h.zB - (u - 2 * len - 1.8); } hookD.position.set(x, h.y, z); hookD.rotation.set(0, 0, 0); hookD.scale.setScalar(z > POS.p3[1] ? 1 : 1); hookD.updateMatrix(); h.mesh.setMatrixAt(i, hookD.matrix); } h.mesh.instanceMatrix.needsUpdate = true; }
    // chairs on the assembly belt
    if (anim.belt) { const b = anim.belt; b.t += dt * 0.7 * (0.05 + rate[4]); const len = b.x0 - b.x1; for (let i = 0; i < b.n; i++) { const u = ((b.t + i / b.n) % 1); hookD.position.set(b.x0 - u * len, b.y, b.z); hookD.rotation.set(0, 0, 0); hookD.updateMatrix(); b.mesh.setMatrixAt(i, hookD.matrix); } b.mesh.instanceMatrix.needsUpdate = true; }
    // lamp towers
    procLamps.forEach((ls, i) => { const s = st[i]; ls[0].material.emissiveIntensity = s === "r" ? (Math.sin(tt * 7) > 0 ? 2.4 : 0.5) : 0.04; ls[1].material.emissiveIntensity = s === "a" ? (Math.sin(tt * 4) > 0 ? 2.2 : 0.4) : 0.04; ls[2].material.emissiveIntensity = s === "g" ? 1.4 : 0.04; });
    // people shift weight a little when the process runs
    peopleGroups.forEach((g, i) => (g.userData.w || []).forEach((w) => { w.active = rate[i] > 0.02 ? Math.min(1, 0.4 + rate[i]) : 0.05; }));
    // pallets moving along (a visible stream proportional to what each process produces)
    for (let i = 0; i < 5; i++) {
      flowAcc[i] = Math.min(1.5, flowAcc[i] + (S.rate[i] || 0) * dt * 0.12);
      if (flowAcc[i] >= 1 && S.rate[i] > 0.02 && fleet.motion) { const a = POS["p" + i], b = POS["s" + (i + 1)]; if (haulers[FLOWMAP[i]].haul([a[0], a[1] + (i < 3 ? 2.6 : -2.6)], [b[0], b[1]], packetGeos[i + 1])) flowAcc[i] -= 1; }
    }
    const inRun = (performance.now() - S.runAt) < 700;
    if (inRun !== S.inRun) { S.inRun = inRun; dockLbl.forEach((o) => { o.hidden = !inRun; }); if (!inRun) { fleet.ts = 1; S.lastDay = -1; } }
    if (!inRun && fleet.motion) { [dockR, dockS].forEach((D, i) => { D.amb = D.amb == null ? (i ? 22 : 3) : D.amb - dt; if (D.amb <= 0) { D.amb = 70; D.request(); } }); }
    fleet.update(dt);
    labels.forEach(place);
    if ((++shadowTick % (compact ? 6 : 4)) === 0) renderer.shadowMap.needsUpdate = true;
    if (!VMV.noRender) renderer.render(scene, camera);
  }
  VMV.frame = frame;
  const still = /[?&]still=1/.test(location.search);
  let onScreen = true, lastFrame = 0;
  if ("IntersectionObserver" in window) new IntersectionObserver(([e]) => { onScreen = e.isIntersecting; }).observe(stage);
  function loop(now) {
    const dock = document.getElementById("vm-dock"), mapOnly = dock && dock.dataset.view === "map" && dock.offsetParent !== null;
    if (!document.hidden && onScreen && !mapOnly && now-lastFrame >= (compact ? 1000/30-2 : 1000/60-2)) { lastFrame = now; frame(); }
    requestAnimationFrame(loop);
  }
  if (!still) requestAnimationFrame(loop); else { for (let i = 0; i < 10; i++) frame(0.1); }
  VMV.ready = true; return VMV;
};
document.dispatchEvent(new Event("vmv-ready"));
