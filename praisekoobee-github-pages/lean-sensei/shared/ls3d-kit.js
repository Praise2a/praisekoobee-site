/* Lean Sensei shared 3D kit: textures, geometry builder, people, forklift, machine models and an industrial hall, built from basic shapes and canvas drawing.
   three.js r188 (MIT) from /lean-games/vendor/three/. The models are taken from the Theory of Constraints academy view (tc-3d.js) so every course looks like the same plant.
   window.LS3D = { truckRig, THREE, COL, TEX, rngOf, canvasTex, concrete, cladding, hatch, stencil, tint, builder, MATS, toGroup, person, forkliftModel, KIND, machineModel, moverFor, stackLight, labelSprite, attachLabels, caption, barChart, lineChart, injectCss, stage, hall, webglOK } */
import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
const COL = { steel: 0x8f979c, dsteel: 0x4a5257, black: 0x1d2023, yellow: 0xe0ac2b, safety: 0xd9a21f, green: 0x3f8f5a, red: 0xb83a2e, blue: 0x2d5f8f, grey: 0x6d7478, cream: 0xd8d2c4, orange: 0xd27a1e, conc: 0x8a8782 };
const rngOf = (seed) => () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
/* ---------- textures drawn on canvas ---------- */
const TEX = {};
function canvasTex(key, w, h, draw, rep) {
  if (TEX[key]) return TEX[key];
  const c = document.createElement("canvas"); c.width = w; c.height = h; draw(c.getContext("2d"), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  if (rep) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rep[0], rep[1]); }
  return (TEX[key] = t);
}
function concrete(rx, ry) {
  return canvasTex("conc" + rx + "x" + ry, 512, 512, (g, w, h) => {
    const r = rngOf(7); g.fillStyle = "#7d7a75"; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 9000; i++) { const v = 100 + Math.floor(r() * 50); g.fillStyle = `rgba(${v},${v - 3},${v - 7},${0.08 + r() * 0.12})`; g.fillRect(r() * w, r() * h, 1 + r() * 3, 1 + r() * 3); }
    for (let i = 0; i < 26; i++) { g.fillStyle = `rgba(40,36,32,${0.04 + r() * 0.06})`; g.beginPath(); g.ellipse(r() * w, r() * h, 10 + r() * 60, 6 + r() * 30, r() * 3, 0, 7); g.fill(); }
    g.strokeStyle = "rgba(35,32,30,.55)"; g.lineWidth = 2; g.strokeRect(0, 0, w, h);
  }, [rx, ry]);
}
function cladding() {
  return canvasTex("clad", 256, 256, (g, w, h) => {
    const grd = g.createLinearGradient(0, 0, w, 0); for (let i = 0; i <= 8; i++) { grd.addColorStop(i / 8, i % 2 ? "#5d6a72" : "#4b575e"); } g.fillStyle = grd; g.fillRect(0, 0, w, h);
    const r = rngOf(3); for (let i = 0; i < 1800; i++) { g.fillStyle = `rgba(20,24,26,${r() * 0.08})`; g.fillRect(r() * w, r() * h, 1, 2 + r() * 6); }
  }, [14, 2]);
}
function hatch() {
  return canvasTex("hatch", 128, 128, (g, w, h) => { g.fillStyle = "#1d1c1a"; g.fillRect(0, 0, w, h); g.strokeStyle = "#e0ac2b"; g.lineWidth = 18; for (let i = -2; i < 4; i++) { g.beginPath(); g.moveTo(i * 48, h); g.lineTo(i * 48 + h, 0); g.stroke(); } }, [6, 1]);
}
function stencil(text, color) {
  return canvasTex("st" + text + color, 512, 128, (g, w, h) => { g.clearRect(0, 0, w, h); g.fillStyle = color || "rgba(235,235,225,.85)"; g.font = "bold 84px Arial, Helvetica, sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(text, w / 2, h / 2 + 4); });
}

/* ---------- geometry builder: many boxes and cylinders merged per material ---------- */
function tint(geo, c) { const col = new THREE.Color(c), n = geo.attributes.position.count, a = new Float32Array(n * 3); for (let i = 0; i < n; i++) { a[i * 3] = col.r; a[i * 3 + 1] = col.g; a[i * 3 + 2] = col.b; } geo.setAttribute("color", new THREE.BufferAttribute(a, 3)); return geo.index ? geo.toNonIndexed() : geo; }
function builder() {
  const L = { x: [], p: [], m: [], e: [] };
  const add = (k, g, c) => L[k].push(tint(g, c));
  return {
    L,
    bx(k, w, h, d, x, y, z, c, ry, rz, rx) { const g = new THREE.BoxGeometry(w, h, d); if (rx) g.rotateX(rx); if (rz) g.rotateZ(rz); if (ry) g.rotateY(ry); g.translate(x, y, z); add(k, g, c); },
    cy(k, rt, rb, h, x, y, z, c, ax, seg) { const g = new THREE.CylinderGeometry(rt, rb, h, seg || 16); if (ax === "x") g.rotateZ(Math.PI / 2); if (ax === "z") g.rotateX(Math.PI / 2); g.translate(x, y, z); add(k, g, c); },
    ibeam(k, len, hgt, wid, x, y, z, c, axis) { /* an I section along the axis */ const t = hgt * 0.12;
      if (axis === "y") { this.bx(k, wid, len, t, x, y, z - hgt / 2 + t / 2, c); this.bx(k, wid, len, t, x, y, z + hgt / 2 - t / 2, c); this.bx(k, t * 0.8, len, hgt, x, y, z, c); }
      else if (axis === "z") { this.bx(k, wid, t, len, x, y + hgt / 2 - t / 2, z, c); this.bx(k, wid, t, len, x, y - hgt / 2 + t / 2, z, c); this.bx(k, t * 0.8, hgt, len, x, y, z, c); }
      else { this.bx(k, len, t, wid, x, y + hgt / 2 - t / 2, z, c); this.bx(k, len, t, wid, x, y - hgt / 2 + t / 2, z, c); this.bx(k, len, hgt, t * 0.8, x, y, z, c); } }
  };
}
const MATS = () => ({
  x: new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.82, metalness: 0.05 }),
  p: new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.45, metalness: 0.1 }),
  m: new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.38, metalness: 0.75 }),
  e: new THREE.MeshBasicMaterial({ vertexColors: true })
});
function toGroup(B, M, shadow) { const grp = new THREE.Group(); Object.keys(B.L).forEach((k) => { if (!B.L[k].length) return; const m = new THREE.Mesh(mergeGeometries(B.L[k], false), M[k]); if (k !== "e") { m.castShadow = shadow !== false; m.receiveShadow = true; } grp.add(m); }); return grp; }

