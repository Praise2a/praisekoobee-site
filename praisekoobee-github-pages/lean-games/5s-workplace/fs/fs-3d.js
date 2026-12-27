/* 5S Workplace Transformation: the 3D maintenance bay.
   three.js (MIT, vendored). Every model and texture is built here from basic shapes and canvas drawing.
   FS.Scene draws any saved game state, so the live view and every comparison view use the same objects and the same camera.
   One shared WebGL renderer draws all scenes and copies the result into each scene's own canvas (no limit on comparison views). */
import * as THREE from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { create as createFleet } from "/lean-games/vendor/fleet/lg-fleet.js";

const FS = window.FS; const E = FS.Engine;
const hash = (s) => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; };
const rng = (seed) => () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };

/* ---------- coordinates. The 2D layout of the scenario data is mapped to metres. Back wall is z = 0, x to the right, y up. ---------- */
const DX = -.45, DZ = 2.85; /* drill press */
const KX = 0.006, KY = 0.008, KZ = 0.0115, Z0 = 0.8, WY = 432;
const wx = (x) => (x - 600) * KX, wy = (y) => (WY - y) * KY, wz = (y) => Z0 + (y - WY) * KZ;
const ROOM = { x0: -3.95, x1: 3.95, depth: 4.5, h: 4.3 };

/* ---------- small helpers ---------- */
const CACHE = {};
function canvasTex(key, w, h, draw, rep) {
  if (CACHE[key]) return CACHE[key];
  const c = document.createElement("canvas"); c.width = w; c.height = h; draw(c.getContext("2d"), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  if (rep) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rep[0], rep[1]); }
  return (CACHE[key] = t);
}
function tint(g, c) { const col = new THREE.Color(c), n = g.attributes.position.count, a = new Float32Array(n * 3); for (let i = 0; i < n; i++) { a[i * 3] = col.r; a[i * 3 + 1] = col.g; a[i * 3 + 2] = col.b; } g.setAttribute("color", new THREE.BufferAttribute(a, 3)); return g.index ? g.toNonIndexed() : g; }
const MAT = {
  x: new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.85 }),
  p: new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.42 }),
  m: new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.36, metalness: 0.85 }),
  g: new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.1, metalness: 0.0, transparent: true, opacity: 0.5 }),
  e: new THREE.MeshBasicMaterial({ vertexColors: true })
};
function builder() {
  const L = { x: [], p: [], m: [], g: [], e: [] };
  const add = (c, g, col) => L[c].push(tint(g, col));
  return {
    L,
    bx(c, w, h, d, x, y, z, col, ry, rz) { const g = new THREE.BoxGeometry(w, h, d); if (rz) g.rotateZ(rz); if (ry) g.rotateY(ry); g.translate(x, y, z); add(c, g, col); },
    cy(c, rt, rb, h, x, y, z, col, ax, seg) { const g = new THREE.CylinderGeometry(rt, rb, h, seg || 14); if (ax === "x") g.rotateZ(Math.PI / 2); if (ax === "z") g.rotateX(Math.PI / 2); g.translate(x, y, z); add(c, g, col); },
    sp(c, r, x, y, z, col, sx, sy, sz) { const g = new THREE.SphereGeometry(r, 10, 8); g.scale(sx || 1, sy || 1, sz || 1); g.translate(x, y, z); add(c, g, col); },
    to(c, R, t, x, y, z, col, rx) { const g = new THREE.TorusGeometry(R, t, 8, 20); if (rx !== undefined) g.rotateX(rx); g.translate(x, y, z); add(c, g, col); }
  };
}
function geoms(B) { const o = {}; Object.keys(B.L).forEach((k) => { if (B.L[k].length) o[k] = mergeGeometries(B.L[k], false); }); return o; }
function meshes(G, shadow) { const grp = new THREE.Group(); Object.keys(G).forEach((k) => { const m = new THREE.Mesh(G[k], MAT[k]); if (k !== "e" && k !== "g") { m.castShadow = shadow !== false; m.receiveShadow = true; } grp.add(m); }); return grp; }

/* ---------- tool and material models. Built lying flat or standing, base at y = 0, centred on x and z. ---------- */
const STEEL = 0xaeb6bc, DSTEEL = 0x4a5258, BLACK = 0x1c1f21, RED = 0xb3302a, YEL = 0xe5b83a, BLUE = 0x2f5d8c, ORG = 0xd98a1f, WOODC = 0x9b7448, CARTON = 0xb8905a;
const MODELS = {
  wrench(b) { b.bx("m", .20, .010, .024, .02, .006, 0, STEEL); b.bx("m", .05, .010, .046, -.11, .006, 0, STEEL); b.bx("x", .026, .012, .020, -.125, .006, 0, 0x30363a); b.bx("m", .045, .010, .040, .13, .006, 0, STEEL); b.bx("x", .02, .012, .016, .145, .006, 0, 0x30363a); },
  driver(b) { [-1, 1].forEach((s, i) => { b.cy("p", .016, .015, .10, -.08, .016, s * .03, i ? ORG : YEL, "x"); b.cy("m", .004, .004, .13, .035, .016, s * .03, STEEL, "x", 8); b.bx("m", .012, .008, .003, .105, .016, s * .03, DSTEEL); }); },
  hammer(b) { b.cy("x", .013, .011, .28, -.02, .014, 0, WOODC, "x", 10); b.cy("m", .02, .02, .09, .12, .02, 0, DSTEEL, "z"); b.sp("m", .02, .12, .02, .05, DSTEEL); b.bx("m", .03, .035, .035, .12, .02, -.01, DSTEEL); },
  caliper(b) { b.bx("m", .20, .004, .022, 0, .004, 0, STEEL); b.bx("m", .004, .03, .02, -.095, .018, 0, STEEL); b.bx("p", .035, .014, .03, -.04, .01, 0, BLACK); b.bx("e", .02, .002, .014, -.04, .0175, 0, 0x6f8f77); b.bx("m", .004, .026, .02, -.06, .016, 0, STEEL); },
  micro(b) { b.bx("m", .014, .02, .09, .05, .012, 0, STEEL); b.bx("m", .09, .02, .014, .008, .012, -.038, STEEL); b.bx("m", .075, .02, .014, .014, .012, .043, STEEL, .16); b.cy("p", .014, .014, .05, -.055, .012, -.038, BLACK, "x"); b.cy("m", .008, .008, .05, -.02, .012, -.038, STEEL, "x"); },
  gauge(b) { b.cy("m", .05, .05, .035, 0, .02, 0, DSTEEL); b.cy("x", .043, .043, .004, 0, .04, 0, 0xf1efe8); b.bx("x", .003, .001, .035, 0, .043, 0, 0xc0392b, .6); b.cy("m", .012, .012, .06, -.08, .02, 0, 0xb08d3c, "x", 10); },
  rag(b) { const c = [0x5c4a3a, 0x3a3128, 0x4a3b2c]; for (let i = 0; i < 6; i++) b.sp("x", .06, -.1 + i * .045, .03, (i % 2 ? .04 : -.03), c[i % 3], 1.1, .5, .9); b.sp("x", .07, 0, .028, 0, 0x151311, 1.4, .25, 1.1); },
  box(b) { b.bx("x", .52, .02, .36, 0, .012, 0, CARTON); b.bx("x", .05, .021, .36, .1, .0125, 0, 0xd6b383); b.bx("x", .28, .015, .30, .05, .036, .01, 0xa57f4c, 0, .04); b.bx("x", .20, .015, .24, -.1, .06, -.02, 0xb8905a, .3, -.08); },
  glasses(b) { b.bx("g", .05, .005, .04, -.035, .008, 0, 0xa9d1e6); b.bx("g", .05, .005, .04, .035, .008, 0, 0xa9d1e6); b.bx("p", .12, .008, .008, 0, .008, -.02, 0x2d6f8e); b.bx("p", .004, .006, .09, -.062, .008, .05, 0x2d6f8e); b.bx("p", .004, .006, .09, .062, .008, .05, 0x2d6f8e); },
  bolts(b) { const R = rng(7); for (let i = 0; i < 26; i++) { const a = R() * 6.28, r = R() * .09; b.cy("m", .009, .009, .01, Math.cos(a) * r, .006 + R() * .02, Math.sin(a) * r * .8, i % 4 ? STEEL : 0x6d747a, undefined, 6); } for (let i = 0; i < 7; i++) b.cy("m", .004, .004, .045, (R() - .5) * .18, .008 + R() * .02, (R() - .5) * .14, 0x8d959b, R() > .5 ? "x" : "z", 6); },
  oilcan(b) { b.cy("p", .05, .05, .14, 0, .07, 0, RED); b.cy("m", .02, .02, .02, 0, .15, 0, STEEL); b.cy("m", .005, .005, .13, .06, .2, 0, STEEL, "x", 6); b.bx("x", .002, .06, .07, .05, .07, 0, 0xf1ece0); },
  sealkit(b) { b.bx("x", .18, .06, .12, 0, .03, 0, 0xe9e6df); b.bx("p", .18, .02, .12, 0, .065, 0, BLUE); b.bx("x", .1, .002, .05, 0, .0612, 0, 0xf6f3ea); },
  torque(b) { b.cy("m", .012, .012, .36, -.02, .03, 0, STEEL, "x"); b.cy("p", .019, .019, .15, .15, .03, 0, BLACK, "x"); b.bx("m", .045, .035, .04, -.2, .03, 0, DSTEEL); b.cy("m", .02, .02, .03, -.08, .05, 0, YEL, "y"); b.cy("m", .008, .008, .03, -.2, .03, .025, STEEL, "z", 8); },
  jug(b) { b.bx("p", .17, .24, .12, 0, .12, 0, 0xe9e6df); b.cy("p", .025, .025, .04, -.04, .26, 0, RED); b.bx("x", .002, .09, .10, 0, .12, .061, 0xe5b83a); b.bx("p", .03, .1, .02, .06, .2, 0, 0xe9e6df); },
  cord(b) { for (let i = 0; i < 3; i++) b.to("p", .075, .011, 0, .014 + i * .02, 0, ORG, Math.PI / 2); b.bx("x", .03, .03, .012, .05, .08, .075, BLACK); b.bx("p", .04, .025, .03, -.1, .02, .09, 0xdde0e2); b.bx("x", .03, .03, .03, .07, .02, -.07, 0x2a2a2a, .3); },
  filters(b) { [[-.05, -.03], [.05, -.03], [0, .05]].forEach((p, i) => { b.cy("x", .045, .045, .13, p[0], .065, p[1], i ? 0xe2d8bc : 0xd8cfae); b.cy("p", .047, .047, .012, p[0], .006, p[1], BLUE); b.cy("p", .047, .047, .012, p[0], .124, p[1], BLUE); }); },
  bearbox(b) { b.bx("x", .12, .06, .10, 0, .03, 0, BLUE); b.bx("x", .06, .004, .045, 0, .062, 0, 0xf1efe8); b.bx("x", .002, .035, .075, .061, .032, 0, 0xf1efe8); },
  jar(b) { b.cy("g", .045, .045, .13, 0, .065, 0, 0xcfe6ee); b.cy("p", .047, .047, .02, 0, .14, 0, 0x6f7479); b.cy("g", .038, .038, .08, 0, .045, 0, 0xe9f2f5); },
  gloves(b) { b.bx("p", .24, .08, .12, 0, .04, 0, 0x2f6fb5); b.bx("x", .002, .05, .09, .0, .04, .061, 0xf1efe8); b.bx("x", .1, .002, .035, 0, .081, 0, 0x1d2a38); },
  jack(b) { b.bx("p", .15, .03, .13, 0, .015, 0, RED); b.cy("p", .05, .05, .14, 0, .1, 0, RED); b.cy("m", .028, .028, .08, 0, .21, 0, STEEL); b.cy("m", .04, .04, .02, 0, .26, 0, DSTEEL); b.cy("m", .01, .01, .12, .09, .05, 0, DSTEEL, "x", 8); },
  gearbox(b) { b.bx("m", .34, .22, .26, 0, .13, 0, 0x59636a); b.bx("m", .38, .03, .30, 0, .015, 0, 0x4a535a); b.cy("m", .022, .022, .12, .22, .16, 0, STEEL, "x"); b.cy("m", .022, .022, .10, 0, .12, .18, STEEL, "z"); for (let i = -2; i <= 2; i++) b.bx("m", .006, .04, .24, i * .06, .255, 0, 0x6a747b); b.to("m", .03, .006, 0, .3, 0, DSTEEL, 0); },
  puller(b) { b.cy("m", .01, .01, .22, 0, .03, 0, STEEL, "x", 8); b.bx("m", .03, .025, .1, .09, .03, 0, DSTEEL); b.bx("m", .015, .02, .16, .1, .03, -.0, DSTEEL, 0); b.bx("m", .015, .016, .1, .1, .03, .12, DSTEEL, .0); b.bx("m", .015, .016, .1, .12, .03, -.12, DSTEEL, .5); b.bx("p", .03, .03, .03, -.12, .03, 0, BLACK); },
  grinder(b) { b.cy("p", .036, .036, .22, -.03, .05, 0, ORG, "x"); b.bx("m", .08, .075, .08, .1, .06, 0, DSTEEL); b.cy("m", .06, .06, .004, .13, .035, 0, 0x3b3f42, undefined, 20); b.cy("p", .01, .01, .12, .09, .06, .08, BLACK, "z", 8); b.bx("p", .06, .03, .03, -.15, .05, 0, BLACK); },
  meter(b) { b.bx("p", .08, .16, .04, 0, .08, 0, YEL); b.bx("e", .055, .035, .002, 0, .125, .021, 0x4f7a68); b.cy("p", .02, .02, .004, 0, .07, .022, BLACK, "z"); b.bx("m", .06, .01, .002, 0, .035, .022, 0x1c1f21); },
  toolbox(b) { b.bx("p", .40, .14, .20, 0, .07, 0, RED); b.bx("m", .41, .01, .205, 0, .102, 0, 0x7c1f1b); b.bx("m", .22, .02, .02, 0, .16, 0, STEEL); b.bx("m", .02, .06, .02, .1, .13, 0, STEEL); b.bx("m", .02, .06, .02, -.1, .13, 0, STEEL); b.bx("m", .04, .02, .006, .1, .1, .1, STEEL); },
  feeler(b) { for (let i = 0; i < 6; i++) b.bx("m", .1, .0025, .011, -.01 + Math.cos(i * .28 - .6) * .0, .004 + i * .0022, 0, i % 2 ? STEEL : 0x8f989d, (i - 2.5) * .22); b.cy("m", .008, .008, .014, -.05, .012, 0, DSTEEL, undefined, 10); },
  grease(b) { b.cy("m", .028, .028, .21, 0, .03, 0, 0x8f989d, "x"); b.cy("m", .02, .02, .05, .12, .03, 0, RED, "x"); b.bx("m", .02, .02, .02, .15, .03, 0, STEEL); b.bx("p", .03, .09, .035, -.06, .03, 0, BLACK, 0, .25); b.bx("p", .015, .05, .02, -.02, -0.01, 0, BLACK, 0, .5); }
};
const GEO = {}; const OUTG = {};
function modelGeo(g) { if (!GEO[g]) { const b = builder(); (MODELS[g] || MODELS.wrench)(b); GEO[g] = geoms(b); } return GEO[g]; }
function outlineGeo(g) { if (!OUTG[g]) { const b = builder(); (MODELS[g] || MODELS.wrench)(b); const list = []; Object.keys(b.L).forEach((k) => b.L[k].forEach((x) => { const y = x.clone(); y.deleteAttribute("color"); list.push(y); })); const m = mergeGeometries(list, false); const n = m.attributes.position.count, a = new Float32Array(n * 3); m.setAttribute("color", new THREE.BufferAttribute(a, 3)); OUTG[g] = m; } return OUTG[g]; }
const OUTMAT = new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: .62 });
function itemBox(g) { const geo = modelGeo(g); const box = new THREE.Box3(); Object.keys(geo).forEach((k) => { geo[k].computeBoundingBox(); box.union(geo[k].boundingBox); }); return box; }

