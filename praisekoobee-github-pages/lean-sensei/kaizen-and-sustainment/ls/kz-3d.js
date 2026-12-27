/* Kaizen and sustainment: the 3D changeover floor over 26 weeks (module). Uses the shared kit /lean-sensei/shared/ls3d-kit.js.
   It replays JD.kz.sustain (the course's own model): the three shifts change over once a week, each bar is that shift's changeover time that week, the red line is the old method and
   the green line what the event achieved, and the wall board adds up the cell mean week by week. Nothing is decided here.
   API: window.KZ3D.create(host, opts) -> view | null.  view.setRun(res, before, after), view.at(week), view.render(dt), view.camera(name), view.nudge(), view.dispose() */
import { create as createFleet } from "/lean-games/vendor/fleet/lg-fleet.js";
import { addDock } from "/lean-sensei/shared/ls3d-dock.js";
import kit from "/lean-sensei/shared/ls3d-kit.js";
const { THREE, COL } = kit;
const SHIFTKEY = [[0xf08a2a, "Shift A: the event team"], [0x4fd1c5, "Shift B"], [0xe06aa8, "Shift C: nights"], ["#ff5b3f", "Old method"], ["#3ddc6a", "After the event"]];
const SH = [["A", "Shift A: event team", 0xf08a2a, -6], ["B", "Shift B", 0x4fd1c5, 0], ["C", "Shift C: nights", 0xe06aa8, 6]];
const BZ = 2.2, BW = 2.2, HMAX = 6.4, BX = 0, HX = -10.4, HZ = -9.2;

function create(host, opts) {
  opts = opts || {};
  const S = kit.stage(host, { label: opts.label || "Real-time 3D view of a changeover cell over 26 weeks. Three bars show each shift's changeover time, with lines for the old method and the event result, and a wall board adds up the weekly mean. The table beside it lists the same figures." });
  let dockY = null, kfleet = null;
  if (!S) return null;
  kit.caption(host, { text: "Each bar is how long that shift's weekly changeover takes. The lines mark the old method and what the event achieved. The chart above the scene shows the same weeks.", key: SHIFTKEY });
  const { statics, dyn, M } = S, tmp = new THREE.Object3D();
  let res = null, before = 0, after = 0, wk = 0, t = 0, unit = 1, bars = [], barLabs = [], cols = null, people = [], lamp = null, mlab = null, wlab = null, cur = [0, 0, 0];

  function build() {
    S.clear(); bars = []; barLabs = []; people = [];
    if (!res) return;
    kit.hall(S, -22, 22, 26, { open: true, noRoof: true }); dockY = addDock(kit, S, { xEdge: 22, z: 0, label: "Shipping", logo: "SHIPPING", cab: 0x2f5d8c, ambientFirst: 7, ambientEvery: 45 });
    unit = HMAX / before;
    kfleet = createFleet(THREE, { scene: dyn, mergeGeometries: kit.mergeGeometries, yardY: 0, reduced: !!(window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches) });
    const B = kit.builder(); kit.machineModel("roll", B, -12, 3.5); kit.person(B, -9.8, 5.2, Math.PI * 0.7, 0xd8e02a);
    SH.forEach((s) => B.bx("p", BW + 0.6, 0.12, BW + 0.6, s[3] + BX, 0.06, BZ, 0x4a5257));
    statics.add(kit.toGroup(B, M));
    SH.forEach((s, i) => {
      const m = new THREE.Mesh(new THREE.BoxGeometry(BW, 1, BW), new THREE.MeshStandardMaterial({ color: s[2], roughness: 0.5, metalness: 0.1 })); m.position.set(s[3], 0.12, BZ); m.castShadow = true; dyn.add(m); bars.push(m);
      const lb = kit.labelSprite(); lb.scale.set(3.6, 1.12, 1); lb.position.set(s[3], 6, BZ); dyn.add(lb); barLabs.push(lb);
      const nm = kit.labelSprite(); nm.position.set(s[3], 0.1, BZ + 1.9); nm.draw(s[1], "", false, "#" + s[2].toString(16).padStart(6, "0")); dyn.add(nm);
      const w = kfleet.addWorker({ x: s[3] + 2.0, z: BZ + 1.2, rot: Math.PI / 2, scale: 1.2, vest: s[2], phase: i * 1.7 }); w.active = 0; people.push({ position: { set() {}, y: 0 }, w });
    });
    /* reference lines: the old method and the event result, across all three bars */
    [[before, 0xff5b3f, "Old method " + before + " min"], [after, 0x3ddc6a, "After the event " + after + " min"]].forEach((q) => { const ln = new THREE.Mesh(new THREE.BoxGeometry(18, 0.07, 0.07), new THREE.MeshBasicMaterial({ color: q[1] })); ln.position.set(0, 0.12 + q[0] * unit, BZ - 1.3); dyn.add(ln);
      const lb = kit.labelSprite(); lb.position.set(11.4, 0.12 + q[0] * unit + 0.1, BZ - 1.3); lb.draw(q[2], "", false, "#" + q[1].toString(16).padStart(6, "0")); dyn.add(lb); });
    lamp = new THREE.Mesh(new THREE.SphereGeometry(0.5, 16, 12), new THREE.MeshStandardMaterial({ color: 0x3ddc6a, emissive: 0x3ddc6a, emissiveIntensity: 2 })); lamp.position.set(-9.4, 5.6, 1.5); dyn.add(lamp);
    mlab = kit.labelSprite(); mlab.position.set(-12, 4.4, 3.5); dyn.add(mlab);
    wlab = kit.labelSprite(); wlab.position.set(0, 10.4, BZ); dyn.add(wlab);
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
        barLabs[k].position.y = 0.12 + hgt + 0.2; barLabs[k].draw(val.toFixed(0) + " min", v <= after * 1.15 ? "holding" : v > before * 0.85 ? "back to the old way" : "slipping", v > before * 0.85);
        people[k].w.active = run ? 1 : 0; });
      lamp.material.color.setHex(run ? 0xff3b2f : 0x3ddc6a); lamp.material.emissive.setHex(run ? 0xff3b2f : 0x3ddc6a);
      mlab.draw("Changeover", run ? "week " + i + ": machine stopped" : "week " + i + ": running", run);
      const mean = res.series.cell[i], kept = (before - mean) / (before - after) * 100;
      wlab.draw("Cell mean " + mean.toFixed(0) + " min", Math.round(kept) + "% of the gain kept" + (kept < 75 ? " (target 75%)" : ""), kept < 75);
      if (kfleet) kfleet.update(dt); if (dockY) dockY.tick(dt || 0.016, true); S.draw();
    },
    camera(name) { if (name === "bars") S.camera([0, 5, 12], [0, 3, BZ]); else if (name === "top") S.camera([0, 48, 0.01], [0, 0, -2]); else S.camera([0, 9, 20], [0, 3.4, 0]); },
    nudge: S.nudge, dispose() { S.dispose(); }
  };
  return view;
}
window.KZ3D = { create: (h, o) => ((o && o.renderer) || kit.webglOK() ? create(h, o) : null), version: 1 };
window.dispatchEvent(new Event("kz3d-ready"));
