/* OEE, OOE and TEEP: the 3D week (module). Uses the shared kit /lean-sensei/shared/ls3d-kit.js.
   It replays one simulated week from JD.sim.record (the same run the model reports). The machine, the stack light, the totes of good output, the scrap bin, the hour-by-hour
   board on the wall and the six time bars (calendar time down to fully productive time) all read the record at the current minute; nothing is decided here.
   API: window.OEE3D.create(host, opts) -> view | null.  view.setRun(rec, ghostRec), view.at(minute), view.render(dt), view.camera(name), view.nudge(), view.dispose() */
import { addDock } from "/lean-sensei/shared/ls3d-dock.js";
import kit from "/lean-sensei/shared/ls3d-kit.js";
const { THREE, COL } = kit;
const KC = [0x555a5e, 0x4aa3ff, 0x2d8f9f, 0x7a8a99, 0xff3b2f, 0xa06ad8, 0xffb000, 0x3ddc6a];
const KN = ["closed (unscheduled)", "scheduled maintenance", "scheduled changeover", "break or handoff", "BREAKDOWN", "adjustment after restart", "minor stop", "running"];
const BAR_X0 = 5, BAR_DX = 3.1, BAR_Z = -1, BAR_W = 2.1, HSCALE = 0.042, BOARD = { x: -12, z: -11.4, y0: 1.3, cw: 0.66, rh: 0.95 };
const BARS = [["Calendar time", "calendarH"], ["Operations time", "operationsH"], ["Planned production", "pptH"], ["Operating time", "operatingH"], ["Net operating", "netOperatingH"], ["Fully productive", "fptH"]];
const BAR_COL = [0x7d868c, 0x6d8aa6, 0x5f94b8, 0x5aa9a0, 0x7fbf6f, 0x3ddc6a];
const MACH = { caster: "form", packaging: "pack", press: "form", cell: "cut" };

