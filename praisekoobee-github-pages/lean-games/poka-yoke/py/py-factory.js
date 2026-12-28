/* Poka-Yoke: The Error-Proofing Factory. 3D factory models (stations, conveyor, error-proofing devices).
   three.js (MIT, vendored). Everything is built from basic shapes. The factory only draws; it never decides anything. */
import * as THREE from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";

export const STPOS = { 1: [-30, -9], 2: [-19, -9], 3: [-8, -9], 4: [3, -9], 5: [14, -9], 6: [13, 9], 7: [0, 9], 8: [-26, 9] };
export const ROWA = { 1: 1, 2: 1, 3: 1, 4: 1, 5: 1 };           // top row: operator on the north side
export const SC = 1.2;
export const BELT_Y = 1.12, DOCK_Y = 1.3;
export const PATH = [
  { p: [-41, -9], y: BELT_Y }, { p: STPOS[1], y: BELT_Y, st: 1 }, { p: STPOS[2], y: BELT_Y, st: 2 }, { p: STPOS[3], y: BELT_Y, st: 3 }, { p: STPOS[4], y: BELT_Y, st: 4 }, { p: STPOS[5], y: BELT_Y, st: 5 },
  { p: [25, -9], y: BELT_Y }, { p: [25, 9], y: BELT_Y }, { p: STPOS[6], y: BELT_Y, st: 6 }, { p: STPOS[7], y: BELT_Y, st: 7 }, { p: [-14, 9], y: BELT_Y },
  { p: [-26, 9], y: DOCK_Y + 0.15, st: 8 }, { p: [-26, 12.2], y: DOCK_Y + 0.15 }
];

const matCache = {};
export function mat(c, r, m, e, ei, tr) { const k = [c, r, m, e, ei, tr].join("|"); return matCache[k] || (matCache[k] = new THREE.MeshStandardMaterial({ color: c, roughness: r == null ? 0.6 : r, metalness: m || 0, emissive: e || 0, emissiveIntensity: ei || 0, transparent: !!tr, opacity: tr || 1, depthWrite: !tr })); }
const VM = {
  matte: new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.82 }),
  paint: new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.4, metalness: 0.25 }),
  metal: new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.32, metalness: 0.85 })
};
function tint(g, c) { const col = new THREE.Color(c), n = g.attributes.position.count, a = new Float32Array(n * 3); for (let i = 0; i < n; i++) { a[i * 3] = col.r; a[i * 3 + 1] = col.g; a[i * 3 + 2] = col.b; } g.setAttribute("color", new THREE.BufferAttribute(a, 3)); return g; }
/* Collects boxes and cylinders and merges them into three meshes (matte, painted, metal): few draw calls. */
export class Mb {
  constructor() { this.l = { matte: [], paint: [], metal: [] }; }
  box(w, h, d, x, y, z, c, k, ry) { const g = new THREE.BoxGeometry(w, h, d); if (ry) g.rotateY(ry); g.translate(x, y, z); this.l[k || "paint"].push(tint(g, c)); return this; }
  cyl(rt, rb, h, x, y, z, c, k, rx, rz, seg) { const g = new THREE.CylinderGeometry(rt, rb, h, seg || 14); if (rx) g.rotateX(rx); if (rz) g.rotateZ(rz); g.translate(x, y, z); this.l[k || "metal"].push(tint(g, c)); return this; }
  build(parent, cast) {
    Object.keys(this.l).forEach((k) => { if (!this.l[k].length) return; const g = mergeGeometries(this.l[k].map((q) => (q.index ? q.toNonIndexed() : q)), false); const m = new THREE.Mesh(g, VM[k]); m.castShadow = cast !== false; m.receiveShadow = true; parent.add(m); });
    return parent;
  }
}
export function bx(parent, w, h, d, x, y, z, m, cast) { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); o.position.set(x, y, z); if (cast !== false) { o.castShadow = true; o.receiveShadow = true; } parent.add(o); return o; }
export function cy(parent, r, h, x, y, z, m, seg) { const o = new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, seg || 16), m); o.position.set(x, y, z); o.castShadow = true; parent.add(o); return o; }
export function tex(w, h, draw) { const c = document.createElement("canvas"); c.width = w; c.height = h; draw(c.getContext("2d"), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; }

const STEEL = 0x9aa5b1, DARK = 0x2a3037, YEL = 0xe8b83a, BLUE = 0x2d5a8a, ORG = 0xd9772b, GRY = 0x5a6670, LGRY = 0xb9c1c8, RED = 0xc4392b, GRN = 0x2fb870;

/* screens and signs made on a canvas */
function screenTex(lines, bg, fg) { return tex(256, 128, (g, w, h) => { g.fillStyle = bg || "#0b1a12"; g.fillRect(0, 0, w, h); g.fillStyle = fg || "#5df29a"; g.font = "bold 26px 'IBM Plex Sans',Arial"; lines.forEach((t, i) => g.fillText(t, 12, 36 + i * 34)); }); }
function screen(parent, w, h, x, y, z, lines, bg, fg, ry) { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: screenTex(lines, bg, fg), emissive: 0xffffff, emissiveMap: null, emissiveIntensity: 0, roughness: 0.4 })); m.material.emissive.set(0x222222); m.position.set(x, y, z); if (ry) m.rotation.y = ry; parent.add(m); return m; }