/* ---------- textures ---------- */
function texFloor() {
  return canvasTex("floor", 1024, 1024, (g, w, h) => {
    g.fillStyle = "#7a7b79"; g.fillRect(0, 0, w, h); const R = rng(11);
    for (let i = 0; i < 9000; i++) { const v = 100 + R() * 70; g.fillStyle = `rgba(${v},${v},${v - 2},${.06 + R() * .12})`; g.fillRect(R() * w, R() * h, 1 + R() * 3, 1 + R() * 3); }
    for (let i = 0; i < 40; i++) { g.fillStyle = `rgba(70,70,68,${.04 + R() * .05})`; g.beginPath(); g.ellipse(R() * w, R() * h, 30 + R() * 80, 20 + R() * 50, R() * 3, 0, 6.3); g.fill(); }
    g.strokeStyle = "rgba(35,35,34,.65)"; g.lineWidth = 3; g.strokeRect(1, 1, w - 2, h - 2);
    g.strokeStyle = "rgba(40,40,38,.35)"; g.lineWidth = 1.5; g.beginPath(); g.moveTo(0, h / 2); g.lineTo(w, h / 2); g.moveTo(w / 2, 0); g.lineTo(w / 2, h); g.stroke();
    g.strokeStyle = "rgba(30,30,28,.5)"; g.lineWidth = 1.2; g.beginPath(); let x = 140, y = 60; g.moveTo(x, y); for (let i = 0; i < 14; i++) { x += 12 + R() * 18; y += 16 + R() * 14; g.lineTo(x, y); } g.stroke();
  }, [3.95, 2.25]);
}
function texGrime() {
  return canvasTex("grime", 1024, 600, (g, w, h) => {
    g.clearRect(0, 0, w, h); const R = rng(23);
    for (let i = 0; i < 26; i++) { const x = R() * w, y = R() * h, r = 24 + R() * 70; const gr = g.createRadialGradient(x, y, 2, x, y, r); const oil = R() > .5; gr.addColorStop(0, oil ? "rgba(10,8,6,.55)" : "rgba(60,48,32,.4)"); gr.addColorStop(1, "rgba(30,25,18,0)"); g.fillStyle = gr; g.beginPath(); g.ellipse(x, y, r, r * (.5 + R() * .4), R() * 3, 0, 6.3); g.fill(); }
    for (let i = 0; i < 160; i++) { g.fillStyle = `rgba(20,16,10,${.12 + R() * .2})`; g.fillRect(R() * w, R() * h, 2 + R() * 7, 1 + R() * 3); }
    for (let i = 0; i < 16; i++) { g.strokeStyle = "rgba(15,12,8,.25)"; g.lineWidth = 3 + R() * 4; g.beginPath(); const x = R() * w, y = R() * h; g.moveTo(x, y); g.quadraticCurveTo(x + 60, y + R() * 40 - 20, x + 140 + R() * 100, y + R() * 30 - 15); g.stroke(); }
  });
}
function texWall() {
  return canvasTex("wall", 2048, 1120, (g, w, h) => {
    const R = rng(5); const pm = w / ROOM.x1 / 2; // px per metre horizontally
    const bandH = 1.35 / ROOM.h * h; // lower block wall, drawn from the bottom
    g.fillStyle = "#8e9396"; g.fillRect(0, 0, w, h);
    for (let x = 0; x < w; x += 9) { const v = 138 + ((x / 9) % 2 ? 6 : -4) + R() * 6; g.fillStyle = `rgb(${v},${v + 3},${v + 5})`; g.fillRect(x, 0, 9, h); g.fillStyle = "rgba(255,255,255,.07)"; g.fillRect(x, 0, 2, h); g.fillStyle = "rgba(0,0,0,.12)"; g.fillRect(x + 7, 0, 2, h); }
    g.fillStyle = "rgba(20,20,18,.2)"; for (let x = 0; x < w; x += 273) g.fillRect(x, 0, 3, h - bandH);
    for (let y = 70; y < h - bandH; y += 220) { g.fillStyle = "rgba(0,0,0,.15)"; g.fillRect(0, y, w, 3); }
    for (let i = 0; i < 18; i++) { const x = R() * w, y = R() * (h - bandH); const gr = g.createLinearGradient(x, y, x, y + 160 + R() * 160); gr.addColorStop(0, "rgba(94,60,34,.28)"); gr.addColorStop(1, "rgba(94,60,34,0)"); g.fillStyle = gr; g.fillRect(x, y, 5 + R() * 6, 320); }
    g.fillStyle = "#59646a"; g.fillRect(0, h - bandH, w, bandH);
    for (let y = h - bandH; y < h; y += 36) { g.fillStyle = "rgba(0,0,0,.25)"; g.fillRect(0, y, w, 2); for (let x = ((y / 36) % 2) * 60; x < w; x += 120) g.fillRect(x, y, 2, 36); }
    for (let i = 0; i < 4000; i++) { g.fillStyle = `rgba(${R() > .5 ? 255 : 0},${R() > .5 ? 255 : 0},${R() > .5 ? 255 : 0},.03)`; g.fillRect(R() * w, h - bandH + R() * bandH, 2, 2); }
    g.fillStyle = "#e5b83a"; g.fillRect(0, h - bandH - 14, w, 14); g.fillStyle = "#1c1f21"; for (let x = 0; x < w; x += 56) { g.beginPath(); g.moveTo(x, h - bandH); g.lineTo(x + 18, h - bandH); g.lineTo(x + 38, h - bandH - 14); g.lineTo(x + 20, h - bandH - 14); g.fill(); }
  });
}
function texPeg() {
  return canvasTex("peg", 512, 400, (g, w, h) => {
    g.fillStyle = "#d3d5d4"; g.fillRect(0, 0, w, h); for (let y = 12; y < h; y += 24) for (let x = 12; x < w; x += 24) { g.fillStyle = "rgba(40,44,46,.55)"; g.beginPath(); g.arc(x, y, 3.2, 0, 6.3); g.fill(); g.fillStyle = "rgba(255,255,255,.55)"; g.beginPath(); g.arc(x - .8, y - .8, 1.2, 0, 6.3); g.fill(); }
  });
}
function texMesh() { return canvasTex("mesh", 256, 256, (g, w, h) => { g.clearRect(0, 0, w, h); g.strokeStyle = "rgba(190,40,34,.9)"; g.lineWidth = 3; for (let i = 0; i <= 16; i++) { g.beginPath(); g.moveTo(i * 16, 0); g.lineTo(i * 16, h); g.moveTo(0, i * 16); g.lineTo(w, i * 16); g.stroke(); } }); }
function texMeshR() { const t = texMesh().clone(); t.needsUpdate = true; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(1.8, 1.2); return t; }
function texSign(txt, w, h, bg, fg, sub) {
  return canvasTex("sign|" + txt + "|" + bg + fg + (sub || ""), w, h, (g) => {
    g.fillStyle = bg; g.fillRect(0, 0, w, h); g.strokeStyle = fg; g.lineWidth = 6; g.strokeRect(8, 8, w - 16, h - 16);
    g.fillStyle = fg; g.textAlign = "center"; g.textBaseline = "middle"; let fs = h * (sub ? .4 : .5); g.font = `700 ${fs}px Arial`; while (g.measureText(txt).width > w - 40 && fs > 10) { fs -= 2; g.font = `700 ${fs}px Arial`; }
    g.fillText(txt, w / 2, sub ? h * .38 : h / 2); if (sub) { g.font = `600 ${h * .2}px Arial`; g.fillText(sub, w / 2, h * .74); }
  });
}
const SYMC = { tool: "#3a6fb5", prec: "#7b4fb0", chem: "#e0a31a", heavy: "#c8392b", spare: "#2e8b57", clean: "#2e8b57", ppe: "#2f6fb5" };
function texLabel(txt, sym, faded) {
  return canvasTex("lbl|" + txt + "|" + sym + "|" + faded, 900, 100, (g, w, h) => {
    g.fillStyle = "#f6f3ea"; g.fillRect(0, 0, w, h); g.strokeStyle = faded ? "#8a8a8a" : "#262c30"; g.lineWidth = 6; if (faded) g.setLineDash([14, 8]); g.strokeRect(3, 3, w - 6, h - 6); g.setLineDash([]);
    g.fillStyle = SYMC[sym] || "#555"; g.beginPath(); g.arc(h / 2 + 4, h / 2, h * .3, 0, 6.3); g.fill();
    g.fillStyle = faded ? "#8d8d8d" : "#1b2125"; g.textBaseline = "middle"; let fs = h * .5; g.font = `700 ${fs}px Arial`; const maxW = w - h - 30; while (g.measureText(txt).width > maxW && fs > 10) { fs -= 2; g.font = `700 ${fs}px Arial`; }
    g.fillText(txt, h + 10, h / 2 + 2);
  });
}
function texDirt(kind, seed) {
  return canvasTex("dirt|" + kind + "|" + seed, 192, 192, (g, w, h) => {
    const R = rng(hash(kind + seed)); g.clearRect(0, 0, w, h); const c = w / 2;
    const blob = (r, col, a, n) => { g.fillStyle = col; g.globalAlpha = a; g.beginPath(); for (let i = 0; i <= n; i++) { const t = i / n * 6.283, rr = r * (.72 + R() * .4); const x = c + Math.cos(t) * rr, y = c + Math.sin(t) * rr * .86; i ? g.lineTo(x, y) : g.moveTo(x, y); } g.closePath(); g.fill(); g.globalAlpha = 1; };
    if (kind === "dust") { const gr = g.createRadialGradient(c, c, 4, c, c, 88); gr.addColorStop(0, "rgba(110,92,66,.75)"); gr.addColorStop(.6, "rgba(96,80,56,.5)"); gr.addColorStop(1, "rgba(90,74,52,0)"); g.fillStyle = gr; g.fillRect(0, 0, w, h); for (let i = 0; i < 120; i++) { g.fillStyle = `rgba(60,48,32,${.1 + R() * .25})`; g.fillRect(c + (R() - .5) * 150, c + (R() - .5) * 130, 2 + R() * 4, 1 + R() * 3); } }
    else if (kind === "oil") { blob(78, "#0c0b09", .92, 14); blob(52, "#171510", .9, 12); g.fillStyle = "rgba(200,170,90,.35)"; g.beginPath(); g.ellipse(c - 20, c - 18, 28, 8, -.3, 0, 6.3); g.fill(); g.fillStyle = "rgba(120,160,150,.22)"; g.beginPath(); g.ellipse(c + 18, c + 12, 20, 6, .2, 0, 6.3); g.fill(); }
    else if (kind === "debris") { for (let i = 0; i < 46; i++) { const x = c + (R() - .5) * 150, y = c + (R() - .5) * 120, s = 4 + R() * 10; g.fillStyle = i % 3 ? "#2c2a28" : i % 3 === 0 && i % 2 ? "#a6803a" : "#5d5a54"; g.globalAlpha = .95; g.beginPath(); g.moveTo(x, y); g.lineTo(x + s, y - s * .35); g.lineTo(x + s * .2, y + s * .5); g.closePath(); g.fill(); } g.globalAlpha = 1; }
    else { blob(72, "#e9e4d2", .95, 12); blob(46, "#d8d0b6", .8, 10); g.strokeStyle = "#a79e84"; g.lineWidth = 2; for (let i = 0; i < 9; i++) { g.beginPath(); const x = c + (R() - .5) * 90, y = c + (R() - .5) * 70; g.moveTo(x, y); g.lineTo(x + (R() - .5) * 40, y + (R() - .5) * 30); g.stroke(); } }
  });
}
function texMark(key, color, w, d, kind) {
  const PPM = 90; const cw = Math.max(8, Math.round(w * PPM)), ch = Math.max(8, Math.round(d * PPM)); const T = 11;
  return canvasTex(`mk|${key}|${color}|${cw}|${ch}`, cw, ch, (g) => {
    g.clearRect(0, 0, cw, ch);
    if (kind === "lines") { g.fillStyle = color; g.fillRect(0, 0, cw, T); g.fillRect(0, ch - T, cw, T); return; }
    if (kind === "hazard") { g.save(); g.beginPath(); g.rect(0, 0, cw, ch); g.rect(T * 1.4, T * 1.4, cw - T * 2.8, ch - T * 2.8); g.clip("evenodd"); g.fillStyle = "#e8b923"; g.fillRect(0, 0, cw, ch); g.fillStyle = "#1c1f21"; for (let x = -ch; x < cw + ch; x += 34) { g.beginPath(); g.moveTo(x, ch); g.lineTo(x + 17, ch); g.lineTo(x + 17 + ch, 0); g.lineTo(x + ch, 0); g.fill(); } g.restore(); return; }
    g.strokeStyle = color; g.lineWidth = T; if (kind === "dash") g.setLineDash([46, 20]); g.strokeRect(T / 2, T / 2, cw - T, ch - T);
  });
}
const spriteTex = {};
function texMarker(kind) {
  return canvasTex("mkr|" + kind, 128, 128, (g) => {
    g.clearRect(0, 0, 128, 128); const col = kind === "done" ? "#2e8b57" : kind === "crit" ? "#d6392b" : kind === "hint" ? "#e0c786" : "#e0a31a";
    if (kind === "hint") { g.strokeStyle = col; g.lineWidth = 6; g.setLineDash([12, 10]); g.beginPath(); g.arc(64, 64, 52, 0, 6.3); g.stroke(); g.setLineDash([]); g.fillStyle = col; g.font = "700 64px Arial"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("?", 64, 68); return; }
    g.fillStyle = col; g.strokeStyle = "#fff"; g.lineWidth = 7; g.beginPath(); g.moveTo(64, 12); g.lineTo(118, 108); g.lineTo(10, 108); g.closePath(); g.fill(); g.stroke(); g.fillStyle = "#fff"; g.font = "700 62px Arial"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(kind === "done" ? "\u2713" : "!", 64, 78);
  });
}
function texTag(kind) {
  return canvasTex("tag|" + kind, 160, 96, (g) => {
    const c = kind === "red" ? "#d6392b" : kind === "repair" ? "#e8892a" : "#2b2b2b"; const t = kind === "red" ? "RED TAG" : kind === "repair" ? "REPAIR" : "DISPOSE";
    g.fillStyle = c; g.fillRect(4, 4, 152, 88); g.strokeStyle = "#fff"; g.lineWidth = 5; g.strokeRect(6, 6, 148, 84); g.fillStyle = "#fff"; g.font = "700 30px Arial"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(t, 80, 48);
  });
}

