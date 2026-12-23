/* Lean Sensei shared 3D kit: textures, geometry builder, people, forklift, machine models and an industrial hall, built from basic shapes and canvas drawing.
   three.js r188 (MIT) from /lean-games/vendor/three/. The models are taken from the Theory of Constraints academy view (tc-3d.js) so every course looks like the same plant.
   window.LS3D = { THREE, COL, TEX, rngOf, canvasTex, concrete, cladding, hatch, stencil, tint, builder, MATS, toGroup, person, forkliftModel, KIND, machineModel, moverFor, stackLight, labelSprite, stage, hall, webglOK } */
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
  const c = Math.cos(ry || 0), s = Math.sin(ry || 0), P = (dx, dz) => [x + dx * c + dz * s, z - dx * s + dz * c];
  let q = P(-0.11, 0); B.bx("x", 0.13, 0.82, 0.16, q[0], 0.41, q[1], 0x2b3036, ry); q = P(0.11, 0); B.bx("x", 0.13, 0.82, 0.16, q[0], 0.41, q[1], 0x2b3036, ry);
  B.bx("p", 0.46, 0.62, 0.26, x, 1.14, z, vest || 0xd8e02a, ry); q = P(-0.3, 0.04); B.bx("p", 0.11, 0.56, 0.12, q[0], 1.13, q[1], 0x2b3036, ry); q = P(0.3, 0.04); B.bx("p", 0.11, 0.56, 0.12, q[0], 1.13, q[1], 0x2b3036, ry);
  B.cy("p", 0.12, 0.12, 0.22, x, 1.6, z, 0xc99a7a); B.cy("p", 0.15, 0.16, 0.1, x, 1.74, z, 0xf0f0ea); B.bx("x", 0.02, 0.06, 0.02, x, 1.8, z, 0xf0f0ea);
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
function labelSprite() {
  const c = document.createElement("canvas"); c.width = 1024; c.height = 320; const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, depthTest: false, transparent: true })); s.scale.set(4.6, 1.42, 1); s.renderOrder = 10; s.userData = { c, t, key: "", label: true };
  const fit = (g, txt, px, weight, maxW) => { let f = px; for (; f > 34; f -= 2) { g.font = weight + f + "px Arial, Helvetica, sans-serif"; if (g.measureText(txt).width <= maxW) break; } g.font = weight + f + "px Arial, Helvetica, sans-serif"; };
  s.draw = (title, line, warn) => { const key = title + "|" + line + "|" + warn; if (key === s.userData.key) return; s.userData.key = key; const g = c.getContext("2d"); g.clearRect(0, 0, 1024, 320);
    g.fillStyle = warn ? "rgba(120,24,18,.92)" : "rgba(16,15,14,.86)"; g.beginPath(); g.roundRect(12, 12, 1000, 296, 36); g.fill(); g.strokeStyle = warn ? "#ff8a73" : "rgba(201,169,97,.9)"; g.lineWidth = 8; g.stroke();
    g.textAlign = "center"; g.fillStyle = "#f6f1ea"; fit(g, title, line ? 104 : 120, "700 ", 940); g.fillText(title, 512, line ? 138 : 190);
    if (line) { g.fillStyle = warn ? "#ffd6cc" : "#e3d9c3"; fit(g, line, 84, "", 940); g.fillText(line, 512, 248); } t.needsUpdate = true; };
  return s;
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
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05; renderer.outputColorSpace = THREE.SRGBColorSpace;
  const cv = renderer.domElement; cv.className = "tc3d-canvas"; cv.setAttribute("role", "img"); cv.setAttribute("aria-label", opts.label || "Real-time 3D view. The table beside it lists the same figures."); cv.tabIndex = 0; host.appendChild(cv);
  const scene = new THREE.Scene(); scene.background = new THREE.Color(0x1a1917); scene.fog = new THREE.Fog(0x1a1917, 70, 170);
  const pm = opts.renderer ? { dispose() {} } : new THREE.PMREMGenerator(renderer);
  if (!opts.renderer) { scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture; scene.environmentIntensity = 0.35; }
  const cam = new THREE.PerspectiveCamera(42, 1, 0.1, 400);
  const ctl = new OrbitControls(cam, cv); ctl.enableDamping = true; ctl.dampingFactor = 0.08; ctl.maxPolarAngle = Math.PI * 0.47; ctl.minDistance = 4; ctl.maxDistance = 120; ctl.screenSpacePanning = true;
  scene.add(new THREE.HemisphereLight(0xcfd9e6, 0x3a3128, 0.9));
  const sun = new THREE.DirectionalLight(0xfff1dc, 1.6); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.03; scene.add(sun); scene.add(sun.target);
  const statics = new THREE.Group(), dyn = new THREE.Group(); scene.add(statics); scene.add(dyn);
  const S = { THREE, renderer, scene, cam, ctl, sun, statics, dyn, canvas: cv, pickBoxes: [], disposed: false, M: MATS(), pickFn: null };
  S.camera = (p, t) => { cam.position.set(p[0], p[1], p[2]); ctl.target.set(t[0], t[1], t[2]); ctl.update(); };
  S.nudge = (dAz, dZoom, dUp) => { const off = cam.position.clone().sub(ctl.target), sph = new THREE.Spherical().setFromVector3(off); sph.theta += dAz || 0; sph.phi = Math.max(0.15, Math.min(Math.PI * 0.47, sph.phi + (dUp || 0))); sph.radius = Math.max(ctl.minDistance, Math.min(ctl.maxDistance, sph.radius * (dZoom || 1))); off.setFromSpherical(sph); cam.position.copy(ctl.target).add(off); ctl.update(); };
  S.resize = () => { const w = host.clientWidth || 640, h = host.clientHeight || 400, pr = renderer.getPixelRatio(); if (cv.width !== Math.round(w * pr) || cv.height !== Math.round(h * pr)) { renderer.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); } };
  const _wp = new THREE.Vector3();
  S.draw = () => { if (S.disposed) return; S.resize(); ctl.update(); const H = host.clientHeight || 400, k = 2 * Math.tan(cam.fov * Math.PI / 360) / H;
    scene.traverse((o) => { if (!o.isSprite || !o.userData || !o.userData.label) return; const u = o.userData; if (!u.bs) u.bs = [o.scale.x, o.scale.y]; o.getWorldPosition(_wp); const d = _wp.distanceTo(cam.position), px = u.bs[1] / (d * k), want = Math.max(28, Math.min(H * 0.095, 40)), f = px < want ? Math.min(2.2, want / px) : 1; o.scale.set(u.bs[0] * f, u.bs[1] * f, 1); });
    renderer.render(scene, cam); };
  S.dispose = () => { if (S.disposed) return; S.disposed = true; ctl.dispose(); clearGroup(statics); clearGroup(dyn); renderer.dispose(); pm.dispose(); if (cv.parentNode) cv.parentNode.removeChild(cv); };
  S.clear = () => { clearGroup(statics); clearGroup(dyn); S.pickBoxes = []; };
  const ray = new THREE.Raycaster(), ptr = new THREE.Vector2(); let down = null;
  cv.addEventListener("pointerdown", (e) => { down = [e.clientX, e.clientY]; });
  cv.addEventListener("pointerup", (e) => { if (!down || Math.hypot(e.clientX - down[0], e.clientY - down[1]) > 6 || !S.pickFn) return; const r = cv.getBoundingClientRect(); ptr.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1); ray.setFromCamera(ptr, cam); const hit = ray.intersectObjects(S.pickBoxes, false)[0]; if (hit) S.pickFn(hit.object.userData.id); });
  cv.addEventListener("keydown", (e) => { const k = e.key; if (k === "ArrowLeft") S.nudge(0.12); else if (k === "ArrowRight") S.nudge(-0.12); else if (k === "ArrowUp") S.nudge(0, 0.88); else if (k === "ArrowDown") S.nudge(0, 1.14); else return; e.preventDefault(); });
  return S;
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
  const sun = S.sun; sun.position.set(cx - 25, 38, 22); sun.target.position.set(cx, 0, 0); const sc = sun.shadow.camera; sc.left = -L / 2 - 8; sc.right = L / 2 + 8; sc.top = 22; sc.bottom = -22; sc.near = 1; sc.far = 120; sc.updateProjectionMatrix();
  statics.add(toGroup(B, M)); return { cx, L, half };
}

const kit = { THREE, COL, TEX, rngOf, canvasTex, concrete, cladding, hatch, stencil, tint, builder, MATS, toGroup, person, forkliftModel, KIND, machineModel, moverFor, stackLight, labelSprite, stage, hall, webglOK, clearGroup, mergeGeometries, version: 1 };
window.LS3D = kit; window.dispatchEvent(new Event("ls3d-ready"));
export default kit;
