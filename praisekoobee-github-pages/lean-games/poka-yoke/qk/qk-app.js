/* Poka-Yoke quick game: 3D scene and page logic. The scene draws what qk-engine.js already worked out. */
import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";

const E = window.QKE, $ = (id) => document.getElementById(id);
const REDUCED = matchMedia("(prefers-reduced-motion: reduce)").matches;
const ST_X = [-9, -3, 3, 9], X0 = -14.5, X1 = 14.5, BELT_Y = 1.05, SPEED = 3.4;
const SAVE = "qk-progress-v1";
const save = (() => { try { return JSON.parse(localStorage.getItem(SAVE)) || { stars: {}, best: {} }; } catch (e) { return { stars: {}, best: {} }; } })();
const persist = () => { try { localStorage.setItem(SAVE, JSON.stringify(save)); } catch (e) { } };

const U = { level: 0, picks: {}, res: null, seed: 1, t: 0, dur: 0, playing: false, speed: 1, done: false };

/* ---------- three.js setup ---------- */
const canvas = $("qk-canvas"), stage = $("qk-stage");
let renderer;
try { renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance" }); } catch (e) { stage.classList.add("nogl"); $("qk-nogl").hidden = false; }
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(38, 2, 0.1, 200);
let controls;
if (renderer) {
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 1.5)); renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05; renderer.outputColorSpace = THREE.SRGBColorSpace;
  const pm = new THREE.PMREMGenerator(renderer); scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture; scene.environmentIntensity = 0.55;
  controls = new OrbitControls(camera, canvas); controls.enableDamping = true; controls.maxPolarAngle = Math.PI * 0.47; controls.minDistance = 6; controls.maxDistance = 40; controls.screenSpacePanning = true;
}
const sun = new THREE.DirectionalLight(0xfff3e0, 2.1); sun.position.set(-10, 22, 14); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
Object.assign(sun.shadow.camera, { left: -22, right: 22, top: 14, bottom: -14, near: 1, far: 60 }); sun.shadow.bias = -0.0004; scene.add(sun, new THREE.HemisphereLight(0xdfeaf5, 0x8d8a84, 0.9));

const cache = {};
const mat = (c, r = 0.6, m = 0, o = {}) => { const k = [c, r, m, JSON.stringify(o)].join("|"); return cache[k] || (cache[k] = new THREE.MeshStandardMaterial(Object.assign({ color: c, roughness: r, metalness: m }, o))); };
const box = (p, w, h, d, x, y, z, m, cast = true) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); o.position.set(x, y, z); o.castShadow = cast; o.receiveShadow = true; p.add(o); return o; };
const cyl = (p, r, h, x, y, z, m, seg = 20, rz = 0) => { const o = new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, seg), m); o.position.set(x, y, z); o.rotation.z = rz; o.castShadow = true; o.receiveShadow = true; p.add(o); return o; };
function canvasTex(w, h, draw) { const c = document.createElement("canvas"); c.width = w; c.height = h; draw(c.getContext("2d"), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; }

/* ---------- scenes: one hall, three manufacturing settings ---------- */
const THEMES = {
  auto: { floor: "#c9ccce", wall: "#dfe5ea", band: "#244a73", accent: 0xe8b83a, product: "door", sign: "VEHICLE ASSEMBLY" },
  elec: { floor: "#cfd6dc", wall: "#eef2f5", band: "#0f6f7a", accent: 0x2fb3a3, product: "pcb", sign: "ELECTRONICS MANUFACTURING" },
  steel: { floor: "#bdbfc0", wall: "#d8d3c8", band: "#7a3b1d", accent: 0xe38b2c, product: "steel", sign: "STEEL COMPONENTS" }
};
let world = null, unitPool = [], devGroups = [], people = [], station = [], labels = [], lamp = {};

function floorTexture(col) { const t = canvasTex(1024, 1024, (g, w, h) => { g.fillStyle = col; g.fillRect(0, 0, w, h); for (let i = 0; i < 4000; i++) { g.fillStyle = "rgba(" + (i % 2 ? "255,255,255" : "0,0,0") + "," + (Math.random() * 0.05) + ")"; g.fillRect(Math.random() * w, Math.random() * h, 2, 2); } g.strokeStyle = "rgba(0,0,0,.14)"; g.lineWidth = 3; for (let i = 0; i <= 4; i++) { g.beginPath(); g.moveTo(i * w / 4, 0); g.lineTo(i * w / 4, h); g.stroke(); g.beginPath(); g.moveTo(0, i * h / 4); g.lineTo(w, i * h / 4); g.stroke(); } }); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(7, 3.5); return t; }

function person(parent, x, z, rot, vest) {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = rot; parent.add(g);
  const skin = mat(0xe3b999, 0.7), pants = mat(0x2d3a52, 0.8), vm = mat(vest, 0.7), white = mat(0xf4f2ee, 0.6);
  box(g, 0.28, 0.9, 0.3, -0.17, 0.45, 0, pants); box(g, 0.28, 0.9, 0.3, 0.17, 0.45, 0, pants);
  box(g, 0.78, 0.95, 0.42, 0, 1.35, 0, vm); box(g, 0.8, 0.5, 0.44, 0, 1.2, 0, white, false);
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.23, 20, 16), skin); head.position.set(0, 2.05, 0); head.castShadow = true; g.add(head);
  const hat = new THREE.Mesh(new THREE.SphereGeometry(0.27, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2), white); hat.position.set(0, 2.1, 0); hat.castShadow = true; g.add(hat);
  const armL = box(g, 0.16, 0.16, 0.8, -0.5, 1.55, -0.36, white), armR = box(g, 0.16, 0.16, 0.8, 0.5, 1.55, -0.36, white);
  g.userData = { armL, armR, ph: Math.random() * 6 }; return g;
}

