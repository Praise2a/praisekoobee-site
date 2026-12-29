/* Poka-Yoke: Prevent the Mistake. The 3D plant. It draws what the engine decided and has no rules of its own. */
import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";

export const ST_X = [-13, -6.5, 0, 6.5, 13];
export const BELT = { z: -1.6, y: 1.05, x0: -17, x1: 17.5 };
export const STATIONS = [
  { name: "Component assembly", text: "Operators fit components into a fixture. A part can be placed in the wrong orientation here." },
  { name: "Fastener installation", text: "Each product needs four fasteners. Counting is the natural check." },
  { name: "Machine processing", text: "Three operations in a fixed order: position, secure, verify." },
  { name: "Quality inspection", text: "People or sensors check work after it is done. Detection happens here." },
  { name: "Packaging", text: "Labels are applied and checked before shipping to the customer." }
];
const mc = {};
export const mat = (c, r = 0.6, m = 0, o = {}) => { const k = [c, r, m, JSON.stringify(o)].join("|"); return mc[k] || (mc[k] = new THREE.MeshStandardMaterial(Object.assign({ color: c, roughness: r, metalness: m }, o))); };
export const box = (p, w, h, d, x, y, z, m, cast = true) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); o.position.set(x, y, z); o.castShadow = cast; o.receiveShadow = true; p.add(o); return o; };
export const cyl = (p, r, h, x, y, z, m, seg = 18) => { const o = new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, seg), m); o.position.set(x, y, z); o.castShadow = true; p.add(o); return o; };
export function ctex(w, h, draw) { const c = document.createElement("canvas"); c.width = w; c.height = h; draw(c.getContext("2d"), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; }
const text = (s, w, h, bg, fg, px) => ctex(w, h, (g) => { g.fillStyle = bg; g.fillRect(0, 0, w, h); g.fillStyle = fg; g.font = "700 " + px + "px Arial"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(s, w / 2, h / 2 + 2); });

export function createScene(stage, canvas, nogl) {
  let renderer;
  try { renderer = new THREE.WebGLRenderer({ canvas, antialias: true }); } catch (e) { nogl.hidden = false; }
  const scene = new THREE.Scene(); scene.background = new THREE.Color(0xcfdcea); scene.fog = new THREE.Fog(0xcfdcea, 40, 90);
  const camera = new THREE.PerspectiveCamera(40, 2, 0.1, 140); let controls;
  if (renderer) {
    renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 1.5)); renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05; renderer.outputColorSpace = THREE.SRGBColorSpace;
    const pm = new THREE.PMREMGenerator(renderer); scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture; scene.environmentIntensity = 0.55;
    controls = new OrbitControls(camera, canvas); controls.enableDamping = true; controls.maxPolarAngle = Math.PI * 0.48; controls.minDistance = 4; controls.maxDistance = 45; controls.screenSpacePanning = true;
  }
  const sun = new THREE.DirectionalLight(0xfff3e0, 2.0); sun.position.set(-8, 16, 12); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { left: -26, right: 26, top: 12, bottom: -10, near: 1, far: 50 }); sun.shadow.bias = -0.0004; scene.add(sun, new THREE.HemisphereLight(0xdfeaf5, 0x8d8a84, 0.9));

  const root = new THREE.Group(); scene.add(root); const dyn = new THREE.Group(); scene.add(dyn);
  const pickables = []; const stationG = [];
  const floorTex = ctex(512, 512, (g, w, h) => { g.fillStyle = "#c4c8ca"; g.fillRect(0, 0, w, h); for (let i = 0; i < 2500; i++) { g.fillStyle = "rgba(" + (i % 2 ? "255,255,255" : "0,0,0") + "," + Math.random() * 0.05 + ")"; g.fillRect(Math.random() * w, Math.random() * h, 2, 2); } g.strokeStyle = "rgba(0,0,0,.14)"; g.lineWidth = 3; g.strokeRect(0, 0, w, h); });
  floorTex.wrapS = floorTex.wrapT = THREE.RepeatWrapping; floorTex.repeat.set(16, 7);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(80, 32), new THREE.MeshStandardMaterial({ map: floorTex, roughness: 0.55 })); floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; root.add(floor);
  box(root, 80, 9, 0.5, 0, 4.5, -9, mat(0xdfe5ea, 0.9), false); box(root, 80, 1.1, 0.55, 0, 0.9, -9, mat(0x244a73, 0.7), false);
  for (let i = -7; i <= 7; i++) box(root, 3.4, 2.1, 0.1, i * 5, 5.7, -8.7, mat(0x9fc3e0, 0.1, 0.2, { emissive: 0x6d95b8, emissiveIntensity: 0.25 }), false);
  [-20, -9.7, 3.3, 16.3, 26].forEach((x) => { box(root, 0.6, 8.6, 0.6, x, 4.3, -7.2, mat(0x3a4e63, 0.5, 0.4)); box(root, 1, 0.5, 1, x, 0.25, -7.2, mat(0xf0c23a, 0.6)); });
  for (let i = 0; i < 9; i++) { const x = -22 + i * 6; box(root, 0.12, 4.2, 0.9, x, 2.1, -6.2, mat(0x2f6aa8, 0.5, 0.3)); box(root, 5.8, 0.12, 0.9, x + 3, 1.7, -6.2, mat(0xee8b2d, 0.5, 0.3)); box(root, 5.8, 0.12, 0.9, x + 3, 3.2, -6.2, mat(0xee8b2d, 0.5, 0.3)); [1.8, 3.3].forEach((y) => { for (let j = 0; j < 3; j++) box(root, 1.2, 0.8, 0.7, x + 0.9 + j * 1.9, y + 0.4, -6.2, mat(j % 2 ? 0xc99a62 : 0xb9874e, 0.8)); }); }
  // belt through all stations
  const bl = BELT.x1 - BELT.x0, bx = (BELT.x0 + BELT.x1) / 2;
  box(root, bl, 0.22, 1.3, bx, BELT.y - 0.25, BELT.z, mat(0x24282c, 0.7, 0.2)); box(root, bl, 0.5, 0.1, bx, BELT.y - 0.5, BELT.z + 0.68, mat(0x7d8790, 0.4, 0.8)); box(root, bl, 0.5, 0.1, bx, BELT.y - 0.5, BELT.z - 0.68, mat(0x7d8790, 0.4, 0.8));
  for (let x = BELT.x0 + 1; x < BELT.x1; x += 2.4) box(root, 0.14, BELT.y - 0.4, 0.14, x, (BELT.y - 0.4) / 2, BELT.z, mat(0x606a73, 0.5, 0.6));
  for (let x = BELT.x0 + 0.6; x < BELT.x1; x += 1.3) box(root, 0.05, 0.02, 1.2, x, BELT.y - 0.13, BELT.z, mat(0x3a3f44, 0.8), false);
  // customer dock at the end
  const cu = new THREE.Group(); cu.position.set(BELT.x1 + 2.2, 0, BELT.z); root.add(cu); box(cu, 3, 2.6, 2.8, 0, 1.3, 0, mat(0xf2f2ef, 0.5, 0.1)); box(cu, 3, 0.2, 2.8, 0, 2.7, 0, mat(0x2d64a8, 0.5));
  const sp = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 0.6), new THREE.MeshBasicMaterial({ map: text("CUSTOMER", 256, 64, "#2d64a8", "#fff", 38) })); sp.position.set(0, 2.0, 1.42); cu.add(sp);
  // rework bin marker at each station is added with the stations

  function person(x, z, vest) {
    const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = Math.PI; root.add(g);
    const skin = mat(0xe3b999, 0.7), pants = mat(0x2d3a52, 0.8), vm = mat(vest, 0.7), white = mat(0xf4f2ee, 0.6);
    box(g, 0.3, 0.9, 0.32, -0.18, 0.45, 0, pants); box(g, 0.3, 0.9, 0.32, 0.18, 0.45, 0, pants); box(g, 0.82, 0.98, 0.44, 0, 1.38, 0, vm); box(g, 0.84, 0.5, 0.46, 0, 1.22, 0, white, false);
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.24, 20, 16), skin); head.position.set(0, 2.1, 0); head.castShadow = true; g.add(head);
    const hat = new THREE.Mesh(new THREE.SphereGeometry(0.28, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2), white); hat.position.set(0, 2.15, 0); g.add(hat);
    const aL = box(g, 0.17, 0.17, 0.85, -0.52, 1.6, -0.4, white), aR = box(g, 0.17, 0.17, 0.85, 0.52, 1.6, -0.4, white); g.userData = { aL, aR, ph: Math.random() * 6 }; return g;
  }
  const people = [];
  const pick = (mesh, info) => { mesh.userData.info = info; pickables.push(mesh); };
  ST_X.forEach((x, i) => {
    const g = new THREE.Group(); g.position.x = x; root.add(g); stationG.push(g);
    const bench = box(g, 4.4, 0.16, 1.5, 0, 0.92, 0.35, mat(0xe9e6df, 0.45, 0.2)); box(g, 4.2, 0.85, 1.3, 0, 0.42, 0.35, mat(0x6d7b88, 0.55, 0.4)); box(g, 4.4, 0.05, 0.05, 0, 0.98, 1.1, mat(0xe8b83a, 0.5), false);
    pick(bench, { name: "Workbench, " + STATIONS[i].name, text: STATIONS[i].text });
    box(g, 0.1, 2.5, 0.1, -2.0, 2.2, -0.2, mat(0x3a4e63, 0.5, 0.4)); box(g, 1.8, 0.08, 0.3, -1.2, 3.4, -0.2, mat(0xfafafa, 0.4, 0, { emissive: 0xffffee, emissiveIntensity: 0.6 }), false);
    const p = person(x + 1.3, 1.75, i % 2 ? 0xe8b83a : 0xe36a2c); people.push(p);
    const plate = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 0.45), new THREE.MeshBasicMaterial({ map: text((i + 1) + "  " + STATIONS[i].name.toUpperCase(), 512, 90, "#12202b", "#f2eee6", 40) })); plate.position.set(0, 3.9, -0.2); g.add(plate);
    // machine behind the belt
    const mg = new THREE.Group(); mg.position.set(0, 0, -3.7); g.add(mg);
    if (i === 0) { const m = box(mg, 3, 1.1, 1.8, 0, 0.55, 0, mat(0x9aa3ab, 0.5, 0.6)); cyl(mg, 0.3, 3, 0, 2.2, 0, mat(0xe8b83a, 0.4, 0.3)); box(mg, 0.34, 0.34, 2.4, 0, 3.6, 1.0, mat(0xe8b83a, 0.4, 0.3)); box(mg, 0.5, 0.5, 0.6, 0, 3.6, 2.4, mat(0x2a2d30, 0.5, 0.6)); pick(m, { name: "Press feeder", text: "Feeds the components to the assembly bench." }); }
    else if (i === 1) { const m = box(mg, 3.2, 2.0, 1.8, 0, 1.0, 0, mat(0xf3f5f7, 0.35, 0.2)); box(mg, 3.2, 0.25, 1.8, 0, 2.1, 0, mat(0x2fb3a3, 0.4)); box(mg, 2.8, 0.8, 0.06, 0, 1.3, 0.93, mat(0x7fb6e0, 0.1, 0.1, { transparent: true, opacity: 0.65 }), false); pick(m, { name: "Fastening cell", text: "Supplies bolts to the fastener installation bench." }); }
    else if (i === 2) { const m = box(mg, 3.6, 2.6, 2.2, 0, 1.3, 0, mat(0xd8dadc, 0.4, 0.3)); box(mg, 3.6, 0.35, 2.2, 0, 2.75, 0, mat(0xe38b2c, 0.5, 0.2)); box(mg, 1.8, 1.4, 0.06, -0.3, 1.5, 1.12, mat(0x8fb8d6, 0.1, 0.2, { transparent: true, opacity: 0.6 }), false); box(mg, 0.7, 0.9, 0.5, 1.5, 1.4, 1.3, mat(0x23282d, 0.5, 0.4)); pick(m, { name: "Machining center", text: "Processes the part after it is positioned, secured and verified." }); }
    else if (i === 3) { const m = box(mg, 3, 1.1, 1.6, 0, 0.55, 0, mat(0x9aa3ab, 0.5, 0.6)); box(mg, 0.2, 2.2, 0.2, -1.2, 2.2, 0.6, mat(0x23282d, 0.5, 0.5)); box(mg, 0.2, 2.2, 0.2, 1.2, 2.2, 0.6, mat(0x23282d, 0.5, 0.5)); box(mg, 2.6, 0.2, 0.2, 0, 3.3, 0.6, mat(0x23282d, 0.5, 0.5)); box(mg, 0.5, 0.4, 0.5, 0, 3.0, 0.6, mat(0x2b3138, 0.3, 0.6)); pick(m, { name: "Inspection gauge stand", text: "Checks finished work. It finds errors after they are made." }); }
    else { const m = box(mg, 3, 1.4, 1.8, 0, 0.7, 0, mat(0x2d64a8, 0.4, 0.3)); box(mg, 3, 0.2, 1.8, 0, 1.5, 0, mat(0xdfe5ea, 0.4)); for (let k = 0; k < 3; k++) box(mg, 0.8, 0.7, 0.7, -0.9 + k * 0.9, 1.95, 0, mat(0xc99a62, 0.85)); pick(m, { name: "Carton packer", text: "Packs and labels each product before shipping." }); }
  });
  // components on benches (static dressing)
  box(stationG[0], 0.9, 0.7, 0.7, -1.7, 1.3, 0.15, mat(0xb9874e, 0.8)); box(stationG[1], 0.9, 0.4, 0.6, -1.7, 1.2, 0.15, mat(0x9aa3ab, 0.4, 0.8));

  /* ----- units on the belt ----- */
  const unitPool = [];
  for (let i = 0; i < 70; i++) { const m = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.38, 0.72), new THREE.MeshStandardMaterial({ color: 0x8a9097, metalness: 0.7, roughness: 0.4 })); m.castShadow = true; m.visible = false; m.layers.set(3); dyn.add(m); unitPool.push(m); }
  const unitPoolB = [];
  for (let i = 0; i < 70; i++) { const m = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.38, 0.72), new THREE.MeshStandardMaterial({ color: 0x8a9097, metalness: 0.7, roughness: 0.4 })); m.castShadow = true; m.visible = false; m.layers.set(2); dyn.add(m); unitPoolB.push(m); }

  /* ----- devices ----- */
  const yellow = mat(0xf0c23a, 0.45, 0.1), dark = mat(0x23282d, 0.5, 0.5), steel = mat(0xbfc7ce, 0.3, 0.9);
  const led = (c) => new THREE.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: 0.9 });
  function tower(g, x, z) { cyl(g, 0.05, 1.7, x, 1.0 + 0.85, z, dark, 8); const l = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.3, 16), led(0x1fa05a)); l.position.set(x, 2.8, z); g.add(l); return l; }
  function arch(g, x, z, wide) { box(g, 0.2, 2.2, 0.2, x, 1.1, z - wide, dark); box(g, 0.2, 2.2, 0.2, x, 1.1, z + wide, dark); box(g, 0.3, 0.3, wide * 2 + 0.2, x, 2.2, z, dark); }
  /* returns {group, parts}. stationIndex decides where it goes; positions are relative to the station group. */
  function makeDevice(id, extra) {
    const g = new THREE.Group(), d = { group: g, id };
    if (id === "label_warn") { box(g, 0.08, 1.2, 0.08, 0.2, 1.6, 0.9, dark); const p = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.8, 0.06), new THREE.MeshStandardMaterial({ map: text("THIS SIDE UP", 256, 160, "#f0c23a", "#222", 38) })); p.position.set(0.2, 2.2, 0.9); g.add(p); g.userData.y = 0; d.tag = "Warning label"; }
    else if (id === "keyed") { box(g, 1.7, 0.16, 1.2, 0, 1.08, 0.3, steel); box(g, 1.4, 0.05, 0.9, 0, 1.18, 0.3, dark); box(g, 0.22, 0.2, 0.3, 0.62, 1.22, 0.3, yellow); box(g, 0.5, 0.08, 0.3, -0.45, 1.2, 0.3, dark); d.ghost = true; d.tag = "Keyed fixture"; }
    else if (id === "checklist") { box(g, 0.08, 1.4, 0.08, 1.0, 1.6, 0.95, dark); const p = new THREE.Mesh(new THREE.BoxGeometry(0.9, 1.1, 0.06), new THREE.MeshStandardMaterial({ map: text("CHECK\n", 200, 260, "#fff", "#111", 30) })); p.position.set(1.0, 2.5, 0.95); g.add(p); d.tag = "Inspection checklist"; }
    else if (id === "counter") { box(g, 1.0, 0.5, 0.7, 1.3, 1.25, 0.55, mat(0x1d2c3c, 0.4, 0.5)); const scr = new THREE.Mesh(new THREE.PlaneGeometry(0.6, 0.28), new THREE.MeshBasicMaterial({ map: text("0 / 4", 128, 64, "#0d1b14", "#35ff77", 40) })); scr.position.set(1.3, 1.3, 0.91); g.add(scr); d.screen = scr; d.light = tower(g, 1.9, 0.5); d.tag = "Fastener counter"; }
    else if (id === "rack") { box(g, 1.4, 2.0, 0.5, 1.9, 1.0, -0.1, mat(0x2f6aa8, 0.5, 0.3)); box(g, 1.3, 0.08, 0.45, 1.9, 1.6, -0.1, mat(0xee8b2d, 0.5)); d.tag = "Extra storage rack"; }
    else if (id === "fast_belt") { for (let k = 0; k < 5; k++) box(g, 0.5, 0.03, 0.9, -1.8 + k * 0.9, BELT.y + 0.01, BELT.z, mat(0xe8742c, 0.6), false); d.tag = "Faster conveyor"; }
    else if (id === "warn_light") { d.light = tower(g, 1.9, 0.6); d.tag = "Warning light"; }
    else if (id === "seq") { [-0.9, 0, 0.9].forEach((x, k) => { box(g, 0.16, 0.5, 0.16, x, 1.25, 0.95, dark); const l = new THREE.Mesh(new THREE.SphereGeometry(0.1, 12, 10), led(0x666d73)); l.position.set(x, 1.6, 0.95); g.add(l); (d.leds = d.leds || []).push(l); }); box(g, 2.6, 0.1, 0.1, 0, 1.75, 0.95, yellow); d.bar = g.children[g.children.length - 1]; d.tag = "Sequence verification"; }
    else if (id === "big_batch") { for (let k = 0; k < 6; k++) box(g, 0.8, 0.5, 0.6, 1.5 + (k % 3) * 0.9 - 0.9, 1.2 + Math.floor(k / 3) * 0.5, 0.3, mat(0xc99a62, 0.85)); d.tag = "Larger batch"; }
    else if (id === "fast_mach") { cyl(g, 0.35, 0.1, 1.6, 2.0, 0.95, mat(0x23282d, 0.4)).rotation.x = Math.PI / 2; d.tag = "Faster machine speed"; }
    else if (id === "label_light") { d.light = tower(g, 1.9, 0.6); d.tag = "Warning light"; }
    else if (id === "label_gate") { arch(g, 1.6, BELT.z, 0.9); box(g, 0.5, 0.35, 0.5, 1.6, 1.95, BELT.z, mat(0x1d2c3c, 0.4, 0.5)); const gate = box(g, 0.12, 0.12, 1.8, 1.6, 3.0, BELT.z, mat(0xe8a21a, 0.4)); d.gate = gate; d.light = tower(g, 2.4, 0.5); d.tag = "Label verification gate"; }
    else if (id === "label_scan") { box(g, 0.12, 1.5, 0.12, 1.5, 1.7, 0.55, dark); box(g, 0.4, 0.3, 0.7, 1.5, 2.55, 0.55, mat(0x1d2c3c, 0.4, 0.5)); d.laser = box(g, 0.02, 0.02, 0.8, 1.5, 2.35, 0.55, new THREE.MeshBasicMaterial({ color: 0x35ff77 }), false); d.tag = "Barcode check"; }
    g.traverse((o) => { if (o.isMesh) o.castShadow = true; }); return d;
  }

  function resize() { const w = stage.clientWidth, h = stage.clientHeight; if (!w || !h) return; if (renderer) renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); }
  addEventListener("resize", resize); if (window.ResizeObserver) new ResizeObserver(resize).observe(stage); resize();
  return { THREE, scene, camera, controls, renderer, root, dyn, stationG, people, unitPool, unitPoolB, pickables, makeDevice, resize, person };
}