/* ---------- the nine steps of the line, in the station's own frame: belt along x at y = BELT_Y, operator side is +z ---------- */
function stationModel(n, g) {
  const b = new Mb();
  // common: floor pad, supports under the belt, operator mat
  b.box(8.6, 0.04, 5.6, 0, 0.02, 0, 0x5d666c, "matte");
  b.box(8.6, 0.04, 0.16, 0, 0.045, 2.8, YEL, "matte"); b.box(8.6, 0.04, 0.16, 0, 0.045, -2.8, YEL, "matte");
  b.box(2.2, 0.03, 1.1, 0, 0.06, 2.0, 0x3c4a2e, "matte");
  const parts = {};
  if (n >= 2 && n <= 7 && n !== 5) {   // task light over the bench, posts, and a monitor
    b.box(0.07, 2.9, 0.07, -2.0, 1.45, -2.5, DARK); b.box(0.07, 2.9, 0.07, 2.0, 1.45, -2.5, DARK); b.box(4.2, 0.07, 0.07, 0, 2.9, -2.5, DARK); b.box(3.4, 0.07, 0.34, 0, 2.72, -2.0, 0xf6f6f0, "matte");
    b.box(0.6, 0.42, 0.05, 1.4, 1.2, -2.35, 0x14181c, "matte"); b.box(0.12, 0.22, 0.1, 1.4, 0.98, -2.25, 0x2a2f35, "metal");
  }
  if (n === 1) {   // material identification: plate rack, two bundles with different grade tags, scan table, pillar
    b.box(0.12, 2.6, 0.12, -3.4, 1.3, -2.6, BLUE); b.box(0.12, 2.6, 0.12, -1.0, 1.3, -2.6, BLUE); b.box(0.12, 2.6, 0.12, -3.4, 1.3, -1.6, BLUE); b.box(0.12, 2.6, 0.12, -1.0, 1.3, -1.6, BLUE);
    for (let lv = 0; lv < 3; lv++) { b.box(2.6, 0.1, 1.1, -2.2, 0.55 + lv * 0.85, -2.1, ORG); }
    for (let i = 0; i < 5; i++) b.box(2.3, 0.07, 0.9, -2.2, 0.68 + i * 0.07, -2.1, 0x8f9aa5, "metal");
    for (let i = 0; i < 4; i++) b.box(2.3, 0.07, 0.9, -2.2, 1.53 + i * 0.07, -2.1, 0x7e8993, "metal");
    b.box(0.06, 0.2, 0.95, -3.0, 0.88, -2.1, 0xe5533d, "matte"); b.box(0.06, 0.2, 0.95, -1.4, 1.74, -2.1, 0x4aa3df, "matte");
    b.box(1.6, 0.9, 0.9, 2.4, 0.45, -1.9, GRY); b.box(1.7, 0.06, 1.0, 2.4, 0.93, -1.9, LGRY, "metal"); b.cyl(0.04, 0.04, 0.6, 2.9, 1.25, -1.9, DARK); b.box(0.5, 0.35, 0.05, 2.4, 1.5, -2.3, 0x14181c);
    b.box(1.0, 0.7, 0.7, 1.0, 0.35, -1.9, 0x8a6a3a, "matte");
  }
  if (n === 2) {   // orientation: loading table with a symmetric fixture plate and two round locating holes, bracket box
    b.box(2.6, 0.9, 1.3, -0.4, 0.45, -1.9, GRY); b.box(2.7, 0.07, 1.4, -0.4, 0.93, -1.9, LGRY, "metal");
    b.box(1.0, 0.1, 0.8, -0.4, 1.02, -1.9, 0x424b53, "metal"); for (const sx of [-0.25, 0.25]) b.cyl(0.07, 0.07, 0.04, -0.4 + sx, 1.08, -1.9, 0x111417, "matte");
    b.box(1.0, 0.7, 0.8, 2.2, 0.35, -1.9, 0x8a6a3a, "matte"); for (let i = 0; i < 3; i++) b.box(0.55, 0.08, 0.38, 2.2, 0.76 + i * 0.1, -1.9, STEEL, "metal");
    b.box(0.05, 1.5, 0.05, -2.2, 0.75, -2.3, DARK); b.box(0.9, 0.55, 0.04, -2.2, 1.65, -2.3, 0xeeeeee, "matte");
  }
  if (n === 3) {   // assembly: bench with four bins (two look-alike), fixture, spec board
    b.box(4.2, 0.9, 1.2, 0.0, 0.45, -1.9, GRY); b.box(4.3, 0.07, 1.3, 0.0, 0.93, -1.9, 0xd7dcdf, "metal");
    const bins = [0xe5b83a, 0x4aa3df, 0xaeb6bd, 0xb7bfc6];
    bins.forEach((c, i) => { const x = -1.5 + i * 0.95; b.box(0.8, 0.28, 0.65, x, 1.1, -2.2, c); b.box(0.78, 0.02, 0.6, x, 1.26, -2.2, 0x1a1f24, "matte"); });
    for (let i = 0; i < 6; i++) { b.box(0.16, 0.08, 0.28, -1.5 + 2 * 0.95 - 0.25 + (i % 3) * 0.24, 1.3, -2.3 + Math.floor(i / 3) * 0.2, 0xb7bfc6, "metal"); b.box(0.16, 0.08, 0.30, -1.5 + 3 * 0.95 - 0.25 + (i % 3) * 0.24, 1.3, -2.3 + Math.floor(i / 3) * 0.2, 0xb7bfc6, "metal"); }
    b.box(1.0, 0.18, 0.8, 1.5, 1.05, -1.4, 0x424b53, "metal"); b.box(0.08, 1.5, 0.08, 2.5, 0.75, -2.4, DARK); b.box(1.1, 0.7, 0.04, 2.5, 1.7, -2.4, 0xf4f4f0, "matte");
  }
  if (n === 4) {   // fasteners: torque tool on a balancer arm, tray of bolts, plate with four holes
    b.box(3.0, 0.9, 1.2, 0, 0.45, -1.9, GRY); b.box(3.1, 0.07, 1.3, 0, 0.93, -1.9, LGRY, "metal");
    b.box(0.1, 2.8, 0.1, 1.4, 1.4, -2.6, DARK); b.box(1.8, 0.07, 0.07, 0.6, 2.7, -2.6, DARK); b.cyl(0.06, 0.06, 0.9, -0.2, 2.2, -2.3, 0x2a2f35, "metal"); b.cyl(0.1, 0.1, 0.35, -0.2, 1.55, -2.3, ORG, "paint");
    b.box(0.05, 0.9, 0.05, -0.2, 2.6, -2.3, 0x1d2126); b.cyl(0.03, 0.03, 1.2, 0.9, 2.5, -2.4, 0x1d2126, "matte", 0, Math.PI / 2, 6); b.box(0.3, 0.42, 0.3, -0.2, 1.75, -2.3, 0x2d5a8a, "paint");
    b.box(0.9, 0.08, 0.6, -1.0, 1.0, -1.7, 0x3b4148, "metal"); for (let i = 0; i < 24; i++) b.cyl(0.03, 0.03, 0.12, -1.3 + (i % 8) * 0.085, 1.06, -1.9 + Math.floor(i / 8) * 0.12, 0xd2d6d9, "metal", Math.PI / 2, 0, 6);
    b.box(0.8, 0.1, 0.6, 0.9, 1.02, -1.5, 0x555f68, "metal"); for (const [x, z] of [[-0.25, -0.18], [0.25, -0.18], [-0.25, 0.18], [0.25, 0.18]]) b.cyl(0.04, 0.04, 0.03, 0.9 + x, 1.08, -1.5 + z, 0x0f1114, "matte");
  }
  if (n === 5) {   // machining: CNC cell with guarding and a control panel
    b.box(3.6, 2.2, 2.2, 0.2, 1.1, -2.6, 0xdfe3e6); b.box(3.7, 0.15, 2.3, 0.2, 2.25, -2.6, BLUE); b.box(1.4, 1.1, 0.06, -0.2, 1.4, -1.46, 0x1d2a35, "metal");
    b.box(0.06, 1.3, 0.1, -0.9, 1.4, -1.45, 0xaab2b9, "metal"); b.box(0.06, 1.3, 0.1, 0.5, 1.4, -1.45, 0xaab2b9, "metal"); b.box(1.5, 0.08, 0.1, -0.2, 2.02, -1.45, 0xaab2b9, "metal"); b.box(1.5, 0.08, 0.1, -0.2, 0.78, -1.45, 0xaab2b9, "metal");
    b.box(0.5, 0.35, 0.5, -0.2, 1.3, -2.3, 0x59626a, "metal"); b.cyl(0.14, 0.14, 0.3, -0.2, 1.35, -2.0, 0x9aa5b1, "metal", Math.PI / 2, 0, 16);
    b.box(1.1, 0.6, 0.9, -2.6, 0.3, -2.9, 0x2d5a8a, "paint"); b.box(0.5, 0.3, 0.6, 2.2, 2.55, -2.6, YEL, "paint"); b.cyl(0.07, 0.07, 0.3, 2.2, 2.65, -2.6, GRN, "paint");
    b.box(0.08, 2.0, 0.08, 1.5, 1.1, -1.4, 0x59626a, "metal"); b.box(0.6, 0.06, 0.06, 1.3, 2.0, -1.4, 0x59626a, "metal"); b.box(0.42, 0.3, 0.1, 1.1, 1.75, -1.35, 0x14181c, "matte");
    b.box(0.5, 1.3, 0.5, 2.5, 0.65, -2.3, 0xcbd1d6); b.box(0.45, 0.3, 0.1, 2.5, 1.5, -2.02, 0x0d1115, "matte");
    b.box(0.08, 1.6, 0.08, -2.3, 0.8, -0.9, YEL); b.box(0.08, 1.6, 0.08, 2.3, 0.8, -0.9, YEL); b.box(4.6, 0.06, 0.06, 0, 1.55, -0.9, YEL); b.box(4.6, 0.06, 0.06, 0, 0.55, -0.9, YEL);
    b.box(0.2, 0.04, 0.9, 0, 1.0, -1.2, 0x333b42, "metal");
    b.box(2.0, 1.05, 0.04, 0.2, 1.4, -3.72, 0x59626a, "metal"); b.box(1.8, 0.85, 0.05, 0.2, 1.4, -3.74, 0x1d2a35, "metal"); b.box(3.6, 0.12, 0.05, 0.2, 0.5, -3.72, YEL); b.box(0.9, 0.5, 0.04, -1.3, 1.9, -3.72, 0xeeeeee, "matte"); b.box(0.5, 0.3, 0.05, -1.3, 1.9, -3.74, RED, "matte");
  }
  if (n === 6) {   // inspection: gauge table, final-inspection gauge fixture, reject bin
    b.box(2.8, 0.9, 1.2, 0, 0.45, -1.9, GRY); b.box(2.9, 0.07, 1.3, 0, 0.93, -1.9, 0x2a2f35, "metal");
    b.box(0.08, 0.9, 0.08, -0.5, 1.4, -1.5, 0xaeb6bd, "metal"); b.box(0.08, 0.9, 0.08, 0.9, 1.4, -1.5, 0xaeb6bd, "metal"); b.box(1.5, 0.1, 0.12, 0.2, 1.88, -1.5, 0xaeb6bd, "metal"); b.cyl(0.03, 0.03, 0.4, 0.2, 1.65, -1.5, 0x2a2f35); b.box(0.4, 0.3, 0.04, 1.4, 1.5, -2.45, 0x14181c);
    b.box(0.9, 0.5, 0.6, 0.2, 1.2, -1.9, 0xaeb6bd, "metal"); b.box(0.15, 0.5, 0.15, 0.2, 1.6, -1.9, BLUE); b.box(0.9, 0.5, 0.05, -0.9, 1.5, -2.45, 0x14181c);
    b.box(0.9, 0.7, 0.8, 2.4, 0.35, -1.9, RED, "matte"); b.box(0.82, 0.04, 0.72, 2.4, 0.72, -1.9, 0x1a1f24, "matte");
    b.box(0.9, 0.7, 0.8, -2.4, 0.35, -1.9, 0x3b7ea1, "matte");
  }
  if (n === 7) {   // packaging and labeling: table, label printer, three label rolls, cartons
    b.box(3.4, 0.9, 1.2, 0, 0.45, -1.9, GRY); b.box(3.5, 0.07, 1.3, 0, 0.93, -1.9, 0xd7dcdf, "metal");
    b.box(0.8, 0.4, 0.6, -0.9, 1.17, -2.0, 0x2a2f35); b.box(0.5, 0.05, 0.5, -0.9, 1.4, -2.0, 0x3d474f, "metal");
    b.box(0.08, 1.2, 0.08, 1.9, 1.5, -2.3, 0x59626a, "metal"); b.box(1.0, 0.07, 0.07, 1.4, 2.1, -2.3, 0x59626a, "metal"); b.box(0.4, 0.25, 0.3, 0.95, 1.95, -2.3, 0x2d5a8a, "paint"); b.box(0.12, 0.3, 0.12, 0.95, 1.7, -2.3, 0xe5533d, "paint");
    [0x4aa3df, 0xe8b83a, 0xe5533d].forEach((c, i) => { b.cyl(0.2, 0.2, 0.16, 0.35 + i * 0.5, 1.08, -2.2, c, "matte", Math.PI / 2, 0, 18); });
    for (let i = 0; i < 6; i++) b.box(0.9, 0.55, 0.7, 2.7, 0.3 + i % 3 * 0.57, -1.9 + Math.floor(i / 3) * 0.0, 0xb8905a, "matte");
    b.box(0.9, 0.55, 0.7, -2.5, 0.3, -1.9, 0xb8905a, "matte");
  }
  if (n === 8) {   // shipping: raised dock; the fleet draws the truck
    b.box(7.0, 1.2, 6.0, 0, 0.6, 0, 0x7d858c, "matte"); b.box(7.0, 0.1, 0.2, 0, 1.0, 3.05, 0x1d2126, "matte"); b.box(0.5, 0.7, 0.3, -2.4, 0.5, 3.1, 0x1d2126, "matte"); b.box(0.5, 0.7, 0.3, 2.4, 0.5, 3.1, 0x1d2126, "matte"); b.box(7.1, 0.06, 0.3, 0, 1.23, 2.9, YEL); b.box(7.0, 3.6, 0.3, 0, 1.9, -3.1, 0xaab2b9, "matte"); b.box(3.6, 3.2, 0.2, 0, 1.7, -2.95, 0x39424a, "metal"); b.box(3.2, 3.0, 0.1, 0, 1.6, -2.9, 0x1d2126, "matte");
  }
  if (n !== 8) { const sh = new THREE.Mesh(new THREE.PlaneGeometry(5.2, 2.2), new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.16, depthWrite: false })); sh.rotation.x = -Math.PI / 2; sh.position.set(0, 0.075, -1.9); g.add(sh); }
  b.build(g);
  return parts;
}