function productMesh(kind) {
  const g = new THREE.Group();
  if (kind === "door") {
    box(g, 2.2, 0.16, 1.15, 0, 0.1, 0, mat(0x2d64a8, 0.35, 0.5)); box(g, 1.5, 0.05, 0.55, 0.25, 0.2, 0, mat(0xaec6d8, 0.15, 0.2)); box(g, 0.22, 0.06, 0.1, -0.7, 0.2, -0.38, mat(0xcfd3d6, 0.3, 0.8));
  } else if (kind === "pcb") {
    box(g, 1.7, 0.06, 1.1, 0, 0.06, 0, mat(0x1c7a47, 0.5, 0.1));
    for (let i = 0; i < 6; i++) box(g, 0.28, 0.1, 0.22, -0.55 + (i % 3) * 0.5, 0.14, -0.25 + Math.floor(i / 3) * 0.5, mat(0x1b1d22, 0.4, 0.3));
    box(g, 0.5, 0.04, 0.16, 0.5, 0.1, 0.3, mat(0xd6b24a, 0.3, 0.9));
  } else {
    box(g, 1.7, 0.18, 0.95, 0, 0.12, 0, mat(0x8a9097, 0.4, 0.85)); for (let i = 0; i < 4; i++) cyl(g, 0.07, 0.2, -0.6 + i * 0.4, 0.14, 0.28, mat(0x2a2d30, 0.6, 0.4), 14);
    box(g, 0.5, 0.2, 0.3, 0.3, 0.14, -0.2, mat(0x6e757c, 0.4, 0.85));
  }
  g.traverse((o) => { if (o.isMesh) { o.userData.baseColor = o.material.color.clone(); o.material = o.material.clone(); } });
  return g;
}

function buildWorld(kind) {
  if (world) { scene.remove(world); world.traverse((o) => { if (o.geometry) o.geometry.dispose(); }); }
  world = new THREE.Group(); scene.add(world); unitPool = []; devGroups = []; people = []; station = [];
  const T = THEMES[kind];
  scene.background = new THREE.Color(0xcfdcea); scene.fog = new THREE.Fog(0xcfdcea, 46, 90);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(90, 50), new THREE.MeshStandardMaterial({ map: floorTexture(T.floor), roughness: 0.55, metalness: 0.05 })); floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; world.add(floor);
  // work zone markings and walkway
  const paint = (w, d, x, z, c) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), new THREE.MeshBasicMaterial({ color: c })); m.rotation.x = -Math.PI / 2; m.position.set(x, 0.012, z); world.add(m); };
  paint(32, 0.14, 0, 4.4, 0xf2c23d); paint(32, 0.14, 0, -2.4, 0xf2c23d); paint(32, 1.1, 0, 7.5, 0x78b56e);
  // back wall with window band and sign
  const wallM = mat(T.wall, 0.9); box(world, 60, 9, 0.5, 0, 4.5, -12, wallM, false); box(world, 60, 1.2, 0.55, 0, 1.0, -12, mat(T.band, 0.7), false);
  for (let i = -5; i <= 5; i++) box(world, 3.6, 2.2, 0.1, i * 5.2, 5.6, -11.7, mat(0x9fc3e0, 0.1, 0.2, { emissive: 0x6d95b8, emissiveIntensity: 0.25 }), false);
  const sg = canvasTex(1024, 128, (g, w, h) => { g.fillStyle = "#" + new THREE.Color(T.band).getHexString(); g.fillRect(0, 0, w, h); g.fillStyle = "#fff"; g.font = "700 62px 'IBM Plex Sans',Arial,sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(T.sign, w / 2, h / 2 + 3); });
  const sp = new THREE.Mesh(new THREE.PlaneGeometry(10, 1.25), new THREE.MeshBasicMaterial({ map: sg })); sp.position.set(0, 7.9, -11.7); world.add(sp);
  // columns
  [-24, -12, 0, 12, 24].forEach((x) => { box(world, 0.7, 8.8, 0.7, x, 4.4, -9.8, mat(0x3a4e63, 0.5, 0.4)); box(world, 1.1, 0.5, 1.1, x, 0.25, -9.8, mat(0xf0c23a, 0.6)); });
  // racking in the back
  for (let i = 0; i < 7; i++) { const x = -18 + i * 6; box(world, 0.12, 4.4, 0.9, x, 2.2, -8.4, mat(0x2f6aa8, 0.5, 0.3)); box(world, 5.8, 0.12, 0.9, x + 3, 1.6, -8.4, mat(0xee8b2d, 0.5, 0.3)); box(world, 5.8, 0.12, 0.9, x + 3, 3.2, -8.4, mat(0xee8b2d, 0.5, 0.3));
    [1.75, 3.35].forEach((y) => { for (let j = 0; j < 3; j++) box(world, 1.2, 0.8, 0.7, x + 0.9 + j * 1.9, y + 0.4, -8.4, mat(j % 2 ? 0xc99a62 : 0xb9874e, 0.8)); }); }
  // belt
  const bm = mat(0x24282c, 0.7, 0.2); box(world, 31, 0.22, 1.5, 0, BELT_Y - 0.25, 0, bm); box(world, 31, 0.5, 0.12, 0, BELT_Y - 0.5, 0.78, mat(0x7d8790, 0.4, 0.8)); box(world, 31, 0.5, 0.12, 0, BELT_Y - 0.5, -0.78, mat(0x7d8790, 0.4, 0.8));
  for (let i = 0; i < 24; i++) box(world, 0.06, 0.02, 1.4, -14.2 + i * 1.24, BELT_Y - 0.13, 0, mat(0x3a3f44, 0.8), false);
  for (let x = -14; x <= 14; x += 4.7) box(world, 0.16, BELT_Y - 0.4, 0.16, x, (BELT_Y - 0.4) / 2, 0, mat(0x606a73, 0.5, 0.6));
  // stations: bench in front of the belt, operator behind it, facing the work
  ST_X.forEach((x, i) => {
    const g = new THREE.Group(); g.position.x = x; world.add(g); station.push(g);
    box(g, 2.8, 0.16, 1.2, 0, 0.98, 2.05, mat(0xe9e6df, 0.45, 0.2)); box(g, 2.6, 0.9, 1.0, 0, 0.5, 2.05, mat(0x6d7b88, 0.55, 0.4)); box(g, 2.8, 0.05, 0.05, 0, 1.08, 1.45, mat(T.accent, 0.5), false);
    box(g, 0.1, 2.6, 0.1, -1.2, 2.3, 2.5, mat(0x3a4e63, 0.5, 0.4)); box(g, 1.1, 0.08, 0.25, -0.95, 3.5, 2.4, mat(0xfafafa, 0.4, 0, { emissive: 0xffffee, emissiveIntensity: 0.6 }), false);
    const o = person(world, x, 3.35, 0, i % 2 ? 0xe8b83a : 0xe36a2c); people.push(o);
    // andon tower
    const tw = new THREE.Group(); tw.position.set(x + 1.7, 0, 1.2); world.add(tw); cyl(tw, 0.05, 1.8, 0, 0.9, 0, mat(0x3a3f44, 0.5, 0.6));
    const lg = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.17, 0.22, 16), new THREE.MeshStandardMaterial({ color: 0x1fa05a, emissive: 0x1fa05a, emissiveIntensity: 0.9 })); lg.position.set(0, 1.9, 0); tw.add(lg); station[i].userData.lamp = lg;
    if (i < 3) { /* machines by industry */ machineProp(kind, x, T); }
  });
  // final area: inspection bench, reject bin, truck
  const endg = new THREE.Group(); endg.position.set(9, 0, 0); world.add(endg);
  // shipping crate and truck
  const tr = new THREE.Group(); tr.position.set(19.5, 0, -1.2); world.add(tr); box(tr, 8, 3.2, 3.3, 3, 2.1, 0, mat(0xf2f2ef, 0.5, 0.1)); box(tr, 2, 2.4, 3, -2, 1.7, 0, mat(0x2d64a8, 0.4, 0.3)); [-2.4, 0.2, 3.8, 5.6].forEach((x) => cyl(tr, 0.62, 0.45, x, 0.62, 1.6, mat(0x1a1c1e, 0.9), 20, Math.PI / 2).rotation.x = Math.PI / 2);
  box(world, 3, 1.1, 2.2, 15.8, 0.55, 0, mat(0xb98a55, 0.85)); // crate stack at the end of the belt
  // reject bins at the stations (hidden until used)
  ST_X.forEach((x) => { const b = new THREE.Group(); b.position.set(x + 0.2, 0, -2.4); world.add(b); box(b, 1.3, 0.8, 0.9, 0, 0.4, 0, mat(0xb4352a, 0.6)); box(b, 1.1, 0.06, 0.7, 0, 0.82, 0, mat(0x2a1816, 0.9)); devGroups.push(b); b.visible = false; });
  // pool of product units
  for (let i = 0; i < 20; i++) { const m = productMesh(T.product); m.visible = false; world.add(m); unitPool.push(m); }
}

