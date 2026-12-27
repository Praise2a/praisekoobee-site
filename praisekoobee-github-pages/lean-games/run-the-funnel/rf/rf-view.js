/* Run the Funnel: the 3D funnel hall. three.js (MIT, vendored). Every model and texture is built here from basic shapes. */
import * as THREE from "three";
import { freeFrame, watchPanels } from "/lean-games/lg-free.js?v=leanqa1";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { create as createFleet } from "/lean-games/vendor/fleet/lg-fleet.js";

const RFV = (window.RFV = {});
const XC = [-23.75, -14.25, -4.75, 4.75, 14.25, 23.75], HW = 4.75;           // zone centres and half width
const DEP = [24, 18, 13, 7.2, 11, 17];                                      // hall depth at each zone centre: wide intake, narrow neck, wider deployment
const ZCOL = [0x2c3946, 0x2b4152, 0x2a4a60, 0x44494d, 0x2b4d47, 0x2c5640];
const DRV = { safety: 0xe5533d, quality: 0x3f8fe0, cost: 0x2fb870, delivery: 0x9a6ee0, people: 0xe8b83a, none: 0x8d949b };
const PRESETS = {
  all: { p: [-1, 48, 29], t: [-1, 0, 1.5] },
  intake: { p: [-19, 30, 18], t: [-19, 0, 1] },
  neck: { p: [1.5, 17, 19], t: [1.5, 0.5, 0] },
  after: { p: [15, 30, 18], t: [15, 0, 1] },
  top: { p: [-7, 80, 8], t: [-7, 0, 0.01] }
};
const ease = (u) => u * u * (3 - 2 * u);
function depthAt(x) { if (x <= XC[0]) return DEP[0]; if (x >= XC[5]) return DEP[5]; for (let i = 0; i < 5; i++) if (x <= XC[i + 1]) { const u = (x - XC[i]) / (XC[i + 1] - XC[i]); return DEP[i] + (DEP[i + 1] - DEP[i]) * u; } return DEP[5]; }
const matCache = {};
function mat(c, r, m, e, ei) { const k = [c, r, m, e, ei].join("|"); return matCache[k] || (matCache[k] = new THREE.MeshStandardMaterial({ color: c, roughness: r == null ? 0.6 : r, metalness: m || 0, emissive: e || 0, emissiveIntensity: ei == null ? 1 : ei })); }
function canvasTex(w, h, draw) { const c = document.createElement("canvas"); c.width = w; c.height = h; draw(c.getContext("2d"), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; }

RFV.XC = XC; RFV.DRV = DRV;
RFV.create = function (canvas, stage, labelRoot) {
  let renderer;
  try { renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance" }); } catch (e) { return null; }
  const MAXPR = Math.min(window.devicePixelRatio || 1, 1.5); let pr = MAXPR; const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches; renderer.setPixelRatio(pr);
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap; renderer.shadowMap.autoUpdate = false;
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05; renderer.outputColorSpace = THREE.SRGBColorSpace;
  const scene = new THREE.Scene(); scene.background = new THREE.Color(0x181d23); scene.fog = new THREE.Fog(0x181d23, 90, 230);
  const pm = new THREE.PMREMGenerator(renderer); scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture; scene.environmentIntensity = 0.5;
  const camera = new THREE.PerspectiveCamera(34, 1.7, 0.5, 400); camera.position.set(...PRESETS.all.p);
  const controls = new OrbitControls(camera, canvas); controls.target.set(...PRESETS.all.t); controls.enableDamping = true; controls.dampingFactor = 0.08;
  controls.maxPolarAngle = Math.PI * 0.49; controls.minDistance = 6; controls.maxDistance = 110; controls.screenSpacePanning = false;
  const clampT = { min: new THREE.Vector3(-36, 0, -16), max: new THREE.Vector3(36, 6, 16) };

  scene.add(new THREE.HemisphereLight(0xe8eefb, 0x4a443c, 1.1));
  const sun = new THREE.DirectionalLight(0xffe9cc, 2.3); sun.position.set(14, 44, 26); sun.castShadow = true; sun.shadow.mapSize.set(innerWidth < 900 ? 1024 : 2048, innerWidth < 900 ? 1024 : 2048);
  const sc = sun.shadow.camera; sc.left = -42; sc.right = 42; sc.top = 24; sc.bottom = -24; sc.near = 5; sc.far = 120; sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.04; scene.add(sun, sun.target);

  /* ---------- ground and funnel floor ---------- */
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(260, 160), new THREE.MeshStandardMaterial({ color: 0x2c333b, roughness: 0.9 }));
  ground.rotation.x = -Math.PI / 2; ground.position.y = -0.02; ground.receiveShadow = true; scene.add(ground);
    const stripe = canvasTex(128, 128, (g, w, h) => { g.fillStyle = "#3a1714"; g.fillRect(0, 0, w, h); g.strokeStyle = "#e8b83a"; g.lineWidth = 16; for (let i = -h; i < w + h; i += 40) { g.beginPath(); g.moveTo(i, h); g.lineTo(i + h, 0); g.stroke(); } });
  // Subtle expansion-joint grid and a marked perimeter walkway on the concrete apron.
  const grid = new THREE.GridHelper(100, 20, 0x414b55, 0x343d45); grid.position.y = 0.015; scene.add(grid);
  const apron = new THREE.Mesh(new THREE.PlaneGeometry(61, 1.5), mat(0x555147, .85)); apron.rotation.x = -Math.PI / 2; apron.position.set(0,.025,15.2); apron.receiveShadow = true; scene.add(apron);
  const joint = new THREE.Mesh(new THREE.PlaneGeometry(61,.1), mat(0xe0c786,.75)); joint.rotation.x = -Math.PI / 2; joint.position.set(0,.035,14.48); scene.add(joint);
  const stageEdges = [];
  for (let i = 0; i < 6; i++) {
    const x0 = XC[i] - HW, x1 = XC[i] + HW, d0 = depthAt(x0) / 2, d1 = depthAt(x1) / 2;
    const sh = new THREE.Shape(); sh.moveTo(x0, -d0); sh.lineTo(x1, -d1); sh.lineTo(x1, d1); sh.lineTo(x0, d0); sh.closePath();
    const m = new THREE.Mesh(new THREE.ExtrudeGeometry(sh, { depth: 0.25, bevelEnabled: false }), mat(ZCOL[i], 0.75, 0.05)); m.rotation.x = -Math.PI / 2; m.position.y = 0; m.receiveShadow = true; scene.add(m);
    // Highlight the active zone without changing its project colour or dimensions.
    const outline = new THREE.LineLoop(new THREE.BufferGeometry().setFromPoints([[x0,d0],[x1,d1],[x1,-d1],[x0,-d0]].map(([x,z])=>new THREE.Vector3(x,.38,z))), new THREE.LineBasicMaterial({color:0xf5d990}));
    outline.visible = false; scene.add(outline); stageEdges.push(outline);
    // floor flow arrows along the front walkway
    const ar = new THREE.Shape(); ar.moveTo(1.9, 0); ar.lineTo(1.0, 0.55); ar.lineTo(1.0, 0.2); ar.lineTo(0, 0.2); ar.lineTo(0, -0.2); ar.lineTo(1.0, -0.2); ar.lineTo(1.0, -0.55); ar.closePath();
    for (let k = -1; k <= 1; k++) { const a = new THREE.Mesh(new THREE.ShapeGeometry(ar), new THREE.MeshBasicMaterial({ color: 0xd9d2c0, transparent: true, opacity: 0.35, depthWrite: false, side: THREE.DoubleSide })); a.rotation.x = -Math.PI / 2; a.position.set(XC[i] - 0.9 + k * 3.1, 0.27, depthAt(XC[i]) / 2 - 0.85); scene.add(a); }
    // side rails
    [-1, 1].forEach((sd) => {
      const dx = x1 - x0, dz = sd * (d1 - d0), L = Math.hypot(dx, dz), ang = -Math.atan2(dz, dx);
      const rail = new THREE.Mesh(new THREE.BoxGeometry(L, 0.9, 0.22), mat(0xcfd3d6, 0.5, 0.2)); rail.position.set((x0 + x1) / 2, 0.7, sd * (d0 + d1) / 2); rail.rotation.y = ang; rail.castShadow = true; rail.receiveShadow = true; scene.add(rail);
      const cap = new THREE.Mesh(new THREE.BoxGeometry(L, 0.08, 0.3), mat(0xc9a961, 0.4, 0.5)); cap.position.copy(rail.position); cap.position.y = 1.18; cap.rotation.y = ang; scene.add(cap);
    });
  }
  // end walls of intake and deployment
  [[XC[0] - HW, DEP[0]], [XC[5] + HW, DEP[5]]].forEach(([x, d]) => { const w = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.9, d), mat(0xcfd3d6, 0.5, 0.2)); w.position.set(x, 0.7, 0); scene.add(w); });

  /* ---------- gates ---------- */
  const GC = [0, 0x2ea7a0, 0x3f8fe0, 0xe8872e, 0x2fb870, 0x2fb870];
  const lamps = [];
  for (let i = 1; i <= 5; i++) {
    const x = XC[i] - HW, d = depthAt(x), big = i === 3, h = big ? 5.2 : 4.2, g = new THREE.Group();
    [-1, 1].forEach((sd) => { const p = new THREE.Mesh(new THREE.BoxGeometry(0.4, h, 0.4), mat(0x39424b, 0.5, 0.6)); p.position.set(0, h / 2, sd * (d / 2 - 0.2)); p.castShadow = true; g.add(p); });
    const beam = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.55, d - 0.2), mat(GC[i], 0.4, 0.3, GC[i], 0.25)); beam.position.y = h; beam.castShadow = true; g.add(beam);
    if (big) {
      for (let k = 0; k < 6; k++) { const lm = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.34, 0.9), new THREE.MeshStandardMaterial({ color: 0x222222, emissive: 0x2fb870, emissiveIntensity: 1.6 })); lm.position.set(0.3, h, -3.1 + k * 1.24); g.add(lm); lamps.push(lm); }
    } else { for (let k = 0; k < 3; k++) { const lm = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.26, 0.5), new THREE.MeshBasicMaterial({ color: 0xf0d99a })); lm.position.set(0.3, h, (k - 1) * 1.2); g.add(lm); } }
    g.position.set(x, 0, 0); scene.add(g);
  }

  /* ---------- G3 pads (the work-in-progress limit made physical) ---------- */
  const PADX = [-2.9, 0, 2.9], PADZ = [-1.9, 1.9], padPos = [];
  const pads = [];
  for (let r = 0; r < 2; r++) for (let c = 0; c < 3; c++) {
    const g = new THREE.Group(); const base = new THREE.Mesh(new THREE.BoxGeometry(2.7, 0.12, 2.7), mat(0x2d5a8a, 0.5, 0.3, 0x14385c, 0.5)); base.receiveShadow = true; g.add(base);
    const lock = new THREE.Mesh(new THREE.BoxGeometry(2.7, 0.16, 2.7), new THREE.MeshStandardMaterial({ map: stripe, roughness: 0.6 })); g.add(lock);
    const edge = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(2.7, 0.14, 2.7)), new THREE.LineBasicMaterial({ color: 0xe0c786 })); g.add(edge);
    g.position.set(XC[3] + PADX[c], 0.32, PADZ[r]); scene.add(g); pads.push({ base, lock, g }); padPos.push([XC[3] + PADX[c], PADZ[r]]);
  }

  /* ---------- crates ---------- */
  const unit = new THREE.BoxGeometry(1, 1, 1).translate(0, 0.5, 0), unitEdges = new THREE.EdgesGeometry(unit);
  /* two people walking the apron in front of the funnel, as the PMO and a site lead would */
  const walkers = createFleet(THREE, { scene, mergeGeometries, yardY: 0, reduced: window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches });
  walkers.addWalker({ pts: [[-30, 15.2], [-6, 15.2], [28, 15.2]], speed: 1.2, vest: 0xe0a410, phase: 0.1 }); walkers.addWalker({ pts: [[26, 17], [2, 17], [-28, 17]], speed: 1.0, vest: 0x2d8f9f, phase: 0.55 });
  const crates = {}, order = [];
  const flagMat = { amber: mat(0xe8b83a, 0.5, 0, 0xe8b83a, 0.5), green: mat(0x2fb870, 0.5, 0, 0x2fb870, 0.5), red: mat(0xe5533d, 0.5, 0, 0xe5533d, 0.5) };
  function makeCrate(id) {
    const g = new THREE.Group(), c = { id, g, h: 2, fill: 0, ret: 1, drv: "none", vis: false, tx: 0, tz: 0, ty: 0, fh: 0, sh: 2, flag: null };
    c.shell = new THREE.Mesh(unit, new THREE.MeshStandardMaterial({ color: 0xffffff, transparent: true, opacity: 0.2, roughness: 0.3, depthWrite: false })); c.shell.userData.cid = id;
    c.fillM = new THREE.Mesh(unit, new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.45, metalness: 0.1 })); c.fillM.castShadow = true; c.fillM.receiveShadow = true;
    c.edges = new THREE.LineSegments(unitEdges, new THREE.LineBasicMaterial({ color: 0xffffff }));
    c.flag = new THREE.Group(); const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 1.1, 6), mat(0xcfd3d6, 0.4, 0.5)); pole.position.y = 0.55; const cloth = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.4, 0.04), flagMat.green); cloth.position.set(0.37, 0.9, 0); c.flag.add(pole, cloth); c.cloth = cloth;
    g.add(c.shell, c.fillM, c.edges, c.flag); g.visible = false; scene.add(g); crates[id] = c; order.push(c); return c;
  }
  const ring = new THREE.Mesh(new THREE.RingGeometry(1.5, 1.8, 40), new THREE.MeshBasicMaterial({ color: 0xf0d99a, transparent: true, opacity: 0.8, depthWrite: false })); ring.rotation.x = -Math.PI / 2; ring.visible = false; scene.add(ring);
  const beamM = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 7, 8), new THREE.MeshBasicMaterial({ color: 0xf0d99a, transparent: true, opacity: 0.55 })); beamM.visible = false; scene.add(beamM);

  /* ---------- crew ---------- */
  const people = [];
  function person(vest) {
    const g = new THREE.Group(), L = [];
    function bx(w, h, d, x, y, z, c) { const geo = new THREE.BoxGeometry(w, h, d).translate(x, y, z); const col = new THREE.Color(c), n = geo.attributes.position.count, a = new Float32Array(n * 3); for (let i = 0; i < n; i++) { a[i * 3] = col.r; a[i * 3 + 1] = col.g; a[i * 3 + 2] = col.b; } geo.setAttribute("color", new THREE.BufferAttribute(a, 3)); L.push(geo.toNonIndexed()); }
    bx(0.2, 0.8, 0.22, -0.13, 0.4, 0, 0x2a3138); bx(0.2, 0.8, 0.22, 0.13, 0.4, 0, 0x2a3138); bx(0.52, 0.66, 0.3, 0, 1.12, 0, 0x2c4a6b); bx(0.56, 0.5, 0.34, 0, 1.18, 0, vest); bx(0.12, 0.7, 0.14, -0.34, 1.1, 0, 0x2c4a6b); bx(0.12, 0.7, 0.14, 0.34, 1.1, 0, 0x2c4a6b);
    const body = new THREE.Mesh(mergeGeometries(L), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.9 })); body.castShadow = true; g.add(body);
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.16, 14, 12), mat(0xc79a76, 0.7)); head.position.y = 1.7; head.castShadow = true; g.add(head);
    const hat = new THREE.Mesh(new THREE.SphereGeometry(0.19, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2), mat(0xffffff, 0.4)); hat.position.y = 1.74; g.add(hat);
    g.scale.setScalar(1.35); scene.add(g); const p = { g, tx: 0, tz: 0, busy: false, ph: Math.random() * 6 }; people.push(p); return p;
  }
  for (let i = 0; i < 6; i++) person(0xf26b21);

  /* ---------- labels ---------- */
  const v3 = new THREE.Vector3();
  function lbl(cls) { const d = document.createElement("div"); d.className = cls; labelRoot.appendChild(d); return d; }
  const NAMES = ["G0 Concept", "G1 Initiation", "G2 Planned", "G3 Execution", "G4 Transfer and tracking", "G5 Sustainment"];
  const zl = NAMES.map((n, i) => { const d = lbl("lf-lbl lf-tag lf-tag-n"); d.textContent = n; return d; });
  const fl = lbl("lf-lbl lf-tag info"); fl.style.visibility = "hidden";
  let W = 1000, H = 600, zoneText = NAMES.slice();
  function updateLabels() { zoneText.forEach((t,i) => { zl[i].textContent = W < 700 ? t.split(" ")[0] + (t.indexOf("·") > 0 ? " " + t.slice(t.indexOf("·")) : "") : t; }); }
  RFV.setActive = function(i) { zl.forEach((d,k)=>d.classList.toggle("rf-lbl-active",i===k)); stageEdges.forEach((d,k)=>d.visible=i===k); };
  function place(el, x, y, z) { v3.set(x, y, z).project(camera); if (v3.z > 1 || v3.z < -1 || Math.abs(v3.x) > 1.15 || Math.abs(v3.y) > 1.15) { el.style.visibility = "hidden"; return; } el.style.visibility = "visible"; el.style.transform = "translate(" + ((v3.x * 0.5 + 0.5) * W - el.offsetWidth / 2).toFixed(1) + "px," + ((-v3.y * 0.5 + 0.5) * H - el.offsetHeight - 4).toFixed(1) + "px)"; }
  function resize() { W = stage.clientWidth || 1000; H = stage.clientHeight || 600; renderer.setPixelRatio(Math.min(pr, Math.sqrt(2200000/(W*H)))); renderer.setSize(W, H, false); updateLabels(); canvas.style.width = "100%"; canvas.style.height = "100%"; camera.aspect = W / H; camera.fov = W / H < 1 ? 62 : 34; camera.updateProjectionMatrix(); freeFrame(camera, stage, W, H); camera.zoom = 1; if (W >= 900) { let L = 0, R = 0; const sr = stage.getBoundingClientRect(); document.querySelectorAll(".lf-panel").forEach((p) => { const cs = getComputedStyle(p); if (cs.display === "none") return; const r = p.getBoundingClientRect(); if (r.width < 10) return; if (r.left + r.width / 2 < sr.left + W / 2) L = Math.max(L, r.right - sr.left); else R = Math.max(R, sr.right - r.left); }); camera.zoom = Math.max(0.7, Math.min(1, 0.8 * (W - L - R - 24) / (0.9 * H))); } camera.updateProjectionMatrix();
    if (W < 900) { const sheet = document.querySelector(".lf-panel.open"); let bottom = H; if (sheet) { const r = sheet.getBoundingClientRect(), sr = stage.getBoundingClientRect(); bottom = Math.max(160, r.top - sr.top); } const top = 70, cy = top + (bottom - top) / 2; camera.setViewOffset(W, H, 0, H / 2 - cy, W, H); camera.updateProjectionMatrix(); }
    renderer.shadowMap.needsUpdate = true; }
  resize(); watchPanels(stage, resize); if (camera.aspect < 1) { camera.position.set(0, 86, 58); controls.target.set(0, 0, 0.5); }
  if (window.ResizeObserver) new ResizeObserver(resize).observe(stage);
  let tween = null;
  controls.addEventListener("start", () => { tween = null; document.querySelectorAll("[data-cam]").forEach(b=>b.setAttribute("aria-pressed","false")); });
  RFV.goto = function (name) { let p = PRESETS[name]; if (!p) return;
    document.querySelectorAll("[data-cam]").forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.cam===name)));
    if (camera.aspect < 1) { const k = name === "all" ? 1.4 : name === "top" ? 1.3 : 1.6, t = p.t, q = p.p; p = { t: t, p: [t[0] + (q[0] - t[0]) * k, t[1] + (q[1] - t[1]) * k, t[2] + (q[2] - t[2]) * k] }; } tween = { t: 0, p0: camera.position.clone(), t0: controls.target.clone(), p1: new THREE.Vector3(...p.p), t1: new THREE.Vector3(...p.t) }; if(reduced){camera.position.copy(tween.p1);controls.target.copy(tween.t1);tween=null;controls.update();} };

  /* ---------- state from the game ---------- */
  let snap = null, focusId = null, selId = null, moving = true;
  const STX = { g0: 0, g1: 1, g2: 2, g3: 3, g4: 4, g5: 5, closed: 5 };
  function layout(list, zi, W0, D0) {
    const n = list.length; if (!n) return;
    const cols = Math.max(1, Math.min(n, Math.ceil(Math.sqrt(n * W0 / D0)))), rows = Math.ceil(n / cols);
    const sx = Math.min(2.7, W0 / cols), sz = Math.min(2.7, D0 / rows);
    list.forEach((c, k) => { const r = Math.floor(k / cols), cc = k % cols; c.tx = XC[zi] + (cc - (cols - 1) / 2) * sx; c.tz = -D0 / 2 + sz / 2 + r * sz - 0.4; c.ty = 0.26 + (sx < 1.8 && sz < 1.8 ? (k % 2) * 0.0 : 0); });
  }
  RFV.set = function (s) {
    snap = s; const by = {}; s.items.forEach((it) => { by[it.id] = it; }); order.forEach(c=>{if(!by[c.id]){c.vis=false;c.shown=false;c.g.visible=false;}});
    const zones = [[], [], [], [], [], []];
    s.items.forEach((it) => {
      const c = crates[it.id] || makeCrate(it.id), show = STX[it.st] != null;
      const col = DRV[it.drv || "none"]; c.shell.material.color.setHex(col); c.fillM.material.color.setHex(col); c.edges.material.color.setHex(col); c.drv = it.drv;
      c.h = 0.9 + it.effort * 0.2; c.fill = it.st === "g0" || it.st === "g1" || it.st === "g2" ? 0 : (it.st === "g3" ? it.fill : 1); c.ret = it.ret == null ? 1 : it.ret; c.st = it.st; c.vis = show; c.name = it.name; c.noCase = !!it.noCase;
      c.shell.material.opacity = it.st === "g0" && it.noCase ? 0.12 : 0.22; c.fillM.material.color.setHex(it.st === "g0" && it.noCase ? 0x8d949b : col);
      const fg = it.st === "g4" ? (it.fail ? "red" : "amber") : it.st === "g5" ? "green" : it.st === "closed" ? (it.mode === "now" ? "red" : "green") : null;
      c.flag.visible = !!fg; if (fg) c.cloth.material = flagMat[fg];
      if (show) zones[STX[it.st]].push(c); else { c.g.visible = false; c.shown = false; }
    });
    zones.forEach((z, i) => { if (i === 3) return; layout(z, i, 8.2, Math.max(4, depthAt(XC[i]) - 2.6)); });
    // G3 sits on the pads while there are six or fewer, then it packs tighter
    const g3 = zones[3]; if (g3.length <= 6) g3.forEach((c, k) => { c.tx = padPos[k][0]; c.tz = padPos[k][1]; c.ty = 0.38; }); else layout(g3, 3, 8.4, 5.6);
    // crew
    const open = s.limit == null ? 6 : Math.min(6, s.limit);
    pads.forEach((p, k) => { const isOpen = k < open; p.lock.visible = !isOpen; p.base.visible = isOpen; });
    lamps.forEach((lm, k) => { const ok = k < open; lm.material.emissive.setHex(ok ? 0x2fb870 : 0xe5533d); lm.material.color.setHex(ok ? 0x103a24 : 0x4a1510); });
    people.forEach((p, k) => {
      if (g3.length) { const c = g3[k % g3.length], j = Math.floor(k / g3.length); p.tx = c.tx + (j % 2 ? 1.15 : -1.15) * (1 + Math.floor(j / 2) * 0.4); p.tz = c.tz + 0.5 + Math.floor(j / 2) * 0.6; p.busy = true; }
      else { p.tx = XC[3] - 3 + k * 1.2; p.tz = 4.6; p.busy = false; }
    });
    order.forEach((c) => { if (c.vis && !c.shown) { c.g.position.set(c.tx, c.ty || 0.26, c.tz); c.shown = true; c.g.visible = true; } });
    moving = true;
  };
  RFV.focus = function (id) { focusId = id; };
  RFV.setZones = function (arr) { zoneText=arr.slice(); updateLabels(); };
  RFV.select = function (id) { selId = id; };
  const ray = new THREE.Raycaster(), ptr = new THREE.Vector2(); let downAt = null;
  canvas.addEventListener("pointerdown", (e) => { downAt = e.isPrimary && e.button === 0 ? { x: e.clientX, y: e.clientY, id: e.pointerId } : null; });
  canvas.addEventListener("pointercancel", () => { downAt = null; });
  canvas.addEventListener("pointerup", (e) => { const start = downAt; downAt = null; if (!start || start.id !== e.pointerId || Math.hypot(e.clientX - start.x, e.clientY - start.y) > 6) return; const r = canvas.getBoundingClientRect(); if (!r.width || !r.height) return; ptr.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1); ray.setFromCamera(ptr, camera); const hit = ray.intersectObjects(order.filter((c) => c.vis).map((c) => c.shell))[0]; if (hit && RFV.onPick) RFV.onPick(hit.object.userData.cid); });
  canvas.style.cursor = "grab";

  /* ---------- frame ---------- */
  let clockT = performance.now(), frames = 0, acc = 0, shadowTick = 0;
  function frame(dtOverride) {
    const now = performance.now(), dt = dtOverride != null ? dtOverride : Math.min(0.1, (now - clockT) / 1000); clockT = now; const tt = now / 1000;
    if (dtOverride == null) { frames++; acc += dt; if (acc > 1.5) { const fps = frames / acc; RFV.fps = fps; if (fps < 24 && pr > 0.7) { pr = Math.max(0.7, pr * 0.85); resize(); } else if (fps > 52 && pr < MAXPR) { pr = Math.min(MAXPR, pr * 1.1); resize(); } frames = 0; acc = 0; } }
    if (tween) { tween.t = Math.min(1, tween.t + dt / 1.1); const k = ease(tween.t); camera.position.lerpVectors(tween.p0, tween.p1, k); controls.target.lerpVectors(tween.t0, tween.t1, k); if (tween.t >= 1) tween = null; }
    controls.target.clamp(clampT.min, clampT.max); controls.update();
    let any = false; const kk = reduced ? 1 : 1 - Math.exp(-dt * 6);
    order.forEach((c) => {
      if (!c.vis) return; c.g.visible = true; const g = c.g;
      const dx = c.tx - g.position.x, dz = c.tz - g.position.z;
      if (Math.abs(dx) > 0.01 || Math.abs(dz) > 0.01) { g.position.x += dx * kk; g.position.z += dz * kk; any = true; }
      g.position.y += ((c.ty || 0.26) - g.position.y) * kk;
      const fhT = c.h * c.fill * (c.st === "closed" || c.st === "g5" || c.st === "g4" ? c.ret : 1); c.fh += (fhT - c.fh) * kk; if (Math.abs(fhT - c.fh) > 0.004) any = true;
      const wide = c.st === "g0" || c.st === "g1" ? 1.55 : 1.7;
      c.shell.scale.set(wide, c.h, wide); c.edges.scale.copy(c.shell.scale); c.fillM.scale.set(wide - 0.08, Math.max(0.001, c.fh), wide - 0.08); c.fillM.visible = c.fh > 0.01;
      c.flag.position.set(-0.4, c.h, 0.4); c.flag.visible = c.flag.visible;
    });
    people.forEach((p) => { const dx = p.tx - p.g.position.x, dz = p.tz - p.g.position.z, L = Math.hypot(dx, dz); if (L > 0.05) { const s = reduced ? L : Math.min(L, dt * 3); p.g.position.x += dx / L * s; p.g.position.z += dz / L * s; p.g.rotation.y = Math.atan2(dx, dz); p.g.position.y = 0.26 + Math.abs(Math.sin(tt * 10)) * 0.05; any = true; } else { p.g.position.y = 0.3 + (p.busy ? Math.abs(Math.sin(tt * 5 + p.ph)) * 0.05 : 0); p.g.rotation.y += (Math.PI - p.g.rotation.y) * Math.min(1, dt * 4); } });
    // focus ring and label
    const fc = focusId && crates[focusId], sel = selId && crates[selId], t = fc && fc.vis ? fc : sel && sel.vis ? sel : null;
    if (t) { ring.visible = true; ring.position.set(t.g.position.x, 0.32, t.g.position.z); const sc2 = reduced ? 1 : 0.9 + 0.08 * Math.sin(tt * 4); ring.scale.set(sc2, sc2, sc2); beamM.visible = true; beamM.position.set(t.g.position.x, t.h + 4.1, t.g.position.z); fl.textContent = t.name; fl.style.visibility = "visible"; place(fl, t.g.position.x, t.h + 7.7, t.g.position.z); } else { ring.visible = false; beamM.visible = false; fl.style.visibility = "hidden"; }
    zl.forEach((d, i) => place(d, XC[i], 0.4, -depthAt(XC[i]) / 2 + (i === 3 ? 0.3 : 0.6)));
    if (any || tween || dtOverride != null) renderer.shadowMap.needsUpdate = true; else if ((++shadowTick & 7) === 0) renderer.shadowMap.needsUpdate = true;
    walkers.update(dt); renderer.render(scene, camera);
  }
  RFV.frame = frame; RFV.crates = crates; RFV.cam = camera; RFV.ctl = controls;
  const still = /[?&]still=1/.test(location.search);
  let visible = true;
  if ("IntersectionObserver" in window) new IntersectionObserver(entries => { visible=entries[0].isIntersecting; }).observe(stage);
  function loop(now) { if (!document.hidden && visible) frame(); else { clockT=now; frames=0; acc=0; } requestAnimationFrame(loop); }
  if (!still) requestAnimationFrame(loop);
  RFV.ready = true; return RFV;
};
document.dispatchEvent(new Event("rfv-ready"));