/* belt and rollers between the nodes of PATH */
export function buildBelt(parent) {
  const b = new Mb();
  for (let i = 0; i < PATH.length - 1; i++) {
    const A = PATH[i], B = PATH[i + 1], dx = B.p[0] - A.p[0], dz = B.p[1] - A.p[1], L = Math.hypot(dx, dz), dy = B.y - A.y;
    const mx = (A.p[0] + B.p[0]) / 2, mz = (A.p[1] + B.p[1]) / 2, my = (A.y + B.y) / 2 - 0.1;
    const ang = -Math.atan2(dz, dx), slope = Math.atan2(dy, L);
    const g = new THREE.Group(); g.position.set(mx, my, mz); g.rotation.y = ang;
    const inner = new THREE.Group(); inner.rotation.z = slope; g.add(inner);
    const m = new Mb();
    m.box(L, 0.1, 0.9, 0, 0, 0, 0x242a30, "matte"); m.box(L, 0.16, 0.06, 0, 0.06, 0.48, 0xaab2b9, "metal"); m.box(L, 0.16, 0.06, 0, 0.06, -0.48, 0xaab2b9, "metal");
    for (let k = 0; k < L; k += 0.7) m.cyl(0.04, 0.04, 0.84, -L / 2 + k + 0.2, 0.06, 0, 0x6f7a84, "metal", Math.PI / 2, 0, 8);
    m.build(inner);
    parent.add(g);
    for (let k = 0; k < L; k += 3) { const t = k / L; const y0 = A.y + dy * t; b.box(0.1, y0 - 0.15, 0.1, A.p[0] + dx * t, (y0 - 0.15) / 2, A.p[1] + dz * t, 0x59626a, "metal"); }
  }
  b.build(parent);
}

