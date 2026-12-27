/* Heijunka Production Leveling Challenge: the 3D steel components plant.
   three.js (MIT, vendored). Every model and texture is built here from basic shapes.
   The view only draws a result that the engine has already computed. It never decides anything. */
import * as THREE from "three";
import { freeFrame, watchPanels } from "../../lg-free.js?v=leanqa1";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { applySky } from "/lean-games/lg-sky.js";
import { create as createFleet } from "/lean-games/vendor/fleet/lg-fleet.js";

const HJV = (window.HJV = {});
const WORK = ["cut", "form", "weld", "insp", "pack"];
const POS = { raw: [-28, -9], cut: [-17, -9], form: [-6, -9], weld: [5, -9], insp: [16, -9], pack: [16, 9], fg: [-6, 9], ship: [-26, 9] };
const NAMES = { raw: "1 Raw material", cut: "2 Cutting", form: "3 Forming", weld: "4 Welding", insp: "5 Inspection", pack: "6 Packaging", fg: "7 Finished goods", ship: "8 Shipping" };
const PC = [0x4aa3df, 0xe8b83a, 0xe5533d];
const PDIM = [[0.55, 0.45, 0.55], [0.8, 0.55, 0.7], [1.1, 0.7, 0.9]];
const PRESETS = {
  all: { p: [-1, 40, 33], t: [-1, 0, 2] },
  line: { p: [-4, 21, 22], t: [-4, 0, -7] },
  inventory: { p: [-8, 24, 32], t: [-8, 0, 7] },
  schedule: { p: [-9, 10, 14], t: [-9, 2.6, -1] },
  flow: { p: [-1, 72, 6], t: [-1, 0, 0] },
  yard: { p: [-52, 26, 56], t: [-26, 0, 24] }
};
const mats = {};
function mat(c, r, m, e, ei) { const k = [c, r, m, e, ei].join("|"); return mats[k] || (mats[k] = new THREE.MeshStandardMaterial({ color: c, roughness: r == null ? 0.6 : r, metalness: m || 0, emissive: e || 0, emissiveIntensity: ei || 0 })); }
function box(parent, w, h, d, x, y, z, m, cast) { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); o.position.set(x, y, z); if (cast !== false) { o.castShadow = true; o.receiveShadow = true; } parent.add(o); return o; }
function cyl(parent, r, h, x, y, z, m, seg) { const o = new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, seg || 14), m); o.position.set(x, y, z); o.castShadow = true; parent.add(o); return o; }
function tex(w, h, draw) { const c = document.createElement("canvas"); c.width = w; c.height = h; draw(c.getContext("2d"), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; }

HJV.POS = POS; HJV.NAMES = NAMES;
HJV.create = function (canvas, stage, labelRoot, opts) {
  opts = opts || {};
  let renderer;
  try { renderer = new THREE.WebGLRenderer({ canvas, antialias: !opts.lite, powerPreference: "high-performance" }); } catch (e) { return null; }
  const MAXPR = Math.min(window.devicePixelRatio || 1, opts.lite ? 1 : 1.5); let pr = MAXPR; renderer.setPixelRatio(pr);
  renderer.shadowMap.enabled = !opts.lite; renderer.shadowMap.type = THREE.PCFShadowMap; renderer.shadowMap.autoUpdate = false;
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05; renderer.outputColorSpace = THREE.SRGBColorSpace;
  const scene = new THREE.Scene(); applySky(THREE, scene);
  const pm = new THREE.PMREMGenerator(renderer); scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture; scene.environmentIntensity = 0.5;
  const camera = new THREE.PerspectiveCamera(34, 1.7, 0.5, 400); camera.position.set(...PRESETS.all.p);
  const controls = new OrbitControls(camera, canvas); controls.target.set(...PRESETS.all.t); controls.enableDamping = true; controls.dampingFactor = 0.08;
  controls.maxPolarAngle = Math.PI * 0.49; controls.minDistance = 5; controls.maxDistance = 120; controls.screenSpacePanning = false; controls.enablePan = true;
  const clampT = { min: new THREE.Vector3(-70, 0, -25), max: new THREE.Vector3(45, 8, 60) };
  scene.add(new THREE.HemisphereLight(0xe8eefb, 0x4a443c, 1.1));
  const sun = new THREE.DirectionalLight(0xffe9cc, 2.3); sun.position.set(16, 50, 30); sun.castShadow = !opts.lite; sun.shadow.mapSize.set(2048, 2048);
  const sc = sun.shadow.camera; sc.left = -50; sc.right = 50; sc.top = 30; sc.bottom = -30; sc.near = 5; sc.far = 140; sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.04; scene.add(sun, sun.target);

  /* ---------- floor, walls, routes ---------- */
  const floorT = tex(256, 256, (g, w, h) => { g.fillStyle = "#5d626a"; g.fillRect(0, 0, w, h); g.strokeStyle = "rgba(0,0,0,.14)"; g.lineWidth = 2; g.strokeRect(1, 1, w - 2, h - 2); });
  floorT.wrapS = floorT.wrapT = THREE.RepeatWrapping; floorT.repeat.set(30, 17);
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(100, 56), new THREE.MeshStandardMaterial({ map: floorT, roughness: 0.85 })); ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; scene.add(ground);
  const surround = new THREE.Mesh(new THREE.PlaneGeometry(400, 300), new THREE.MeshStandardMaterial({ color: 0x4d5258, roughness: 1 })); surround.rotation.x = -Math.PI / 2; surround.position.y = -0.05; scene.add(surround);
  [[0, -28.4, 100, 0.4], [-42.6, 28.4, 15.2, 0.4], [16.6, 28.4, 67.2, 0.4]].forEach((w) => box(scene, w[2], 3.2, w[3], w[0], 1.6, w[1], mat(0x3a424b, 0.9), false));   // the south wall has a gate for the trucks
  [-50.2, 50.2].forEach((x) => box(scene, 0.4, 3.2, 56, x, 1.6, 0, mat(0x3a424b, 0.9), false));
  const routeM = new THREE.MeshBasicMaterial({ color: 0xe8b83a, transparent: true, opacity: 0.55 });
  function route(x0, z0, x1, z1) { const L = Math.hypot(x1 - x0, z1 - z0), r = new THREE.Mesh(new THREE.BoxGeometry(L, 0.02, 0.18), routeM); r.position.set((x0 + x1) / 2, 0.03, (z0 + z1) / 2); r.rotation.y = -Math.atan2(z1 - z0, x1 - x0); scene.add(r); }
  const flowPts = [[-28, -9], [-17, -9], [-6, -9], [5, -9], [16, -9], [27, -9], [27, 9], [16, 9], [-6, 9], [-26, 9]];
  for (let i = 0; i < flowPts.length - 1; i++) route(flowPts[i][0], flowPts[i][1], flowPts[i + 1][0], flowPts[i + 1][1]);
  // roller conveyor between stations
  const rollM = mat(0x6d7782, 0.5, 0.6);
  function conveyor(x0, z0, x1, z1) { const L = Math.hypot(x1 - x0, z1 - z0), g = new THREE.Group(); box(g, L, 0.18, 0.9, 0, 0.62, 0, rollM); box(g, L, 0.5, 0.12, 0, 0.35, 0.45, mat(0x39424b, 0.5, 0.5)); box(g, L, 0.5, 0.12, 0, 0.35, -0.45, mat(0x39424b, 0.5, 0.5)); g.position.set((x0 + x1) / 2, 0, (z0 + z1) / 2); g.rotation.y = -Math.atan2(z1 - z0, x1 - x0); scene.add(g); }
  conveyor(-26, -9, -19, -9); conveyor(-15, -9, -8, -9); conveyor(-4, -9, 3, -9); conveyor(7, -9, 14, -9); conveyor(18, -9, 27, -9); conveyor(27, -9, 27, 9); conveyor(27, 9, 18, 9); conveyor(14, 9, -2, 9);
  // arrows on the floor (material flow view), animated
  const arrowM = new THREE.MeshBasicMaterial({ color: 0xf0d99a, transparent: true, opacity: 0.0, depthWrite: false, side: THREE.DoubleSide });
  const arrowShape = new THREE.Shape(); arrowShape.moveTo(1.0, 0); arrowShape.lineTo(0.2, 0.55); arrowShape.lineTo(0.2, 0.2); arrowShape.lineTo(-0.6, 0.2); arrowShape.lineTo(-0.6, -0.2); arrowShape.lineTo(0.2, -0.2); arrowShape.lineTo(0.2, -0.55); arrowShape.closePath();
  const arrowG = new THREE.ShapeGeometry(arrowShape), arrows = [];
  for (let i = 0; i < flowPts.length - 1; i++) { const [x0, z0] = flowPts[i], [x1, z1] = flowPts[i + 1], L = Math.hypot(x1 - x0, z1 - z0), n = Math.max(2, Math.round(L / 3.2)); for (let k = 0; k < n; k++) { const a = new THREE.Mesh(arrowG, arrowM); a.rotation.x = -Math.PI / 2; a.rotation.z = Math.atan2(z1 - z0, x1 - x0) * -1; a.userData = { x0, z0, x1, z1, u: (k + 0.5) / n }; scene.add(a); arrows.push(a); } }

  /* ---------- machines ---------- */
  const lamps = {}, parts = {}, hit = [];
  function tower(g, x, y, z, key) {
    const t = new THREE.Group(); cyl(t, 0.05, 1.4, 0, 0.7, 0, mat(0x39424b, 0.5, 0.6), 8);
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.2, 12, 10), new THREE.MeshStandardMaterial({ color: 0x333333, emissive: 0x333333, emissiveIntensity: 1 })); bulb.position.y = 1.55; t.add(bulb);
    t.position.set(x, y, z); g.add(t); lamps[key] = bulb;
  }
  function station(key, builder) { const g = new THREE.Group(); g.position.set(POS[key][0], 0, POS[key][1]); builder(g); scene.add(g); const pick = new THREE.Mesh(new THREE.BoxGeometry(5, 3, 5), new THREE.MeshBasicMaterial({ visible: false })); pick.position.y = 1.5; pick.userData.st = key; g.add(pick); hit.push(pick); return g; }
  const steel = mat(0x8e98a3, 0.35, 0.7), dark = mat(0x2d343c, 0.6, 0.4), blue = mat(0x2d5a8a, 0.5, 0.3), orange = mat(0xe0702a, 0.5, 0.2), yellow = mat(0xe8b83a, 0.55, 0.2), gray = mat(0x59636e, 0.6, 0.4);
  // raw material
  station("raw", (g) => {
    box(g, 6, 0.2, 4, 0, 0.1, 0, dark);
    for (let i = 0; i < 3; i++) { box(g, 0.2, 3, 0.2, -2.6 + i * 2.6, 1.6, -1.8, gray); box(g, 0.2, 3, 0.2, -2.6 + i * 2.6, 1.6, 1.8, gray); }
    for (let lv = 0; lv < 3; lv++) { box(g, 5.6, 0.12, 0.2, 0, 0.7 + lv * 1, -1.8, orange); box(g, 5.6, 0.12, 0.2, 0, 0.7 + lv * 1, 1.8, orange); for (let k = 0; k < 6; k++) cyl(g, 0.12, 5.2, -2.3 + k * 0.9, 0.9 + lv * 1, 0, steel, 10).rotation.z = Math.PI / 2 * 0 + Math.PI / 2; }
    cyl(g, 0.9, 0.8, 2.2, 0.5, 1.0, steel, 24); tower(g, -2.8, 0, 1.9, "raw");
  });
  // cutting: band saw
  station("cut", (g) => {
    box(g, 3.2, 0.9, 2.2, 0, 0.45, 0, blue); box(g, 2.2, 0.15, 1.4, 0, 0.98, 0, steel); box(g, 0.3, 2.4, 0.3, -1.1, 2.1, -0.7, dark); box(g, 0.3, 2.4, 0.3, 1.1, 2.1, -0.7, dark); box(g, 2.5, 0.3, 0.5, 0, 3.2, -0.7, dark);
    parts.cut = box(g, 0.05, 1.4, 0.5, 0, 1.9, 0.1, mat(0xd9dde1, 0.2, 0.9)); tower(g, 1.8, 0, 1.0, "cut");
  });
  // forming: press brake
  station("form", (g) => {
    box(g, 3.6, 0.5, 2.6, 0, 0.25, 0, dark); box(g, 0.5, 3.6, 1.8, -1.5, 2.1, 0, blue); box(g, 0.5, 3.6, 1.8, 1.5, 2.1, 0, blue); box(g, 3.6, 0.6, 1.8, 0, 3.8, 0, blue);
    box(g, 2.6, 0.25, 0.9, 0, 1.1, 0, steel); parts.form = box(g, 2.4, 0.9, 0.6, 0, 2.5, 0, mat(0xb9c0c8, 0.3, 0.8)); tower(g, 2.2, 0, 1.2, "form");
  });
  // welding: robot cell
  station("weld", (g) => {
    box(g, 5, 0.3, 4.4, 0, 0.15, 0, dark);
    [[-2.4, -2.1], [2.4, -2.1], [-2.4, 2.1], [2.4, 2.1]].forEach(([x, z]) => box(g, 0.12, 2.6, 0.12, x, 1.5, z, yellow));
    box(g, 4.8, 0.08, 0.08, 0, 2.7, -2.1, yellow); box(g, 4.8, 0.08, 0.08, 0, 2.7, 2.1, yellow);
    const cage = new THREE.Mesh(new THREE.BoxGeometry(4.8, 2.2, 0.04), new THREE.MeshBasicMaterial({ color: 0xf0d99a, transparent: true, opacity: 0.1, depthWrite: false })); cage.position.set(0, 1.5, -2.1); g.add(cage);
    box(g, 2.0, 0.9, 1.4, 0, 0.75, 0, steel); const rb = new THREE.Group(); rb.position.set(-1.5, 0.3, -1.3); g.add(rb); cyl(rb, 0.4, 0.5, 0, 0.25, 0, orange, 16);
    const arm1 = new THREE.Group(); arm1.position.y = 0.5; rb.add(arm1); box(arm1, 0.3, 1.6, 0.3, 0, 0.8, 0, orange); const arm2 = new THREE.Group(); arm2.position.y = 1.6; arm1.add(arm2); box(arm2, 1.5, 0.25, 0.25, 0.75, 0, 0, orange);
    const tip = new THREE.Mesh(new THREE.SphereGeometry(0.16, 10, 8), new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0x88b8ff, emissiveIntensity: 0 })); tip.position.set(1.5, -0.1, 0); arm2.add(tip);
    parts.weld = { rb, arm1, arm2, tip }; tower(g, 2.9, 0, 2.3, "weld");
  });
  // inspection: gauge table
  station("insp", (g) => {
    box(g, 3.4, 0.9, 2.2, 0, 0.45, 0, gray); box(g, 3.0, 0.1, 1.8, 0, 0.95, 0, mat(0x2a2f35, 0.3, 0.2));
    box(g, 0.25, 2.2, 0.25, -1.4, 1.6, -1.0, steel); box(g, 0.25, 2.2, 0.25, 1.4, 1.6, -1.0, steel); box(g, 3.1, 0.25, 0.3, 0, 2.7, -1.0, steel); parts.insp = box(g, 0.3, 1.3, 0.3, 0, 1.9, -0.5, mat(0x2d5a8a, 0.4, 0.4)); box(g, 0.9, 0.7, 0.05, 1.2, 2.1, 0.9, mat(0x101417, 0.3), false); tower(g, 2.1, 0, 1.2, "insp");
  });
  // packaging
  station("pack", (g) => {
    box(g, 3.6, 0.9, 2.2, 0, 0.45, 0, gray); box(g, 3.2, 0.1, 1.8, 0, 0.95, 0, mat(0xb98a4a, 0.8)); const ring = new THREE.Mesh(new THREE.TorusGeometry(0.9, 0.06, 8, 24), mat(0xcfd3d6, 0.3, 0.6)); ring.rotation.x = Math.PI / 2; ring.position.set(0, 1.5, 0); g.add(ring); parts.pack = ring;
    box(g, 1.4, 0.15, 1.4, 2.2, 0.08, 0, mat(0x8a6a3a, 0.9)); tower(g, -2.0, 0, 1.2, "pack");
  });
  // finished goods warehouse: three bays, one per product
  const fgSlots = [];
  station("fg", (g) => {
    box(g, 18, 0.15, 8, 0, 0.08, 0, dark);
    for (let b = 0; b < 3; b++) {
      const bx = -6 + b * 6;
      [[-2.6, -3.3], [2.6, -3.3], [-2.6, 3.3], [2.6, 3.3]].forEach(([x, z]) => box(g, 0.14, 4.2, 0.14, bx + x, 2.1, z, blue));
      for (let lv = 0; lv < 4; lv++) { box(g, 5.4, 0.1, 0.14, bx, 0.6 + lv * 1.0, -3.3, orange); box(g, 5.4, 0.1, 0.14, bx, 0.6 + lv * 1.0, 3.3, orange); for (let k = 0; k < 6; k++) box(g, 0.1, 0.06, 6.6, bx - 2.5 + k * 1, 0.58 + lv * 1.0, 0, gray, false); }
      for (let lv = 0; lv < 4; lv++) for (let row = 0; row < 4; row++) for (let c = 0; c < 10; c++) fgSlots.push({ p: b, x: POS.fg[0] + bx - 2.25 + c * 0.5, y: 0.66 + lv * 1.0 + PDIM[b][1] / 2, z: POS.fg[1] - 2.4 + row * 1.6 });
    }
    tower(g, 8.6, 0, 3.6, "fg");
  });
  // customer shipping: dock and truck
  station("ship", (g) => {
    box(g, 7, 1.2, 6, 0, 0.6, 0, dark); box(g, 7.1, 0.06, 0.3, 0, 1.23, 2.9, yellow); box(g, 7, 3.6, 0.3, 0, 1.9, -3.1, mat(0x4a525b, 0.7)); box(g, 3.2, 3, 0.1, 0, 1.6, -2.9, mat(0x1d2126, 0.9), false);
    tower(g, -3.1, 0, 1.6, "ship");
  });
  // the shipping dock is 1.2 m high, so a trailer floor meets it; trucks drive in on an asphalt yard south of the plant
  const reducedMotion = !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  const fgrp = new THREE.Group(); fgrp.position.set(POS.ship[0], 1.2, POS.ship[1] + 2.9); fgrp.rotation.y = Math.PI / 2; scene.add(fgrp);
  const fleet = createFleet(THREE, { scene: fgrp, mergeGeometries, yardY: -1.2, reduced: reducedMotion });
  const shipDock = fleet.addDock({ name: "Customer pickup", bare: true, wallX: 0, zd: 0, k: 1, mode: "load", cab: 0x2d5a8a, logo: "CUSTOMER", logoBg: "#eceae4", logoFg: "#2d5a8a", palletGeo: fleet.palletGeo("carton"), palletMat: fleet.matte, trips: 3, target: [4.6, 0], park: [2.6, 2.6], parkHeading: Math.PI / 2, fkColor: 0xe8b83a, vest: 0x2fb870 });
  { const yq = fleet.addAsphalt(-80, 0, -36, 36); yq.position.y = -1.18; }
  fleet.addRoad({ wallX: 0, zMin: -36, zMax: 36, lamps: [-30, 0, 30] });

  /* ---------- the heijunka box on the wall ---------- */
  const bd = { x: -12, z: 0.2, cols: 24, w: 14 };
  const boardG = new THREE.Group(); boardG.position.set(bd.x, 0, bd.z); scene.add(boardG);
  [-6.8, 6.8].forEach((x) => box(boardG, 0.2, 5.6, 0.3, x, 2.8, 0, dark));
  box(boardG, 14, 4.2, 0.2, 0, 3.0, -0.1, mat(0x1d2429, 0.7));
  const cardMeshes = [], rowY = [3.9, 3.0, 2.1], hl = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 3.1), new THREE.MeshBasicMaterial({ color: 0xf0d99a, transparent: true, opacity: 0.28, depthWrite: false })); hl.position.set(0, 3.0, 0.02); boardG.add(hl);
  for (let r = 0; r < 3; r++) for (let c = 0; c < bd.cols; c++) { const m = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.7, 0.12), new THREE.MeshStandardMaterial({ color: 0x2a323a, roughness: 0.6, emissive: 0x000000 })); m.position.set(-6.3 + (c + 0.5) * (12.6 / bd.cols) + 0.0, rowY[r], 0.04); m.scale.set(12.6 / bd.cols / 0.5, 1, 1); boardG.add(m); cardMeshes.push(m); }
  let board = { cols: [], N: 16, atPitch: true, pitch: 75, n: 6 };

  /* ---------- units, crates, scrap ---------- */
  const MAXU = 160; const uInst = PC.map((c, p) => { const m = new THREE.InstancedMesh(new THREE.BoxGeometry(...PDIM[p]), new THREE.MeshStandardMaterial({ color: c, roughness: 0.4, metalness: 0.5 }), MAXU); m.castShadow = true; m.count = 0; m.frustumCulled = false; scene.add(m); return m; });
  const fInst = PC.map((c, p) => { const m = new THREE.InstancedMesh(new THREE.BoxGeometry(PDIM[p][0] * 0.9, PDIM[p][1] * 0.9, 0.42), new THREE.MeshStandardMaterial({ color: c, roughness: 0.5, metalness: 0.3 }), 160); m.count = 0; m.frustumCulled = false; scene.add(m); return m; });
  const sInst = new THREE.InstancedMesh(new THREE.BoxGeometry(0.5, 0.4, 0.5), new THREE.MeshStandardMaterial({ color: 0x7a1f19, roughness: 0.8 }), 40); sInst.count = 0; sInst.frustumCulled = false; scene.add(sInst);
  box(scene, 1.6, 0.8, 1.6, 22, 0.4, -5.2, mat(0x3a1714, 0.8)); // scrap bin
  const dummy = new THREE.Object3D();

  /* ---------- labels ---------- */
  const v3 = new THREE.Vector3(); let W = 1000, H = 600;
  function lbl(cls) { const d = document.createElement("div"); d.className = cls; d.style.visibility = "hidden"; labelRoot.appendChild(d); return d; }
  const L = {}; Object.keys(POS).forEach((k) => { L[k] = lbl("lf-lbl lf-tag lf-tag-n hj-lbl"); L[k].textContent = NAMES[k]; });
  const LQ = {}; WORK.forEach((k) => { LQ[k] = lbl("lf-lbl lf-tag warn hj-lbl hj-q"); });
  const lBoard = lbl("lf-lbl lf-plate hj-lbl"); lBoard.textContent = "Heijunka box";
  const lTruck = lbl("lf-lbl lf-tag info hj-lbl");
  function place(el, x, y, z, hide) { v3.set(x, y, z).project(camera); if (hide || v3.z > 1 || v3.z < -1 || Math.abs(v3.x) > 1.12 || Math.abs(v3.y) > 1.12) { el.style.visibility = "hidden"; return; } el.style.visibility = "visible"; el.style.transform = "translate(" + ((v3.x * 0.5 + 0.5) * W - el.offsetWidth / 2).toFixed(1) + "px," + ((-v3.y * 0.5 + 0.5) * H - el.offsetHeight - 6).toFixed(1) + "px)"; }

  function resize() {
    W = stage.clientWidth || 1000; H = stage.clientHeight || 600; renderer.setPixelRatio(pr); renderer.setSize(W, H, false); canvas.style.width = "100%"; canvas.style.height = "100%";
    camera.aspect = W / H; camera.fov = W / H < 1 ? 62 : 34;
    if (!opts.lite) freeFrame(camera, stage, W, H); else camera.updateProjectionMatrix();
    if (W < 900 && !opts.lite) { const sheet = document.querySelector(".lf-panel.open"); let bottom = H; if (sheet) { const r = sheet.getBoundingClientRect(), sr = stage.getBoundingClientRect(); bottom = Math.max(160, r.top - sr.top); } const top = 60, cy = top + (bottom - top) / 2; camera.setViewOffset(W, H, 0, H / 2 - cy, W, H); camera.updateProjectionMatrix(); }
    renderer.shadowMap.needsUpdate = true;
  }
  resize(); if (!opts.lite) watchPanels(stage, resize); if (window.ResizeObserver) new ResizeObserver(resize).observe(stage);
  let tween = null, view = "all";
  const api = { ready: true, camera, controls, scene };
  api.setView = function (name) {
    let p = PRESETS[name]; if (!p) return; view = name;
    if (camera.aspect < 1) { const k = name === "schedule" ? 1.5 : 1.55; p = { t: p.t, p: [p.t[0] + (p.p[0] - p.t[0]) * k, p.t[1] + (p.p[1] - p.t[1]) * k, p.t[2] + (p.p[2] - p.t[2]) * k] }; }
    tween = { t: 0, p0: camera.position.clone(), t0: controls.target.clone(), p1: new THREE.Vector3(...p.p), t1: new THREE.Vector3(...p.t) };
    arrowM.opacity = name === "flow" ? 0.8 : 0.0;
  };
  api.focus = function (key) { const q = POS[key]; if (!q) return; tween = { t: 0, p0: camera.position.clone(), t0: controls.target.clone(), p1: new THREE.Vector3(q[0] + 2, 11, q[1] + (q[1] < 0 ? 12 : -12) * (q[1] < 0 ? 1 : -1)), t1: new THREE.Vector3(q[0], 1, q[1]) }; };
  api.view = () => view;
  api.setBoard = function (b) {
    board = Object.assign(board, b);
    const n = board.cols.length;
    for (let r = 0; r < 3; r++) for (let c = 0; c < bd.cols; c++) {
      const m = cardMeshes[r * bd.cols + c], on = c < n && board.cols[c] === "ABC"[r];
      m.visible = c < n; m.material = on ? new THREE.MeshStandardMaterial({ color: PC[r], roughness: 0.45, emissive: PC[r], emissiveIntensity: 0.25 }) : m.material;
      if (!on) { m.material = mat(0x2a323a, 0.6); }
    }
    renderer.shadowMap.needsUpdate = true;
  };
  api.setBoard({ cols: [] });
  api.onPick = null;

  /* ---------- state of the plant at a time ---------- */
  let res = null, pos = null, lo = 0, lastT = -1, snap = true;
  api.setResult = function (r) { res = r; pos = null; lo = 0; lastT = -1; snap = true; };
  const fgAt = (t) => { const s = res.series; let a = 0, b = s.length - 1; if (!(s[0].t <= t)) return s[0].fg; while (a < b) { const m = (a + b + 1) >> 1; if (s[m].t <= t) a = m; else b = m - 1; } return s[a].fg; };
  const queuePos = (k, slot) => { const key = WORK[k], c = POS[key], dir = key === "pack" ? 1 : -1, r = Math.floor(slot / 10), col = slot % 10, lv = Math.floor(r / 2); return [c[0] + dir * (2.6 + col * 0.78), 0.78 + lv * 0.5 + PDIM[1][1] / 2 * 0.5, c[1] + (r % 2 ? 0.5 : -0.5)]; };
  let status = {}, counts = {};
  function stateAt(t) {
    status = {}; counts = {}; WORK.forEach((s) => { status[s] = "idle"; counts[s] = 0; });
    const cal = res.cal; let working = false; for (const w of cal.wins) if (t >= w[0] && t < w[1]) working = true;
    if (!working) WORK.forEach((s) => { status[s] = "off"; });
    (res.P.downs || []).forEach((d) => { if (t >= d.t0 && t < d.t1 && status[d.s] !== "off") status[d.s] = "down"; });
    res.coLog.forEach((c) => { if (t >= c.t0 && t < c.t1 && status[c.s] === "idle") status[c.s] = "co"; });
    const U = res.units; while (lo < U.length && U[lo].leave + 2 < t) lo++;
    return U;
  }
  const cnt = [0, 0, 0], slotN = {};
  api.setTime = function (t) {
    api.simAt = performance.now();
    if (!res) return;
    if (Math.abs(t - lastT) > 3 || t < lastT) snap = true; lastT = t;
    if (t < (res.units[lo] ? res.units[lo].rel : 0) || lo > 0 && res.units[lo - 1] && res.units[lo - 1].leave + 2 >= t) lo = 0;
    const U = stateAt(t); cnt[0] = cnt[1] = cnt[2] = 0; let sc = 0; WORK.forEach((s) => { slotN[s] = 0; });
    if (!pos) pos = new Float32Array(U.length * 3 + 3).fill(NaN);
    const kk = snap ? 1 : 0.22;
    for (let i = lo; i < U.length; i++) {
      const u = U[i]; if (u.rel > t) break; if (cnt[u.p] >= MAXU) continue;
      let tx, ty, tz, show = true;
      // find where the unit is
      let k = -1, mode = "wait";
      for (let j = 0; j < 5; j++) { if (u.fin[j] == null) break; if (t < u.fin[j]) { k = j; mode = t >= u.st[j] ? "proc" : "wait"; break; } }
      if (k < 0) {
        if (!u.good && u.leave + 2 > t) { tx = 22 + (sc % 4) * 0.4 - 0.6; ty = 1.0 + Math.floor(sc / 4) * 0.4; tz = -5.2; sc++; }
        else show = false;
      } else if (mode === "proc") { const c = POS[WORK[k]]; tx = c[0]; ty = 1.1 + PDIM[u.p][1] / 2; tz = c[1] + (WORK[k] === "weld" ? 0.2 : 0); if (WORK[k] === "form") ty = 1.4; }
      else { const q = queuePos(k, slotN[WORK[k]]++); tx = q[0]; ty = q[1]; tz = q[2]; counts[WORK[k]]++; if (status[WORK[k]] === "idle" && false) status[WORK[k]] = "idle"; }
      if (!show) continue;
      if (mode === "proc" && status[WORK[k]] === "idle") status[WORK[k]] = "run";
      const b = i * 3; if (isNaN(pos[b])) { pos[b] = tx; pos[b + 1] = ty; pos[b + 2] = tz; }
      pos[b] += (tx - pos[b]) * kk; pos[b + 1] += (ty - pos[b + 1]) * kk; pos[b + 2] += (tz - pos[b + 2]) * kk;
      dummy.position.set(pos[b], pos[b + 1], pos[b + 2]); dummy.rotation.set(0, 0, 0); dummy.updateMatrix(); uInst[u.p].setMatrixAt(cnt[u.p]++, dummy.matrix);
    }
    snap = false;
    uInst.forEach((m, p) => { m.count = cnt[p]; m.instanceMatrix.needsUpdate = true; });
    sInst.count = 0;
    // finished goods in the racks
    const fg = fgAt(t), fc = [0, 0, 0];
    fgSlots.forEach((s) => { if (fc[s.p] < fg[s.p] && fc[s.p] < 160) { dummy.position.set(s.x, s.y, s.z); dummy.rotation.set(0, 0, 0); dummy.updateMatrix(); fInst[s.p].setMatrixAt(fc[s.p]++, dummy.matrix); } });
    fInst.forEach((m, p) => { m.count = Math.min(fc[p], 160); m.instanceMatrix.needsUpdate = true; });
    api.fg = fg;
    // truck for the nearest pickup that moved something
    let tk = null; for (const e of res.ev) { if (e.ship[0] + e.ship[1] + e.ship[2] > 0 && t >= e.t - 14 && t <= e.t + 10) { tk = e; break; } }
    if (tk && tk !== api.truckEv) shipDock.request(3); api.truckEv = tk;
    api.status = status; api.counts = counts;
    api.board(t);
  };
  api.fleet = fleet; if (reducedMotion) fleet.setMotion(false); if (opts.lite) fleet.motion = false;
  api.board = function (t) {
    if (!res) return; const d = res.cal.dayOf(t), S = res.cal.start(d), n = board.cols.length;
    if (n && board.pitch) { const c = Math.max(0, Math.min(n - 1, Math.floor((t - S) / board.pitch))); const ok = t >= S && t < res.cal.end(d); hl.visible = ok && board.atPitch; hl.position.x = -6.3 + (c + 0.5) * (12.6 / bd.cols); hl.scale.x = 12.6 / bd.cols / 0.5; api.boardCol = c; }
    else hl.visible = false;
  };

  /* ---------- pick ---------- */
  const ray = new THREE.Raycaster(), ptr = new THREE.Vector2(); let downAt = null;
  canvas.addEventListener("pointerdown", (e) => { downAt = { x: e.clientX, y: e.clientY }; });
  canvas.addEventListener("pointerup", (e) => {
    if (!downAt || Math.hypot(e.clientX - downAt.x, e.clientY - downAt.y) > 6) return; const r = canvas.getBoundingClientRect(); ptr.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1); ray.setFromCamera(ptr, camera);
    const h = ray.intersectObjects(hit, false)[0]; if (h && api.onPick) api.onPick(h.object.userData.st);
  });
  canvas.style.cursor = "grab";

  /* ---------- frame ---------- */
  const COL = { run: 0x2fb870, co: 0xe8b83a, down: 0xe5533d, idle: 0x777777, off: 0x333333 };
  let clockT = performance.now(), frames = 0, acc = 0;
  api.frame = function (dtOverride) {
    const now = performance.now(), dt = dtOverride != null ? dtOverride : Math.min(0.1, (now - clockT) / 1000); clockT = now; const tt = now / 1000;
    if (dtOverride == null) { frames++; acc += dt; if (acc > 1.5) { const fps = frames / acc; api.fps = fps; if (fps < 24 && pr > 0.7) { pr = Math.max(0.7, pr * 0.85); resize(); } else if (fps > 52 && pr < MAXPR) { pr = Math.min(MAXPR, pr * 1.1); resize(); } frames = 0; acc = 0; } }
    if (tween) { tween.t = Math.min(1, tween.t + dt / 1.1); const k = tween.t * tween.t * (3 - 2 * tween.t); camera.position.lerpVectors(tween.p0, tween.p1, k); controls.target.lerpVectors(tween.t0, tween.t1, k); if (tween.t >= 1) tween = null; }
    controls.target.clamp(clampT.min, clampT.max); controls.update();
    fleet.update(dt); if (performance.now() - (api.simAt || 0) > 3000) { shipDock.amb = shipDock.amb == null ? 6 : shipDock.amb - dt; if (shipDock.amb <= 0) { shipDock.amb = 75; shipDock.request(3); } }
    // machine motion and lamps
    const st = status || {};
    WORK.forEach((s) => { const c = COL[st[s] || "off"]; const l = lamps[s]; if (l) { l.material.color.setHex(c); l.material.emissive.setHex(c); l.material.emissiveIntensity = st[s] === "idle" || st[s] === "off" ? 0.3 : 1.4; } });
    ["raw", "fg", "ship"].forEach((s) => { const l = lamps[s]; if (l) { l.material.color.setHex(0x2fb870); l.material.emissive.setHex(0x2fb870); l.material.emissiveIntensity = 0.6; } });
    if (st.cut === "run") parts.cut.position.x = Math.sin(tt * 3) * 0.7;
    if (st.form === "run") parts.form.position.y = 2.1 + Math.abs(Math.sin(tt * 2.2)) * 0.9;
    if (st.weld === "run") { parts.weld.rb.rotation.y = Math.sin(tt * 1.2) * 0.9; parts.weld.arm1.rotation.z = Math.sin(tt * 1.7) * 0.25; parts.weld.tip.material.emissiveIntensity = Math.random() > 0.35 ? 3 : 0.2; } else if (parts.weld) parts.weld.tip.material.emissiveIntensity = 0;
    if (st.insp === "run") parts.insp.position.z = -0.5 + Math.sin(tt * 2.4) * 0.5;
    if (st.pack === "run") { parts.pack.position.y = 1.3 + (Math.sin(tt * 1.6) + 1) * 0.15; parts.pack.rotation.z += dt * 2; }
    if (view === "flow") arrows.forEach((a) => { const d = a.userData, u = (d.u + tt * 0.12) % 1; a.position.set(d.x0 + (d.x1 - d.x0) * u, 0.05, d.z0 + (d.z1 - d.z0) * u); }); else arrows.forEach((a) => { a.position.y = -5; });
    // labels
    Object.keys(POS).forEach((k) => { const p = POS[k]; const tx=NAMES[k]+(WORK.includes(k)?" · "+({run:"Running",co:"Changeover",down:"Stopped",idle:"Waiting",off:"Off shift"}[st[k]]||"Ready"):""); if (L[k].textContent !== tx) L[k].textContent=tx; place(L[k], p[0], 4.4, p[1], opts.lite); });
    WORK.forEach((k) => { const q = counts[k] || 0, p = POS[k], dir = k === "pack" ? 1 : -1, tx = q + " waiting"; if (LQ[k].textContent !== tx) LQ[k].textContent = tx; place(LQ[k], p[0] + dir * 5.4, 1.7, p[1] + (p[1] < 0 ? -0.2 : 0.2), opts.lite || q < 1); });
    place(lBoard, bd.x, 0.4, bd.z + 1.6, opts.lite || false);
    if (api.truckEv) { const e = api.truckEv, tx = "Pickup: A " + e.ship[0] + ", B " + e.ship[1] + ", C " + e.ship[2] + (e.late[0] + e.late[1] + e.late[2] ? " (late " + (e.late[0] + e.late[1] + e.late[2]) + ")" : ""); if (lTruck.textContent !== tx) lTruck.textContent = tx; place(lTruck, POS.ship[0], 5, 17.5, false); } else lTruck.style.visibility = "hidden";
    if (dtOverride != null || tween) renderer.shadowMap.needsUpdate = true;
    renderer.render(scene, camera);
  };
  if (!opts.lite) renderer.shadowMap.needsUpdate = true;
  api.resize = resize; api.dispose = function () { try { renderer.dispose(); } catch (e) { } };
  api.setView("all");
  return api;
};
document.dispatchEvent(new Event("hjv-ready"));
