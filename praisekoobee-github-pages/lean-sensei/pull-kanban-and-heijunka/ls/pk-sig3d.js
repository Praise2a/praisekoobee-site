/* Pull and heijunka simulator: the "Kanban signals" 3D plant (module). Uses the shared kit /lean-sensei/shared/ls3d-kit.js.
   One hall, seven signals. The view draws one period of a trace from JD.pk.sig.trace and never decides anything: where a card, triangle, empty bin, scan or card token goes
   is read from the events of that period. Bins on the rack, lane or shelf are stock; bins on the conveyor are being made.
   API: window.PKS3D.create(host, opts) -> view | null.  view.show(step, frac, info), view.event('step'), view.render(dt), view.camera(name), view.nudge(), view.dispose() */
import { addDock } from "/lean-sensei/shared/ls3d-dock.js";
import kit from "/lean-sensei/shared/ls3d-kit.js";
const { THREE, COL } = kit;
const RACK_COLS = 8, RACK_SLOTS = 24, RACK_X0 = -3.85, RACK_DX = 1.1, RACK_Z = -3, CONV_X0 = -17, CONV_X1 = -6, CONV_Y = 0.95, CONV_Z = -3;
const BOARD = { x: -7.4, z: -7.2, cols: 6 }, DROP = [12.2, 0.9, 1.2], FLOOR = { x0: -9, z0: 4.2, cols: 16, rows: 5 }, CELL = [-19.5, 2.2, 1.5], SCAN = [11.2, 1.3, 0.2], SCREEN = [-17.2, 1.5, -6.2], MAXB = 420;
const slotPos = (s) => [RACK_X0 + (s % RACK_COLS) * RACK_DX, 0.52 + Math.floor(s / RACK_COLS) * 0.9, RACK_Z + 0.1];
function floorPos(k) { const per = FLOOR.cols * FLOOR.rows, lay = Math.floor(k / per), r = k % per; return [FLOOR.x0 + (r % FLOOR.cols) * 1.12, 0.3 + Math.min(lay, 7) * 0.5, FLOOR.z0 + Math.floor(r / FLOOR.cols) * 1.0]; }
const laneSp = (n) => Math.min(1.5, 14.5 / Math.max(1, n)), laneX = (k, n) => 9 - k * laneSp(n);
const SHELF = [8.4, 10.8];
function binPos(type, k, info) {
  if (type === "twobin") return k < 2 ? [SHELF[k], 0.62, RACK_Z - 0.2] : floorPos(k - 2);
  if (type === "fifo") { const n = info.K || 10; return k < n ? [laneX(k, n), 0.58, RACK_Z] : floorPos(k - n); }
  return k < RACK_SLOTS ? slotPos(k) : floorPos(k - RACK_SLOTS);
}
function boardPeg(i) { return [BOARD.x - 1.35 + (i % BOARD.cols) * 0.54, 1.95 - Math.floor(i / BOARD.cols) * 0.42, BOARD.z + 0.14]; }