/* The small devices that appear when the learner installs a tool. Each is built facing the belt (+z) and returns a pulse function. */
export function toolProp(id) {
  const g = new THREE.Group(), b = new Mb(); let glow = null, bar = null;
  const lamp = (x, y, z, c, r) => { const m = new THREE.Mesh(new THREE.SphereGeometry(r || 0.06, 12, 10), new THREE.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: 0.8 })); m.position.set(x, y, z); g.add(m); return m; };
  if (id === "keyed") { b.box(1.2, 0.06, 0.8, 0, 0.03, 0, 0x2f353b, "metal"); [[0, -0.28, 0.72, 0.07], [-0.36, -0.02, 0.07, 0.55], [0.36, -0.02, 0.07, 0.55], [-0.24, 0.26, 0.24, 0.07], [0.24, 0.26, 0.24, 0.07]].forEach(([x, z, w, d]) => b.box(w, 0.2, d, x, 0.16, z, YEL, "paint")); b.box(0.14, 0.2, 0.14, 0.28, 0.16, -0.18, ORG, "paint"); b.box(0.5, 0.01, 0.38, -0.02, 0.07, 0, 0x14181c, "matte"); glow = lamp(-0.5, 0.2, 0.32, 0xe5533d, 0.045); }
  else if (id === "pins") { b.box(1.2, 0.06, 0.8, 0, 0.03, 0, 0x2f353b, "metal"); b.cyl(0.075, 0.075, 0.3, -0.28, 0.21, -0.05, YEL, "paint"); b.cyl(0.045, 0.045, 0.3, 0.3, 0.21, 0.12, YEL, "paint"); b.cyl(0.095, 0.095, 0.03, -0.28, 0.075, -0.05, ORG, "paint"); b.box(0.5, 0.02, 0.38, 0.0, 0.07, 0.0, 0x14181c, "matte"); glow = lamp(-0.5, 0.2, 0.32, 0xe5533d, 0.045); }
  else if (id === "guide") { b.box(1.2, 0.06, 0.8, 0, 0.03, 0, 0x2f353b, "metal"); b.box(0.07, 0.26, 0.62, -0.33, 0.19, 0.0, 0x4aa3df, "paint", 0.32); b.box(0.07, 0.26, 0.62, 0.33, 0.19, 0.0, 0x4aa3df, "paint", -0.32); b.box(0.45, 0.2, 0.08, 0, 0.16, -0.3, 0x4aa3df, "paint"); glow = lamp(-0.5, 0.2, 0.32, 0xe5533d, 0.045); }
  else if (id === "presence") { [-0.3, 0.3].forEach((z, i) => { b.cyl(0.035, 0.035, 0.85, 0, 0.425, z, 0x59626a); b.box(0.14, 0.2, 0.16, 0, 0.86, z, i ? 0x1d2a35 : 0x2d5a8a, "paint"); b.cyl(0.035, 0.035, 0.03, 0, 0.86, z - Math.sign(z) * 0.09, i ? 0x8fd6ff : 0x5dd5ff, "metal", Math.PI / 2); }); b.box(0.2, 0.03, 0.9, 0, 0.01, 0, 0x2f353b, "metal"); glow = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.5, 8), new THREE.MeshBasicMaterial({ color: 0x5dd5ff, transparent: true, opacity: 0.95 })); glow.rotation.x = Math.PI / 2; glow.position.set(0, 0.86, 0); g.add(glow); }
  else if (id === "counter") { b.cyl(0.03, 0.03, 1.3, 0, 0.65, 0, 0x59626a); b.box(0.5, 0.34, 0.14, 0, 1.4, 0, 0x2a2f35); screen(g, 0.4, 0.2, 0, 1.4, 0.075, ["COUNT 4/4"], "#0b1a12", "#5df29a"); }
  else if (id === "barcode") { b.box(0.1, 1.5, 0.1, 0, 0.75, -0.8, DARK); b.box(0.1, 1.5, 0.1, 0, 0.75, 0.8, DARK); b.box(0.2, 0.14, 1.8, 0, 1.5, 0, DARK); b.box(0.3, 0.22, 0.34, 0, 1.38, 0, 0x2d5a8a, "paint"); b.box(0.16, 0.14, 0.04, 0, 1.28, 0.0, 0xff3030, "metal"); b.box(0.12, 0.3, 0.4, 0, 1.25, 0.82, 0x14181c); glow = new THREE.Mesh(new THREE.PlaneGeometry(0.05, 1.1), new THREE.MeshBasicMaterial({ color: 0xff3030, transparent: true, opacity: 0.8 })); glow.position.set(0, 1.2, 0); glow.rotation.x = -Math.PI / 2; g.add(glow); }
  else if (id === "vision") { b.box(0.1, 2.3, 0.1, 0, 1.15, -0.8, GRY); b.box(0.1, 2.3, 0.1, 0, 1.15, 0.8, GRY); b.box(0.14, 0.12, 1.8, 0, 2.3, 0, GRY); b.box(0.32, 0.22, 0.32, 0, 2.1, 0, 0x14181c); b.cyl(0.19, 0.19, 0.06, 0, 1.96, 0, 0xf4f4f4, "matte"); glow = new THREE.Mesh(new THREE.ConeGeometry(0.55, 0.95, 16, 1, true), new THREE.MeshBasicMaterial({ color: 0xfff1b0, transparent: true, opacity: 0.1, depthWrite: false, side: THREE.DoubleSide })); glow.position.set(0, 1.45, 0); g.add(glow); }
  else if (id === "seqv") { b.box(0.16, 1.5, 0.16, 0, 0.75, 0, DARK); for (let i = 0; i < 5; i++) lamp(0, 0.35 + i * 0.25, 0.1, 0x2fb870, 0.07); b.box(0.5, 0.16, 0.1, 0, 1.6, 0.05, 0x14181c); }
  else if (id === "warn") { b.cyl(0.04, 0.04, 1.2, 0, 0.6, 0, 0x59626a); glow = lamp(0, 1.4, 0, 0xe5533d, 0.1); lamp(0, 1.22, 0, 0xe8b83a, 0.09); b.cyl(0.11, 0.11, 0.04, 0, 1.16, 0, 0x14181c); }
  else if (id === "interlock") { b.box(0.14, 1.7, 0.14, 0, 0.85, -0.8, YEL); b.box(0.14, 1.7, 0.14, 0, 0.85, 0.8, YEL); b.box(0.14, 0.14, 1.74, 0, 1.7, 0, YEL); b.box(0.22, 0.34, 0.28, 0, 1.3, 0.8, 0x14181c); b.box(0.04, 0.12, 0.12, 0.13, 1.35, 0.8, 0xe8b83a, "paint"); b.box(0.04, 0.1, 0.1, 0.13, 1.2, 0.8, RED, "paint"); bar = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.5, 1.5), new THREE.MeshStandardMaterial({ color: 0xe0701f, roughness: 0.5, transparent: true, opacity: 0.55 })); bar.position.set(0, 1.5, 0); g.add(bar); glow = lamp(0, 1.82, 0.8, 0xe8b83a, 0.07); }
  else if (id === "holder") { b.box(1.2, 0.06, 0.8, 0, 0.03, 0, 0x2f353b, "metal"); b.box(1.05, 0.2, 0.62, 0, 0.16, 0, 0x4a525b, "metal"); b.box(0.42, 0.04, 0.42, -0.27, 0.27, 0, 0x0d1115, "matte"); b.cyl(0.19, 0.19, 0.04, 0.27, 0.27, 0, 0x0d1115, "matte", 0, 0, 24); b.box(0.46, 0.02, 0.46, -0.27, 0.265, 0, YEL, "paint"); b.cyl(0.215, 0.215, 0.02, 0.27, 0.265, 0, YEL, "paint", 0, 0, 24); glow = lamp(0, 0.2, 0.34, 0xe5533d, 0.045); }
  else if (id === "checklist") { b.cyl(0.03, 0.03, 1.1, 0, 0.55, 0, 0x59626a); b.box(0.5, 0.36, 0.05, 0, 1.2, 0, 0x14181c); screen(g, 0.44, 0.3, 0, 1.2, 0.03, ["[x] Step 1", "[x] Step 2", "[ ] Step 3"], "#10202c", "#8fd6ff"); }
  else if (id === "prodid") { b.box(0.22, 1.2, 0.22, 0, 0.6, 0, GRY); b.box(0.45, 0.45, 0.12, 0, 1.35, 0.1, 0x14181c); glow = lamp(0, 1.35, 0.17, 0x5dd5ff, 0.07); b.cyl(0.18, 0.18, 0.02, 0, 1.6, 0.1, 0x5dd5ff, "metal", Math.PI / 2); }
  else if (id === "recipe") { b.box(0.16, 1.1, 0.16, 0, 0.55, 0, GRY); b.box(0.62, 0.42, 0.08, 0, 1.25, 0, 0x14181c); screen(g, 0.54, 0.34, 0, 1.25, 0.05, ["RECIPE R-45", "OK 150-170"], "#10202c", "#8fd6ff"); }
  else if (id === "autorej") { b.box(0.14, 0.14, 1.0, 0, 1.3, 1.3, GRY, "metal"); glow = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.34, 0.5), mat(RED, 0.5)); glow.position.set(0, 1.1, 0.95); g.add(glow); b.box(1.0, 0.5, 0.9, 0, 0.25, -1.9, RED, "matte"); b.box(0.92, 0.04, 0.82, 0, 0.5, -1.9, 0x1a1f24, "matte"); }
  else if (id === "visual") { b.box(0.05, 1.3, 0.05, 0, 0.65, 0, 0x59626a); b.box(0.7, 0.5, 0.04, 0, 1.3, 0, 0xf4f4f0, "matte"); b.box(0.2, 0.12, 0.05, -0.2, 1.4, 0.02, 0xe5533d, "matte"); b.box(0.2, 0.12, 0.05, 0.1, 1.4, 0.02, 0x4aa3df, "matte"); b.box(0.5, 0.05, 0.05, 0, 1.2, 0.02, 0x2a2f35, "matte"); }
  else if (id === "pmv") { b.box(0.9, 0.05, 0.5, 0, 0.025, 0, 0x2f353b, "metal"); b.box(0.3, 0.34, 0.14, 0, 0.22, 0, ORG, "paint"); b.box(0.1, 0.1, 0.34, 0, 0.42, 0.15, 0x2a2f35, "metal"); b.box(0.34, 0.2, 0.04, 0.0, 0.25, 0.09, 0x14181c, "matte"); glow = lamp(0.1, 0.35, 0.08, 0x5df29a, 0.035); }
  else if (id === "monitor") { b.cyl(0.03, 0.03, 1.2, 0, 0.6, 0, 0x59626a); b.cyl(0.24, 0.24, 0.08, 0, 1.3, 0, 0x14181c, "matte", Math.PI / 2); screen(g, 0.34, 0.3, 0, 1.3, 0.05, ["PRESS 160", "FEED 0.20"], "#10202c", "#8fd6ff"); }
  const LOW = { keyed: 1, pins: 1, guide: 1, holder: 1, pmv: 1 }; let ghost = null;
  b.build(g);
  if (LOW[id] && id !== "pmv") {
    ghost = new THREE.Group(); const pm = new THREE.MeshStandardMaterial({ color: 0xaab4bd, roughness: 0.35, metalness: 0.7 });
    const bl = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.16, 0.36), pm); const tb = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.16, 0.12), pm); tb.position.set(-0.3, 0, 0.1); const ln = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.02, 0.38), new THREE.MeshStandardMaterial({ color: 0xe5533d, roughness: 0.5 })); ln.position.y = -0.08;
    [bl, tb, ln].forEach((m) => { m.castShadow = true; ghost.add(m); }); ghost.visible = false; g.add(ghost);
  }
  const sides = []; g.traverse((o) => { if (o.isMesh && o.material && o.material.emissive && o !== glow) sides.push(o); });
  const prop = { group: g, glow, t: 0, col: null };
  prop.pulse = function (hex) { prop.t = 1; prop.col = new THREE.Color(hex); };
  prop.update = function (dt) {
    if (prop.pop != null && prop.pop < 1) { prop.pop = Math.min(1, prop.pop + dt * 1.6); const x = prop.pop, k2 = 1 + 2.7 * Math.pow(x - 1, 3) + 1.7 * Math.pow(x - 1, 2); g.scale.setScalar(Math.max(0.01, (prop.target || 1.7) * k2)); }
    if (prop.t > 0) prop.t = Math.max(0, prop.t - dt * 1.4);
    const k = prop.t; if (glow && glow.material) { if (glow.material.emissive) { glow.material.emissiveIntensity = 0.8 + k * 3; if (prop.col && k > 0) glow.material.emissive.copy(prop.col); } else if (glow.material.opacity != null && glow.material.transparent) { glow.material.opacity = (id === "barcode" ? 0.7 : id === "presence" ? 0.9 : 0.12) + k * 0.5; if (prop.col && k > 0) glow.material.color.copy(prop.col); } }
    if (id === "autorej" && glow) glow.position.z = 0.95 - k * 0.75;
    if (prop.anim) prop.anim(k);
  };
  if (glow && glow.material && !glow.material.emissive && glow.material.color) prop.base = glow.material.color.clone();
  prop.anim = function (k) {
    const u = 1 - k;
    if (ghost) { ghost.visible = k > 0.02; if (k > 0.02) { ghost.position.set((Math.sin(u * 28) * 0.05) * k, 0.3 + 0.4 * Math.sin(Math.PI * Math.min(1, u * 1.1)) + (1 - Math.min(1, u * 3)) * 0.12, 0); ghost.rotation.z = Math.sin(u * 30) * 0.18 * k; } }
    if (bar) bar.position.y = 1.5 - 0.5 * Math.min(1, k * 3);
    if (id === "barcode" && glow) glow.position.y = k > 0.02 ? 0.92 + 0.5 * k : 1.2;
    if (glow && glow.material && prop.base) { if (k > 0.02 && prop.col) glow.material.color.copy(prop.col); else glow.material.color.copy(prop.base); }
  };
  return prop;
}


