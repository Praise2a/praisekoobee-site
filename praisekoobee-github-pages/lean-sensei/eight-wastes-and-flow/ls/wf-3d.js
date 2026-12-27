/* Eight wastes and flow: the 3D pipe bay (module). Uses the shared kit /lean-sensei/shared/ls3d-kit.js.
   It draws whatever JD.sim's bay holds at this minute (s.peek()): every joint waiting in the bay, oldest nearest the inspection booth and coloured by how long it has waited,
   joints in transit on the roller conveyor, the joint being inspected, and the finished stack. The model is stepped live; nothing is decided here.
   API: window.WF3D.create(host, opts) -> view | null.  view.setSim(sim), view.render(dt), view.camera(name), view.nudge(), view.dispose() */
import { addDock } from "/lean-sensei/shared/ls3d-dock.js";
import kit from "/lean-sensei/shared/ls3d-kit.js";
const { THREE, COL } = kit;
const MAXI = 1500, BAY_X = 8.5, BLK = 3.7, ROW = 16, LAY = 12, CONV = { x0: -23, x1: -12.5, z: -9.5 }, BOOTH = { x: 14.5, z: 0.5 }, OUT_X = 21;
const AGE = [[0, 0x7fb4d8], [2, 0xd9c24a], [8, 0xe0832a], [16, 0xd23a2e]];
function ageColor(h, out) { let a = AGE[0], b = AGE[AGE.length - 1]; for (let i = 0; i < AGE.length - 1; i++) if (h >= AGE[i][0] && h <= AGE[i + 1][0]) { a = AGE[i]; b = AGE[i + 1]; break; } if (h >= AGE[AGE.length - 1][0]) { out.setHex(AGE[AGE.length - 1][1]); return out; } const u = (h - a[0]) / (b[0] - a[0] || 1); out.setHex(a[1]); const c2 = new THREE.Color(b[1]); out.lerp(c2, Math.max(0, Math.min(1, u))); return out; }
const qPos = (k) => { const blk = Math.floor(k / (ROW * LAY)), r = k % (ROW * LAY), c = r % ROW, l = Math.floor(r / ROW); return [BAY_X - blk * BLK, 0.32 + l * 0.46, -4.6 + c * 0.62 + (l % 2) * 0.3]; };
const oPos = (k) => { const c = k % 8, l = Math.floor(k / 8) % 8, b = Math.floor(k / 64); return [OUT_X + b * 3.4, 0.32 + l * 0.46, -3.2 + c * 0.62 + (l % 2) * 0.3]; };