function machineProp(kind, x, T) {
  const g = new THREE.Group(); g.position.set(x, 0, -4.6); world.add(g);
  if (kind === "auto") { box(g, 3.2, 0.5, 2.2, 0, 0.25, 0, mat(0x9aa3ab, 0.5, 0.6)); cyl(g, 0.3, 3.6, 0, 1.9, 0, mat(0xe8b83a, 0.4, 0.3)); box(g, 0.34, 0.34, 2.8, 0, 3.7, 1.2, mat(0xe8b83a, 0.4, 0.3)); box(g, 0.5, 0.5, 0.6, 0, 3.7, 2.7, mat(0x2a2d30, 0.5, 0.6)); }
  else if (kind === "elec") { box(g, 3.4, 2.1, 2.2, 0, 1.05, 0, mat(0xf3f5f7, 0.35, 0.2)); box(g, 3.0, 0.9, 0.06, 0, 1.4, 1.12, mat(0x7fb6e0, 0.1, 0.1, { transparent: true, opacity: 0.65 }), false); box(g, 3.4, 0.25, 2.2, 0, 2.2, 0, mat(T.accent, 0.4)); box(g, 0.5, 0.3, 0.06, 1.2, 0.5, 1.12, mat(0x1b1d22, 0.4)); }
  else { box(g, 3.6, 2.6, 2.6, 0, 1.3, 0, mat(0xd8dadc, 0.4, 0.3)); box(g, 3.6, 0.35, 2.6, 0, 2.75, 0, mat(T.accent, 0.5, 0.2)); box(g, 1.8, 1.5, 0.06, -0.3, 1.5, 1.32, mat(0x8fb8d6, 0.1, 0.2, { transparent: true, opacity: 0.6 }), false); box(g, 0.7, 0.9, 0.5, 1.5, 1.4, 1.5, mat(0x23282d, 0.5, 0.4)); }
}