/* Static plant background: racking, machine bays, kitting benches, steel stock, signage. Merged geometry only, so it costs a few draw calls. */
function decorate(root) {
  let s = 7; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
  const d = new Mb(), CAR = [0xb8905a, 0xc19a64, 0xa9824f], PAL = 0x9b7a4a;
  // pallet racking along the north wall, three levels, loaded with pallets of cartons and steel bundles
  for (let x = -36; x <= 33; x += 7) {
    [-27.2, -24.6].forEach((z) => [-3.2, 3.2].forEach((dx) => d.box(0.12, 4.2, 0.12, x + dx, 2.1, z, BLUE, "paint")));
    for (let lv = 0; lv < 2; lv++) {
      const y = 0.55 + lv * 1.9; [-27.2, -24.6].forEach((z) => d.box(6.6, 0.14, 0.1, x, y, z, ORG, "paint"));
      for (let i = 0; i < 3; i++) {
        if (rnd() < 0.18) continue; const px = x - 2.1 + i * 2.1; d.box(1.7, 0.12, 1.9, px, y + 0.13, -25.9, PAL, "matte");
        const kind = rnd();
        if (kind < 0.62) { for (let k = 0; k < 3; k++) d.box(0.78, 0.55, 0.85, px - 0.4 + (k % 2) * 0.82, y + 0.46 + Math.floor(k / 2) * 0.56, -25.9, CAR[(i + lv + k) % 3], "matte"); }
        else d.box(1.5, 0.9, 1.6, px, y + 0.64, -25.9, 0x8f9aa5, "metal");
      }
    }
  }
  // steel bar bundles on cradles and a plate stack, near the incoming material side
  for (let i = 0; i < 3; i++) { const x = -37 + i * 4.6; d.box(0.3, 0.5, 3.4, x - 1.6, 0.25, -20.2, GRY, "paint"); d.box(0.3, 0.5, 3.4, x + 1.6, 0.25, -20.2, GRY, "paint"); for (let r = 0; r < 3; r++) for (let c = 0; c < 4 - r; c++) d.cyl(0.11, 0.11, 3.6, x - 0.4 * (3 - r) * 0.5 + c * 0.4 - 0.2, 0.62 + r * 0.34, -20.2, 0xa7b0b8, "metal", 0, Math.PI / 2, 10); }
  for (let i = 0; i < 6; i++) d.box(3.2, 0.1, 1.6, -22, 0.12 + i * 0.13, -20, 0x7f8a94, "metal");
  d.box(3.6, 0.14, 1.9, -22, 0.07, -20, PAL, "matte");
  // east machine bays: three enclosed machine tools with window, control pendant, light curtain posts and hazard barrier rails
  [[34, -4], [34, 6], [34, 16]].forEach(([x, z], i) => {
    d.box(7.2, 0.05, 6.2, x, 0.03, z, 0x5d666c, "matte"); d.box(7.4, 0.05, 0.14, x, 0.06, z + 3.2, YEL, "matte"); d.box(7.4, 0.05, 0.14, x, 0.06, z - 3.2, YEL, "matte");
    d.box(5.0, 2.7, 3.4, x + 0.6, 1.35, z, 0xd5dade, "paint"); d.box(5.1, 0.5, 3.5, x + 0.6, 0.25, z, GRY, "paint"); d.box(2.6, 1.3, 0.06, x + 0.6, 1.55, z + 1.74, 0x1d2a35, "metal"); d.box(2.7, 0.08, 0.1, x + 0.6, 2.22, z + 1.76, 0x9aa5b1, "metal");
    d.box(0.9, 2.1, 1.3, x - 2.5, 1.05, z - 0.4, 0xc7cdd2, "paint"); d.box(0.6, 0.45, 0.06, x - 2.5, 1.55, z + 0.28, 0x0b1a12, "matte"); d.box(0.9, 0.3, 0.9, x + 0.6, 2.85, z, i === 1 ? YEL : GRN, "paint");
    d.box(0.1, 1.7, 0.1, x - 3.3, 0.85, z + 2.6, YEL, "paint"); d.box(0.1, 1.7, 0.1, x + 4.5, 0.85, z + 2.6, YEL, "paint"); d.box(7.8, 0.06, 0.06, x + 0.6, 0.9, z + 2.6, YEL, "paint"); d.box(7.8, 0.06, 0.06, x + 0.6, 0.45, z + 2.6, YEL, "paint");
    d.box(1.2, 0.8, 1.0, x + 3.8, 0.4, z - 1.2, 0x8f9aa5, "metal"); d.box(0.9, 0.55, 0.8, x + 3.8, 1.07, z - 1.2, 0xb8905a, "matte");
  });
  // kitting and packing benches in the south strip, with bins and parts
  for (let i = 0; i < 3; i++) { const x = -8 + i * 8.2, z = 22.5; d.box(6.0, 0.1, 1.5, x, 0.95, z, 0xc5ccd2, "metal"); [-2.8, 2.8].forEach((dx) => [-0.6, 0.6].forEach((dz) => d.box(0.1, 0.95, 0.1, x + dx, 0.47, z + dz, GRY, "paint"))); d.box(6.0, 0.1, 0.9, x, 1.7, z - 0.8, ORG, "paint");
    for (let k = 0; k < 5; k++) d.box(0.7, 0.34, 0.5, x - 2.3 + k * 1.15, 1.17, z + 0.1, [BLUE, RED, YEL, GRN, ORG][(i + k) % 5], "paint"); d.box(0.9, 0.5, 0.7, x + 1.2, 1.25, z - 0.2, 0xb8905a, "matte"); }
  // parked pallet jack and a tool cart
  d.box(0.6, 0.12, 1.5, 12, 0.2, 18.6, YEL, "paint"); d.box(0.1, 1.1, 0.1, 12, 0.7, 17.9, GRY, "paint"); d.box(0.9, 0.9, 0.7, 20.2, 0.5, 18.5, RED, "paint");
  // steel columns with yellow bases down both sides of the machine area, a crane runway beam, tote stacks and floor stock
  [[-16.5, [-46, -36, -24.5, -13.5, -2.5, 8.5, 20, 34, 46]], [16.5, [-46, -36, -14, -7, 6.5, 22, 34, 46]]].forEach(([z, xs]) => xs.forEach((x) => { d.box(0.5, 6.4, 0.5, x, 3.2, z, 0x3b4a5a, "paint"); d.box(0.9, 0.5, 0.9, x, 0.25, z, YEL, "paint"); d.box(0.8, 0.12, 0.8, x, 6.4, z, 0x2d3640, "metal"); }));
  for (let k = 0; k < 2; k++) [-16.5, 16.5].forEach((z) => d.box(100, 0.45, 0.35, 0, 6.0 + k * 0.0, z, 0x59626a, "metal"));
  for (let i = 0; i < 4; i++) for (let k = 0; k < 3; k++) d.box(1.1, 0.5, 0.8, -46 + i * 1.3, 0.25 + k * 0.52, -12.5, [BLUE, GRY, ORG, 0x3b7ea1][(i + k) % 4], "paint");
  for (let i = 0; i < 3; i++) { d.box(1.2, 0.14, 1.0, 22 + i * 1.5, 0.07, -12.8, PAL, "matte"); for (let k = 0; k < 4; k++) d.box(0.52, 0.42, 0.9, 21.7 + i * 1.5 + (k % 2) * 0.55, 0.35 + Math.floor(k / 2) * 0.43, -12.8, CAR[(i + k) % 3], "matte"); }
  for (let i = 0; i < 3; i++) { d.box(1.2, 0.14, 1.0, 20 + i * 1.5, 0.07, 13, PAL, "matte"); d.box(1.1, 0.7, 0.9, 20 + i * 1.5, 0.5, 13, 0x8f9aa5, "metal"); }
  d.build(root, false);
  // banner on the north wall
  const bn = tex(1024, 192, (g, w, h) => { g.fillStyle = "#1c3f66"; g.fillRect(0, 0, w, h); g.fillStyle = "#e8b83a"; g.fillRect(0, h - 14, w, 14); g.fillStyle = "#f4f1ea"; g.font = "bold 74px 'IBM Plex Sans',Arial"; g.fillText("PREVENT THE ERROR.", 40, 92); g.font = "600 44px 'IBM Plex Sans',Arial"; g.fillStyle = "#e8d9a8"; g.fillText("Protect the quality at the source.", 40, 152); });
  const bm = new THREE.Mesh(new THREE.PlaneGeometry(13.5, 2.53), new THREE.MeshStandardMaterial({ map: bn, roughness: 0.7 })); bm.position.set(-8, 5.5, -27.95); root.add(bm);
}

