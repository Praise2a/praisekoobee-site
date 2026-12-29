/* Takt Time Challenge, "Catch the Hook": the 3D scene. It only draws what the engine has worked out; it decides nothing.
   Hooks on the overhead conveyor are customer orders. Parts are made along the bench line and hung on the hooks at the ship gate. */
import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { create as createFleet } from "/lean-games/vendor/fleet/lg-fleet.js";
import { applySky } from "/lean-games/lg-sky.js";
import { buildSite } from "./hk-site.js?v=hk43";
import { plantFloor, plantShell } from "/lean-games/lg-plant.js?v=lab1";

export const X = [-11.4, -3.8, 3.8, 11.4];            // the four operator stations
export const XG = 18, XE = 20.2, XR = 24.0;            // ship gate, pallet side, end of the overhead rail
const RAIL_Y = 8.4, BELT_Y = 1.0, BELT_Z = -0.6, STK_DX = 2.6, STK_Z = 1.5, PLINTH = 0.5, HEIGHT_PER_MIN = 1.15, HOOK_GAP = 7.6, XFIN = X[3] + 3.8, DROP = 4.9;
const TASK_COL = [0xe0a43a, 0x4aa3df, 0x9b7bd6, 0xe0654f, 0xe58a2e, 0x7a8a99, 0x45b07c, 0xd16fa6, 0x3fb8b0];
const col = (h) => new THREE.Color(h);
const clamp01 = (x) => Math.max(0, Math.min(1, x));

/* Procedural surface maps, generated here so nothing has to be downloaded and no licence applies. They give steel, paint and
   concrete real roughness and bump variation instead of one flat value. */
function mapTex(w, h, draw, rx, ry) { const c = document.createElement("canvas"); c.width = w; c.height = h; draw(c.getContext("2d"), w, h); const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx || 1, ry || 1); t.anisotropy = 4; return t; }
let seed = 12345; const rnd = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
const brushedMap = (rx, ry) => mapTex(256, 256, (g, w, h) => { g.fillStyle = "#8a8a8a"; g.fillRect(0, 0, w, h); for (let i = 0; i < 2600; i++) { const y = rnd() * h, l = 20 + rnd() * 160, x = rnd() * w, v = Math.floor(90 + rnd() * 120); g.strokeStyle = `rgba(${v},${v},${v},${0.05 + rnd() * 0.12})`; g.lineWidth = 0.6 + rnd() * 0.8; g.beginPath(); g.moveTo(x, y); g.lineTo(x + l, y + (rnd() - 0.5) * 0.8); g.stroke(); } }, rx, ry);
const peelMap = (rx, ry) => mapTex(256, 256, (g, w, h) => { const im = g.createImageData(w, h), n = new Float32Array(w * h); for (let i = 0; i < n.length; i++) n[i] = rnd(); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { let v = 0; for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) v += n[((y + dy + h) % h) * w + ((x + dx + w) % w)]; v = 90 + (v / 9 - 0.5) * 420; const k = (y * w + x) * 4; im.data[k] = im.data[k + 1] = im.data[k + 2] = Math.max(0, Math.min(255, v)); im.data[k + 3] = 255; } g.putImageData(im, 0, 0); }, rx, ry);
const grainMap = (rx, ry) => mapTex(256, 256, (g, w, h) => { g.fillStyle = "#9a9a9a"; g.fillRect(0, 0, w, h); for (let i = 0; i < 7000; i++) { const v = Math.floor(rnd() * 255); g.fillStyle = `rgba(${v},${v},${v},${0.08 + rnd() * 0.12})`; const r = 0.6 + rnd() * 2.4; g.fillRect(rnd() * w, rnd() * h, r, r); } for (let i = 0; i < 40; i++) { g.fillStyle = `rgba(60,60,60,${0.05 + rnd() * 0.07})`; g.beginPath(); g.ellipse(rnd() * w, rnd() * h, 8 + rnd() * 30, 4 + rnd() * 14, rnd() * 3, 0, 6.3); g.fill(); } }, rx, ry);
const stdVM = (o) => new THREE.MeshStandardMaterial(Object.assign({ vertexColors: true }, o));
const VM = {
  matte: stdVM({ roughness: 1, roughnessMap: grainMap(3, 3), bumpMap: grainMap(4, 4), bumpScale: 0.6 }),
  paint: new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: 0.5, metalness: 0.15, clearcoat: 0.45, clearcoatRoughness: 0.28, bumpMap: peelMap(6, 6), bumpScale: 0.35 }),
  metal: stdVM({ roughness: 0.75, metalness: 0.9, roughnessMap: brushedMap(2, 2), bumpMap: brushedMap(3, 3), bumpScale: 0.5 }),
  glow: new THREE.MeshBasicMaterial({ vertexColors: true }) };
