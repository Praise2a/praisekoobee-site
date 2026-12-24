/* Total Productive Maintenance academy: the real-time 3D tube mill finishing line (module). Uses the shared kit /lean-sensei/shared/ls3d-kit.js
   (three.js r188, MIT, from /lean-games/vendor/three/). Every model is built here from basic shapes; nothing is loaded from elsewhere.
   The view draws what the reliability model (tp-sim.js) reports: which assets run, stop, wait for repair or are in the maintenance window,
   and the visible signs of their condition (oil on the floor, dust on cooling fins, loose fasteners, high temperatures, vibration, a low
   grease reservoir, worn belts, blocked filters and tags). It never decides anything itself.
   API (window.TP3D): create(host, opts) -> view | null when WebGL is not available.
     view.sync(snap)                 snap: Sim.snapshot()
     view.event(e)                   simulator events (fail, detect, pm, window, restart)
     view.render(dt)                 draw one frame; dt in seconds of real time
     view.camera(name)               'overview' | 'line' | 'top' | 'reset' | an asset id | a component id
     view.nudge(dAz, dZoom, dUp)     orbit and zoom from buttons;  view.pan(dx, dz) moves the view sideways or forwards
     view.onPick(fn)                 fn(componentId or assetId) when a part is clicked or tapped
     view.inspection(faults|null)    show a fixed inspection scene (planted faults) instead of the model's condition
     view.select(id)                 outline a component or asset
     view.dispose()                                                                                                        */
import kit from "/lean-sensei/shared/ls3d-kit.js";
const { THREE, COL } = kit;
const LINE_Y = 1.1;
const POS = { MTR: [-3.2, -3.2], GBX: [0.6, -3.2], BRG: [8.5, 0], SAW: [19, 0], CNV: [31, 0], HPU: [19.5, -5.4], CLS: [11, 6.4], LUB: [8.5, -5.2] };
const NAMES = { MTR: "Main drive motor", GBX: "Reduction gearbox", BRG: "Stand bearings", SAW: "Flying saw", CNV: "Runout conveyor", HPU: "Hydraulic unit", CLS: "Coolant system", LUB: "Central lube" };
const STATE_COL = { run: 0x3ddc6a, stop: 0x4aa3ff, down: 0xff3b2f, window: 0x4aa3ff, idle: 0x55504a };
const STATE_TXT = { run: "running", stop: "planned stop", down: "BREAKDOWN", window: "maintenance window", idle: "not scheduled" };

function displayTex(w, h) { const c = document.createElement("canvas"); c.width = w; c.height = h; const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return { c, t, g: c.getContext("2d"), key: "" }; }
function drawDisplay(d, title, value, col) {
  const k = title + value + col; if (d.key === k) return; d.key = k; const g = d.g; if (!g || !g.fillRect) return;
  g.fillStyle = "#101214"; g.fillRect(0, 0, d.c.width, d.c.height); g.strokeStyle = "#5a6066"; g.lineWidth = 6; g.strokeRect(3, 3, d.c.width - 6, d.c.height - 6);
  g.fillStyle = "#cfd6da"; g.font = "bold 26px Arial, Helvetica, sans-serif"; g.textAlign = "center"; g.fillText(title, d.c.width / 2, 36);
  g.fillStyle = col; g.font = "bold 58px Arial, Helvetica, sans-serif"; g.fillText(value, d.c.width / 2, 104); d.t.needsUpdate = true;
}

