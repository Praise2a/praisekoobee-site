/* Jidoka game: the 3D juice bottling plant. three.js (MIT, vendored). Every model and texture is built here from basic shapes. */
import * as THREE from "three";
import { freeFrame, watchPanels } from "/lean-games/lg-free.js?v=leanqa1";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { applySky } from "/lean-games/lg-sky.js";
import { addDock } from "/lean-sensei/shared/ls3d-dock.js";
import { create as createFleet } from "/lean-games/vendor/fleet/lg-fleet.js";

const JGV = (window.JGV = {});
const SX = [-19, -8, 3, 14, 23];             // station x positions along the belt
const BELT_Y = 1.0, START = -26, END = 22.2, GAP = 1.0, SPEED = 1.5;
const PRESETS = {
  all:  { p: [3, 19, 47], t: [3, 2.5, -3] },
  s0:   { p: [-16, 6, 17], t: [-19, 1.6, 0] },
  s1:   { p: [-4, 6.5, 17], t: [-8, 1.8, -0.5] },
  s2:   { p: [6, 6, 16], t: [3, 1.7, -0.5] },
  s3:   { p: [16, 6, 16], t: [14, 1.6, -0.3] },
  s4:   { p: [26, 8, 16], t: [24, 1.5, 0] },
  board:{ p: [6, 8, 14], t: [6, 6.5, -17] },
  thumb:{ p: [12, 8.5, 28], t: [3, 3, -4] },
  top:  { p: [2, 50, 6], t: [2, 0, 0.01] }
};
const COL = { mango: 0xf2b632, juice: 0xf0a52e, orangeLabel: 0xe0561c, mangoLabel: 0x2f8f5a, cap: 0x2d6fb5, cardboard: 0xb8905a, steel: 0xb7bec4, dark: 0x2b3238 };
function tint(g, c) { const col = new THREE.Color(c), n = g.attributes.position.count, a = new Float32Array(n * 3); for (let i = 0; i < n; i++) { a[i * 3] = col.r; a[i * 3 + 1] = col.g; a[i * 3 + 2] = col.b; } g.setAttribute("color", new THREE.BufferAttribute(a, 3)); if (g.index === null) { /* ok */ } return g; }
function box(L, w, h, d, x, y, z, c) { L.push(tint(new THREE.BoxGeometry(w, h, d).translate(x, y, z), c)); }
function cyl(L, rt, rb, h, x, y, z, c, rx, rz, seg) { const g = new THREE.CylinderGeometry(rt, rb, h, seg || 18); if (rx) g.rotateX(rx); if (rz) g.rotateZ(rz); g.translate(x, y, z); L.push(tint(g, c)); }
function merged(L, mat) { const g = mergeGeometries(L.map((q) => q.index ? q.toNonIndexed() : q), false); const m = new THREE.Mesh(g, mat); m.castShadow = true; m.receiveShadow = true; return m; }
const MAT = {
  matte: new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.9 }),
  plastic: new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.45 }),
  metal: new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.3, metalness: 0.85 })
};
const matCache = {};
function mat(c, r, m, e, ei) { const k = [c, r, m, e, ei].join("|"); return matCache[k] || (matCache[k] = new THREE.MeshStandardMaterial({ color: c, roughness: r == null ? 0.6 : r, metalness: m || 0, emissive: e || 0, emissiveIntensity: ei == null ? 1 : ei })); }
function canvasTex(w, h, draw) { const c = document.createElement("canvas"); c.width = w; c.height = h; const g = c.getContext("2d"); draw(g, w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return { c, g, t }; }
function concrete(size, rep) {
  const o = canvasTex(size, size, (g) => {
    g.fillStyle = "#8f9192"; g.fillRect(0, 0, size, size);
    for (let i = 0; i < 700; i++) { const a = Math.random() * 0.05; g.fillStyle = Math.random() < 0.5 ? "rgba(0,0,0," + a + ")" : "rgba(255,255,255," + a + ")"; g.beginPath(); g.arc(Math.random() * size, Math.random() * size, 2 + Math.random() * 26, 0, 6.3); g.fill(); }
    const id = g.getImageData(0, 0, size, size), d = id.data; for (let i = 0; i < d.length; i += 4) { const n = (Math.random() - 0.5) * 12; d[i] += n; d[i + 1] += n; d[i + 2] += n; } g.putImageData(id, 0, 0);
    g.strokeStyle = "rgba(0,0,0,.28)"; g.lineWidth = 3; g.strokeRect(1, 1, size - 2, size - 2);
  });
  o.t.wrapS = o.t.wrapT = THREE.RepeatWrapping; o.t.repeat.set(rep[0], rep[1]); return o.t;
}
const ease = (u) => u * u * (3 - 2 * u), clamp01 = (u) => Math.max(0, Math.min(1, u));

JGV.create = function (canvas, stage, labelRoot) {
  let renderer;
  try { renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance" }); } catch (e) { return null; }
  const compact = stage.clientWidth < 900 || matchMedia("(pointer: coarse)").matches;
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const MAXPR = Math.min(window.devicePixelRatio || 1, compact ? 1.1 : 1.5); let pr = MAXPR; renderer.setPixelRatio(pr);
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap; renderer.shadowMap.autoUpdate = false;
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05; renderer.outputColorSpace = THREE.SRGBColorSpace;
  const scene = new THREE.Scene(); applySky(THREE, scene);
  const pm = new THREE.PMREMGenerator(renderer); scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture; scene.environmentIntensity = 0.5;
  const camera = new THREE.PerspectiveCamera(36, 1.7, 0.5, 400); camera.position.set(...PRESETS.all.p);
  const controls = new OrbitControls(camera, canvas); controls.target.set(...PRESETS.all.t); controls.enableDamping = true; controls.dampingFactor = 0.08;
  controls.maxPolarAngle = Math.PI * 0.49; controls.minDistance = 3; controls.maxDistance = 110; controls.screenSpacePanning = false;
  const clampT = { min: new THREE.Vector3(-34, 0, -18), max: new THREE.Vector3(34, 9, 18) };

  /* ---------- light ---------- */
  scene.add(new THREE.HemisphereLight(0xe8eefb, 0x4a443c, 1.1));
  const sun = new THREE.DirectionalLight(0xffe9cc, 2.3); sun.position.set(14, 40, 24); sun.target.position.set(0, 0, 0); sun.castShadow = true;
  sun.shadow.mapSize.set(compact ? 1024 : 1536, compact ? 1024 : 1536); const sc = sun.shadow.camera; sc.left = -38; sc.right = 38; sc.top = 24; sc.bottom = -24; sc.near = 5; sc.far = 110; sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.04;
  scene.add(sun, sun.target);

  /* ---------- hall ---------- */
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(140, 80), new THREE.MeshStandardMaterial({ map: concrete(1024, [28, 16]), roughness: 0.55, metalness: 0.06 }));
  floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; scene.add(floor);
  const S = [], MT = [], PL = [];
  box(S, 72, 12, 0.4, 0, 6, -19, 0xd4d7d9); box(S, 0.4, 12, 38, -36, 6, 0, 0xcfd2d4); box(S, 0.4, 12, 15, 36, 6, -11, 0xcfd2d4); box(S, 0.4, 12, 15, 36, 6, 11, 0xcfd2d4); box(S, 0.4, 7, 8, 36, 8.5, 0, 0xcfd2d4); box(S, 0.5, 0.3, 8.4, 36, 5.0, 0, 0xe0b020);
  box(S, 72, 1.0, 0.5, 0, 0.5, -18.9, 0x3d6f8f);                         // painted dado
  for (let i = 0; i < 7; i++) { const x = -36 + i * 12; box(MT, 0.5, 11.5, 0.5, x, 5.75, -18.6, 0x39424b); }
  box(MT, 72, 0.5, 0.4, 0, 11.4, -18.6, 0x39424b);
    const wins = []; for (let i = 0; i < 6; i++) box(wins, 8, 2.4, 0.1, -30 + i * 12, 9.3, -18.75, 0xffffff);
  scene.add(new THREE.Mesh(mergeGeometries(wins.map((g) => { g.deleteAttribute("color"); return g.index ? g.toNonIndexed() : g; })), new THREE.MeshBasicMaterial({ color: 0xcfe6ff })));
  const lamps = []; for (let i = 0; i < 9; i++) for (const z of [-12]) box(lamps, 3.2, 0.18, 0.7, -32 + i * 8, 10.6, z, 0xffffff);
  scene.add(new THREE.Mesh(mergeGeometries(lamps.map((g) => { g.deleteAttribute("color"); return g.index ? g.toNonIndexed() : g; })), new THREE.MeshBasicMaterial({ color: 0xfff3da })));
  // floor markings: yellow walkway edge, green safe route
  const mk = []; box(mk, 70, 0.02, 0.18, 0, 0.012, 4.4, 0xe9c32a); box(mk, 70, 0.02, 0.18, 0, 0.012, 7.4, 0xe9c32a); box(mk, 70, 0.02, 1.6, 0, 0.01, 5.9, 0x2f7d4d);
  for (let i = 0; i < 6; i++) box(mk, 0.18, 0.02, 3.1, -30 + i * 12, 0.012, 5.9, 0xffffff);
  // Repeated directional chevrons and clear station numbers orient players along the flow.
  for (let i=0;i<SX.length;i++) {
    const x=SX[i]+3.5; for (let k=0;k<2;k++) {
      const g=new THREE.BoxGeometry(.58,.018,.12);g.rotateY(k ? -.60 : .60);g.translate(x,.026,3.55+(k?-.16:.16));mk.push(tint(g,0xf1e8c9));
    }
  }
  scene.add(merged(mk, MAT.matte));
  SX.forEach((x,i)=>{
    const t=canvasTex(256,96,g=>{g.fillStyle="#26323b";g.fillRect(0,0,256,96);g.fillStyle="#dcb65b";g.fillRect(0,0,8,96);g.font="700 31px Arial";g.fillStyle="#f5f1e9";g.textAlign="center";g.fillText("0"+(i+1)+"  "+JG.STATIONS[i].short.toUpperCase(),132,59);});
    const tag=new THREE.Mesh(new THREE.PlaneGeometry(3.0,1.12),new THREE.MeshBasicMaterial({map:t.t}));tag.rotation.x=-Math.PI/2;tag.position.set(x,.035,3.38);scene.add(tag);
  });
  // back wall: racks with pallets, stainless tanks, pipes
  for (let r = 0; r < 4; r++) { const x = -32 + r * 7.5; for (let l = 0; l < 3; l++) { box(MT, 6.4, 0.18, 1.4, x, 0.2 + l * 1.9, -16.2, 0x2f6aa8); for (let p = 0; p < 3; p++) box(PL, 1.9, 1.35, 1.1, x - 2.0 + p * 2.0, 0.95 + l * 1.9, -16.2, p % 2 ? 0xb8905a : 0xc59d66); } for (const dx of [-3.1, 3.1]) box(MT, 0.18, 6, 1.4, x + dx, 3, -16.2, 0xd96a1d); }
  const tanks = []; for (let k = 0; k < 3; k++) { cyl(tanks, 1.7, 1.7, 5.6, -13 + k * 4.2, 3.4, -11, 0xc3cbd1, 0, 0, 28); cyl(tanks, 1.7, 0.2, 0.9, -13 + k * 4.2, 6.65, -11, 0xc3cbd1, 0, 0, 28); for (const a of [0.7, 2.4, 4.0, 5.6]) cyl(tanks, 0.08, 0.08, 2.0, -13 + k * 4.2 + Math.cos(a) * 1.8, 0.9, -11 + Math.sin(a) * 1.8, 0x8a9399); }
  scene.add(merged(tanks, MAT.metal));
  box(MT, 14, 0.22, 0.22, -10.5, 5.6, -11.6, 0x8a9399); box(MT, 0.22, 4.2, 0.22, -8, 3.6, -3.4, 0x8a9399); box(MT, 0.22, 0.22, 8, -8, 5.7, -7.4, 0x8a9399);
  scene.add(merged(S, MAT.matte), merged(MT, MAT.metal), merged(PL, MAT.matte));
  /* shipping dock in the east wall with a truck and loading forklift, and two people walking the front aisle */
  const dockY = addDock({ THREE, mergeGeometries }, { statics: scene }, { xEdge: 27.5, z: 0, label: "Shipping", logo: "SHIPPING", cab: 0x2f5d8c, ambientFirst: 10, ambientEvery: 55 });
  const walkers = createFleet(THREE, { scene, mergeGeometries, yardY: 0, reduced: window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches });
  walkers.addWalker({ pts: [[-30, 13.5], [-6, 13.5], [26, 13.5]], speed: 1.15, vest: 0xe0a410, phase: 0.2 }); walkers.addWalker({ pts: [[24, 15.5], [0, 15.5], [-28, 15.5]], speed: 1.0, vest: 0x2d8f9f, phase: 0.6 });

  /* ---------- the belt ---------- */
  const BL = []; const bl = END + 3 - (START - 1), bx = (START - 1 + END + 3) / 2;
  box(BL, bl, 0.12, 0.62, bx, BELT_Y - 0.08, 0, 0x2a2e31); box(BL, bl, 0.1, 0.08, bx, BELT_Y + 0.06, 0.34, 0xb7bec4); box(BL, bl, 0.1, 0.08, bx, BELT_Y + 0.06, -0.34, 0xb7bec4);
  for (let x = START; x <= END + 2; x += 3) { box(BL, 0.12, BELT_Y - 0.14, 0.12, x, (BELT_Y - 0.14) / 2, 0.3, 0xb7bec4); box(BL, 0.12, BELT_Y - 0.14, 0.12, x, (BELT_Y - 0.14) / 2, -0.3, 0xb7bec4); box(BL, 0.12, 0.08, 0.7, x, 0.4, 0, 0xb7bec4); }
  scene.add(merged(BL, MAT.metal));
  const beltTex = canvasTex(64, 64, (g) => { g.fillStyle = "#26292b"; g.fillRect(0, 0, 64, 64); g.fillStyle = "#34383b"; for (let i = 0; i < 64; i += 8) g.fillRect(i, 0, 3, 64); });
  beltTex.t.wrapS = beltTex.t.wrapT = THREE.RepeatWrapping; beltTex.t.repeat.set(bl * 2, 1);
  const beltTop = new THREE.Mesh(new THREE.PlaneGeometry(bl, 0.5), new THREE.MeshStandardMaterial({ map: beltTex.t, roughness: 0.85 })); beltTop.rotation.x = -Math.PI / 2; beltTop.position.set(bx, BELT_Y - 0.015, 0); beltTop.receiveShadow = true; scene.add(beltTop);

  /* ---------- machines ---------- */
  const M = [], MP = [];
  // 0: unscrambler and rinser
  { const x = SX[0]; box(M, 3.4, 1.7, 2.4, x - 2.4, 0.85, -2.2, 0x8a9fb0); cyl(M, 1.3, 1.1, 0.9, x - 2.4, 2.0, -2.2, 0xc3cbd1); box(MP, 3.4, 0.12, 1.6, x + 0.6, 2.7, -0.1, 0xd9dfe3); box(MP, 3.4, 1.7, 0.1, x + 0.6, 1.8, -0.9, 0x9fb7c9); box(MP, 0.1, 1.7, 1.6, x - 1.1, 1.8, -0.1, 0x9fb7c9); box(MP, 0.1, 1.7, 1.6, x + 2.3, 1.8, -0.1, 0x9fb7c9); for (let i = 0; i < 4; i++) cyl(M, 0.06, 0.06, 0.7, x - 0.2 + i * 0.9, 2.3, 0, 0x8a9399); box(M, 1.1, 2.0, 0.7, x + 3.4, 1.0, -1.8, 0x2f6aa8); }
  // 2: capper
  { const x = SX[2]; box(M, 2.8, 3.6, 1.8, x, 1.8, -2.2, 0x4a6a86); box(M, 2.2, 0.5, 1.6, x, 3.8, -2.2, 0x35506a); box(M, 3.1, 0.18, 1.7, x, 3.1, -1.0, 0x35506a); box(MP, 2.4, 0.9, 0.12, x, 2.4, -1.2, 0x9fb7c9); for (let i = 0; i < 4; i++) { cyl(M, 0.22, 0.22, 0.38, x - 0.9 + i * 0.6, 2.8, 0, 0xb7bec4); cyl(M, 0.1, 0.1, 0.9, x - 0.9 + i * 0.6, 3.3, 0, 0x8a9399); } cyl(M, 0.9, 0.9, 0.8, x - 2.6, 4.1, -2.6, 0xc3cbd1); box(M, 2.4, 0.18, 0.5, x - 1.4, 3.6, -1.7, 0xb7bec4); }
  // 4: case packer
  { const x = SX[4]; box(M, 3.4, 0.4, 3.2, x, 0.2, -1.6, 0x39424b); for (const dx of [-1.6, 1.6]) for (const dz of [-3, 0]) box(M, 0.3, 4.4, 0.3, x + dx, 2.2, dz, 0xd96a1d); box(M, 3.5, 0.3, 3.3, x, 4.5, -1.5, 0xd96a1d); box(M, 0.7, 0.4, 0.7, x, 4.05, -0.4, 0x39424b); cyl(M, 0.1, 0.1, 2.6, x, 2.7, -0.4, 0xb7bec4); box(M, 1.6, 0.25, 1.2, x, 1.4, -0.4, 0x39424b); box(M, 5, 0.22, 1.1, x + 3.8, 0.9, 1.4, 0x2a2e31); for (let i = 0; i < 6; i++) cyl(M, 0.1, 0.1, 1.15, x + 1.6 + i * 0.8, 1.01, 1.4, 0xb7bec4, 0, Math.PI / 2); }
  // pallet
  box(MP, 1.6, 0.14, 1.2, 29.2, 0.07, 2.2, 0xc59d66); box(MP, 1.6, 0.08, 1.2, 29.2, 0.55, 2.2, 0xc59d66);
  scene.add(merged(M, MAT.metal), merged(MP, MAT.plastic));
  // 1: filler carousel (rotates) and heads
  const filler = new THREE.Group(); filler.position.set(SX[1], 0, -1.1); scene.add(filler);
  { const L = []; box(L, 4.2, 0.4, 3.6, 0, 0.2, 0.2, 0x39424b); cyl(L, 1.6, 1.6, 1.6, 0, 1.4, 0, 0xc3cbd1, 0, 0, 36); cyl(L, 1.75, 1.75, 0.25, 0, 2.3, 0, 0xb7bec4, 0, 0, 36); cyl(L, 0.4, 0.4, 1.4, 0, 3.1, 0, 0xb7bec4); filler.add(merged(L, MAT.metal)); }
  const rot = new THREE.Group(); rot.position.set(0, 2.45, 0); filler.add(rot);
  const nozzles = [];
  { const L = []; cyl(L, 1.55, 1.55, 0.2, 0, 0, 0, 0xaab3ba, 0, 0, 36); rot.add(merged(L, MAT.metal));
    for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2, g = new THREE.Group(); g.position.set(Math.cos(a) * 1.35, 0, Math.sin(a) * 1.35); const n = []; cyl(n, 0.07, 0.07, 0.4, 0, -0.3, 0, 0xd9dfe3); cyl(n, 0.1, 0.05, 0.16, 0, -0.55, 0, 0x8a9399); g.add(merged(n, MAT.metal)); const ring = new THREE.Mesh(new THREE.TorusGeometry(0.15, 0.04, 8, 16), new THREE.MeshStandardMaterial({ color: 0xd94a2b, emissive: 0xd94a2b, emissiveIntensity: 0 })); ring.rotation.x = Math.PI / 2; ring.position.y = -0.2; ring.visible = false; g.add(ring); nozzles.push({ g, ring }); rot.add(g); } }
  // 3: labeller with the reel
  const reelMat = new THREE.MeshStandardMaterial({ color: COL.mangoLabel, roughness: 0.55 }); let reel;
  { const x = SX[3]; const L = []; box(L, 3.0, 2.6, 1.8, x, 1.3, -2.2, 0x6a7681); box(L, 2.6, 0.5, 1.6, x, 2.85, -2.2, 0x56626c); box(L, 1.0, 1.4, 0.8, x + 0.4, 1.7, -1.0, 0x56626c); cyl(L, 0.12, 0.12, 0.9, x - 0.4, 2.1, -1.1, 0xb7bec4, Math.PI / 2); scene.add(merged(L, MAT.metal));
    reel = new THREE.Mesh(new THREE.CylinderGeometry(0.8, 0.8, 0.28, 32), reelMat); reel.rotation.x = Math.PI / 2; reel.position.set(x - 0.6, 3.0, -1.2); reel.castShadow = true; scene.add(reel);
    const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.34, 20), mat(0x39424b, 0.5, 0.8)); hub.rotation.x = Math.PI / 2; hub.position.copy(reel.position); scene.add(hub); }

  /* ---------- bottles (instanced) ---------- */
  const NB = 64;
  const glassProf = [[0.001, 0], [0.13, 0], [0.145, 0.03], [0.145, 0.36], [0.12, 0.46], [0.065, 0.52], [0.055, 0.62], [0.062, 0.62], [0.062, 0.6]].map((p) => new THREE.Vector2(p[0], p[1]));
  const glassMat = new THREE.MeshPhysicalMaterial({ color: 0xdfeef5, roughness: 0.06, metalness: 0, transparent: true, opacity: 0.32, depthWrite: false, side: THREE.DoubleSide, envMapIntensity: 1.4 });
  const glass = new THREE.InstancedMesh(new THREE.LatheGeometry(glassProf, 18), glassMat, NB);
  const juiceG = new THREE.CylinderGeometry(0.118, 0.118, 1, 16).translate(0, 0.5, 0);
  const juice = new THREE.InstancedMesh(juiceG, new THREE.MeshStandardMaterial({ roughness: 0.25 }), NB);
  const capG = new THREE.CylinderGeometry(0.068, 0.07, 0.07, 14).translate(0, 0.035, 0);
  const cap = new THREE.InstancedMesh(capG, new THREE.MeshStandardMaterial({ roughness: 0.45 }), NB);
  const labG = new THREE.CylinderGeometry(0.1475, 0.1475, 0.2, 18, 1, true).translate(0, 0.19, 0);
  const lab = new THREE.InstancedMesh(labG, new THREE.MeshStandardMaterial({ roughness: 0.6, side: THREE.DoubleSide }), NB);
  const ringM = new THREE.InstancedMesh(new THREE.TorusGeometry(0.1475, 0.007, 6, 24).rotateX(Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xffffff }), NB);
  const markM = new THREE.InstancedMesh(new THREE.ConeGeometry(0.1, 0.26, 10).rotateX(Math.PI), new THREE.MeshStandardMaterial({ color: 0xe0412f, emissive: 0xe0412f, emissiveIntensity: 0.9, roughness: 0.4 }), NB);
  [ringM, markM].forEach((m) => { m.frustumCulled = false; m.count = NB; scene.add(m); });
  [glass, juice, cap, lab].forEach((m) => { m.frustumCulled = false; m.count = NB; scene.add(m); });
  glass.renderOrder = 2; juice.castShadow = true; cap.castShadow = true; lab.castShadow = true;
  const B = []; for (let i = 0; i < NB; i++) B.push({ on: false, x: START, n: 0, fill: 0, juiceOn: false, capped: false, loose: false, labelled: false, wrongLabel: false });
  const dummy = new THREE.Object3D(), cJ = new THREE.Color(COL.juice), cCap = new THREE.Color(COL.cap), cL = new THREE.Color(COL.mangoLabel), cO = new THREE.Color(COL.orangeLabel), cC = new THREE.Color();
  let serial = 0, packed = 0;
  const K = 1.7;
  const hide = new THREE.Matrix4().makeScale(0, 0, 0);

  /* ---------- cartons on the pallet ---------- */
  const NC = 30; const cartons = new THREE.InstancedMesh(new THREE.BoxGeometry(0.5, 0.36, 0.38), new THREE.MeshStandardMaterial({ color: COL.cardboard, roughness: 0.85 }), NC); cartons.castShadow = true; cartons.count = NC; scene.add(cartons);
  function placeCartons(n) { for (let i = 0; i < NC; i++) { if (i < n) { const lay = Math.floor(i / 6), k = i % 6; dummy.position.set(28.75 + (k % 2) * 0.52, 0.72 + lay * 0.37, 1.85 + Math.floor(k / 2) * 0.4); dummy.rotation.set(0, 0, 0); dummy.scale.set(1, 1, 1); } else { dummy.position.set(0, -9, 0); dummy.scale.set(0, 0, 0); } dummy.updateMatrix(); cartons.setMatrixAt(i, dummy.matrix); } cartons.instanceMatrix.needsUpdate = true; }
  placeCartons(0);

  /* ---------- hold area (quarantine cage with crates) ---------- */
  const HX = 19, HZ = -9.8;
  { const L = [], Y = []; for (const dx of [-3, 3]) for (const dz of [-1.6, 1.6]) box(Y, 0.12, 2.2, 0.12, HX + dx, 1.1, HZ + dz, 0xe9c32a); box(Y, 6.2, 0.12, 0.12, HX, 2.2, HZ - 1.6, 0xd94a2b); box(Y, 6.2, 0.12, 0.12, HX, 2.2, HZ + 1.6, 0xd94a2b); box(Y, 0.12, 0.12, 3.2, HX - 3, 2.2, HZ, 0xd94a2b); box(Y, 0.12, 0.12, 3.2, HX + 3, 2.2, HZ, 0xd94a2b); box(L, 6.4, 0.08, 3.4, HX, 0.04, HZ, 0xe9c32a); scene.add(merged(Y, MAT.plastic), merged(L, MAT.matte)); }
  const NH = 36; const crates = new THREE.InstancedMesh(new THREE.BoxGeometry(0.9, 0.5, 0.6), new THREE.MeshStandardMaterial({ color: 0x2e78b7, roughness: 0.6 }), NH); crates.castShadow = true; crates.count = NH; scene.add(crates);
  function placeCrates(n) { for (let i = 0; i < NH; i++) { if (i < n) { const lay = Math.floor(i / 12), k = i % 12; dummy.position.set(HX - 2.4 + (k % 6) * 0.96, 0.33 + lay * 0.52, HZ - 0.5 + Math.floor(k / 6) * 0.9); dummy.scale.set(1, 1, 1); } else { dummy.position.set(0, -9, 0); dummy.scale.set(0, 0, 0); } dummy.rotation.set(0, 0, 0); dummy.updateMatrix(); crates.setMatrixAt(i, dummy.matrix); } crates.instanceMatrix.needsUpdate = true; }
  placeCrates(0);
  const holdSign = canvasTex(512, 128, (g, w, h) => { g.fillStyle = "#d94a2b"; g.fillRect(0, 0, w, h); g.fillStyle = "#fff"; g.font = "700 62px IBM Plex Sans, Arial, sans-serif"; g.textAlign = "center"; g.fillText("HOLD AREA", w / 2, 84); });
  const hs = new THREE.Mesh(new THREE.PlaneGeometry(3, 0.75), new THREE.MeshBasicMaterial({ map: holdSign.t })); hs.position.set(HX, 3.0, HZ + 1.7); scene.add(hs);

  /* ---------- Andon towers ---------- */
  const towers = [];
  SX.forEach((x, i) => { const tx = x + (i === 3 ? 1.9 : 1.6), tz = 2.2; const L = []; cyl(L, 0.06, 0.06, 2.6, tx, 1.3, tz, 0x8a9399); box(L, 0.4, 0.1, 0.4, tx, 0.05, tz, 0x39424b); scene.add(merged(L, MAT.metal)); const lampSet = [0xd94a2b, 0xf0b323, 0x35c27a].map((c, k) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.17, 0.26, 18), new THREE.MeshStandardMaterial({ color: c, roughness: 0.3, emissive: c, emissiveIntensity: 0 })); m.position.set(tx, 2.9 + k * 0.28, tz); scene.add(m); return m; }); towers.push({ x: tx, z: tz, lamps: lampSet }); /* lamp order: red, amber, green bottom to top */ const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 1.0, 6), mat(0xd94a2b)); cord.position.set(tx - 0.5, 2.3, tz); scene.add(cord); const pull = new THREE.Mesh(new THREE.SphereGeometry(0.1, 12, 10), mat(0xd94a2b, 0.4)); pull.position.set(tx - 0.5, 1.75, tz); scene.add(pull); });
  const gates = SX.map((x) => { const g = new THREE.Group(); const bar = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.12, 1.1), mat(0xd94a2b, 0.5, 0, 0xd94a2b, 0.5)); bar.position.y = 0.55; g.add(bar); const p1 = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.7, 0.1), mat(0xffffff, 0.5)); p1.position.set(0, 0.35, 0.55); const p2 = p1.clone(); p2.position.z = -0.55; g.add(p1, p2); g.position.set(x - 1.5, BELT_Y, 0); g.visible = false; scene.add(g); return g; });
  const sensors = SX.map((x) => { const g = new THREE.Group(); const hd = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.22, 0.5), mat(0x39424b, 0.4, 0.6)); hd.position.set(0, 1.5, 0); const post = new THREE.Mesh(new THREE.BoxGeometry(0.08, 1.5, 0.08), mat(0x8a9399, 0.4, 0.8)); post.position.set(0, 0.75, -0.55); const arm = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.08, 0.6), mat(0x8a9399, 0.4, 0.8)); arm.position.set(0, 1.5, -0.3); const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.07, 10, 8), new THREE.MeshStandardMaterial({ color: 0x35c27a, emissive: 0x35c27a, emissiveIntensity: 1.2 })); lamp.position.set(0, 1.64, 0); g.add(hd, post, arm, lamp); g.position.set(x + 0.6, BELT_Y, 0); g.visible = false; scene.add(g); return { g, lamp }; });
  /* ---------- Andon board on the back wall ---------- */
  const board = canvasTex(2048, 640, () => {}); const boardMesh = new THREE.Mesh(new THREE.PlaneGeometry(22, 6.9), new THREE.MeshBasicMaterial({ map: board.t })); boardMesh.position.set(6, 6.6, -18.2); scene.add(boardMesh);
  { const L = []; box(L, 22.4, 0.3, 0.3, 6, 10.2, -18.2, 0x1c2024); box(L, 22.4, 0.3, 0.3, 6, 3.0, -18.2, 0x1c2024); box(L, 0.3, 7.5, 0.3, -5.2, 6.6, -18.2, 0x1c2024); box(L, 0.3, 7.5, 0.3, 17.2, 6.6, -18.2, 0x1c2024); scene.add(merged(L, MAT.metal)); }
  const STEPS = ["DETECT", "STOP", "CORRECT", "PREVENT"];
  let boardInfo = { title: "HARBOUR JUICE  |  MANGO LINE 2  |  ANDON", clock: "06:00", step: 0, stage: "", status: ["g", "g", "g", "g", "g"], msg: "Running normally", made: 0, bad: 0 }, boardKey = "";
  const SCOL = { g: "#35c27a", a: "#f0b323", r: "#e0412f" };
  function drawBoard() {
    const key = JSON.stringify(boardInfo); if (key === boardKey) return; boardKey = key;
    const g = board.g, w = 2048, h = 640, I = boardInfo;
    g.fillStyle = "#0c1f2e"; g.fillRect(0, 0, w, h);
    g.fillStyle = "#1b2026"; g.fillRect(14, 14, w - 28, h - 28);
    g.fillStyle = "#89ede0"; g.font = "600 40px IBM Plex Sans, Arial, sans-serif"; g.textAlign = "left"; g.fillStyle = I.nojd ? "#e0705a" : "#89ede0"; g.fillText(I.title, 52, 76);
    g.fillStyle = "#f4efe6"; g.font = "700 76px IBM Plex Sans, Arial, sans-serif"; g.textAlign = "right"; g.fillText(I.clock, w - 52, 82);
    const names = ["RINSER", "FILLER", "CAPPER", "LABELLER", "PACKER"], tw = 360, gp = 36, x0 = 52;
    for (let i = 0; i < 5; i++) { const x = x0 + i * (tw + gp), c = SCOL[I.status[i]]; g.fillStyle = c; g.globalAlpha = I.status[i] === "g" ? 0.88 : 1; g.fillRect(x, 120, tw, 190); g.globalAlpha = 1; g.fillStyle = I.status[i] === "a" ? "#1a1a1a" : "#08130d"; g.font = "700 52px IBM Plex Sans, Arial, sans-serif"; g.textAlign = "center"; g.fillText(names[i], x + tw / 2, 200); g.font = "600 36px IBM Plex Sans, Arial, sans-serif"; g.fillText(I.status[i] === "g" ? "RUNNING" : I.status[i] === "a" ? "CHECK" : "STOPPED", x + tw / 2, 262); }
    g.textAlign = "left"; g.fillStyle = "#e4edf2"; g.font = "500 40px IBM Plex Sans, Arial, sans-serif"; g.fillText(I.msg, 52, 372);
    const sw = 470, sg = 40; for (let i = 0; i < 4; i++) { const x = 52 + i * (sw + sg), on = I.step === i + 1, past = I.step > i + 1; g.fillStyle = on ? "#89ede0" : past ? "#2c5a43" : "#262c32"; g.fillRect(x, 410, sw, 130); g.strokeStyle = on ? "#f0d99a" : "#3a424a"; g.lineWidth = 4; g.strokeRect(x, 410, sw, 130); g.fillStyle = on ? "#06302c" : past ? "#bfe8cf" : "#8e877d"; g.textAlign = "left"; g.font = "700 36px IBM Plex Sans, Arial, sans-serif"; g.fillText("STEP " + (i + 1), x + 24, 458); g.font = "700 56px IBM Plex Sans, Arial, sans-serif"; g.fillText(STEPS[i], x + 24, 516); }
    g.fillStyle = "#a8bccb"; g.font = "500 34px IBM Plex Sans, Arial, sans-serif"; g.textAlign = "left"; g.fillText("Bottles made: " + I.made.toLocaleString("en-US") + "     Bad so far: " + I.bad.toLocaleString("en-US"), 52, 592);
    board.t.needsUpdate = true;
  }
  /* ---------- people ---------- */
  const people = [];
  function person(vest, x, z, ry) { const grp = new THREE.Group(); const L = []; box(L, 0.2, 0.8, 0.22, -0.13, 0.4, 0, 0x2a3138); box(L, 0.2, 0.8, 0.22, 0.13, 0.4, 0, 0x2a3138); box(L, 0.52, 0.66, 0.3, 0, 1.12, 0, 0x2c4a6b); box(L, 0.56, 0.5, 0.34, 0, 1.18, 0, vest); box(L, 0.12, 0.7, 0.14, -0.34, 1.1, 0, 0x2c4a6b); box(L, 0.12, 0.7, 0.14, 0.34, 1.1, 0, 0x2c4a6b); const body = merged(L, MAT.matte); grp.add(body);
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.16, 14, 12), mat(0xc79a76, 0.7)); head.position.y = 1.7; head.castShadow = true; grp.add(head);
    const hat = new THREE.Mesh(new THREE.SphereGeometry(0.19, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2), mat(vest === 0xf0b323 ? 0xffffff : 0xf0b323, 0.4)); hat.position.y = 1.74; hat.castShadow = true; grp.add(hat);
    grp.position.set(x, 0, z); grp.rotation.y = ry; scene.add(grp); const p = { grp, home: new THREE.Vector3(x, 0, z), tgt: new THREE.Vector3(x, 0, z), ry }; people.push(p); return p; }
  const opR = person(0xf26b21, SX[0] + 1.2, 2.5, Math.PI), opF = person(0xf26b21, SX[1] + 1.0, 2.5, Math.PI), opL = person(0xf26b21, SX[3] + 0.3, 2.5, Math.PI), opP = person(0xf26b21, SX[4] - 2, 2.5, Math.PI), lead = person(0xf0b323, -2, 9, Math.PI * 0.9);
  lead.home.set(-2, 0, 9); lead.tgt.copy(lead.home);

  /* ---------- floor ring, picking ---------- */
  const ring = new THREE.Mesh(new THREE.RingGeometry(2.6, 3.0, 40), new THREE.MeshBasicMaterial({ color: 0xf0d99a, transparent: true, opacity: 0.75, depthWrite: false })); ring.rotation.x = -Math.PI / 2; ring.position.y = 0.04; ring.visible = false; scene.add(ring);
  const picks = SX.map((x, i) => { const m = new THREE.Mesh(new THREE.BoxGeometry(i === 1 ? 4.4 : 3.6, 4.6, 5.2), new THREE.MeshBasicMaterial({ visible: false })); m.position.set(x, 2.3, -0.5); m.userData.st = i; scene.add(m); return m; });
  const ray = new THREE.Raycaster(), ptr = new THREE.Vector2(); let downAt = null;
  canvas.addEventListener("pointerdown", (e) => { downAt = { x: e.clientX, y: e.clientY }; });
  canvas.addEventListener("pointerup", (e) => { if (!downAt || Math.hypot(e.clientX - downAt.x, e.clientY - downAt.y) > 6) return; const r = canvas.getBoundingClientRect(); ptr.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1); ray.setFromCamera(ptr, camera); const hit = ray.intersectObjects(picks)[0]; if (hit && JGV.onPick) JGV.onPick(hit.object.userData.st); });
  canvas.style.cursor = "grab";

  /* ---------- labels ---------- */
  const v3 = new THREE.Vector3();
  function lbl(cls) { const d = document.createElement("div"); d.className = cls; labelRoot.appendChild(d); return d; }
  const stLbl = SX.map((x, i) => { const d = lbl("lf-lbl lf-tag lf-tag-n"); d.textContent = JG.STATIONS[i].name; return d; });
  const holdLbl = lbl("lf-lbl lf-tag lf-tag-n"); holdLbl.textContent = "Hold area";
  const tagLbl = lbl("lf-lbl lf-tag bad"); tagLbl.style.visibility = "hidden";
  let W = 1000, H = 600;
  function place(el, x, y, z) { v3.set(x, y, z).project(camera); if (v3.z > 1 || v3.z < -1 || Math.abs(v3.x) > 1.15 || Math.abs(v3.y) > 1.15) { el.style.visibility = "hidden"; return; } el.style.visibility = "visible"; el.style.transform = "translate(" + ((v3.x * 0.5 + 0.5) * W - el.offsetWidth / 2).toFixed(1) + "px," + ((-v3.y * 0.5 + 0.5) * H - el.offsetHeight - 4).toFixed(1) + "px)"; }
  function resize() { W = stage.clientWidth || 1000; H = stage.clientHeight || 600; renderer.setPixelRatio(pr); renderer.setSize(W, H, false); canvas.style.width = "100%"; canvas.style.height = "100%"; camera.aspect = W / H; camera.fov = W / H < 1 ? 62 : 36; camera.updateProjectionMatrix(); freeFrame(camera, stage, W, H); renderer.shadowMap.needsUpdate = true; }
  resize(); watchPanels(stage, resize); if (camera.aspect < 1) { camera.position.set(3, 38, 56); controls.target.set(3, 0, 0); }
  if (window.ResizeObserver) new ResizeObserver(resize).observe(stage);
  let tween = null;
  function goto(name) { let p = PRESETS[name]; if (name === "all" && camera.aspect < 1) p = { p: [3, 38, 56], t: [3, 0, 0] }; if (!p) return; if (reduced) { tween=null; camera.position.set(...p.p); controls.target.set(...p.t); controls.update(); return; } tween = { t: 0, p0: camera.position.clone(), t0: controls.target.clone(), p1: new THREE.Vector3(...p.p), t1: new THREE.Vector3(...p.t) }; }

  /* ---------- state from the game ---------- */
  JGV.detected = {};
  let crateCount = -1, bottlesDirty = true;
  const state = { visualPaused:false, checks: false, markers: false, fault: null, mode: "run", stopSt: -1, mango: true, hold: 0, leader: -1, highlight: -1, tag: null };
  JGV.set = function (o) {
    if (o.markers != null && o.markers !== state.markers) bottlesDirty=true;
    Object.assign(state, o);
    if (o.hold != null) { const n=Math.min(NH, Math.ceil(o.hold/40)); if(n!==crateCount){placeCrates(n); crateCount=n;} }
    if (o.board) { Object.assign(boardInfo, o.board); }
    if (o.mango != null) reelMat.color.setHex(o.mango ? COL.mangoLabel : COL.orangeLabel);
    if (o.highlight != null) { ring.visible = o.highlight >= 0; if (o.highlight >= 0) ring.position.x = SX[o.highlight]; }
    if (o.leader != null) { if (o.leader >= 0) lead.tgt.set(SX[o.leader] - 0.8, 0, 3.6); else lead.tgt.copy(lead.home); }
  };
  JGV.goto = goto; JGV.state = state;
  JGV.reset = function () { bottlesDirty=true; B.forEach((b) => { b.on = false; b.filled=b.capDone=b.labDone=b.capped=b.loose=b.labelled=b.wrong=b.juiceOn=false; b.fill=0; }); serial = 0; packed = 0; placeCartons(0); for (let x = START + 14, i = 0; x < END - 2 && i < NB; x += GAP, i++) { const b = B[i]; b.on = true; b.x = x; b.n = serial++; applyStages(b, true); } };
  function applyStages(b, init) {
    const st = state.fault;
    b.juiceOn = b.x >= SX[1] - 0.2; if (b.juiceOn && !b.filled) { b.filled = true; b.fill = (st && st.kind === "fill" && st.active && b.n % 6 === 2) ? 0.58 : 0.93; }
    if (b.x >= SX[2] - 0.2 && !b.capDone) { b.capDone = true; b.capped = true; b.loose = !!(st && st.kind === "cap" && st.active && b.n % 2 === 1); }
    if (b.x >= SX[3] + 0.1 && !b.labDone) { b.labDone = true; b.labelled = true; b.wrong = !!(st && st.kind === "label" && st.active) || !state.mango; }
  }
  function simBottles(dt) {
    const mode = state.mode, ss = state.stopSt;
    // order front to back: higher x first
    const act = B.filter((b) => b.on).sort((a, b) => b.x - a.x); let ahead = null;
    for (const b of act) {
      let lim = ahead ? ahead.x - GAP : 1e9, allow = SPEED * dt;
      if (mode === "plant") allow = 0;
      else if (mode === "station" && ss >= 0) { if (b.x < SX[ss] - 1.1) lim = Math.min(lim, SX[ss] - 1.1); else if (b.x < SX[ss] + 1.0) allow = 0; }
      if (mode === "plant") lim = b.x;
      const nx = Math.min(b.x + allow, Math.max(b.x, lim)); b.mv = nx - b.x > 1e-4; b.x = nx;
      applyStages(b);
      ahead = b;
    }
    // consume at the end
    for (const b of act) if (b.x >= END) { b.on = false; b.filled = b.capDone = b.labDone = false; packed++; JGV.packed = packed; if (packed % 12 === 0) placeCartons((packed / 12) % (NC + 1)); }
    // spawn
    const last = act.filter((b) => b.on).reduce((m, b) => Math.min(m, b.x), 1e9);
    if (mode !== "plant" && !(mode === "station" && ss === 0) && last > START + GAP) { const f = B.find((b) => !b.on); if (f) { f.on = true; f.x = START; f.n = serial++; f.filled = f.capDone = f.labDone = false; f.juiceOn = f.capped = f.loose = f.labelled = f.wrong = false; f.fill = 0; } }
  }
  function drawBottles() {
    B.forEach((b, i) => {
      if (!b.on) { ringM.setMatrixAt(i, hide); markM.setMatrixAt(i, hide); glass.setMatrixAt(i, hide); juice.setMatrixAt(i, hide); cap.setMatrixAt(i, hide); lab.setMatrixAt(i, hide); return; }
      dummy.position.set(b.x, BELT_Y, 0); dummy.rotation.set(0, 0, 0); dummy.scale.set(K, K, K); dummy.updateMatrix(); glass.setMatrixAt(i, dummy.matrix);
      const bad = (b.filled && b.fill < 0.8) || b.loose || (b.labelled && b.wrong);
      if (b.juiceOn) { dummy.position.set(b.x, BELT_Y + (0.02 + 0.4 * 0.93) * K, 0); dummy.rotation.set(0, 0, 0); dummy.scale.set(K, K, K); dummy.updateMatrix(); ringM.setMatrixAt(i, dummy.matrix); } else ringM.setMatrixAt(i, hide);
      if (bad && state.markers) { dummy.position.set(b.x, BELT_Y + 1.5 * K * 0.62 + 0.15 * Math.sin(performance.now() / 200 + i), 0); dummy.rotation.set(0, 0, 0); dummy.scale.set(1, 1, 1); dummy.updateMatrix(); markM.setMatrixAt(i, dummy.matrix); } else markM.setMatrixAt(i, hide);
      if (b.juiceOn) { dummy.position.set(b.x, BELT_Y + 0.02 * K, 0); dummy.scale.set(K, K * 0.4 * b.fill, K); dummy.updateMatrix(); juice.setMatrixAt(i, dummy.matrix); juice.setColorAt(i, cJ); } else juice.setMatrixAt(i, hide);
      if (b.capped) { dummy.position.set(b.x, BELT_Y + (0.55 + (b.loose ? 0.035 : 0)) * K, 0); dummy.rotation.set(b.loose ? 0.45 : 0, 0, b.loose ? (b.n % 4 === 1 ? 0.3 : -0.3) : 0); dummy.scale.set(K, K, K); dummy.updateMatrix(); cap.setMatrixAt(i, dummy.matrix); cap.setColorAt(i, cCap); } else cap.setMatrixAt(i, hide);
      if (b.labelled) { dummy.position.set(b.x, BELT_Y + 0.05 * K, 0); dummy.rotation.set(0, 0, 0); dummy.scale.set(K, K, K); dummy.updateMatrix(); lab.setMatrixAt(i, dummy.matrix); lab.setColorAt(i, b.wrong ? cO : cL); } else lab.setMatrixAt(i, hide);
    });
    [glass, juice, cap, lab, ringM, markM].forEach((m) => { m.instanceMatrix.needsUpdate = true; if (m.instanceColor) m.instanceColor.needsUpdate = true; });
  }
  JGV.reset();

  /* ---------- frame ---------- */
  let clockT = performance.now(), frames = 0, acc = 0, shadowTick = 0, rotA = 0;
  function frame(dtOverride) {
    const now = performance.now(), elapsed=(now-clockT)/1000; if(dtOverride==null && compact && elapsed<1/32)return; const dt = dtOverride != null ? dtOverride : Math.min(0.1, elapsed); clockT = now; const tt = now / 1000;
    if (dtOverride == null) { frames++; acc += elapsed; if (acc > 1.5) { const fps = frames / acc; JGV.fps = fps; if (fps < 24 && pr > 0.7) { pr = Math.max(0.7, pr * 0.85); resize(); } else if (fps > (compact ? 29 : 52) && pr < MAXPR) { pr = Math.min(MAXPR, pr * 1.1); resize(); } frames = 0; acc = 0; } }
    if (tween) { tween.t = Math.min(1, tween.t + dt / 1.2); const k = ease(tween.t); camera.position.lerpVectors(tween.p0, tween.p1, k); controls.target.lerpVectors(tween.t0, tween.t1, k); if (tween.t >= 1) tween = null; }
    controls.target.clamp(clampT.min, clampT.max); controls.update();
    const f = state.fault, mode = state.mode, stopped = (i) => mode === "plant" || (mode === "station" && state.stopSt === i);
    const animDt = state.visualPaused ? 0 : dt;
    if (!state.visualPaused) { simBottles(animDt); drawBottles(); } else if (bottlesDirty) { drawBottles(); } bottlesDirty=false;
    const moving = (i) => B.some((b) => b.on && b.mv && Math.abs(b.x - SX[i]) < 2.2);
    rotA += (moving(1) ? animDt * 0.9 : 0); rot.rotation.y = rotA;
    nozzles.forEach((n, i) => { const on = f && f.kind === "fill" && f.active && i === 2; n.ring.visible = on; n.ring.material.emissiveIntensity = on ? 0.6 + 0.4 * Math.sin(tt * 6) : 0; });
    reel.rotation.y += moving(3) ? animDt * 1.4 : 0;
    // towers
    towers.forEach((t, i) => { const st = boardInfo.status[i]; t.lamps[0].material.emissiveIntensity = st === "r" ? (reduced || Math.sin(tt * 7) > 0 ? 2.4 : 0.5) : 0.03; t.lamps[1].material.emissiveIntensity = st === "a" ? (reduced || Math.sin(tt * 4) > 0 ? 2.2 : 0.4) : 0.03; t.lamps[2].material.emissiveIntensity = st === "g" ? 1.5 : 0.03; });
    // people walk
    people.forEach((p) => { const d = tmpV.subVectors(p.tgt, p.grp.position); d.y = 0; const L = d.length(); if (L > 0.05) { const s = Math.min(L, dt * 2.6); d.normalize(); p.grp.position.addScaledVector(d, s); p.grp.rotation.y = Math.atan2(d.x, d.z); p.grp.children[0].rotation.z = Math.sin(tt * 12) * 0.03; p.grp.position.y = Math.abs(Math.sin(tt * 10)) * 0.04; } else { p.grp.position.y = 0; p.grp.rotation.y += (p.ry - p.grp.rotation.y) * Math.min(1, dt * 4); p.grp.rotation.y = p.ry; } });
    ring.material.opacity = reduced ? .75 : 0.45 + 0.3 * Math.sin(tt * 4);
    gates.forEach((g, i) => { g.visible = stopped(i); });
    if (state.checks && f && f.active && f.id != null && !JGV.detected[f.id] && mode === "run") { const hit = B.find((b) => b.on && b.x >= SX[f.st] + 0.45 && b.x < SX[f.st] + 1.0 && ((f.kind === "fill" && b.filled && b.fill < 0.8) || (f.kind === "cap" && b.loose) || (f.kind === "label" && b.labelled && b.wrong))); if (hit) JGV.detected[f.id] = true; }
    sensors.forEach((s, i) => { s.g.visible = state.checks; const bad = stopped(i) || (f && f.id != null && JGV.detected[f.id] && f.st === i && f.active); s.lamp.material.color.setHex(bad ? 0xe0412f : 0x35c27a); s.lamp.material.emissive.setHex(bad ? 0xe0412f : 0x35c27a); });
    drawBoard();
    stLbl.forEach((d, i) => place(d, SX[i], 3.9 + (i === 1 ? 1.2 : 0.4), -0.5));
    place(holdLbl, HX, 3.4, HZ);
    if (state.tag) { tagLbl.textContent = state.tag.text; tagLbl.style.visibility = "visible"; place(tagLbl, SX[state.tag.st], 5.6 + (state.tag.st === 1 ? 1.2 : 0), -0.5); } else tagLbl.style.visibility = "hidden";
    if (++shadowTick % (compact ? 5 : 3) === 0) renderer.shadowMap.needsUpdate = true;
    dockY.tick(animDt, true); walkers.update(animDt); renderer.render(scene, camera);
  }
  const tmpV = new THREE.Vector3();
  JGV.frame = frame;
  const still = /[?&]still=1/.test(location.search);
  function loop() { if (!document.hidden) frame(); requestAnimationFrame(loop); }
  if (!still) requestAnimationFrame(loop); else { for (let i = 0; i < 40; i++) frame(0.1); }
  JGV.ready = true; return JGV;
};
document.dispatchEvent(new Event("jgv-ready"));
