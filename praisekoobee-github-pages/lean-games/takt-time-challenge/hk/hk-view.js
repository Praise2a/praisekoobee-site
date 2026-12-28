/* Takt Time Challenge, "Catch the Hook": the 3D scene. A vehicle door line. It only draws what the engine and the shipping plan
   have worked out; it decides nothing. Each hook carries one door from the first operator to the finish line. */
import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { create as createFleet } from "/lean-games/vendor/fleet/lg-fleet.js";
import { applySky } from "/lean-games/lg-sky.js";
import { buildSite } from "./hk-site.js?v=hk15";
import { buildDock } from "./hk-dock.js?v=hk15";
import * as SHP from "./hk-ship.js?v=hk15";
import { X, SP, XF, RAIL_Y, BELT_Z, XM, XL, CAGE, DOCK, RACK_N, SLOTSP } from "./hk-const.js?v=hk15";
import { plantFloor, plantShell } from "/lean-games/lg-plant.js?v=lab1";
export { X, XF } from "./hk-const.js?v=hk15";

const STK_DX = -3.7, STK_Z = 1.5, PLINTH = 0.5, HEIGHT_PER_MIN = 1.15;

const TASK_COL = [0xe0a43a, 0x4aa3df, 0x9b7bd6, 0xe0654f, 0xe58a2e, 0x7a8a99, 0x45b07c, 0xd16fa6, 0x3fb8b0];
const col = (h) => new THREE.Color(h);
const clamp01 = (x) => Math.max(0, Math.min(1, x));

const VM = { matte: new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.82 }), paint: new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.42, metalness: 0.2 }), metal: new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.3, metalness: 0.85 }), glow: new THREE.MeshBasicMaterial({ vertexColors: true }) };
class Mb {
  constructor() { this.l = { matte: [], paint: [], metal: [], glow: [] }; }
  tint(g, c) { const k = col(c), n = g.attributes.position.count, a = new Float32Array(n * 3); for (let i = 0; i < n; i++) { a[i * 3] = k.r; a[i * 3 + 1] = k.g; a[i * 3 + 2] = k.b; } g.setAttribute("color", new THREE.BufferAttribute(a, 3)); return g; }
  box(w, h, d, x, y, z, c, k) { let g; const m = Math.min(w, h, d); if (m >= 0.28) { const r = Math.min(0.07, m * 0.22), sh = new THREE.Shape(), a = w / 2 - r, b = h / 2 - r; sh.moveTo(-a, -b - r); sh.lineTo(a, -b - r); sh.absarc(a, -b, r, -Math.PI / 2, 0); sh.lineTo(a + r, b); sh.absarc(a, b, r, 0, Math.PI / 2); sh.lineTo(-a, b + r); sh.absarc(-a, b, r, Math.PI / 2, Math.PI); sh.lineTo(-a - r, -b); sh.absarc(-a, -b, r, Math.PI, Math.PI * 1.5); g = new THREE.ExtrudeGeometry(sh, { depth: d - 2 * r, bevelEnabled: true, bevelThickness: r, bevelSize: 0.0001, bevelSegments: 1, curveSegments: 3 }); g.translate(0, 0, -(d - 2 * r) / 2); } else g = new THREE.BoxGeometry(w, h, d); g.translate(x, y, z); this.l[k || "paint"].push(this.tint(g, c)); return this; }
  cyl(rt, rb, h, x, y, z, c, k, rx, rz, seg) { const g = new THREE.CylinderGeometry(rt, rb, h, seg || 14); if (rx) g.rotateX(rx); if (rz) g.rotateZ(rz); g.translate(x, y, z); this.l[k || "metal"].push(this.tint(g, c)); return this; }
  build(parent, shadow) { Object.keys(this.l).forEach((k) => { if (!this.l[k].length) return; const g = mergeGeometries(this.l[k].map((q) => (q.index ? q.toNonIndexed() : q)), false), m = new THREE.Mesh(g, VM[k]); m.castShadow = shadow !== false && k !== "glow"; m.receiveShadow = k !== "glow"; parent.add(m); }); return parent; }
}
function canvasTex(w, h, draw) { const c = document.createElement("canvas"); c.width = w; c.height = h; draw(c.getContext("2d"), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; }

Mb.prototype.rod = function (a, b, r, c, k) { const A = new THREE.Vector3(a[0], a[1], a[2]), Bv = new THREE.Vector3(b[0], b[1], b[2]), d = Bv.clone().sub(A), len = d.length(), g = new THREE.CylinderGeometry(r, r, len, 10), q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()); g.applyQuaternion(q); const mid = A.clone().add(Bv).multiplyScalar(0.5); g.translate(mid.x, mid.y, mid.z); this.l[k || "metal"].push(this.tint(g, c)); return this; };