/* ---------- people, forklift, pallets ---------- */
function person(B, x, z, ry, vest) {
  const K = 1.35, c = Math.cos(ry || 0), s = Math.sin(ry || 0), P = (dx, dz) => [x + (dx * c + dz * s) * K, z + (-dx * s + dz * c) * K];
  let q = P(-0.11, 0); B.bx("x", 0.13 * K, 0.82 * K, 0.16 * K, q[0], 0.41 * K, q[1], 0x2b3036, ry); q = P(0.11, 0); B.bx("x", 0.13 * K, 0.82 * K, 0.16 * K, q[0], 0.41 * K, q[1], 0x2b3036, ry);
  B.bx("p", 0.46 * K, 0.62 * K, 0.26 * K, x, 1.14 * K, z, vest || 0xd8e02a, ry); q = P(-0.3, 0.04); B.bx("p", 0.11 * K, 0.56 * K, 0.12 * K, q[0], 1.13 * K, q[1], 0x2b3036, ry); q = P(0.3, 0.04); B.bx("p", 0.11 * K, 0.56 * K, 0.12 * K, q[0], 1.13 * K, q[1], 0x2b3036, ry);
  B.cy("p", 0.12 * K, 0.12 * K, 0.22 * K, x, 1.6 * K, z, 0xc99a7a); B.cy("p", 0.15 * K, 0.16 * K, 0.1 * K, x, 1.74 * K, z, 0xf0f0ea); B.bx("x", 0.02 * K, 0.06 * K, 0.02 * K, x, 1.8 * K, z, 0xf0f0ea);
}
function forkliftModel(M) {
  const B = builder();
  B.bx("p", 1.2, 0.7, 2.1, 0, 0.65, 0, COL.yellow); B.bx("x", 1.16, 0.5, 0.5, 0, 1.15, -0.75, 0x2a2b2c); /* counterweight */
  [[-0.55, 0.7], [0.55, 0.7], [-0.55, -0.7], [0.55, -0.7]].forEach((w) => B.cy("x", 0.3, 0.3, 0.24, w[0], 0.3, w[1], 0x161616, "x"));
  [-0.55, 0.55].forEach((x) => { B.bx("m", 0.06, 2.0, 0.06, x * 0.9, 2.05, -0.1, COL.dsteel); B.bx("m", 0.06, 2.0, 0.06, x * 0.9, 2.05, 0.6, COL.dsteel); });
  B.bx("p", 1.2, 0.06, 0.8, 0, 3.05, 0.25, COL.yellow); B.bx("x", 0.45, 0.5, 0.4, 0, 1.25, 0.05, 0x23262a); person(B, 0, 0.05, Math.PI, 0xd8e02a);
  B.bx("m", 0.12, 2.3, 0.1, -0.35, 1.25, 1.1, COL.dsteel); B.bx("m", 0.12, 2.3, 0.1, 0.35, 1.25, 1.1, COL.dsteel);
  B.bx("m", 0.12, 0.05, 1.1, -0.3, 0.12, 1.65, COL.dsteel); B.bx("m", 0.12, 0.05, 1.1, 0.3, 0.12, 1.65, COL.dsteel);
  B.bx("x", 1.0, 0.12, 1.0, 0, 0.21, 1.65, 0x8c6a42); B.bx("m", 0.95, 0.35, 0.9, 0, 0.46, 1.65, 0x7f878c);
  return toGroup(B, M);
}

