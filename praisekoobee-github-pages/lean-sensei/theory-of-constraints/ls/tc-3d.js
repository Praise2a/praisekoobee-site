/* Theory of Constraints academy: the real-time 3D production bay.
   three.js r188 (MIT) from /lean-games/vendor/three/. Every model and texture is built here from basic shapes and canvas drawing.
   The view draws whatever the simulator says is happening: parts waiting in each queue, machines running, in changeover, broken down,
   blocked or starved, parts moving between stations, scrap bins filling and finished pallets at the dock. It never decides anything itself.
   API (window.TC3D): create(host, opts) -> view | null when WebGL is not available.
     view.layout(stations)       stations: [{name, kind, machines, cap}]
     view.sync(snap, info)       snap: TOC Sim snapshot(); info: {constraint, showConstraint, label, scrap:[n], shippedTotal}
     view.event(e)               simulator events (move, ship, scrap, start, release)
     view.render(dt)             draw one frame; dt in seconds of real time
     view.camera(name)           'overview' | 'line' | 'top' | 'constraint' | station index
     view.nudge(dx, dz)          orbit and zoom from buttons (accessible alternative to dragging)
     view.onPick(fn)             fn(stationIndex) when a station is clicked or tapped
     view.dispose()                                                                                                        */
import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";

const PITCH = 10, QLEN = 3.6, BAY_W = 26, BAY_H = 11.5;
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
const STATE_COL = { busy: 0x3ddc6a, setup: 0x4aa3ff, down: 0xff3b2f, blocked: 0xffb000, idle: 0x404448 };

/* ---------- label sprites ---------- */
function labelSprite() {
  const c = document.createElement("canvas"); c.width = 1024; c.height = 320; const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, depthTest: false, transparent: true })); s.scale.set(5.2, 1.62, 1); s.renderOrder = 10; s.userData = { c, t, key: "", label: true };
  const fit = (g, txt, px, weight, maxW) => { let f = px; for (; f > 34; f -= 2) { g.font = weight + f + "px Arial, Helvetica, sans-serif"; if (g.measureText(txt).width <= maxW) break; } g.font = weight + f + "px Arial, Helvetica, sans-serif"; };
  s.draw = (title, line, warn) => { const key = title + "|" + line + "|" + warn; if (key === s.userData.key) return; s.userData.key = key; const g = c.getContext("2d"); g.clearRect(0, 0, 1024, 320);
    g.fillStyle = warn ? "rgba(120,24,18,.92)" : "rgba(16,15,14,.86)"; g.beginPath(); g.roundRect(12, 12, 1000, 296, 36); g.fill(); g.strokeStyle = warn ? "#ff8a73" : "rgba(201,169,97,.9)"; g.lineWidth = 8; g.stroke();
    g.textAlign = "center"; g.fillStyle = "#f6f1ea"; fit(g, title, line ? 104 : 120, "700 ", 940); g.fillText(title, 512, line ? 138 : 190);
    if (line) { g.fillStyle = warn ? "#ffd6cc" : "#e3d9c3"; fit(g, line, 84, "", 940); g.fillText(line, 512, 248); } t.needsUpdate = true; };
  return s;
}

