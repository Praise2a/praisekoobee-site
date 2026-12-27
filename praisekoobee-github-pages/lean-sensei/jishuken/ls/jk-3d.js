/* Jishuken: the 3D line (module). Uses the shared kit /lean-sensei/shared/ls3d-kit.js.
   It draws the studio model's own result (JD.jk.model): stations in order, the queue in front of each, a lamp for how busy each one is, the constraint marked on the floor, and the line's
   output, lead time and OEE on a board. Nothing is decided here.
   API: window.JK3D.create(host, opts) -> view | null.  view.setModel(env, m, tag), view.render(dt), view.camera(name), view.nudge(), view.dispose() */
import { addDock } from "/lean-sensei/shared/ls3d-dock.js";
import kit from "/lean-sensei/shared/ls3d-kit.js";
const { THREE, COL } = kit;
const SP = 8.4, MAXQ = 60;

function create(host, opts) {
  opts = opts || {};
  const S = kit.stage(host, { label: opts.label || "Real-time 3D view of a production line. Each station shows the queue in front of it and a lamp for how busy it is. The constraint is marked on the floor, and a board shows output, lead time and OEE. The tables beside it list the same figures." });
  let dockY = null;
  if (!S) return null;
  kit.caption(host, { text: "The line as the model sees it: stations in order, the queue of work in front of each, and a lamp for how busy each one is. The ring on the floor marks the constraint. The chart above gives the figures. Use this to check an investigation, not instead of one.", key: [["#3ddc6a", "lamp green: busy under 80%"], ["#ffb000", "amber: 80 to 97%"], ["#ff3b2f", "red: 97% or more"], ["#ff5b3f", "ring on floor: the constraint"], ["#c9a24b", "work waiting"]] });
  const { statics, dyn, M } = S, tmp = new THREE.Object3D();
  let env = null, m = null, tag = "", built = "", n = 0, px = [], lamps = [], movers = [], labs = [], qs = [], ring = null, board = [], flow = null, t = 0, speed = 1, tagLab = null;
  const bx = (i) => px[i] - SP / 2 + 0.2;

  function build() {
    S.clear(); lamps = []; labs = []; qs = []; board = [];
    n = env.stations.length; const x0 = -(n - 1) * SP / 2; px = []; for (let i = 0; i < n; i++) px.push(x0 + i * SP);
    const W = Math.max(40, (n + 1) * SP + 16);
    kit.hall(S, -W / 2, W / 2, 26, { open: true, noRoof: true }); dockY = addDock(kit, S, { xEdge: W / 2, z: 0, label: "Shipping", logo: "SHIPPING", cab: 0x2f5d8c, ambientFirst: 7, ambientEvery: 45 });
    const B = kit.builder();
    movers = []; px.forEach((x, i) => { const mv = kit.moverFor(kit.KIND(null, env.stations[i].name), M, x, -1.2); dyn.add(mv.group); movers.push(mv); });
    px.forEach((x, i) => { kit.machineModel(kit.KIND(null, env.stations[i].name), B, x, -1.2); B.bx("e", 3.4, 0.012, 0.14, x, 0.007, 2.4, 0xd9a21f); });
    B.bx("m", (n + 1) * SP - 2, 0.12, 0.7, 0, 0.55, 0.9, 0x5a6166);
    B.bx("x", 34, 7, 0.2, 0, 7.0, -9.6, 0x1d2023);
    statics.add(kit.toGroup(B, M));
    const cg = new THREE.BoxGeometry(0.62, 0.5, 0.62); kit.tint(cg, 0xffffff);
    px.forEach((x, i) => {
      const im = new THREE.InstancedMesh(cg, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.6, metalness: 0.1 }), MAXQ); im.count = 0; im.frustumCulled = false; im.castShadow = true; dyn.add(im); qs.push(im);
      const l = new THREE.Mesh(new THREE.SphereGeometry(0.4, 16, 12), new THREE.MeshStandardMaterial({ color: 0x222222, emissive: 0x000000, emissiveIntensity: 2 })); l.position.set(x + 1.7, 4.4, -1.2); dyn.add(l); lamps.push(l);
      const lb = kit.labelSprite(); lb.scale.set(4.2, 1.3, 1); lb.position.set(x, 6.1, -1.2); dyn.add(lb); labs.push(lb);
    });
    ring = new THREE.Mesh(new THREE.RingGeometry(2.0, 2.4, 40), new THREE.MeshBasicMaterial({ color: 0xff5b3f, side: THREE.DoubleSide, transparent: true, opacity: 0.9 })); ring.rotation.x = -Math.PI / 2; ring.position.y = 0.03; dyn.add(ring);
    for (let k = 0; k < 3; k++) { const l = kit.labelSprite(); l.scale.set(5.6, 1.75, 1); l.position.set((k - 1) * 6.2, 8.2, -9.3); l.visible = false; dyn.add(l); board.push(l); }
    tagLab = kit.labelSprite(); tagLab.scale.set(5.2, 1.6, 1); tagLab.position.set(0, 11.0, -9.3); tagLab.visible = false; dyn.add(tagLab);
    const fg = new THREE.BoxGeometry(0.5, 0.3, 0.5); kit.tint(fg, 0xffffff); flow = new THREE.InstancedMesh(fg, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.5 }), 24); flow.count = 24; flow.frustumCulled = false; dyn.add(flow);
    built = env.id; if (!S._cam) { view.camera("overview"); S._cam = 1; }
  }
  const view = {
    canvas: S.canvas,
    setModel(e, mm, tg) { if (!built || built !== e.id) { env = e; build(); } env = e; m = mm; tag = tg || ""; },
    render(dt) {
      if (S.disposed || !m) return; dt = Math.min(0.1, dt || 0.016); t += dt;
      const col = new THREE.Color();
      for (let i = 0; i < n; i++) {
        const s = m.stations[i], cnt = Math.min(MAXQ, Math.round(s.queue)), full = s.queue >= s.bufEff * 0.98; col.set(full ? 0xe0b020 : 0xc9a24b); let k = 0;
        for (let q = 0; q < cnt; q++) { const lay = Math.floor(q / 12), rem = q % 12; tmp.position.set(bx(i) + (rem % 4) * 0.7, 0.25 + lay * 0.52, 1.3 + Math.floor(rem / 4) * 0.7); tmp.rotation.set(0, 0, 0); tmp.scale.set(1, 1, 1); tmp.updateMatrix(); qs[i].setMatrixAt(k, tmp.matrix); qs[i].setColorAt(k, col); k++; }
        qs[i].count = k; qs[i].instanceMatrix.needsUpdate = true; if (qs[i].instanceColor) qs[i].instanceColor.needsUpdate = true;
        const c = s.rho >= 0.97 ? 0xff3b2f : s.rho >= 0.8 ? 0xffb000 : 0x3ddc6a; lamps[i].material.color.setHex(c); lamps[i].material.emissive.setHex(c); if (movers[i]) movers[i].tick(t, s.rho > 0.15);
        const isC = i === m.constraint; labs[i].draw(s.name.length > 24 ? s.name.slice(0, 23) + "\u2026" : s.name, Math.round(s.rho * 100) + "% busy \u00b7 queue " + (Math.round(s.queue * 10) / 10) + (isC ? " \u00b7 CONSTRAINT" : ""), isC);
      }
      ring.position.x += (px[m.constraint] - ring.position.x) * Math.min(1, dt * 6); ring.position.z = -1.2; ring.scale.setScalar(1 + 0.05 * Math.sin(t * 5));
      board[0].draw("Output " + (Math.round(m.th * 10) / 10) + " of " + (Math.round(m.demand * 10) / 10), (m.demandLimited ? "demand is the limit" : "the " + m.constraintName.toLowerCase() + " is the limit") + " (" + env.unit + " a shift)", !m.demandLimited && m.th < m.demand * 0.98);
      board[1].draw("Lead time " + (Math.round(m.lt * 10) / 10) + " h", "work in process " + (Math.round(m.wip * 10) / 10) + " " + env.unit, false);
      board[2].draw("OEE at the constraint " + (Math.round(m.oee * 10) / 10) + "%", "availability " + Math.round(m.avail) + "% \u00b7 performance " + Math.round(m.perf) + "% \u00b7 quality " + Math.round(m.qual) + "%", false);
      tagLab.draw(tag || env.name, tag ? env.name : "", false);
      /* units moving along the belt at a pace set by output against demand */
      const v = 1.2 + 3.2 * Math.min(1, m.th / Math.max(1e-9, m.demand)), L = (n + 1) * SP - 4; speed = v;
      const fc = new THREE.Color(0x4aa3ff);
      for (let k = 0; k < 24; k++) { const x = -L / 2 + ((k / 24 * L + t * v) % L); tmp.position.set(x, 0.75, 0.9); tmp.rotation.set(0, 0, 0); tmp.scale.set(1, 1, 1); tmp.updateMatrix(); flow.setMatrixAt(k, tmp.matrix); flow.setColorAt(k, fc); }
      flow.instanceMatrix.needsUpdate = true; if (flow.instanceColor) flow.instanceColor.needsUpdate = true;
      if (dockY) dockY.tick(dt || 0.016, true); S.draw();
    },
    camera(name) {
      const w = (n + 1) * SP;
      if (name === "top") S.camera([0, Math.max(34, w * 0.7), 0.01], [0, 0, 0]);
      else if (name === "constraint" && m) S.camera([px[m.constraint], 8, 19], [px[m.constraint], 2.6, -1]);
      else if (name === "board") S.camera([0, 7.5, 6], [0, 7.6, -9.5]);
      else S.camera([0, w * 0.18, w * 0.29], [0, 1.2, -0.5]);
    },
    nudge: S.nudge, dispose() { S.dispose(); }
  };
  return view;
}
window.JK3D = { create: (h, o) => ((o && o.renderer) || kit.webglOK() ? create(h, o) : null), version: 1 };
window.dispatchEvent(new Event("jk3d-ready"));