function create(host, opts) {
  opts = opts || {};
  const S = kit.stage(host, { label: opts.label || "Real-time 3D view of a pipe bay: joints waiting in front of one inspection booth. The figures beside it list the same state.", renderer: opts.renderer, capture: opts.capture });
  let dockY = null;
  if (!S) return null;
  kit.caption(host, { text: "Each block is a pipe joint waiting in the bay; the oldest are nearest the inspection booth. Colour is how long the joint has waited. The chart above the scene counts the joints waiting, hour by hour.", key: [[0x7fb4d8, "under 2 hours"], [0xd9c24a, "2 to 8 hours"], [0xe0832a, "8 to 16 hours"], [0xd23a2e, "16 hours or more"]] });
  const { statics, dyn, M } = S, tmp = new THREE.Object3D(), col = new THREE.Color();
  let sim = null, t = 0, flights = [], prev = null, lamp = null, labs = {}, moverI = null, finished = 0, view;
  const joints = (() => { const g = new THREE.CylinderGeometry(0.22, 0.22, 3.0, 12); g.rotateZ(Math.PI / 2); return new THREE.InstancedMesh(g, new THREE.MeshStandardMaterial({ roughness: 0.4, metalness: 0.6 }), MAXI); })();
  joints.castShadow = true; joints.receiveShadow = true; joints.count = 0; joints.frustumCulled = false;
  function build() {
    S.clear(); kit.hall(S, -30, 30, 30, { open: true, noRoof: true }); dockY = addDock(kit, S, { xEdge: 30, z: 0, label: "Shipping", logo: "SHIPPING", cab: 0x2f5d8c, ambientFirst: 7, ambientEvery: 45 }); dyn.add(joints);
    const B = kit.builder();
    /* release: cutoff saw and roller conveyor to the bay */
    kit.machineModel("cut", B, -25, -7.5); kit.person(B, -22.4, -5.4, Math.PI * 0.6, 0xf08a2a);
    const cl = CONV.x1 - CONV.x0; B.bx("m", cl, 0.08, 0.9, CONV.x0 + cl / 2, 0.8, CONV.z, 0x5a6166);
    for (let r = 0; r < cl / 0.35; r++) B.cy("m", 0.05, 0.05, 0.8, CONV.x0 + 0.2 + r * 0.35, 0.87, CONV.z, 0x9ba2a6, "z", 8);
    for (let x = CONV.x0 + 1; x < CONV.x1; x += 2.2) { B.bx("m", 0.1, 0.8, 0.1, x, 0.4, CONV.z - 0.4, 0x4f585d); B.bx("m", 0.1, 0.8, 0.1, x, 0.4, CONV.z + 0.4, 0x4f585d); }
    /* the bay: floor outline, pipe cradles under every block */
    for (let b = 0; b < 6; b++) { const bx = BAY_X - b * BLK; B.bx("p", 3.4, 0.14, 0.18, bx, 0.07, -4.8, 0x6b5238); B.bx("p", 3.4, 0.14, 0.18, bx, 0.07, 5.4, 0x6b5238); B.bx("e", 0.06, 0.012, 11.0, bx + BLK / 2, 0.01, 0.4, 0xd9a21f); }
    B.bx("e", 6 * BLK, 0.012, 0.08, BAY_X - 2.5 * BLK + 0.1, 0.01, -5.2, 0xd9a21f); B.bx("e", 6 * BLK, 0.012, 0.08, BAY_X - 2.5 * BLK + 0.1, 0.01, 5.8, 0xd9a21f);
    /* inspection booth: the constraint */
    kit.machineModel("insp", B, BOOTH.x, BOOTH.z); kit.person(B, BOOTH.x + 2.4, BOOTH.z + 2.2, Math.PI * 0.9, 0xd8e02a);
    B.bx("m", 3.4, 0.1, 0.5, BOOTH.x, 0.95, BOOTH.z - 0.6, 0x5a6166); B.bx("m", 0.1, 0.9, 0.1, BOOTH.x - 1.5, 0.45, BOOTH.z - 0.6, 0x4f585d); B.bx("m", 0.1, 0.9, 0.1, BOOTH.x + 1.5, 0.45, BOOTH.z - 0.6, 0x4f585d);
    B.cy("m", 0.1, 0.1, 5.0, BOOTH.x - 2.4, 2.5, BOOTH.z + 1.2, COL.dsteel, null, 8);
    /* output dock */
    for (let b = 0; b < 4; b++) { B.bx("p", 3.4, 0.14, 0.18, OUT_X + b * 3.4, 0.07, -3.6, 0x6b5238); B.bx("p", 3.4, 0.14, 0.18, OUT_X + b * 3.4, 0.07, 2.4, 0x6b5238); }
    [["BAY", BAY_X - 6, 7.4], ["OUT", OUT_X + 3, 4.2], ["RELEASE", -18, -7.4]].forEach((q) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(3.0, 0.75), new THREE.MeshBasicMaterial({ map: kit.stencil(q[0]), transparent: true, depthWrite: false })); m.rotation.x = -Math.PI / 2; m.position.set(q[1], 0.02, q[2]); dyn.add(m); });
    statics.add(kit.toGroup(B, M));
    moverI = kit.moverFor("insp", M, BOOTH.x, BOOTH.z); dyn.add(moverI.group);
    lamp = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.5, 14), new THREE.MeshStandardMaterial({ color: 0x222222, emissive: 0x000000, emissiveIntensity: 2.4 })); lamp.position.set(BOOTH.x - 2.4, 5.2, BOOTH.z + 1.2); dyn.add(lamp);
    [["bay", BAY_X - 5, 6.2, 0.5], ["booth", BOOTH.x, 5.8, BOOTH.z], ["rel", -18, 3.2, CONV.z], ["out", OUT_X + 3, 4.0, 0], ["board", -2, 8.6, -12]].forEach((l) => { const s = kit.labelSprite(); s.position.set(l[1], l[2], l[3]); dyn.add(s); labs[l[0]] = s; });
    labs.board.scale.set(7.4, 2.2, 1);
    if (!S._cam) { view.camera("overview"); S._cam = 1; }
  }
  view = {
    canvas: S.canvas,
    setSim(s) { sim = s; prev = null; flights = []; finished = 0; },
    render(dt) {
      if (S.disposed) return; dt = Math.min(0.1, dt || 0.016); t += dt; let n = 0;
      if (sim) {
        const pk = sim.peek(), m = sim.m, cfg = sim.cfg, tmin = pk.t, q = pk.queue, nq = Math.min(q.length, MAXI - 400);
        /* events since the last frame */
        if (prev) {
          const arr = Math.max(0, Math.min(6, prev.pend + (m.released - prev.released) - pk.pending.length)), done = Math.max(0, Math.min(6, m.completed - prev.completed)), fail = Math.max(0, Math.min(4, m.failed - prev.failed));
          for (let i = 0; i < arr; i++) flights.push({ a: [CONV.x1, 0.95, CONV.z], b: qPos(Math.min(MAXI - 401, q.length - 1 - i)), d: 0.7, u: -i * 0.1, age: 0 });
          for (let i = 0; i < done; i++) flights.push({ a: [BOOTH.x, 1.1, BOOTH.z], b: oPos(Math.min(299, finished + i)), d: 0.8, u: -i * 0.1, age: 0, fin: 1 });
          for (let i = 0; i < fail; i++) flights.push({ a: [BOOTH.x, 1.1, BOOTH.z], b: qPos(Math.min(MAXI - 401, Math.max(0, q.length - 1))), d: 0.9, u: -i * 0.1, age: 12, red: 1 });
          finished = Math.min(300, finished + (m.completed - prev.completed)); if (finished < 0) finished = 0;
        } else finished = Math.min(300, m.completed);
        prev = { pend: pk.pending.length, released: m.released, completed: m.completed, failed: m.failed };
        /* waiting joints, coloured by hours waited */
        for (let k = 0; k < nq; k++) { const p = qPos(k), hrs = (tmin - q[k].tin) / 60; tmp.position.set(p[0], p[1], p[2]); tmp.rotation.set(0, 0, 0); tmp.updateMatrix(); joints.setMatrixAt(n, tmp.matrix); joints.setColorAt(n, ageColor(hrs, col)); n++; }
        /* in transit on the conveyor */
        pk.pending.forEach((j) => { const u = Math.max(0, Math.min(1, 1 - (j.arr - tmin) / Math.max(1, cfg.lagMin))); tmp.position.set(CONV.x0 + 1.5 + u * (CONV.x1 - CONV.x0 - 3), 1.05, CONV.z); tmp.rotation.set(0, 0, 0); tmp.updateMatrix(); if (n < MAXI - 300) { joints.setMatrixAt(n, tmp.matrix); joints.setColorAt(n, col.setHex(0x7fb4d8)); n++; } });
        if (pk.cur) { tmp.position.set(BOOTH.x, 1.12, BOOTH.z); tmp.rotation.set(0, 0, 0); tmp.updateMatrix(); joints.setMatrixAt(n, tmp.matrix); joints.setColorAt(n, ageColor((tmin - pk.cur.tin) / 60, col)); n++; }
        for (let k = 0; k < finished && n < MAXI - 60; k++) { const p = oPos(k); tmp.position.set(p[0], p[1], p[2]); tmp.rotation.set(0, 0, 0); tmp.updateMatrix(); joints.setMatrixAt(n, tmp.matrix); joints.setColorAt(n, col.setHex(0x3f8f5a)); n++; }
        for (let f = flights.length - 1; f >= 0; f--) { const fl = flights[f]; fl.u += dt / fl.d; if (fl.u >= 1) { flights.splice(f, 1); continue; } if (fl.u < 0 || n >= MAXI) continue; const u = fl.u, e = u * u * (3 - 2 * u); tmp.position.set(fl.a[0] + (fl.b[0] - fl.a[0]) * e, fl.a[1] + (fl.b[1] - fl.a[1]) * e + Math.sin(u * Math.PI) * 1.2, fl.a[2] + (fl.b[2] - fl.a[2]) * e); tmp.rotation.set(0, 0, 0); tmp.updateMatrix(); joints.setMatrixAt(n, tmp.matrix); joints.setColorAt(n, fl.fin ? col.setHex(0x3f8f5a) : fl.red ? col.setHex(0xd23a2e) : col.setHex(0x7fb4d8)); n++; }
        /* booth state */
        const down = pk.down > 0, busy = !!pk.cur && !down, st = down ? ["BREAKDOWN", 0xff3b2f] : busy ? ["inspecting", 0x3ddc6a] : ["waiting for a joint", 0xffb000];
        lamp.material.color.setHex(st[1]); lamp.material.emissive.setHex(st[1]); lamp.material.emissiveIntensity = down ? 1.2 + 1.4 * Math.sin(t * 9) : 2.2; moverI.tick(t, busy);
        const oldest = q.length ? (tmin - q[0].tin) / 60 : 0, wip = q.length + pk.pending.length + (pk.cur ? 1 : 0), hr = Math.floor(tmin / 60), mm = tmin % 60;
        labs.bay.draw("Waiting in the bay", q.length + " joints" + (q.length > nq ? " (" + (q.length - nq) + " not drawn)" : ""), oldest > 12);
        labs.booth.draw("Inspection (the constraint)", st[0] + (m.failed ? " \u00b7 " + m.failed + " sent back" : ""), down);
        labs.rel.draw("Release", pk.pending.length + " in transit", false); labs.out.draw("Passed inspection", m.completed + " joints", false);
        labs.board.draw("Hour " + hr + "   WIP " + wip, "oldest joint has waited " + oldest.toFixed(1) + " h", oldest > 12);
      }
      joints.count = n; joints.instanceMatrix.needsUpdate = true; if (joints.instanceColor) joints.instanceColor.needsUpdate = true;
      if (dockY) dockY.tick(dt || 0.016, true); S.draw();
    },
    camera(name) {
      if (name === "bay") S.camera([0, 11, 17], [-1, 1, 0]);
      else if (name === "booth") S.camera([8, 5.5, 10], [15, 1.4, 0]);
      else if (name === "release") S.camera([-14, 6, -1], [-18, 1, -8]);
      else if (name === "top") S.camera([0, 60, 0.01], [0, 0, -1]);
      else S.camera([-3, 19, 29], [2, 0, -1]);
    },
    nudge: S.nudge, dispose() { S.dispose(); }
  };
  build();
  return view;
}
window.WF3D = { create: (h, o) => ((o && o.renderer) || kit.webglOK() ? create(h, o) : null), version: 1 };
window.dispatchEvent(new Event("wf3d-ready"));