/* ---------- the room (built once, shared geometry) ---------- */
let ROOMG = null;
function buildRoomGeo() {
  const B = builder(); const { bx, cy } = B;
  /* steel roof frame, pipes, cable tray */
  [0.5, 2.3, 4.1].forEach((z) => { bx("m", 7.9, .28, .14, 0, 4.05, z, 0x5b6268); bx("m", 7.9, .06, .3, 0, 3.9, z, 0x5b6268); bx("m", 7.9, .06, .3, 0, 4.2, z, 0x5b6268); });
  [-3.9, -2.2, -.5, 1.2, 2.9, 3.9].forEach((x) => bx("m", .1, .12, 4.5, x, 4.18, 2.25, 0x666d73));
  [-3.8, 3.8].forEach((x) => { bx("m", .26, 4.3, .26, x, 2.15, .15, 0x6b7378); bx("p", .3, .6, .3, x, .3, .15, 0xe5b83a); bx("p", .31, .08, .31, x, .5, .15, 0x1c1f21); bx("p", .31, .08, .31, x, .3, .15, 0x1c1f21); });
  cy("m", .05, .05, 7.9, 0, 3.55, .14, 0x2d6b4a, "x"); cy("m", .04, .04, 7.9, 0, 3.4, .14, 0xa5312a, "x"); cy("m", .035, .035, 7.9, 0, 3.27, .13, 0x2f5d8c, "x");
  for (let x = -3.5; x <= 3.5; x += 1.4) { bx("m", .05, .45, .05, x, 3.4, .06, 0x555c62); bx("m", .1, .02, .16, x, 3.64, .12, 0x555c62); }
    /* hanging lights */
  [-2.2, 0.2, 2.6].forEach((x) => [1.5, 3.1].forEach((z) => { cy("m", .006, .006, .5, x - .6, 3.95, z, 0x333, undefined, 6); cy("m", .006, .006, .5, x + .6, 3.95, z, 0x333, undefined, 6); bx("m", 1.5, .08, .18, x, 3.68, z, 0x444b50); bx("e", 1.44, .02, .13, x, 3.63, z, 0xfff5dc); }));
  /* extinguisher, fire sign, electrical panel */
  cy("p", .085, .085, .45, -2.12, .45, .12, 0xc0392b); cy("m", .03, .03, .08, -2.12, .72, .12, 0x222, undefined, 8); bx("m", .025, .3, .02, -2.12, 1.3, .02, 0x777);
  bx("m", .56, .78, .18, -3.64, 1.45, .1, 0x7d868b); bx("m", .5, .72, .02, -3.64, 1.45, .2, 0x8e979c); bx("p", .2, .1, .01, -3.64, 1.75, .212, 0xe5b83a); cy("p", .03, .03, .02, -3.5, 1.25, .21, 0xc0392b, "z");
  /* bench: steel top, apron, legs, vice, lower rail */
  bx("m", 2.34, .05, .80, -.81, .725, .40, 0x59636a); bx("m", 2.40, .012, .84, -.81, .75, .40, 0x7f8a90); bx("x", 2.34, .05, .03, -.81, .68, .78, 0x3d464b);
  [-1.95, .33].forEach((x) => [.05, .76].forEach((z) => bx("m", .06, .70, .06, x, .35, z, 0x3d464b)));
  bx("m", 2.3, .03, .06, -.81, .1, .76, 0x3d464b); bx("m", 2.3, .03, .06, -.81, .1, .05, 0x3d464b);
  bx("m", .14, .14, .12, -1.88, .83, .6, 0x2f5d8c); bx("m", .14, .05, .22, -1.88, .79, .6, 0x2f5d8c); bx("m", .04, .04, .22, -1.88, .8, .74, 0x555c62, 0, 0);
  /* drawer unit under bench */
  bx("m", .96, .02, .6, -.25, .005, .32, 0x38414a); bx("m", .02, .70, .6, -.74, .35, .32, 0x38414a); bx("m", .02, .70, .6, .24, .35, .32, 0x38414a); bx("m", .96, .70, .02, -.25, .35, .02, 0x38414a);
  [.424, .192].forEach((y) => { bx("m", .96, .03, .6, -.25, y - .015, .32, 0x4a545c); bx("x", .94, .012, .58, -.25, y + .006, .32, 0x25282a); });
  /* pegboard / shadow board */
  bx("m", 1.96, 1.56, .03, -.96, 1.87, .015, 0x555c62); bx("m", 2.0, .04, .06, -.96, 2.66, .04, 0x2f5d8c); bx("m", 2.0, .04, .06, -.96, 1.08, .04, 0x2f5d8c); bx("m", .04, 1.62, .06, -1.95, 1.87, .04, 0x2f5d8c); bx("m", .04, 1.62, .06, .03, 1.87, .04, 0x2f5d8c);
  /* tool cabinet with open shelves and one door ajar */
  const cx = -2.775; bx("m", 1.03, .06, .55, cx, 2.19, .275, 0x3b4a45); bx("m", 1.03, .1, .55, cx, .05, .275, 0x2b3631); bx("m", .03, 2.18, .55, cx - .5, 1.09, .275, 0x3b4a45); bx("m", .03, 2.18, .55, cx + .5, 1.09, .275, 0x3b4a45); bx("m", 1.0, 2.18, .02, cx, 1.09, .01, 0x33413d);
  [1.66, 1.14, .63, .11].forEach((y) => { bx("m", .98, .025, .53, cx, y - .012, .275, 0x4c5e58); bx("x", .96, .008, .5, cx, y + .004, .275, 0x25282a); });
  bx("m", .5, 2.1, .02, cx - .23, 1.09, .53, 0x45574f, .0); // closed half door left
  bx("m", .5, 2.1, .02, cx + .5 + .1, 1.09, .83, 0x45574f, -1.2); // right door ajar
  bx("m", .02, .2, .02, cx - .05, 1.1, .56, STEEL);
  /* spare-parts rack */
  [.47, 1.26, 2.05].forEach((x) => [.03, .48].forEach((z) => bx("m", .05, 2.7, .05, x, 1.35, z, 0x1f4e8c)));
  [1.952, 1.376, 1.008, .424, .08].forEach((y) => { bx("m", 1.62, .03, .5, 1.26, y - .015, .255, 0xa7afb4); bx("m", 1.62, .06, .02, 1.26, y - .04, .5, 0xe07a1f); });
  [[1.3, .35], [.7, .35]].forEach((p) => bx("m", 1.58, .02, .04, 1.26, 1.96 + p[0] * .0, .5, 0x1f4e8c));
  /* parts bins on top shelf: four open-fronted bins */
  [0, 1, 2, 3].forEach((i) => { const x = wx(690 + 4 + 58 * (i + .5)); const w = .31; bx("p", w, .02, .44, x, 1.962, .26, 0x2a69b0); bx("p", w, .17, .02, x, 2.04, .03, 0x2a69b0); bx("p", .02, .17, .44, x - w / 2, 2.04, .26, 0x2a69b0); bx("p", .02, .17, .44, x + w / 2, 2.04, .26, 0x2a69b0); bx("p", w, .07, .02, x, 1.99, .48, 0x2a69b0, 0, 0); bx("p", w - .04, .01, .018, x, 2.0, .49, 0xf1efe8); });
  /* flammables cabinet, doors open */
  const fx = 2.46; bx("p", .56, 1.76, .5, fx, .88, .26, 0xe5b83a); bx("x", .5, 1.7, .44, fx, .88, .27, 0x2a2a28); [1.288, .896, .504, .112].forEach((y) => { bx("m", .5, .025, .44, fx, y - .012, .27, 0xc9a12e); bx("x", .48, .008, .42, fx, y + .004, .27, 0x2a2a28); });
  bx("p", .26, 1.7, .02, fx - .27, .88, .8, 0xd7a92c, 1.25); bx("p", .26, 1.7, .02, fx + .27, .88, .8, 0xd7a92c, -1.25);
  bx("p", .22, .22, .01, fx - .3, 1.3, .82, 0xc0392b, 1.25); bx("m", .56, .03, .5, fx, 1.775, .26, 0xc9a12e);
  /* stores room: cage with racking inside */
  [2.84, 3.58].forEach((x) => [0.03, .64].forEach((z) => bx("m", .05, 2.3, .05, x, 1.15, z, 0x1f4e8c)));
  [1.72, 1.18, .65, .11].forEach((y) => bx("m", .72, .025, .6, 3.21, y - .012, .335, 0xa7afb4)); bx("m", .72, .06, .06, 3.21, 2.3, .64, 0xe5b83a);
  /* point-of-use cart */
  const cartX = .36, cartZ = 1.59; [[.8, 0x6e777d], [.32, 0x6e777d]].forEach((s) => { bx("m", .74, .025, .5, cartX, s[0] - .012, cartZ, s[1]); bx("m", .74, .05, .02, cartX, s[0] + .02, cartZ + .25, 0x2f5d8c); bx("m", .74, .05, .02, cartX, s[0] + .02, cartZ - .25, 0x2f5d8c); });
  [[-.34, -.22], [.34, -.22], [-.34, .22], [.34, .22]].forEach((p) => { bx("m", .04, .82, .04, cartX + p[0], .46, cartZ + p[1], 0x2f5d8c); cy("p", .05, .05, .04, cartX + p[0], .05, cartZ + p[1], 0x22262a, "x"); });
  bx("m", .74, .03, .03, cartX, .95, cartZ - .26, 0x2f5d8c); bx("m", .03, .1, .03, cartX - .34, .9, cartZ - .25, 0x2f5d8c); bx("m", .03, .1, .03, cartX + .34, .9, cartZ - .25, 0x2f5d8c);
  /* cleaning station: table with sink, mop bucket, broom */
  const sx = -2.8, sz = 1.6; bx("m", 1.2, .04, .62, sx, .88, sz, 0x9aa3a8); [[-.55, -.27], [.55, -.27], [-.55, .27], [.55, .27]].forEach((p) => bx("m", .05, .86, .05, sx + p[0], .43, sz + p[1], 0x4f585e)); bx("m", 1.1, .03, .52, sx, .24, sz, 0x80898e);
  bx("m", .4, .09, .36, sx + .28, .86, sz, 0x6d777d); bx("m", .03, .22, .03, sx + .28, 1.02, sz - .27, STEEL); bx("m", .12, .02, .03, sx + .22, 1.12, sz - .22, STEEL);
  bx("m", .05, 1.5, .05, sx, .75, sz - .33, 0x4f585e); bx("m", .05, 1.5, .05, sx - .5, .75, sz - .33, 0x4f585e); bx("m", 1.1, .05, .03, sx - .25, 1.5, sz - .33, 0x4f585e);
  cy("p", .17, .14, .3, sx + .85, .15, sz + .1, YEL); bx("p", .06, .55, .06, sx + .85, .7, sz + .1, WOODC, 0, .12); cy("p", .06, .01, .06, sx + .78, .93, sz + .11, 0x777, undefined, 6);
  cy("p", .015, .015, 1.5, sx - .9, .78, sz - .1, WOODC, undefined, 6); cy("p", .015, .015, 1.45, sx - .85, .76, sz - .1, WOODC, undefined, 6); bx("p", .3, .04, .06, sx - .9, .06, sz - .1, 0x2f5d8c);
  /* waste skip */
  const wx0 = -1.6, wz0 = 2.9; bx("m", .86, .5, .03, wx0, .25, wz0 - .65, 0x2c5a3a); bx("m", .86, .5, .03, wx0, .25, wz0 + .65, 0x2c5a3a); bx("m", .03, .5, 1.3, wx0 - .43, .25, wz0, 0x2c5a3a); bx("m", .03, .5, 1.3, wx0 + .43, .25, wz0, 0x2c5a3a); bx("m", .86, .02, 1.3, wx0, .02, wz0, 0x243f2d);
  bx("m", .9, .04, .05, wx0, .52, wz0 + .65, 0xe5b83a); bx("m", .9, .04, .05, wx0, .52, wz0 - .65, 0xe5b83a); bx("m", .05, .04, 1.34, wx0 - .43, .52, wz0, 0xe5b83a); bx("m", .05, .04, 1.34, wx0 + .43, .52, wz0, 0xe5b83a);
  /* red-tag cage posts and rails, front chain */
  [[2.0, 1.5], [3.5, 1.5], [2.0, 3.85], [3.5, 3.85]].forEach((p) => bx("p", .06, 1.6, .06, p[0], .8, p[1], 0xc0392b)); bx("m", 1.5, .05, .05, 2.75, 1.6, 1.5, 0xc0392b); bx("m", .05, .05, 2.35, 3.5, 1.6, 2.68, 0xc0392b);
  bx("m", 1.5, .04, .04, 2.75, .9, 3.85, 0xc0392b); bx("m", 1.5, .04, .04, 2.75, .5, 3.85, 0xc0392b); bx("x", 1.46, .012, 2.3, 2.75, .006, 2.68, 0x7a2a25);
  /* drill press M-01 */
  const dx = DX, dz = DZ; bx("m", .5, .07, .36, dx, .035, dz, 0x3a4f3e); cy("m", .045, .045, 1.75, dx, .93, dz - .12, 0xaab3b8); bx("m", .3, .03, .3, dx, .95, dz + .02, 0x4a545c); bx("m", .1, .12, .1, dx, .86, dz - .12, 0x3a4f3e);
  bx("m", .34, .3, .3, dx, 1.72, dz - .02, 0x3a4f3e); bx("m", .5, .26, .3, dx, 1.98, dz - .02, 0x3a4f3e); bx("p", .52, .27, .32, dx, 1.98, dz - .02, 0x2e7d4f); cy("m", .03, .03, .5, dx, 1.37, dz + .03, 0x8d959b); cy("m", .06, .06, .06, dx, 1.12, dz + .03, 0x2b2f31); cy("p", .01, .01, .26, dx + .17, 1.2, dz + .02, BLACK, undefined, 6);
  bx("p", .24, .04, .04, dx + .12, 1.66, dz + .17, 0x2b2f31); cy("p", .03, .03, .04, dx + .24, 1.66, dz + .17, 0xc0392b, "z"); bx("p", .2, .05, .01, dx, 1.7, dz + .15, 0xf1efe8); 
  [[-.2, .12], [.2, .12], [-.2, -.14], [.2, -.14]].forEach((p) => cy("m", .012, .012, .02, dx + p[0], 2.12, dz + p[1] - .02, 0x8d959b, undefined, 6));
  /* hydraulic pack M-02 */
  const hx = 1.29, hz = 2.1; bx("m", .86, .1, .62, hx, .05, hz, 0x3b4248); bx("m", .84, .5, .6, hx, .35, hz, 0x2d5f8a); bx("m", .86, .03, .62, hx, .61, hz, 0x24496b); cy("m", .13, .13, .5, hx - .15, .79, hz, 0x4a545c, "x"); cy("p", .14, .14, .06, hx + .12, .79, hz, 0x2f5d8c, "x"); bx("m", .22, .18, .26, hx + .25, .72, hz, 0x59636a);
  cy("m", .035, .035, .12, hx - .32, .72, hz + .2, 0x8d959b); cy("p", .05, .05, .02, hx - .32, .8, hz + .2, 0xf1efe8, "z"); bx("p", .2, .22, .18, hx + .28, .75, hz + .14, 0x2b2f31); cy("p", .03, .03, .03, hx + .28, .87, hz + .14, 0xc0392b);
  cy("m", .02, .02, .5, hx + .1, .55, hz + .31, 0x1c1f21, undefined, 8); cy("m", .02, .02, .4, hx + .26, .5, hz + .31, 0x1c1f21, "x", 8); cy("m", .022, .022, .05, hx + .26, .43, hz + .31, 0xb08d3c, "z", 8);
  bx("p", .5, .12, .02, hx - .1, .45, hz + .305, 0xf1efe8); bx("p", .46, .08, .01, hx - .1, .45, hz + .316, 0x2d5f8a);
  return geoms(B);
}
function getRoomGeo() { return ROOMG || (ROOMG = buildRoomGeo()); }