/* ---------- station models, base at y = 0, centred on (0,0); the line runs along +x ---------- */
function stackLight(B, x, z, h) { B.cy("m", 0.03, 0.03, h, x, h / 2, z, COL.dsteel, null, 8); }
const KIND = (k, name) => { const s = (k || name || "").toLowerCase(); for (const w of ["prep", "cut", "form", "weld", "insp", "pack", "mill", "roll", "coat", "assy", "test", "store", "ship"]) if (s.indexOf(w) >= 0) return w; return "gen"; };
function machineModel(kind, B, mx, mz) {
  switch (kind) {
    case "prep": /* cantilever stock rack and an infeed roller table with a shot-blast cabinet */
      for (let i = -1; i <= 1; i++) { B.ibeam("m", 2.6, 0.22, 0.18, mx - 1.0, 1.3, mz + i * 1.1, 0x2f5f8a, "y"); for (let a = 0; a < 3; a++) B.bx("m", 0.1, 0.1, 1.2, mx - 0.4, 0.5 + a * 0.75, mz + i * 1.1, 0x2f5f8a, 0, 0, 0); }
      for (let a = 0; a < 3; a++) for (let b = 0; b < 4; b++) B.ibeam("m", 3.2, 0.16, 0.1, mx - 0.4, 0.62 + a * 0.75 + (b % 2) * 0.17, mz - 1.0 + b * 0.18, 0x6a5e52, "z");
      B.bx("p", 1.6, 1.9, 1.7, mx + 1.1, 0.95, mz, 0x51606a); B.bx("x", 0.6, 0.6, 0.05, mx + 1.1, 1.2, mz + 0.86, 0x1a1d1f); B.bx("p", 0.5, 0.9, 0.4, mx + 2.0, 0.45, mz - 0.6, 0x9aa3a8);
      break;
    case "cut": /* CNC plasma / saw table with gantry rails */
      B.bx("m", 3.2, 0.7, 2.2, mx, 0.35, mz, 0x2d3236); B.bx("x", 3.0, 0.05, 2.0, mx, 0.72, mz, 0x47423b);
      for (let i = 0; i < 12; i++) B.bx("m", 0.03, 0.1, 2.0, mx - 1.4 + i * 0.25, 0.77, mz, 0x5d6266);
      B.bx("m", 3.4, 0.12, 0.16, mx, 0.95, mz - 1.15, 0x7b8388); B.bx("m", 3.4, 0.12, 0.16, mx, 0.95, mz + 1.15, 0x7b8388);
      B.bx("p", 0.9, 1.2, 0.8, mx + 2.3, 0.6, mz - 0.8, 0xc9c2b2); B.bx("x", 0.5, 0.35, 0.03, mx + 2.3, 1.0, mz - 0.39, 0x162228);
      break;
    case "form": /* press brake: two C-frames, bed and ram */
      [-1.35, 1.35].forEach((dx) => { B.bx("p", 0.35, 2.8, 1.5, mx + dx, 1.4, mz, 0x3a6f9a); B.bx("x", 0.38, 0.5, 0.6, mx + dx, 1.4, mz + 0.5, 0x1d2023); });
      B.bx("p", 2.9, 0.9, 0.5, mx, 0.45, mz, 0x3a6f9a); B.bx("m", 2.7, 0.12, 0.2, mx, 0.96, mz, 0x9aa1a5);
      B.cy("m", 0.16, 0.16, 0.7, mx - 0.9, 2.65, mz - 0.1, 0x9aa1a5); B.cy("m", 0.16, 0.16, 0.7, mx + 0.9, 2.65, mz - 0.1, 0x9aa1a5);
      B.bx("p", 0.7, 1.6, 0.5, mx + 2.1, 0.8, mz - 0.6, 0xc9c2b2); B.bx("x", 0.35, 0.25, 0.03, mx + 2.1, 1.25, mz - 0.34, 0x162228);
      break;
    case "weld": /* robotic weld cell: guarding, positioner, robot base, curtains */
      for (let i = 0; i < 4; i++) { const ang = i * Math.PI / 2, cx = Math.cos(ang) * 1.6, cz = Math.sin(ang) * 1.6; B.bx("m", 0.06, 2.0, 0.06, mx + (i % 2 ? 1.6 : -1.6), 1.0, mz + (i < 2 ? -1.6 : 1.6), 0xd9a21f); void cx; void cz; }
      B.bx("m", 3.2, 0.05, 0.05, mx, 2.0, mz - 1.6, 0xd9a21f); B.bx("m", 3.2, 0.05, 0.05, mx, 2.0, mz + 1.6, 0xd9a21f); B.bx("m", 0.05, 0.05, 3.2, mx - 1.6, 2.0, mz, 0xd9a21f);
      B.bx("x", 3.15, 1.4, 0.02, mx, 1.05, mz - 1.6, 0x2b3a33); B.bx("x", 0.02, 1.4, 3.15, mx - 1.6, 1.05, mz, 0x2b3a33);
      B.cy("p", 0.42, 0.48, 0.5, mx - 0.6, 0.25, mz - 0.6, 0xd27a1e); B.bx("m", 1.4, 0.9, 0.5, mx + 0.4, 0.45, mz + 0.3, 0x4f585d); B.cy("m", 0.5, 0.5, 0.12, mx + 0.4, 0.95, mz + 0.3, 0x7d858a, "x");
      B.bx("p", 0.7, 1.5, 0.55, mx + 1.25, 0.75, mz - 1.2, 0x3d4a52); B.cy("x", 0.25, 0.25, 0.5, mx + 0.9, 0.25, mz - 1.25, 0x3e3e40);
      break;
    case "insp": /* inspection: granite table, CMM bridge, light hood */
      B.bx("x", 2.2, 0.85, 1.4, mx, 0.43, mz, 0x3c3c3c); B.bx("x", 2.2, 0.15, 1.4, mx, 0.92, mz, 0x2d2d2f);
      B.bx("m", 0.12, 1.3, 0.12, mx - 0.9, 1.6, mz - 0.6, 0xb7bdc0); B.bx("m", 0.12, 1.3, 0.12, mx - 0.9, 1.6, mz + 0.6, 0xb7bdc0); B.bx("m", 0.14, 0.14, 1.35, mx - 0.9, 2.25, mz, 0xb7bdc0);
      B.bx("p", 0.9, 0.7, 0.6, mx + 1.6, 1.15, mz - 0.5, 0xd8d2c4); B.bx("x", 0.7, 0.45, 0.04, mx + 1.6, 1.25, mz - 0.19, 0x1c2a30); B.bx("x", 0.9, 0.8, 0.6, mx + 1.6, 0.4, mz - 0.5, 0x4a4f53);
      break;
    case "pack": /* strapping arch and stretch wrapper turntable */
      B.bx("p", 0.25, 2.0, 0.25, mx - 0.9, 1.0, mz - 1.0, 0x3d6f4f); B.bx("p", 0.25, 2.0, 0.25, mx - 0.9, 1.0, mz + 1.0, 0x3d6f4f); B.bx("p", 0.25, 0.3, 2.25, mx - 0.9, 2.1, mz, 0x3d6f4f);
      for (let i = 0; i < 9; i++) B.cy("m", 0.05, 0.05, 1.8, mx - 0.9 + (i - 4) * 0.28, 0.45, mz, 0x8d9498, "z", 8);
      B.cy("p", 1.0, 1.0, 0.16, mx + 1.2, 0.08, mz, 0x4a4f53); B.bx("p", 0.25, 2.2, 0.25, mx + 2.4, 1.1, mz, 0x3d6f4f); B.cy("x", 0.12, 0.12, 0.5, mx + 2.25, 1.2, mz, 0xe8e8e0);
      break;
    default:
      B.bx("p", 2.4, 1.8, 1.8, mx, 0.9, mz, 0x52606a); B.bx("x", 1.0, 0.6, 0.05, mx, 1.2, mz + 0.91, 0x1b2226); B.bx("p", 0.6, 1.6, 0.5, mx + 1.6, 0.8, mz - 0.6, 0xc9c2b2);
  }
  /* stack light pole and operator */
  stackLight(B, mx - 1.75, mz + 1.2, 2.2);
}
/* moving parts per machine kind: returns {group, tick(t, state)} */
function moverFor(kind, M, mx, mz) {
  const g = new THREE.Group(), steel = new THREE.MeshStandardMaterial({ color: 0x9aa1a5, roughness: 0.4, metalness: 0.8 }), orange = new THREE.MeshStandardMaterial({ color: 0xd27a1e, roughness: 0.5 });
  const spark = new THREE.Mesh(new THREE.SphereGeometry(0.06, 10, 8), new THREE.MeshBasicMaterial({ color: 0xbfe3ff }));
  let tick = () => {};
  if (kind === "cut") {
    const gan = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.3, 2.5), steel); gan.position.set(mx, 1.15, mz); const head = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.45, 0.22), orange); head.position.set(0, -0.25, 0); gan.add(head); spark.position.set(0, -0.48, 0); head.add(spark); g.add(gan); gan.castShadow = true;
    tick = (t, on) => { if (on) { gan.position.x = mx + Math.sin(t * 0.9) * 1.2; head.position.z = Math.sin(t * 1.7) * 0.8; } spark.visible = on && (Math.sin(t * 40) > -0.2); };
  } else if (kind === "form") {
    const ram = new THREE.Mesh(new THREE.BoxGeometry(2.7, 0.7, 0.42), new THREE.MeshStandardMaterial({ color: 0x3a6f9a, roughness: 0.5 })); ram.position.set(mx, 1.9, mz); ram.castShadow = true; const blade = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.2, 0.08), steel); blade.position.set(0, -0.45, 0); ram.add(blade); g.add(ram);
    tick = (t, on) => { ram.position.y = on ? 1.75 + 0.18 * (0.5 + 0.5 * Math.cos(t * 2.4)) : 1.93; };
  } else if (kind === "weld") {
    const base = new THREE.Group(); base.position.set(mx - 0.6, 0.5, mz - 0.6); g.add(base);
    const a1 = new THREE.Mesh(new THREE.BoxGeometry(0.28, 1.1, 0.28), orange); a1.position.set(0, 0.55, 0); const j1 = new THREE.Group(); j1.add(a1); base.add(j1);
    const j2 = new THREE.Group(); j2.position.set(0, 1.1, 0); a1.parent.add(j2); const a2 = new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.22, 0.22), orange); a2.position.set(0.5, 0, 0); j2.add(a2);
    const torch = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.06, 0.45, 8), steel); torch.position.set(1.0, -0.2, 0); j2.add(torch); spark.position.set(1.0, -0.45, 0); spark.material = new THREE.MeshBasicMaterial({ color: 0xd8eeff }); j2.add(spark);
    const arc = new THREE.PointLight(0x9fd0ff, 0, 6, 2); arc.position.set(1.0, -0.4, 0); j2.add(arc); [a1, a2].forEach((m) => { m.castShadow = true; });
    tick = (t, on) => { j1.rotation.y = on ? 0.9 + Math.sin(t * 0.8) * 0.5 : 0.6; j2.rotation.z = on ? -0.5 + Math.sin(t * 1.3) * 0.15 : -0.2; const f = on && Math.sin(t * 37) + Math.sin(t * 23) > -0.6; spark.visible = f; arc.intensity = f ? 2.5 + Math.random() * 2 : 0; };
  } else if (kind === "insp") {
    const br = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.12, 1.35), steel); br.position.set(mx - 0.6, 1.85, mz); const pr = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.6, 8), steel); pr.position.set(0, -0.35, 0); br.add(pr); g.add(br);
    tick = (t, on) => { if (on) { br.position.x = mx - 0.4 + Math.sin(t * 0.7) * 0.6; pr.position.z = Math.sin(t * 1.9) * 0.45; } };
  } else if (kind === "pack") {
    const tt = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 0.9, 0.05, 24), new THREE.MeshStandardMaterial({ color: 0x5b6266, roughness: 0.6 })); tt.position.set(mx + 1.2, 0.18, mz); g.add(tt); const load = new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.8, 1.0), new THREE.MeshStandardMaterial({ color: 0xbfc8cc, roughness: 0.25, transparent: true, opacity: 0.75 })); load.position.set(0, 0.45, 0); tt.add(load);
    tick = (t, on) => { if (on) tt.rotation.y = t * 1.6; load.visible = on; };
  } else if (kind === "prep") {
    const door = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.12, 1.7), new THREE.MeshBasicMaterial({ color: 0xffb35c })); door.position.set(mx + 0.28, 1.4, mz); g.add(door);
    tick = (t, on) => { door.visible = on && Math.sin(t * 9) > 0; };
  }
  return { group: g, tick };
}
/* ---------- label sprites ---------- */