/* ---------- device models ---------- */
function makeDevice(id) {
  const g = new THREE.Group(); const yellow = mat(0xf0c23a, 0.45, 0.1), dark = mat(0x23282d, 0.5, 0.5), steel = mat(0xbfc7ce, 0.3, 0.9);
  if (id === "sign" || id === "checklist") { box(g, 0.08, 1.5, 0.08, 0, 0.75, 0, dark); const t = canvasTex(256, 192, (c, w, h) => { c.fillStyle = id === "sign" ? "#f0c23a" : "#fff"; c.fillRect(0, 0, w, h); c.fillStyle = "#222"; c.font = "700 34px Arial"; c.textAlign = "center"; if (id === "sign") { c.fillText("CHECK", w / 2, 70); c.fillText("DIRECTION", w / 2, 116); } else { c.font = "600 30px Arial"; ["☐ Part", "☐ Count", "☐ Sign off"].forEach((s, i) => c.fillText(s, w / 2, 56 + i * 44)); } }); const p = new THREE.Mesh(new THREE.BoxGeometry(1.3, 1, 0.06), new THREE.MeshStandardMaterial({ map: t, roughness: 0.6 })); p.position.set(0, 1.6, 0); p.castShadow = true; g.add(p); g.userData.y = 1.0; }
  else if (id === "keyed" || id === "recipe_fix") { box(g, 1.5, 0.18, 1.0, 0, 0.09, 0, yellow); box(g, 1.1, 0.12, 0.7, 0, 0.22, 0, dark); box(g, 0.2, 0.14, 0.16, -0.4, 0.3, 0, yellow); box(g, 0.3, 0.14, 0.4, 0.2, 0.3, 0.1, yellow); const ghost = box(g, 1.0, 0.1, 0.55, 0, 0.75, 0, mat(0xb8c0c8, 0.3, 0.9)); box(ghost, 0.18, 0.1, 0.18, 0.25, 0.1, 0, steel); g.userData.ghost = ghost; g.userData.y = 1.06; }
  else if (id === "tabsensor" || id === "weigh" && false) { box(g, 0.2, 1.2, 0.2, 0, 0.6, -0.95, dark); box(g, 0.2, 1.2, 0.2, 0, 0.6, 0.95, dark); box(g, 0.28, 0.2, 0.28, 0, 1.0, -0.95, mat(0x3a7bd5, 0.3, 0.3)); box(g, 0.28, 0.2, 0.28, 0, 1.0, 0.95, mat(0x3a7bd5, 0.3, 0.3)); const beam = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 1.9, 8), new THREE.MeshBasicMaterial({ color: 0xff3a2d })); beam.rotation.x = Math.PI / 2; beam.position.set(0, 1.0, 0); g.add(beam); g.userData.beam = beam; g.userData.y = BELT_Y - 0.3; }
  else if (id === "aoi" || id === "aoihi" || id === "vision") { box(g, 0.2, 2.3, 0.2, 0, 1.15, -1.0, dark); box(g, 0.2, 2.3, 0.2, 0, 1.15, 1.0, dark); box(g, 0.3, 0.3, 2.3, 0, 2.3, 0, dark); box(g, 0.5, 0.35, 0.5, 0, 2.0, 0, mat(0x2b3138, 0.3, 0.6)); cyl(g, 0.16, 0.2, 0, 1.75, 0, mat(0x1a1a1a, 0.2, 0.9)); const ring = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.04, 8, 24), new THREE.MeshBasicMaterial({ color: id === "aoihi" ? 0xff7a2d : 0x7fe3ff })); ring.rotation.x = Math.PI / 2; ring.position.set(0, 1.62, 0); g.add(ring); g.userData.beam = ring; g.userData.y = BELT_Y - 0.3; }
  else if (id === "barcode") { box(g, 0.2, 2.2, 0.2, 0, 1.1, -1.0, dark); box(g, 0.2, 2.2, 0.2, 0, 1.1, 1.0, dark); box(g, 0.3, 0.3, 2.3, 0, 2.2, 0, dark); box(g, 0.5, 0.35, 0.5, 0, 1.9, 0, mat(0x1d2c3c, 0.4, 0.5)); const l = new THREE.Mesh(new THREE.PlaneGeometry(0.02, 1.4), new THREE.MeshBasicMaterial({ color: 0x35ff77, side: THREE.DoubleSide })); l.position.set(0, 1.3, 0); l.rotation.set(0, Math.PI / 2, 0); g.add(l); l.scale.set(1, 1, 1); const l2 = new THREE.Mesh(new THREE.PlaneGeometry(1.8, 0.02), new THREE.MeshBasicMaterial({ color: 0x35ff77, side: THREE.DoubleSide })); l2.rotation.x = Math.PI / 2; l2.position.set(0, 1.4, 0); g.add(l2); g.userData.beam = l2; g.userData.y = BELT_Y - 0.3; }
  else if (id === "ptl") { box(g, 2.0, 0.12, 0.8, 0, 0.06, 0, dark); [0, 1, 2].forEach((i) => { box(g, 0.55, 0.45, 0.6, -0.65 + i * 0.65, 0.35, 0, mat(0xdfe5ea, 0.5)); const led = new THREE.Mesh(new THREE.SphereGeometry(0.07, 12, 10), new THREE.MeshBasicMaterial({ color: i === 1 ? 0x35ff77 : 0x555d63 })); led.position.set(-0.65 + i * 0.65, 0.64, 0.31); g.add(led); }); g.userData.y = 1.06; }
  else if (id === "weigh") { box(g, 1.3, 0.35, 1.0, 0, 0.18, 0, steel); box(g, 1.1, 0.06, 0.8, 0, 0.4, 0, dark); box(g, 0.5, 0.3, 0.06, 0.45, 0.65, -0.35, mat(0x0d1b14, 0.3)); box(g, 0.4, 0.14, 0.02, 0.45, 0.67, -0.32, new THREE.MeshBasicMaterial({ color: 0x35ff77 })); g.userData.y = 1.06; }
  else if (id === "recipe") { box(g, 0.1, 1.4, 0.1, 0, 0.7, 0, dark); box(g, 0.9, 0.7, 0.18, 0, 1.55, 0, mat(0x2b3a4a, 0.4, 0.4)); box(g, 0.6, 0.36, 0.02, 0, 1.6, 0.1, new THREE.MeshBasicMaterial({ color: 0x35c0ff })); cyl(g, 0.09, 0.06, 0.3, 1.32, 0.12, mat(0xd6b24a, 0.3, 0.9), 12).rotation.x = Math.PI / 2; g.userData.y = 0; }
  else if (id === "alarm") { box(g, 0.1, 1.5, 0.1, 0, 0.75, 0, dark); const l = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.3, 16), new THREE.MeshStandardMaterial({ color: 0xff3a2d, emissive: 0xff3a2d, emissiveIntensity: 0.9 })); l.position.set(0, 1.65, 0); g.add(l); g.userData.beam = l; g.userData.y = 0; }
  else if (id === "auto") { box(g, 2.2, 0.15, 0.3, 0, 1.0, -0.9, steel); const arm = box(g, 1.4, 0.15, 0.2, -0.3, 1.2, -0.7, mat(0xe8b83a, 0.4)); g.userData.arm = arm; box(g, 1.3, 0.9, 1.0, 0, 0.45, -1.5, mat(0xb4352a, 0.5)); box(g, 1.2, 0.05, 0.9, 0, 0.92, -1.5, mat(0x2a1816, 0.9)); g.userData.y = 0; }
  else if (id === "manual") { box(g, 1.3, 0.9, 1.0, 0, 0.45, -1.5, mat(0xb4352a, 0.5)); box(g, 1.2, 0.05, 0.9, 0, 0.92, -1.5, mat(0x2a1816, 0.9)); g.userData.y = 0; }
  g.traverse((o) => { if (o.isMesh) { o.castShadow = true; } });
  return g;
}
const installed = [], DEVSCALE = 1.45;
function clearDevices() { installed.forEach((d) => { scene.remove(d.group); }); installed.length = 0; }
function placeDevice(slot, id) {
  const lv = E.LEVELS[U.level], mk = lv.mistakes.find((m) => m.id === slot.mistake), stn = (slot.station || (mk ? mk.st : 1)) - 1;
  const g = makeDevice(id); const x = ST_X[stn] + (slot.contain ? 1.8 : 0);
  const low = ["keyed", "ptl", "weigh"].indexOf(id) >= 0;
  g.position.set(x, g.userData.y != null ? g.userData.y : 0, low ? 1.9 : (["sign", "checklist"].indexOf(id) >= 0 ? 1.3 : (["recipe", "alarm"].indexOf(id) >= 0 ? 1.4 : (["manual"].indexOf(id) >= 0 ? 0 : 0))));
  if (["sign", "checklist"].indexOf(id) >= 0) g.position.set(x - 0.9, 1.06, 1.9);
  if (["recipe", "alarm"].indexOf(id) >= 0) g.position.set(x + 1.2, 0, 1.1);
  if (["tabsensor", "aoi", "aoihi", "vision", "barcode"].indexOf(id) >= 0) g.position.set(x + 0.9, 0, 0);
  if (["auto", "manual"].indexOf(id) >= 0) g.position.set(x, 0, 0);
  g.scale.setScalar(0.01); scene.add(g); installed.push({ group: g, id, slot, stn, born: performance.now() });
  return g;
}