/* ---------- placement of the objects: each location is a surface ---------- */
const EL = { bench: [.12, .78], bdrawer: [.1, .56], cabinet: [.1, .46], bins: [.08, .42], shelfMid: [.08, .42], shelfLow: [.08, .42], chem: [.1, .38], rstore: [.08, .5] };
const ZC = { bench: .42, bdrawer: .32, cabinet: .28, bins: .26, shelfMid: .26, shelfLow: .26, chem: .27, rstore: .34 };
function plankTop(loc, row) { const L = FS.LOCS[loc]; return wy(L.y + L.h * (row + 1) / L.rows); }
function placeOf(id, it) {
  const loc = it.loc; const L = FS.LOCS[loc]; const R = rng(hash(id + "j"));
  if (loc === "sboard") return { x: wx(it.x), y: wy(it.y), z: .05, hang: true, ry: 0 };
  if (EL[loc]) {
    const row = Math.max(0, Math.min(L.rows - 1, Math.floor((it.y - L.y) / (L.h / L.rows)))); const cell = L.h / L.rows; const rc = L.y + cell * (row + .5);
    let z = ZC[loc] + ((it.y - rc) / cell) * EL[loc][1] * .6; z = Math.max(EL[loc][0], Math.min(EL[loc][1], z)); if (loc === "bench") z = Math.max(.14, Math.min(.66, .12 + ((it.y - L.y) / L.h) * .6));
    let x = wx(it.x); const xr = [wx(L.x) + .06, wx(L.x + L.w) - .06]; x = Math.max(xr[0], Math.min(xr[1], x));
    return { x, y: plankTop(loc, row), z, hang: false, ry: -(it.rot || 0) * Math.PI / 180 };
  }
  if (loc === "cart") { const row = it.y < 501 ? 0 : 1; return { x: wx(it.x), y: row ? .325 : .805, z: 1.59 + (it.y - (row ? 516.5 : 485.5)) * .006, hang: false, ry: -(it.rot || 0) * Math.PI / 180 }; }
  if (loc === "clean") return { x: wx(it.x), y: .9, z: 1.6 + (it.y - 502) * .008, hang: false, ry: -(it.rot || 0) * Math.PI / 180 };
  if (loc === "redtag") return { x: wx(it.x), y: .015, z: wz(it.y), hang: false, ry: -(it.rot || 0) * Math.PI / 180 };
  if (loc === "waste") return { x: wx(it.x) + .1, y: .03, z: wz(it.y), hang: false, ry: -(it.rot || 0) * Math.PI / 180 };
  return { x: wx(it.x), y: 0, z: wz(it.y), hang: false, ry: -(it.rot || 0) * Math.PI / 180 };
}
/* Dirt decals and abnormality positions. */
const SPOT3 = {
  m1a: [DX + .05, .96, DZ + .04, "up"], m1b: [DX - .16, 1.98, DZ + .15, "front"], m1c: [DX + .16, 1.98, DZ + .15, "front"], m1d: [DX + .1, .006, DZ + .45, "up"],
  m2a: [1.05, .64, 2.1, "up"], m2b: [1.55, .43, 2.42, "front"], m2c: [1.19, .46, 2.42, "front"], m2d: [1.5, .006, 2.75, "up"], b4: [.3, .006, 1.05, "up"]
};
const PLANKS = [188, 260, 306, 379, 422];
function spotPos(s) {
  if (SPOT3[s.id]) { const q = SPOT3[s.id]; return { x: q[0], y: q[1], z: q[2], dir: q[3] }; }
  if (s.z === "bench") return { x: wx(s.x), y: .758, z: .34 + (hash(s.id) % 30) / 100, dir: "up" };
  if (s.z === "cabinet") { const r = Math.max(0, Math.min(3, Math.floor((s.y - 160) / 64.5))); return { x: Math.max(-3.15, Math.min(-2.4, wx(s.x))), y: plankTop("cabinet", r) + .012, z: .3, dir: "up" }; }
  if (s.z === "shelves") { const yy = PLANKS.reduce((a, b) => (Math.abs(b - s.y) < Math.abs(a - s.y) ? b : a)); return { x: wx(s.x), y: wy(yy) + .012, z: .25, dir: "up" }; }
  return { x: wx(s.x), y: .008, z: wz(s.y), dir: "up" };
}
/* Floor markings: x0, x1, z0, z1 in metres. */
const FLOOR3 = {
  aisle: { x0: -3.55, x1: 1.9, z0: 3.3, z1: 4.05, kind: "lines" }, work: { x0: -2.05, x1: .45, z0: .85, z1: 1.35, kind: "dash" },
  machines: { x0: -.85, x1: 2.0, z0: 1.7, z1: 3.15, kind: "dash" }, redtag: { x0: 1.95, x1: 3.55, z0: 1.45, z1: 3.9, kind: "rect" },
  waste: { x0: -2.1, x1: -1.1, z0: 2.1, z1: 3.7, kind: "rect" }, chem: { x0: 2.1, x1: 2.85, z0: .55, z1: 1.2, kind: "hazard" }, cleaning: { x0: -3.55, x1: -2.0, z0: 1.05, z1: 2.3, kind: "rect" }
};
/* Hot boxes (drop targets): x0 x1 y0 y1 z0 z1. */
const HB = {
  bench: [-1.9, .3, .74, 1.1, .02, .78], bdrawer: [-.73, .23, .02, .58, .02, .62], sboard: [-1.94, .0, 1.1, 2.64, .0, .22], cabinet: [-3.28, -2.27, .02, 2.18, 0, .56],
  bins: [.5, 2.03, 1.95, 2.25, 0, .5], shelfMid: [.5, 2.03, .95, 1.8, 0, .5], shelfLow: [.5, 2.03, .0, .85, 0, .5], chem: [2.18, 2.74, .02, 1.75, 0, .52],
  cart: [-.03, .75, .0, 1.0, 1.32, 1.86], clean: [-3.4, -2.2, .0, 1.3, 1.25, 1.95], rstore: [2.86, 3.56, .02, 2.0, 0, .66], redtag: [1.98, 3.52, 0, 1.2, 1.48, 3.88], waste: [-2.05, -1.15, 0, .7, 2.2, 3.62]
};
const LBL3 = {
  sboard: [-.96, 2.74, .06, 1.5], bdrawer: [-.25, .66, .8, .85], cabinet: [-2.775, 2.28, .56, .95], bins: [1.26, 1.9, .53, 1.4], shelfMid: [1.26, 1.33, .52, 1.2], shelfLow: [1.26, .38, .52, 1.2],
  chem: [2.46, 1.84, .53, .6], cart: [.36, 1.03, 1.33, .8], rstore: [3.21, 2.42, .66, .8], clean: [-2.8, 1.62, 1.28, .95], bench: [-1.35, 1.0, .015, 1.0]
};
const CAMS = {
  all: { p: [.1, 3.3, 7.2], t: [0, 1.1, 1.3], fov: 42 },
  bench: { p: [-.9, 1.7, 3.7], t: [-.95, 1.2, .3], fov: 42 }, cabinet: { p: [-2.5, 1.7, 3.3], t: [-2.8, 1.2, .3], fov: 42 },
  shelves: { p: [1.55, 1.8, 3.9], t: [1.45, 1.15, .3], fov: 42 }, floor: { p: [-.2, 3.4, 6.4], t: [-.2, .1, 2.7], fov: 42 },
  machines: { p: [.4, 2.4, 6.0], t: [.4, .9, 2.4], fov: 42 }, tags: { p: [2.7, 2.6, 6.5], t: [2.7, .4, 2.8], fov: 42 }
};