const CSS = `
.ls3d-labs{position:absolute;inset:0;pointer-events:none;overflow:hidden;z-index:2}
.ls3d-lab{position:absolute;left:0;top:0;background:rgba(16,15,14,.92);border:1px solid rgba(201,169,97,.85);border-radius:6px;padding:3px 8px 4px;color:#f6f1ea;font:600 13px/1.2 system-ui,-apple-system,"Segoe UI",Roboto,Arial,sans-serif;text-align:center;white-space:nowrap;max-width:230px;visibility:hidden;box-shadow:0 1px 4px rgba(0,0,0,.5)}
.ls3d-lab b{display:block;font-weight:700;overflow:hidden;text-overflow:ellipsis}
.ls3d-lab i{display:block;font-style:normal;font-weight:400;font-size:11.5px;color:#e3d9c3;overflow:hidden;text-overflow:ellipsis}
.ls3d-lab.warn{background:rgba(120,24,18,.95);border-color:#ff8a73}.ls3d-lab.warn i{color:#ffd6cc}
.ls3d-lab[role=button]:hover{border-color:#ffe28a}.ls3d-lab[role=button]:focus-visible{outline:3px solid #E0C786;outline-offset:1px}
.ls3d-cap{background:#1d2023;color:#eee8dc;border:1px solid #2e2a27;border-bottom:0;padding:8px 12px;font:14px/1.4 system-ui,-apple-system,"Segoe UI",Roboto,Arial,sans-serif}
.ls3d-cap p{margin:0 0 6px;font-weight:600}
.ls3d-key{display:flex;flex-wrap:wrap;gap:4px 14px;font-size:12.5px}.ls3d-key span{display:inline-flex;align-items:center;gap:5px}.ls3d-key u{display:inline-block;width:12px;height:12px;border-radius:2px;text-decoration:none}
.ls3d-chart{background:#1d2023;color:#eee8dc;border:1px solid #2e2a27;border-radius:4px;padding:10px 12px;margin:8px 0;font:13px/1.35 system-ui,-apple-system,"Segoe UI",Roboto,Arial,sans-serif}
.ls3d-chart h5{margin:0 0 6px;font-size:14px;font-weight:700;color:#f3ecdc}
.ls3d-chart svg{display:block;width:100%;height:auto}
.ls3d-chart text{font-family:system-ui,-apple-system,"Segoe UI",Roboto,Arial,sans-serif}
.ls3d-bars{position:relative;padding-left:170px;padding-top:20px}
.ls3d-brow{position:relative;display:flex;align-items:center;height:30px;margin-bottom:5px}
.ls3d-bname{position:absolute;left:-170px;width:160px;font-size:12.5px;line-height:1.2}
.ls3d-bar{height:22px;border-radius:2px;min-width:2px}.ls3d-bval{margin-left:8px;font-weight:700;white-space:nowrap;font-size:12.5px}
.ls3d-baxis{position:relative;height:20px;border-top:1px solid #555;font-size:11.5px;opacity:.9}.ls3d-baxis span{position:absolute;top:3px;transform:translateX(-50%)}.ls3d-baxis b{position:absolute;right:0;top:3px;font-weight:400;opacity:.7}
.ls3d-bline{position:absolute;top:20px;bottom:20px;border-left:2px dashed #ffb000}.ls3d-bline span{position:absolute;top:-19px;left:0;transform:translateX(-50%);white-space:nowrap;font-size:12px;font-weight:700;background:#1d2023;padding:0 4px}
@media (max-width:640px){.ls3d-bars{padding-left:104px}.ls3d-bname{left:-104px;width:98px;font-size:11.5px}.ls3d-lab{font-size:12px}.ls3d-lab i{font-size:11px}}
`;
function injectCss() { if (document.getElementById("ls3d-css")) return; const st = document.createElement("style"); st.id = "ls3d-css"; st.textContent = CSS; document.head.appendChild(st); }
function labelSprite() { const o = new THREE.Object3D(); o.userData = { label: true, t: { title: "", line: "", warn: false } }; o.draw = (title, line, warn, color) => { o.userData.t = { title: title == null ? "" : String(title), line: line == null ? "" : String(line), warn: !!warn, color: color || "" }; }; return o; }
/* real-text labels over a 3D view: projected each frame, kept clear of each other, sharp at any size */
function attachLabels(host, scene, cam, onPick) { /* a label whose object carries userData.pick is a button: click, Enter or Space sends that id to onPick */
  injectCss(); if (getComputedStyle(host).position === "static") host.style.position = "relative";
  const layer = document.createElement("div"); layer.className = "ls3d-labs"; host.appendChild(layer); const els = new Map(), v = new THREE.Vector3();
  function update() {
    const W = host.clientWidth, H = host.clientHeight, seen = new Set(), items = [];
    scene.traverse((o) => { if (!o.userData || !o.userData.label) return; for (let p = o; p; p = p.parent) if (!p.visible) return; o.getWorldPosition(v); v.project(cam); if (v.z > 1 || v.z < -1) return; items.push({ o, x: (v.x * 0.5 + 0.5) * W, y: (-v.y * 0.5 + 0.5) * H, z: v.z }); });
    items.forEach((it) => { let e = els.get(it.o); const t = it.o.userData.t, key = t.title + "|" + t.line + "|" + t.warn + "|" + t.color;
      if (!e) { e = { d: document.createElement("div"), key: "", w: 0, h: 0 }; e.d.className = "ls3d-lab"; layer.appendChild(e.d); els.set(it.o, e);
        if (onPick && it.o.userData.pick) { const o = it.o, fire = () => onPick(o.userData.pick); e.d.setAttribute("role", "button"); e.d.tabIndex = 0; e.d.style.pointerEvents = "auto"; e.d.style.cursor = "pointer"; e.d.addEventListener("click", fire); e.d.addEventListener("keydown", (ev) => { if (ev.key === "Enter" || ev.key === " ") { ev.preventDefault(); fire(); } }); } }
      if (e.key !== key) { e.key = key; e.d.className = "ls3d-lab" + (t.warn ? " warn" : ""); e.d.style.borderLeft = t.color ? "6px solid " + t.color : ""; e.d.textContent = ""; const b = document.createElement("b"); b.textContent = t.title; e.d.appendChild(b); if (t.line) { const i = document.createElement("i"); i.textContent = t.line; e.d.appendChild(i); } e.w = e.d.offsetWidth; e.h = e.d.offsetHeight; }
      it.e = e; seen.add(it.o); });
    els.forEach((e, o) => { if (!seen.has(o)) { e.d.remove(); els.delete(o); } });
    items.sort((a, b) => (b.o.userData.t.warn ? 1 : 0) - (a.o.userData.t.warn ? 1 : 0) || a.z - b.z); const placed = [];
    items.forEach((it) => { const w = it.e.w || 80, h = it.e.h || 30, x = Math.max(w / 2 + 2, Math.min(W - w / 2 - 2, it.x)); let best = null;
      for (const k of [0, -1, 1, -2, 2, -3, 3, -4]) { const yy = Math.max(h + 2, Math.min(H - 2, it.y - 6 + k * (h + 4))), r = [x - w / 2, yy - h, x + w / 2, yy]; if (!placed.some((p) => r[0] < p[2] && r[2] > p[0] && r[1] < p[3] && r[3] > p[1])) { best = [yy, r]; break; } }
      if (!best) { const yy = Math.max(h + 2, Math.min(H - 2, it.y - 6)); best = [yy, [x - w / 2, yy - h, x + w / 2, yy]]; }
      placed.push(best[1]); it.e.d.style.transform = "translate(" + Math.round(x - w / 2) + "px," + Math.round(best[0] - h) + "px)"; it.e.d.style.visibility = "visible"; });
  }
  return { update, dispose() { layer.remove(); els.clear(); } };
}
/* one plain line saying what the scene shows, and a colour key (one meaning per colour) */
function caption(viewEl, o) {
  injectCss(); const d = document.createElement("div"); d.className = "ls3d-cap"; const p = document.createElement("p"); p.textContent = o.text || ""; d.appendChild(p);
  if (o.key && o.key.length) { const kk = document.createElement("div"); kk.className = "ls3d-key"; o.key.forEach((q) => { const s = document.createElement("span"), u = document.createElement("u"); u.style.background = typeof q[0] === "number" ? "#" + q[0].toString(16).padStart(6, "0") : q[0]; s.appendChild(u); s.appendChild(document.createTextNode(q[1])); kk.appendChild(s); }); d.appendChild(kk); }
  viewEl.parentNode.insertBefore(d, viewEl); return d;
}
const nice = (max, n) => { const raw = max / n, p = Math.pow(10, Math.floor(Math.log10(raw))), f = raw / p, m = f <= 1 ? 1 : f <= 2 ? 2 : f <= 5 ? 5 : 10; return m * p; };
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
/* flat horizontal bar chart with axis, unit, optional reference lines. o: {title, unit, max, bars:[{label,value,color,text}], lines:[{value,label,color}]} */
function barChart(el, o) {
  injectCss(); const max = o.max || Math.max(1e-9, ...o.bars.map((b) => b.value), ...(o.lines || []).map((l) => l.value)) * 1.08, step = nice(max, 5), pc = (v) => (Math.min(v, max) / max * 100).toFixed(2) + "%";
  let h = (o.title ? "<h5>" + esc(o.title) + "</h5>" : "") + '<div class="ls3d-bars">';
  o.bars.forEach((b) => { h += '<div class="ls3d-brow"><div class="ls3d-bname">' + esc(b.label) + '</div><div style="flex:1;display:flex;align-items:center;min-width:0"><div class="ls3d-bar" style="width:' + pc(Math.max(0, b.value)) + ';background:' + (b.color || "#4aa3ff") + '"></div><span class="ls3d-bval">' + esc(b.text != null ? b.text : Math.round(b.value * 10) / 10 + (o.unit ? " " + o.unit : "")) + "</span></div></div>"; });
  h += '<div class="ls3d-baxis">'; for (let t = 0; t <= max + 1e-9; t += step) h += '<span style="left:' + pc(t) + '">' + Math.round(t * 100) / 100 + "</span>"; h += "<b>" + esc(o.unit || "") + "</b></div>";
  (o.lines || []).forEach((l) => { h += '<div style="position:absolute;left:170px;right:0;top:0;bottom:0;pointer-events:none"><div class="ls3d-bline" style="left:' + pc(l.value) + (l.color ? ";border-color:" + l.color : "") + '"><span style="' + (l.color ? "color:" + l.color : "") + '">' + esc(l.label) + "</span></div></div>"; });
  el.className = (el.className.replace(/\bls3d-chart\b/g, "") + " ls3d-chart").trim(); el.innerHTML = h + "</div>";
}
/* flat line chart as inline SVG sized to its box, so text is real pixels. o: {title, xLabel, yLabel, xMax, yMax, series:[{name,color,pts,dash,w}], hlines:[{y,label,color}], cursorX} */
function lineChart(el, o) {
  injectCss(); const W = Math.max(320, el.clientWidth - 24 || 600), H = o.height || 270, L = 58, R = 18, T = 14, Bm = 46, pw = W - L - R, ph = H - T - Bm, X = (v) => L + v / o.xMax * pw, Y = (v) => T + ph - Math.min(v, o.yMax) / o.yMax * ph, xs = nice(o.xMax, 7), ys = nice(o.yMax, 5);
  let s = '<svg viewBox="0 0 ' + W + " " + H + '" width="' + W + '" height="' + H + '" role="img" aria-label="' + esc(o.title || "chart") + '">';
  for (let t = 0; t <= o.yMax + 1e-9; t += ys) s += '<line x1="' + L + '" x2="' + (W - R) + '" y1="' + Y(t) + '" y2="' + Y(t) + '" stroke="#3a3a3a"/><text x="' + (L - 8) + '" y="' + (Y(t) + 4) + '" text-anchor="end" font-size="12" fill="#cfc8b8">' + Math.round(t * 100) / 100 + "</text>";
  for (let t = 0; t <= o.xMax + 1e-9; t += xs) s += '<line x1="' + X(t) + '" x2="' + X(t) + '" y1="' + (T + ph) + '" y2="' + (T + ph + 5) + '" stroke="#888"/><text x="' + X(t) + '" y="' + (T + ph + 19) + '" text-anchor="middle" font-size="12" fill="#cfc8b8">' + Math.round(t * 100) / 100 + "</text>";
  s += '<line x1="' + L + '" x2="' + (W - R) + '" y1="' + (T + ph) + '" y2="' + (T + ph) + '" stroke="#888"/><line x1="' + L + '" x2="' + L + '" y1="' + T + '" y2="' + (T + ph) + '" stroke="#888"/>';
  s += '<text x="' + (L + pw / 2) + '" y="' + (H - 6) + '" text-anchor="middle" font-size="12.5" fill="#eee8dc">' + esc(o.xLabel || "") + '</text><text transform="translate(14 ' + (T + ph / 2) + ') rotate(-90)" text-anchor="middle" font-size="12.5" fill="#eee8dc">' + esc(o.yLabel || "") + "</text>";
  (o.hlines || []).forEach((l) => { s += '<line x1="' + L + '" x2="' + (W - R) + '" y1="' + Y(l.y) + '" y2="' + Y(l.y) + '" stroke="' + l.color + '" stroke-width="2" stroke-dasharray="6 4"/><text x="' + (W - R - 4) + '" y="' + (Y(l.y) - 5) + '" text-anchor="end" font-size="12.5" font-weight="700" fill="' + l.color + '">' + esc(l.label) + "</text>"; });
  (o.series || []).forEach((q) => { if (!q.pts.length) return; s += '<polyline fill="none" stroke="' + q.color + '" stroke-width="' + (q.w || 2.5) + '"' + (q.dash ? ' stroke-dasharray="' + q.dash + '"' : "") + ' points="' + q.pts.map((p) => X(p[0]).toFixed(1) + "," + Y(p[1]).toFixed(1)).join(" ") + '"/>'; const e = q.pts[q.pts.length - 1]; s += '<circle cx="' + X(e[0]) + '" cy="' + Y(e[1]) + '" r="4" fill="' + q.color + '"/>'; });
  if (o.cursorX != null) s += '<line x1="' + X(o.cursorX) + '" x2="' + X(o.cursorX) + '" y1="' + T + '" y2="' + (T + ph) + '" stroke="#fff" stroke-width="2"/><text x="' + X(o.cursorX) + '" y="' + (T + 11) + '" text-anchor="' + (o.cursorX > o.xMax * 0.8 ? "end" : "start") + '" font-size="12.5" font-weight="700" fill="#fff"> ' + esc(o.cursorLabel || "now") + " </text>";
  let lg = '<div class="ls3d-key" style="margin-top:4px">' + (o.series || []).map((q) => '<span><u style="background:' + q.color + '"></u>' + esc(q.name) + "</span>").join("") + "</div>";
  el.className = (el.className.replace(/\bls3d-chart\b/g, "") + " ls3d-chart").trim(); el.innerHTML = (o.title ? "<h5>" + esc(o.title) + "</h5>" : "") + s + "</svg>" + lg;
}