/* ---------- camera ---------- */
function frame() {
  const w = stage.clientWidth, h = stage.clientHeight; if (!w || !h) return; const a = w / h, lv = E.LEVELS[U.level] || E.LEVELS[0];
  if (renderer) renderer.setSize(w, h, false); camera.aspect = a; camera.updateProjectionMatrix();
  const half = (lv.view || 15) * (a < 1 ? 1.0 : 1), tanH = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * a;
  const dist = Math.max(11, half / tanH), tgt = new THREE.Vector3(lv.cx != null ? lv.cx : 1.2, 1.3, 0.9);
  const pos = new THREE.Vector3(tgt.x, 3.8 + dist * 0.3, tgt.z + dist * 0.95);
  if (controls) { controls.target.copy(tgt); camera.position.copy(pos); controls.update(); } else { camera.position.copy(pos); camera.lookAt(tgt); }
}
addEventListener("resize", () => frame()); if (window.ResizeObserver) new ResizeObserver(() => frame()).observe(stage);

/* ---------- labels over the scene ---------- */
const lblLayer = $("qk-labels");
function floatLabel(text, kind, worldPos) { const el = document.createElement("div"); el.className = "qk-f " + kind; el.textContent = text; lblLayer.appendChild(el); labels.push({ el, pos: worldPos.clone(), born: performance.now(), life: 1900 }); if (labels.length > 18) { const o = labels.shift(); o.el.remove(); } }
const tmp = new THREE.Vector3();
function updateLabels(now) {
  const w = stage.clientWidth, h = stage.clientHeight;
  for (let i = labels.length - 1; i >= 0; i--) { const l = labels[i], age = (now - l.born) / l.life; if (age > 1) { l.el.remove(); labels.splice(i, 1); continue; } tmp.copy(l.pos); tmp.y += age * 0.9; tmp.project(camera); l.el.style.transform = "translate(" + Math.max(70, Math.min(w - 70, (tmp.x * 0.5 + 0.5) * w)) + "px," + ((-tmp.y * 0.5 + 0.5) * h) + "px) translate(-50%,-100%)"; l.el.style.opacity = age < 0.8 ? 1 : (1 - age) / 0.2; }
  stNames.forEach((n) => { tmp.set(n.x, 3.4, 2.6); tmp.project(camera); n.el.style.transform = "translate(" + ((tmp.x * 0.5 + 0.5) * w) + "px," + ((-tmp.y * 0.5 + 0.5) * h) + "px) translate(-50%,-100%)"; });
  devTags.forEach((n) => { if (!n.g.parent) return; tmp.set(n.g.position.x, n.g.position.y + 2.7, n.g.position.z); tmp.project(camera); n.el.style.transform = "translate(" + ((tmp.x * 0.5 + 0.5) * w) + "px," + ((-tmp.y * 0.5 + 0.5) * h) + "px) translate(-50%,-100%)"; });
}
const stNames = [], devTags = [];
function setStationNames(lv) {
  stNames.forEach((n) => n.el.remove()); stNames.length = 0; const names = lv.stations || ["Load", "Process", "Check", "Final inspection"];
  names.forEach((n, i) => { const el = document.createElement("div"); el.className = "qk-st"; el.textContent = (i + 1) + " " + n; lblLayer.appendChild(el); stNames.push({ el, x: ST_X[i] }); });
}
function setDevTags() {
  devTags.forEach((n) => n.el.remove()); devTags.length = 0;
  installed.forEach((d) => { const dv = d.slot.contain ? E.CONTAIN[d.id] : E.DEVICES[d.id]; const el = document.createElement("div"); el.className = "qk-dt"; el.textContent = dv.name; lblLayer.appendChild(el); devTags.push({ el, g: d.group }); });
}