/* The complete factory in one group: hall, stations, belt, people, install pads. Returns handles for the replay. */
export function buildFactory(opts) {
  const root = new THREE.Group(); const F = { root, st: {}, pads: [], props: [], lamps: {}, hits: [] };
  // floor, walls, columns
  const floorT = tex(256, 256, (c, w, h) => { let seed=173; const random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0; return seed/4294967296;}; c.fillStyle = "#858d93"; c.fillRect(0, 0, w, h); for (let i = 0; i < 900; i++) { c.fillStyle = "rgba(" + (i % 2 ? "255,255,255" : "90,98,104") + ",.05)"; c.fillRect(random() * w, random() * h, 2, 2); } c.strokeStyle = "rgba(60,66,72,.28)"; c.lineWidth = 2; c.strokeRect(1, 1, w - 2, h - 2); });
  floorT.wrapS = floorT.wrapT = THREE.RepeatWrapping; floorT.repeat.set(30, 17);
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(100, 56), new THREE.MeshStandardMaterial({ map: floorT, roughness: 0.85 })); ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; root.add(ground);
  const wl = new Mb(); const wallC = 0xc7ccd1;
  wl.box(100, 7, 0.4, 0, 3.5, -28.4, wallC, "matte"); wl.box(15.2, 2.2, 0.4, -42.6, 1.1, 28.4, wallC, "matte"); wl.box(67.2, 2.2, 0.4, 16.6, 1.1, 28.4, wallC, "matte"); [-50.2, 50.2].forEach((x) => wl.box(0.4, 7, 56, x, 3.5, 0, wallC, "matte"));
  wl.box(100, 1.3, 0.5, 0, 0.65, -28.35, 0x2d5a8a, "matte"); [-50.2, 50.2].forEach((x) => wl.box(0.5, 1.3, 56, x, 0.65, 0, 0x2d5a8a, "matte"));
  for (let x = -46; x <= 46; x += 8) wl.box(5.2, 1.5, 0.12, x, 5.0, -28.15, 0xbfe3f5, "paint");
  for (let x = -45; x <= 45; x += 15) { wl.box(0.7, 7, 0.7, x, 3.5, -27.8, 0xb9c0c6, "matte"); }
  wl.box(100, 0.3, 0.45, 0, 6.9, -28.4, YEL, "matte");
  // walkways painted on the floor, an aisle through the middle
  wl.box(100, 0.02, 3.2, 0, 0.025, 0, 0x4f9a6a, "matte"); wl.box(100, 0.02, 0.2, 0, 0.03, 1.6, 0xf2f2f2, "matte"); wl.box(100, 0.02, 0.2, 0, 0.03, -1.6, 0xf2f2f2, "matte"); wl.box(100, 0.02, 0.2, 0, 0.03, -18, YEL, "matte"); wl.box(100, 0.02, 0.2, 0, 0.03, 18, YEL, "matte");
  // Painted pedestrian route arrows and a crossing at the center aisle (same merged mesh).
  for(let x=-38;x<=38;x+=19){wl.box(.75,.012,.09,x,.049,0,0xe7ece8,"matte");wl.box(.35,.012,.09,x+.36,.049,.12,0xe7ece8,"matte",-.65);wl.box(.35,.012,.09,x+.36,.049,-.12,0xe7ece8,"matte",.65);}
  for(let i=0;i<5;i++)wl.box(.28,.012,2.7,-.72+i*.36,.053,0,0xf2f2ed,"matte");
  // material storage at the west end and a spare-parts cage on the east
  for (let i = 0; i < 3; i++) { wl.box(0.14, 3.0, 0.14, -46 + i * 2.8, 1.5, -22, BLUE); wl.box(0.14, 3.0, 0.14, -46 + i * 2.8, 1.5, -19, BLUE); }
  for (let lv = 0; lv < 3; lv++) wl.box(5.6, 0.1, 3.0, -43.2, 0.7 + lv * 0.95, -20.5, ORG);
  for (let lv = 0; lv < 3; lv++) for (let i = 0; i < 4; i++) wl.box(1.0, 0.6, 2.4, -45 + i * 1.4, 0.95 + lv * 0.95, -20.5, i % 2 ? 0xb8905a : 0x8f9aa5, i % 2 ? "matte" : "metal");
  wl.box(7, 2.4, 0.08, 40, 1.2, -20, 0x59626a, "metal"); wl.box(7, 2.4, 0.08, 40, 1.2, -14, 0x59626a, "metal"); wl.box(0.08, 2.4, 6, 36.5, 1.2, -17, 0x59626a, "metal"); wl.box(0.08, 2.4, 6, 43.5, 1.2, -17, 0x59626a, "metal");
  wl.box(2.2, 1.0, 1.0, 40, 0.5, -17, 0x3c4a2e, "matte");
  wl.build(root, false);
  buildBelt(root);
  const rowsA = { 1: 1, 2: 1, 3: 1, 4: 1, 5: 1 };
  for (let n = 1; n <= 8; n++) {
    const sg = new THREE.Group(); const p = STPOS[n]; sg.position.set(p[0], 0, p[1]); sg.rotation.y = rowsA[n] ? Math.PI : 0; if (n !== 8) sg.scale.setScalar(SC);
    stationModel(n, sg); root.add(sg);
    // status lamp tower at the machine side of each station
    const tw = new THREE.Group(); tw.position.set(-3.6, 0, -2.2); sg.add(tw); cy(tw, 0.05, 1.8, 0, 0.9, 0, mat(0x59626a, 0.5, 0.6), 8);
    const lamps = [RED, YEL, GRN].map((c, i) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 0.16, 14), new THREE.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: 0.12 })); m.position.y = 1.95 - i * 0.18; tw.add(m); return m; });
    lamps[2].material.emissiveIntensity = 0.9;
    // install pad: a glowing plate where tools are placed; props of installed tools sit on it, one slot per tool
    const pad = new THREE.Mesh(new THREE.CylinderGeometry(0.0, 0.0, 0.01), mat(0xffffff)); pad.visible = false; sg.add(pad);
    const ring = new THREE.Mesh(new THREE.RingGeometry(0.75, 0.95, 40), new THREE.MeshBasicMaterial({ color: 0xb6f3ea, transparent: true, opacity: 0.9, side: THREE.DoubleSide, depthWrite: false })); ring.rotation.x = -Math.PI / 2; ring.position.set(0, 0.07, 1.65); ring.visible = false; sg.add(ring);
    const plus = new THREE.Mesh(new THREE.CircleGeometry(0.75, 36), new THREE.MeshBasicMaterial({ color: 0xb6f3ea, transparent: true, opacity: 0.22, depthWrite: false })); plus.rotation.x = -Math.PI / 2; plus.position.set(0, 0.065, 1.65); plus.visible = false; sg.add(plus);
    const hit = new THREE.Mesh(new THREE.BoxGeometry(8, 3.4, 5.6), new THREE.MeshBasicMaterial({ visible: false })); hit.position.y = 1.7; hit.userData.st = n; sg.add(hit); F.hits.push(hit);
    const slotHit = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.1, 0.4, 16), new THREE.MeshBasicMaterial({ visible: false })); slotHit.position.set(0, 0.2, 1.65); slotHit.userData.slot = n; sg.add(slotHit); F.hits.push(slotHit);
    // an operator on the mat
    F.st[n] = { n, group: sg, lamps, ring, plus, props: [], tools: [], flash: 0, flashCol: null };
  }
  // safety fence along the machine and a line of pallet staging between packaging and shipping
  decorate(root);
  return F;
}