/* ---------- stage: renderer, scene, lights, orbit controls, picking ---------- */
function webglOK() { try { const c = document.createElement("canvas"); return !!(window.WebGL2RenderingContext && c.getContext("webgl2")) || !!c.getContext("webgl"); } catch (e) { return false; } }
function clearGroup(g) { while (g.children.length) { const o = g.children.pop(); o.traverse((n) => { if (n.geometry) n.geometry.dispose(); if (n.material && n.material.map && !Object.values(TEX).includes(n.material.map)) n.material.map.dispose(); }); } }
function stage(host, opts) {
  opts = opts || {};
  let renderer;
  try { renderer = opts.renderer || new THREE.WebGLRenderer({ antialias: true, powerPreference: "high-performance", preserveDrawingBuffer: !!opts.capture }); } catch (e) { return null; }
  if (!renderer || !renderer.getContext()) return null;
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2)); renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = opts.renderer ? 1.05 : 1.12; renderer.outputColorSpace = THREE.SRGBColorSpace;
  const cv = renderer.domElement; cv.className = "tc3d-canvas"; cv.setAttribute("role", "img"); cv.setAttribute("aria-label", opts.label || "Real-time 3D view. The table beside it lists the same figures."); cv.tabIndex = 0; host.appendChild(cv);
  const scene = new THREE.Scene(), LIFT = !opts.renderer; /* a host that brings its own renderer (the TPM line) keeps the original look */
  if (!LIFT) { scene.background = new THREE.Color(0x1a1917); scene.fog = new THREE.Fog(0x1a1917, 70, 170); } else scene.fog = new THREE.Fog(0x8a97a3, 90, 230);
  if (LIFT) { const c = document.createElement("canvas"); c.width = 8; c.height = 256; const g = c.getContext("2d"), gr = g.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, "#2f4a66"); gr.addColorStop(0.55, "#7f9bb3"); gr.addColorStop(0.78, "#b9c4cc"); gr.addColorStop(1, "#8a97a3"); g.fillStyle = gr; g.fillRect(0, 0, 8, 256); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; scene.background = t; }
  if (LIFT) { const gm = new THREE.Mesh(new THREE.PlaneGeometry(900, 900), new THREE.MeshStandardMaterial({ color: 0x4d5258, roughness: 1 })); gm.rotation.x = -Math.PI / 2; gm.position.y = -0.03; gm.receiveShadow = true; scene.add(gm); }
  const pm = opts.renderer ? { dispose() {} } : new THREE.PMREMGenerator(renderer);
  if (!opts.renderer) { scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture; scene.environmentIntensity = LIFT ? 0.5 : 0.35; }
  const cam = new THREE.PerspectiveCamera(42, 1, 0.1, 400);
  const ctl = new OrbitControls(cam, cv); ctl.enableDamping = true; ctl.dampingFactor = 0.08; ctl.maxPolarAngle = Math.PI * 0.47; ctl.minDistance = 4; ctl.maxDistance = 120; ctl.screenSpacePanning = true;
  scene.add(new THREE.HemisphereLight(LIFT ? 0xdbe6f2 : 0xcfd9e6, LIFT ? 0x4a4036 : 0x3a3128, LIFT ? 1.15 : 0.9));
  const sun = new THREE.DirectionalLight(LIFT ? 0xffe9cc : 0xfff1dc, LIFT ? 2.4 : 1.6); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.radius = 3; sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.03; scene.add(sun); scene.add(sun.target); if (LIFT) { const fill = new THREE.DirectionalLight(0xb8cde6, 0.55); fill.position.set(-30, 20, -25); scene.add(fill); }
  const statics = new THREE.Group(), dyn = new THREE.Group(); scene.add(statics); scene.add(dyn);
  const S = { THREE, renderer, scene, cam, ctl, sun, statics, dyn, canvas: cv, pickBoxes: [], disposed: false, M: MATS(), pickFn: null };
  S.camera = (p, t) => { cam.position.set(p[0], p[1], p[2]); ctl.target.set(t[0], t[1], t[2]); ctl.update(); };
  S.nudge = (dAz, dZoom, dUp) => { const off = cam.position.clone().sub(ctl.target), sph = new THREE.Spherical().setFromVector3(off); sph.theta += dAz || 0; sph.phi = Math.max(0.15, Math.min(Math.PI * 0.47, sph.phi + (dUp || 0))); sph.radius = Math.max(ctl.minDistance, Math.min(ctl.maxDistance, sph.radius * (dZoom || 1))); off.setFromSpherical(sph); cam.position.copy(ctl.target).add(off); ctl.update(); };
  S.resize = () => { const w = host.clientWidth || 640, h = host.clientHeight || 400, pr = renderer.getPixelRatio(); if (cv.width !== Math.round(w * pr) || cv.height !== Math.round(h * pr)) { renderer.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); } };
  const labs = attachLabels(host, scene, cam, (id) => { if (S.pickFn) S.pickFn(id); });
  S.draw = () => { if (S.disposed) return; S.resize(); ctl.update(); renderer.render(scene, cam); labs.update(); };
  S.dispose = () => { if (S.disposed) return; S.disposed = true; labs.dispose(); ctl.dispose(); clearGroup(statics); clearGroup(dyn); renderer.dispose(); pm.dispose(); if (cv.parentNode) cv.parentNode.removeChild(cv); };
  S.clear = () => { clearGroup(statics); clearGroup(dyn); S.pickBoxes = []; };
  const ray = new THREE.Raycaster(), ptr = new THREE.Vector2(); let down = null;
  cv.addEventListener("pointerdown", (e) => { down = [e.clientX, e.clientY]; });
  cv.addEventListener("pointerup", (e) => { if (!down || Math.hypot(e.clientX - down[0], e.clientY - down[1]) > 6 || !S.pickFn) return; const r = cv.getBoundingClientRect(); ptr.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1); ray.setFromCamera(ptr, cam); const hits = ray.intersectObjects(S.pickBoxes, false), hit = hits.find((q) => !q.object.userData.low) || hits[0]; if (hit) S.pickFn(hit.object.userData.id); }); /* a box marked userData.low (a wide catch zone) gives way to any other pick box further along the same ray */
  cv.addEventListener("keydown", (e) => { const k = e.key; if (k === "ArrowLeft") S.nudge(0.12); else if (k === "ArrowRight") S.nudge(-0.12); else if (k === "ArrowUp") S.nudge(0, 0.88); else if (k === "ArrowDown") S.nudge(0, 1.14); else return; e.preventDefault(); });
  return S;
}


