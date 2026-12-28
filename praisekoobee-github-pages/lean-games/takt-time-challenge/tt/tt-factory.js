/* Takt Time Challenge: 3D factory models. Basic shapes only (three.js, MIT). The factory only draws; it never decides anything. */
import { plantFloor } from "/lean-games/lg-plant.js?v=lab1";
import * as THREE from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";

export const STX = [-26, -13, 0, 13, 26];          // station centres along the belt
export const SC = 1.35, BELT_Y = 1.12, DOCK_Y = 1.3, DOCK_X = 42;
export const PRESS_DX = 4.0;                       // forming presses sit at STX[2] -/+ this
export function machineX(s, k, par) { if (s === 2) return par ? STX[2] + (k ? PRESS_DX : -PRESS_DX) : STX[2]; return STX[s]; }

const VM = {
  matte: new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.82 }),
  paint: new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.4, metalness: 0.25 }),
  metal: new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.32, metalness: 0.85 })
};
function tint(g, c) { const col = new THREE.Color(c), n = g.attributes.position.count, a = new Float32Array(n * 3); for (let i = 0; i < n; i++) { a[i * 3] = col.r; a[i * 3 + 1] = col.g; a[i * 3 + 2] = col.b; } g.setAttribute("color", new THREE.BufferAttribute(a, 3)); return g; }
export class Mb {
  constructor() { this.l = { matte: [], paint: [], metal: [] }; }
  box(w, h, d, x, y, z, c, k, ry) { const g = new THREE.BoxGeometry(w, h, d); if (ry) g.rotateY(ry); g.translate(x, y, z); this.l[k || "paint"].push(tint(g, c)); return this; }
  cyl(rt, rb, h, x, y, z, c, k, rx, rz, seg) { const g = new THREE.CylinderGeometry(rt, rb, h, seg || 14); if (rx) g.rotateX(rx); if (rz) g.rotateZ(rz); g.translate(x, y, z); this.l[k || "metal"].push(tint(g, c)); return this; }
  build(parent, cast) {
    Object.keys(this.l).forEach((k) => { if (!this.l[k].length) return; const g = mergeGeometries(this.l[k].map((q) => (q.index ? q.toNonIndexed() : q)), false); const m = new THREE.Mesh(g, VM[k]); m.castShadow = cast !== false; m.receiveShadow = true; parent.add(m); });
    return parent;
  }
}
export function tex(w, h, draw) { const c = document.createElement("canvas"); c.width = w; c.height = h; draw(c.getContext("2d"), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return { t, c, ctx: c.getContext("2d") }; }
const STEEL = 0x9aa5b1, DARK = 0x2a3037, YEL = 0xe8b83a, BLUE = 0x2d5a8a, ORG = 0xd9772b, GRY = 0x5a6670, LGRY = 0xb9c1c8, RED = 0xc4392b;

/* one machine, in its own frame: belt along x at y = BELT_Y, machine behind the belt (-z), operator in front (+z) */
function machineModel(s, g) {
  const b = new Mb();
  b.box(8.2, 0.04, 6.0, 0, 0.02, 0, 0x5d666c, "matte");
  b.box(8.2, 0.05, 0.16, 0, 0.05, 3.0, YEL, "matte"); b.box(8.2, 0.05, 0.16, 0, 0.05, -3.0, YEL, "matte");
  b.box(2.0, 0.03, 1.0, 0, 0.07, 2.3, 0x3c4a2e, "matte");
  if (s === 0) {   // material preparation: plate rack, roller table, scanner arch
    for (const x of [-3.5, -1.2]) for (const z of [-3.0, -2.0]) b.box(0.12, 2.5, 0.12, x, 1.25, z, BLUE);
    for (let lv = 0; lv < 3; lv++) b.box(2.5, 0.1, 1.2, -2.35, 0.55 + lv * 0.8, -2.5, ORG);
    for (let i = 0; i < 6; i++) b.box(2.3, 0.07, 1.0, -2.35, 0.68 + i * 0.07, -2.5, 0x8f9aa5, "metal");
    for (let i = 0; i < 4; i++) b.box(2.3, 0.07, 1.0, -2.35, 1.5 + i * 0.07, -2.5, 0x7e8993, "metal");
    b.box(2.4, 0.9, 1.1, 1.0, 0.45, -2.0, GRY); for (let i = 0; i < 6; i++) b.cyl(0.07, 0.07, 1.0, 0.0 + i * 0.4, 0.98, -2.0, 0xaab2b9, "metal", Math.PI / 2, 0, 8);
    b.box(0.1, 2.2, 0.1, 2.6, 1.1, -0.6, YEL); b.box(0.1, 2.2, 0.1, 2.6, 1.1, 0.6, YEL); b.box(0.1, 0.1, 1.3, 2.6, 2.25, 0, YEL);
    b.box(0.5, 0.35, 0.05, 2.0, 1.5, -2.6, 0x14181c);
  }
  if (s === 1) {   // cutting: laser cutting bed with gantry, light curtain posts and fume duct
    b.box(4.4, 0.9, 2.2, 0, 0.45, -2.1, 0xcfd5da); b.box(4.0, 0.08, 1.8, 0, 0.94, -2.1, 0x333b42, "metal");
    b.box(0.3, 1.4, 2.4, -1.9, 1.6, -2.1, BLUE); b.box(0.3, 1.4, 2.4, 1.9, 1.6, -2.1, BLUE); b.box(4.1, 0.4, 0.5, 0, 2.2, -2.1, BLUE); b.box(0.5, 0.7, 0.4, 0.4, 1.7, -2.1, 0xe5533d);
    b.cyl(0.35, 0.35, 2.0, 2.9, 2.7, -3.0, 0xaab2b9, "metal"); b.box(1.6, 0.4, 0.4, 2.2, 3.5, -3.0, 0xaab2b9, "metal");
    b.box(0.08, 1.7, 0.08, -2.6, 0.85, -0.7, YEL); b.box(0.08, 1.7, 0.08, 2.6, 0.85, -0.7, YEL); b.box(0.04, 1.4, 0.04, -2.6, 0.9, -0.7, 0x5dd5ff, "matte"); b.box(0.04, 1.4, 0.04, 2.6, 0.9, -0.7, 0x5dd5ff, "matte");
  }
  if (s === 2) {   // forming: hydraulic press with C-frame, ram and die
    b.box(0.5, 3.4, 1.4, -1.2, 1.7, -2.4, BLUE); b.box(0.5, 3.4, 1.4, 1.2, 1.7, -2.4, BLUE); b.box(2.9, 0.9, 1.5, 0, 3.15, -2.4, BLUE);
    b.box(2.4, 0.7, 1.3, 0, 0.75, -2.4, 0x333b42, "metal"); b.cyl(0.35, 0.35, 1.3, 0, 2.2, -2.4, 0xaab2b9, "metal"); b.box(1.5, 0.4, 1.1, 0, 1.5, -2.4, 0x424b53, "metal"); b.box(1.5, 0.25, 1.1, 0, 1.1, -2.4, 0x6c7680, "metal");
    b.box(0.9, 1.1, 0.6, 1.8, 0.55, -0.9, 0xcbd1d6); b.box(0.5, 0.3, 0.05, 1.8, 1.0, -0.58, 0x0d1115);
    b.box(0.08, 1.6, 0.08, -1.8, 0.8, -0.7, YEL); b.box(0.08, 1.6, 0.08, 1.8 + 0.8, 0.8, -0.7, YEL); b.box(4.6, 0.06, 0.06, 0.4, 1.55, -0.7, YEL);
  }
  if (s === 3) {   // inspection: gauge table with a measuring arm, reject bin and rework bin
    b.box(3.0, 0.9, 1.4, -0.4, 0.45, -2.0, GRY); b.box(3.1, 0.07, 1.5, -0.4, 0.93, -2.0, 0x2a2f35, "metal");
    b.box(0.2, 1.7, 0.2, -1.3, 1.8, -2.4, 0xaeb6bd, "metal"); b.box(1.6, 0.12, 0.2, -0.6, 2.6, -2.4, 0xaeb6bd, "metal"); b.cyl(0.03, 0.03, 0.9, 0.1, 2.1, -2.4, 0xe5b83a);
    b.box(0.9, 0.5, 0.05, 0.9, 1.5, -2.65, 0x14181c);
    b.box(1.0, 0.8, 0.9, 3.3, 0.4, -2.0, RED, "matte"); b.box(0.9, 0.04, 0.8, 3.3, 0.8, -2.0, 0x1a1f24, "matte");
    b.box(1.0, 0.8, 0.9, 3.3, 0.4, -0.7, 0xe8b83a, "matte");
  }
  if (s === 4) {   // packaging: carton table, label printer, strapping machine
    b.box(3.6, 0.9, 1.3, 0, 0.45, -2.0, GRY); b.box(3.7, 0.07, 1.4, 0, 0.93, -2.0, 0xd7dcdf, "metal");
    b.box(0.8, 0.4, 0.6, -1.0, 1.17, -2.2, 0x2a2f35); b.box(0.5, 0.05, 0.5, -1.0, 1.4, -2.2, 0x3d474f, "metal");
    b.box(0.2, 2.0, 0.2, 1.2, 1.0, -0.9, BLUE); b.box(1.8, 0.2, 0.9, 0.6, 2.0, -0.9, BLUE);
    for (let i = 0; i < 6; i++) b.box(0.9, 0.55, 0.7, 3.0, 0.3 + (i % 3) * 0.57, -2.0 + Math.floor(i / 3) * 0.8, 0xb8905a, "matte");
  }
  b.build(g);
}

export function buildBelt(parent) {
  const pts = [[-40, 0, BELT_Y], [DOCK_X, 0, BELT_Y], [DOCK_X, 6, BELT_Y], [DOCK_X, 12.2, DOCK_Y + 0.15]], b = new Mb();
  for (let i = 0; i < pts.length - 1; i++) {
    const A = pts[i], B = pts[i + 1], dx = B[0] - A[0], dz = B[1] - A[1], L = Math.hypot(dx, dz), dy = B[2] - A[2];
    const g = new THREE.Group(); g.position.set((A[0] + B[0]) / 2, (A[2] + B[2]) / 2 - 0.1, (A[1] + B[1]) / 2); g.rotation.y = -Math.atan2(dz, dx);
    const inner = new THREE.Group(); inner.rotation.z = Math.atan2(dy, L); g.add(inner);
    const m = new Mb(); m.box(L, 0.1, 0.9, 0, 0, 0, 0x242a30, "matte"); m.box(L, 0.16, 0.06, 0, 0.06, 0.48, 0xaab2b9, "metal"); m.box(L, 0.16, 0.06, 0, 0.06, -0.48, 0xaab2b9, "metal");
    for (let k = 0; k < L; k += 0.8) m.cyl(0.04, 0.04, 0.84, -L / 2 + k + 0.2, 0.06, 0, 0x6f7a84, "metal", Math.PI / 2, 0, 8);
    for (let k = 0; k < L; k += 6) { b.box(0.12, BELT_Y - 0.2, 0.12, A[0] + dx * (k / L), (BELT_Y - 0.2) / 2, A[1] + dz * (k / L) + 0.4, 0x59626a); b.box(0.12, BELT_Y - 0.2, 0.12, A[0] + dx * (k / L), (BELT_Y - 0.2) / 2, A[1] + dz * (k / L) - 0.4, 0x59626a); }
    m.build(inner); parent.add(g);
  }
  b.build(parent);
}

const sprite = { signs: null };
/* the whole building: floor, back wall with the takt board, racks, material store, dock slab */
export function buildFactory() {
  const root = new THREE.Group(), S = { root, mach: [], pad: [], par: null, ring: [] };
  const floor = new THREE.Mesh(new THREE.BoxGeometry(110, 0.3, 46), new THREE.MeshStandardMaterial({ color: 0xaeb4b8, roughness: 0.92 })); floor.position.set(0, -0.15, -3); floor.receiveShadow = true; root.add(floor);
  plantFloor(THREE, root, { w: 110, d: 46, cx: 0, cz: -3, y: 0.01, ppm: 12, zones: [{ x: 0, z: 0, w: 76, d: 9 }], walkways: [{ x: 0, z: 9, w: 100, d: 1.6 }] });
  const wm = new Mb();
  wm.box(110, 26, 0.5, 0, 13, -25.5, 0xe9e6df, "matte"); wm.box(110, 1.2, 0.6, 0, 6.2, -25.2, 0x2d5a8a, "matte"); wm.box(110, 0.4, 0.6, 0, 25.6, -25.2, 0x2d5a8a, "matte");
  wm.box(0.5, 26, 46, -55, 13, -2.5, 0xe9e6df, "matte");
  for (let i = -5; i <= 5; i++) wm.box(7, 1.3, 0.2, i * 10, 3.4, -25.2, 0x9fc3df, "metal");
  // line marking for the walkway
  wm.box(100, 0.02, 0.2, 0, 0.02, 7.8, YEL, "matte"); wm.box(100, 0.02, 0.2, 0, 0.02, -7.2, YEL, "matte");
  // One merged set of floor-painted arrows makes the material direction visible from above.
  for (const x of [-39,-20,-7,7,20,36]) {
    wm.box(1.5,.025,.2,x,.04,5.4,YEL,"matte");
    wm.box(.86,.025,.2,x+.65,.04,5.66,YEL,"matte",Math.PI/4);
    wm.box(.86,.025,.2,x+.65,.04,5.14,YEL,"matte",-Math.PI/4);
  }
  wm.build(root, false);
  buildBelt(root);
  // material store (left): racks with pallets of plate
  const rk = new Mb();
  for (let r = 0; r < 2; r++) for (let c = 0; c < 3; c++) { const x = -51 + c * 3.6, z = -12 - r * 5; rk.box(0.14, 5.2, 0.14, x, 2.6, z, BLUE); rk.box(0.14, 5.2, 0.14, x + 3.2, 2.6, z, BLUE); for (let lv = 0; lv < 3; lv++) { rk.box(3.4, 0.14, 1.4, x + 1.6, 0.6 + lv * 1.7, z, ORG); for (let k = 0; k < 4; k++) rk.box(1.0, 0.55, 1.0, x + 0.6 + (k % 2) * 1.3, 1.0 + lv * 1.7 + 0.0, z, 0x9aa5b1, "metal"); } }
  rk.build(root);
  S.signs = [];
  // dock slab
  const dk = new Mb(); dk.box(9, 1.2, 6, DOCK_X, 0.6, 9, 0x30363c); dk.box(9.1, 0.06, 0.3, DOCK_X, 1.23, 11.9, YEL); dk.build(root);
  // takt board
  const board = tex(2048, 640, (g) => { g.fillStyle = "#0b1a12"; g.fillRect(0, 0, 2048, 640); });
  const bm = new THREE.Mesh(new THREE.PlaneGeometry(40, 12.5), new THREE.MeshBasicMaterial({ map: board.t, toneMapped: false })); bm.position.set(0, 15.6, -24.9); root.add(bm);
  const frame = new Mb(); frame.box(40.8, 0.4, 0.5, 0, 22.0, -24.8, 0x20262b, "metal"); frame.box(40.8, 0.4, 0.5, 0, 9.2, -24.8, 0x20262b, "metal"); frame.box(0.4, 13.2, 0.5, -20.4, 15.6, -24.8, 0x20262b, "metal"); frame.box(0.4, 13.2, 0.5, 20.4, 15.6, -24.8, 0x20262b, "metal"); frame.build(root, false);
  S.board = board;
  // machines
  const par = new THREE.Group(); S.par = par;
  for (let s = 0; s < 5; s++) {
    const g = new THREE.Group(); g.position.set(STX[s], 0, 0); g.scale.setScalar(SC); machineModel(s, g); root.add(g); S.mach.push(g);
  }
  // second forming press (hidden until option D), placed beside the first
  const p2 = new THREE.Group(); p2.position.set(STX[2] + PRESS_DX, 0, 0); p2.scale.setScalar(SC); machineModel(2, p2); p2.visible = false; root.add(p2); S.press2 = p2;
  return S;
}
