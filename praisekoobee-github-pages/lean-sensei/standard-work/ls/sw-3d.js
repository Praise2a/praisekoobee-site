/* Standard work: the 3D cell (module). Uses the shared kit /lean-sensei/shared/ls3d-kit.js.
   It replays ONE cycle of the cell from JD.sw.analyze (the same timeline the studio tables use): each operator walks between the stations, works, inspects or waits exactly when the
   model says, machines light up while their automatic element runs, and a timeline wall shows every operator's cycle against takt. Nothing is decided here.
   API: window.SW3D.create(host, opts) -> view | null.  view.setProcess(p, an), view.at(minute), view.render(dt), view.camera(name), view.nudge(), view.dispose() */
import kit from "/lean-sensei/shared/ls3d-kit.js";
const { THREE, COL } = kit;
const TC = { manual: 0x4aa3ff, auto: 0x7a8a99, walk: 0xffb000, wait: 0xff3b2f, inspect: 0xa06ad8, handling: 0x2d8f9f };
const TN = { manual: "Manual work", auto: "Machine running", walk: "Walking", wait: "Waiting", inspect: "Inspection", handling: "Material handling" };
const VEST = [0xf08a2a, 0xd8e02a, 0x4fd1c5, 0xe06aa8, 0x9bd16a];
const WY = 4.4, DX = 7.2, ZS = -2.2, ZA = 2.6, WALL_Z = -12.4;