/* ---------- truck rig: tractor + box trailer with spinning wheels, lights, and a drive-in/dwell/drive-out runner. Local +x is forward. ---------- */
function truckRig(M, opts) {
  opts = opts || {}; const B = builder(), cab = opts.cab || 0x2f5d8c, box = opts.box || 0xe6e2da;
  B.bx("p", 9, 2.7, 2.5, -2.2, 2.45, 0, box); B.bx("x", 9.05, 0.22, 2.55, -2.2, 3.9, 0, 0xcfcac0); B.bx("x", 9.0, 0.3, 2.3, -2.2, 1.0, 0, 0x2a2b2c);
  B.bx("p", 2.5, 2.3, 2.4, 3.9, 2.0, 0, cab); B.bx("p", 1.5, 1.0, 2.3, 4.3, 3.45, 0, cab); B.bx("x", 0.06, 0.8, 2.0, 5.07, 3.4, 0, 0x1a2430);
  B.bx("x", 0.1, 0.3, 0.5, 5.12, 1.5, 0.75, 0xfff2c4); B.bx("x", 0.1, 0.3, 0.5, 5.12, 1.5, -0.75, 0xfff2c4); B.bx("x", 0.08, 0.35, 2.5, -6.75, 0.9, 0, 0x2a2b2c);
  B.bx("x", 0.1, 0.25, 0.4, -6.78, 1.3, 0.9, 0xd33a2f); B.bx("x", 0.1, 0.25, 0.4, -6.78, 1.3, -0.9, 0xd33a2f);
  const g = toGroup(B, M, true), wheels = [], wm = new THREE.MeshStandardMaterial({ color: 0x15171a, roughness: 0.9 }), hm = new THREE.MeshStandardMaterial({ color: 0x8c9399, roughness: 0.5, metalness: 0.5 });
  [[-5.3, 1.05], [-5.3, -1.05], [-3.9, 1.05], [-3.9, -1.05], [4.2, 1.05], [4.2, -1.05]].forEach((w) => { const t = new THREE.Group(), m = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.55, 0.42, 20), wm), h = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.25, 0.44, 10), hm); m.rotation.x = h.rotation.x = Math.PI / 2; t.add(m, h); t.position.set(w[0], 0.55, w[1]); m.castShadow = true; g.add(t); wheels.push(t); });
  const R = { group: g, wheels, state: 0, t: 0, run: null, heading: 0, speed: 0 };
  /* run: {pts:[[x,z],...] path to follow, dock: index of the stop point, dwell seconds, v metres per second} */
  R.start = (run) => { R.run = Object.assign({ v: 7, dwell: 3 }, run); R.i = 0; R.state = 1; R.t = 0; R.d = 0; g.visible = true; R.at(R.run.pts[0], R.run.pts[1]); g.position.set(R.run.pts[0][0], 0, R.run.pts[0][1]); };
  R.at = (a, b) => { const dx = b[0] - a[0], dz = b[1] - a[1]; if (Math.hypot(dx, dz) > 1e-6) { const h = Math.atan2(-dz, dx); let d = h - R.heading; while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI; R.heading += d * 0.25; g.rotation.y = R.heading; } };
  R.update = (dt) => {
    if (!R.run) return false; if (R.state === 2) { R.t += dt; if (R.t >= R.run.dwell) { R.state = 1; R.i++; } return true; }
    const r = R.run, a = r.pts[R.i], b = r.pts[R.i + 1]; if (!b) { R.run = null; R.state = 0; g.visible = false; return false; }
    const len = Math.hypot(b[0] - a[0], b[1] - a[1]), last = R.i + 1 === r.dock, first = R.i === r.dock; R.d = R.d || 0;
    let v = r.v; if (last) v = Math.max(1.2, r.v * Math.min(1, (len - R.d) / 8)); if (first) v = Math.max(1.2, r.v * Math.min(1, R.d / 6 + 0.2));
    const step = v * dt; R.d += step; wheels.forEach((w) => { w.children.forEach((c) => { c.rotation.z -= step / 0.55; }); });
    const f = Math.min(1, R.d / len); g.position.set(a[0] + (b[0] - a[0]) * f, 0, a[1] + (b[1] - a[1]) * f); R.at(a, b);
    if (f >= 1) { R.d = 0; if (R.i + 1 === r.dock) { R.state = 2; R.t = 0; } else R.i++; }
    return true;
  };
  g.visible = false; return R;
}

