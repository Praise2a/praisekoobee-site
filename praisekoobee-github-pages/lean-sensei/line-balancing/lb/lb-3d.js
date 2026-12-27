/* Line balancing: the 3D assembly line (module). Uses the shared kit /lean-sensei/shared/ls3d-kit.js.
   Two things are drawn from the learner's own layout:
   1. a yamazumi at the back: one stack of task blocks per station, height = task time, with the target cycle as a red line. Click a block to pick the task, click a station pad to move it there.
   2. the assembly line in front: one workbench and operator per station, parts moving along a roller conveyor. Part positions come from the flow model (LB.flow.simulate with trace),
      so queues in front of the slowest station, blocked and starved stations are the model's result, not an animation.
   API: window.LB3D.create(host, opts) -> view | null.
     view.layout(model)         model: {stations:[{no, load, tasks:[{id,time,name}]}], unassigned:[tasks], cycle, unit, selected}
     view.play(trace)           trace: {order:[station idx], S, D, p, N, cycle}  or null
     view.at(t)                 show simulated time t (model units)
     view.render(dt), view.camera(name), view.nudge(), view.onPick(fn), view.dispose()                                     */
import { create as createFleet } from "/lean-games/vendor/fleet/lg-fleet.js";
import { addDock } from "/lean-sensei/shared/ls3d-dock.js";
import kit from "/lean-sensei/shared/ls3d-kit.js";
const { THREE, COL } = kit;
const PITCH = 8, LINE_Z = 0, BAR_Z = -9.5, TASK_COL = [0xd9a441, 0x6ba7d6, 0x6fb58a, 0xc9707a, 0xa58bd6, 0xe0b25a, 0x5cb8b2, 0xd08a4a, 0x8aa6d8, 0xb5c76a, 0xd27ab0, 0x7fa0a8];
const taskColor = (id, all) => TASK_COL[Math.max(0, all.indexOf(id)) % TASK_COL.length];
const stColor = (i) => TASK_COL[i % TASK_COL.length];