/* ---------- replay timeline ---------- */
let TL = null;
function timeline(res) {
  const lv = E.LEVELS[U.level], n = res.level && lv.units, tin = (u) => 0.8 + u * (REDUCED ? 0.07 : 0.115), xs = (k) => ST_X[k - 1];
  const tAt = (u, x) => tin(u) + (x - X0) / SPEED;
  const ev = res.events.map((e) => {
    const mk = lv.mistakes.find((m) => m.id === e.m), slot = lv.slots.find((s) => s.mistake === e.m), dst = slot ? (slot.station || mk.st) : mk.st;
    let st = mk.st, t, kind = e.type;
    if (e.type === "prevented" || e.type === "warned") { st = dst; t = tAt(e.u, xs(dst)) - 0.05; }
    else if (e.type === "caughtStation") { st = dst; t = tAt(e.u, xs(dst)) + 0.2; }
    else if (e.type === "falseAlarm") { st = dst; t = tAt(e.u, xs(dst)); }
    else if (e.type === "caughtEnd") { st = 4; t = tAt(e.u, xs(4)) + 0.2; }
    else { st = 5; t = tAt(e.u, X1 - 1.2); }
    return { u: e.u, m: e.m, type: kind, st, t, flagged: e.flagged, mkSt: mk.st, tm: tAt(e.u, xs(mk.st)) };
  });
  ev.sort((a, b) => a.t - b.t);
  const made = res.events.filter((e) => e.type !== "falseAlarm").map((e) => { const mk = lv.mistakes.find((m) => m.id === e.m); return { u: e.u, name: mk.name, st: mk.st, t: tAt(e.u, xs(mk.st)) - 0.35 }; }).sort((a, b) => a.t - b.t);
  const dur = tin(lv.units - 1) + (X1 - X0) / SPEED + 1.2;
  return { ev, made, dur, tin, tAt };
}
function counts(t) { const c = { prevented: 0, caught: 0, escaped: 0, falseAlarms: 0, made: 0 }; if (!TL) return c; TL.ev.forEach((e) => { if (e.t <= t) { if (e.type === "prevented" || e.type === "warned") c.prevented++; else if (e.type === "caughtStation" || e.type === "caughtEnd") c.caught++; else if (e.type === "escaped") c.escaped++; else if (e.type === "falseAlarm") c.falseAlarms++; } if (e.type !== "falseAlarm" && e.tm <= t) c.made++; }); return c; }

const firedKeys = new Set();
function fireEvents(t0, t1) {
  if (!TL) return; TL.made.forEach((m, i) => { const k = "m" + i; if (m.t > t0 && m.t <= t1 && !firedKeys.has(k)) { firedKeys.add(k); floatLabel("Mistake: " + m.name, "bad", new THREE.Vector3(ST_X[m.st - 1], 3.5, 0.3)); } });
  TL.ev.forEach((e, i) => {
    if (e.t > t0 && e.t <= t1 && !firedKeys.has(i)) {
      firedKeys.add(i); const x = e.st === 5 ? X1 - 1.8 : ST_X[e.st - 1], pos = new THREE.Vector3(x, 2.6, 0.2);
      const inst = installed.find((d) => !d.slot.contain && d.slot.mistake === e.m);
      if (e.type === "prevented") { floatLabel("Blocked: cannot go in wrong", "ok", pos); if (inst && inst.group.userData.ghost) inst.group.userData.bounce = performance.now(); }
      else if (e.type === "warned") floatLabel("Warning heeded", "ok", pos);
      else if (e.type === "caughtStation") { floatLabel("Caught at the station", "warn", pos); if (inst) inst.group.userData.flash = performance.now(); }
      else if (e.type === "caughtEnd") floatLabel("Caught at final inspection", "warn", pos);
      else if (e.type === "escaped") floatLabel("Reached the customer", "bad", pos);
      else if (e.type === "falseAlarm") { floatLabel("False alarm: line stops", "warn", pos); const lp = station[Math.min(3, e.st - 1)].userData.lamp; lp.userData.flashUntil = performance.now() + 900; }
    }
  });
}

/* ---------- per-frame drawing ---------- */
function unitFor(u) { return unitPool[u % unitPool.length]; }
const redC = new THREE.Color(0xd9402e), amberC = new THREE.Color(0xe8a21a);
function drawUnits(t) {
  const lv = E.LEVELS[U.level]; unitPool.forEach((m) => { m.visible = false; });
  if (!U.res) return;
  const byUnit = {}; TL.ev.forEach((e) => { (byUnit[e.u] = byUnit[e.u] || []).push(e); });
  const first = Math.max(0, Math.floor((t - 0.8 - (X1 - X0) / SPEED - 1) / (REDUCED ? 0.07 : 0.115))), last = Math.min(lv.units - 1, Math.floor((t - 0.8) / (REDUCED ? 0.07 : 0.115)) + 1);
  for (let u = first; u <= last; u++) {
    const m = unitFor(u); const x = X0 + (t - TL.tin(u)) * SPEED; if (x < X0 - 0.5 || x > X1 + 0.5) continue;
    let y = BELT_Y - 0.05, z = 0, s = 1, tint = null, hide = false; const evs = byUnit[u] || [];
    evs.forEach((e) => {
      if (e.type === "falseAlarm") return;
      if (e.type !== "prevented" && e.type !== "warned" && x > ST_X[e.mkSt - 1] + 0.3) tint = tint || redC;
      if (e.type === "caughtStation" || e.type === "caughtEnd") { const dt = t - e.t; if (dt > 0) { tint = amberC; const p = Math.min(1, dt / 0.8); y += Math.sin(p * Math.PI) * 1.2 - p * 0.7; z -= p * 3.0; s = 1 - p * 0.45; if (dt > 1.1) hide = true; } }
    });
    m.visible = !hide; m.position.set(x, y, z); m.scale.setScalar(s);
    m.traverse((o) => { if (o.isMesh && o.userData.baseColor) { const base = o.userData.baseColor; if (tint) o.material.color.copy(base).lerp(tint, 0.62); else o.material.color.copy(base); } });
  }
}
function animateRest(now, dt) {
  people.forEach((p, i) => { const k = Math.sin(now / 420 + p.userData.ph) * 0.16; p.userData.armL.position.z = -0.36 + k * 0.5; p.userData.armR.position.z = -0.36 - k * 0.5; p.position.y = Math.abs(Math.sin(now / 840 + i)) * 0.01; });
  station.forEach((g) => { const lp = g.userData.lamp; if (lp) { const on = lp.userData.flashUntil && now < lp.userData.flashUntil; lp.material.color.setHex(on ? 0xe8a21a : 0x1fa05a); lp.material.emissive.setHex(on ? 0xe8a21a : 0x1fa05a); } });
  installed.forEach((d) => { const g = d.group; const a = Math.min(1, (now - d.born) / 380), e = 1 - Math.pow(1 - a, 3); g.scale.setScalar(Math.max(0.01, e * DEVSCALE * (1 + Math.sin(a * Math.PI) * 0.12)));
    if (g.userData.ghost) { const b = g.userData.bounce ? (now - g.userData.bounce) / 700 : 2; const gh = g.userData.ghost; if (b < 1) { gh.position.y = 0.75 - Math.sin(Math.min(1, b * 2) * Math.PI) * 0.4 + (b > 0.5 ? (b - 0.5) * 0.5 : 0); gh.position.x = Math.sin(b * Math.PI * 3) * 0.12 * (1 - b); gh.material.color.setHex(0xe8a21a); } else { gh.position.y = 0.75 + Math.sin(now / 600) * 0.03; gh.position.x = 0; gh.material.color.setHex(0xb8c0c8); } }
    if (g.userData.beam) { const f = g.userData.flash ? (now - g.userData.flash) / 600 : 2; const b = g.userData.beam; if (b.material && b.material.color) b.material.color.setHex(f < 1 ? 0xffb020 : (d.id === "aoihi" ? 0xff7a2d : (d.id === "tabsensor" || d.id === "alarm" ? 0xff3a2d : 0x7fe3ff))); if (d.id === "barcode") b.position.z = Math.sin(now / 260) * 0.7; } });
}

