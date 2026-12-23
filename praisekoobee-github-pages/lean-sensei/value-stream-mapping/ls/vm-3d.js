/* Value stream mapping: the 3D value stream (module). Uses the shared kit /lean-sensei/shared/ls3d-kit.js.
   It replays a run of the course's own discrete-event model (JD.vmDes.run with trace on, which gives the same results as a run without it): each process is lit by its state,
   each stock point shows the units waiting in it, finished goods leave for the customer, and backorders show when stock runs out. Nothing is decided here.
   API: window.VM3D.create(host, opts) -> view | null.  view.setRun(res), view.at(minute), view.render(dt), view.camera(name), view.nudge(), view.dispose() */
import kit from "/lean-sensei/shared/ls3d-kit.js";
const { THREE, COL } = kit;
const SP = 8, MAXC = 120;
const LC = { run: 0x3ddc6a, starved: 0xffb000, blocked: 0x4aa3ff, down: 0xff3b2f };

function create(host, opts) {
  opts = opts || {};
  const S = kit.stage(host, { label: opts.label || "Real-time 3D view of a mapped value stream. Each process is lit by its state and each stock point shows the units waiting. The tables beside it list the same run." });
  if (!S) return null;
  kit.caption(host, { text: "The mapped value stream, left to right. The lamp over each process shows what it is doing right now. Crates are the stock waiting in front of a process; once the run starts, the chart above gives the count at each stock point. The customer is at the right.", key: [["#3ddc6a", "running"], ["#ffb000", "starved: waiting for parts"], ["#4aa3ff", "blocked: next buffer full"], ["#ff3b2f", "down"]] });
  const { statics, dyn, M } = S, tmp = new THREE.Object3D();
  let res = null, tr = null, tm = 0, t = 0, n = 0, px = [], bx = [], lamps = [], procLabs = [], bufLabs = [], crates = [], frames = [], dockLab = null, clockLab = null, wipBoxes = [], truck = null, lastShip = 0, truckT = -1;
  const bufX = (j) => (j === 0 ? px[0] - 5.2 : j === n ? px[n - 1] + 5.2 : (px[j - 1] + px[j]) / 2);

  function build() {
    S.clear(); crates = []; frames = []; lamps = []; procLabs = []; bufLabs = []; wipBoxes = [];
    if (!res || !res.trace) return;
    tr = res.trace; n = tr.names.length; const x0 = -(n - 1) * SP / 2; px = []; for (let i = 0; i < n; i++) px.push(x0 + i * SP);
    const W = Math.max(40, (n + 2) * SP + 18);
    kit.hall(S, -W / 2, W / 2, 26, { open: true, noRoof: true });
    const B = kit.builder();
    px.forEach((x, i) => { kit.machineModel(kit.KIND(null, tr.names[i]), B, x, -1.5); B.bx("e", 3.6, 0.012, 0.14, x, 0.007, 2.2, 0xd9a21f); });
    const dock = px[n - 1] + 10.5; B.bx("p", 5.5, 0.4, 5, dock, 0.2, -1.5, 0x5a6166); B.bx("p", 5.5, 2.6, 0.2, dock, 1.7, -4.2, 0x4f585d);
    B.bx("e", (n + 2) * SP, 0.012, 0.1, 0, 0.006, 3.4, 0x2d8f9f);
    statics.add(kit.toGroup(B, M));
    /* stock points: crate instances and cap frames */
    const cg = new THREE.BoxGeometry(0.62, 0.5, 0.62); kit.tint(cg, 0xffffff);
    for (let j = 0; j <= n; j++) {
      const im = new THREE.InstancedMesh(cg, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.6, metalness: 0.1 }), MAXC); im.count = 0; im.castShadow = true; im.frustumCulled = false; dyn.add(im); crates.push(im);
      const cap = tr.caps[j]; if (cap && isFinite(cap) && j > 0) { const cols = 6, rows = Math.ceil(Math.min(cap, MAXC) / cols), fr = new THREE.Mesh(new THREE.BoxGeometry(cols * 0.7 + 0.2, 0.02, rows * 0.7 + 0.2), new THREE.MeshBasicMaterial({ color: 0xe0b020, wireframe: false, transparent: true, opacity: 0.35 })); fr.position.set(bufX(j), 0.015, 0.9 + rows * 0.35); dyn.add(fr); frames.push(fr); }
      const lb = kit.labelSprite(); lb.scale.set(3.4, 1.05, 1); lb.position.set(bufX(j), 4.2, 1.2); dyn.add(lb); bufLabs.push(lb);
    }
    px.forEach((x, i) => { const m = new THREE.Mesh(new THREE.SphereGeometry(0.4, 16, 12), new THREE.MeshStandardMaterial({ color: 0x222222, emissive: 0x000000, emissiveIntensity: 2 })); m.position.set(x + 1.7, 4.4, -1.5); dyn.add(m); lamps.push(m);
      const lb = kit.labelSprite(); lb.scale.set(4.0, 1.25, 1); lb.position.set(x, 6.2, -1.5); dyn.add(lb); procLabs.push(lb);
      const wb = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.5, 0.62), new THREE.MeshStandardMaterial({ color: 0xffd166, roughness: 0.5 })); wb.position.set(x, 1.35, 0.1); wb.visible = false; dyn.add(wb); wipBoxes.push(wb); });
    dockLab = kit.labelSprite(); dockLab.scale.set(4.2, 1.3, 1); dockLab.position.set(dock, 5.0, -1.5); dyn.add(dockLab);
    clockLab = kit.labelSprite(); clockLab.scale.set(4.4, 1.35, 1); clockLab.position.set(0, 8.2, -9); dyn.add(clockLab);
    const tb = kit.builder(); tb.bx("p", 4.2, 2.0, 2.0, 0, 1.4, 0, 0xe8e2d4); tb.bx("p", 1.3, 1.6, 1.9, 2.7, 1.2, 0, 0x2d6f9f); [-1.4, 1.2, 2.6].forEach((dx) => [-0.95, 0.95].forEach((dz) => tb.cy("x", 0.35, 0.35, 0.3, dx, 0.35, dz, 0x1d2023, "z", 12))); truck = kit.toGroup(tb, M); truck.position.set(dock + 9, 0, 4); dyn.add(truck);
    lastShip = 0; truckT = -1; view.camera("overview");
  }
  function snapAt(m) { const i = Math.max(0, Math.min(tr.rows.length - 1, Math.floor(m / tr.dt))); return tr.rows[i]; }
  const view = {
    canvas: S.canvas,
    setRun(r) { res = r; tm = 0; build(); },
    at(m) { tm = m; },
    total() { return res && res.trace ? res.trace.rows[res.trace.rows.length - 1].t : 0; },
    render(dt) {
      if (S.disposed || !res || !res.trace) return; t += Math.min(0.1, dt || 0.016);
      const r = snapAt(tm), avail = tr.avail, day = Math.floor(tm / avail) + 1;
      for (let j = 0; j <= n; j++) {
        const im = crates[j], cnt = r.q[j], show = Math.min(MAXC, cnt), cols = 6, base = bufX(j) - cols * 0.35 + 0.35, z0 = 0.9; let k = 0;
        const col = new THREE.Color(j === 0 ? 0x8a9aa8 : (tr.caps[j] && isFinite(tr.caps[j]) && cnt >= tr.caps[j]) ? 0xe0b020 : 0xc9a24b);
        for (let q = 0; q < show; q++) { const lay = Math.floor(q / (cols * 6)), rem = q % (cols * 6); tmp.position.set(base + (rem % cols) * 0.7, 0.25 + lay * 0.52, z0 + Math.floor(rem / cols) * 0.7); tmp.rotation.set(0, 0, 0); tmp.scale.set(1, 1, 1); tmp.updateMatrix(); im.setMatrixAt(k, tmp.matrix); im.setColorAt(k, col); k++; }
        im.count = k; im.instanceMatrix.needsUpdate = true; if (im.instanceColor) im.instanceColor.needsUpdate = true;
        const cap = tr.caps[j]; bufLabs[j].visible = false; bufLabs[j].draw(j === 0 ? "Raw material" : j === n ? "Finished goods" : (tr.bufNames[j] || "Stock"), cnt + " units" + (cap && isFinite(cap) && j > 0 ? " of " + cap : ""), !!(cap && isFinite(cap) && j > 0 && cnt >= cap));
      }
      for (let i = 0; i < n; i++) {
        const down = r.down[i], busy = r.busy[i], inQ = i === 0 ? 1 : r.q[i], outFull = (() => { const c = tr.caps[i + 1]; return c && isFinite(c) && r.q[i + 1] + busy >= c; })();
        const st = down ? "down" : busy > 0 ? "run" : (inQ <= 0 ? "starved" : "blocked"), c = LC[st];
        lamps[i].material.color.setHex(c); lamps[i].material.emissive.setHex(c); wipBoxes[i].visible = busy > 0 && !down;
        procLabs[i].draw(tr.names[i], down ? "BROKEN DOWN" : busy > 0 ? "working" : st === "starved" ? "waiting for parts" : "blocked: output full", down || (st === "blocked"));
      }
      const sh = r.ship; dockLab.draw("Customer", "shipped " + sh + (r.back > 0 ? " \u00b7 backorder " + r.back : ""), r.back > 0);
      clockLab.draw("Day " + day + " of " + res.settings.days, "minute " + Math.floor(tm % avail) + " of " + avail + (day <= res.settings.warmDays ? " \u00b7 warm-up" : ""), false);
      if (sh > lastShip) { truckT = 0; } lastShip = sh;
      if (truckT >= 0) { truckT += dt; const f = Math.min(1, truckT / 1.4); truck.position.x = (bufX(n) + 10.5 + 9) - f * 9; truck.position.z = 4 - f * 2.5; if (f >= 1 && truckT > 2.6) truckT = -1; } else { truck.position.x = bufX(n) + 10.5 + 9; truck.position.z = 4; }
      S.draw();
    },
    camera(name) {
      const w = (n + 2) * SP, hx = w / 4;
      if (name === "top") S.camera([0, Math.max(36, w * 0.7), 0.01], [0, 0, 0]);
      else if (name === "left") S.camera([-hx, 8, 17], [-hx, 1.2, -0.5]);
      else if (name === "right") S.camera([hx * 0.8, 8, 17], [hx * 0.8, 1.2, -0.5]);
      else if (name === "customer") S.camera([bufX(n) + 6, 6, 13], [bufX(n) + 5, 1.4, -1]);
      else S.camera([0, w * 0.26, w * 0.42], [0, 1.2, -0.5]);
    },
    nudge: S.nudge, dispose() { S.dispose(); }
  };
  return view;
}
window.VM3D = { create: (h, o) => ((o && o.renderer) || kit.webglOK() ? create(h, o) : null), version: 1 };
window.dispatchEvent(new Event("vm3d-ready"));