/* ---------- hall: floor, cladding walls, columns, roof, lamps, barriers, cabinets. Spans x from xa to xb, width w (z from -w/2 to w/2). Returns {cx, L}. ---------- */
function hall(S, xa, xb, w, opts) {
  opts = opts || {}; const B = builder(), half = w / 2, BAY_H = 11.5, L = xb - xa, cx = (xa + xb) / 2, statics = S.statics, M = S.M;
  const fl = new THREE.Mesh(new THREE.PlaneGeometry(L + 20, w + 14), new THREE.MeshStandardMaterial({ map: concrete(Math.round((L + 20) / 6), Math.round((w + 14) / 6)), roughness: 0.92, metalness: 0.02 }));
  fl.rotation.x = -Math.PI / 2; fl.position.set(cx, 0, 0); fl.receiveShadow = true; statics.add(fl);
  (opts.open ? [-half + 1.8, -half + 3.0] : [-half + 1.8, -half + 3.0, half - 3.0, half - 1.8]).forEach((z) => B.bx("e", L, 0.012, 0.12, cx, 0.006, z, z < 0 ? 0xd9a21f : 0x3f8f5a));
  for (let x = xa; x <= xb + 0.1; x += 9) {
    (opts.open ? [-half] : [-half, half]).forEach((z) => { B.ibeam("m", BAY_H, 0.6, 0.45, x, BAY_H / 2, z, 0x4f6570, "y"); B.bx("p", 0.7, 1.1, 0.7, x, 0.55, z + (z < 0 ? 0.45 : -0.45), COL.safety); });
    if (!opts.noRoof) { B.ibeam("m", w, 0.9, 0.3, x, BAY_H + 0.45, 0, 0x55636b, "z");
    for (let k = -4; k <= 4; k++) B.bx("m", 0.12, 0.12, 1.8, x, BAY_H + 1.2 + (4 - Math.abs(k)) * 0.22, k * (w / 9), 0x55636b); }
  }
  if (!opts.noRoof) { (opts.open ? [-half + 0.9] : [-half + 0.9, half - 0.9]).forEach((z) => B.ibeam("m", L, 0.7, 0.4, cx, 8.85, z, 0x3e4b52, "x"));
  for (let z = -half; z <= half; z += 3.2) B.bx("m", L, 0.18, 0.12, cx, BAY_H + 1.7 + (1 - Math.abs(z) / half) * 1.0, z, 0x55636b); }
  const clad = new THREE.MeshStandardMaterial({ map: cladding(), roughness: 0.6, metalness: 0.35 }), wall = new THREE.Mesh(new THREE.PlaneGeometry(L + 10, BAY_H + 2), clad);
  wall.position.set(cx, (BAY_H + 2) / 2, -half - 0.5); wall.receiveShadow = true; statics.add(wall);
  const wall2 = wall.clone(); wall2.position.z = half + 0.5; wall2.rotation.y = Math.PI; statics.add(wall2);
  B.bx("x", L + 10, 1.2, 0.3, cx, 0.6, -half - 0.35, 0x6f6c67); if (!opts.open) B.bx("x", L + 10, 1.2, 0.3, cx, 0.6, half + 0.35, 0x6f6c67);
  const end = new THREE.Mesh(new THREE.PlaneGeometry(w + 2, BAY_H + 2), clad); end.position.set(xa - 5, (BAY_H + 2) / 2, 0); end.rotation.y = Math.PI / 2; statics.add(end);
  for (let x = xa + 4.5; x < xb && !opts.noRoof; x += 9) { B.bx("e", 6, 0.05, 1.6, x, BAY_H + 2.35, -4, 0xa7b4bd); B.bx("e", 6, 0.05, 1.6, x, BAY_H + 2.35, 4, 0xa7b4bd); [-7, 0, 7].forEach((z) => { B.cy("m", 0.35, 0.5, 0.45, x, BAY_H - 0.5, z, 0x5e676c); B.cy("e", 0.42, 0.42, 0.04, x, BAY_H - 0.75, z, 0xfff3d6); B.bx("m", 0.02, 1.0, 0.02, x, BAY_H + 0.05, z, 0x333333); }); }
  for (let x = xa; x < xb; x += 3) { if (Math.floor((x - xa) / 3) % 4 === 3) continue; B.bx("p", 0.1, 1.0, 0.1, x, 0.5, -half + 2.4, COL.safety); B.bx("p", 3.0, 0.1, 0.12, x + 1.5, 0.95, -half + 2.4, COL.safety); B.bx("p", 3.0, 0.1, 0.12, x + 1.5, 0.45, -half + 2.4, COL.safety); }
  for (let x = xa + 6; x < xb - 4; x += 18) { B.bx("p", 1.0, 2.0, 0.5, x, 1.0, -half + 1.0, 0x8f9a9e); B.bx("e", 0.25, 0.25, 0.02, x, 1.7, -half + 1.26, 0xffcc33); B.cy("p", 0.12, 0.12, 0.55, x + 1.6, 0.9, -half + 0.8, 0xc03930); }
  /* racking against the back wall with boxed stock, skipping the cabinet positions */
  if (!opts.noRacks) { const rr = rngOf ? rngOf(7 + Math.round(L)) : Math.random; for (let x = xa + 2; x < xb - 2; x += 3.4) { const k = ((x - xa - 6) % 18 + 18) % 18; if (k < 3 || k > 15.4) continue; const zr = -half + 0.7;
    [-1.6, 1.6].forEach((dx) => { B.bx("m", 0.1, 5.2, 0.1, x + dx, 2.6, zr - 0.5, 0xd9622b); B.bx("m", 0.1, 5.2, 0.1, x + dx, 2.6, zr + 0.5, 0xd9622b); });
    [1.5, 3.1, 4.7].forEach((y, li) => { B.bx("m", 3.3, 0.12, 0.1, x, y, zr - 0.5, 0x2f5d8c); B.bx("m", 3.3, 0.12, 0.1, x, y, zr + 0.5, 0x2f5d8c);
      for (let q = 0; q < 3; q++) if (rr() > 0.22) B.bx("p", 0.9, 0.7 + rr() * 0.3, 0.8, x - 1.0 + q * 1.0, y + 0.4, zr, [0xc9a46b, 0xb88c52, 0xd4b27a][(q + li) % 3]); });
    B.bx("x", 3.2, 0.14, 1.0, x, 0.07, zr, 0x8c6a42); } }
  const sun = S.sun; sun.position.set(cx - 25, 38, 22); sun.target.position.set(cx, 0, 0); const sc = sun.shadow.camera; sc.left = -L / 2 - 8; sc.right = L / 2 + 8; sc.top = 22; sc.bottom = -22; sc.near = 1; sc.far = 120; sc.updateProjectionMatrix();
  statics.add(toGroup(B, M)); return { cx, L, half };
}

const kit = { truckRig, THREE, COL, TEX, rngOf, canvasTex, concrete, cladding, hatch, stencil, tint, builder, MATS, toGroup, person, forkliftModel, KIND, machineModel, moverFor, stackLight, labelSprite, attachLabels, caption, barChart, lineChart, injectCss, stage, hall, webglOK, clearGroup, mergeGeometries, version: 1 };
window.LS3D = kit; window.dispatchEvent(new Event("ls3d-ready"));
export default kit;