export function createView(canvas, stage) {
  let renderer; try { renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance" }); } catch (e) { return null; }
  const reduced = !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  const compact = window.matchMedia("(max-width:900px), (pointer:coarse)").matches;
  const MAXPR = Math.min(window.devicePixelRatio || 1, compact ? 1.5 : 2); renderer.setPixelRatio(MAXPR);
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap; renderer.shadowMap.autoUpdate = true;
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.12; renderer.outputColorSpace = THREE.SRGBColorSpace;
  const scene = new THREE.Scene(); applySky(THREE, scene);
  const pm = new THREE.PMREMGenerator(renderer); scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture; scene.environmentIntensity = 0.45;
  scene.add(new THREE.HemisphereLight(0xdfeaf5, 0x5d6670, 0.6));
  const sun = new THREE.DirectionalLight(0xfff0d8, 2.8); sun.position.set(-16, 34, 24); sun.target.position.set(6, 0, -2); sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -44, right: 44, top: 26, bottom: -26, near: 5, far: 100 }); sun.shadow.bias = -0.0004; scene.add(sun, sun.target);

  /* ---- building and floor ---- */
  const n0 = scene.children.length;
  plantFloor(THREE, scene, { w: 70, d: 24, cx: 5, cz: -3, y: 0.01, ppm: 14, zones: X.map((x) => ({ x, z: -0.6, w: 6.6, d: 8 })), walkways: [{ x: 5, z: 6.4, w: 66, d: 1.6 }] });
  const n1 = scene.children.length;
  plantShell(THREE, scene, { w: 70, d: 24, cx: 5, cz: -3, h: 13, hs: 0.25, gate: null, colEvery: 500 });
  const dim = (from, to, f) => scene.children.slice(from, to).forEach((o) => o.traverse((m) => { if (m.isMesh && m.material && m.material.color) { m.material = m.material.clone(); (typeof f === 'number' ? m.material.color.multiplyScalar(f) : m.material.color.multiply(f)); } })); dim(n0, n1, 0.62); dim(n1, scene.children.length, new THREE.Color(0.3, 0.46, 0.66));
  const fleet = createFleet(THREE, { scene, mergeGeometries, yardY: 0, reduced }); fleet.motion = !reduced; const site = buildSite(THREE, scene, mergeGeometries, createFleet, fleet, reduced);
  /* ---- the door line: rail, station equipment, finish line, set-aside rack ---- */
  const HK = window.HK;
  const NAVY = 0x2f6aa8, TEAL = 0x1cb9aa, YEL = 0xf1c232, ORG = 0xd9892b, STEEL = 0x44525e;
  const stat = new Mb();
  stat.box(41.4, 0.4, 0.42, -0.6, RAIL_Y + 0.35, BELT_Z, 0x2a3946, "metal"); stat.box(41.4, 0.1, 0.8, -0.6, RAIL_Y + 0.58, BELT_Z, 0x48708f, "metal");
  stat.box(0.3, 0.3, 4.2, XM, RAIL_Y + 0.35, -2.7, 0x2a3946, "metal"); stat.box(0.4, 0.1, 4.2, XM, RAIL_Y + 0.58, -2.7, 0x48708f, "metal");
  [-19.2, -12.4, -5.6, 1.2, 8.0, 15.8, 20.0].forEach((x) => { stat.box(0.3, RAIL_Y + 0.5, 0.3, x, (RAIL_Y + 0.5) / 2, -5.4, 0x3b5266); stat.box(0.3, 0.3, 4.9, x, RAIL_Y + 0.55, -3.0, 0x3b5266); });
  const signTex = (txt, w, h, bg, fg) => canvasTex(w, h, (g) => { g.fillStyle = bg; g.fillRect(0, 0, w, h); g.fillStyle = fg; g.font = "700 " + Math.round(h * 0.5) + "px IBM Plex Sans, sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(txt, w / 2, h / 2 + 2); });
  const planeAt = (tex, w, h, x, y, z) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tex })); m.position.set(x, y, z); scene.add(m); return m; };
  const andon = [], tools = [];
  X.forEach((x, i) => {
    stat.box(0.12, 0.03, 5.6, x - SP / 2, 0.045, 0.6, YEL, "matte");                                                 // edge of this operator's zone
    stat.box(1.9, 0.03, 0.08, x - 2.0, 0.045, 1.75, YEL, "matte"); stat.box(1.9, 0.03, 0.08, x - 2.0, 0.045, 0.05, YEL, "matte"); stat.box(0.08, 0.03, 1.7, x - 2.95, 0.045, 0.9, YEL, "matte"); stat.box(0.08, 0.03, 1.7, x - 1.05, 0.045, 0.9, YEL, "matte");   // where the operator stands
    const rx = x - 0.7, rz = -3.3;                                                                                  // parts rack
    [-1.95, 1.95].forEach((dx) => { stat.box(0.12, 3.3, 0.12, rx + dx, 1.65, rz - 0.45, STEEL); stat.box(0.12, 3.3, 0.12, rx + dx, 1.65, rz + 0.45, STEEL); });
    [0.35, 1.4, 2.45].forEach((y) => stat.box(3.9, 0.08, 1.0, rx, y, rz, ORG)); stat.box(3.9, 0.07, 0.07, rx, 3.3, rz - 0.45, STEEL); stat.box(3.9, 0.07, 0.07, rx, 3.3, rz + 0.45, STEEL);
    stat.box(1.6, 1.4, 0.08, x + 2.35, 2.2, -4.3, 0x39454f); [[0.5, 0xd9892b], [0.15, 0x7a8a99], [-0.2, 0xe0654f], [-0.5, 0x4aa3df]].forEach(([dy, c], q) => stat.box(0.9 - q * 0.12, 0.12, 0.1, x + 2.35, 2.2 + dy, -4.22, c, "paint"));   // tool board
    stat.box(0.16, 5.4, 0.16, x + 2.2, 2.7, -1.8, STEEL, "metal"); stat.box(2.0, 0.14, 0.14, x + 1.25, 5.3, -1.8, STEEL, "metal");   // torque tool balancer
    stat.box(0.4, 2.7, 0.4, x - 2.1, 1.35, -1.8, STEEL, "metal"); stat.rod([x - 2.1, 2.6, -1.8], [x - 1.4, 3.4, -1.7], 0.09, 0x9aa6b0); stat.rod([x - 1.4, 3.4, -1.7], [x - 0.75, 2.7, -1.35], 0.08, 0x9aa6b0); stat.cyl(0.3, 0.3, 0.12, x - 0.7, 2.62, -1.3, 0x1d2329, "matte", Math.PI / 2, 0, 14);   // lift assist with suction pad
    stat.box(0.14, 4.5, 0.14, x - 3.0, 2.25, -2.4, STEEL, "metal"); stat.box(0.55, 1.5, 0.55, x - 3.0, 5.1, -2.4, 0x15191d, "matte");   // andon tower
    { const fm = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 1.1), new THREE.MeshBasicMaterial({ map: signTex(String(i + 1), 128, 128, "#10222c", "#ffffff"), transparent: true, opacity: 0.92 })); fm.rotation.x = -Math.PI / 2; fm.position.set(x - 2.0, 0.07, 2.65); scene.add(fm); }
    const lamp = (c, y) => { const m = new THREE.Mesh(new THREE.SphereGeometry(0.2, 14, 10), new THREE.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: 0.05, roughness: 0.3 })); m.position.set(x - 3.0, y, -2.08); scene.add(m); return m; };
    andon.push([lamp(0x20c060, 4.65), lamp(0xf5c518, 5.1), lamp(0xe5342c, 5.55)]);
    const tg = new THREE.Group(); tg.position.set(x + 0.4, 5.3, -1.8); scene.add(tg); const cab = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 1.6, 6), new THREE.MeshStandardMaterial({ color: 0x1d2329 })); cab.position.y = -0.8; tg.add(cab);
    const tb = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.11, 0.7, 12), new THREE.MeshStandardMaterial({ color: 0xd9892b, roughness: 0.4, metalness: 0.3 })); tb.position.y = -1.9; tb.castShadow = true; tg.add(tb); tools.push(tg);
  });
  { // finish line: chequered band, gantry and sign
    const chk = canvasTex(64, 416, (g) => { for (let r = 0; r < 13; r++) for (let c = 0; c < 2; c++) { g.fillStyle = (r + c) % 2 ? "#f4f6f7" : "#14181b"; g.fillRect(c * 32, r * 32, 32, 32); } });
    const band = new THREE.Mesh(new THREE.PlaneGeometry(1.0, 6.6), new THREE.MeshStandardMaterial({ map: chk, roughness: 0.7 })); band.rotation.x = -Math.PI / 2; band.position.set(XF, 0.055, -0.4); band.receiveShadow = true; scene.add(band);
    [3.5, -4.5].forEach((z) => { const pw = z > 0 ? 0.2 : 0.5; stat.box(pw, 8.7, pw, XF, 4.35, z, YEL); if (z < 0) for (let k = 0; k < 6; k++) stat.box(0.52, 0.45, 0.52, XF, 0.6 + k * 1.45, z, 0x1d2329); });
    stat.box(0.5, 0.5, 8.5, XF, 8.65, -0.5, YEL);
  }
  { // set-aside rack spur: floor mark and sign
    stat.box(3.4, 0.03, 0.1, CAGE.x, 0.045, -1.0, 0xe5342c, "matte"); stat.box(3.4, 0.03, 0.1, CAGE.x, 0.045, -6.1, 0xe5342c, "matte");
    planeAt(signTex("SET ASIDE", 300, 80, "#7a1f1a", "#ffffff"), 2.5, 0.66, CAGE.x, 3.65, -6.15);
  }
  stat.build(scene);
  const finSign = (() => { const c = document.createElement("canvas"); c.width = 640; c.height = 170; const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; const m = new THREE.Mesh(new THREE.PlaneGeometry(6.4, 1.7), new THREE.MeshBasicMaterial({ map: t })); m.position.set(XF - 4.0, 7.7, 3.7); scene.add(m); return { c, t, key: "" }; })();
  function drawFinSign(done, aside, next, flash) {
    const key = done + "|" + aside + "|" + next + "|" + flash; if (key === finSign.key) return; finSign.key = key; const g = finSign.c.getContext("2d");
    g.fillStyle = flash === "ok" ? "#1f9d57" : flash === "bad" ? "#c0392b" : "#10222c"; g.fillRect(0, 0, 640, 170); g.fillStyle = "#fff"; g.fillRect(6, 6, 628, 158); g.fillStyle = "#10222c"; g.fillRect(12, 12, 616, 146);
    g.fillStyle = "#f1c232"; g.font = "800 44px IBM Plex Sans, sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("FINISH LINE", 320, 48);
    g.fillStyle = "#fff"; g.font = "700 38px IBM Plex Sans, sans-serif"; g.fillText(next, 320, 98); g.font = "600 30px IBM Plex Sans, sans-serif"; g.fillStyle = "#9be8c4"; g.fillText("Finished " + done, 175, 138); g.fillStyle = aside ? "#ffb3a8" : "#c8d3da"; g.fillText("Set aside " + aside, 465, 138); finSign.t.needsUpdate = true;
  }

  /* ---- people ---- */
  const SK = [0xe0b090, 0xc58c6a, 0x8d5a3c, 0xf0c8a8];
  function person(vestC, hatC, skin) {
    const g = new THREE.Group(), M = (c, r, m) => new THREE.MeshStandardMaterial({ color: c, roughness: r === undefined ? 0.7 : r, metalness: m || 0 }), add = (geo, mat, x, y, z, par) => { const o = new THREE.Mesh(geo, mat); o.position.set(x, y, z); o.castShadow = true; (par || g).add(o); return o; };
    const dark = M(0x232b33), shirt = M(0xe9eef1), vest = M(vestC, 0.55), skinM = M(skin, 0.6), hat = M(hatC, 0.35, 0.05);
    [-0.14, 0.14].forEach((dx) => { add(new THREE.CapsuleGeometry(0.115, 0.62, 4, 10), dark, dx, 0.46, 0); add(new THREE.BoxGeometry(0.2, 0.1, 0.34), M(0x15191d), dx, 0.05, -0.05); });
    add(new THREE.CapsuleGeometry(0.27, 0.34, 4, 12), shirt, 0, 1.18, 0).scale.set(1, 1, 0.68);
    add(new THREE.CapsuleGeometry(0.295, 0.26, 4, 12), vest, 0, 1.15, 0).scale.set(1, 1, 0.76);
    const stripe = add(new THREE.TorusGeometry(0.29, 0.03, 6, 20), M(0xeaf3ff, 0.3, 0.2), 0, 1.0, 0); stripe.rotation.x = Math.PI / 2; stripe.scale.set(1, 0.76, 1);
    const refl = M(0xeaf3ff, 0.3, 0.2); [-0.12, 0.12].forEach((dx) => add(new THREE.BoxGeometry(0.06, 0.5, 0.02), refl, dx, 1.18, 0.205)); add(new THREE.BoxGeometry(0.5, 0.06, 0.02), refl, 0, 1.02, 0.215); add(new THREE.BoxGeometry(0.42, 0.05, 0.02), refl, 0, 1.3, 0.205); add(new THREE.BoxGeometry(0.2, 0.2, 0.03), M(0x232b33), 0, 1.5, 0.19);
    add(new THREE.CylinderGeometry(0.07, 0.08, 0.1, 10), skinM, 0, 1.55, 0);
    add(new THREE.SphereGeometry(0.17, 18, 14), skinM, 0, 1.7, 0);
    const dome = add(new THREE.SphereGeometry(0.2, 18, 10, 0, Math.PI * 2, 0, Math.PI / 2), hat, 0, 1.73, 0); add(new THREE.CylinderGeometry(0.235, 0.235, 0.025, 20), hat, 0, 1.735, -0.02); add(new THREE.BoxGeometry(0.34, 0.05, 0.16), hat, 0, 1.745, -0.2); add(new THREE.BoxGeometry(0.26, 0.06, 0.04), M(0x232b33), 0, 1.7, 0.19); add(new THREE.BoxGeometry(0.1, 0.16, 0.03), M(0x232b33), 0, 1.66, 0.18); void dome;
    add(new THREE.BoxGeometry(0.3, 0.07, 0.04), M(0x9fd8ee, 0.1, 0.1), 0, 1.7, -0.165);
    const arms = [-1, 1].map((sd) => { const sh = new THREE.Group(); sh.position.set(sd * 0.34, 1.4, 0); g.add(sh); add(new THREE.SphereGeometry(0.1, 10, 8), vest, 0, 0, 0, sh); add(new THREE.CapsuleGeometry(0.075, 0.3, 4, 8), shirt, 0, -0.22, 0, sh); const fo = new THREE.Group(); fo.position.set(0, -0.42, 0); sh.add(fo); add(new THREE.CapsuleGeometry(0.065, 0.26, 4, 8), shirt, 0, -0.14, 0, fo); add(new THREE.SphereGeometry(0.08, 10, 8), M(0x2f6f9f), 0, -0.34, 0, fo); return { sh, fo }; });
    g.userData.arms = arms; return g;
  }
  const AN = { t: 0 };
  const workers = X.map((x, i) => { const g = person([0xf1c232, 0x1cb9aa, 0xf08a3c, 0x7cc4ff][i], [0xf4f4f4, 0xffd24d, 0xf4f4f4, 0xcfeeff][i], SK[i]); g.position.set(x - 2.0, 0, 0.9); g.rotation.y = -0.65; g.scale.setScalar(1.5); scene.add(g); return { g, arms: g.userData.arms, active: 0.1, ph: i * 1.7 }; });
  const workerShadow = X.map((x) => { const m = new THREE.Mesh(new THREE.CircleGeometry(0.55, 20), new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.3, depthWrite: false })); m.rotation.x = -Math.PI / 2; m.position.set(x - 2.0, 0.05, 0.9); scene.add(m); return m; });

  /* ---- parts bins: one coloured bin per work step; they move with the step when it is passed to another operator ---- */
  const TASK_COLS = [0xe0a43a, 0x4aa3df, 0x9b7bd6, 0xe0654f, 0xe58a2e, 0x7a8a99, 0x45b07c, 0xd16fa6, 0x3fb8b0];
  const bins = HK.TASKS.map((t, j) => { const g = new THREE.Group(), b = new THREE.Mesh(new THREE.BoxGeometry(0.88, 0.5, 0.62), new THREE.MeshStandardMaterial({ color: TASK_COLS[j], roughness: 0.5 })); b.castShadow = true; b.receiveShadow = true; g.add(b);
    const lab = new THREE.Mesh(new THREE.PlaneGeometry(0.6, 0.22), new THREE.MeshBasicMaterial({ map: canvasTex(128, 48, (c) => { c.fillStyle = "#fff"; c.fillRect(0, 0, 128, 48); c.fillStyle = "#10222c"; c.font = "800 34px IBM Plex Sans, sans-serif"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText(String(j + 1), 64, 26); }) })); lab.position.set(0, 0.04, 0.32); g.add(lab);
    g.position.set(X[0], 0.64, -3.3); g.userData = { tx: X[0], ty: 0.64, tz: -3.3 }; scene.add(g); return g; });
  function layoutBins(instant) { const g = HK.groups(S.counts); g.forEach((grp, i) => grp.forEach((t, c) => { const j = HK.TASKS.findIndex((q) => q.id === t.id), b = bins[j], row = Math.floor(c / 3), col = c % 3; b.userData.tx = X[i] - 0.7 + (col - 1) * 1.22; b.userData.ty = 0.64 + row * 1.05; b.userData.tz = -3.28 + (row ? 0.08 : 0); if (instant) b.position.set(b.userData.tx, b.userData.ty, b.userData.tz); })); }

  const dock = buildDock(THREE, scene, mergeGeometries, person, reduced);
  /* ---- the doors ---- */
  const DMAX = 12, BLUE = 0x1c7be8;
  function makeDoor() {
    const g = new THREE.Group(), body = new Mb();
    body.box(2.5, 1.5, 0.1, 0, 0.75, 0, BLUE, "paint"); body.box(2.28, 1.26, 0.05, 0, 0.78, 0.075, 0xc7d1d9, "matte");
    body.box(0.1, 1.5, 0.18, -1.2, 0.75, 0.04, BLUE, "paint"); body.box(0.1, 1.5, 0.18, 1.2, 0.75, 0.04, BLUE, "paint"); body.box(2.5, 0.1, 0.18, 0, 0.05, 0.04, BLUE, "paint"); body.box(2.5, 0.12, 0.18, 0, 1.56, 0.04, 0x1d2329, "paint");
    body.box(0.12, 0.96, 0.12, -1.19, 2.02, 0, BLUE, "paint"); body.box(0.12, 0.96, 0.12, 1.19, 2.02, 0, BLUE, "paint"); body.box(2.5, 0.12, 0.12, 0, 2.44, 0, BLUE, "paint");
    body.box(0.14, 0.55, 0.14, -0.7, 2.76, 0, 0x8d98a3, "metal"); body.box(0.14, 0.55, 0.14, 0.7, 2.76, 0, 0x8d98a3, "metal"); body.box(1.6, 0.14, 0.18, 0, 3.02, 0, 0x8d98a3, "metal"); body.box(0.12, 2.0, 0.12, 0, 4.0, 0, 0x8d98a3, "metal"); body.box(0.8, 0.4, 0.7, 0, 5.1, 0, 0x2a3946, "metal");
    body.build(g); const parts = [];
    const mk = (fn) => { const pm = new Mb(), grp = new THREE.Group(); fn(pm, grp); pm.build(grp, false); g.add(grp); parts.push(grp); return grp; };
    const glassMat = (c, o, r, m) => new THREE.MeshStandardMaterial({ color: c, transparent: true, opacity: o, roughness: r, metalness: m, depthWrite: false });
    mk((m) => { m.box(1.9, 0.07, 0.07, 0, 0.3, 0.14, 0x20262b, "matte"); m.box(0.07, 0.95, 0.07, 0.95, 0.78, 0.14, 0x20262b, "matte"); m.box(0.07, 0.6, 0.07, -0.95, 0.6, 0.14, 0x20262b, "matte"); m.box(0.22, 0.14, 0.1, -0.95, 0.3, 0.16, 0xe8741f, "paint"); m.box(0.22, 0.14, 0.1, 0.95, 1.25, 0.16, 0xe8741f, "paint"); });
    mk((m) => { m.box(0.3, 0.5, 0.2, 1.0, 0.85, 0.16, 0x59626a, "metal"); m.box(0.12, 0.22, 0.1, 0.84, 0.85, 0.28, 0x15191d, "matte"); });
    mk((m, grp) => { const s = new THREE.Mesh(new THREE.BoxGeometry(2.0, 1.0, 0.02), glassMat(0x2f4452, 0.82, 0.6, 0)); s.position.set(0, 0.85, 0.13); grp.add(s); });
    mk((m) => { m.box(0.08, 1.5, 0.08, -0.55, 1.15, 0.17, 0x39424a, "metal"); m.box(0.08, 1.5, 0.08, 0.55, 1.15, 0.17, 0x39424a, "metal"); m.box(0.5, 0.35, 0.2, 0, 0.5, 0.18, 0x2a3036, "metal"); m.box(1.2, 0.06, 0.06, 0, 1.0, 0.16, 0x7a8a99, "metal"); });
    mk((m, grp) => { const s = new THREE.Mesh(new THREE.BoxGeometry(2.18, 0.84, 0.03), glassMat(0x8fd3ef, 0.38, 0.05, 0.3)); s.position.set(0, 2.0, 0.0); grp.add(s); });
    mk((m) => { m.cyl(0.32, 0.32, 0.12, -0.65, 0.78, 0.2, 0x15191d, "matte", Math.PI / 2, 0, 18); m.cyl(0.14, 0.2, 0.06, -0.65, 0.78, 0.27, 0xaeb6bd, "metal", Math.PI / 2, 0, 14); });
    mk((m) => { m.box(2.2, 1.2, 0.1, 0, 0.78, 0.2, 0x30353a, "matte"); m.box(1.5, 0.16, 0.25, 0, 0.92, 0.3, 0xcabfae, "matte"); m.box(0.8, 0.2, 0.08, -0.5, 0.5, 0.27, 0x4a5157, "matte"); });
    mk((m) => { m.box(0.85, 0.1, 0.13, 0.55, 1.22, 0.36, 0xc8d0d6, "metal"); m.box(0.12, 0.1, 0.1, 0.2, 1.17, 0.32, 0xc8d0d6, "metal"); });
    mk((m) => { m.box(0.55, 0.38, 0.04, -0.85, 1.3, 0.38, 0x2fb870, "glow"); m.box(0.1, 0.1, 0.05, -0.85, 1.3, 0.41, 0xffffff, "glow"); });
    const c = document.createElement("canvas"); c.width = 320; c.height = 200; const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
    const tag = new THREE.Mesh(new THREE.BoxGeometry(2.4, 1.5, 0.08), [0, 1, 2, 3, 4, 5].map((f) => new THREE.MeshStandardMaterial(f === 4 ? { map: t, roughness: 0.5 } : { color: 0x2a3946, roughness: 0.6 }))); tag.position.set(0, 3.45, 0.55); tag.castShadow = true; g.add(tag);
    g.userData = { parts, tag, c, t, key: "" }; g.visible = false; scene.add(g); return g;
  }
  const doorPool = Array.from({ length: DMAX }, makeDoor);
  function drawTag(d, k, state, miss) {
    const u = d.userData, key = k + state + miss; if (u.key === key) return; u.key = key; const g = u.c.getContext("2d");
    const bg = state === "caught" ? "#4ade80" : state === "missed" ? "#ff7a6b" : "#f4c95d", ink = state === "missed" ? "#2a0805" : state === "caught" ? "#052b14" : "#10222c";
    g.fillStyle = bg; g.fillRect(0, 0, 320, 200); g.fillStyle = "#10222c"; g.fillRect(0, 0, 320, 52); g.fillStyle = "#fff"; g.font = "700 34px IBM Plex Sans, sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("ORDER", 160, 27);
    g.fillStyle = ink; g.font = "800 104px IBM Plex Sans, sans-serif"; g.fillText(String(k + 1), 160, state === "open" ? 122 : 100);
    if (state !== "open") { g.font = "700 36px IBM Plex Sans, sans-serif"; g.fillText(state === "caught" ? "\u2713 Caught" : "\u2717 Missed", 160, miss ? 150 : 168); if (miss) { g.font = "600 27px IBM Plex Sans, sans-serif"; g.fillText("Missing: " + miss, 160, 182); } }
    u.t.needsUpdate = true;
  }

  /* ---- work stacks (one block per work step) ---- */
  const blockGeo = new THREE.BoxGeometry(1, 1, 1);
  const blocks = new THREE.InstancedMesh(blockGeo, new THREE.MeshPhysicalMaterial({ roughness: 0.22, metalness: 0.15, clearcoat: 0.8, clearcoatRoughness: 0.15 }), HK.TASKS.length); blocks.castShadow = blocks.receiveShadow = true; blocks.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  const bcol = new THREE.Color(); HK.TASKS.forEach((t, i) => blocks.setColorAt(i, bcol.setHex(TASK_COL[i]))); scene.add(blocks);
  const bpos = HK.TASKS.map(() => ({ x: 0, y: 0, h: 1, tx: 0, ty: 0, th: 1 })); let layoutSet = false;
  const rulers = X.map((x) => { const m = new Mb(); m.box(0.08, 1, 0.08, -0.75, 0, 0, TEAL, "glow"); m.box(0.08, 1, 0.08, 0.75, 0, 0, TEAL, "glow"); m.box(1.5, 0.08, 0.08, 0, 0, 0, TEAL, "glow"); const g = new THREE.Group(); m.build(g, false); g.position.set(x + STK_DX, 0, STK_Z); scene.add(g); return g; });
  const tlineM = new THREE.MeshStandardMaterial({ color: 0x2dd4bf, emissive: 0x1aa598, emissiveIntensity: 0.9 }), tline = new THREE.Mesh(new THREE.BoxGeometry(1, 0.16, 0.16), tlineM), tband = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ color: 0x2dd4bf, transparent: true, opacity: 0.12, side: THREE.DoubleSide, depthWrite: false })); scene.add(tline, tband);
  { const x0 = X[0] + STK_DX - 1.6, x1 = X[3] + STK_DX + 1.6; tline.scale.x = x1 - x0; tline.position.x = (x0 + x1) / 2; tline.position.z = STK_Z; tband.scale.set(x1 - x0, 1.2, 1); tband.position.set((x0 + x1) / 2, 0, STK_Z - 0.01); }
  let taktH = 3.45, stackTop = X.map(() => PLINTH);
  /* ---- camera ---- */
  const cam = new THREE.PerspectiveCamera(15, 1.7, 0.5, 600);
  const controls = new OrbitControls(cam, canvas); controls.enableDamping = true; controls.dampingFactor = 0.08; controls.maxPolarAngle = Math.PI * 0.47; controls.minDistance = 14; controls.maxDistance = 150; controls.enablePan = true; controls.screenSpacePanning = true;
  controls.minAzimuthAngle = -0.9; controls.maxAzimuthAngle = 0.9;
  const HOME = { p: new THREE.Vector3(6.5, 10.5, 34), t: new THREE.Vector3(6.5, 4.0, -1) };
  let tween = null; const ease = (t) => t * t * (3 - 2 * t);
  function home(instant) { fitHome(); if (instant || reduced) { cam.position.copy(HOME.p); controls.target.copy(HOME.t); tween = null; } else tween = { t: 0, p0: cam.position.clone(), t0: controls.target.clone() }; }
  function fitHome() { const aspect = (stage.clientWidth || 1200) / (stage.clientHeight || 700), d = Math.max(44, Math.min(160, Math.max(52 / (2 * 0.1317 * aspect), 13.4 / (2 * 0.1317)))); HOME.p.set(10.6, 2.2 + d * 0.33, d); HOME.t.set(10.6, 3.4, 0.8); }
  fitHome(); cam.position.copy(HOME.p); controls.target.copy(HOME.t);

  /* ---- state the page gives us ---- */
  const S = { clock: 0, takt: 3, sim: null, counts: [2, 3, 2, 2] };
  const api = { fps: 0, state: S, home, camera: cam };
  const planNow = () => SHP.planOf(S.sim);
  api.shipped = () => SHP.shippedCount(planNow(), S.clock);
  api.shippingIdle = () => !S.sim || SHP.idle(planNow(), S.clock);
  api.truckInfo = () => { const p = planNow(); if (!p) return null; const T = SHP.currentTruck(p, S.clock); if (!T) return null; const tp = SHP.truckPose(p, T.j, S.clock); if (!tp || !tp.vis) return null; return { text: T.text, x: SHP.TRAILER_SLOT[0] + tp.off + 3.2 }; };
  api.counts = () => { const s = S.sim; if (!s) return { done: 0, aside: 0 }; let done = 0, aside = 0; s.hooks.forEach((h) => { if (S.clock >= h.due) { h.caught ? done++ : aside++; } }); return { done, aside }; };
  api.setLayout = (counts, takt) => { S.counts = counts.slice(); S.takt = takt; taktH = PLINTH + takt * HEIGHT_PER_MIN; layoutBlocks(!layoutSet); layoutBins(!layoutSet); layoutSet = true; };
  api.setRun = (sim, clock, takt) => { S.sim = sim; S.clock = clock; if (takt) S.takt = takt; if (!sim) freeClock = 0; };
  api.setClock = (t) => { S.clock = t; };
  api.showRulers = (on) => { rulers.forEach((r) => { r.visible = on; }); tline.visible = tband.visible = on; }; api.stackTop = (i) => stackTop[i]; api.taktHeight = () => taktH;
  api.project = (x, y, z) => { const v = new THREE.Vector3(x, y, z).project(cam), W = stage.clientWidth, H = stage.clientHeight; return { x: (v.x * 0.5 + 0.5) * W, y: (1 - (v.y * 0.5 + 0.5)) * H, behind: v.z > 1 }; };
  api.dbg = () => ({ info: renderer.info });

  function layoutBlocks(instant) {
    const g = HK.groups(S.counts); stackTop = X.map(() => PLINTH);
    g.forEach((grp, i) => { let y = PLINTH; grp.forEach((t) => { const h = t.min * HEIGHT_PER_MIN - 0.06, b = bpos[HK.TASKS.findIndex((q) => q.id === t.id)]; b.tx = X[i] + STK_DX; b.ty = y + h / 2 + 0.03; b.th = h; if (instant) { b.x = b.tx; b.y = b.ty; b.h = b.th; } y += t.min * HEIGHT_PER_MIN; }); stackTop[i] = y; });
    rulers.forEach((r) => { r.position.y = taktH; r.scale.set(1, 1, 1); }); tline.position.y = taktH; tband.position.y = taktH - 0.6;
  }
  layoutBlocks(true); layoutBins(true);
  const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), P = new THREE.Vector3(), SC = new THREE.Vector3(1, 1, 1);
  const setM = (mesh, i, x, y, z, sx, sy, sz) => { P.set(x, y, z); SC.set(sx || 1, sy || 1, sz || 1); M.compose(P, Q, SC); mesh.setMatrixAt(i, M); };
  const nameOf = (id) => { const q = HK.TASKS.find((x) => x.id === id); return q ? q.name.toLowerCase() : ""; };
  let freeClock = 0;

  function draw(dt) {
    const sim = S.sim, t = S.clock, tk = S.takt, v = SP / tk, plan = SHP.planOf(sim), RATE_ = 1;
    AN.t += dt; void RATE_;
    const a = 1 - Math.exp(-dt * 9);
    bpos.forEach((b, i) => { b.x += (b.tx - b.x) * a; b.y += (b.ty - b.y) * a; b.h += (b.th - b.h) * a; setM(blocks, i, b.x, b.y, STK_Z, 1.0, b.h, 1.0); }); blocks.instanceMatrix.needsUpdate = true;
    bins.forEach((b) => { b.position.x += (b.userData.tx - b.position.x) * a; b.position.y += (b.userData.ty - b.position.y) * a; b.position.z += (b.userData.tz - b.position.z) * a; });
    // ---- doors on the line ----
    let n = 0; const busy = X.map(() => false), dx = X.map((x) => x), state = X.map(() => "off");
    const kLo = Math.max(0, Math.floor(t / tk) - 8), kHi = Math.ceil((t + (XF + 21) / v) / tk), N = sim ? sim.N : 1e9;
    for (let k = kLo; k <= kHi && k < N && n < DMAX; k++) {
      let pose; if (sim) { pose = SHP.doorPose(plan, k, t); if (pose.phase === "settled") continue; } else { const x = XF - SP * 4 + (t - k * tk) * v; if (x > XL + 1) continue; pose = { x, y: 1.2, z: BELT_Z, rot: 0 }; }
      if (pose.x < -20.5) continue;
      const d = doorPool[n++]; d.visible = true; d.position.set(pose.x, pose.y, pose.z); d.rotation.y = pose.rot || 0;
      if (sim) {
        const h = sim.hooks[k], st = t >= h.due ? (h.caught ? "caught" : "missed") : "open"; drawTag(d, k, st, st === "missed" ? nameOf(h.missing[0]) : "");
        d.userData.parts.forEach((p, j) => { const at = sim.doneAt[j], ta = at === null || at === undefined ? Infinity : h.enter + at, s = SHP.ease((t - ta) / (0.4 * tk)); p.visible = s > 0.001; p.position.z = (1 - s) * 0.6; });
      } else { drawTag(d, k, "open", ""); d.userData.parts.forEach((p) => { p.visible = false; }); }
    }
    for (let q = n; q < DMAX; q++) doorPool[q].visible = false;
    // which door is at which operator
    if (sim) X.forEach((x, i) => { const k = Math.floor(t / tk) - i; if (k < 0 || k >= sim.N) return; const e = t - (k + i) * tk; if (e < 0 || e >= tk) return; busy[i] = e < Math.min(sim.times[i], tk) - 1e-9; dx[i] = X[i] - SP / 2 + e * v; const over = sim.times[i] > tk + 1e-9, f = e / tk; state[i] = over ? (f > 0.9 ? "red" : f > 0.55 ? "yellow" : "green") : "green"; });
    andon.forEach((ls, i) => ls.forEach((m, q) => { const on = (state[i] === "green" && q === 0) || (state[i] === "yellow" && q === 1) || (state[i] === "red" && q === 2); m.material.emissiveIntensity += ((on ? 2.4 : 0.05) - m.material.emissiveIntensity) * Math.min(1, dt * 12); }));
    tools.forEach((tg, i) => { tg.rotation.z = Math.sin(AN.t * 1.3 + i) * 0.03 + (busy[i] && !reduced ? Math.sin(AN.t * 7 + i) * 0.1 : 0); tg.rotation.x = busy[i] && !reduced ? Math.sin(AN.t * 5 + i) * 0.05 : 0; });
    // finish sign
    { let done = 0, aside = 0, flash = "", next = "Door every " + (Math.round(tk * 10) / 10) + " min";
      if (sim) { let nd = Infinity; sim.hooks.forEach((h) => { if (t >= h.due) { h.caught ? done++ : aside++; if (t - h.due < 0.8 * tk) flash = h.caught ? "ok" : "bad"; } else nd = Math.min(nd, h.due); }); next = nd < Infinity ? "Next door in " + (Math.round((nd - t) * 10) / 10).toFixed(1) + " min" : "Last door has passed"; }
      drawFinSign(done, aside, next, flash); }
    // ---- shipping ----
    dock.update(sim, t, dt, AN.t);
    workers.forEach((W, i) => { W.active += ((busy[i] ? 1 : 0.1) - W.active) * Math.min(1, dt * 6); const a2 = W.active, ph = AN.t * 4 + W.ph, mvOn = !reduced; W.arms[1].sh.rotation.x = (1.0 * a2 + 0.12 + Math.sin(ph) * 0.3 * a2) * (mvOn ? 1 : 0.6); W.arms[0].sh.rotation.x = (0.9 * a2 + 0.1 + Math.sin(ph + 2) * 0.26 * a2) * (mvOn ? 1 : 0.6); W.arms[1].fo.rotation.x = 0.5 * a2; W.arms[0].fo.rotation.x = 0.45 * a2;
      if (mvOn) { const idle = 1 - a2; W.g.rotation.y = -0.65 + Math.sin(ph * 0.5) * 0.1 * a2 + Math.sin(AN.t * 0.5 + W.ph) * 0.07 * idle; W.g.rotation.x = -0.08 * a2 * (0.5 + 0.5 * Math.sin(ph * 2)) - 0.02 * idle; const follow = busy[i] ? Math.max(-1.1, Math.min(1.1, dx[i] - X[i])) * 0.55 : 0; W.g.position.x += (X[i] - 2.0 + follow + Math.sin(ph * 0.7) * 0.07 * a2 - W.g.position.x) * Math.min(1, dt * 5); } else W.g.rotation.y = -0.65;
      workerShadow[i].position.x = W.g.position.x; });
    const dim = (i) => state[i]; void dim;
    rulers.forEach((r, i) => { r.userData.over = stackTop[i] > taktH + 0.001; });
  }

  /* ---- loop ---- */
  let last = performance.now(), fr = 0, acc = 0;
  api.tick = (now) => {
    const dt = Math.min(0.1, (now - last) / 1000); last = now; fr++; acc += dt; if (acc > 1.5) { api.fps = fr / acc; fr = 0; acc = 0; }
    if (tween) { tween.t = Math.min(1, tween.t + dt / 0.9); const e = ease(tween.t); cam.position.lerpVectors(tween.p0, HOME.p, e); controls.target.lerpVectors(tween.t0, HOME.t, e); if (tween.t >= 1) tween = null; }
    controls.update(); fleet.update && fleet.update(dt); site.update(dt, AN.t); if (!S.sim) { freeClock += dt * 1.6; S.clock = freeClock; }
    draw(dt); renderer.render(scene, cam);
  };
  api.freeRun = (on) => { if (on) { S.sim = null; } };
  function resize() { const W = stage.clientWidth, H = stage.clientHeight; if (!W || !H) return; renderer.setSize(W, H, false); cam.aspect = W / H; cam.updateProjectionMatrix(); }
  window.addEventListener("resize", () => { resize(); if (!tween) { const keep = cam.position.clone(); void keep; } }); resize();
  return api;
}