/* Install the plan: props appear at the chosen station, one per tool. */
export function applyPlan(F, plan) {
  Object.values(F.st).forEach((S) => { S.props.forEach((p) => S.group.remove(p.group)); S.props = []; S.nlow = 0; });
  const used = {};
  plan.tools.forEach((q) => {
    const S = F.st[q.st]; if (!S) return; const j = used[q.st] || 0; used[q.st] = j + 1;
    const p = toolProp(q.id); p.id = q.id; const low = { keyed: 1, pins: 1, guide: 1, holder: 1, pmv: 1 }[q.id], gantry = { barcode: 1, vision: 1, interlock: 1, autorej: 1, presence: 1 }[q.id];
    if (low) { const jl = (S.nlow = (S.nlow || 0) + 1) - 1; p.group.position.set(q.st === 1 ? 2.4 : -1.0 + (jl % 2) * 2.0, 0.97, -1.8); p.target = 2.0; }
    else if (gantry) { p.group.position.set(-1.2 + (j % 4) * 1.3, 0, 0); p.target = { barcode: 0.95, vision: 0.85, interlock: 1.0, autorej: 1.0, presence: 1.3 }[q.id]; }
    else { p.group.position.set(-2.6 + (j % 5) * 1.15, 0, -1.0 - (j > 4 ? 0.0 : 0)); p.target = 1.3; }
    p.group.scale.setScalar(0.01); p.pop = 0; S.group.add(p.group); S.props.push(p);
  });
}