class Mb {
  constructor() { this.l = { matte: [], paint: [], metal: [], glow: [] }; }
  tint(g, c) { const k = col(c), n = g.attributes.position.count, a = new Float32Array(n * 3); for (let i = 0; i < n; i++) { a[i * 3] = k.r; a[i * 3 + 1] = k.g; a[i * 3 + 2] = k.b; } g.setAttribute("color", new THREE.BufferAttribute(a, 3)); return g; }
  box(w, h, d, x, y, z, c, k) { let g; const m = Math.min(w, h, d); if (m >= 0.28) { const r = Math.min(0.07, m * 0.22), sh = new THREE.Shape(), a = w / 2 - r, b = h / 2 - r; sh.moveTo(-a, -b - r); sh.lineTo(a, -b - r); sh.absarc(a, -b, r, -Math.PI / 2, 0); sh.lineTo(a + r, b); sh.absarc(a, b, r, 0, Math.PI / 2); sh.lineTo(-a, b + r); sh.absarc(-a, b, r, Math.PI / 2, Math.PI); sh.lineTo(-a - r, -b); sh.absarc(-a, -b, r, Math.PI, Math.PI * 1.5); g = new THREE.ExtrudeGeometry(sh, { depth: d - 2 * r, bevelEnabled: true, bevelThickness: r, bevelSize: 0.0001, bevelSegments: 1, curveSegments: 3 }); g.translate(0, 0, -(d - 2 * r) / 2); } else g = new THREE.BoxGeometry(w, h, d); g.translate(x, y, z); this.l[k || "paint"].push(this.tint(g, c)); return this; }
  cyl(rt, rb, h, x, y, z, c, k, rx, rz, seg) { const g = new THREE.CylinderGeometry(rt, rb, h, seg || 14); if (rx) g.rotateX(rx); if (rz) g.rotateZ(rz); g.translate(x, y, z); this.l[k || "metal"].push(this.tint(g, c)); return this; }
  build(parent, shadow) { Object.keys(this.l).forEach((k) => { if (!this.l[k].length) return; const g = mergeGeometries(this.l[k].map((q) => (q.index ? q.toNonIndexed() : q)), false), m = new THREE.Mesh(g, VM[k]); m.castShadow = shadow !== false && k !== "glow"; m.receiveShadow = k !== "glow"; parent.add(m); }); return parent; }
}
function canvasTex(w, h, draw) { const c = document.createElement("canvas"); c.width = w; c.height = h; draw(c.getContext("2d"), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; }

export function createView(canvas, stage) {
  let renderer; try { renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance" }); } catch (e) { return null; }
  const reduced = !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  const compact = window.matchMedia("(max-width:900px), (pointer:coarse)").matches;
  const MAXPR = Math.min(window.devicePixelRatio || 1, compact ? 1.5 : 2); renderer.setPixelRatio(MAXPR);
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap; renderer.shadowMap.autoUpdate = true;
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.12; renderer.outputColorSpace = THREE.SRGBColorSpace;
  const scene = new THREE.Scene(); applySky(THREE, scene);
  const pm = new THREE.PMREMGenerator(renderer); scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture; scene.environmentIntensity = 0.5;
  scene.add(new THREE.HemisphereLight(0xdfeaf5, 0x5d6670, 0.6));
  const sun = new THREE.DirectionalLight(0xfff0d8, 2.8); sun.position.set(-16, 34, 24); sun.target.position.set(6, 0, -2); sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -44, right: 44, top: 26, bottom: -26, near: 5, far: 100 }); sun.shadow.bias = -0.0004; scene.add(sun, sun.target);

  /* ---- building and floor ---- */
  const n0 = scene.children.length;
  const floorM = plantFloor(THREE, scene, { w: 70, d: 24, cx: 5, cz: -3, y: 0.01, ppm: 14, zones: X.map((x) => ({ x, z: -0.6, w: 7, d: 8 })), walkways: [{ x: 5, z: 6.4, w: 66, d: 1.6 }] });
  { const old = floorM.material, m = new THREE.MeshPhysicalMaterial({ map: old.map, roughness: 0.78, metalness: 0, roughnessMap: grainMap(22, 8), bumpMap: grainMap(30, 11), bumpScale: 0.8, clearcoat: 0.25, clearcoatRoughness: 0.4, envMapIntensity: 0.5 }); floorM.material = m; }
  const n1 = scene.children.length;
  plantShell(THREE, scene, { w: 70, d: 24, cx: 5, cz: -3, h: 13, hs: 0.25, gate: null, colEvery: 500 });
  { const veil = new THREE.Mesh(new THREE.PlaneGeometry(110, 16), new THREE.MeshBasicMaterial({ color: 0x0a1822, transparent: true, opacity: 0.58, depthWrite: false })); veil.position.set(5, 8, -5.9); veil.renderOrder = 5; scene.add(veil); }
  const dim = (from, to, f) => scene.children.slice(from, to).forEach((o) => o.traverse((m) => { if (m.isMesh && m.material && m.material.color) { m.material = m.material.clone(); (typeof f === 'number' ? m.material.color.multiplyScalar(f) : m.material.color.multiply(f)); } })); dim(n0, n1, 0.62); dim(n1, scene.children.length, new THREE.Color(0.3, 0.46, 0.66));
  const fleet = createFleet(THREE, { scene, mergeGeometries, yardY: 0, reduced }); fleet.motion = !reduced; const site = buildSite(THREE, scene, mergeGeometries, createFleet, fleet, reduced);

  /* ---- bench line: belt, benches and machines ---- */
  const stat = new Mb();
  const NAVY = 0x2f6aa8, TEAL = 0x1cb9aa, GREY = 0x5a6670, LG = 0xcfd6dc, YEL = 0xf1c232, ORG = 0xe0654f;
  X.forEach((x, i) => {
    stat.box(5.2, 0.9, 2.0, x, 0.45, -2.9, 0xc9d0d6); stat.box(5.3, 0.1, 2.1, x, 0.95, -2.9, 0x2c343b, "metal");   // bench
    stat.box(0.5, 0.5, 0.06, x + 1.6, 1.8, -3.5, 0x10151a); stat.box(0.12, 0.7, 0.12, x + 1.6, 1.3, -3.5, 0x59626a);  // monitor
    if (i === 0) { // laser cutter
      stat.box(0.35, 2.3, 2.2, x - 1.7, 2.1, -2.9, NAVY); stat.box(0.35, 2.3, 2.2, x + 1.1, 2.1, -2.9, NAVY); stat.box(3.5, 0.5, 0.6, x - 0.3, 3.1, -2.9, NAVY);
      
    }
    if (i === 1) { // press brake
      stat.box(0.6, 3.0, 1.5, x - 1.5, 2.2, -3.0, NAVY); stat.box(0.6, 3.0, 1.5, x + 1.5, 2.2, -3.0, NAVY); stat.box(3.6, 0.8, 1.4, x, 3.5, -3.0, NAVY);
       stat.box(2.4, 0.2, 0.9, x, 1.25, -3.0, 0x6c7680, "metal");
    }
    if (i === 2) { // weld cell with robot arm
      stat.box(3.8, 0.1, 1.7, x, 1.05, -2.9, 0x2a3138, "metal"); stat.cyl(0.4, 0.5, 0.6, x - 1.0, 1.4, -3.3, 0x39414a, "metal");
      stat.cyl(0.18, 0.18, 1.6, x - 1.0, 2.2, -3.3, YEL); 
      stat.box(0.08, 2.4, 0.08, x - 2.4, 1.2, -1.9, YEL); stat.box(0.08, 2.4, 0.08, x + 2.4, 1.2, -1.9, YEL); stat.box(4.8, 0.08, 0.08, x, 2.4, -1.9, YEL);
    }
    if (i === 3) { // inspection and packing
      stat.box(2.2, 0.08, 1.4, x - 0.6, 1.04, -2.9, 0x2a3138, "metal"); stat.box(0.2, 1.6, 0.2, x - 1.5, 1.9, -3.4, 0xaeb6bd, "metal"); stat.box(1.8, 0.14, 0.2, x - 0.7, 2.7, -3.4, 0xaeb6bd, "metal");
      stat.box(1.1, 0.9, 1.0, x + 1.7, 1.45, -3.0, 0xb8905a, "matte"); stat.box(1.1, 0.9, 1.0, x + 1.7, 2.35, -3.0, 0xc29a62, "matte");
    }
    stat.box(5.6, 0.04, 0.2, x, 0.05, 1.9, YEL, "matte");                                      // floor marking in front of the station
    stat.box(1.5, 0.5, 1.5, x + STK_DX, PLINTH / 2, STK_Z, 0x2b3640); stat.box(0.1, 5.8, 0.1, x + STK_DX - 0.62, 3.4, STK_Z - 0.55, 0x44525e, "metal"); stat.box(0.1, 5.8, 0.1, x + STK_DX + 0.62, 3.4, STK_Z - 0.55, 0x44525e, "metal");                         // plinth the work stack stands on
  });
  { // gate roller table, ship gate frame and the loading end
    stat.box(5.0, 0.14, 1.1, XG - 2.2, BELT_Y - 0.08, BELT_Z, 0x232a30, "matte");
    for (let x = XG - 4.6; x < XG + 0.4; x += 0.6) stat.cyl(0.06, 0.06, 1.0, x, BELT_Y, BELT_Z, 0xc3cbd2, "metal", Math.PI / 2, 0, 8);
    for (const dz of [-1.0, 1.0]) stat.box(0.34, 3.7, 0.34, XG, 1.85, BELT_Z + dz, YEL);
    stat.box(0.4, 0.4, 2.34, XG, 3.9, BELT_Z, YEL); stat.box(0.2, 0.6, 1.7, XG, 4.4, BELT_Z, NAVY); stat.box(0.05, 0.3, 1.3, XG - 0.12, 4.4, BELT_Z, TEAL, "glow");
    stat.box(7.5, 0.18, 6.0, XE + 5.5, 0.09, 0.2, 0x39454f, "matte"); stat.box(7.5, 0.02, 0.2, XE + 5.5, 0.19, -2.8, YEL, "glow");      // pallet area
  }
  { // overhead rail with posts
    stat.box(44, 0.4, 0.42, 4, RAIL_Y + 0.35, BELT_Z, 0x2a3946, "metal"); stat.box(44, 0.1, 0.8, 4, RAIL_Y + 0.58, BELT_Z, 0x48708f, "metal");
    for (let x = -16; x <= 24; x += 8) { stat.box(0.3, RAIL_Y + 0.5, 0.3, x, (RAIL_Y + 0.5) / 2, -4.9, 0x3b5266); stat.box(0.3, 0.3, 4.6, x, RAIL_Y + 0.55, -2.6, 0x3b5266); }
    stat.box(0.5, 1.2, 1.4, -17.2, RAIL_Y + 0.3, BELT_Z, 0x2a3946);      // where the orders come in
    stat.box(0.5, 1.2, 1.4, 24.6, RAIL_Y + 0.3, BELT_Z, 0x2a3946);
  }
  stat.build(scene);

  /* ---- people ---- */
  const SK = [0xe0b090, 0xc58c6a, 0x8d5a3c, 0xf0c8a8];
  function person(vestC, hatC, skin) {
    const g = new THREE.Group(), M = (c, r, m) => new THREE.MeshStandardMaterial({ color: c, roughness: r === undefined ? 0.7 : r, metalness: m || 0 }), add = (geo, mat, x, y, z, par) => { const o = new THREE.Mesh(geo, mat); o.position.set(x, y, z); o.castShadow = true; (par || g).add(o); return o; };
    const dark = M(0x232b33), shirt = M(0xe9eef1), vest = M(vestC, 0.55), skinM = M(skin, 0.6), hat = M(hatC, 0.35, 0.05);
    [-0.14, 0.14].forEach((dx) => { add(new THREE.CapsuleGeometry(0.115, 0.62, 4, 10), dark, dx, 0.46, 0); const boot = add(new THREE.CapsuleGeometry(0.095, 0.2, 4, 10), M(0x2b2420, 0.55), dx, 0.07, -0.07); boot.rotation.x = Math.PI / 2; boot.scale.set(1.15, 1, 1.15); add(new THREE.CylinderGeometry(0.125, 0.125, 0.22, 12), M(0x2b2420, 0.55), dx, 0.2, 0); });
    add(new THREE.CylinderGeometry(0.27, 0.27, 0.07, 18), M(0x15191d, 0.5), 0, 0.82, 0).scale.set(1, 1, 0.7); add(new THREE.BoxGeometry(0.14, 0.16, 0.08), M(0x4a3a2a, 0.7), 0.22, 0.78, 0.12);
    add(new THREE.CapsuleGeometry(0.27, 0.34, 4, 12), shirt, 0, 1.18, 0).scale.set(1, 1, 0.68);
    add(new THREE.CapsuleGeometry(0.295, 0.26, 4, 12), vest, 0, 1.15, 0).scale.set(1, 1, 0.76);
    const stripe = add(new THREE.TorusGeometry(0.29, 0.03, 6, 20), M(0xeaf3ff, 0.3, 0.2), 0, 1.0, 0); stripe.rotation.x = Math.PI / 2; stripe.scale.set(1, 0.76, 1);
    const refl = M(0xeaf3ff, 0.3, 0.2); [-0.12, 0.12].forEach((dx) => add(new THREE.BoxGeometry(0.06, 0.5, 0.02), refl, dx, 1.18, 0.205)); add(new THREE.BoxGeometry(0.5, 0.06, 0.02), refl, 0, 1.02, 0.215); add(new THREE.BoxGeometry(0.42, 0.05, 0.02), refl, 0, 1.3, 0.205); add(new THREE.BoxGeometry(0.2, 0.2, 0.03), M(0x232b33), 0, 1.5, 0.19);
    add(new THREE.CylinderGeometry(0.07, 0.08, 0.1, 10), skinM, 0, 1.55, 0);
    add(new THREE.SphereGeometry(0.17, 18, 14), skinM, 0, 1.7, 0); [-1, 1].forEach((sd) => add(new THREE.SphereGeometry(0.04, 8, 6), skinM, sd * 0.17, 1.69, 0)); add(new THREE.SphereGeometry(0.19, 14, 8, 0, Math.PI * 2, Math.PI * 0.42, Math.PI * 0.4), M(0x3a2c22, 0.9), 0, 1.7, -0.03);
    const dome = add(new THREE.SphereGeometry(0.2, 18, 10, 0, Math.PI * 2, 0, Math.PI / 2), hat, 0, 1.73, 0); add(new THREE.CylinderGeometry(0.235, 0.235, 0.025, 20), hat, 0, 1.735, -0.02); add(new THREE.BoxGeometry(0.34, 0.05, 0.16), hat, 0, 1.745, -0.2); add(new THREE.BoxGeometry(0.26, 0.06, 0.04), M(0x232b33), 0, 1.7, 0.19); add(new THREE.BoxGeometry(0.1, 0.16, 0.03), M(0x232b33), 0, 1.66, 0.18); void dome;
    add(new THREE.BoxGeometry(0.3, 0.07, 0.04), M(0x9fd8ee, 0.1, 0.1), 0, 1.7, -0.165);
    const arms = [-1, 1].map((sd) => { const sh = new THREE.Group(); sh.position.set(sd * 0.34, 1.4, 0); g.add(sh); add(new THREE.SphereGeometry(0.1, 10, 8), vest, 0, 0, 0, sh); add(new THREE.CapsuleGeometry(0.075, 0.3, 4, 8), shirt, 0, -0.22, 0, sh); const fo = new THREE.Group(); fo.position.set(0, -0.42, 0); sh.add(fo); add(new THREE.CapsuleGeometry(0.065, 0.26, 4, 8), shirt, 0, -0.14, 0, fo); add(new THREE.SphereGeometry(0.095, 12, 10), M(0x1f2a33, 0.6), 0, -0.34, 0, fo); return { sh, fo }; });
    g.userData.arms = arms; return g;
  }
  const workers = X.map((x, i) => { const g = person([0xf1c232, 0x1cb9aa, 0xf08a3c, 0x7cc4ff][i], [0xf4f4f4, 0xffd24d, 0xf4f4f4, 0xcfeeff][i], SK[i]); g.position.set(x - 0.2, 0, 0.9); g.scale.setScalar(1.5); scene.add(g); return { g, arms: g.userData.arms, active: 0.1, ph: i * 1.7 }; });
  const sparks = [0, 1, 2, 3].map(() => new THREE.Mesh(new THREE.SphereGeometry(0.16, 10, 8), new THREE.MeshBasicMaterial({ color: 0xffd36b })));
  sparks[0].position.set(X[0] - 0.4, 1.35, -2.9); sparks[2].position.set(X[2] + 0.45, 1.3, -3.2);
  sparks[1].position.set(X[1], 1.5, -3.0); sparks[3].position.set(X[3] - 0.6, 1.3, -2.9); sparks[1].material.color.setHex(0xaef0ff); sparks[3].material.color.setHex(0x6bff9c); sparks.forEach((q) => { q.visible = false; scene.add(q); });
  const laser = new THREE.Mesh(new THREE.BoxGeometry(0.06, 1.3, 0.06), new THREE.MeshBasicMaterial({ color: 0xff5a45 })); laser.position.set(X[0] - 0.4, 1.8, -2.9); laser.visible = false; scene.add(laser);

  /* ---- moving parts of the four machines, driven by each station's real work ---- */
  const AN = { t: 0 }, mm = (w, h, d, c, metal) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), new THREE.MeshStandardMaterial({ color: c, roughness: metal ? 0.3 : 0.55, metalness: metal ? 0.7 : 0.1 })); m.castShadow = true; return m; };
  const cutHead = new THREE.Group(); cutHead.position.set(X[0] - 0.4, 2.9, -2.9); { const a = mm(0.9, 0.3, 0.7, 0xdfe6ea, true), b = mm(0.6, 0.8, 0.5, 0xe0654f), c = mm(0.14, 0.5, 0.14, 0x9aa6b0, true); b.position.y = -0.45; c.position.y = -1.0; const nz = new THREE.Mesh(new THREE.ConeGeometry(0.1, 0.22, 12), new THREE.MeshStandardMaterial({ color: 0xc9a14a, roughness: 0.3, metalness: 0.9 })); nz.rotation.x = Math.PI; nz.position.y = -1.34; const cb = mm(0.1, 0.9, 0.1, 0x15191d); cb.position.set(0.28, 0.35, 0); const hs = mm(0.5, 0.14, 0.5, 0x39414a, true); hs.position.y = 0.2; cutHead.add(a, b, c, nz, cb, hs); } scene.add(cutHead);
  const ram = new THREE.Group(); ram.position.set(X[1], 0, -3.0); { const a = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 1.1, 14), new THREE.MeshStandardMaterial({ color: 0xaab2b9, roughness: 0.3, metalness: 0.8 })), b = mm(2.4, 0.35, 0.8, 0x424b53, true); a.position.y = 2.6; b.position.y = 1.9; a.castShadow = true; [0.35, 0.7].forEach((y) => { const band = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.34, 0.07, 14), new THREE.MeshStandardMaterial({ color: 0xe6b422, roughness: 0.4, metalness: 0.5 })); band.position.y = 2.6 + y - 0.5; ram.add(band); }); const die = mm(1.9, 0.18, 0.6, 0x2a3036, true); die.position.y = 1.65; ram.add(a, b, die); } scene.add(ram);
  const weld = new THREE.Group(); weld.position.set(X[2] - 1.0, 2.95, -3.3); const torch = new THREE.Group(); torch.position.x = 1.45; { const a = mm(1.5, 0.22, 0.22, 0xf1c232), b = mm(0.15, 0.7, 0.15, 0x39414a, true), c = mm(0.12, 0.12, 0.12, 0x7fd6ff); a.position.x = 0.7; b.position.y = -0.35; c.position.y = -0.76; const jt = new THREE.Mesh(new THREE.SphereGeometry(0.17, 12, 10), new THREE.MeshStandardMaterial({ color: 0x39414a, roughness: 0.3, metalness: 0.8 })); jt.position.y = 0; torch.add(jt); const shield = mm(0.3, 0.05, 0.3, 0x20262c); shield.position.y = -0.62; torch.add(shield); weld.add(a); torch.add(b, c); weld.add(torch); } scene.add(weld);
  const probe = new THREE.Group(); probe.position.set(X[3] - 1.3, 2.7, -3.3); { const a = mm(0.4, 0.2, 0.3, 0xaeb6bd, true), b = mm(0.08, 0.8, 0.08, 0x8a929a, true), c = mm(0.5, 0.25, 0.4, 0x2fb8a8, true); b.position.y = -0.45; c.position.y = -0.95; const led = new THREE.Mesh(new THREE.SphereGeometry(0.05, 8, 6), new THREE.MeshBasicMaterial({ color: 0x6bff9c })); led.position.set(0.14, 0.02, 0.16); const lens = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.05, 14), new THREE.MeshStandardMaterial({ color: 0x0b1620, roughness: 0.1, metalness: 0.6 })); lens.position.y = -1.1; probe.add(a, b, c, led, lens); } scene.add(probe);
  const sweep = (u, n) => 0.5 - 0.5 * Math.cos(u * n * Math.PI * 2);
  const PH = [-1, -1, -1, -1], lerp = (a, b, k) => a + (b - a) * k;
  function animateMachines(dt, busy) {
    const k = 1 - Math.exp(-dt * 7);
    PH.forEach((v, i) => { if (busy[i] && PH[i] < 0) PH[i] = 0; });
    const mv = !reduced;
    const u0 = busy[0] ? S.ph[0] : -1, u1 = busy[1] ? S.ph[1] : -1, u2 = busy[2] ? S.ph[2] : -1, u3 = busy[3] ? S.ph[3] : -1;
    const hx = u0 >= 0 && mv ? X[0] - 1.3 + 1.9 * sweep(u0, 1.5) : X[0] - 0.4; cutHead.position.x = lerp(cutHead.position.x, hx, k);
    const pr = u1 >= 0 && mv ? Math.max(0, Math.sin(u1 * 6 * Math.PI - Math.PI / 2) * 0.5 + 0.5) : 0; ram.position.y = lerp(ram.position.y, -0.6 * pr, Math.min(1, k * 1.6));
    const wy = u2 >= 0 && mv ? Math.sin(u2 * 5 * Math.PI) * 0.32 : 0; weld.rotation.y = lerp(weld.rotation.y, wy, k); const dip = u2 >= 0 && mv ? 0.28 * (0.5 + 0.5 * Math.sin(u2 * 10 * Math.PI)) : 0; torch.position.y = lerp(torch.position.y, -dip, k);
    const px = u3 >= 0 && mv ? X[3] - 1.4 + 1.5 * sweep(u3, 2) : X[3] - 1.3; probe.position.x = lerp(probe.position.x, px, k);
    sparks[0].position.set(cutHead.position.x, 1.12, -2.9); laser.position.set(cutHead.position.x, 1.55, -2.9);
    sparks[2].position.set(weld.position.x + 1.45 * Math.cos(weld.rotation.y), weld.position.y - 0.8 + torch.position.y, weld.position.z - 1.45 * Math.sin(weld.rotation.y));
    sparks[3].position.set(probe.position.x, 1.55, -3.2); sparks[1].position.set(X[1], 1.28, -3.0);
    S.pr = pr;
  }

  /* ---- work stacks (one block per work step) ---- */
  const HK = window.HK, blockGeo = new THREE.BoxGeometry(1, 1, 1);
  const blocks = new THREE.InstancedMesh(blockGeo, new THREE.MeshPhysicalMaterial({ roughness: 0.22, metalness: 0.15, clearcoat: 0.8, clearcoatRoughness: 0.15 }), HK.TASKS.length); blocks.castShadow = blocks.receiveShadow = true; blocks.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  const bcol = new THREE.Color(); HK.TASKS.forEach((t, i) => blocks.setColorAt(i, bcol.setHex(TASK_COL[i]))); scene.add(blocks);
  const bpos = HK.TASKS.map(() => ({ x: 0, y: 0, h: 1, tx: 0, ty: 0, th: 1 })); let layoutSet = false;
  const rulers = X.map((x) => { const m = new Mb(); m.box(0.08, 1, 0.08, -0.75, 0, 0, TEAL, "glow"); m.box(0.08, 1, 0.08, 0.75, 0, 0, TEAL, "glow"); m.box(1.5, 0.08, 0.08, 0, 0, 0, TEAL, "glow"); const g = new THREE.Group(); m.build(g, false); g.position.set(x + STK_DX, 0, STK_Z); scene.add(g); return g; });
  const tlineM = new THREE.MeshStandardMaterial({ color: 0x2dd4bf, emissive: 0x1aa598, emissiveIntensity: 0.9 }), tline = new THREE.Mesh(new THREE.BoxGeometry(1, 0.16, 0.16), tlineM), tband = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ color: 0x2dd4bf, transparent: true, opacity: 0.12, side: THREE.DoubleSide, depthWrite: false })); scene.add(tline, tband);
  { const x0 = X[0] + STK_DX - 1.6, x1 = X[3] + STK_DX + 1.6; tline.scale.x = x1 - x0; tline.position.x = (x0 + x1) / 2; tline.position.z = STK_Z; tband.scale.set(x1 - x0, 1.2, 1); tband.position.set((x0 + x1) / 2, 0, STK_Z - 0.01); }
  let taktH = 3.45, stackTop = X.map(() => PLINTH);

  /* ---- hooks, parts, crates ---- */
  function tagTex() { const c = document.createElement('canvas'); c.width = 256; c.height = 160; const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, 256, 160); g.fillStyle = '#10222c'; g.fillRect(0, 0, 256, 38); g.fillStyle = '#fff'; g.font = '700 28px sans-serif'; g.textAlign = 'center'; g.fillText('ORDER', 128, 29); g.fillStyle = '#10222c'; g.lineWidth = 8;  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; }
  const HMAX = 16, hookMat = new THREE.MeshStandardMaterial({ color: 0x9aa6b2, roughness: 0.35, metalness: 0.8 });
  const carriers = new THREE.InstancedMesh(new THREE.BoxGeometry(0.7, 0.45, 0.7), hookMat, HMAX), rods = new THREE.InstancedMesh(new THREE.BoxGeometry(0.1, 1.9, 0.1), hookMat, HMAX),
    hooksJ = new THREE.InstancedMesh(new THREE.TorusGeometry(0.4, 0.07, 8, 18, Math.PI * 1.4), hookMat, HMAX),
    
    flags = new THREE.InstancedMesh(new THREE.BoxGeometry(0.22, 1.6, 0.12), new THREE.MeshStandardMaterial({ color: 0xff4d3d, emissive: 0x661008, roughness: 0.5 }), HMAX);
  [carriers, rods, hooksJ, flags].forEach((m) => { m.frustumCulled = false; m.castShadow = true; scene.add(m); });
  const tagMeshes = Array.from({ length: HMAX }, () => { const c = document.createElement('canvas'); c.width = 480; c.height = 300; const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; const m = new THREE.Mesh(new THREE.BoxGeometry(3.5, 2.19, 0.1), [0, 1, 2, 3, 4, 5].map((f) => new THREE.MeshStandardMaterial(f === 4 ? { map: t, roughness: 0.5 } : { color: 0x2a3946, roughness: 0.6 }))); m.castShadow = true; m.frustumCulled = false; m.userData = { c, t, key: '' }; scene.add(m); return m; });
  function drawTag(m, k, state) { const key = k + state; if (m.userData.key === key) return; m.userData.key = key; const c = m.userData.c, g = c.getContext('2d'), bg = state === 'caught' ? '#4ade80' : state === 'missed' ? '#ff7a6b' : '#f4c95d', ink = state === 'missed' ? '#2a0805' : state === 'caught' ? '#052b14' : '#10222c'; g.fillStyle = bg; g.fillRect(0, 0, 480, 300); g.fillStyle = '#10222c'; g.fillRect(0, 0, 480, 78); g.fillStyle = '#fff'; g.font = '800 52px IBM Plex Sans, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('ORDER', 240, 41); g.fillStyle = ink; g.font = '800 160px IBM Plex Sans, sans-serif'; g.fillText(String(k + 1), 240, state === 'open' ? 184 : 156); if (state !== 'open') { g.font = '800 58px IBM Plex Sans, sans-serif'; g.fillText(state === 'caught' ? '\u2713 Caught' : '\u2717 Missed', 240, 258); } m.userData.t.needsUpdate = true; }
  const PMAX = 60, partGeo = new THREE.BoxGeometry(1.1, 0.3, 0.8), parts = new THREE.InstancedMesh(partGeo, new THREE.MeshStandardMaterial({ roughness: 0.35, metalness: 0.7 }), PMAX); parts.frustumCulled = false; parts.castShadow = true; scene.add(parts);
  const lipGeo = new THREE.BoxGeometry(1.1, 0.4, 0.14), lips = new THREE.InstancedMesh(lipGeo, parts.material, PMAX); lips.frustumCulled = false; lips.castShadow = true; scene.add(lips);
  const crates = new THREE.InstancedMesh(new THREE.BoxGeometry(0.9, 0.7, 0.9), new THREE.MeshStandardMaterial({ color: 0xb8905a, roughness: 0.9 }), 60); crates.castShadow = true; scene.add(crates);
  { // finish line: chequered band on the floor and a gantry over the rail
    const chk = canvasTex(64, 416, (g) => { for (let r = 0; r < 13; r++) for (let c = 0; c < 2; c++) { g.fillStyle = (r + c) % 2 ? "#f4f6f7" : "#14181b"; g.fillRect(c * 32, r * 32, 32, 32); } });
    const band = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 6.6), new THREE.MeshStandardMaterial({ map: chk, roughness: 0.7 })); band.rotation.x = -Math.PI / 2; band.position.set(XFIN, 0.06, -0.4); band.receiveShadow = true; scene.add(band);
  }
  const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.28, 14, 10), new THREE.MeshBasicMaterial({ color: 0x555f68 })); lamp.position.set(XG, 4.2, BELT_Z + 1.1); scene.add(lamp);

  /* ---- camera ---- */
  const cam = new THREE.PerspectiveCamera(15, 1.7, 0.5, 600);
  const controls = new OrbitControls(cam, canvas); controls.enableDamping = true; controls.dampingFactor = 0.08; controls.maxPolarAngle = Math.PI * 0.47; controls.minDistance = 14; controls.maxDistance = 150; controls.enablePan = true; controls.screenSpacePanning = true;
  controls.minAzimuthAngle = -0.9; controls.maxAzimuthAngle = 0.9;
  const HOME = { p: new THREE.Vector3(6.5, 10.5, 34), t: new THREE.Vector3(6.5, 4.0, -1) };
  let tween = null; const ease = (t) => t * t * (3 - 2 * t);
  function home(instant) { fitHome(); if (instant || reduced) { cam.position.copy(HOME.p); controls.target.copy(HOME.t); tween = null; } else tween = { t: 0, p0: cam.position.clone(), t0: controls.target.clone() }; }
  function fitHome() { const aspect = (stage.clientWidth || 1200) / (stage.clientHeight || 700), d = Math.max(40, Math.min(130, 24 / (0.1317 * aspect))); HOME.p.set(6.9, 4.4 + d * 0.27, d); HOME.t.set(6.9, 4.1, -2.5); }
  fitHome(); cam.position.copy(HOME.p); controls.target.copy(HOME.t);

  /* ---- state the page gives us ---- */
  const S = { clock: 0, takt: 3, T0: 11, sim: null, counts: [2, 3, 2, 2], free: true, caught: 0, missed: 0, flashT: -9, flashOk: true };
  S.ph = [0, 0, 0, 0]; const api = { shipped: () => site.shipped(), truckInfo: () => site.truckInfo(S.sim), shippingIdle: () => site.shippingIdle(S.sim), fps: 0, state: S, home, camera: cam, dbg: () => ({ parts, lips, info: renderer.info }) };
  api.setLayout = (counts, takt) => { S.counts = counts.slice(); S.takt = takt; taktH = PLINTH + takt * HEIGHT_PER_MIN; layoutBlocks(!layoutSet); layoutSet = true; };
  api.setRun = (sim, clock, takt) => { S.sim = sim; S.clock = clock; if (takt) S.takt = takt; };
  api.setClock = (t) => { S.clock = t; };
  api.hooksShown = () => S.hv || []; api.showRulers = (on) => { rulers.forEach((r) => { r.visible = on; }); tline.visible = tband.visible = on; }; api.stackTop = (i) => stackTop[i]; api.taktHeight = () => taktH;
  api.project = (x, y, z) => { const v = new THREE.Vector3(x, y, z).project(cam), W = stage.clientWidth, H = stage.clientHeight; return { x: (v.x * 0.5 + 0.5) * W, y: (1 - (v.y * 0.5 + 0.5)) * H, behind: v.z > 1 }; };

  function layoutBlocks(instant) {
    const g = HK.groups(S.counts); let id = 0; stackTop = X.map(() => PLINTH);
    g.forEach((grp, i) => { let y = PLINTH; grp.forEach((t) => { const h = t.min * HEIGHT_PER_MIN - 0.06, b = bpos[HK.TASKS.findIndex((q) => q.id === t.id)]; b.tx = X[i] + STK_DX; b.ty = y + h / 2 + 0.03; b.th = h; if (instant) { b.x = b.tx; b.y = b.ty; b.h = b.th; } y += t.min * HEIGHT_PER_MIN; id++; }); stackTop[i] = y; });
    rulers.forEach((r) => { r.position.y = taktH; r.children.forEach((m) => { m.scale.y = 1; }); });
    rulers.forEach((r) => { r.position.y = taktH; r.scale.set(1, 1, 1); }); tline.position.y = taktH; tband.position.y = taktH - 0.6;
  }
  layoutBlocks(true);
  const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), P = new THREE.Vector3(), SC = new THREE.Vector3(1, 1, 1), tmpC = new THREE.Color();
  const setM = (mesh, i, x, y, z, sx, sy, sz) => { P.set(x, y, z); SC.set(sx || 1, sy || 1, sz || 1); M.compose(P, Q, SC); mesh.setMatrixAt(i, M); };
  const hide = (mesh, from) => { for (let i = from; i < mesh.count; i++) setM(mesh, i, 0, -50, 0, 0.0001, 0.0001, 0.0001); };

  let freeClock = 0;
  function draw(dt) {
    const sim = S.sim, t = S.clock, tk = S.takt, v = HOOK_GAP / tk, T0 = sim ? sim.T0 : 4 * tk, busy = X.map(() => false);
    // blocks glide to their place
    const a = 1 - Math.exp(-dt * 9);
    bpos.forEach((b, i) => { b.x += (b.tx - b.x) * a; b.y += (b.ty - b.y) * a; b.h += (b.th - b.h) * a; setM(blocks, i, b.x, b.y, STK_Z, 1.0, b.h, 1.0); });
    blocks.instanceMatrix.needsUpdate = true;
    // hooks
    const k0 = Math.max(0, Math.ceil((t - T0 - (24.2 - XFIN) / v) / tk)), k1 = Math.floor((t - T0 + (XFIN - (X[0] - 3.8 - HOOK_GAP - 0.1)) / v) / tk), N = sim ? sim.N : 1e9; let n = 0, np = 0; const missedFlag = []; S.hv = [];
    const DOCK_X = (XR - XFIN) / v;
    for (let k = k0; k <= k1 && k < N && n < HMAX; k++, n++) {
      const due = T0 + k * tk, enter = k * tk, x = XFIN + (t - due) * v, h = sim ? sim.hooks[k] : null;
      setM(carriers, n, x, RAIL_Y, BELT_Z); setM(rods, n, x, RAIL_Y - 0.2 - (DROP - 0.5) / 2, BELT_Z, 1, (DROP - 0.5) / 1.9, 1); P.set(x, RAIL_Y - DROP + 0.7, BELT_Z); Q.setFromAxisAngle(new THREE.Vector3(0, 0, 1), -0.7); M.compose(P, Q, new THREE.Vector3(1, 1, 1)); hooksJ.setMatrixAt(n, M); Q.identity();
      { const st = h && t >= due ? (h.caught ? 'caught' : 'missed') : 'open', tm = tagMeshes[n]; tm.visible = true; tm.position.set(x, RAIL_Y - 0.5, BELT_Z + 0.5); drawTag(tm, k, st); S.hv.push({ k, x, state: st }); }
      if (h && !h.caught && t >= due) setM(flags, n, x - 0.65, RAIL_Y + 0.05, BELT_Z + 0.5); else setM(flags, n, 0, -50, 0, 0.0001, 0.0001, 0.0001);
      // the part on this hook: it is loaded by operator 1 and changes as each step is done
      if (sim && np < PMAX) {
        const off = t - enter, d = sim.doneAt, loadAt = d[0];
        if (loadAt !== null && off >= loadAt - 1e-9 && !(h && !h.caught && x > XG + 1.2)) {
          if (!(h && h.caught && x > XR)) {
            let done = 0, bent = false; d.forEach((q, j) => { if (q !== null && off >= q - 1e-9) { done++; if (sim.station && HK.TASKS[j].id === 'bend') bent = true; } });
            const frac = done / d.length, fin = h && t >= due, bad = fin && !h.caught;
            tmpC.setHex(0xb4bcc5).lerp(col(0x1fc7b3), clamp01(frac)); if (bad) tmpC.lerp(col(0xe5605a), 0.65); parts.setColorAt(np, tmpC); lips.setColorAt(np, tmpC);
            const K = 2.1, yy = RAIL_Y - DROP, sway = Math.sin(t * 2 + k) * 0.03;
            setM(parts, np, x, yy, BELT_Z + 0.45 + sway, K, K, K); setM(lips, np, x, yy + 0.2 * K * (bent ? 1 : 0), BELT_Z + 0.45 - 0.33 * K, K, K * (bent ? 1 : 0.0001), K); np++;
          }
        }
        for (let i = 0; i < X.length; i++) { const w0 = i * tk, wl = Math.min(sim.times[i], tk); if (off >= w0 && off < w0 + tk && off - w0 < wl) { busy[i] = true; S.ph[i] = (off - w0) / wl; } }
      }
    }
    [carriers, rods, hooksJ, flags].forEach((m) => { hide(m, n); m.instanceMatrix.needsUpdate = true; }); for (let q = n; q < HMAX; q++) tagMeshes[q].visible = false;
    hide(crates, 0); crates.instanceMatrix.needsUpdate = true;
    hide(parts, np); hide(lips, np); parts.instanceMatrix.needsUpdate = lips.instanceMatrix.needsUpdate = true; if (parts.instanceColor) parts.instanceColor.needsUpdate = lips.instanceColor.needsUpdate = true;
    site.shipTick(sim, t, (XR - XFIN) / v, AN.t, sim && t >= sim.end ? dt * 3 : dt); site.inboundTick(sim, t, AN.t);
    parts.count = lips.count = PMAX;
    AN.t += dt; animateMachines(dt, busy);
    workers.forEach((W, i) => { W.active += ((busy[i] ? 1 : 0.1) - W.active) * Math.min(1, dt * 6); const a = W.active, ph = AN.t * 4 + W.ph, mvOn = !reduced; W.arms[1].sh.rotation.x = (1.0 * a + 0.12 + Math.sin(ph) * 0.3 * a) * (mvOn ? 1 : 0.6); W.arms[0].sh.rotation.x = (0.9 * a + 0.1 + Math.sin(ph + 2) * 0.26 * a) * (mvOn ? 1 : 0.6); W.arms[1].fo.rotation.x = 0.5 * a; W.arms[0].fo.rotation.x = 0.45 * a; if (mvOn) { const idle = 1 - a; W.g.rotation.y = 0.28 + Math.sin(ph * 0.5) * 0.1 * a + Math.sin(AN.t * 0.5 + W.ph) * 0.07 * idle; W.g.rotation.x = -0.08 * a * (0.5 + 0.5 * Math.sin(ph * 2)) - 0.02 * idle; W.g.position.x = X[i] - 0.2 + Math.sin(ph * 0.7) * 0.07 * a + Math.sin(AN.t * 0.8 + W.ph) * 0.03 * idle; } else W.g.rotation.y = 0.28; });
    sparks.forEach((q, i) => { q.visible = !reduced && (i === 1 ? busy[1] && S.pr > 0.85 : busy[i]); q.scale.setScalar(0.7 + 0.8 * Math.abs(Math.sin(AN.t * 14 + i * 3))); }); laser.visible = busy[0] && !reduced;
    // gate lamp: shows the last order for a moment
    let lampC = 0x555f68; if (sim) { for (const h of sim.hooks) { if (t >= h.due && t < h.due + 1.0) { lampC = h.caught ? 0x34ff8a : 0xff4d3d; } } } lamp.material.color.setHex(lampC);
    // the takt rulers glow when a stack is over
    rulers.forEach((r, i) => { const over = stackTop[i] > taktH + 0.001; r.children.forEach((m) => { m.visible = true; }); r.userData.over = over; });
  }

  /* ---- loop ---- */
  let last = performance.now(), fr = 0, acc = 0;
  api.tick = (now) => {
    const dt = Math.min(0.1, (now - last) / 1000); last = now; fr++; acc += dt; if (acc > 1.5) { api.fps = fr / acc; fr = 0; acc = 0; }
    if (tween) { tween.t = Math.min(1, tween.t + dt / 0.9); const e = ease(tween.t); cam.position.lerpVectors(tween.p0, HOME.p, e); controls.target.lerpVectors(tween.t0, HOME.t, e); if (tween.t >= 1) tween = null; }
    controls.update(); fleet.update && fleet.update(dt); site.update(dt, AN.t); if (!S.sim) { freeClock += dt * 2.5; S.clock = freeClock; }
    draw(dt); renderer.render(scene, cam);
  };
  api.freeRun = (on) => { if (on) { S.sim = null; } };
  function resize() { const W = stage.clientWidth, H = stage.clientHeight; if (!W || !H) return; renderer.setSize(W, H, false); cam.aspect = W / H; cam.updateProjectionMatrix(); }
  window.addEventListener("resize", () => { resize(); if (!tween) { const keep = cam.position.clone(); void keep; } }); resize();
  return api;
}