function create(host, opts) {
  opts = opts || {};
  const S = kit.stage(host, { label: opts.label || "Real-time 3D view of an assembly line with a stack of task blocks behind each station. The figures beside it list the same loads.", renderer: opts.renderer, capture: opts.capture });
  let dockY = null;
  if (!S) return null;
  kit.caption(host, { text: "Blocks are tasks stacked on their station, and a block's height is its time. Click a block, then a station (its name tag, its bench or its pad) to move it there. The stations light up while a task is picked. Below, the line runs on your layout: work queues in front of the slowest station.", key: [["#ff3b2f", "red cap: station is over the target cycle"], ["#d9a441", "task block"], ["#ffe28a", "selected task"], ["#e0b25a", "work waiting at a station"]] });
  const { statics, dyn, M } = S, tmp = new THREE.Object3D();
  let wfleet = null, wk = [], model = null, N = 0, x0 = 0, hallInfo = null, lamps = [], labels = [], tools = [], blocks = [], selMat = null, trace = null, tNow = 0, flowFx = null, pickFn = null, t = 0, tray = null;
  const MAXI = 600;
  const baseG = (() => { const b = kit.builder(); b.bx("p", 0.95, 0.22, 0.62, 0, 0.11, 0, 0x6d7478); b.bx("m", 0.95, 0.04, 0.05, 0, 0.24, 0.3, 0xa8b0b4); return kit.mergeGeometries(b.L.p.concat(b.L.m), false); })();
  const slabG = new THREE.BoxGeometry(0.85, 0.12, 0.54);
  const bases = new THREE.InstancedMesh(baseG, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.5, metalness: 0.3 }), 80), slabs = new THREE.InstancedMesh(slabG, new THREE.MeshStandardMaterial({ roughness: 0.45, metalness: 0.2 }), MAXI);
  [bases, slabs].forEach((m) => { m.castShadow = true; m.receiveShadow = true; m.count = 0; m.frustumCulled = false; dyn.add(m); });
  const stX = (k) => x0 + k * PITCH;
  const ZONE_H = 4.5, ZONE_Z0 = BAR_Z - 1.2, ZONE_Z1 = LINE_Z + 3.6; /* the catch zone of a station: its pad at the back to the front of its bench */
  const glowMat = new THREE.MeshBasicMaterial({ color: 0xffe28a, transparent: true, opacity: 0.45, depthWrite: false });
  function addGlow(x, w, d) { const gl = new THREE.Mesh(new THREE.BoxGeometry(w + 0.3, 0.06, d + 0.3), glowMat); gl.position.set(x, 0.21, BAR_Z); dyn.add(gl); const fr = new THREE.Mesh(new THREE.BoxGeometry(w + 0.35, 0.35, d + 0.35), new THREE.MeshBasicMaterial({ color: 0xffe28a, wireframe: true })); fr.position.set(x, 0.2, BAR_Z); dyn.add(fr); }

  function clearAll() { S.clear(); S.pickBoxes = []; lamps = []; labels = []; tools = []; blocks = []; tray = null; dyn.add(bases); dyn.add(slabs); }
  function layout(m) {
    model = m; N = m.stations.length; const allIds = m.stations.reduce((a, s) => a.concat(s.tasks.map((q) => q.id)), []).concat(m.unassigned.map((q) => q.id)).sort();
    m.allIds = allIds; clearAll(); x0 = -(N - 1) * PITCH / 2;
    hallInfo = kit.hall(S, x0 - 14, x0 + (N - 1) * PITCH + 12, 30, { open: true, noRoof: true }); dockY = addDock(kit, S, { xEdge: x0 + (N - 1) * PITCH + 12, z: 0, label: "Shipping", logo: "SHIPPING", cab: 0x2f5d8c, ambientFirst: 7, ambientEvery: 45 });
    const B = kit.builder(); wk = []; wfleet = createFleet(THREE, { scene: dyn, mergeGeometries: kit.mergeGeometries, yardY: 0, reduced: !!(window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches) });
    /* the line: roller conveyor on trestles from the feed end to the dock, with a workbench and operator per station */
    const xa = x0 - 5.5, xb = x0 + (N - 1) * PITCH + 5.5, cl = xb - xa;
    B.bx("m", cl, 0.08, 0.9, xa + cl / 2, 0.8, LINE_Z, 0x5a6166);
    for (let r = 0; r < cl / 0.35; r++) B.cy("m", 0.05, 0.05, 0.8, xa + 0.2 + r * 0.35, 0.87, LINE_Z, 0x9ba2a6, "z", 8);
    for (let x = xa + 1; x < xb; x += 2.2) { B.bx("m", 0.1, 0.8, 0.1, x, 0.4, LINE_Z - 0.4, 0x4f585d); B.bx("m", 0.1, 0.8, 0.1, x, 0.4, LINE_Z + 0.4, 0x4f585d); }
    for (let i = 0; i < N; i++) {
      const sx = stX(i), act = m.stations[i].load > 0;
      B.bx("p", 2.6, 0.1, 1.0, sx - 0.2, 0.95, LINE_Z + 2.0, 0xc9c2b2); B.bx("m", 0.1, 0.95, 0.1, sx - 1.4, 0.47, LINE_Z + 1.6, 0x4f585d); B.bx("m", 0.1, 0.95, 0.1, sx + 1.0, 0.47, LINE_Z + 2.4, 0x4f585d); B.bx("m", 0.1, 0.95, 0.1, sx - 1.4, 0.47, LINE_Z + 2.4, 0x4f585d); B.bx("m", 0.1, 0.95, 0.1, sx + 1.0, 0.47, LINE_Z + 1.6, 0x4f585d);
      B.bx("p", 0.7, 1.1, 0.5, sx + 1.3, 0.55, LINE_Z + 3.0, 0x3a6f9a); B.bx("x", 0.5, 0.35, 0.03, sx + 1.3, 0.9, LINE_Z + 2.74, 0x162228);
      B.bx("m", 0.06, 2.4, 0.06, sx - 1.6, 1.2, LINE_Z - 1.0, COL.dsteel);
      if (act) { const w = wfleet.addWorker({ x: sx, z: LINE_Z + 1.3, rot: Math.PI / 2, scale: 1.2, vest: [0xd8e02a, 0xf08a2a][i % 2], phase: i * 1.3 }); w.active = 0; wk[i] = w; }
      /* station sign on a gantry over the conveyor */
      B.bx("m", 0.1, 2.9, 0.1, sx - 2.2, 1.45, LINE_Z - 1.2, COL.dsteel); B.bx("m", 0.1, 2.9, 0.1, sx + 2.2, 1.45, LINE_Z - 1.2, COL.dsteel); B.bx("m", 4.5, 0.1, 0.1, sx, 2.9, LINE_Z - 1.2, COL.dsteel);
      /* yamazumi pad */
      B.bx("p", 2.6, 0.18, 2.0, sx, 0.09, BAR_Z, act ? 0x5d6a72 : 0x3d464b);
      const hit = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.3, 2.0), new THREE.MeshBasicMaterial({ visible: false })); hit.position.set(sx, 0.15, BAR_Z); hit.userData = { id: { type: "station", no: i + 1 } }; dyn.add(hit); S.pickBoxes.push(hit);
      /* a wide catch zone for the whole station, from its pad to the front of its bench, so a click anywhere on the station counts; a task block or pad further along the click still wins */
      const zone = new THREE.Mesh(new THREE.BoxGeometry(PITCH - 0.4, ZONE_H, ZONE_Z1 - ZONE_Z0), new THREE.MeshBasicMaterial({ visible: false })); zone.position.set(sx, ZONE_H / 2, (ZONE_Z0 + ZONE_Z1) / 2); zone.userData = { id: { type: "station", no: i + 1 }, low: true }; dyn.add(zone); S.pickBoxes.push(zone);
      if (m.selected && !m.stations[i].tasks.some((q) => q.id === m.selected)) addGlow(sx, 2.6, 2.0);
      const stn = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 0.6), new THREE.MeshBasicMaterial({ map: kit.stencil("ST " + (i + 1)), transparent: true, depthWrite: false })); stn.rotation.x = -Math.PI / 2; stn.position.set(sx, 0.2, BAR_Z + 1.4); dyn.add(stn);
      const lamp = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.15, 0.4, 14), new THREE.MeshStandardMaterial({ color: 0x222222, emissive: 0x000000, emissiveIntensity: 2.2 })); lamp.position.set(sx - 1.6, 2.6, LINE_Z - 1.0); dyn.add(lamp); lamps.push(lamp);
      const lb = kit.labelSprite(); lb.userData.pick = { type: "station", no: i + 1 }; lb.position.set(sx, 4.4, LINE_Z - 1.2); dyn.add(lb); labels.push(lb);
      /* a tool that works on the part: moves while the station is busy */
      const tool = new THREE.Group(), arm = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.9, 0.16), new THREE.MeshStandardMaterial({ color: 0xd27a1e, roughness: 0.5 })); arm.position.y = 0.45; tool.add(arm); tool.position.set(sx, 1.0, LINE_Z - 0.55); tool.userData.home = 1.0; dyn.add(tool); tools.push(tool);
    }
    /* yamazumi: stacks of task blocks, height proportional to time */
    const maxL = Math.max(m.cycle || 0, ...m.stations.map((s) => s.load), ...(m.unassigned.length ? [m.unassigned.reduce((a, q) => a + q.time, 0)] : [0]), 1), sc = 5.5 / Math.max(maxL * 1.05, 1);
    m.sc = sc;
    const addBlock = (q, x, y0, z, sel) => {
      const hgt = Math.max(0.05, q.time * sc), mat = new THREE.MeshStandardMaterial({ color: taskColor(q.id, allIds), roughness: 0.5, metalness: 0.1, emissive: 0x000000 });
      const mesh = new THREE.Mesh(new THREE.BoxGeometry(1.9, hgt - 0.04, 1.3), mat); mesh.position.set(x, y0 + hgt / 2, z); mesh.castShadow = true; mesh.receiveShadow = true; mesh.userData = { id: { type: "task", id: q.id } }; dyn.add(mesh); S.pickBoxes.push(mesh);
      if (sel === q.id) { mat.emissive.setHex(0x5a4a10); mat.emissiveIntensity = 1; const ring = new THREE.Mesh(new THREE.BoxGeometry(2.05, hgt, 1.45), new THREE.MeshBasicMaterial({ color: 0xffe28a, wireframe: true })); ring.position.copy(mesh.position); dyn.add(ring); blocks.push(ring); }
      if (hgt > 0.45) { const lab = new THREE.Mesh(new THREE.PlaneGeometry(1.5, Math.min(0.42, hgt * 0.6)), new THREE.MeshBasicMaterial({ map: kit.stencil(q.id + "  " + q.time, "rgba(20,20,18,.92)"), transparent: true, depthWrite: false })); lab.position.set(x, y0 + hgt / 2, z + 0.66); dyn.add(lab); }
      return hgt;
    };
    m.stations.forEach((s, i) => { let y = 0.18; s.tasks.forEach((q) => { y += addBlock(q, stX(i), y, BAR_Z, m.selected); }); if (m.cycle > 0 && s.load > m.cycle + 1e-9) { const cap = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.12, 1.5), new THREE.MeshBasicMaterial({ color: 0xff3b2f })); cap.position.set(stX(i), y + 0.08, BAR_Z); dyn.add(cap); } });
    /* unassigned tray to the left of the stacks */
    const tx = x0 - 6.2; let ty = 0.18; B.bx("p", 2.8, 0.18, 2.0, tx, 0.09, BAR_Z, 0x6b5238);
    const thit = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.3, 2.0), new THREE.MeshBasicMaterial({ visible: false })); thit.position.set(tx, 0.15, BAR_Z); thit.userData = { id: { type: "station", no: 0 } }; dyn.add(thit); S.pickBoxes.push(thit);
    const tz = new THREE.Mesh(new THREE.BoxGeometry(4.6, ZONE_H, 3.6), new THREE.MeshBasicMaterial({ visible: false })); tz.position.set(tx, ZONE_H / 2, BAR_Z + 0.4); tz.userData = { id: { type: "station", no: 0 }, low: true }; dyn.add(tz); S.pickBoxes.push(tz);
    if (m.selected && !m.unassigned.some((q) => q.id === m.selected)) addGlow(tx, 2.8, 2.0);
    m.unassigned.forEach((q) => { ty += addBlock(q, tx, ty, BAR_Z, m.selected); });
    const back = m.selected && !m.unassigned.some((q) => q.id === m.selected), tl = kit.labelSprite(); tl.userData.pick = { type: "station", no: 0 }; tl.position.set(tx, 6.4, BAR_Z);
    tl.draw("Unassigned tasks", back ? "click to take " + m.selected + " off its station" : m.unassigned.length + " task" + (m.unassigned.length === 1 ? "" : "s") + " \u00b7 " + (Math.round(m.unassigned.reduce((a, q) => a + q.time, 0) * 100) / 100) + " " + m.unit, m.unassigned.length > 0 && !back, back ? "#ffe28a" : ""); dyn.add(tl);
    /* target cycle line */
    if (m.cycle > 0) { const lx = x0 - 7.8, lw = (N - 1) * PITCH + 11, ln = new THREE.Mesh(new THREE.BoxGeometry(lw, 0.06, 0.06), new THREE.MeshBasicMaterial({ color: 0xff4a3a })); ln.position.set(lx + lw / 2, 0.18 + m.cycle * sc, BAR_Z + 0.95); dyn.add(ln);
      const cl2 = kit.labelSprite(); cl2.position.set(x0 + (N - 1) * PITCH + 4.6, 0.18 + m.cycle * sc + 0.1, BAR_Z); cl2.draw("Target cycle", m.cycle + " " + m.unit, false); dyn.add(cl2); }
    B.bx("p", 0.12, 7, 0.12, x0 - 8, 3.5, BAR_Z - 1.1, COL.dsteel); B.bx("x", (N - 1) * PITCH + 12, 8, 0.1, x0 + (N - 1) * PITCH / 2 - 1, 4.0, BAR_Z - 1.3, 0x2b3236);
    /* feed end: a stack of raw bases, and the dock at the far end */
    const rb = kit.builder(); for (let k = 0; k < 6; k++) rb.bx("p", 1.0, 0.22, 0.64, xa - 1.2, 0.11 + k * 0.23, LINE_Z + 3, 0x6d7478); rb.bx("x", 1.3, 0.12, 1.0, xa - 1.2, 0.06, LINE_Z + 3, 0x8c6a42);
    for (let k = 0; k < 3; k++) rb.bx("x", 1.3, 0.12, 1.0, xb + 2.2 + k * 1.5, 0.06, LINE_Z + 3, 0x8c6a42);
    statics.add(kit.toGroup(rb, M));
    const fl = kit.labelSprite(); fl.position.set(xa - 1.2, 3.2, LINE_Z + 3); fl.draw("Parts in", "unlimited supply", false); dyn.add(fl); const dl = kit.labelSprite(); dl.position.set(xb + 3.6, 3.2, LINE_Z + 3); dl.draw("Finished", "", false); dyn.add(dl); flowFx = { fin: dl };
    statics.add(kit.toGroup(B, M));
    const sun = S.sun; sun.shadow.camera.left = -(N * PITCH) / 2 - 14; sun.shadow.camera.right = (N * PITCH) / 2 + 14; sun.shadow.camera.updateProjectionMatrix();
    if (!view._cam) { view.camera("bars"); view._cam = 1; }
  }

  /* ---- playback ---- */
  const TRANS = 0.3; /* fraction of the cycle the visible move between stations takes */
  function jobStates(t) { /* returns [{n, k (active idx), state, pos [x,y,z], layers}] */
    const out = [], tr = trace, ord = tr.order, m = ord.length, mv = tr.cycle * TRANS, qCount = new Array(m + 1).fill(0);
    for (let n = 0; n < tr.N; n++) {
      const first = tr.S[n][0]; if (t < first) break;
      let k = -1, state = "", done = 0, pos = null;
      for (let j = 0; j < m; j++) {
        const s = tr.S[n][j], p = tr.p[n][j], d = tr.D[n][j];
        if (t < s) { /* waiting in the queue before station j (arrived at D of j-1) */ k = j; state = "queue"; done = j; break; }
        if (t < s + p) { k = j; state = "work"; done = j; break; }
        if (t < d) { k = j; state = "blocked"; done = j + 1; break; }
        if (j === m - 1) { k = j; state = "out"; done = m; break; }
        if (t < d + mv) { k = j; state = "move"; done = j + 1; pos = (t - d) / mv; break; }
      }
      if (state === "out" && t > tr.D[n][m - 1] + mv * 3) continue;
      out.push({ n, k, state, done, u: pos, dt: t - tr.D[n][m - 1] });
    }
    return out;
  }
  function placeJobs() {
    let nb = 0, ns = 0; const tr = trace; if (!tr) { bases.count = 0; slabs.count = 0; return {}; }
    const ord = tr.order, st = jobStates(tNow), qRank = {}, counts = ord.map(() => ({ work: 0, blocked: 0, queue: 0 })), phys = (k) => stX(ord[k]); let finished = 0;
    for (let n = 0; n < tr.N; n++) if (tNow >= tr.D[n][ord.length - 1]) finished++;
    st.forEach((j) => {
      let x, y = 0.88, z = LINE_Z;
      if (j.state === "work") { x = phys(j.k) - 0.1; counts[j.k].work++; }
      else if (j.state === "blocked") { x = phys(j.k) + 1.6; counts[j.k].blocked++; }
      else if (j.state === "queue") { const r = (qRank[j.k] = (qRank[j.k] || 0) + 1) - 1; x = phys(j.k) - 2.1 - (r % 6) * 1.05; y += Math.floor(r / 6) * 0.3; counts[j.k].queue++; }
      else if (j.state === "move") { const a = phys(j.k) + 1.6, b = phys(j.k + 1) - 2.1, e = j.u * j.u * (3 - 2 * j.u); x = a + (b - a) * e; }
      else { x = phys(ord.length - 1) + 2.6 + Math.min(j.dt / (tr.cycle * TRANS), 1) * 2.2; }
      if (nb < 80) { tmp.position.set(x, y, z); tmp.rotation.set(0, 0, 0); tmp.scale.set(1, 1, 1); tmp.updateMatrix(); bases.setMatrixAt(nb, tmp.matrix); bases.setColorAt(nb, new THREE.Color(0xffffff)); nb++; }
      for (let l = 0; l < j.done && ns < MAXI; l++) { tmp.position.set(x, y + 0.3 + l * 0.125, z); tmp.updateMatrix(); slabs.setMatrixAt(ns, tmp.matrix); slabs.setColorAt(ns, new THREE.Color(stColor(ord[l]))); ns++; }
    });
    bases.count = nb; slabs.count = ns; [bases, slabs].forEach((q) => { q.instanceMatrix.needsUpdate = true; if (q.instanceColor) q.instanceColor.needsUpdate = true; });
    return { counts, finished };
  }

  const view = {
    canvas: S.canvas,
    layout, play(tr) { trace = tr; tNow = 0; }, at(tm) { tNow = tm; },
    onPick(fn) { S.pickFn = fn; },
    render(dt) {
      if (S.disposed || !model) return; dt = Math.min(0.1, dt || 0.016); t += dt;
      const info = placeJobs(), cnt = info.counts;
      model.stations.forEach((s, i) => {
        const lamp = lamps[i], lb = labels[i], tool = tools[i]; let col = 0x404448, txt = "no tasks", warn = false, on = false;
        if (s.load > 0) {
          const k = trace ? trace.order.indexOf(i) : -1, c = cnt && k >= 0 ? cnt[k] : null;
          if (!trace || !c) { txt = s.load + " " + model.unit; }
          else if (c.work) { col = 0x3ddc6a; txt = "working \u00b7 " + s.load + " " + model.unit; on = true; }
          else if (c.blocked) { col = 0xffb000; txt = "blocked: next station full"; }
          else { col = 0x808488; txt = "waiting for a part"; }
          warn = model.cycle > 0 && s.load > model.cycle + 1e-9;
          if (c && c.queue > 1) txt += " \u00b7 " + c.queue + " waiting";
        }
        const sel = model.selected, here = sel && s.tasks.some((q) => q.id === sel);
        if (sel && !here) { txt = "click to put " + sel + " here"; warn = false; }
        lamp.material.color.setHex(col); lamp.material.emissive.setHex(col === 0x404448 ? 0 : col); lb.draw("Station " + (i + 1), txt, warn, sel && !here ? "#ffe28a" : "");
        tool.position.y = tool.userData.home + (on ? 0.25 * Math.sin(t * 7 + i) : 0.35); if (wk[i]) wk[i].active = on ? 1 : 0;
      });
      if (flowFx && info.finished != null) flowFx.fin.draw("Finished", info.finished + " unit" + (info.finished === 1 ? "" : "s"), false);
      if (wfleet) wfleet.update(dt); if (dockY) dockY.tick(dt || 0.016, true); S.draw();
    },
    camera(name) {
      const w = (N - 1) * PITCH, cx = 0;
      if (name === "line") S.camera([cx - w * 0.3, 4.5, 10], [cx + w * 0.1, 1.2, 0]);
      else if (name === "bars") { /* frame the tray and every stack, from above the line so the benches do not hide the pads */
        if (S.resize) S.resize(); const a = S.cam.aspect || 16 / 9, t = Math.tan((S.cam.fov * Math.PI / 180) / 2), xl = x0 - 6.2 - 2.6, xr = x0 + w + 2.4, mx = (xl + xr) / 2;
        const d = Math.max(((xr - xl) / 2) / (t * a), 3.8 / t) * 1.04, el = 0.6; S.camera([mx, 2.4 + d * Math.sin(el), BAR_Z + d * Math.cos(el)], [mx, 2.4, BAR_Z]); }
      else if (name === "top") S.camera([cx, Math.max(30, w * 0.9), 0.01], [cx, 0, -4]);
      else S.camera([cx - 1, 8 + w * 0.3, 12 + w * 0.5], [cx - 1, 1.5, -3]);
    },
    nudge: S.nudge, dispose() { S.dispose(); }, _pick(id) { if (pickFn) pickFn(id); }
  };
  S.pickFn = (id) => { if (pickFn) pickFn(id); };
  view.onPick = (fn) => { pickFn = fn; };
  return view;
}
window.LB3D = { create: (h, o) => ((o && o.renderer) || kit.webglOK() ? create(h, o) : null), version: 1 };
window.dispatchEvent(new Event("lb3d-ready"));