function create(host, opts) {
  opts = opts || {};
  const S = kit.stage(host, { label: opts.label || "Real-time 3D view of a machine running a simulated week, with its output, scrap, an hour-by-hour board and six time bars. The figures beside it list the same week.", renderer: opts.renderer, capture: opts.capture });
  let dockY = null;
  if (!S) return null;
  kit.caption(host, { text: "One machine runs a simulated week. The stack light shows what it is doing now, the totes hold good output, the bin holds scrap, and the six bars shrink from calendar time to fully productive time. The chart above the scene gives the hours.", key: KC.map((c, i) => [c, KN[i].toLowerCase()]).reverse() });
  const { statics, dyn, M } = S, tmp = new THREE.Object3D();
  S.scene.fog.near = 90; S.scene.fog.far = 200;
  let rec = null, ghost = null, tm = 0, t = 0, bars = [], barLabels = [], ghosts = [], mover = null, lamp = null, lampBeam = null, labs = {}, cells = null, totes = null, scrapFill = null, hourData = null, scen = "caster", toteSize = 1, lastKey = "";
  const TOTE_MAX = 200;

  function build() {
    S.clear(); kit.hall(S, -28, 28, 26, { open: true, noRoof: true }); dockY = addDock(kit, S, { xEdge: 28, z: 0, label: "Shipping", logo: "SHIPPING", cab: 0x2f5d8c, ambientFirst: 7, ambientEvery: 45 }); bars = []; barLabels = []; ghosts = [];
    const B = kit.builder(), kind = MACH[scen] || "form";
    kit.machineModel(kind, B, -21, 2); kit.person(B, -18.6, 4.4, Math.PI * 0.7, 0xf08a2a); kit.person(B, -23.5, 4.8, Math.PI * 0.3, 0xd8e02a);
    B.bx("m", 8.5, 0.08, 0.9, -11.5, 0.8, 2, 0x5a6166); for (let r = 0; r < 24; r++) B.cy("m", 0.05, 0.05, 0.8, -15.5 + r * 0.35, 0.87, 2, 0x9ba2a6, "z", 8);
    for (let x = -15.5; x < -7; x += 2.2) { B.bx("m", 0.1, 0.8, 0.1, x, 0.4, 1.6, 0x4f585d); B.bx("m", 0.1, 0.8, 0.1, x, 0.4, 2.4, 0x4f585d); }
    /* stack light tower */
    B.cy("m", 0.1, 0.1, 6.2, -17.2, 3.1, -1.4, COL.dsteel, null, 8);
    /* tote area floor and scrap bin */
    B.bx("e", 11.5, 0.012, 0.1, -3.0, 0.007, 8.2, 0xd9a21f); B.bx("e", 11.5, 0.012, 0.1, -3.0, 0.007, -0.6, 0xd9a21f);
    [[-8.8, 0.8], [-8.8, 4.2], [-8.8, 8.2]].forEach(() => 0);
    B.bx("p", 1.5, 0.08, 1.2, -12, 0.04, 5.8, 0xa8342a); B.bx("p", 1.5, 1.0, 0.06, -12, 0.5, 5.2, 0xa8342a); B.bx("p", 1.5, 1.0, 0.06, -12, 0.5, 6.4, 0xa8342a); B.bx("p", 0.06, 1.0, 1.2, -12.75, 0.5, 5.8, 0xa8342a); B.bx("p", 0.06, 1.0, 1.2, -11.25, 0.5, 5.8, 0xa8342a);
    /* wall board frame */
    B.bx("x", 24 * BOARD.cw + 1.2, 7 * BOARD.rh + 1.0, 0.2, BOARD.x + 11.5 * BOARD.cw, BOARD.y0 + 3.4, BOARD.z - 0.2, 0x1d2023);
    /* the six bars: bases and reference outlines */
    BARS.forEach((b, i) => { const x = BAR_X0 + i * BAR_DX; B.bx("p", BAR_W + 0.4, 0.12, BAR_W + 0.4, x, 0.06, BAR_Z, 0x4a5257); });
    statics.add(kit.toGroup(B, M));
    mover = kit.moverFor(kind, M, -21, 2); dyn.add(mover.group);
    lamp = new THREE.Mesh(new THREE.SphereGeometry(0.55, 20, 14), new THREE.MeshStandardMaterial({ color: 0x222222, emissive: 0x000000, emissiveIntensity: 2.4 })); lamp.position.set(-17.2, 6.6, -1.4); dyn.add(lamp);
    /* stencils on the floor */
    [["OUTPUT", -3, 9.2], ["SCRAP", -12, 7.4]].forEach((q) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(2.8, 0.7), new THREE.MeshBasicMaterial({ map: kit.stencil(q[0]), transparent: true, depthWrite: false })); m.rotation.x = -Math.PI / 2; m.position.set(q[1], 0.02, q[2]); dyn.add(m); });
    /* bars */
    BARS.forEach((b, i) => { const x = BAR_X0 + i * BAR_DX, m = new THREE.Mesh(new THREE.BoxGeometry(BAR_W, 1, BAR_W), new THREE.MeshStandardMaterial({ color: BAR_COL[i], roughness: 0.5, metalness: 0.15, transparent: i === 0, opacity: i === 0 ? 0.85 : 1 })); m.castShadow = true; m.position.set(x, 0.12, BAR_Z); dyn.add(m); bars.push(m);
      const gh = new THREE.Mesh(new THREE.BoxGeometry(BAR_W + 0.25, 1, BAR_W + 0.25), new THREE.MeshBasicMaterial({ color: 0xffe28a, wireframe: true })); gh.visible = false; gh.position.set(x, 0.12, BAR_Z); dyn.add(gh); ghosts.push(gh);
      const lb = kit.labelSprite(); lb.position.set(x, 8.6, BAR_Z + 1.6); barLabels.push(lb); });
    labs.machine = kit.labelSprite(); labs.machine.position.set(-21, 5.0, 2); dyn.add(labs.machine);
    labs.kpi = [0, 1, 2].map((q) => { const l = kit.labelSprite(); l.position.set(BAR_X0 + (0.5 + q * 2.4) * BAR_DX, 12.3, BAR_Z); return l; });
    labs.out = kit.labelSprite(); labs.out.position.set(-3, 5.6, 4); dyn.add(labs.out);
    labs.board = kit.labelSprite(); labs.board.position.set(BOARD.x + 11.5 * BOARD.cw, 9.6, BOARD.z + 0.2); dyn.add(labs.board);
    /* hour board: 168 cells, instanced */
    const cg = new THREE.BoxGeometry(BOARD.cw * 0.88, BOARD.rh * 0.84, 1);
    cells = new THREE.InstancedMesh(cg, new THREE.MeshStandardMaterial({ roughness: 0.5, metalness: 0.1 }), 168); cells.count = 0; cells.frustumCulled = false; dyn.add(cells);
    for (let d = 0; d < 7; d++) { const m = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 0.5), new THREE.MeshBasicMaterial({ map: kit.stencil("DAY " + (d + 1), "rgba(235,235,225,.9)"), transparent: true, depthWrite: false })); m.position.set(BOARD.x - 1.9, BOARD.y0 + (6 - d) * BOARD.rh + 0.4, BOARD.z + 0.02); dyn.add(m); }
    const tg = new THREE.BoxGeometry(0.95, 0.42, 0.75); kit.tint(tg, 0xcfd6d9);
    totes = new THREE.InstancedMesh(tg, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.55, metalness: 0.15 }), TOTE_MAX); totes.count = 0; totes.castShadow = true; totes.frustumCulled = false; dyn.add(totes);
    scrapFill = new THREE.Mesh(new THREE.BoxGeometry(1.3, 1, 1.0), new THREE.MeshStandardMaterial({ color: 0x5d564e, roughness: 0.9 })); scrapFill.position.set(-12, 0.1, 5.8); scrapFill.scale.y = 0.01; dyn.add(scrapFill);
    if (!S._cam) { view.camera("overview"); S._cam = 1; }
  }
  const tpos = (k) => { const col = k % 10, row = Math.floor(k / 10) % 5, lay = Math.floor(k / 50); return [-7.2 + col * 1.05, 0.21 + lay * 0.43, 3.4 + row * 0.85]; };
  function hourly() {
    hourData = []; if (!rec) return; const n = rec.n, ideal = rec.cfg.idealRate;
    for (let h = 0; h * 60 < n; h++) { const cnt = new Array(8).fill(0); let gd = 0, a = h * 60, b = Math.min(n, a + 60); for (let i = a; i < b; i++) { cnt[rec.kinds[i]]++; gd += rec.units[i] - rec.bad[i]; } hourData.push({ cnt, frac: Math.min(1, gd / ideal / ((b - a) / 60)) }); }
  }
  const view = {
    canvas: S.canvas,
    setRun(r, g) { rec = r; ghost = g || null; scen = r ? r.cfg.scenario : scen; const key = scen; if (key !== lastKey || !bars.length) { lastKey = key; build(); } hourly(); toteSize = r ? r.cfg.idealRate * r.cfg.calendarH / TOTE_MAX : 1;
      const gc = ghost ? ghost.cum(ghost.n) : null; ghosts.forEach((gh, i) => { if (gc) { const hh = Math.max(0.05, gc[BARS[i][1]] * HSCALE); gh.visible = true; gh.scale.y = hh; gh.position.y = 0.12 + hh / 2; } else gh.visible = false; }); },
    at(minute) { tm = minute; },
    render(dt) {
      if (S.disposed || !rec) return; dt = Math.min(0.1, dt || 0.016); t += dt;
      const c = rec.cum(tm), i = Math.min(rec.n - 1, Math.floor(tm)), k = rec.kinds[i], run = k === 7;
      /* machine, tower light */
      const col = KC[k]; lamp.material.color.setHex(col); lamp.material.emissive.setHex(col); lamp.material.emissiveIntensity = k === 4 ? 1.2 + 1.4 * Math.sin(t * 9) : k === 0 ? 0.2 : 2.2; mover.tick(t * (0.4 + 0.9 * rec.speed[i]), run);
      const day = Math.floor(i / 1440) + 1, hh = Math.floor(i % 1440 / 60), mm = i % 60, pad = (x) => (x < 10 ? "0" : "") + x;
      labs.machine.draw("Day " + day + "  " + pad(hh) + ":" + pad(mm), KN[k] + (run ? " \u00b7 speed " + Math.round(rec.speed[i] * 100) + "%" : ""), k === 4);
      /* totes: good output; scrap bin: bad output */
      const nt = Math.min(TOTE_MAX, Math.floor(c.good / toteSize)); for (let q = 0; q < nt; q++) { const p = tpos(q); tmp.position.set(p[0], p[1], p[2]); tmp.rotation.set(0, 0, 0); tmp.scale.set(1, 1, 1); tmp.updateMatrix(); totes.setMatrixAt(q, tmp.matrix); } totes.count = nt; totes.instanceMatrix.needsUpdate = true;
      const sh = Math.min(0.95, 0.02 + c.bad / toteSize * 0.045); scrapFill.scale.y = sh; scrapFill.position.y = 0.1 + sh / 2;
      labs.out.draw("Good output", Math.round(c.good) + " " + ((window.JD && JD.sim.SCENARIOS[rec.cfg.scenario] && JD.sim.SCENARIOS[rec.cfg.scenario].unit) || "units"), false);
      /* hour board */
      let nc = 0; const nh = Math.min(hourData.length, Math.floor(tm / 60) + 1);
      for (let hIdx = 0; hIdx < nh; hIdx++) { const hd = hourData[hIdx], d = Math.floor(hIdx / 24), col2 = hIdx % 24; let dom = 0, best = -1; for (let q = 0; q < 7; q++) if (hd.cnt[q] > best) { best = hd.cnt[q]; dom = q; } const frac = hd.frac, cc = new THREE.Color(frac >= 0.8 ? KC[7] : (best > 0 ? KC[dom] : KC[7])); if (frac < 0.8 && best <= 6 && hd.cnt[7] > 30) cc.set(0xd9c24a);
        const dep = 0.08 + 0.55 * frac; tmp.position.set(BOARD.x + col2 * BOARD.cw, BOARD.y0 + (6 - d) * BOARD.rh + 0.45, BOARD.z + dep / 2); tmp.scale.set(1, 1, dep); tmp.rotation.set(0, 0, 0); tmp.updateMatrix(); cells.setMatrixAt(nc, tmp.matrix); cells.setColorAt(nc, cc); nc++; }
      cells.count = nc; cells.instanceMatrix.needsUpdate = true; if (cells.instanceColor) cells.instanceColor.needsUpdate = true;
      labs.board.draw("Each cell is one hour", "depth = share of the hour fully productive", false);
      /* the six bars */
      let prev = null; const names = ["closure", "planned stops", "stops and adjustments", "minor stops and slow running", "defects and restarts"];
      BARS.forEach((b, q) => { const v = Math.max(0, c[b[1]]), hgt = Math.max(0.05, v * HSCALE); bars[q].scale.y = hgt; bars[q].position.y = 0.12 + hgt / 2; barLabels[q].position.y = 0.12 + hgt + 1.1 + (q % 2) * 1.5; barLabels[q].draw(b[0], v.toFixed(1) + " h" + (prev != null ? "  \u2212" + Math.max(0, prev - v).toFixed(1) : ""), false); prev = v; });
      const OEE = c.pptH > 0 ? c.fptH / c.pptH * 100 : 0, OOE = c.operationsH > 0 ? c.fptH / c.operationsH * 100 : 0, TEEP = c.calendarH > 0 ? c.fptH / c.calendarH * 100 : 0;
      labs.kpi[0].draw("OEE " + OEE.toFixed(1) + "%", "of planned production", false); labs.kpi[1].draw("OOE " + OOE.toFixed(1) + "%", "of operations time", false); labs.kpi[2].draw("TEEP " + TEEP.toFixed(1) + "%", "of calendar time", false);
      if (dockY) dockY.tick(dt || 0.016, true); S.draw();
    },
    camera(name) {
      if (name === "machine") S.camera([-14, 6, 14], [-19, 2, 2]);
      else if (name === "board") S.camera([-10, 6.5, 2], [-4, 4.8, -11]);
      else if (name === "bars") S.camera([14, 8, 16], [15, 3.4, -1]);
      else if (name === "top") S.camera([0, 56, 0.01], [0, 0, -2]);
      else S.camera([0, 19, 31], [-1, 2, -2]);
    },
    nudge: S.nudge, dispose() { S.dispose(); }
  };
  build();
  return view;
}
window.OEE3D = { create: (h, o) => ((o && o.renderer) || kit.webglOK() ? create(h, o) : null), version: 1 };
window.dispatchEvent(new Event("oee3d-ready"));