/* ---------- shared renderer ---------- */
let SHR = null, SUPPORT = null;
function shared() {
  if (SHR) return SHR; if (SUPPORT === false) return null;
  try {
    const c = document.createElement("canvas"); const r = new THREE.WebGLRenderer({ canvas: c, antialias: true, alpha: false, powerPreference: "high-performance" });
    r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFShadowMap; r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = 1.05; r.outputColorSpace = THREE.SRGBColorSpace;
    const pm = new THREE.PMREMGenerator(r); const env = pm.fromScene(new RoomEnvironment(), 0.04).texture; SHR = { r, env }; SUPPORT = true; return SHR;
  } catch (e) { SUPPORT = false; return null; }
}

/* ---------- Scene ---------- */
function Scene(host, opt) {
  opt = opt || {}; this.opt = opt; this.host = host; this.onScreen = true; this.coarse = matchMedia("(pointer:coarse)").matches; this.itemObj = {}; this.spotObj = {}; this.sig = {}; this.orb = { y: 0, p: 0 }; this.hotOn = {}; this.sel = null; this.zoom = 1; this.pan = { x: 0, y: 0 }; this.lim = opt.nav ? { y: 1.3, p0: -.35, p1: .7 } : { y: .5, p0: -.22, p1: .3 };
  const sh = shared();
  const cv = document.createElement("canvas"); cv.className = "fs-cv" + (opt.animate === false ? " noanim" : ""); cv.setAttribute("role", "img"); cv.setAttribute("aria-label", opt.label || "The maintenance workshop");
  host.innerHTML = ""; host.appendChild(cv); this.canvas = cv; this.svg = cv; this.ctx = cv.getContext("2d");
  if (!sh) { this.ok = false; host.innerHTML = '<p class="fs-nogl">This game needs WebGL for its 3D workshop, and this browser has it turned off or does not support it. Try another browser or turn on hardware acceleration.</p>'; return; }
  this.ok = true; this.sh = sh;
  const sc = this.scene = new THREE.Scene(); sc.background = new THREE.Color(0x2a2d30); sc.environment = sh.env; sc.environmentIntensity = 0.55; sc.fog = new THREE.Fog(0x2a2d30, 16, 34);
  this.camera = new THREE.PerspectiveCamera(42, 1200 / 720, 0.1, 60);
  this.cam = { p: new THREE.Vector3(), t: new THREE.Vector3(), fov: 42 }; this.setCamNow(opt.view || "all");
  this.build(); this.raycaster = new THREE.Raycaster(); this.pending = true; this.kick();
  if (opt.nav) this.setupNav();
  if (window.ResizeObserver) { this.ro = new ResizeObserver(() => { this.need = true; this.kick(); }); this.ro.observe(host); }
  if (window.IntersectionObserver) { this.io = new IntersectionObserver(([e]) => { this.onScreen = e.isIntersecting; if(this.onScreen) this.kick(); }); this.io.observe(host); }
  this.onVisibility = () => { if (!document.hidden) this.kick(); }; document.addEventListener("visibilitychange", this.onVisibility);
}
Scene.VIEWS = { all: "all", bench: "bench", cabinet: "cabinet", shelves: "shelves", floor: "floor", machines: "machines", tags: "tags" };
Scene.supported = () => !!shared();