function create(host, opts) {
  opts = opts || {};
  const S = kit.stage(host, { label: opts.label || "Real-time 3D view of a work cell. Operators walk between stations and work, inspect or wait as the timeline says, and a wall shows each operator's cycle against takt. The tables beside it list the same figures." });
  if (!S) return null;
  const { statics, dyn, M } = S;
  let proc = null, an = null, tm = 0, t = 0, stNames = [], stX = {}, ops = [], lamps = {}, curs = null, curW = 0, stLabs = [], tk = null, scale = 1, hall = null;
  const stOf = {}; // element id -> station

  function build() {
    S.clear(); ops = []; lamps = {}; stLabs = [];
    if (!proc || !an || !an.ok) return;
    stNames = []; proc.els.forEach((e) => { const s = e.st || "Station"; if (stNames.indexOf(s) < 0) stNames.push(s); stOf[e.id] = s; });
    const n = stNames.length, W = Math.max(28, (n - 1) * DX + 22), x0 = -(n - 1) * DX / 2;
    stNames.forEach((s, i) => { stX[s] = x0 + i * DX; });
    kit.hall(S, -W / 2, W / 2, 26, { open: true, noRoof: true });
    const B = kit.builder();
    stNames.forEach((s) => {
      const x = stX[s], auto = proc.els.some((e) => (e.st || "Station") === s && e.type === "auto");
      if (auto) kit.machineModel(kit.KIND(null, s), B, x, ZS);
      else { B.bx("p", 3.6, 0.12, 1.5, x, 0.95, ZS, 0x8a7a5a); [-1.6, 1.6].forEach((dx) => [-0.6, 0.6].forEach((dz) => B.bx("m", 0.12, 0.95, 0.12, x + dx, 0.47, ZS + dz, 0x4f585d))); B.bx("p", 1.1, 0.5, 0.7, x - 0.8, 1.26, ZS, 0xc9a24b); }
      B.bx("e", 3.2, 0.012, 0.14, x, 0.007, ZA - 0.9, 0xd9a21f);
    });
    /* aisle line and the wall board frame */
    B.bx("e", (n - 1) * DX + 8, 0.012, 0.1, 0, 0.006, ZA + 0.9, 0x2d8f9f);
    const rows = proc.ops.length, bw = 30, bh = rows * 1.7 + 2.4;
    B.bx("x", bw + 1.4, bh, 0.2, 0, WY + bh / 2, WALL_Z, 0x1d2023);
    statics.add(kit.toGroup(B, M));
    stNames.forEach((s) => { const l = kit.labelSprite(); l.scale.set(3.6, 1.1, 1); l.position.set(stX[s], 5.4, ZS); l.draw(s, "", false); dyn.add(l); stLabs.push(l); });
    /* machine lamps */
    stNames.forEach((s) => { if (!proc.els.some((e) => (e.st || "Station") === s && e.type === "auto")) return;
      const m = new THREE.Mesh(new THREE.SphereGeometry(0.4, 16, 12), new THREE.MeshStandardMaterial({ color: 0x222222, emissive: 0x000000, emissiveIntensity: 2 })); m.position.set(stX[s] + 1.6, 4.6, ZS); dyn.add(m); lamps[s] = m; });
    /* operators */
    proc.ops.forEach((o, i) => { const pb = kit.builder(); kit.person(pb, 0, 0, 0, VEST[i % VEST.length]); const g = kit.toGroup(pb, M); g.position.set(stX[stNames[0]], 0, ZA); dyn.add(g);
      const lb = kit.labelSprite(); lb.scale.set(4.2, 1.3, 1); lb.position.set(0, 3.2, 0); g.add(lb);
      const ring = new THREE.Mesh(new THREE.RingGeometry(0.55, 0.7, 28), new THREE.MeshBasicMaterial({ color: 0xff3b2f, side: THREE.DoubleSide })); ring.rotation.x = -Math.PI / 2; ring.position.y = 0.03; ring.visible = false; g.add(ring);
      ops.push({ g, lb, ring, name: o, i, x: stX[stNames[0]], z: ZA, vest: VEST[i % VEST.length] }); });
    /* timeline wall: one row per operator, a box per segment, takt line, moving cursor */
    const span = Math.max(an.takt, an.cell) * 1.08; scale = bw / span; const bx0 = -bw / 2;
    an.ops.forEach((o, r) => { const y = WY + bh - 1.9 - r * 1.7;
      const nm = kit.labelSprite(); nm.scale.set(3.6, 1.1, 1); nm.position.set(bx0 - 0.4, y + 0.1, WALL_Z + 0.5); nm.draw(o.name, "cycle " + o.cycle.toFixed(2) + " min", o.over); dyn.add(nm);
      o.segs.forEach((s) => { const w = Math.max(0.04, (s.end - s.start) * scale), m = new THREE.Mesh(new THREE.BoxGeometry(w * 0.97, s.type === "auto" ? 0.3 : 0.9, s.type === "auto" ? 0.12 : 0.2), new THREE.MeshStandardMaterial({ color: TC[s.type] || 0x888888, roughness: 0.6, metalness: 0.05 }));
        m.position.set(bx0 + (s.start + (s.end - s.start) / 2) * scale, y, WALL_Z + 0.2); if (s.type === "auto") { m.position.y -= 0.62; m.position.z += 0.1; } dyn.add(m); }); });
    const tl = new THREE.Mesh(new THREE.BoxGeometry(0.1, bh - 1.2, 0.3), new THREE.MeshBasicMaterial({ color: 0xff5b3f })); tl.position.set(bx0 + an.takt * scale, WY + bh / 2, WALL_Z + 0.35); dyn.add(tl);
    const tlab = kit.labelSprite(); tlab.scale.set(3.4, 1.05, 1); tlab.position.set(bx0 + an.takt * scale, WY + bh + 0.9, WALL_Z + 0.5); tlab.draw("Takt " + an.takt.toFixed(2) + " min", "", false); dyn.add(tlab);
    curs = new THREE.Mesh(new THREE.BoxGeometry(0.09, bh - 1.2, 0.3), new THREE.MeshBasicMaterial({ color: 0xffffff })); curs.position.set(bx0, WY + bh / 2, WALL_Z + 0.4); dyn.add(curs); curW = bx0;
    tk = kit.labelSprite(); tk.scale.set(5.2, 1.6, 1); tk.position.set(0, WY + bh + 2.4, WALL_Z + 0.5); dyn.add(tk);
    view.camera("overview");
  }

  /* where an operator is at minute m: [x, z, segment] from the model's own segments */
  function place(o, m) {
    const segs = an.ops[o.i].segs.filter((s) => s.type !== "auto"); let x = stX[stOf[proc.els.find((e) => e.op === o.name).id]] , seg = null, prevSt = x;
    const first = proc.els.find((e) => e.op === o.name); x = stX[first.st || "Station"]; prevSt = x;
    for (const s of segs) {
      const real = !s.implied && !String(s.id).startsWith("~"), el = real ? proc.els.find((e) => e.id === s.id) : null, dest = el ? stX[el.st || "Station"] : prevSt;
      if (m < s.start) break;
      if (m < s.end) { seg = s; if (s.type === "walk" && el) { const f = (m - s.start) / Math.max(1e-9, s.end - s.start); x = prevSt + (dest - prevSt) * f; } else x = dest; return { x, seg: s, el }; }
      prevSt = dest; x = dest;
    }
    return { x, seg: null, el: null };
  }

  const view = {
    canvas: S.canvas,
    setProcess(p, a) { proc = p; an = a; tm = 0; build(); },
    at(m) { tm = m; },
    render(dt) {
      if (S.disposed || !an || !an.ok) return; dt = Math.min(0.1, dt || 0.016); t += dt;
      ops.forEach((o) => {
        const pl = place(o, tm), tx = pl.x, tz = ZA + o.i * 0.0; o.x += (tx - o.x) * Math.min(1, dt * 10); const moving = Math.abs(tx - o.x) > 0.08 || (pl.seg && pl.seg.type === "walk");
        o.g.position.set(o.x, moving ? Math.abs(Math.sin(t * 9)) * 0.06 : 0, ZA + o.i * 0.9); o.g.rotation.y = tx > o.x + 0.05 ? -Math.PI / 2 : tx < o.x - 0.05 ? Math.PI / 2 : Math.PI;
        const cyc = an.ops[o.i].cycle, waiting = pl.seg ? (pl.seg.type === "wait") : tm >= cyc - 1e-9;
        let title, line;
        if (pl.seg) { title = pl.seg.implied || String(pl.seg.id).startsWith("~") ? "Waiting" : (pl.seg.name.length > 24 ? pl.seg.name.slice(0, 23) + "\u2026" : pl.seg.name); line = (pl.seg.implied || String(pl.seg.id).startsWith("~")) ? "implied: the next input is not ready" : TN[pl.seg.type]; }
        else { title = tm >= cyc - 1e-9 ? "Cycle done" : "Starting"; line = tm >= cyc - 1e-9 ? "waits for the cell, " + Math.max(0, an.cell - cyc).toFixed(2) + " min left" : ""; }
        o.lb.draw(o.name, title + (line ? " \u00b7 " + line : ""), waiting);
        o.ring.visible = !!waiting; if (waiting) o.ring.scale.setScalar(1 + 0.12 * Math.sin(t * 6));
      });
      Object.keys(lamps).forEach((s) => { const on = an.ops.some((o) => o.segs.some((q) => q.type === "auto" && tm >= q.start && tm < q.end && stOf[q.id] === s)); lamps[s].material.color.setHex(on ? 0x3ddc6a : 0x333333); lamps[s].material.emissive.setHex(on ? 0x3ddc6a : 0x000000); });
      curs.position.x = curW + tm * scale;
      const over = tm > an.takt + 1e-9, done = tm >= an.cell - 1e-9;
      tk.draw("Clock " + Math.min(tm, an.cell).toFixed(2) + " min", over ? "past takt (" + an.takt.toFixed(2) + ")" : "takt " + an.takt.toFixed(2) + " min", over && !done || (done && !an.meets));
      S.draw();
    },
    camera(name) {
      const n = stNames.length, w = Math.max(28, (n - 1) * DX + 22);
      if (name === "wall") S.camera([0, 12, 19], [0, 9.5, WALL_Z]);
      else if (name === "top") S.camera([0, Math.max(40, w * 0.9), 0.01], [0, 0, -2]);
      else if (name === "operator") S.camera([stX[stNames[0]] - 6, 4.2, 10], [stX[stNames[0]] + 3, 1.6, 0]);
      else S.camera([0, w * 0.34, w * 0.52], [0, 2.5, -3]);
    },
    nudge: S.nudge, dispose() { S.dispose(); }
  };
  return view;
}
window.SW3D = { create: (h, o) => ((o && o.renderer) || kit.webglOK() ? create(h, o) : null), version: 1 };
window.dispatchEvent(new Event("sw3d-ready"));