let last = performance.now(), lastT = 0;
function loop(now) {
  requestAnimationFrame(loop); const dt = Math.min(0.1, (now - last) / 1000); last = now;
  if (U.playing && U.res) { lastT = U.t; U.t += dt * U.speed; if (U.t >= U.dur) { U.t = U.dur; U.playing = false; finish(); } fireEvents(lastT, U.t); }
  animateRest(now, dt); if (U.res) drawUnits(U.t); else idleUnits(now);
  if (renderer) { if (controls) controls.update(); renderer.render(scene, camera); }
  updateLabels(now); if (U.res) updateScore(U.t);
}
function idleUnits(now) { unitPool.forEach((m) => { m.visible = false; }); const T = (now / 1000) * SPEED * 0.6; for (let i = 0; i < 6; i++) { const m = unitPool[i]; const x = X0 + (((T + i * 5.2) % 29)); m.visible = true; m.position.set(x, BELT_Y - 0.05, 0); m.scale.setScalar(1); m.traverse((o) => { if (o.isMesh && o.userData.baseColor) o.material.color.copy(o.userData.baseColor); }); } }

/* ---------- page logic ---------- */
const bar = (label, v, tot, cls) => '<div class="qk-bar"><span class="qk-bl">' + label + '</span><span class="qk-bt"><i class="' + cls + '" style="width:' + (tot ? Math.round(v / tot * 100) : 0) + '%"></i></span><b>' + v + "</b></div>";
function updateScore(t) { const c = counts(t); $("qk-n-prev").textContent = c.prevented; $("qk-n-caught").textContent = c.caught; $("qk-n-esc").textContent = c.escaped; $("qk-n-fa").textContent = c.falseAlarms; $("qk-clock").style.width = Math.round(Math.min(1, t / U.dur) * 100) + "%"; }
const money = (n) => "$" + Math.round(n).toLocaleString("en-US");
function pickedCost() { return E.spend(E.LEVELS[U.level], U.picks); }
function renderLevelBar() { const el = $("qk-levels"); el.innerHTML = E.LEVELS.map((lv, i) => { const st = save.stars[lv.id] || 0; const open = i === 0 || save.stars[E.LEVELS[i - 1].id] > 0 || window.QK_OPEN_ALL; return '<button type="button" class="qk-lv' + (i === U.level ? " on" : "") + '" data-lv="' + i + '"' + (open ? "" : " disabled") + ' aria-label="Level ' + lv.id + ", " + lv.industry + (open ? "" : ", locked until the level before is passed") + '"><b>' + lv.id + "</b><span>" + lv.industry + '</span><i aria-hidden="true">' + (st ? "★".repeat(st) + "☆".repeat(3 - st) : open ? "☆☆☆" : "locked") + "</i></button>"; }).join(""); }