Scene.prototype.build = function () {
  const sc = this.scene, G = getRoomGeo();
  sc.add(new THREE.HemisphereLight(0xdfe7ee, 0x6a655e, 0.62));
  const sun = new THREE.DirectionalLight(0xfff1de, 1.55); sun.position.set(2.5, 6.2, 7.5); sun.target.position.set(0, 1, 1.8); sc.add(sun, sun.target); sun.castShadow = true; sun.shadow.mapSize.set(this.coarse ? 1024 : 1536, this.coarse ? 1024 : 1536);
  const sc2 = sun.shadow.camera; sc2.left = -6; sc2.right = 6; sc2.top = 5; sc2.bottom = -5; sc2.near = 1; sc2.far = 20; sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.02;
  const fill = new THREE.DirectionalLight(0xbcd0ea, 0.35); fill.position.set(-5, 3, 5); sc.add(fill);
  /* a technician working beside the bench; still for reduced motion */
  this.motionOK = !matchMedia("(prefers-reduced-motion: reduce)").matches;
  this.fleet = createFleet(THREE, { scene: sc, mergeGeometries, yardY: 0, reduced: !this.motionOK });
  this.fleet.addWorker({ x: -2.25, z: 1.0, rot: Math.PI / 2 + 0.5, scale: 0.8, vest: 0xe0a410, shirt: 0x2d5a8a, phase: 0.3 });
  const room = meshes(G); sc.add(room);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(ROOM.x1 * 2, ROOM.depth), new THREE.MeshStandardMaterial({ map: texFloor(), roughness: 0.78, metalness: 0.05 })); floor.rotation.x = -Math.PI / 2; floor.position.set(0, 0, ROOM.depth / 2); floor.receiveShadow = true; sc.add(floor);
  const gr = new THREE.Mesh(new THREE.PlaneGeometry(ROOM.x1 * 2, ROOM.depth), new THREE.MeshBasicMaterial({ map: texGrime(), transparent: true, opacity: .9, depthWrite: false })); gr.rotation.x = -Math.PI / 2; gr.position.set(0, .004, ROOM.depth / 2); gr.renderOrder = 1; sc.add(gr); this.grime = gr;
  const wall = new THREE.Mesh(new THREE.PlaneGeometry(ROOM.x1 * 2, ROOM.h), new THREE.MeshStandardMaterial({ map: texWall(), roughness: 0.8, metalness: 0.15 })); wall.position.set(0, ROOM.h / 2, -0.001); wall.receiveShadow = true; sc.add(wall);
  [-1, 1].forEach((s) => { const w = new THREE.Mesh(new THREE.PlaneGeometry(ROOM.depth, ROOM.h), new THREE.MeshStandardMaterial({ map: texWall(), roughness: 0.85 })); w.rotation.y = -s * Math.PI / 2; w.position.set(s * ROOM.x1, ROOM.h / 2, ROOM.depth / 2); w.receiveShadow = true; sc.add(w); });
  const plane = (tex, w, h, x, y, z, ry, o) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial(Object.assign({ map: tex, transparent: !!(o && o.t), depthWrite: !(o && o.t) }, {}))); m.position.set(x, y, z); if (ry) m.rotation.y = ry; sc.add(m); return m; };
  plane(texPeg(), 1.9, 1.5, -.96, 1.87, .032);
  plane(texSign("MAINTENANCE BAY 3", 1024, 200, "#e5b83a", "#1c1f21", "PPE REQUIRED  \u00B7  KEEP AISLES CLEAR"), 2.6, .5, .15, 3.0, .012);
  plane(texSign("RED-TAG HOLDING AREA", 700, 140, "#c0392b", "#ffffff", "DO NOT USE \u00B7 WAIT FOR DECISION"), 1.2, .24, 2.75, 1.62, 1.47, 0);
  plane(texSign("STORES ROOM", 600, 130, "#2f5d8c", "#ffffff", "25 m \u00B7 INFREQUENT ITEMS"), .72, .16, 3.21, 2.5, .655, 0);
  plane(texSign("M-01 DRILL PRESS", 520, 110, "#f1efe8", "#1c1f21"), .26, .055, DX, 1.4, DZ + .185, 0);
  plane(texSign("M-02 HYDRAULIC PACK", 520, 110, "#f1efe8", "#1c1f21"), .3, .06, 1.2, .62, 2.412, 0);
  plane(texSign("WORK ORDER STATION", 600, 160, "#34444e", "#f1eee4", "INSPECT  ·  REPORT  ·  RECORD"), .92, .25, -1.8, 2.68, .018);
  plane(texSign("FIRE EXTINGUISHER", 420, 420, "#c0392b", "#ffffff"), .22, .22, -2.12, 1.1, .012, 0);
  plane(texSign("FLAMMABLE", 400, 180, "#c0392b", "#ffffff"), .3, .13, 2.46, 1.88, .53, 0);
  { const m = new THREE.Mesh(new THREE.PlaneGeometry(2.35, 1.6), new THREE.MeshBasicMaterial({ map: texMeshR(), transparent: true, side: THREE.DoubleSide, depthWrite: false })); m.position.set(3.5, .8, 2.68); m.rotation.y = Math.PI / 2; sc.add(m); }
  const bm = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 1.0), new THREE.MeshBasicMaterial({ map: texMesh(), transparent: true, side: THREE.DoubleSide, depthWrite: false })); bm.position.set(2.75, .8, 1.5); bm.scale.set(1, 1.6, 1); sc.add(bm);
  this.gItems = new THREE.Group(); this.gSpots = new THREE.Group(); this.gFix = new THREE.Group(); this.gMark = new THREE.Group(); this.gHot = new THREE.Group();
  sc.add(this.gItems, this.gSpots, this.gFix, this.gMark, this.gHot);
  this.hotMesh = {}; Object.keys(HB).forEach((k) => { const b = HB[k]; const m = new THREE.Mesh(new THREE.BoxGeometry(b[1] - b[0], b[3] - b[2], b[5] - b[4]), new THREE.MeshBasicMaterial({ color: 0xe0c786, transparent: true, opacity: .2, depthWrite: false })); m.position.set((b[0] + b[1]) / 2, (b[2] + b[3]) / 2, (b[4] + b[5]) / 2); m.visible = false; m.userData.loc = k; m.renderOrder = 3; this.gHot.add(m); this.hotMesh[k] = m; });
};

/* camera */
Scene.prototype.camTarget = function (name) { const c = CAMS[name] || CAMS.all; return { p: new THREE.Vector3(...c.p), t: new THREE.Vector3(...c.t), fov: c.fov }; };
Scene.prototype.setCamNow = function (name) { const c = this.camTarget(name); this.cam.p.copy(c.p); this.cam.t.copy(c.t); this.cam.fov = c.fov; this.camTo = null; this.view = name; this.orb = { y: 0, p: 0 }; };
Scene.prototype.setView = function (name, animate) {
  if (!this.ok) return; const to = this.camTarget(name); this.view = name; this.orb = { y: 0, p: 0 }; if (this.onView) this.onView(name);
  if (!animate || this.opt.animate === false || matchMedia("(prefers-reduced-motion: reduce)").matches) { this.cam.p.copy(to.p); this.cam.t.copy(to.t); this.cam.fov = to.fov; this.camTo = null; this.need = true; this.kick(); return; }
  this.camTo = { from: { p: this.cam.p.clone(), t: this.cam.t.clone() }, to, t0: performance.now(), dur: 650 }; this.kick();
};
Scene.prototype.orbit = function (dx, dy) { const L = this.lim; this.orb.y = Math.max(-L.y, Math.min(L.y, this.orb.y - dx * .005)); this.orb.p = Math.max(L.p0, Math.min(L.p1, this.orb.p + dy * .004)); this.changed(); };
Scene.prototype.zoomBy = function (f) { this.zoom = Math.max(.3, Math.min(1.7, this.zoom * f)); this.changed(); };
Scene.prototype.panBy = function (dx, dy) { const k = this.cam.p.distanceTo(this.cam.t) * this.zoom * .0016; this.pan.x = Math.max(-2.5, Math.min(2.5, this.pan.x - dx * k)); this.pan.y = Math.max(-1.5, Math.min(1.5, this.pan.y + dy * k)); this.changed(); };
Scene.prototype.resetCam = function () { this.orb = { y: 0, p: 0 }; this.zoom = 1; this.pan = { x: 0, y: 0 }; this.changed(); };
Scene.prototype.changed = function () { this.need = true; this.kick(); if (this.peers) this.peers.forEach((q) => { if (q.ok) { q.orb = Object.assign({}, this.orb); q.zoom = this.zoom; q.pan = Object.assign({}, this.pan); q.need = true; q.kick(); } }); };
Scene.link = function (list) { list.forEach((a) => { a.peers = list.filter((b) => b !== a); }); };
Scene.prototype.setupNav = function () {
  const cv = this.canvas, self = this; cv.classList.add("nav"); cv.tabIndex = 0; const ptr = new Map(); let mode = null, pd = 0;
  cv.addEventListener("pointerdown", (e) => { ptr.set(e.pointerId, e); cv.setPointerCapture && cv.setPointerCapture(e.pointerId); mode = e.button === 2 || e.shiftKey ? "pan" : "orbit"; if (ptr.size === 2) { const a = [...ptr.values()]; pd = Math.hypot(a[0].clientX - a[1].clientX, a[0].clientY - a[1].clientY); } cv.classList.add("orbiting"); });
  cv.addEventListener("pointermove", (e) => { if (!ptr.has(e.pointerId)) return; const o = ptr.get(e.pointerId); const dx = e.clientX - o.clientX, dy = e.clientY - o.clientY; ptr.set(e.pointerId, e);
    if (ptr.size >= 2) { const a = [...ptr.values()]; const d = Math.hypot(a[0].clientX - a[1].clientX, a[0].clientY - a[1].clientY); if (pd) self.zoomBy(pd / d); pd = d; } else if (mode === "pan") self.panBy(dx, dy); else self.orbit(dx, dy); });
  const up = (e) => { ptr.delete(e.pointerId); pd = 0; if (!ptr.size) cv.classList.remove("orbiting"); };
  cv.addEventListener("pointerup", up); cv.addEventListener("pointercancel", up);
  cv.addEventListener("wheel", (e) => { e.preventDefault(); self.zoomBy(Math.exp(e.deltaY * .0012)); }, { passive: false });
  cv.addEventListener("contextmenu", (e) => e.preventDefault()); cv.addEventListener("dblclick", () => self.resetCam());
  cv.addEventListener("keydown", (e) => { const k = e.key; const m = { ArrowLeft: () => self.orbit(-14, 0), ArrowRight: () => self.orbit(14, 0), ArrowUp: () => self.orbit(0, -14), ArrowDown: () => self.orbit(0, 14), "+": () => self.zoomBy(.9), "=": () => self.zoomBy(.9), "-": () => self.zoomBy(1.1), Home: () => self.resetCam() }[k]; if (m) { e.preventDefault(); m(); } });
};
Scene.prototype.applyCamera = function () {
  const d = this.cam.p.clone().sub(this.cam.t).multiplyScalar(this.zoom); const sph = new THREE.Spherical().setFromVector3(d); sph.theta += this.orb.y; sph.phi = Math.max(.35, Math.min(1.9, sph.phi - this.orb.p)); d.setFromSpherical(sph);
  this.camera.position.copy(this.cam.t).add(d); this.camera.lookAt(this.cam.t);
  if (this.pan.x || this.pan.y) { this.camera.updateMatrixWorld(); const m = this.camera.matrixWorld.elements; const off = new THREE.Vector3(m[0] * this.pan.x + m[4] * this.pan.y, m[1] * this.pan.x + m[5] * this.pan.y, m[2] * this.pan.x + m[6] * this.pan.y); this.camera.position.add(off); this.camera.lookAt(this.cam.t.clone().add(off)); } this.camera.fov = this.cam.fov; this.camera.updateProjectionMatrix();
};