/* ---------- the view ---------- */
function create(host, opts) {
  opts = opts || {};
  let renderer;
  try { renderer = opts.renderer || new THREE.WebGLRenderer({ antialias: true, powerPreference: "high-performance", preserveDrawingBuffer: !!opts.capture }); } catch (e) { return null; }
  if (!renderer || !renderer.getContext()) return null;
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2)); renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05; renderer.outputColorSpace = THREE.SRGBColorSpace;
  const cv = renderer.domElement; cv.className = "tc3d-canvas"; cv.setAttribute("role", "img"); cv.setAttribute("aria-label", opts.label || "Real-time 3D view of the production bay. The table beside it lists the same figures."); cv.tabIndex = 0; host.appendChild(cv);
  const scene = new THREE.Scene(); scene.background = new THREE.Color(0x1a1917); scene.fog = new THREE.Fog(0x1a1917, 60, 150);
  const pm = opts.renderer ? { dispose() {} } : new THREE.PMREMGenerator(renderer); if (!opts.renderer) { scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture; scene.environmentIntensity = 0.35; } /* a test renderer has no GPU */
  const cam = new THREE.PerspectiveCamera(42, 1, 0.1, 400);
  const ctl = new OrbitControls(cam, cv); ctl.enableDamping = true; ctl.dampingFactor = 0.08; ctl.maxPolarAngle = Math.PI * 0.47; ctl.minDistance = 6; ctl.maxDistance = 120; ctl.screenSpacePanning = true;
  const M = MATS();
  const hemi = new THREE.HemisphereLight(0xcfd9e6, 0x3a3128, 0.9); scene.add(hemi);
  const sun = new THREE.DirectionalLight(0xfff1dc, 1.6); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.03; scene.add(sun); scene.add(sun.target);
  const statics = new THREE.Group(), dyn = new THREE.Group(); scene.add(statics); scene.add(dyn);
  let st = [], len = 40, x0 = 0, movers = [], lamps = [], labels = [], pickBoxes = [], beacon = null, ring = null, crane = null, fork = null, partsA = null, partsB = null, scrapFill = [], palletGrp = null, truck = null;
  const flying = [], tmp = new THREE.Object3D(), MAXP = 1400;
  let snap = null, info = {}, t = 0, pickFn = null, disposed = false;

  function clearGroup(g) { while (g.children.length) { const o = g.children.pop(); o.traverse((n) => { if (n.geometry) n.geometry.dispose(); if (n.material && n.material.map && !Object.values(TEX).includes(n.material.map)) n.material.map.dispose(); }); } }
  function stationX(i) { return x0 + i * PITCH; }

  function building() {
    const B = builder(), half = BAY_W / 2, xa = x0 - PITCH - 6, xb = x0 + (st.length) * PITCH + 4, L = xb - xa, cx = (xa + xb) / 2;
    /* floor */
    const fl = new THREE.Mesh(new THREE.PlaneGeometry(L + 20, BAY_W + 14), new THREE.MeshStandardMaterial({ map: concrete(Math.round((L + 20) / 6), Math.round((BAY_W + 14) / 6)), roughness: 0.92, metalness: 0.02 }));
    fl.rotation.x = -Math.PI / 2; fl.position.set(cx, 0, 0); fl.receiveShadow = true; statics.add(fl);
    /* walkway lines and hatched pedestrian crossings */
    [-4.8, -3.6, 5.2, 6.4].forEach((z) => B.bx("e", L, 0.012, 0.12, cx, 0.006, z, z < 0 ? 0xd9a21f : 0x3f8f5a));
    for (let i = 0; i < st.length; i++) { const qx = stationX(i) - PITCH / 2 + 0.6; B.bx("e", QLEN, 0.012, 0.08, qx + QLEN / 2, 0.007, -1.9, 0xeeeeea); B.bx("e", QLEN, 0.012, 0.08, qx + QLEN / 2, 0.007, 1.9, 0xeeeeea); B.bx("e", 0.08, 0.012, 3.8, qx, 0.007, 0, 0xeeeeea); B.bx("e", 0.08, 0.012, 3.8, qx + QLEN, 0.007, 0, 0xeeeeea); }
    /* columns, crane runway, roof */
    for (let x = xa; x <= xb + 0.1; x += 9) { [-half, half].forEach((z) => { B.ibeam("m", BAY_H, 0.6, 0.45, x, BAY_H / 2, z, 0x4f6570, "y"); B.bx("p", 0.7, 1.1, 0.7, x, 0.55, z + (z < 0 ? 0.45 : -0.45), COL.safety); B.bx("m", 0.5, 0.7, 0.9, x, 8.2, z + (z < 0 ? 0.6 : -0.6), 0x4f6570); });
      B.ibeam("m", BAY_W, 0.9, 0.3, x, BAY_H + 0.45, 0, 0x55636b, "z"); for (let k = -5; k <= 5; k++) B.bx("m", 0.12, 0.12, 1.8, x, BAY_H + 1.2 + (5 - Math.abs(k)) * 0.22, k * 2.3, 0x55636b, 0, 0, 0); }
    [-half + 0.9, half - 0.9].forEach((z) => B.ibeam("m", L, 0.7, 0.4, cx, 8.85, z, 0x3e4b52, "x"));
    for (let z = -half; z <= half; z += 3.2) B.bx("m", L, 0.18, 0.12, cx, BAY_H + 1.7 + (1 - Math.abs(z) / half) * 1.0, z, 0x55636b);
    /* walls with cladding and a concrete plinth */
    const clad = new THREE.MeshStandardMaterial({ map: cladding(), roughness: 0.6, metalness: 0.35 }), wall = new THREE.Mesh(new THREE.PlaneGeometry(L + 10, BAY_H + 2), clad); wall.position.set(cx, (BAY_H + 2) / 2, -half - 0.5); wall.receiveShadow = true; statics.add(wall);
    const wall2 = wall.clone(); wall2.position.z = half + 0.5; wall2.rotation.y = Math.PI; statics.add(wall2);
    B.bx("x", L + 10, 1.2, 0.3, cx, 0.6, -half - 0.35, 0x6f6c67); B.bx("x", L + 10, 1.2, 0.3, cx, 0.6, half + 0.35, 0x6f6c67);
    const end = new THREE.Mesh(new THREE.PlaneGeometry(BAY_W + 2, BAY_H + 2), clad); end.position.set(xa - 5, (BAY_H + 2) / 2, 0); end.rotation.y = Math.PI / 2; statics.add(end);
    /* dock end: roller door frame and opening */
    B.bx("m", 0.4, BAY_H + 2, 0.4, xb + 6, (BAY_H + 2) / 2, -half, 0x4f6570); B.bx("m", 0.4, BAY_H + 2, 0.4, xb + 6, (BAY_H + 2) / 2, half, 0x4f6570);
    B.bx("x", 0.3, 4.6, 7.4, xb + 6.3, BAY_H - 2.0, 0, 0x5d6a72); B.bx("p", 0.25, 0.6, 7.2, xb + 6.2, 6.6, 0, 0x8a8f8f); B.bx("e", 0.05, 0.3, 7.0, xb + 6.1, 6.9, 0, 0xffcc33);
    /* skylights: emissive strips under the roof */
    for (let x = xa + 4.5; x < xb; x += 9) { B.bx("e", 6, 0.05, 1.6, x, BAY_H + 2.35, -4, 0xa7b4bd); B.bx("e", 6, 0.05, 1.6, x, BAY_H + 2.35, 4, 0xa7b4bd); }
    /* high-bay lamps */
    for (let x = xa + 4.5; x < xb; x += 9) [-7, 0, 7].forEach((z) => { B.cy("m", 0.35, 0.5, 0.45, x, BAY_H - 0.5, z, 0x5e676c); B.cy("e", 0.42, 0.42, 0.04, x, BAY_H - 0.75, z, 0xfff3d6); B.bx("m", 0.02, 1.0, 0.02, x, BAY_H + 0.05, z, 0x333333); });
    /* safety barriers along the walkway, cabinets, extinguishers, scrap bins */
    for (let x = xa; x < xb; x += 3) { if (Math.floor((x - xa) / 3) % 4 === 3) continue; B.bx("p", 0.1, 1.0, 0.1, x, 0.5, -4.3, COL.safety); B.bx("p", 3.0, 0.1, 0.12, x + 1.5, 0.95, -4.3, COL.safety); B.bx("p", 3.0, 0.1, 0.12, x + 1.5, 0.45, -4.3, COL.safety); }
    for (let i = 0; i < st.length; i++) { const sx = stationX(i); B.bx("p", 1.0, 2.0, 0.5, sx + 2.6, 1.0, -half + 1.2, 0x8f9a9e); B.bx("e", 0.25, 0.25, 0.02, sx + 2.6, 1.7, -half + 1.46, 0xffcc33); B.cy("p", 0.12, 0.12, 0.55, sx - 3.2, 0.9, -half + 1.0, 0xc0392b); B.bx("x", 0.5, 0.5, 0.05, sx - 3.2, 1.6, -half + 0.85, 0xc0392b);
      B.bx("p", 1.2, 0.08, 1.0, sx + 3.3, 0.04, 3.1, 0xa8342a); B.bx("p", 1.2, 0.9, 0.06, sx + 3.3, 0.5, 2.6, 0xa8342a); B.bx("p", 1.2, 0.9, 0.06, sx + 3.3, 0.5, 3.6, 0xa8342a); B.bx("p", 0.06, 0.9, 1.0, sx + 2.7, 0.5, 3.1, 0xa8342a); B.bx("p", 0.06, 0.9, 1.0, sx + 3.9, 0.5, 3.1, 0xa8342a); }
    /* office cabin at the far end and dock area */
    B.bx("p", 6, 3.2, 4, xa - 1.2, 1.6, -half + 3, 0xc9c2b2); B.bx("x", 4.5, 1.1, 0.05, xa - 1.2, 2.0, -half + 5.01, 0x22313a); B.bx("x", 0.9, 2.1, 0.05, xa + 0.9, 1.05, -half + 5.01, 0x5a4a3a);
    statics.add(toGroup(B, M));
    /* stencils */
    for (let i = 0; i < st.length; i++) { const qx = stationX(i) - PITCH / 2 + 0.6 + QLEN / 2; const s = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 0.65), new THREE.MeshBasicMaterial({ map: stencil("WIP " + (i + 1)), transparent: true, depthWrite: false })); s.rotation.x = -Math.PI / 2; s.position.set(qx, 0.02, 2.35); statics.add(s); }
    const hz = new THREE.Mesh(new THREE.PlaneGeometry(L, 1.0), new THREE.MeshStandardMaterial({ map: hatch(), roughness: 0.9 })); hz.rotation.x = -Math.PI / 2; hz.position.set(cx, 0.008, -4.2); hz.material.map.repeat.set(L / 2, 1); statics.add(hz);
    /* overhead crane: bridge and hoist, moves along the bay */
    const CB = builder(); CB.bx("p", 1.0, 0.9, BAY_W - 1.6, 0, 0, 0, COL.yellow); CB.bx("p", 1.3, 0.5, 0.8, 0, 0.6, -half + 1.2, 0x2a2b2c); CB.bx("p", 1.3, 0.5, 0.8, 0, 0.6, half - 1.2, 0x2a2b2c); CB.bx("p", 1.5, 0.8, 1.4, 0, -0.75, 0, 0x2a2b2c); CB.cy("m", 0.03, 0.03, 4.0, 0, -3.1, 0, 0x777777); CB.bx("m", 0.4, 0.3, 0.3, 0, -5.1, 0, COL.yellow);
    crane = toGroup(CB, M); crane.position.set(cx, 9.6, 0); dyn.add(crane); crane.userData = { a: xa + 2, b: xb - 2 };
    /* truck at the dock */
    const TB = builder(); TB.bx("p", 9, 2.6, 2.5, 0, 2.2, 0, 0xe6e2da); TB.bx("p", 2.4, 2.4, 2.4, 5.8, 1.6, 0, 0x2f5d8c); TB.bx("x", 0.05, 0.9, 2.0, 7.02, 2.1, 0, 0x1a2430); [[-3, 1.1], [-3, -1.1], [-1.8, 1.1], [-1.8, -1.1], [5.6, 1.1], [5.6, -1.1]].forEach((w) => TB.cy("x", 0.5, 0.5, 0.35, w[0], 0.5, w[1], 0x161616, "z"));
    truck = toGroup(TB, M); truck.position.set(xb + 12, 0, 0); truck.rotation.y = Math.PI; dyn.add(truck);
    palletGrp = new THREE.Group(); dyn.add(palletGrp);
    /* forklift on a loop through the aisle */
    fork = forkliftModel(M); dyn.add(fork); fork.userData = { a: xa + 1, b: xb - 1, z: 4.4 };
    /* lights fit the bay */
    sun.position.set(cx - 25, 38, 22); sun.target.position.set(cx, 0, 0); const sc = sun.shadow.camera; sc.left = -L / 2 - 8; sc.right = L / 2 + 8; sc.top = 20; sc.bottom = -20; sc.near = 1; sc.far = 120; sc.updateProjectionMatrix();
    len = L; return { xa, xb, cx };
  }

  function stations() {
    movers = []; lamps = []; labels = []; pickBoxes = []; scrapFill = [];
    st.forEach((s, i) => {
      const B = builder(), sx = stationX(i), kind = KIND(s.kind, s.name), n = Math.max(1, s.machines || 1), dz = n === 1 ? [0] : Array.from({ length: n }, (_, k) => (k - (n - 1) / 2) * 4.0);
      const ms = [], ls = [];
      dz.forEach((z, k) => {
        if (k >= 4) return; machineModel(kind, B, sx + 1.2, z); person(B, sx + 0.2, z + 1.9, Math.PI * 0.9, i % 2 ? 0xd8e02a : 0xf08a2a);
        const mv = moverFor(kind, M, sx + 1.2, z); dyn.add(mv.group); ms.push(mv);
        const lamp = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.32, 14), new THREE.MeshStandardMaterial({ color: 0x222222, emissive: 0x000000, emissiveIntensity: 2.2, roughness: 0.3 })); lamp.position.set(sx + 1.2 - 1.75, 2.38, z + 1.2); dyn.add(lamp);
        const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.05, 14), new THREE.MeshStandardMaterial({ color: 0x222222 })); cap.position.set(0, 0.18, 0); lamp.add(cap); ls.push(lamp);
      });
      /* roller conveyor from this station to the next queue area */
      if (i < st.length - 1) { const cx2 = sx + 3.4, cl = PITCH - QLEN - 3.6; B.bx("m", cl, 0.08, 0.9, cx2 + cl / 2, 0.75, 0, 0x5a6166); for (let r = 0; r < cl / 0.35; r++) B.cy("m", 0.05, 0.05, 0.8, cx2 + 0.2 + r * 0.35, 0.82, 0, 0x9ba2a6, "z", 8); B.bx("m", 0.06, 0.75, 0.06, cx2 + 0.3, 0.375, -0.42, 0x5a6166); B.bx("m", 0.06, 0.75, 0.06, cx2 + cl - 0.3, 0.375, 0.42, 0x5a6166); }
      /* dunnage in the queue area */
      const qx = sx - PITCH / 2 + 0.6; for (let r = 0; r < 3; r++) B.bx("x", QLEN - 0.3, 0.1, 0.12, qx + QLEN / 2, 0.05, -1.2 + r * 1.2, 0x6b5238);
      const grp = toGroup(B, M); statics.add(grp); movers.push(ms); lamps.push(ls);
      const lb = labelSprite(); lb.position.set(sx, 5.9, 0); dyn.add(lb); labels.push(lb);
      const hb = new THREE.Mesh(new THREE.BoxGeometry(PITCH - 0.6, 4, Math.max(6, n * 4)), new THREE.MeshBasicMaterial({ visible: false })); hb.position.set(sx - 0.8, 2, 0); hb.userData.i = i; dyn.add(hb); pickBoxes.push(hb);
      const fill = new THREE.Mesh(new THREE.BoxGeometry(1.08, 1, 0.9), new THREE.MeshStandardMaterial({ color: 0x5d564e, roughness: 0.9, metalness: 0.3 })); fill.position.set(sx + 3.3, 0.1, 3.1); fill.scale.y = 0.01; dyn.add(fill); scrapFill.push(fill);
    });
    /* constraint marker: rotating beacon and a red ring on the floor */
    const bg = new THREE.Group(); const bcy = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.4, 16), new THREE.MeshStandardMaterial({ color: 0xff5a2a, emissive: 0xff3a10, emissiveIntensity: 1.6, transparent: true, opacity: 0.92 })); bg.add(bcy);
    const bl = new THREE.SpotLight(0xff5a2a, 30, 14, 0.45, 0.6, 1.5); bl.position.set(0, 0, 0); bl.target.position.set(4, -4, 0); bg.add(bl); bg.add(bl.target); bg.userData.spot = bl; beacon = bg; dyn.add(bg);
    ring = new THREE.Mesh(new THREE.RingGeometry(4.2, 4.6, 48), new THREE.MeshBasicMaterial({ color: 0xff5a3a, transparent: true, opacity: 0.6, side: THREE.DoubleSide, depthWrite: false })); ring.rotation.x = -Math.PI / 2; ring.position.y = 0.03; dyn.add(ring);
    /* parts: frames (I-beam pieces) and plate assemblies, instanced */
    const gA = (() => { const B = builder(); B.ibeam("m", 1.5, 0.22, 0.16, 0, 0.11, 0, 0x5d6266, "x"); return mergeGeometries(B.L.m, false); })();
    const gB = new THREE.BoxGeometry(1.1, 0.07, 0.75); tint(gB, 0x8b949a);
    partsA = new THREE.InstancedMesh(gA, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.42, metalness: 0.8 }), MAXP); partsA.castShadow = true; partsA.receiveShadow = true; partsA.count = 0; dyn.add(partsA);
    partsB = new THREE.InstancedMesh(gB.index ? gB.toNonIndexed() : gB, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.35, metalness: 0.85 }), MAXP); partsB.castShadow = true; partsB.receiveShadow = true; partsB.count = 0; dyn.add(partsB);
  }

  function layout(list) {
    clearGroup(statics); clearGroup(dyn); flying.length = 0; st = (list || []).map((s) => Object.assign({}, s)); x0 = -((st.length - 1) * PITCH) / 2;
    const b = building(); stations(); view.camera("overview"); return b;
  }

  /* where the k-th waiting part sits in a queue area (rows across the bay, layers upward) */
  function qPos(i, k) { const qx = stationX(i) - PITCH / 2 + 0.6, col = k % 3, row = Math.floor(k / 3) % 3, lay = Math.floor(k / 9); return [qx + 0.75 + row * 1.05, 0.1 + lay * 0.24, -1.2 + col * 1.2]; }
  function yardPos(k) { const col = k % 4, row = Math.floor(k / 4) % 3, lay = Math.floor(k / 12); return [stationX(0) - PITCH / 2 - 3.2 + row * 1.05, 0.1 + Math.min(lay, 14) * 0.24, -1.8 + col * 1.2]; }
  function machPos(i, m) { const n = Math.max(1, st[i].machines || 1), z = n === 1 ? 0 : (m - (n - 1) / 2) * 4.0; return [stationX(i) + 1.2, 1.0, z]; }
  function outPos(i) { return [stationX(i) + 3.5, 0.92, 0]; }

  function placePart(meshCountA, meshCountB, fam, p, ry) { tmp.position.set(p[0], p[1], p[2]); tmp.rotation.set(0, ry || Math.PI / 2, 0); tmp.updateMatrix(); if (fam === "B") { if (meshCountB.n < MAXP) partsB.setMatrixAt(meshCountB.n++, tmp.matrix); } else if (meshCountA.n < MAXP) partsA.setMatrixAt(meshCountA.n++, tmp.matrix); }

  const view = {
    canvas: cv,
    layout,
    sync(s, inf) { snap = s; info = inf || {}; },
    event(e) {
      if (!st.length || flying.length > 160) return;
      if (e.type === "move") flying.push({ fam: e.unit.fam, a: outPos(e.from), b: qPos(e.to, 0), t: 0, d: 0.7 });
      else if (e.type === "ship") flying.push({ fam: e.unit.fam, a: outPos(st.length - 1), b: [stationX(st.length - 1) + 5.5, 0.3, 2.5], t: 0, d: 0.8 });
      else if (e.type === "scrap") flying.push({ fam: e.unit.fam, a: machPos(e.i, 0), b: [stationX(e.i) + 3.3, 0.5, 3.1], t: 0, d: 0.6 });
    },
    render(dt) {
      if (disposed) return; dt = Math.min(0.1, dt || 0.016); t += dt;
      const w = host.clientWidth || 640, h = host.clientHeight || 400; if (cv.width !== Math.round(w * renderer.getPixelRatio()) || cv.height !== Math.round(h * renderer.getPixelRatio())) { renderer.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); }
      ctl.update();
      if (crane) { const u = crane.userData; crane.position.x = u.a + (u.b - u.a) * (0.5 + 0.5 * Math.sin(t * 0.05)); }
      if (fork) { const u = fork.userData, span = u.b - u.a, ph = (t * 1.6) % (2 * span), x = ph < span ? u.a + ph : u.b - (ph - span); fork.position.set(x, 0, u.z); fork.rotation.y = ph < span ? Math.PI / 2 : -Math.PI / 2; }
      const cA = { n: 0 }, cB = { n: 0 };
      if (snap && st.length) {
        snap.st.forEach((ss, i) => {
          if (!st[i]) return;
          let k = 0; Object.keys(ss.qf || {}).sort().forEach((f) => { for (let q = 0; q < ss.qf[f] && k < 120; q++) placePart(cA, cB, f, qPos(i, k++)); });
          ss.m.forEach((m, mi) => {
            const on = m.st === "busy", stc = STATE_COL[m.st] || STATE_COL.idle; const mv = movers[i] && movers[i][mi]; if (mv) mv.tick(t + i * 0.7 + mi, on);
            const lamp = lamps[i] && lamps[i][mi]; if (lamp) { const flash = m.st === "down" ? (Math.sin(t * 8) > 0 ? 1 : 0.15) : 1; lamp.material.color.setHex(stc); lamp.material.emissive.setHex(m.st === "idle" ? 0x000000 : stc); lamp.material.emissiveIntensity = 1.8 * flash; }
            if (m.fam && (m.st === "busy" || m.st === "setup" || m.st === "down" || m.st === "blocked") && mi < 4) { const p = machPos(i, mi); placePart(cA, cB, m.fam, m.st === "blocked" ? [p[0] + 1.6, 0.95, p[2] * 0.6] : [p[0] + 0.4, p[1] - 0.04, p[2] + 0.3]); }
          });
          const lb = labels[i]; if (lb) { const busy = ss.m.filter((m) => m.st === "busy").length, down = ss.m.filter((m) => m.st === "down").length, blk = ss.m.filter((m) => m.st === "blocked").length;
            const stateTxt = down ? "down " + down : blk ? "blocked " + blk : busy ? "running " + busy + "/" + ss.m.length : ss.m.some((m) => m.st === "setup") ? "changeover" : "waiting for work";
            lb.draw((i + 1) + "  " + st[i].name, "queue " + ss.q + " \u00b7 " + stateTxt + (ss.out ? " \u00b7 outage" : ""), !!ss.out || down > 0); }
          if (scrapFill[i] && info.scrap) { const n = info.scrap[i] || 0, h = Math.min(0.85, 0.02 + n * 0.02); scrapFill[i].scale.y = h; scrapFill[i].position.y = 0.08 + h / 2; }
        });
        for (let k = 0; k < Math.min(snap.yard || 0, 160); k++) placePart(cA, cB, k % 5 < 3 ? "A" : "B", yardPos(k));
        /* finished pallets at the dock: one pallet per 8 shipped units in the current shift, at most 12 */
        const shipped = info.shippedTotal != null ? info.shippedTotal : snap.shipped || 0, pal = Math.min(12, Math.floor((shipped % 96) / 8));
        if (palletGrp.children.length !== pal) { clearGroup(palletGrp); for (let k = 0; k < pal; k++) { const B = builder(), x = stationX(st.length - 1) + 5.2 + (k % 4) * 1.4, z = 1.8 + Math.floor(k / 4) * 1.4; B.bx("x", 1.2, 0.14, 1.0, x, 0.07, z, 0x8c6a42); B.bx("m", 1.1, 0.6, 0.9, x, 0.45, z, 0x7f878c); B.bx("e", 1.12, 0.03, 0.92, x, 0.62, z, 0x2a2a2a); palletGrp.add(toGroup(B, M)); } }
        /* constraint marker */
        const ci = info.constraint, show = info.showConstraint && ci != null && ci >= 0 && ci < st.length; beacon.visible = show; ring.visible = show;
        if (show) { const n = Math.max(1, st[ci].machines || 1); beacon.position.set(stationX(ci) - 0.6, 4.3, 0); beacon.rotation.y = t * 3; ring.position.x = stationX(ci) - 0.6; ring.scale.setScalar(Math.max(1, n * 0.55)); ring.material.opacity = 0.35 + 0.3 * (0.5 + 0.5 * Math.sin(t * 3)); }
      }
      /* parts in flight */
      for (let f = flying.length - 1; f >= 0; f--) { const p = flying[f]; p.t += dt / p.d; if (p.t >= 1) { flying.splice(f, 1); continue; } const u = p.t, y = p.a[1] + (p.b[1] - p.a[1]) * u + Math.sin(u * Math.PI) * 0.4; placePart(cA, cB, p.fam, [p.a[0] + (p.b[0] - p.a[0]) * u, y, p.a[2] + (p.b[2] - p.a[2]) * u]); }
      if (partsA) { partsA.count = cA.n; partsA.instanceMatrix.needsUpdate = true; partsB.count = cB.n; partsB.instanceMatrix.needsUpdate = true; }
      { const H = host.clientHeight || 400, kk = 2 * Math.tan(cam.fov * Math.PI / 360) / H, wp = new THREE.Vector3();
        scene.traverse((o) => { if (!o.isSprite || !o.userData || !o.userData.label) return; const u = o.userData; if (!u.bs) u.bs = [o.scale.x, o.scale.y]; o.getWorldPosition(wp); const d = wp.distanceTo(cam.position), px = u.bs[1] / (d * kk), want = Math.max(28, Math.min(H * 0.095, 40)), f = px < want ? Math.min(2.2, want / px) : 1; o.scale.set(u.bs[0] * f, u.bs[1] * f, 1); }); }
      renderer.render(scene, cam);
    },
    camera(name) {
      const L = Math.max(30, st.length * PITCH), mid = 0;
      let p, tg;
      if (name === "line") { p = [x0 - PITCH * 1.3, 4.5, 9]; tg = [x0 + PITCH * 2, 1.4, 0]; }
      else if (name === "top") { p = [mid, L * 0.95, 0.01]; tg = [mid, 0, 0]; }
      else if (typeof name === "number" || name === "constraint") { const i = name === "constraint" ? (info.constraint >= 0 ? info.constraint : 0) : name, sx = stationX(Math.max(0, Math.min(st.length - 1, i))); p = [sx - 7, 6.5, 11]; tg = [sx, 1.4, 0]; }
      else { p = [mid - L * 0.32, L * 0.42, L * 0.62]; tg = [mid, 0.5, 0]; }
      cam.position.set(p[0], p[1], p[2]); ctl.target.set(tg[0], tg[1], tg[2]); ctl.update();
    },
    nudge(dAz, dZoom, dUp) {
      const off = cam.position.clone().sub(ctl.target), sph = new THREE.Spherical().setFromVector3(off);
      sph.theta += dAz || 0; sph.phi = Math.max(0.15, Math.min(Math.PI * 0.47, sph.phi + (dUp || 0))); sph.radius = Math.max(ctl.minDistance, Math.min(ctl.maxDistance, sph.radius * (dZoom || 1)));
      off.setFromSpherical(sph); cam.position.copy(ctl.target).add(off); ctl.update();
    },
    onPick(fn) { pickFn = fn; },
    snapshotPNG() { try { return cv.toDataURL("image/png"); } catch (e) { return null; } },
    dispose() { if (disposed) return; disposed = true; ctl.dispose(); clearGroup(statics); clearGroup(dyn); renderer.dispose(); pm.dispose(); if (cv.parentNode) cv.parentNode.removeChild(cv); }
  };
  /* picking: a click or tap on a station */
  const ray = new THREE.Raycaster(), ptr = new THREE.Vector2(); let down = null;
  cv.addEventListener("pointerdown", (e) => { down = [e.clientX, e.clientY]; });
  cv.addEventListener("pointerup", (e) => { if (!down || Math.hypot(e.clientX - down[0], e.clientY - down[1]) > 6 || !pickFn) return; const r = cv.getBoundingClientRect(); ptr.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1); ray.setFromCamera(ptr, cam); const hit = ray.intersectObjects(pickBoxes, false)[0]; if (hit) pickFn(hit.object.userData.i); });
  cv.addEventListener("keydown", (e) => { const k = e.key; if (k === "ArrowLeft") view.nudge(0.12); else if (k === "ArrowRight") view.nudge(-0.12); else if (k === "ArrowUp") view.nudge(0, 0.88); else if (k === "ArrowDown") view.nudge(0, 1.14); else return; e.preventDefault(); });
  return view;
}

function webglOK() { try { const c = document.createElement("canvas"); return !!(window.WebGL2RenderingContext && c.getContext("webgl2")) || !!c.getContext("webgl"); } catch (e) { return false; } }
window.TC3D = { create: (h, o) => ((o && o.renderer) || webglOK() ? create(h, o) : null), version: 1, KIND };
window.dispatchEvent(new Event("tc3d-ready"));