function renderDock() {
  const lv = E.LEVELS[U.level]; $("qk-title").textContent = "Level " + lv.id + ": " + lv.title; $("qk-story").textContent = lv.story;
  const dock = $("qk-slots"); dock.innerHTML = lv.slots.map((s, i) => {
    const opts = s.options.map((o) => { const d = s.contain ? E.CONTAIN[o] : E.DEVICES[o]; const kind = s.contain ? "" : d.kind === "P" ? "Prevents" : d.kind === "D" ? "Detects" : "Warns"; const on = U.picks[i] === o; return '<button type="button" class="qk-opt' + (on ? " on" : "") + '" data-slot="' + i + '" data-opt="' + o + '" aria-pressed="' + on + '"><b>' + d.name + '</b><em>' + (kind ? '<u class="k' + d.kind + '">' + kind + "</u> " : "") + money(d.cost) + '</em><small>' + d.how + "</small></button>"; }).join("");
    return '<div class="qk-slot"><div class="qk-sl">' + (i + 1) + ". " + s.label + "</div><div class=\"qk-opts\">" + opts + "</div></div>"; }).join("");
  const need = lv.slots.length, have = lv.slots.filter((s, i) => U.picks[i]).length, c = pickedCost();
  $("qk-budget").innerHTML = "Budget <b class=\"" + (c > lv.budget ? "over" : "") + "\">" + money(c) + "</b> of " + money(lv.budget);
  const run = $("qk-run"); run.disabled = have < need; run.textContent = have < need ? "Choose a device for each step" : (U.res ? "Run the shift again" : "Run the shift");
  const hint = $("qk-hint"); hint.textContent = have < need ? "Tap a device below. Each one shows what it costs and what it does." : "Press Run the shift and watch what each device does.";
}
function choose(slot, opt) {
  const lv = E.LEVELS[U.level]; if (U.picks[slot] === opt) return; U.picks[slot] = opt; U.res = null; U.playing = false; U.done = false; $("qk-result").hidden = true; stage.classList.remove("running");
  clearDevices(); lv.slots.forEach((s, i) => { if (U.picks[i]) placeDevice(s, U.picks[i]); }); setDevTags(); resetScore(); renderDock();
}
function resetScore() { ["qk-n-prev", "qk-n-caught", "qk-n-esc", "qk-n-fa"].forEach((id) => { $(id).textContent = "0"; }); $("qk-clock").style.width = "0"; }
function run() {
  const lv = E.LEVELS[U.level]; U.seed = (U.seed % 9) + 1; U.res = E.run(lv, U.picks, U.seed); TL = timeline(U.res); U.t = 0; U.dur = TL.dur; lastT = 0; firedKeys.clear(); U.playing = true; U.done = false; U.speed = 1; labels.forEach((l) => l.el.remove()); labels.length = 0;
  $("qk-result").hidden = true; stage.classList.add("running"); $("qk-skip").hidden = false; resetScore(); $("qk-run").disabled = true; $("qk-run").textContent = "Running…"; $("qk-stage").scrollIntoView({ block: "nearest" });
}
function finish() {
  const lv = E.LEVELS[U.level], res = U.res, v = E.verdict(lv, U.picks, res), s = res.summary; U.done = true; $("qk-skip").hidden = true; stage.classList.remove("running"); updateScore(U.dur);
  if (v.ok) { save.stars[lv.id] = Math.max(save.stars[lv.id] || 0, v.stars); persist(); renderLevelBar(); }
  const tot = s.made; const first = E.LEVELS[U.level + 1];
  $("qk-verdict").className = "qk-v " + (v.ok ? "ok" : "bad"); $("qk-verdict").textContent = v.ok ? (v.stars === 3 ? "Excellent. Mistake-proofed." : v.stars === 2 ? "Passed, with room to improve." : "Passed, just.") : "Not yet.";
  $("qk-stars").textContent = v.ok ? "★".repeat(v.stars) + "☆".repeat(3 - v.stars) : "";
  const parts = [];
  parts.push(s.made + " mistakes were made in " + s.units + " units. " + s.preventedAll + " never happened, " + s.caught + " were caught, " + s.escaped + " reached the customer.");
  if (v.why.length) parts.push(v.why.join(" "));
  else if (v.stars < 3) parts.push(s.falseAlarms > 2 ? "The line stopped " + s.falseAlarms + " times for good units. Detection costs production time." : s.leaked ? s.leaked + " flagged units were not contained and kept moving." : "Most of these mistakes were still made and found afterwards. Can you stop them from happening at all?");
  else parts.push("The mistake could not be made, which is the point of poka-yoke.");
  $("qk-why").textContent = parts.join(" ");
  const rows = lv.mistakes.map((m) => { const b = s.by[m.id]; const sum = b.prevented + b.warned + b.caughtStation + b.caughtEnd + b.escaped; return '<div class="qk-ch"><div class="qk-cn">' + m.name + " (" + sum + ")</div>" + stack(b, sum) + "</div>"; }).join("");
  $("qk-chart").innerHTML = rows + '<div class="qk-key"><i class="p"></i>Prevented <i class="w"></i>Warned off <i class="c"></i>Caught at the station <i class="e"></i>Caught at final inspection <i class="x"></i>Reached the customer</div>';
  $("qk-learn").textContent = lv.learn;
  $("qk-apps").innerHTML = lv.apps.map((a) => "<li>" + a + "</li>").join("");
  $("qk-next").hidden = !(v.ok && first); $("qk-next").textContent = first ? "Next: " + first.industry : "";
  $("qk-result").hidden = false; renderDock(); $("qk-result").scrollIntoView({ block: "nearest", behavior: REDUCED ? "auto" : "smooth" });
}
function stack(b, sum) { const seg = (v, c, l) => v ? '<span class="' + c + '" style="width:' + (v / sum * 100) + '%" title="' + l + ": " + v + '">' + v + "</span>" : ""; return '<div class="qk-stack">' + (sum ? seg(b.prevented, "p", "Prevented") + seg(b.warned, "w", "Warned off") + seg(b.caughtStation, "c", "Caught at the station") + seg(b.caughtEnd, "e", "Caught at final inspection") + seg(b.escaped, "x", "Reached the customer") : '<span class="p" style="width:100%">none made</span>') + "</div>"; }

function setLevel(i) {
  U.level = i; U.picks = {}; U.res = null; U.playing = false; U.done = false; TL = null; clearDevices(); labels.forEach((l) => l.el.remove()); labels.length = 0;
  const lv = E.LEVELS[i]; lv.view = lv.view || [8.5, 9.5, 12.5][i]; lv.cx = lv.cx != null ? lv.cx : [-4.5, 1.0, 0.5][i]; lv.stations = lv.stations || (lv.scene === "auto" ? ["Load panel", "Fit hardware", "Check", "Final inspection"] : lv.scene === "elec" ? ["Print paste", "Reflow", "Inspect", "Final inspection"] : ["Load material", "Kit bolts", "Machine", "Final inspection"]);
  buildWorld(lv.scene); setStationNames(lv); setDevTags(); frame(); resetScore(); $("qk-result").hidden = true; stage.classList.remove("running"); $("qk-skip").hidden = true; renderLevelBar(); renderDock();
}

document.addEventListener("click", (ev) => {
  const t = ev.target.closest("button"); if (!t) return;
  if (t.dataset.lv != null) setLevel(+t.dataset.lv);
  else if (t.dataset.opt) choose(+t.dataset.slot, t.dataset.opt);
  else if (t.id === "qk-run") run();
  else if (t.id === "qk-skip") { U.t = U.dur - 0.01; U.speed = 1; fireEvents(lastT, U.dur); lastT = U.dur; }
  else if (t.id === "qk-next") setLevel(U.level + 1);
  else if (t.id === "qk-again") { $("qk-result").hidden = true; renderDock(); document.getElementById("qk-slots").scrollIntoView({ block: "nearest" }); }
  else if (t.id === "qk-help") { $("qk-helpd").showModal(); }
  else if (t.dataset.close != null) t.closest("dialog").close();
  else if (t.id === "qk-reset") { save.stars = {}; persist(); setLevel(0); }
});
addEventListener("keydown", (e) => { if (e.key === "Escape") return; });

if (renderer) { setLevel(0); requestAnimationFrame(loop); } else { renderLevelBar(); renderDock(); }
window.QKGame = { U, setLevel, choose, run, E, get ready() { return !!world; }, finishNow() { if (U.res && !U.done) { U.t = U.dur; U.playing = false; fireEvents(lastT, U.dur); finish(); } } };
document.documentElement.setAttribute("data-qk", "ready");
