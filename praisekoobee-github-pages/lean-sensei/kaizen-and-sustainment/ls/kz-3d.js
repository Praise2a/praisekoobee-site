/* Kaizen and sustainment: the 3D changeover floor over 26 weeks (module). Uses the shared kit /lean-sensei/shared/ls3d-kit.js.
   It replays JD.kz.sustain (the course's own model): the three shifts change over once a week, each bar is that shift's changeover time that week, the red line is the old method and
   the green line what the event achieved, and the wall board adds up the cell mean week by week. Nothing is decided here.
   API: window.KZ3D.create(host, opts) -> view | null.  view.setRun(res, before, after), view.at(week), view.render(dt), view.camera(name), view.nudge(), view.dispose() */
import kit from "/lean-sensei/shared/ls3d-kit.js";
const { THREE, COL } = kit;
const SH = [["A", "Shift A (event team)", 0xf08a2a, -4], ["B", "Shift B", 0x4fd1c5, 0], ["C", "Shift C (nights)", 0xe06aa8, 4]];
const BZ = 2.2, BW = 2.2, HMAX = 6.4, BX = 0, HX = -10.4, HZ = -9.2;

function create(host, opts) {
  opts = opts || {};
  const S = kit.stage(host, { label: opts.label || "Real-time 3D view of a changeover cell over 26 weeks. Three bars show each shift's changeover time, with lines for the old method and the event result, and a wall board adds up the weekly mean. The table beside it lists the same figures." });
  if (!S) return null;
  const { statics, dyn, M } = S, tmp = new THREE.Object3D();
  let res = null, before = 0, after = 0, wk = 0, t = 0, unit = 1, bars = [], barLabs = [], cols = null, people = [], lamp = null, mlab = null, wlab = null, cur = [0, 0, 0];

  function build() {
    S.clear(); bars = []; barLabs = []; people = [];
    if (!res) return;
    kit.hall(S, -22, 22, 26, { open: true, noRoof: true });
    unit = HMAX / before;
    const B = kit.builder(); kit.machineModel("roll", B, -12, 3.5); kit.person(B, -9.8, 5.2, Math.PI * 0.7, 0xd8e02a);
    SH.forEach((s) => B.bx("p", BW + 0.6, 0.12, BW + 0.6, s[3] + BX, 0.06, BZ, 0x4a5257));
    B.bx("x", 27 * 0.8 + 1.4, 6.8, 0.2, HX + 13 * 0.8, 1.5 + 3.2, HZ - 0.2, 0x1d2023);
    statics.add(kit.toGroup(B, M));
    SH.forEach((s, i) => {
      const m = new THREE.Mesh(new THREE.BoxGeometry(BW, 1, BW), new THREE.MeshStandardMaterial({ color: s[2], roughness: 0.5, metalness: 0.1 })); m.position.set(s[3], 0.12, BZ); m.castShadow = true; dyn.add(m); bars.push(m);
      const lb = kit.labelSprite(); lb.scale.set(3.6, 1.12, 1); lb.position.set(s[3], 8.3, BZ + 1.2); dyn.add(lb); barLabs.push(lb);
      const nm = kit.labelSprite(); nm.scale.set(3.4, 1.05, 1); nm.position.set(s[3], 0.9, BZ + 2.3); nm.draw(s[1], "", false); dyn.add(nm);
      const pb = kit.builder(); kit.person(pb, 0, 0, 0, s[2]); const p = kit.toGroup(pb, M); p.position.set(s[3] + 2.0, 0, BZ + 1.2); dyn.add(p); people.push(p);
    });
    /* reference lines: the old method and the event result, across all three bars */
    [[before, 0xff5b3f, "Old method: " + before + " min"], [after, 0x3ddc6a, "After the event: " + after + " min"]].forEach((q) => { const ln = new THREE.Mesh(new THREE.BoxGeometry(14, 0.07, 0.07), new THREE.MeshBasicMaterial({ color: q[1] })); ln.position.set(0, 0.12 + q[0] * unit, BZ - 1.3); dyn.add(ln);
      const lb = kit.labelSprite(); lb.scale.set(3.9, 1.2, 1); lb.position.set(8.9, 0.12 + q[0] * unit + 0.1, BZ - 1.3); lb.draw(q[2], "", false); dyn.add(lb); });
    lamp = new THREE.Mesh(new THREE.SphereGeometry(0.5, 16, 12), new THREE.MeshStandardMaterial({ color: 0x3ddc6a, emissive: 0x3ddc6a, emissiveIntensity: 2 })); lamp.position.set(-9.4, 5.6, 1.5); dyn.add(lamp);
    mlab = kit.labelSprite(); mlab.position.set(-12, 6.4, 3.5); dyn.add(mlab);
    wlab = kit.labelSprite(); wlab.scale.set(5.4, 1.65, 1); wlab.position.set(HX + 13 * 0.8, 9.4, HZ + 0.3); dyn.add(wlab);
    const cg = new THREE.BoxGeometry(0.62, 1, 0.5); cols = new THREE.InstancedMesh(cg, new THREE.MeshStandardMaterial({ roughness: 0.5, metalness: 0.1 }), 27); cols.count = 0; cols.frustumCulled = false; dyn.add(cols);
    [[after, 0x3ddc6a], [before, 0xff5b3f]].forEach((q) => { const ln = new THREE.Mesh(new THREE.BoxGeometry(27 * 0.8, 0.05, 0.1), new THREE.MeshBasicMaterial({ color: q[1] })); ln.position.set(HX + 13 * 0.8, 1.6 + q[0] / before * 5.4, HZ + 0.1); dyn.add(ln); });
    cur = [0, 0, 0]; if (!S._cam) { view.camera("overview"); S._cam = 1; }
  }
  const view = {
    canvas: S.canvas,
    setRun(r, b, a) { res = r; before = b; after = a; wk = 0; build(); },
    at(w) { wk = w; },
    render(dt) {
      if (S.disposed || !res || !res.ok) return; dt = Math.min(0.1, dt || 0.016); t += dt;
      const W = res.series.cell.length - 1, i = Math.max(0, Math.min(W, Math.floor(wk))), f = Math.min(1, (wk - Math.floor(wk)) / 0.7), run = f < 1 && wk < W + 1;
      SH.forEach((s, k) => { const v = res.series[s[0]][i], prev = i > 0 ? res.series[s[0]][i - 1] : before, val = prev + (v - prev) * f, hgt = Math.max(0.05, val * unit); bars[k].scale.y = hgt; bars[k].position.y = 0.12 + hgt / 2;
        barLabs[k].position.y = 0.12 + hgt + 1.1; barLabs[k].draw(val.toFixed(0) + " min", "week " + i + (v <= after * 1.15 ? " \u00b7 holding" : v > before * 0.85 ? " \u00b7 back to the old way" : ""), v > before * 0.85);
        people[k].position.y = run ? Math.abs(Math.sin(t * 8 + k)) * 0.08 : 0; });
      lamp.material.color.setHex(run ? 0xff3b2f : 0x3ddc6a); lamp.material.emissive.setHex(run ? 0xff3b2f : 0x3ddc6a);
      mlab.draw("Changeover", run ? "week " + i + ": machine stopped" : "week " + i + ": running", run);
      let n = 0; for (let w = 0; w <= i; w++) { const v = res.series.cell[w], h = Math.max(0.05, v / before * 5.4), kept = (before - v) / (before - after), c = new THREE.Color(kept >= 0.75 ? 0x3ddc6a : kept >= 0.4 ? 0xffb000 : 0xff5b3f);
        tmp.position.set(HX + w * 0.8, 1.6 + h / 2, HZ + 0.1); tmp.scale.set(1, h, 1); tmp.rotation.set(0, 0, 0); tmp.updateMatrix(); cols.setMatrixAt(n, tmp.matrix); cols.setColorAt(n, c); n++; }
      cols.count = n; cols.instanceMatrix.needsUpdate = true; if (cols.instanceColor) cols.instanceColor.needsUpdate = true;
      const mean = res.series.cell[i], kept = (before - mean) / (before - after) * 100;
      wlab.draw("Cell mean, week " + i + ": " + mean.toFixed(0) + " min", Math.round(kept) + "% of the gain kept", kept < 75);
      S.draw();
    },
    camera(name) { if (name === "board") S.camera([-2, 8, 6], [-0.5, 4.2, HZ]); else if (name === "bars") S.camera([0, 5.5, 13], [0, 3, BZ]); else if (name === "top") S.camera([0, 48, 0.01], [0, 0, -2]); else S.camera([2, 15, 29], [0, 4, -1]); },
    nudge: S.nudge, dispose() { S.dispose(); }
  };
  return view;
}
window.KZ3D = { create: (h, o) => ((o && o.renderer) || kit.webglOK() ? create(h, o) : null), version: 1 };
window.dispatchEvent(new Event("kz3d-ready"));