function create(host, opts) {
  opts = opts || {};
  if (!opts.renderer && !kit.webglOK()) return null;
  const S = kit.stage(host, { renderer: opts.renderer, label: opts.label || "Real-time 3D view of the tube mill finishing line. The asset table beside it lists the same states and findings." });
  if (!S) return null;
  const M = S.M, statics = S.statics, dyn = S.dyn;
  kit.hall(S, -8, 44, 26, {});
  const parts = {}, pick = [], cues = {}, disp = {}, lamps = {}, labels = {}, techs = {}, locks = {}, tags = {}, jig = {};
  let selBox = null, mode = "sim", inspFaults = null, t = 0, snap = null, pickCb = null;
  const mat = {
    oil: new THREE.MeshStandardMaterial({ color: 0x0b0907, roughness: 0.08, metalness: 0.3, transparent: true, opacity: 0.88 }),
    grime: new THREE.MeshStandardMaterial({ color: 0x6b5a3e, roughness: 1, metalness: 0, transparent: true, opacity: 0.55 }),
    red: new THREE.MeshStandardMaterial({ color: 0xd23a2a, roughness: 0.5, metalness: 0.3, emissive: 0x3a0806 }),
    tag: new THREE.MeshStandardMaterial({ color: 0xffd11a, roughness: 0.6, side: THREE.DoubleSide, emissive: 0x2a2200 }),
    grease: new THREE.MeshStandardMaterial({ color: 0x9a7a2a, roughness: 0.6, transparent: true, opacity: 0.85 }),
    glass: new THREE.MeshStandardMaterial({ color: 0x99bbcc, roughness: 0.1, metalness: 0.1, transparent: true, opacity: 0.3 }),
    sel: new THREE.MeshBasicMaterial({ color: 0xffd34d, wireframe: true }),
    pick: new THREE.MeshBasicMaterial({ visible: false })
  };
  /* a pick box for a component or asset; also records where to focus the camera */
  function pb(id, w, h, d, x, y, z) { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat.pick); m.position.set(x, y, z); m.userData.id = id; m.userData.size = [w, h, d]; dyn.add(m); pick.push(m); parts[id] = m; return m; }
  function lamp(id, x, y, z) { const B = kit.builder(); B.cy("m", 0.04, 0.04, y, x, y / 2, z, COL.dsteel, null, 8); statics.add(kit.toGroup(B, M)); const l = new THREE.Mesh(new THREE.SphereGeometry(0.16, 16, 12), new THREE.MeshBasicMaterial({ color: 0x55504a })); l.position.set(x, y + 0.12, z); dyn.add(l); lamps[id] = l; }
  function label(id, x, y, z) { const o = kit.labelSprite(); o.position.set(x, y, z); dyn.add(o); labels[id] = o; o.draw(NAMES[id], ""); }
  function display(id, x, y, z, ry, w) { const d = displayTex(256, 128), m = new THREE.Mesh(new THREE.PlaneGeometry(w || 0.7, (w || 0.7) / 2), new THREE.MeshBasicMaterial({ map: d.t })); m.position.set(x, y, z); m.rotation.y = ry || 0; dyn.add(m); disp[id] = d; return m; }
  function puddle(id, x, z, r) { const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, 0.01, 28), mat.oil); m.scale.set(1.4, 1, 1); m.position.set(x, 0.012, z); m.visible = false; dyn.add(m); (cues[id] = cues[id] || {}).leak = m; return m; }
  function drips(id, x, y, z) { const g = new THREE.Group(); for (let i = 0; i < 3; i++) { const d = new THREE.Mesh(new THREE.SphereGeometry(0.035, 8, 6), mat.oil); d.userData.off = i / 3; g.add(d); } g.position.set(x, y, z); g.visible = false; dyn.add(g); (cues[id] = cues[id] || {}).drip = g; return g; }
  function grime(id, w, h, d, x, y, z) { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat.grime); m.position.set(x, y, z); m.visible = false; dyn.add(m); (cues[id] = cues[id] || {}).dust = m; return m; }
  function looseBolts(id, pts) { const g = new THREE.Group(); pts.forEach((p) => { const b = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.22, 8), mat.red); b.position.set(p[0], p[1], p[2]); if (p[3]) b.rotation.set(p[3][0], p[3][1], p[3][2]); g.add(b); }); g.visible = false; dyn.add(g); (cues[id] = cues[id] || {}).loose = g; return g; }
  function tagAt(id, x, y, z) { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.28, 0.4), mat.tag); m.position.set(x, y, z); m.visible = false; dyn.add(m); tags[id] = m; return m; }
  function tech(id, x, z, ry) { const B = kit.builder(); kit.person(B, 0, 0, ry || 0, 0x2d5f8f); const g = kit.toGroup(B, M); g.position.set(x, 0, z); g.visible = false; dyn.add(g); techs[id] = g; const L = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.2, 0.08), mat.red); L.position.set(x + 0.6, 1.0, z); L.visible = false; dyn.add(L); locks[id] = L; }

  /* ---------------- MTR: main drive motor ---------------- */
  { const [x, z] = POS.MTR, B = kit.builder();
    B.bx("m", 3.4, 0.35, 1.9, x, 0.18, z, 0x3e4b52); [[-1.1, -0.7], [1.1, -0.7], [-1.1, 0.7], [1.1, 0.7]].forEach((f) => { B.bx("p", 0.35, 0.35, 0.3, x + f[0], 0.52, z + f[1], 0x2d5f8f); B.cy("m", 0.06, 0.06, 0.12, x + f[0], 0.74, z + f[1], 0x9aa0a4); });
    B.cy("p", 0.78, 0.78, 2.4, x, LINE_Y + 0.15, z, 0x2d5f8f, "x", 32); for (let i = -5; i <= 5; i++) B.cy("p", 0.86, 0.86, 0.06, x + i * 0.2, LINE_Y + 0.15, z, 0x244d73, "x", 32);
    B.cy("m", 0.8, 0.8, 0.5, x - 1.45, LINE_Y + 0.15, z, 0x6d7478, "x", 32); B.cy("x", 0.6, 0.6, 0.02, x - 1.71, LINE_Y + 0.15, z, 0x222222, "x", 24);
    B.bx("p", 0.6, 0.45, 0.6, x + 0.3, LINE_Y + 1.12, z, 0x2d5f8f); B.cy("x", 0.1, 0.1, 0.4, x + 0.3, LINE_Y + 1.5, z + 0.2, 0x111111);
    B.cy("m", 0.14, 0.14, 0.9, x + 1.6, LINE_Y + 0.15, z, 0xb0b6ba, "x", 16);
    B.bx("p", 1.3, 0.9, 1.1, x + 2.35, LINE_Y + 0.15, z, COL.safety);
    statics.add(kit.toGroup(B, M));
    const id = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.25), new THREE.MeshBasicMaterial({ color: 0xe8e4da })); id.position.set(x + 0.6, LINE_Y + 0.15, z + 0.79); dyn.add(id); parts["MTR.idplate"] = id;
    const fan = new THREE.Mesh(new THREE.BoxGeometry(0.03, 1.0, 0.12), new THREE.MeshStandardMaterial({ color: 0x9aa0a4, metalness: 0.6 })); fan.position.set(x - 1.73, LINE_Y + 0.15, z); dyn.add(fan); jig.mtrFan = fan;
    const sh = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.15, 0.6, 12), new THREE.MeshStandardMaterial({ color: 0xd0d4d8, metalness: 0.8, roughness: 0.3 })); sh.rotation.z = Math.PI / 2; sh.position.set(x + 1.6, LINE_Y + 0.15, z); dyn.add(sh); jig.mtrShaft = sh;
    pb("MTR", 3.6, 2.4, 2.0, x, 1.2, z); pb("MTR.fins", 2.4, 1.7, 1.75, x, LINE_Y + 0.15, z); pb("MTR.tbox", 0.7, 0.55, 0.7, x + 0.3, LINE_Y + 1.12, z); pb("MTR.feet", 3.4, 0.6, 1.9, x, 0.4, z); pb("MTR.id", 0.6, 0.35, 0.12, x + 0.6, LINE_Y + 0.15, z + 0.8);
    display("MTR", x - 0.5, LINE_Y + 1.6, z + 0.15, 0, 0.8); pb("MTR.temp", 0.85, 0.45, 0.1, x - 0.5, LINE_Y + 1.6, z + 0.15);
    grime("MTR", 2.5, 1.8, 1.85, x, LINE_Y + 0.15, z); looseBolts("MTR", [[x - 1.1, 0.88, z - 0.7], [x + 1.1, 0.88, z + 0.7]]);
    lamp("MTR", x - 2.2, 2.6, z - 1.1); label("MTR", x, 3.6, z); tagAt("MTR", x + 0.9, LINE_Y + 0.4, z + 0.85); tech("MTR", x + 0.5, z + 1.8, Math.PI);
  }
  /* ---------------- GBX: reduction gearbox, line shaft ---------------- */
  { const [x, z] = POS.GBX, B = kit.builder();
    B.bx("m", 2.8, 0.3, 2.2, x, 0.15, z, 0x3e4b52); B.bx("p", 2.4, 1.7, 1.9, x, 1.15, z, 0x4f6a5a); for (let i = -1; i <= 1; i++) B.bx("p", 0.08, 1.5, 2.0, x + i * 0.75, 1.1, z, 0x445c4e);
    B.bx("p", 1.6, 0.25, 1.3, x - 0.2, 2.1, z, 0x4f6a5a); B.cy("m", 0.07, 0.07, 0.35, x + 0.5, 2.38, z, 0x9aa0a4); B.cy("m", 0.13, 0.13, 0.12, x + 0.5, 2.6, z, 0xcfd6da);
    B.cy("m", 0.18, 0.18, 0.6, x + 1.45, LINE_Y, z, 0xb0b6ba, "x"); B.cy("x", 0.24, 0.24, 0.1, x + 1.25, LINE_Y, z, 0x222222, "x");
    B.cy("m", 0.12, 0.12, 14.6, 9.4, LINE_Y, z, 0xb0b6ba, "x", 12); for (let k = 0; k < 4; k++) { const sx = 4 + k * 3; B.bx("p", 0.6, 0.7, 0.6, sx, LINE_Y, z, 0x4f6a5a); B.cy("m", 0.09, 0.09, 2.3, sx, LINE_Y, z + 1.2, 0xb0b6ba, "z", 10); }
    statics.add(kit.toGroup(B, M));
    const sg = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.06, 20), new THREE.MeshStandardMaterial({ color: 0xc8a640, roughness: 0.2, transparent: true, opacity: 0.85 })); sg.rotation.x = Math.PI / 2; sg.position.set(x - 0.6, 0.85, z + 0.97); dyn.add(sg); jig.glass = sg;
    pb("GBX", 2.8, 2.6, 2.3, x, 1.3, z); pb("GBX.seal", 0.5, 0.6, 0.6, x + 1.35, LINE_Y, z); pb("GBX.glass", 0.45, 0.45, 0.2, x - 0.6, 0.85, z + 1.0); pb("GBX.breather", 0.35, 0.5, 0.35, x + 0.5, 2.5, z); pb("GBX.cpl", 1.3, 0.9, 1.1, x - 1.6, LINE_Y + 0.15, z); pb("GBX.floor", 2.2, 0.1, 1.6, x + 1.8, 0.05, z + 0.9);
    puddle("GBX", x + 1.8, z + 0.9, 0.55); drips("GBX", x + 1.5, LINE_Y - 0.25, z + 0.25); grime("GBX", 2.5, 1.8, 2.0, x, 1.15, z);
    lamp("GBX", x - 1.2, 2.9, z - 1.2); label("GBX", x, 3.8, z); tagAt("GBX", x + 1.0, 1.6, z + 0.98); tech("GBX", x + 2.4, z + 1.9, Math.PI * 0.8);
    display("GBX", x - 0.2, 2.6, z + 0.98, 0, 0.6);
  }
  /* ---------------- BRG: forming stands with plummer blocks ---------------- */
  { const B = kit.builder();
    for (let k = 0; k < 4; k++) { const sx = 4 + k * 3;
      [-0.95, 0.95].forEach((sz) => { B.bx("p", 0.55, 2.5, 0.5, sx, 1.25, sz, 0x6d7478); }); B.bx("p", 0.6, 0.35, 2.4, sx, 2.6, 0, 0x6d7478); B.bx("m", 1.0, 0.3, 2.6, sx, 0.15, 0, 0x3e4b52);
      B.cy("m", 0.36, 0.36, 1.4, sx, LINE_Y + 0.46, 0, 0xb7bdc1, "z", 24); B.cy("m", 0.36, 0.36, 1.4, sx, LINE_Y - 0.46, 0, 0xb7bdc1, "z", 24);
      B.cy("m", 0.1, 0.1, 2.6, sx, LINE_Y - 0.46, 0, 0xcfd6da, "z", 10); B.cy("m", 0.1, 0.1, 2.6, sx, LINE_Y + 0.46, 0, 0xcfd6da, "z", 10);
      [-1.3, 1.3].forEach((sz) => { B.bx("p", 0.5, 0.42, 0.34, sx, LINE_Y - 0.46, sz, 0xb35a2a); B.bx("p", 0.5, 0.42, 0.34, sx, LINE_Y + 0.46, sz, 0xb35a2a); B.cy("e", 0.05, 0.05, 0.08, sx + 0.18, LINE_Y - 0.16, sz, k === 2 || k === 3 ? 0x3c3c3c : 0x3fae5a); }); }
    statics.add(kit.toGroup(B, M));
    const tube = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 1, 18), new THREE.MeshStandardMaterial({ color: 0xa9b0b5, metalness: 0.85, roughness: 0.28 })); tube.rotation.z = Math.PI / 2; tube.position.set(10, LINE_Y, 0); dyn.add(tube); jig.strand = tube;
    const rolls = []; for (let k = 0; k < 4; k++) [0.46, -0.46].forEach((dy) => { const r = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 1.45, 8, 1, true), new THREE.MeshStandardMaterial({ color: 0x8f979c, metalness: 0.7, roughness: 0.4, wireframe: false })); r.rotation.x = Math.PI / 2; r.position.set(4 + k * 3, LINE_Y + dy, 0); r.visible = false; dyn.add(r); rolls.push(r); }); jig.rolls = rolls;
    pb("BRG", 11, 2.8, 3.2, 8.5, 1.4, 0); pb("BRG.blk1", 0.65, 0.6, 0.5, 10, LINE_Y - 0.46, 1.3); pb("BRG.blk2", 0.65, 0.6, 0.5, 13, LINE_Y - 0.46, 1.3);
    const vind = new THREE.Mesh(new THREE.SphereGeometry(0.1, 12, 8), new THREE.MeshBasicMaterial({ color: 0x3fae5a })); vind.position.set(13, 2.95, 0.9); dyn.add(vind); jig.vind = vind; pb("BRG.vib", 0.4, 0.4, 0.4, 13, 2.95, 0.9);
    const lpt = new THREE.Group(); [[10, 1.3], [13, 1.3]].forEach((p) => { const c = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.1, 10), new THREE.MeshBasicMaterial({ color: 0x3fae5a })); c.position.set(p[0] + 0.18, LINE_Y - 0.16, p[1] + 0.02); lpt.add(c); }); dyn.add(lpt); jig.lpt = lpt; pb("BRG.lpt", 3.6, 0.3, 0.3, 11.6, LINE_Y - 0.16, 1.3);
    display("BRG", 13, LINE_Y - 0.46, 1.66, 0, 0.5); grime("BRG", 10.4, 1.4, 3.0, 8.5, 0.75, 0);
    lamp("BRG", 2.6, 3.0, 1.6); label("BRG", 8.5, 3.9, 0); tagAt("BRG", 13.3, LINE_Y + 0.2, 1.5); tech("BRG", 11.6, 2.4, Math.PI);
  }
  /* ---------------- SAW: flying cut-off saw ---------------- */
  { const [x] = POS.SAW, B = kit.builder();
    [-0.75, 0.75].forEach((sz) => { B.bx("m", 5.2, 0.25, 0.22, x, 0.55, sz, 0x9aa0a4); B.bx("x", 5.4, 0.45, 0.4, x, 0.22, sz, 0x3e4b52); });
    B.bx("x", 4.8, 0.2, 1.7, x, 0.1, 0, 0x2e3236); B.bx("p", 1.6, 0.25, 1.4, x, 0.25, 1.5, 0x7d868c);
    statics.add(kit.toGroup(B, M));
    const car = new THREE.Group(); const C = kit.builder();
    C.bx("p", 1.9, 0.9, 1.7, 0, 0.95, 0, 0xc9832a); C.bx("p", 1.2, 1.25, 0.25, 0, 2.0, -0.55, COL.safety); C.bx("p", 1.2, 0.18, 1.0, 0, 2.62, -0.1, COL.safety);
    C.bx("m", 0.35, 0.3, 0.4, -0.45, LINE_Y + 0.25, 0.32, 0x8f979c); C.bx("m", 0.35, 0.3, 0.4, 0.45, LINE_Y + 0.25, 0.32, 0x8f979c);
    C.bx("p", 0.6, 0.55, 0.06, 0.7, 1.6, 0.86, 0xd8d2c4); C.bx("e", 0.12, 0.12, 0.05, -0.6, 2.45, 0.43, 0x3fae5a);
    car.add(kit.toGroup(C, M));
    const win = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.42), mat.glass); win.position.set(0.7, 1.6, 0.9); car.add(win);
    const belt = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.08, 0.02), new THREE.MeshStandardMaterial({ color: 0x222222, roughness: 0.9 })); belt.position.set(0.7, 1.6, 0.88); car.add(belt); jig.belt = belt;
    const blade = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.62, 0.04, 40), new THREE.MeshStandardMaterial({ color: 0xd9dde0, metalness: 0.9, roughness: 0.25 })); blade.rotation.x = Math.PI / 2; blade.position.set(0, 1.9, -0.1); car.add(blade); jig.blade = blade;
    car.position.set(x - 1.3, 0, 0); dyn.add(car); jig.car = car;
    const chips = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.12, 1.2), mat.grime); chips.position.set(x, 0.42, 1.5); chips.visible = false; dyn.add(chips); (cues.SAW = cues.SAW || {}).dust = chips;
    pb("SAW", 5.4, 3.0, 2.0, x, 1.5, 0); pb("SAW.belt", 0.7, 0.6, 0.2, x - 0.6, 1.6, 0.9); pb("SAW.guard", 1.3, 1.4, 0.4, x - 1.3, 2.1, -0.55); pb("SAW.clamp", 1.3, 0.4, 0.5, x - 1.3, LINE_Y + 0.25, 0.32); pb("SAW.chips", 1.6, 0.4, 1.4, x, 0.35, 1.5);
    looseBolts("SAW", [[x - 1.8, 2.7, 0.2], [x - 0.8, 2.7, 0.2]]);
    lamp("SAW", x + 2.6, 3.0, -1.1); label("SAW", x, 3.9, 0); tagAt("SAW", x + 1.6, 1.4, 0.88); tech("SAW", x + 0.6, 2.2, Math.PI);
  }
  /* ---------------- CNV: runout roller conveyor ---------------- */
  { const [x0, x1] = [22.2, 41.8], cx = (x0 + x1) / 2, L = x1 - x0, B = kit.builder();
    [-0.8, 0.8].forEach((sz) => { B.bx("m", L, 0.22, 0.12, cx, 0.95, sz, 0x4a5257); }); for (let xx = x0 + 0.8; xx < x1; xx += 2.6) [-0.8, 0.8].forEach((sz) => B.bx("m", 0.12, 0.9, 0.12, xx, 0.45, sz, 0x4a5257));
    [-0.88, 0.88].forEach((sz) => { B.bx("p", L, 0.22, 0.06, cx, 1.32, sz, 0xd9a21f); for (let xx = x0 + 1.5; xx < x1; xx += 3) B.bx("m", 0.06, 0.24, 0.14, xx, 1.1, sz * 1.04, 0x9aa0a4); });
    B.bx("p", 1.4, 0.9, 0.35, x0 + 0.8, 0.7, -1.15, COL.safety); B.cy("p", 0.28, 0.28, 0.7, x0 + 0.8, 0.5, -1.7, 0x2d5f8f, "z");
    B.cy("p", 0.015, 0.015, L, cx, 1.02, 1.12, 0xd23a2a, "x", 6); for (let xx = x0; xx <= x1; xx += 4.9) B.bx("p", 0.12, 0.3, 0.1, xx, 1.02, 1.12, 0xd23a2a);
    B.bx("p", 1.6, 0.9, 2.4, x1 + 1.2, 0.45, 0, 0x5f6a70);
    statics.add(kit.toGroup(B, M));
    const rolls = []; const rg = new THREE.CylinderGeometry(0.11, 0.11, 1.5, 10), rm = new THREE.MeshStandardMaterial({ color: 0xa9b0b5, metalness: 0.8, roughness: 0.35 });
    for (let xx = x0 + 0.45; xx < x1; xx += 0.9) { const r = new THREE.Mesh(rg, rm); r.rotation.x = Math.PI / 2; r.position.set(xx, 1.0, 0); dyn.add(r); rolls.push(r); } jig.crolls = rolls;
    const bad = new THREE.Mesh(rg, mat.red); bad.rotation.x = Math.PI / 2; bad.position.set(x0 + 6.75, 1.0, 0); bad.visible = false; dyn.add(bad); (cues.CNV = cues.CNV || {}).noise = bad;
    const tg = new THREE.CylinderGeometry(0.1, 0.1, 6, 14), tm = new THREE.MeshStandardMaterial({ color: 0xa9b0b5, metalness: 0.85, roughness: 0.28 }), tubes = new THREE.InstancedMesh(tg, tm, 10); tubes.count = 0; dyn.add(tubes); jig.tubes = tubes;
    const win = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.35), mat.glass); win.position.set(x0 + 0.8, 0.8, -0.97); dyn.add(win);
    const chainMark = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.06, 0.02), new THREE.MeshStandardMaterial({ color: 0xd27a1e })); chainMark.position.set(x0 + 0.8, 0.68, -0.96); chainMark.visible = false; dyn.add(chainMark); cues.CNV.wear = chainMark;
    pb("CNV", L, 1.6, 2.2, cx, 0.8, 0); pb("CNV.guide", 6, 0.4, 0.3, x0 + 4.5, 1.2, 0.92); pb("CNV.roll", 6, 0.3, 1.5, x0 + 7, 1.0, 0); pb("CNV.chain", 1.5, 1.0, 0.5, x0 + 0.8, 0.7, -1.1); pb("CNV.estop", L, 0.3, 0.2, cx, 1.02, 1.12);
    looseBolts("CNV", [[x0 + 3, 1.1, 1.0, [Math.PI / 2, 0, 0]], [x0 + 6, 1.1, 1.0, [Math.PI / 2, 0, 0]]]); grime("CNV", L, 0.5, 1.9, cx, 1.0, 0);
    lamp("CNV", x0 + 0.2, 2.8, 1.5); label("CNV", cx, 3.0, 0); tagAt("CNV", x0 + 4.2, 1.3, 1.0); tech("CNV", x0 + 3, 2.2, Math.PI);
  }
  /* ---------------- HPU: hydraulic power unit and hoses ---------------- */
  { const [x, z] = POS.HPU, B = kit.builder();
    B.bx("p", 2.4, 1.2, 1.5, x, 0.65, z, 0x5d7a8c); B.bx("m", 2.6, 0.1, 1.7, x, 1.3, z, 0x4a5257); B.cy("p", 0.32, 0.32, 1.0, x - 0.4, 1.7, z, 0x2d5f8f, "x"); B.cy("m", 0.22, 0.22, 0.4, x + 0.35, 1.7, z, 0x8f979c, "x");
    B.cy("p", 0.22, 0.22, 1.3, x + 1.0, 2.0, z - 0.4, 0xc03930); B.cy("m", 0.11, 0.11, 0.45, x - 0.9, 1.6, z + 0.45, 0x9aa0a4); B.cy("m", 0.11, 0.11, 0.45, x - 0.55, 1.6, z + 0.45, 0x9aa0a4);
    B.bx("m", 0.05, 0.8, 0.1, x + 1.25, 0.75, z + 0.77, 0x222222);
    for (let i = 0; i < 2; i++) { const hz = z + 0.8, ex = x - 1.3 + i * 0.35; B.cy("x", 0.05, 0.05, 1.8, ex, 0.95, hz + 0.9, 0x151515, "z", 8); B.cy("x", 0.05, 0.05, 1.6, ex, 0.95, hz + 2.6, 0x151515, "z", 8); B.cy("x", 0.05, 0.05, 1.2, ex, 1.45, hz + 3.4, 0x151515, null, 8); }
    statics.add(kit.toGroup(B, M));
    const lev = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.6, 0.06), new THREE.MeshBasicMaterial({ color: 0x4aa3ff })); lev.position.set(x + 1.25, 0.72, z + 0.8); dyn.add(lev); jig.hpuLevel = lev;
    const gauge = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.04, 24), new THREE.MeshBasicMaterial({ color: 0xeeeeee })); gauge.rotation.x = Math.PI / 2; gauge.position.set(x + 0.4, 1.0, z + 0.78); dyn.add(gauge);
    const needle = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.17, 0.01), new THREE.MeshBasicMaterial({ color: 0xd23a2a })); needle.geometry.translate(0, 0.08, 0); needle.position.set(x + 0.4, 1.0, z + 0.81); dyn.add(needle); jig.needle = needle;
    const band = new THREE.Mesh(new THREE.RingGeometry(0.15, 0.19, 20, 1, Math.PI * 0.15, Math.PI * 0.35), new THREE.MeshBasicMaterial({ color: 0x3fae5a, side: THREE.DoubleSide })); band.position.set(x + 0.4, 1.0, z + 0.805); dyn.add(band);
    const filt = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.1, 0.05), new THREE.MeshBasicMaterial({ color: 0x3fae5a })); filt.position.set(x - 0.72, 1.9, z + 0.62); dyn.add(filt); jig.filter = filt;
    const id = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.25), new THREE.MeshBasicMaterial({ color: 0xe8e4da })); id.position.set(x - 0.6, 0.65, z + 0.76); dyn.add(id); parts["HPU.idplate"] = id;
    pb("HPU", 2.8, 2.8, 1.8, x, 1.3, z); pb("HPU.hose", 0.9, 0.5, 3.6, x - 1.1, 0.95, z + 2.6); pb("HPU.gauge", 0.5, 0.5, 0.2, x + 0.4, 1.0, z + 0.8); pb("HPU.filter", 0.6, 0.6, 0.4, x - 0.72, 1.7, z + 0.5); pb("HPU.level", 0.3, 0.9, 0.2, x + 1.25, 0.75, z + 0.8); pb("HPU.id", 0.6, 0.35, 0.12, x - 0.6, 0.65, z + 0.78);
    puddle("HPU", x - 1.1, z + 2.3, 0.45); drips("HPU", x - 1.1, 0.88, z + 2.2); grime("HPU", 2.5, 1.3, 1.6, x, 0.65, z); looseBolts("HPU", [[x - 1.1, 1.0, z + 1.4, [Math.PI / 2, 0, 0]], [x - 0.75, 1.0, z + 1.9, [Math.PI / 2, 0, 0]]]);
    lamp("HPU", x + 1.6, 2.8, z - 0.8); label("HPU", x, 3.4, z); tagAt("HPU", x + 0.9, 1.1, z + 0.78); tech("HPU", x - 2.0, z + 1.6, Math.PI * 0.6);
  }
  /* ---------------- CLS: coolant pump skid, plate heat exchanger, cooling tower ---------------- */
  { const [x, z] = POS.CLS, B = kit.builder();
    B.bx("m", 2.4, 0.25, 1.3, x - 3, 0.13, z, 0x3e4b52); B.cy("p", 0.45, 0.45, 0.45, x - 3.6, 0.75, z, 0x2d5f8f, "z", 20); B.cy("p", 0.32, 0.32, 1.0, x - 2.6, 0.75, z, 0x2d5f8f, "x");
    B.bx("m", 0.3, 1.9, 1.0, x - 0.8, 1.05, z, 0x6d7478); B.bx("m", 0.3, 1.9, 1.0, x + 0.8, 1.05, z, 0x6d7478); for (let i = 0; i < 12; i++) B.bx("p", 0.07, 1.6, 0.85, x - 0.55 + i * 0.1, 1.05, z, 0x9aa0a4); B.bx("m", 1.9, 0.12, 0.12, x, 2.05, z, 0x4a5257);
    B.bx("p", 3.0, 2.6, 3.0, x + 3.6, 1.4, z + 0.3, 0x8a9ea8); B.cy("p", 1.3, 1.3, 0.7, x + 3.6, 3.0, z + 0.3, 0x5f6a70, null, 28);
    B.cy("p", 0.12, 0.12, 6.5, x - 0.2, 0.75, z - 3.2, 0x2d6fa8, "z", 10); B.cy("p", 0.12, 0.12, 2.0, x - 1.8, 0.75, z, 0x2d6fa8, "x", 10); B.cy("p", 0.12, 0.12, 1.9, x + 1.75, 1.2, z, 0x2d6fa8, "x", 10);
    statics.add(kit.toGroup(B, M));
    const fan = new THREE.Group(); for (let i = 0; i < 4; i++) { const bl = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.03, 0.3), new THREE.MeshStandardMaterial({ color: 0x3a4046 })); bl.rotation.y = i * Math.PI / 4; fan.add(bl); } fan.position.set(x + 3.6, 3.3, z + 0.3); dyn.add(fan); jig.towerFan = fan;
    pb("CLS", 9.5, 3.6, 3.4, x + 0.6, 1.6, z + 0.2); pb("CLS.temp", 0.8, 0.45, 0.2, x, 2.45, z - 0.5); pb("CLS.pump", 1.2, 1.0, 1.2, x - 3.4, 0.75, z); pb("CLS.fan", 2.8, 0.6, 2.8, x + 3.6, 3.3, z + 0.3);
    display("CLS", x, 2.45, z - 0.52, 0, 0.8); puddle("CLS", x - 3.4, z - 0.9, 0.42); drips("CLS", x - 3.6, 0.6, z - 0.45); grime("CLS", 1.9, 1.9, 1.2, x, 1.05, z); looseBolts("CLS", [[x - 3.9, 0.3, z - 0.5], [x - 2.2, 0.3, z + 0.5]]);
    lamp("CLS", x - 4.6, 2.6, z + 0.9); label("CLS", x + 0.5, 4.2, z); tagAt("CLS", x - 0.9, 1.6, z - 0.52); tech("CLS", x - 2.8, z - 1.7, 0);
  }
  /* ---------------- LUB: central lubrication ---------------- */
  { const [x, z] = POS.LUB, B = kit.builder();
    B.bx("m", 1.4, 0.2, 1.0, x, 0.1, z, 0x3e4b52); B.cy("p", 0.32, 0.32, 0.5, x, 0.45, z, 0xd23a2a); B.bx("p", 0.5, 0.3, 0.4, x + 0.55, 0.35, z, 0x2d5f8f);
    B.bx("m", 0.5, 0.6, 0.3, 10, 1.3, -1.7, 0xb35a2a); B.bx("m", 0.5, 0.6, 0.3, 13, 1.3, -1.7, 0xb35a2a);
    B.cy("x", 0.025, 0.025, 4.3, x + 0.2, 0.35, z + 2.15 + 0.0, 0x222222, "z", 6); B.cy("x", 0.025, 0.025, 4.8, 10.7, 0.4, -3.1, 0x222222, "x", 6); B.cy("x", 0.025, 0.025, 1.0, 13, 0.9, -1.7, 0x222222, null, 6); B.cy("x", 0.025, 0.025, 1.0, 10, 0.9, -1.7, 0x222222, null, 6);
    [10, 13].forEach((sx) => { B.cy("x", 0.02, 0.02, 3.0, sx, 0.6, -0.2, 0x222222, "z", 6); B.cy("x", 0.02, 0.02, 2.4, sx + 0.05, 0.62, 0.1, 0x222222, "z", 6); });
    statics.add(kit.toGroup(B, M));
    const res = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.9, 20, 1, true), mat.glass); res.position.set(x, 1.15, z); dyn.add(res);
    const lv = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 1, 20), mat.grease); lv.position.set(x, 0.7, z); dyn.add(lv); jig.lubeLevel = lv;
    const mark = new THREE.Mesh(new THREE.TorusGeometry(0.31, 0.012, 6, 24), new THREE.MeshBasicMaterial({ color: 0xd23a2a })); mark.rotation.x = Math.PI / 2; mark.position.set(x, 0.95, z); dyn.add(mark);
    const pin = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.22, 10), new THREE.MeshBasicMaterial({ color: 0x3fae5a })); pin.position.set(10, 1.7, -1.7); dyn.add(pin); jig.pin = pin;
    pb("LUB", 1.8, 1.8, 1.4, x, 0.8, z); pb("LUB.res", 0.8, 1.0, 0.8, x, 1.15, z); pb("LUB.pin", 0.5, 0.5, 0.5, 10, 1.6, -1.7); pb("LUB.lines", 5.0, 0.3, 0.3, 10.7, 0.4, -3.1);
    lamp("LUB", x - 0.9, 2.2, z + 0.4); label("LUB", x, 2.7, z); tagAt("LUB", x + 0.35, 1.2, z + 0.33); tech("LUB", x + 1.1, z + 1.5, Math.PI);
  }
  /* a little scrap bin at the saw and finished bundles at the end */
  { const B = kit.builder(); B.bx("p", 1.2, 0.8, 1.0, 21.8, 0.4, 2.0, 0x6d7478); B.bx("p", 1.5, 0.12, 2.0, 44.2, 1.0, 0, 0x6d7478); statics.add(kit.toGroup(B, M)); }
  S.pickBoxes = pick;
  S.pickFn = (id) => { if (pickCb) pickCb(id); };
  const CAMS = { overview: [[18, 22, 30], [16, 0, 0]], line: [[-8, 4, 8], [18, 1.2, 0]], top: [[18, 46, 1], [18, 0, 0]], reset: [[18, 22, 30], [16, 0, 0]] };
  function camera(name) {
    if (CAMS[name]) { S.camera(CAMS[name][0], CAMS[name][1]); return; }
    const p = parts[name]; if (!p) { S.camera(CAMS.overview[0], CAMS.overview[1]); return; }
    const v = p.position, sz = p.userData.size || [2, 2, 2], d = Math.max(3.5, Math.max(sz[0], sz[1], sz[2]) * 1.6);
    S.camera([v.x + d * 0.55, v.y + d * 0.55, v.z + (v.z > 3 ? -d : d)], [v.x, v.y, v.z]);
  }
  camera("overview");
  function select(id) { if (selBox) { dyn.remove(selBox); selBox.geometry.dispose(); selBox = null; } const p = parts[id]; if (!p || !p.userData.size) return; const s = p.userData.size; selBox = new THREE.Mesh(new THREE.BoxGeometry(s[0] + 0.12, s[1] + 0.12, s[2] + 0.12), mat.sel); selBox.position.copy(p.position); dyn.add(selBox); }
  function pan(dx, dz) { const off = new THREE.Vector3(dx || 0, 0, dz || 0); S.cam.position.add(off); S.ctl.target.add(off); S.ctl.update(); }

  /* ---------------- per-frame state ---------------- */
  function applyCues(id, cu, state) {
    const C = cues[id] || {}; ["leak", "drip", "dust", "loose", "noise", "wear"].forEach((k) => { if (C[k]) C[k].visible = false; });
    if (C.leak) C.leak.visible = !!cu.leak; if (C.drip) C.drip.visible = !!cu.leak && state === "run"; if (C.dust) C.dust.visible = !!cu.dust; if (C.loose) C.loose.visible = !!cu.loose; if (C.noise) C.noise.visible = !!cu.noise; if (C.wear) C.wear.visible = !!cu.wear;
    if (tags[id]) tags[id].visible = !!cu.tag;
  }
  function readings(id, cu, a) {
    if (id === "MTR") drawDisplay(disp.MTR, "WINDING", cu.hot ? "131 \u00b0C" : (a && a.c < 0.45 ? "104 \u00b0C" : "88 \u00b0C"), cu.hot ? "#ff5a4a" : a && a.c < 0.45 ? "#ffcf4a" : "#59d98a");
    if (id === "BRG") drawDisplay(disp.BRG, "STAND 4", cu.hot ? "78 \u00b0C" : "52 \u00b0C", cu.hot ? "#ff5a4a" : "#59d98a");
    if (id === "CLS") drawDisplay(disp.CLS, "COOLANT", cu.hot ? "41 \u00b0C" : "31 \u00b0C", cu.hot ? "#ff5a4a" : "#59d98a");
    if (id === "GBX") drawDisplay(disp.GBX, "OIL", cu.vib ? "4.9 mm/s" : "1.8 mm/s", cu.vib ? "#ffcf4a" : "#59d98a");
    if (id === "HPU") { jig.needle.rotation.z = cu.pressure ? 0.9 : 0.15; jig.filter.material.color.setHex(cu.gauge ? 0xd23a2a : 0x3fae5a); jig.hpuLevel.scale.y = cu.leak ? 0.55 : 1; jig.hpuLevel.position.y = cu.leak ? 0.58 : 0.72; }
    if (id === "LUB") { const lv = a ? Math.max(0.08, Math.min(1, a.l)) : (cu.lowlube ? 0.15 : 0.9); jig.lubeLevel.scale.y = lv * 0.85; jig.lubeLevel.position.y = 0.72 + lv * 0.85 / 2; jig.pin.material.color.setHex(cu.gauge ? 0xd23a2a : 0x3fae5a); }
    if (id === "BRG") jig.vind.material.color.setHex(cu.vib ? 0xffb000 : 0x3fae5a);
    if (id === "SAW") jig.belt.material.color.setHex(cu.wear ? 0xb85a28 : 0x222222);
  }
  function sync(s) {
    snap = s; if (mode !== "sim") return;
    s.assets.forEach((a) => {
      const st = a.state; lamps[a.id].material.color.setHex(STATE_COL[st] || 0x55504a); applyCues(a.id, a.cues, st); readings(a.id, a.cues, a);
      const busy = st === "window" || st === "down" || (st === "stop" && (s.stop === "repair" || s.stop === "pm")) && s.downAsset === a.id; techs[a.id].visible = st === "down" || (st === "window" && a.cues.tag); locks[a.id].visible = techs[a.id].visible;
      const warn = st === "down" || a.cues.leak || a.cues.hot || a.cues.vib; labels[a.id].draw(NAMES[a.id], (st === "down" ? "BREAKDOWN" : STATE_TXT[st] || "") + " \u00b7 condition " + a.cond + "%", warn, "#" + (STATE_COL[st] || 0x55504a).toString(16).padStart(6, "0"));
    });
    jig.lpt.children.forEach((c) => { c.visible = true; }); parts["HPU.idplate"].visible = true;
  }
  /* fixed inspection scene: everything normal except the planted faults */
  const FAULT_VIS = {
    "GBX.floor": { id: "GBX", cue: "leak" }, "MTR.fins": { id: "MTR", cue: "dust" }, "LUB.res": { id: "LUB", cue: "lowlube" }, "HPU.id": { id: "HPU", cue: "noid" }, "CNV.guide": { id: "CNV", cue: "loose" },
    "SAW.belt": { id: "SAW", cue: "wear" }, "CLS.temp": { id: "CLS", cue: "hot" }, "HPU.hose": { id: "HPU", cue: "leak" }, "BRG.blk2": { id: "BRG", cue: "hot" }, "LUB.pin": { id: "LUB", cue: "gauge" }, "BRG.lpt": { id: "BRG", cue: "nolabel" }
  };
  function inspection(faults) {
    inspFaults = faults; mode = faults ? "insp" : "sim";
    if (!faults) { if (snap) sync(snap); return; }
    const cu = {}; Object.keys(NAMES).forEach((k) => { cu[k] = {}; });
    faults.forEach((f) => { const v = FAULT_VIS[f.c]; if (v) cu[v.id][v.cue] = true; });
    Object.keys(NAMES).forEach((k) => { lamps[k].material.color.setHex(STATE_COL.run); applyCues(k, cu[k], "run"); readings(k, cu[k], k === "LUB" ? { l: cu.LUB.lowlube ? 0.12 : 0.85 } : null); techs[k].visible = false; locks[k].visible = false; labels[k].draw(NAMES[k], "inspection walk", false); if (tags[k]) tags[k].visible = false; });
    parts["HPU.idplate"].visible = !cu.HPU.noid; jig.lpt.children.forEach((c) => { c.visible = !cu.BRG.nolabel; });
  }
  function event(e) { if (e && e.type === "fail") { const id = e.asset; if (lamps[id]) lamps[id].userData.flash = 2.0; } }
  /* ---------------- animation ---------------- */
  function render(dt) {
    dt = Math.min(dt || 0.016, 0.1); t += dt;
    const running = mode === "insp" ? true : !!(snap && snap.line === "run"), sp = mode === "insp" ? 1 : snap ? snap.speed : 0;
    if (running) { jig.mtrFan.rotation.x += dt * 30 * sp; jig.mtrShaft.rotation.x += dt * 30 * sp; jig.blade.rotation.y += dt * 40; jig.towerFan.rotation.y += dt * 6; jig.crolls.forEach((r) => { r.rotation.y += dt * 8 * sp; }); }
    else { jig.towerFan.rotation.y += dt * (snap && snap.prod ? 6 : 1); }
    const cyc = (t * 0.35 * (running ? sp : 0)) % 1; jig.car.position.x = 17.7 + (cyc < 0.7 ? cyc / 0.7 * 2.6 : (1 - (cyc - 0.7) / 0.3) * 2.6);
    jig.strand.scale.y = Math.max(0.1, jig.car.position.x - 2.5); jig.strand.position.x = 2.5 + jig.strand.scale.y / 2;
    const tb = jig.tubes, m4 = new THREE.Matrix4(), q = new THREE.Quaternion().setFromEuler(new THREE.Euler(0, 0, Math.PI / 2)), sc = new THREE.Vector3(1, 1, 1);
    let n = 0; if (snap && (snap.line === "run" || mode === "insp")) { const off = (t * 2.2 * sp) % 7.5; for (let k = 0; k < 3; k++) { const xx = 25.2 + off + k * 7.5; if (xx > 41) continue; m4.compose(new THREE.Vector3(xx, 1.22, 0), q, sc); tb.setMatrixAt(n++, m4); } }
    for (let k = 0; k < 4; k++) { m4.compose(new THREE.Vector3(44.2, 1.16 + Math.floor(k / 2) * 0.2, -0.3 + (k % 2) * 0.22), q, sc); tb.setMatrixAt(n++, m4); }
    tb.count = n; tb.instanceMatrix.needsUpdate = true;
    Object.keys(cues).forEach((id) => { const d = cues[id].drip; if (d && d.visible) d.children.forEach((c) => { const ph = (t * 0.9 + c.userData.off) % 1; c.position.y = -ph * 0.85; c.visible = ph < 0.95; }); });
    Object.keys(lamps).forEach((id) => { const l = lamps[id]; if (l.userData.flash > 0) { l.userData.flash -= dt; l.scale.setScalar(1 + 0.4 * Math.abs(Math.sin(t * 10))); } else l.scale.setScalar(1); });
    const vibAssets = mode === "insp" ? (inspFaults || []).filter((f) => f.c === "BRG.vib").map(() => "BRG") : snap ? snap.assets.filter((a) => a.cues.vib && a.state === "run").map((a) => a.id) : [];
    jig.rolls.forEach((r) => { r.visible = false; });
    if (vibAssets.indexOf("BRG") >= 0) jig.vind.scale.setScalar(1 + 0.3 * Math.abs(Math.sin(t * 25)));
    S.draw();
  }
  return {
    sync, event, render, camera, select, inspection, pan, nudge: S.nudge, flat: false,
    camState: () => [S.cam.position.toArray(), S.ctl.target.toArray()], setCam: (p, tg) => S.camera(p, tg),
    onPick(fn) { pickCb = fn; }, parts: () => Object.keys(parts), dispose: S.dispose, scene: S.scene
  };
}
window.TP3D = { create };
window.dispatchEvent(new Event("tp3d-ready"));
export default { create };