/* update from a saved state */
Scene.prototype.update = function (st, o) {
  if (!this.ok) return; o = o || {}; this.st = st; const first = !this.items0; this.items0 = true;
  const anim = this.opt.animate !== false && !first && !matchMedia("(prefers-reduced-motion: reduce)").matches; const ids = {};
  st.order.forEach((id) => {
    ids[id] = 1; const it = st.items[id]; let o3 = this.itemObj[id]; const d = E.def(id);
    if (!o3) o3 = this.itemObj[id] = this.makeItem(id, d);
    const P = placeOf(id, it); o3.tgt = { x: P.x, y: P.y, z: P.z, ry: P.ry, hang: P.hang };
    if (!anim || o3.fresh) { o3.grp.position.set(P.x, P.y, P.z); o3.cur = { ry: P.ry }; o3.inner.rotation.set(P.hang ? Math.PI / 2 : 0, P.ry, 0); o3.hang = P.hang; o3.fresh = false; }
    o3.ring.visible = !!it.out;
    const tag = it.tag || ""; if (o3.tag !== tag) { o3.tag = tag; o3.tagSpr.visible = !!tag; if (tag) { o3.tagSpr.material.map = texTag(tag); o3.tagSpr.material.needsUpdate = true; } }
  });
  Object.keys(this.itemObj).forEach((id) => { if (!ids[id]) { this.gItems.remove(this.itemObj[id].grp); delete this.itemObj[id]; } });
  this.refreshSel();
  Object.keys(st.s3.spots).forEach((id) => { const s = FS.SPOTS.find((x) => x.id === id); let so = this.spotObj[id] || (this.spotObj[id] = this.makeSpot(s)); const clean = !!st.s3.spots[id]; so.clean = clean; so.ins.visible = s.k === "residue" && !!st.s3.inspected[id] && !clean; if (!anim) { so.op = clean ? 0 : 1; so.mesh.material.opacity = so.op; so.mesh.visible = !clean; } });
  const tot = Object.keys(st.s3.spots).length || 1; const cl = Object.keys(st.s3.spots).filter((k) => st.s3.spots[k]).length; this.grimeTo = .12 + .88 * (1 - cl / tot) * (st.stage <= 2 && st.status === "play" ? 1 : 1);
  if (!anim || first) this.grime.material.opacity = this.grimeTo;
  const f = JSON.stringify([st.locs, st.s4.floor, st.s4.outlines, st.s4.done, st.s4.photo ? 1 : 0, st.s5.temp.length, st.s5.pins, st.s5.staging, Object.keys(st.items).map((k) => [st.items[k].loc, st.items[k].slot, st.items[k].out ? 1 : 0, st.items[k].prev && st.items[k].prev.slot])]);
  if (f !== this.sig.fix) { this.sig.fix = f; this.drawFixtures(st); }
  const m = JSON.stringify([st.s3.found, st.s3.resp, st.s3.iso, st.level, o.hints]);
  if (m !== this.sig.mark) { this.sig.mark = m; this.drawMarks(st, o); }
  this.need = true; this.kick();
};
Scene.prototype.makeItem = function (id, d) {
  const grp = new THREE.Group(); grp.userData.id = id; const inner = new THREE.Group(); grp.add(inner); inner.scale.setScalar(1.2);
  const m = meshes(modelGeo(d.g)); m.traverse((c) => { if (c.isMesh) c.userData.id = id; }); inner.add(m);
  const bb = itemBox(d.g); const sz = new THREE.Vector3(); bb.getSize(sz); const ctr = new THREE.Vector3(); bb.getCenter(ctr);
  const hit = new THREE.Mesh(new THREE.BoxGeometry(Math.max(.1, sz.x + .04), Math.max(.06, sz.y + .02), Math.max(.1, sz.z + .04)), new THREE.MeshBasicMaterial({ visible: false })); hit.position.copy(ctr); hit.userData.id = id; hit.userData.hit = true; inner.add(hit);
  const eg = new THREE.EdgesGeometry(new THREE.BoxGeometry(sz.x + .05, sz.y + .04, sz.z + .05)); const fb = new THREE.LineSegments(eg, new THREE.LineDashedMaterial({ color: 0xe0c786, dashSize: .03, gapSize: .02 })); fb.computeLineDistances(); fb.position.copy(ctr); fb.visible = false; inner.add(fb);
  const rm = new THREE.Mesh(new THREE.RingGeometry(Math.max(sz.x, sz.z) * .62, Math.max(sz.x, sz.z) * .62 + .018, 28), new THREE.MeshBasicMaterial({ color: 0xf2a33a, side: THREE.DoubleSide, transparent: true, opacity: .95 })); rm.rotation.x = -Math.PI / 2; rm.position.y = .004; rm.visible = false; inner.add(rm);
  const spr = new THREE.Sprite(new THREE.SpriteMaterial({ map: texTag("red"), depthTest: false, transparent: true })); spr.scale.set(.2, .12, 1); spr.position.set(0, sz.y + .1, .02); spr.visible = false; spr.renderOrder = 6; grp.add(spr);
  grp.traverse((c) => { if (c.isMesh && !c.userData.hit) { c.castShadow = true; } }); this.gItems.add(grp);
  return { grp, inner, ring: rm, flagBox: fb, tagSpr: spr, cur: { ry: 0 }, fresh: true, tag: "", size: sz, selBox: fb };
};
Scene.prototype.makeSpot = function (s) {
  const P = spotPos(s); const size = P.dir === "up" ? Math.max(.34, s.r * .0165) : .22; const seed = (hash(s.id) % 4);
  const tex = texDirt(s.k, seed); const mat = new THREE.MeshStandardMaterial({ map: tex, transparent: true, depthWrite: false, roughness: s.k === "oil" ? .12 : .9, metalness: s.k === "oil" ? .3 : 0, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(size, size), mat); mesh.renderOrder = 2; mesh.userData.spot = s.id;
  if (P.dir === "up") { mesh.rotation.x = -Math.PI / 2; mesh.rotation.z = (hash(s.id) % 6); } mesh.position.set(P.x, P.y, P.z);
  const hit = new THREE.Mesh(new THREE.SphereGeometry(Math.max(.22, size * .55), 8, 6), new THREE.MeshBasicMaterial({ visible: false })); hit.position.set(P.x, P.y + (P.dir === "up" ? .03 : 0), P.z + (P.dir === "up" ? 0 : .04)); hit.userData.spot = s.id;
  const ins = new THREE.Mesh(new THREE.RingGeometry(size * .55, size * .62, 24), new THREE.MeshBasicMaterial({ color: 0xe0705a, side: THREE.DoubleSide, transparent: true, opacity: .9, depthWrite: false })); ins.position.copy(mesh.position); ins.rotation.copy(mesh.rotation); ins.visible = false; ins.position.y += P.dir === "up" ? .004 : 0; ins.renderOrder = 3;
  this.gSpots.add(mesh, hit, ins); return { mesh, hit, ins, op: 1, clean: false, P, size };
};
const lblMat = (tex) => new THREE.MeshBasicMaterial({ map: tex });
Scene.prototype.drawFixtures = function (st) {
  const g = this.gFix; while (g.children.length) { const c = g.children.pop(); c.traverse && c.traverse((o) => { if (o.geometry && o.geometry.userData.own) o.geometry.dispose(); }); }
  const add = (m) => { g.add(m); return m; };
  /* floor markings */
  Object.keys(FLOOR3).forEach((k) => { const c = st.s4.floor[k]; if (!c) return; const F = FLOOR3[k]; const col = c === "hazard" ? "#e8b923" : FS.COLORS[c]; const w = F.x1 - F.x0, d = F.z1 - F.z0;
    const tex = texMark(k, col, w, d, c === "hazard" && k !== "chem" ? "hazard" : F.kind); const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3 })); m.rotation.x = -Math.PI / 2; m.position.set((F.x0 + F.x1) / 2, .007, (F.z0 + F.z1) / 2); m.renderOrder = 2; add(m); });
  /* label plates */
  Object.keys(st.locs).forEach((k) => { const l = st.locs[k]; if (!l.label || !LBL3[k]) return; const p = LBL3[k]; const txt = (l.code + "  " + l.label.split(" - ")[0]).slice(0, 34); const w = p[3];
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, w * 100 / 900), lblMat(texLabel(txt, l.sym, !!l.faded))); m.position.set(p[0], p[1], p[2]); if (l.faded) { m.rotation.z = .05; m.material.opacity = .6; m.material.transparent = true; } add(m);
    if (k === "clean") { const post = new THREE.Mesh(new THREE.BoxGeometry(.04, .6, .04), new THREE.MeshStandardMaterial({ color: 0x4f585e })); post.position.set(p[0] - .5, 1.3, p[2] - .01); add(post); post.castShadow = true; } });
  /* shadow-board outlines */
  if (st.s4.outlines) Object.keys(st.items).forEach((id) => { const it = st.items[id]; const h = it.out && it.prev ? it.prev : it; if (h.loc !== "sboard" || h.slot < 0) return; const p = E.slotPos("sboard", h.slot, E.def(id).g); const m = new THREE.Mesh(outlineGeo(E.def(id).g), OUTMAT); m.rotation.x = Math.PI / 2; m.scale.set(1, .02, 1); m.position.set(wx(p.x), wy(p.y), .036); m.renderOrder = 1; add(m); });
  /* schedule board, standard-condition photo, findings pins, andon light */
  if (st.s4.done[2]) { const m = new THREE.Mesh(new THREE.PlaneGeometry(.36, .46), lblMat(canvasTex("sched", 280, 360, (c) => { c.fillStyle = "#f4f1e6"; c.fillRect(0, 0, 280, 360); c.fillStyle = "#2e8b57"; c.fillRect(0, 0, 280, 52); c.fillStyle = "#fff"; c.font = "700 30px Arial"; c.textAlign = "center"; c.fillText("CLEANING", 140, 38); for (let i = 0; i < 6; i++) { c.fillStyle = "#666"; c.fillRect(14, 96 + i * 44, 252, 2); for (let j = 0; j < 3; j++) { c.fillStyle = "#2e8b57"; c.fillRect(30 + j * 80, 66 + i * 44, 30, 28); } } c.strokeStyle = "#444"; c.lineWidth = 6; c.strokeRect(3, 3, 274, 354); }))); m.position.set(.28, 1.55, .02); add(m); }
  if (st.s4.photo) { const m = new THREE.Mesh(new THREE.PlaneGeometry(.38, .44), lblMat(canvasTex("photo", 300, 350, (c) => { c.fillStyle = "#fff"; c.fillRect(0, 0, 300, 350); c.fillStyle = "#808b91"; c.fillRect(20, 20, 260, 200); c.fillStyle = "#4c5a62"; c.beginPath(); c.moveTo(20, 170); c.lineTo(90, 100); c.lineTo(140, 150); c.lineTo(200, 80); c.lineTo(280, 170); c.lineTo(280, 220); c.lineTo(20, 220); c.fill(); c.fillStyle = "#111"; c.font = "700 32px Arial"; c.textAlign = "center"; c.fillText("STANDARD", 150, 270); c.font = "600 28px Arial"; c.fillText("CONDITION", 150, 310); c.strokeStyle = "#444"; c.lineWidth = 8; c.strokeRect(4, 4, 292, 342); }))); m.position.set(.28, 2.15, .02); add(m); }
  if (st.s5.pins) { const m = new THREE.Mesh(new THREE.PlaneGeometry(.36, .3), lblMat(canvasTex("pins", 300, 250, (c) => { c.fillStyle = "#c9a36a"; c.fillRect(0, 0, 300, 250); c.strokeStyle = "#6c4f26"; c.lineWidth = 8; c.strokeRect(4, 4, 292, 242); for (let i = 0; i < 4; i++) { c.fillStyle = "#fff"; c.fillRect(24 + i * 66, 50 + (i % 2) * 90, 44, 64); c.fillStyle = "#d6392b"; c.beginPath(); c.arc(46 + i * 66, 50 + (i % 2) * 90, 9, 0, 6.3); c.fill(); } }))); m.position.set(.28, 1.05, .02); add(m); }
  if (st.s4.done[3]) { const m = new THREE.Mesh(new THREE.SphereGeometry(.07, 14, 10), new THREE.MeshBasicMaterial({ color: 0x37e07b })); m.position.set(3.3, 3.07, .1); add(m); const h = new THREE.Mesh(new THREE.SphereGeometry(.13, 14, 10), new THREE.MeshBasicMaterial({ color: 0x37e07b, transparent: true, opacity: .2, depthWrite: false })); h.position.copy(m.position); add(h); }
  if (st.s5.staging) { const F = { x0: .95, x1: 1.95, z0: 3.55, z1: 4.1 }; const w = F.x1 - F.x0, d = F.z1 - F.z0; const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), new THREE.MeshBasicMaterial({ map: canvasTex("staging", 400, 220, (c) => { c.strokeStyle = "#2f6fb5"; c.lineWidth = 12; c.strokeRect(6, 6, 388, 208); c.fillStyle = "#2f6fb5"; c.font = "700 40px Arial"; c.textAlign = "center"; c.fillText("STAGING", 200, 124); }), transparent: true, depthWrite: false })); m.rotation.x = -Math.PI / 2; m.position.set((F.x0 + F.x1) / 2, .007, (F.z0 + F.z1) / 2); m.renderOrder = 2; add(m); }
  st.s5.temp.forEach((t) => { const b = builder(); b.bx("x", .45, .3, .35, 0, .15, 0, CARTON); b.bx("x", .46, .01, .06, 0, .3, 0, 0xd6b383); const grp = meshes(geoms(b)); grp.position.set(wx(t.x), 0, wz(t.y)); grp.rotation.y = (hash(t.x + "" + t.y) % 20) / 30 - .3; add(grp); });
};
Scene.prototype.drawMarks = function (st, o) {
  const g = this.gMark; while (g.children.length) g.remove(g.children[0]);
  const lv = FS.LEVELS[st.level]; const spr = (kind, x, y, z, s, ab) => { const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: texMarker(kind), depthTest: false, transparent: true })); m.scale.set(s, s, 1); m.position.set(x, y, z); m.renderOrder = 7; if (ab) m.userData.ab = ab; g.add(m); return m; };
  E.abnList(st).forEach((a) => { const A_ = FS.ABN[a]; const found = st.s3.found[a]; const r = st.s3.resp[a]; const sp = FS.SPOTS.find((s) => s.ab === a); const P = sp ? spotPos(sp) : { x: wx(A_.x), y: .5, z: wz(A_.y) };
    const y0 = P.y + (P.dir === "up" ? .5 : .32), z0 = P.z + (P.dir === "up" ? 0 : .12);
    if (found) { const done = r && r.ok; const m = spr(done ? "done" : A_.crit ? "crit" : "amber", P.x, y0, z0, .3, a); m.userData.open = !done; if (done) { const t = new THREE.Sprite(new THREE.SpriteMaterial({ map: texTag("red"), depthTest: false, transparent: true })); t.scale.set(.2, .12, 1); t.position.set(P.x + .16, y0 - .12, z0); t.renderOrder = 7; g.add(t); } }
    else if (lv.markers && o.hints !== false && sp) spr("hint", P.x, y0 - .05, z0, .34); });
  Object.keys(st.s3.iso).forEach((z) => { if (!st.s3.iso[z]) return; const p = z === "m01" ? [DX + .26, 1.0, DZ + .16] : [.85, .85, 2.43]; const m = new THREE.Mesh(new THREE.PlaneGeometry(.14, .2), lblMat(canvasTex("lock", 140, 200, (c) => { c.fillStyle = "#d6392b"; c.fillRect(0, 0, 140, 200); c.strokeStyle = "#fff"; c.lineWidth = 6; c.strokeRect(4, 4, 132, 192); c.fillStyle = "#fff"; c.font = "700 28px Arial"; c.textAlign = "center"; c.fillText("LOCKED", 70, 120); c.fillText("OUT", 70, 156); c.strokeStyle = "#c9ced1"; c.lineWidth = 8; c.beginPath(); c.arc(70, 54, 26, Math.PI, 0); c.stroke(); }))); m.position.set(p[0], p[1], p[2]); g.add(m); });
};