function create(host, opts) {
  opts = opts || {};
  const S = kit.stage(host, { label: opts.label || "Real-time 3D view of a plant with a machining cell, a store and a customer line, showing how each kind of pull signal travels. The figures below list the same state.", renderer: opts.renderer, capture: opts.capture });
  let dockY = null;
  if (!S) return null;
  const cap = kit.caption(host, { text: "", key: [["#888", "x"]] });
  const setCap = (text, key) => { const p = cap.querySelector("p"), kk = cap.querySelector(".ls3d-key"); if (p) p.textContent = text; if (kk) { kk.textContent = ""; key.forEach((q) => { const sp = document.createElement("span"), u = document.createElement("u"); u.style.background = q[0]; sp.appendChild(u); sp.appendChild(document.createTextNode(q[1])); kk.appendChild(sp); }); } };
  const { statics, dyn, M } = S, tmp = new THREE.Object3D();
  S.scene.fog.near = 80; S.scene.fog.far = 190;
  kit.hall(S, -26, 26, 24, { open: true, noRoof: true }); dockY = addDock(kit, S, { xEdge: 26, z: 0, label: "Customer pickup", logo: "CUSTOMER", cab: 0x2f5d8c, ambientFirst: 7, ambientEvery: 45 });
  const B = kit.builder();
  kit.machineModel("form", B, -21.5, 2.6); kit.machineModel("cut", B, -21.5, -4.8);
  kit.person(B, -19.4, 4.9, Math.PI * 0.6, 0xf08a2a); kit.person(B, -19.4, -2.7, Math.PI * 0.4, 0xd8e02a);
  const cl = CONV_X1 - CONV_X0; B.bx("m", cl, 0.08, 0.9, CONV_X0 + cl / 2, 0.8, CONV_Z, 0x5a6166);
  for (let r = 0; r < cl / 0.35; r++) B.cy("m", 0.05, 0.05, 0.8, CONV_X0 + 0.2 + r * 0.35, 0.87, CONV_Z, 0x9ba2a6, "z", 8);
  for (let x = CONV_X0 + 1; x < CONV_X1; x += 2.2) { B.bx("m", 0.1, 0.8, 0.1, x, 0.4, CONV_Z - 0.4, 0x4f585d); B.bx("m", 0.1, 0.8, 0.1, x, 0.4, CONV_Z + 0.4, 0x4f585d); }
  kit.machineModel("pack", B, 16.5, -2.2); B.bx("x", 3.0, 0.1, 1.3, DROP[0] + 0.1, 0.78, DROP[2], 0x8c6a42);
  [[-1.3, -0.5], [1.5, 0.5], [-1.3, 0.5], [1.5, -0.5]].forEach((p) => B.bx("m", 0.1, 0.78, 0.1, DROP[0] + p[0], 0.39, DROP[2] + p[1], 0x4f585d));
  kit.person(B, 14.4, -0.2, Math.PI * 0.5, 0xf08a2a); kit.person(B, 14.6, 2.6, Math.PI * 0.5, 0xd8e02a);
  B.bx("m", 0.12, 4.6, 0.12, 12.2, 2.3, -5.4, 0x4f585d); B.bx("m", 4.0, 0.12, 0.12, 14.2, 4.6, -5.4, 0x4f585d);
  statics.add(kit.toGroup(B, M));
  const mk = new THREE.Mesh(new THREE.PlaneGeometry(FLOOR.cols * 1.12 + 1, FLOOR.rows + 1), new THREE.MeshBasicMaterial({ map: kit.hatch(), transparent: true, opacity: 0.35, depthWrite: false })); mk.rotation.x = -Math.PI / 2; mk.position.set(FLOOR.x0 + FLOOR.cols * 0.56 - 0.5, 0.012, FLOOR.z0 + FLOOR.rows * 0.5 - 0.5); statics.add(mk);
  const stencil = (t, x, z) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(4.2, 1.05), new THREE.MeshBasicMaterial({ map: kit.stencil(t), transparent: true, depthWrite: false })); m.rotation.x = -Math.PI / 2; m.position.set(x, 0.02, z); statics.add(m); };
  stencil("CELL", -17, 4.6); stencil("OVERFLOW", FLOOR.x0 + FLOOR.cols * 0.56, FLOOR.z0 + FLOOR.rows + 0.9);

  /* ---- per-signal props, built once and shown one at a time ---- */
  const G = {}; const grp = (k) => { const g = new THREE.Group(); g.visible = false; statics.add(g); G[k] = g; return g; };
  { const b = kit.builder(), g = grp("rack"); /* flow rack for kanban, triangle, supplier, e-kanban, CONWIP */
    for (let c = 0; c <= RACK_COLS; c++) b.bx("p", 0.08, 3.1, 1.2, RACK_X0 - RACK_DX / 2 + c * RACK_DX, 1.55, RACK_Z, 0x2f5f8a);
    for (let t = 0; t < 3; t++) { b.bx("m", RACK_COLS * RACK_DX, 0.06, 1.2, RACK_X0 + (RACK_COLS - 1) * RACK_DX / 2, 0.27 + t * 0.9, RACK_Z, 0xa8b0b4); b.bx("p", RACK_COLS * RACK_DX, 0.07, 0.08, RACK_X0 + (RACK_COLS - 1) * RACK_DX / 2, 0.45 + t * 0.9, RACK_Z + 0.62, COL.yellow); }
    b.bx("p", RACK_COLS * RACK_DX, 0.12, 0.1, RACK_X0 + (RACK_COLS - 1) * RACK_DX / 2, 3.12, RACK_Z + 0.55, 0x2f5f8a); g.add(kit.toGroup(b, M)); }
  { const b = kit.builder(), g = grp("board"); b.bx("m", 0.1, 2.5, 0.1, BOARD.x - 1.6, 1.25, BOARD.z, 0x4f585d); b.bx("m", 0.1, 2.5, 0.1, BOARD.x + 1.6, 1.25, BOARD.z, 0x4f585d); b.bx("p", 3.5, 2.0, 0.1, BOARD.x, 1.7, BOARD.z, 0xe8e4d8); b.bx("p", 3.6, 0.3, 0.14, BOARD.x, 2.8, BOARD.z, COL.green);
    for (let i = 0; i < 24; i++) { const p = boardPeg(i); b.bx("m", 0.04, 0.04, 0.05, p[0], p[1] + 0.2, p[2] - 0.05, 0x777777); } g.add(kit.toGroup(b, M)); }
  { const b = kit.builder(), g = grp("shelf"); /* two-bin shelf at the point of use */
    for (const x of [SHELF[0] - 1.2, SHELF[1] + 1.2, (SHELF[0] + SHELF[1]) / 2]) b.bx("p", 0.1, 1.5, 1.4, x, 0.75, RACK_Z - 0.2, 0x2f5f8a);
    b.bx("m", 5.6, 0.08, 1.4, (SHELF[0] + SHELF[1]) / 2, 0.22, RACK_Z - 0.2, 0xa8b0b4); b.bx("p", 5.6, 0.08, 0.1, (SHELF[0] + SHELF[1]) / 2, 0.4, RACK_Z + 0.5, COL.yellow); b.bx("p", 5.6, 0.1, 0.1, (SHELF[0] + SHELF[1]) / 2, 1.52, RACK_Z + 0.3, 0x2f5f8a);
    b.bx("p", 2.1, 0.06, 1.2, SHELF[0], 0.1, RACK_Z - 0.2, COL.green); b.bx("p", 2.1, 0.06, 1.2, SHELF[1], 0.1, RACK_Z - 0.2, 0xe0b02a); g.add(kit.toGroup(b, M)); }
  { const b = kit.builder(), g = grp("lane"); /* FIFO lane: rails with a mark for every position */
    const n = 10, sp = laneSp(n), len = n * sp + 0.6; b.bx("m", len, 0.08, 1.1, 9.4 - len / 2 + 0.3, 0.3, RACK_Z, 0x5a6166);
    b.bx("p", len, 0.12, 0.08, 9.4 - len / 2 + 0.3, 0.42, RACK_Z - 0.62, COL.yellow); b.bx("p", len, 0.12, 0.08, 9.4 - len / 2 + 0.3, 0.42, RACK_Z + 0.62, COL.yellow);
    for (let k = 0; k <= n; k++) b.bx("p", 0.06, 0.02, 1.2, 9.75 - k * sp, 0.37, RACK_Z, 0xe8e4d8);
    for (let k = 0; k < n; k++) b.cy("m", 0.05, 0.05, 1.0, 9 - k * sp, 0.37, RACK_Z, 0x9ba2a6, "z", 8);
    g.add(kit.toGroup(b, M)); }
  { const b = kit.builder(), g = grp("conwip"); /* three stations along the line, a return rail over the top */
    [-15.2, -11.6, -8.2].forEach((x, i) => { b.bx("m", 2.4, 1.1, 1.8, x, 0.55, CONV_Z - 1.6, 0x3d6a8a); b.bx("p", 1.6, 0.9, 1.4, x, 1.55, CONV_Z - 1.6, 0x506f86); b.bx("p", 0.9, 0.55, 0.05, x, 1.5, CONV_Z - 0.88, 0x1a2430); b.cy("m", 0.08, 0.08, 0.5, x + 0.9, 2.25, CONV_Z - 1.6, 0x8a9094); });
    b.bx("m", 0.08, 4.3, 0.08, -17, 2.15, CONV_Z + 1.2, 0x4f585d); b.bx("m", 0.08, 4.3, 0.08, 1.2, 2.15, CONV_Z + 1.2, 0x4f585d); b.bx("p", 18.4, 0.08, 0.08, -7.9, 4.3, CONV_Z + 1.2, COL.yellow); g.add(kit.toGroup(b, M)); }
  { const b = kit.builder(), g = grp("screen"); /* order screen at the cell, scanner at the customer line */
    b.bx("m", 0.08, 1.6, 0.08, SCREEN[0], 0.8, SCREEN[2], 0x4f585d); b.bx("p", 1.5, 0.95, 0.07, SCREEN[0], 1.9, SCREEN[2], 0x15181c); b.bx("e", 1.32, 0.78, 0.02, SCREEN[0], 1.9, SCREEN[2] + 0.05, 0x1f6f5a);
    b.bx("m", 0.08, 1.3, 0.08, SCAN[0], 0.65, SCAN[2], 0x4f585d); b.bx("p", 0.5, 0.34, 0.2, SCAN[0], 1.4, SCAN[2], 0x2a2f33); b.bx("e", 0.3, 0.1, 0.02, SCAN[0], 1.44, SCAN[2] + 0.11, 0x3ddc6a);
    b.bx("m", 1.4, 0.06, 0.9, -12.5, 0.78, -8.4, 0x8c6a42); b.bx("m", 0.06, 0.78, 0.06, -13.1, 0.39, -8.4, 0x4f585d); b.bx("m", 0.06, 0.78, 0.06, -11.9, 0.39, -8.4, 0x4f585d); g.add(kit.toGroup(b, M)); }
  { const b = kit.builder(), g = grp("truck"); /* the supplier's route truck and the card box at the store */
    b.bx("p", 7, 2.5, 2.4, 0, 2.15, 0, 0xe6e2da); b.bx("p", 2.3, 2.2, 2.3, 4.6, 1.5, 0, 0x2f5d8c); b.bx("x", 0.05, 0.9, 2.0, 5.77, 2.0, 0, 0x1a2430);
    [[-2.2, 1.0], [-2.2, -1.0], [-1.1, 1.0], [-1.1, -1.0], [4.4, 1.0], [4.4, -1.0]].forEach((w) => b.cy("x", 0.5, 0.5, 0.35, w[0], 0.5, w[1], 0x161616, "z"));
    const t = kit.toGroup(b, M); t.rotation.y = Math.PI; g.add(t); g.position.set(-40, 0, 10.6); g.visible = false; }
  { const b = kit.builder(), g = grp("cardbox"); b.bx("m", 0.1, 1.0, 0.1, -9.6, 0.5, 8.9, 0x4f585d); b.bx("p", 0.8, 0.5, 0.5, -9.6, 1.1, 8.9, 0xe6e2da); b.bx("p", 0.7, 0.05, 0.4, -9.6, 1.37, 8.9, 0x3f8f5a); g.add(kit.toGroup(b, M)); }
  const truck = G.truck, tri = (() => { const m = new THREE.Mesh(new THREE.ConeGeometry(0.55, 0.8, 3), new THREE.MeshStandardMaterial({ color: 0xd9352a, roughness: 0.45, emissive: 0x4a0d09, emissiveIntensity: 0.8 })); m.castShadow = true; m.visible = false; dyn.add(m); return m; })();
  const ring = (() => { const m = new THREE.Mesh(new THREE.TorusGeometry(0.65, 0.14, 10, 24), new THREE.MeshStandardMaterial({ color: 0xe3b23c, roughness: 0.35, metalness: 0.5, emissive: 0x5a3f08 })); m.visible = false; dyn.add(m); return m; })();

  /* ---- moving parts: bins (instanced), then a pool of cards and pulses ---- */
  const bodyG = (() => { const b = kit.builder(); b.bx("p", 0.9, 0.05, 0.6, 0, 0.025, 0, 0x2d5f8f); b.bx("p", 0.9, 0.4, 0.04, 0, 0.22, 0.28, 0x3a6fa0); b.bx("p", 0.9, 0.4, 0.04, 0, 0.22, -0.28, 0x3a6fa0); b.bx("p", 0.04, 0.4, 0.6, 0.43, 0.22, 0, 0x3a6fa0); b.bx("p", 0.04, 0.4, 0.6, -0.43, 0.22, 0, 0x3a6fa0); b.bx("p", 0.3, 0.08, 0.04, 0, 0.4, 0.3, 0xe8e4d8); return kit.mergeGeometries(b.L.p, false); })();
  const fillG = new THREE.BoxGeometry(0.8, 0.36, 0.5); kit.tint(fillG, 0xe0ac2b); fillG.translate(0, 0.18, 0);
  const bins = new THREE.InstancedMesh(bodyG, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.55, metalness: 0.1 }), MAXB), fills = new THREE.InstancedMesh(fillG, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.5, metalness: 0.3 }), MAXB);
  [bins, fills].forEach((m) => { m.castShadow = true; m.receiveShadow = true; m.count = 0; m.frustumCulled = false; dyn.add(m); });
  const cardGeo = new THREE.BoxGeometry(0.46, 0.32, 0.03), pulseGeo = new THREE.SphereGeometry(0.22, 12, 10), pool = [];
  for (let i = 0; i < 40; i++) { const m = new THREE.Mesh(cardGeo, new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.45, emissive: 0x222222 })); m.visible = false; dyn.add(m); pool.push({ m, free: true, card: true }); }
  for (let i = 0; i < 10; i++) { const m = new THREE.Mesh(pulseGeo, new THREE.MeshBasicMaterial({ color: 0x35d0e0 })); m.visible = false; dyn.add(m); pool.push({ m, free: true, card: false }); }
  const sc = []; for (let i = 0; i < 30; i++) { const m = new THREE.Mesh(cardGeo, new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.45, emissive: 0x222222 })); m.visible = false; dyn.add(m); sc.push(m); }
  const fork = kit.forkliftModel(M); dyn.add(fork);
  const mv1 = kit.moverFor("form", M, -21.5, 2.6), mv2 = kit.moverFor("cut", M, -21.5, -4.8); dyn.add(mv1.group); dyn.add(mv2.group);
  const lamp = (x, y, z) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.5, 14), new THREE.MeshStandardMaterial({ color: 0x222222, emissive: 0x000000, emissiveIntensity: 2.4 })); m.position.set(x, y, z); dyn.add(m); return m; };
  const andon = lamp(12.2, 4.9, -5.4), cellLamp = lamp(-19.9, 2.6, 4.0);
  const labs = {}; [["cell", -19, 6.2, -2], ["store", 0, 5.2, RACK_Z], ["sig", -2, 7.3, -7.2], ["cust", 15, 5.8, -0.5], ["floor", FLOOR.x0 + 8, 2.6, FLOOR.z0 + FLOOR.rows + 0.5]].forEach((l) => { const s = kit.labelSprite(); s.position.set(l[1], l[2], l[3]); dyn.add(s); labs[l[0]] = s; });
  const info = { type: "kanban", C: 12, K: 10, L: 4, broken: false };
  const flying = [], flights = []; let prev = null, t = 0, last = null, frac = 0, shown = "", truckUntil = 0, trigTarget = null;
  const place = (inst, n, p, sc, ry) => { tmp.position.set(p[0], p[1], p[2]); tmp.rotation.set(0, ry || 0, 0); tmp.scale.set(sc || 1, sc || 1, sc || 1); tmp.updateMatrix(); inst.setMatrixAt(n, tmp.matrix); };
  const putBin = (n, p, fill, ry, sc) => { place(bins, n, p, sc, ry); tmp.scale.set(sc || 1, Math.max(0.001, fill) * (sc || 1), sc || 1); tmp.updateMatrix(); fills.setMatrixAt(n, tmp.matrix); };
  const grab = (card) => pool.find((p) => p.free && p.card === card);
  function fly(a, b, o) { const p = grab(!o.pulse); if (!p) return; p.free = false; p.m.visible = false; p.m.scale.setScalar(p.card ? 1.7 : 1.5); if (o.color != null) { if (p.card) { p.m.material.color.setHex(o.color); p.m.material.emissive.setHex(o.glow || 0x222222); } else p.m.material.color.setHex(o.color); } flights.push({ p, a, b, t: -(o.delay || 0), d: o.d || 0.9, arc: o.arc == null ? 1.2 : o.arc, spin: !!o.spin, scale: o.scale || 1 }); }
  const sizeOf = () => info.type === "twobin" ? 1.9 : 1;
  const bp = (k) => binPos(info.type, k, info);
  const BARE = { kanban: ["rack", "board"], triangle: ["rack"], twobin: ["shelf"], supplier: ["rack", "truck", "cardbox"], ekanban: ["rack", "screen"], fifo: ["lane"], conwip: ["rack", "conwip"] };
  const KEYS = {
    kanban: [["#2d7fd0", "withdrawal card (move)"], ["#3f8f5a", "production card (make)"], ["#4aa3df", "parts in the rack"], ["#e0832a", "extra stock on the floor"]],
    triangle: [["#d9352a", "triangle (signal card)"], ["#4aa3df", "parts in the rack"], ["#e0832a", "extra stock on the floor"]],
    twobin: [["#3f8f5a", "front bin (in use)"], ["#e0b02a", "reserve bin"], ["#4aa3df", "bins"], ["#d23a2e", "customer line short"]],
    supplier: [["#3f8f5a", "kanban card going out"], ["#4aa3df", "containers in the store"], ["#e0832a", "extra stock on the floor"]],
    ekanban: [["#35d0e0", "scan signal"], ["#e0832a", "order keyed in over the limit"], ["#4aa3df", "parts in the rack"]],
    fifo: [["#4aa3df", "containers in the lane, oldest at the customer end"], ["#e0832a", "containers pushed onto the floor"], ["#d23a2e", "stop signal"]],
    conwip: [["#e3b23c", "CONWIP card"], ["#4aa3df", "jobs and finished parts"], ["#e0832a", "extra stock on the floor"]]
  };
  const TEXT = {
    kanban: "Customer takes a container, its withdrawal card (blue) moves it and its production card (green) goes to the board, which tells the cell to make one.",
    triangle: "A triangle sits in the stack at the reorder point. When the stack falls to it, the triangle goes to the cell and one batch is made.",
    twobin: "The customer line works from the front bin. When it is empty, it goes back for refill and the reserve bin is opened. The empty bin is the signal.",
    supplier: "Cards wait in the box until the supplier's route truck comes. The truck takes them away and brings the containers back later.",
    ekanban: "A scan at the customer line sends the signal at once to the order screen at the cell. There are no cards, so the limit must be kept visible.",
    fifo: "Containers wait in order between the cell and the customer line. When the lane is full the cell stops. The oldest container leaves first.",
    conwip: "One card loop around the whole line. A card returns to the start when a finished job leaves the end, and only then is the next job released."
  };
  function setType(id) { if (shown === id) return; shown = id; info.type = id; Object.keys(G).forEach((k) => { G[k].visible = (BARE[id] || []).indexOf(k) >= 0; }); G.truck.position.x = -40; flying.length = 0; flights.splice(0).forEach((f) => { f.p.free = true; f.p.m.visible = false; }); prev = null; tri.visible = id === "triangle"; ring.visible = id === "conwip"; trigTarget = null; setCap(TEXT[id], KEYS[id]); }

  const view = {
    canvas: S.canvas,
    show(step, f, inf) { last = step; frac = f || 0; if (inf) { Object.assign(info, inf); setType(info.type); } },
    event(kind) {
      if (!last) return; const C = info.C, ty = info.type, ev = last.ev || {};
      if (kind === "step" && prev) {
        const nbNow = last.bins, nbPrev = prev.bins, us = sizeOf();
        /* stock arriving: containers come off the conveyor (or the truck) into the store */
        const nArr = ev.arrived ? (ty === "triangle" ? Math.min(10, Math.ceil(last.batch / C)) : Math.min(6, ev.arrived)) : 0;
        for (let a = 0; a < nArr; a++) { const from = ty === "supplier" ? [truck.position.x + 0, 1.6, 10.2] : [CONV_X1, CONV_Y, CONV_Z]; flying.push({ a: ty === "supplier" ? [-9, 1.4, 9.4] : from, b: bp(Math.max(0, nbNow - 1 - a)), t: -a * 0.18 - (ty === "supplier" ? 0.5 : 0), d: 0.7, f: 1, sc: us }); }
        if (ty === "supplier" && (ev.arrived || ev.visit)) truckUntil = t + 2.2;
        if (last.x > 0 && ty !== "twobin") { const k = Math.min(3, Math.max(1, Math.ceil(last.x / C))); for (let a = 0; a < k; a++) flying.push({ a: ty === "fifo" ? bp(Math.min(a, Math.max(0, nbPrev - 1))) : bp(Math.max(0, nbPrev - 1 - a)), b: [DROP[0] + (a - 1) * 0.5, DROP[1] + 0.1, DROP[2]], t: -a * 0.18, d: 0.9, f: 0.6, sc: 1 }); }
        /* the signals, by kind */
        if (ty === "kanban") {
          for (let a = 0; a < Math.min(3, ev.withdraw); a++) { fly([DROP[0], 1.5, DROP[2]], [bp(Math.max(0, nbPrev - 1 - a))[0], 2.6, RACK_Z + 0.8], { color: 0x2d7fd0, d: 0.8, delay: a * 0.15, arc: 1.5 }); fly([bp(Math.max(0, nbPrev - 1 - a))[0], 2.6, RACK_Z + 0.8], boardPeg(Math.min(23, last.free + a)), { color: 0x3f8f5a, d: 0.9, delay: 0.85 + a * 0.15, arc: 1.2 }); }
          for (let a = 0; a < Math.min(3, ev.started); a++) fly(boardPeg(Math.min(23, last.free + a + ev.started)), CELL, { color: 0x3f8f5a, d: 1.1, delay: 0.2 + a * 0.2, arc: 1.4 });
        } else if (ty === "twobin") {
          for (let a = 0; a < Math.min(2, ev.withdraw); a++) flying.push({ a: bp(0), b: [CONV_X0 + 0.7, CONV_Y, CONV_Z], t: -a * 0.3, d: 1.3, f: 0, sc: us });
          if (ev.arrived) for (let a = 0; a < Math.min(2, ev.arrived); a++) flying.push({ a: [CONV_X1, CONV_Y, CONV_Z], b: bp(Math.max(0, nbNow - 1 - a)), t: -a * 0.3, d: 1.1, f: 1, sc: us });
        } else if (ty === "triangle") { trigTarget = last.pending ? [CELL[0] + 1.2, 3.6, CELL[2] + 1.2] : null; if (ev.signal) fly(bp(Math.min(RACK_SLOTS - 1, Math.max(0, Math.ceil(last.reorder / C) - 1))), CELL, { color: 0xd9352a, d: 1.4, arc: 2 }); }
        else if (ty === "supplier") { if (ev.visit) for (let a = 0; a < Math.min(5, Math.max(1, last.free)); a++) fly([-9.6, 1.6, 8.9], [truck.position.x < -20 ? -9 : -9, 2.6, 10.6], { color: 0x3f8f5a, d: 0.8, delay: 0.7 + a * 0.12, arc: 1 }); }
        else if (ty === "ekanban") {
          for (let a = 0; a < Math.min(3, ev.withdraw); a++) fly(SCAN, [SCREEN[0], SCREEN[1] + 0.4, SCREEN[2]], { pulse: true, color: 0x35d0e0, d: 1.2, delay: a * 0.2, arc: 4 });
          if (ev.bypass) fly([-12.5, 1.4, -8.4], [SCREEN[0], SCREEN[1] + 0.4, SCREEN[2]], { pulse: true, color: 0xe0832a, d: 0.9, arc: 1.5 });
        } else if (ty === "conwip") { for (let a = 0; a < Math.min(3, ev.withdraw); a++) flights.push({ ring: true, a: [0.5, 4.3, CONV_Z + 1.2], b: [-17, 4.3, CONV_Z + 1.2], t: -a * 0.25, d: 1.8, arc: 0 }); }
        else if (ty === "fifo" && last.full && !prev.full) { /* stop sign is drawn from state */ }
      }
      prev = last;
    },
    render(dt) {
      if (S.disposed) return; dt = Math.min(0.1, dt || 0.016); t += dt; const C = info.C, ty = info.type, st = last, us = sizeOf();
      let nb = 0; const stock = st ? st.stock : 0;
      const fx = st && st.x > 0 && ty !== "twobin" ? -2 + 13 * Math.min(1, frac * 1.6) : -2 + 13 * Math.max(0, 1 - frac * 1.2); fork.position.set(fx, 0, 6.2); fork.rotation.y = Math.PI / 2; fork.visible = ty !== "twobin";
      /* the route truck */
      if (ty === "supplier") { const tx = t < truckUntil ? -10.2 : -42; truck.position.x += (tx - truck.position.x) * (1 - Math.exp(-dt * 2.6)); truck.visible = truck.position.x > -39; }
      tri.visible = ty === "triangle"; ring.visible = false;
      if (st) {
        const nbS = st.bins, hidden = flying.filter((q) => q.f === 1 && q.t < 1 && q.t > -9).length;
        for (let k = 0; k < nbS && nb < MAXB - 30; k++) { if (hidden && k >= nbS - hidden) continue; let part = 1; if (ty === "twobin") part = k === 0 ? Math.max(0.02, st.front / st.unit) : 1; else if (ty === "fifo") part = k === 0 ? Math.max(0.02, Math.min(1, st.stock - (nbS - 1) * C) / C) : 1; else part = k === 0 ? Math.min(1, (st.stock - (nbS - 1) * C) / C) : 1; putBin(nb++, bp(k), Math.min(1, Math.max(0.02, part)), 0, us); }
        /* bins being made */
        if (ty === "triangle") { if (st.pending) { const due = st.pipe[0], pr = Math.max(0, Math.min(1, (st.t + 1 + frac - (due - info.L)) / info.L)); for (let b = 0; b < 8; b++) putBin(nb++, [CONV_X0 + 0.7 + pr * (CONV_X1 - CONV_X0 - 1.4) - b * 0.95 * (1 - pr * 0.0), CONV_Y, CONV_Z], 1, Math.PI / 2); } }
        else if (ty === "supplier") { /* containers are on the road: not drawn on the conveyor */ }
        else st.pipe.forEach((due) => { const pr = Math.max(0, Math.min(1, (st.t + 1 + frac - (due - info.L)) / info.L)); putBin(nb++, [CONV_X0 + 0.7 + pr * (CONV_X1 - CONV_X0 - 1.4), CONV_Y, CONV_Z], 1, Math.PI / 2, ty === "twobin" ? 1.5 : 1); });
        /* signal props that are drawn from state */
        const cpos = [];
        if (ty === "kanban") { for (let i = 0; i < Math.min(24, st.free); i++) cpos.push([boardPeg(i), [0x3f8f5a, 0x2d5f8f, 0xd27a1e][i % 3]]); }
        if (ty === "supplier") { for (let i = 0; i < Math.min(12, st.free); i++) cpos.push([[-9.6 + (i % 4) * 0.14 - 0.2, 1.42 + Math.floor(i / 4) * 0.04, 8.9], 0x3f8f5a]); }
        sc.forEach((m, i) => { const c = cpos[i]; m.visible = !!c; if (c) { m.position.set(c[0][0], c[0][1], c[0][2]); m.material.color.setHex(c[1]); } });
        if (ty === "triangle") { const slot = bp(Math.min(RACK_SLOTS - 1, Math.max(0, Math.ceil(st.reorder / C) - 1))), target = st.pending ? [CELL[0] + 1.4, 3.7, CELL[2] + 1.2] : [slot[0], slot[1] + 1.15, slot[2] + 0.55 + Math.max(0, 0)]; tri.position.x += (target[0] - tri.position.x) * (1 - Math.exp(-dt * 3)); tri.position.y += (target[1] - tri.position.y) * (1 - Math.exp(-dt * 3)); tri.position.z += (target[2] - tri.position.z) * (1 - Math.exp(-dt * 3)); tri.rotation.y = t * (st.pending ? 2.2 : 0.4); }
        /* labels */
        const over = ty === "kanban" || ty === "ekanban" || ty === "supplier" || ty === "conwip" ? Math.max(0, nbS - RACK_SLOTS) : ty === "fifo" ? Math.max(0, nbS - info.K) : 0;
        const f0 = (x) => Math.round(x);
        if (ty === "twobin") labs.store.draw("Point-of-use shelf", "front " + f0(st.front) + " | reserve " + st.reserve + " | empty out " + st.empties, st.short > 0, "#e0b02a");
        else if (ty === "fifo") labs.store.draw("FIFO lane", nbS + " of " + info.K + " used" + (st.age ? ", oldest " + st.age + " h" : ""), st.short > 0 || over > 0, "#4aa3df");
        else labs.store.draw(ty === "conwip" ? "Finished stock" : ty === "supplier" ? "Store" : "Supermarket", f0(st.stock) + " units in " + nbS + (nbS === 1 ? " bin" : " bins") + (over ? " (" + over + " on floor)" : ""), st.short > 0);
        labs.cust.draw("Customer line", st.short > 0 ? "SHORT " + f0(st.short) + " units" : "took " + f0(st.x) + " units", st.short > 0);
        labs.floor.draw(ty === "supplier" ? "Second store" : "Overflow stock area", over ? over + (over === 1 ? " bin" : " bins") + (ty === "supplier" ? " (loop larger than the rack)" : " on the floor") : "empty", over > 20);
        const working = ty === "triangle" ? st.pending : ty === "twobin" ? st.empties > 0 : ty === "supplier" ? false : (st.pipe.length > 0);
        let cellT = "Machining cell", cellL = st.ev && st.ev.started ? "started " + st.ev.started + " container" + (st.ev.started > 1 ? "s" : "") : "no signal, no work", sig = ["", "", false, ""];
        if (ty === "kanban") { sig = ["Kanban board", st.free + " free production card" + (st.free === 1 ? "" : "s") + " = work to make", false, "#3f8f5a"]; if (info.broken) cellL = "making ahead of the cards"; }
        else if (ty === "triangle") { cellL = st.pending ? "making a batch of " + st.batch : "no triangle, no work"; sig = ["Triangle at " + st.reorder + " units", st.pending ? "sent, batch coming" : "waiting in the stack", false, "#d9352a"]; if (info.broken) sig[0] = "Triangle left until empty"; }
        else if (ty === "twobin") { cellT = "Refill cell"; cellL = st.pipe.length ? "refilling " + st.pipe.length + " empty bin" + (st.pipe.length > 1 ? "s" : "") : "no empty bin, no work"; sig = ["Empty bin = signal", info.broken ? "empty bin waits 3 h" : "sent back when empty", !!info.broken, "#3f8f5a"]; }
        else if (ty === "supplier") { cellT = "Supplier (off site)"; cellL = st.pipe.length + " container" + (st.pipe.length === 1 ? "" : "s") + " being made or on the road"; sig = ["Card box at the store", st.free + " card" + (st.free === 1 ? "" : "s") + " waiting, truck every 8 h", false, "#3f8f5a"]; }
        else if (ty === "ekanban") { cellT = "Machining cell"; cellL = st.ev && st.ev.started ? "order screen: make " + st.ev.started : "order screen empty"; const lim = st.limit, tot = st.wip; sig = ["Order screen", "limit " + f0(lim) + ", in loop " + f0(tot) + (tot > lim + 1 ? " OVER" : ""), tot > lim + 1, "#35d0e0"]; }
        else if (ty === "fifo") { cellT = "Machining cell"; cellL = st.full ? "STOP: lane is full" : st.ev && st.ev.started ? "making " + st.ev.started : "waiting for a free position"; sig = ["Lane limit " + info.K + " containers", info.broken ? "stop rule ignored" : st.full ? "full, upstream stops" : st.free + " free position" + (st.free === 1 ? "" : "s"), !!info.broken && over > 0, "#d23a2e"]; }
        else if (ty === "conwip") { cellT = "Station 1 to 3 (one routing)"; cellL = st.pipe.length + " job" + (st.pipe.length === 1 ? "" : "s") + " on the line"; sig = ["CONWIP: " + st.K + " cards", st.free + " free" + (info.broken ? ", " + (st.K - info.K0) + " added" : ""), !!info.broken, "#e3b23c"]; }
        labs.cell.draw(cellT, cellL, false); labs.sig.draw(sig[0], sig[1], sig[2], sig[3]);
        andon.material.color.setHex(st.short > 0 ? 0xff3b2f : 0x3ddc6a); andon.material.emissive.setHex(st.short > 0 ? 0xff3b2f : 0x3ddc6a); andon.material.emissiveIntensity = st.short > 0 ? 1.2 + 1.2 * Math.sin(t * 8) : 1.6;
        const stop = ty === "fifo" && st.full; cellLamp.material.color.setHex(stop ? 0xff3b2f : working ? 0x3ddc6a : 0x404448); cellLamp.material.emissive.setHex(stop ? 0xff3b2f : working ? 0x3ddc6a : 0x000000); mv1.tick(t, working && !stop); mv2.tick(t + 1, working && !stop);
      } else { labs.store.draw("Store", "press Run", false); labs.cell.draw("Machining cell", "ready", false); labs.sig.draw("", "", false); labs.cust.draw("Customer line", "waiting for the first period", false); labs.floor.draw("Overflow stock area", "empty", false); mv1.tick(t, false); mv2.tick(t, false); }
      /* bins in flight */
      for (let q = flying.length - 1; q >= 0; q--) { const f = flying[q]; f.t += dt / f.d; if (f.t >= 1) { flying.splice(q, 1); continue; } if (f.t < 0) continue; const u = f.t, e = u * u * (3 - 2 * u); putBin(nb++, [f.a[0] + (f.b[0] - f.a[0]) * e, f.a[1] + (f.b[1] - f.a[1]) * e + Math.sin(u * Math.PI) * 0.9, f.a[2] + (f.b[2] - f.a[2]) * e], f.f, Math.PI / 2 * (1 - e), f.sc); }
      /* cards, pulses and the CONWIP ring in flight */
      for (let q = flights.length - 1; q >= 0; q--) { const f = flights[q]; f.t += dt / f.d; if (f.t >= 1) { if (f.p) { f.p.free = true; f.p.m.visible = false; } flights.splice(q, 1); continue; } if (f.t < 0) continue; const u = f.t, e = u * u * (3 - 2 * u), x = f.a[0] + (f.b[0] - f.a[0]) * e, y = f.a[1] + (f.b[1] - f.a[1]) * e + Math.sin(u * Math.PI) * f.arc, z = f.a[2] + (f.b[2] - f.a[2]) * e;
        if (f.ring) { ring.visible = true; ring.position.set(x, y, z); ring.rotation.y = t * 3; ring.rotation.x = Math.PI / 2; } else { f.p.m.visible = true; f.p.m.position.set(x, y, z); if (f.p.card) f.p.m.rotation.set(0, u * 6, 0); } }
      bins.count = nb; fills.count = nb; bins.instanceMatrix.needsUpdate = true; fills.instanceMatrix.needsUpdate = true;
      if (dockY) dockY.tick(dt || 0.016, true); S.draw();
    },
    camera(name) {
      const ty = info.type;
      if (name === "signal") { const c = { kanban: [[-3, 12, 23], [-3, 0.5, -2]], triangle: [[-8, 10, 21], [-8, 1, -2]], twobin: [[4, 9, 17], [5, 0.5, -3]], supplier: [[-6, 9, 22], [-8, 0.5, 4]], ekanban: [[-3, 12, 23], [-3, 0.5, -2]], fifo: [[2, 9, 18], [2, 0.5, -3]], conwip: [[-9, 10, 19], [-6, 1, -3]] }[ty] || [[-3, 17, 25], [-1, 0, -1]]; S.camera(c[0], c[1]); }
      else if (name === "store") S.camera([-1, 6, 15], [0, 1.2, -3]);
      else if (name === "customer") S.camera([6, 5, 12], [14, 1.2, 0]);
      else if (name === "top") S.camera([0, 52, 0.01], [0, 0, 0]);
      else S.camera([-3, 19, 30], [-1, 0, -1]);
    },
    nudge: S.nudge, dispose() { S.dispose(); }, snapshotPNG() { try { return S.canvas.toDataURL("image/png"); } catch (e) { return null; } }
  };
  view.camera("overview");
  return view;
}
window.PKS3D = { create: (h, o) => ((o && o.renderer) || kit.webglOK() ? create(h, o) : null), version: 1 };
window.dispatchEvent(new Event("pks3d-ready"));