/* highlights */
Scene.prototype.setHot = function (opts) {
  if (!this.ok) return; opts = opts || {}; Object.keys(this.hotMesh).forEach((k) => { this.hotMesh[k].visible = false; }); this.hotOn = {};
  (opts.locs || []).forEach((k) => { const m = this.hotMesh[k.id]; if (!m) return; m.visible = true; this.hotOn[k.id] = 1; m.material.color.set(k.ok == null ? 0xe0c786 : k.ok ? 0x3fa76b : 0xe0705a); m.material.opacity = k.ok == null ? .2 : .26; });
  this.cleanMode = !!opts.clean; this.need = true; this.kick();
};
Scene.prototype.select = function (id) { this.sel = id; Object.keys(this.itemObj).forEach((k) => { const o = this.itemObj[k]; const sel = k === id; o.selOn = sel; }); this.refreshSel(); };
Scene.prototype.refreshSel = function () { Object.keys(this.itemObj).forEach((k) => { const o = this.itemObj[k]; const st = this.st && this.st.items[k]; const pend = st && ((st.flag === "wrong") || (!!st.pend && !st.final)); o.flagBox.visible = !!o.selOn || !!pend; if (o.selOn) o.flagBox.material.color.set(0xe0c786); else if (st && st.flag === "wrong") o.flagBox.material.color.set(0xf2a33a); else o.flagBox.material.color.set(0x7fb2ff); }); this.need = true; this.kick(); };

/* picking and dragging */
Scene.prototype.ray = function (ev) { const r = this.canvas.getBoundingClientRect(); const x = (ev.clientX - r.left) / r.width * 2 - 1, y = -((ev.clientY - r.top) / r.height) * 2 + 1; this.applyCamera(); this.camera.updateMatrixWorld(); this.raycaster.setFromCamera({ x, y }, this.camera); return this.raycaster; };
Scene.prototype.pick = function (ev) {
  if (!this.ok) return {}; const rc = this.ray(ev); const out = {};
  const first = (objs, key) => { const h = rc.intersectObjects(objs, false); for (const x of h) { if (x.object.userData[key] && (x.object.visible !== false || key === "id")) return x; } return null; };
  const its = []; Object.keys(this.itemObj).forEach((k) => { if (this.dragId === k) return; this.itemObj[k].inner.traverse((c) => { if (c.isMesh && c.userData.id) its.push(c); }); });
  const hi = rc.intersectObjects(its, false)[0]; if (hi) out.item = hi.object.userData.id;
  const sp = []; Object.keys(this.spotObj).forEach((k) => { const s = this.spotObj[k]; if (!s.clean) sp.push(s.hit); }); const hs = rc.intersectObjects(sp, false)[0]; if (hs) out.spot = hs.object.userData.spot;
  const ab = []; this.gMark.children.forEach((c) => { if (c.userData.ab) ab.push(c); }); const ha = rc.intersectObjects(ab, false)[0]; if (ha) out.ab = ha.object.userData.ab;
  const hb = []; Object.keys(this.hotOn).forEach((k) => hb.push(this.hotMesh[k])); const hl = rc.intersectObjects(hb, false)[0]; if (hl) out.loc = hl.object.userData.loc;
  return out;
};
Scene.prototype.dragStart = function (id) { const o = this.itemObj[id]; if (!o) return; this.dragId = id; o.drag = true; const wp = new THREE.Vector3(); o.grp.getWorldPosition(wp); this.dragPlane = new THREE.Plane(); const n = new THREE.Vector3(); this.camera.getWorldDirection(n); this.dragPlane.setFromNormalAndCoplanarPoint(n.negate(), wp); o.inner.rotation.set(0, 0, 0); this.need = true; this.kick(); };
Scene.prototype.dragMove = function (ev) { const o = this.itemObj[this.dragId]; if (!o) return; const rc = this.ray(ev); const p = new THREE.Vector3(); if (rc.ray.intersectPlane(this.dragPlane, p)) { p.x = Math.max(-3.8, Math.min(3.8, p.x)); p.y = Math.max(.05, Math.min(3.0, p.y)); p.z = Math.max(0, Math.min(4.2, p.z)); o.grp.position.copy(p); o.tgtDrag = true; } this.need = true; this.kick(); };
Scene.prototype.dragEnd = function (ev) { const id = this.dragId; const res = this.pick(ev); const o = this.itemObj[id]; if (o) o.drag = false; this.dragId = null; this.need = true; this.kick(); return res; };
Scene.prototype.dragCancel = function () { const o = this.itemObj[this.dragId]; if (o) o.drag = false; this.dragId = null; this.need = true; this.kick(); };
Scene.prototype.screenOf = function (kind, id) {
  this.applyCamera(); this.camera.updateMatrixWorld(); const v = new THREE.Vector3();
  if (kind === "item") { const o = this.itemObj[id]; if (!o) return null; o.grp.updateMatrixWorld(true); v.copy(o.inner.localToWorld(itemBox(E.def(id).g).getCenter(new THREE.Vector3()))); }
  else if (kind === "spot") { const o = this.spotObj[id]; if (!o) return null; v.copy(o.hit.position); }
  else if (kind === "loc") { const m = this.hotMesh[id]; if (!m) return null; v.copy(m.position); }
  else if (kind === "ab") { const c = this.gMark.children.find((x) => x.userData.ab === id); if (!c) return null; v.copy(c.position); }
  v.project(this.camera); const r = this.canvas.getBoundingClientRect(); return { x: r.left + (v.x + 1) / 2 * r.width, y: r.top + (1 - v.y) / 2 * r.height };
};
Scene.prototype.hover = function (ev) {
  const p = this.pick(ev); const st = this.st; let cur = "", title = "";
  if (p.ab) { cur = "pointer"; title = FS.ABN[p.ab].name; } else if (p.spot && this.cleanMode) { cur = "pointer"; title = "Dirt: click to clean"; } else if (p.loc) { cur = "pointer"; title = FS.LOCS[p.loc].name; } else if (p.item) { cur = "pointer"; title = E.def(p.item).name; }
  this.canvas.style.cursor = cur; this.canvas.title = title;
};

/* render loop */
Scene.prototype.kick = function () { if (this.raf || !this.ok) return; this.raf = requestAnimationFrame((t) => { this.raf = 0; this.tick(t); }); };
Scene.prototype.tick = function (t) {
  if (!this.ok || !this.onScreen || document.hidden || !this.host.isConnected || !this.host.getClientRects().length) return;
  if (this.coarse && this.last && performance.now() - this.last < 30) { this.kick(); return; }
  const now = performance.now(); const dt = Math.min(.1, (now - (this.last || now)) / 1000 || .016); this.last = now; let busy = false;
  if (this.camTo) { const c = this.camTo; let p = Math.min(1, (now - c.t0) / c.dur); const e = p * p * (3 - 2 * p); this.cam.p.lerpVectors(c.from.p, c.to.p, e); this.cam.t.lerpVectors(c.from.t, c.to.t, e); this.cam.fov = this.cam.fov + (c.to.fov - this.cam.fov) * e; if (p >= 1) this.camTo = null; else busy = true; }
  const k = 1 - Math.exp(-dt * 6.5);
  Object.keys(this.itemObj).forEach((id) => { const o = this.itemObj[id]; if (!o.tgt || o.drag) return; const g = o.grp.position, T = o.tgt; const dx = T.x - g.x, dy = T.y - g.y, dz = T.z - g.z;
    if (Math.abs(dx) + Math.abs(dy) + Math.abs(dz) > .002) { const lift = Math.min(.25, Math.hypot(dx, dz) * .3); g.x += dx * k; g.z += dz * k; g.y += dy * k + (Math.hypot(dx, dz) > .05 ? lift * dt * 2 : 0); if (Math.abs(dx) + Math.abs(dy) + Math.abs(dz) < .004) g.set(T.x, T.y, T.z); busy = true; }
    const dr = T.ry - o.cur.ry; if (Math.abs(dr) > .002) { o.cur.ry += dr * k; busy = true; } else o.cur.ry = T.ry;
    const tx = T.hang ? Math.PI / 2 : 0; const cx = o.inner.rotation.x; if (Math.abs(tx - cx) > .002) { o.inner.rotation.x += (tx - cx) * k; busy = true; } else o.inner.rotation.x = tx; o.inner.rotation.y = o.cur.ry; });
  Object.keys(this.spotObj).forEach((id) => { const s = this.spotObj[id]; const to = s.clean ? 0 : 1; if (Math.abs(s.op - to) > .01) { s.op += (to - s.op) * (1 - Math.exp(-dt * 4)); s.mesh.material.opacity = s.op; s.mesh.visible = true; busy = true; } else { s.op = to; s.mesh.material.opacity = to; s.mesh.visible = !s.clean; } });
  if (this.grimeTo != null) { const m = this.grime.material, d = this.grimeTo - m.opacity; if (Math.abs(d) > .005) { m.opacity += d * (1 - Math.exp(-dt * 3)); busy = true; } else m.opacity = this.grimeTo; }
  if (this.dragId) busy = busy || false;
  if (this.fleet && this.motionOK && this.opt.animate !== false) { this.fleet.update(dt); busy = true; }
  this.render(); if (busy) { this.raf = requestAnimationFrame((tt) => { this.raf = 0; this.tick(tt); }); }
};
Scene.prototype.render = function () {
  const cv = this.canvas, host = this.host; const w = Math.max(160, Math.round(host.clientWidth || cv.clientWidth || 800)); const h = Math.round(w * 720 / 1200);
  const dpr = Math.min(window.devicePixelRatio || 1, this.coarse ? 1.15 : 1.4); const pw = Math.round(w * dpr), ph = Math.round(h * dpr);
  const r = this.sh.r; if (cv.width !== pw || cv.height !== ph) { cv.width = pw; cv.height = ph; }
  r.setPixelRatio(1); r.setSize(pw, ph, false); this.camera.aspect = pw / ph; this.applyCamera(); r.render(this.scene, this.camera);
  this.ctx.drawImage(r.domElement, 0, 0, pw, ph); this.need = false;
};
Scene.prototype.renderNow = function () { if (this.ok) this.render(); };
Scene.prototype.destroy = function () { cancelAnimationFrame(this.raf); this.raf = 0; if (this.ro) this.ro.disconnect(); if (this.io) this.io.disconnect(); if(this.onVisibility) document.removeEventListener("visibilitychange", this.onVisibility); this.ok = false; this.host.innerHTML = ""; };
FS.Scene = Scene; document.dispatchEvent(new Event("fs-scene-ready"));
