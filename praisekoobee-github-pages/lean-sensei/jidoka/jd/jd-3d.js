/* Jidoka: the 3D line (module). Uses the shared kit /lean-sensei/shared/ls3d-kit.js.
   It draws the course simulator's own state (JD.sim): the unit at each of the six stations, each station's andon light (green, amber for assistance, red for stopped), the responder walking
   to the station in the time the model gives, hidden conditions (only when "show hidden defects" is on), scrapped and reworked units, shipped good units and defects that escaped.
   It reads the simulation and never changes it.
   API: window.JD3D.create(host, opts) -> view | null.  view.show(sim, reveal), view.render(dt), view.camera(name), view.nudge(), view.dispose() */
import { addDock } from "/lean-sensei/shared/ls3d-dock.js";
import kit from "/lean-sensei/shared/ls3d-kit.js";
const { THREE, COL } = kit;
const SX = [-20, -12, -4, 4, 12, 20], ST_KIND = ["prep", "form", "weld", "insp", "gen", "pack"], BELT_Y = 0.95, AISLE_Z = 6.2, HOME = [-26, AISLE_Z];
const MAXU = 400;

function create(host, opts) {
  opts = opts || {};
  const S = kit.stage(host, { label: opts.label || "Real-time 3D view of a six-station line with an andon light at each station. The event history and figures beside it list the same run.", renderer: opts.renderer, capture: opts.capture });
  let dockY = null;
  if (!S) return null;
  kit.caption(host, { text: "Six stations in a row, left to right. The lamp over each station is its andon light. When a station stops, the responder walks out from the team leader's desk. Scrap, rework and shipped units collect at the right.", key: [["#3ddc6a", "green: running"], ["#ffb000", "amber: calling for help"], ["#ff3b2f", "red: line stopped"]] });
  const { statics, dyn, M } = S, tmp = new THREE.Object3D(), col = new THREE.Color();
  let sim = null, reveal = false, t = 0, lamps = [], movers = [], labs = {}, rings = [], resp = null, smooth = {}, goneUnits = [], flights = [], prevM = null, sx = null, builtFor = "";
  const unitG = (() => { const b = kit.builder(); b.bx("p", 1.5, 0.7, 1.1, 0, 0.35, 0, 0xffffff); b.bx("p", 0.9, 0.1, 0.7, 0, 0.75, 0, 0xffffff); return kit.mergeGeometries(b.L.p, false); })();
  const units = new THREE.InstancedMesh(unitG, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.5, metalness: 0.15 }), MAXU);
  units.castShadow = true; units.receiveShadow = true; units.count = 0; units.frustumCulled = false;

  function build(names) {
    S.clear(); kit.hall(S, -34, 38, 30, { open: true, noRoof: true }); dockY = addDock(kit, S, { xEdge: 38, z: 0, label: "Shipping", logo: "SHIPPING", cab: 0x2f5d8c, ambientFirst: 7, ambientEvery: 45 }); dyn.add(units); lamps = []; rings = [];
    const B = kit.builder();
    B.bx("m", 56, 0.08, 1.0, 1, BELT_Y - 0.14, 0, 0x5a6166); for (let r = 0; r < 160; r++) B.cy("m", 0.05, 0.05, 0.9, -26 + r * 0.35, BELT_Y - 0.07, 0, 0x9ba2a6, "z", 8);
    for (let x = -25; x < 28; x += 2.2) { B.bx("m", 0.1, BELT_Y - 0.2, 0.1, x, (BELT_Y - 0.2) / 2, -0.45, 0x4f585d); B.bx("m", 0.1, BELT_Y - 0.2, 0.1, x, (BELT_Y - 0.2) / 2, 0.45, 0x4f585d); }
    movers = []; SX.forEach((x, i) => { const mv = kit.moverFor(ST_KIND[i], M, x + 1.0, -2.6); dyn.add(mv.group); movers.push(mv); });
    SX.forEach((x, i) => {
      kit.machineModel(ST_KIND[i], B, x + 1.0, -2.6); kit.person(B, x - 1.2, -1.6, Math.PI * 0.1, [0xd8e02a, 0xf08a2a][i % 2]);
      B.bx("m", 0.08, 5.0, 0.08, x - 1.8, 2.5, 1.2, COL.dsteel); B.bx("p", 1.6, 0.5, 0.12, x - 1.8, 5.2, 1.2, 0x2b3236); B.cy("m", 0.03, 0.03, 1.4, x - 0.9, 1.0, 1.4, 0xc03930, null, 6);
      B.bx("e", 3.0, 0.012, 0.1, x, 0.008, 2.2, 0xd9a21f);
    });
    /* team leader desk, aisle */
    B.bx("p", 2.2, 0.1, 1.0, HOME[0], 0.9, AISLE_Z + 1.6, 0xc9c2b2); B.bx("m", 0.1, 0.9, 0.1, HOME[0] - 1, 0.45, AISLE_Z + 1.6, 0x4f585d); B.bx("m", 0.1, 0.9, 0.1, HOME[0] + 1, 0.45, AISLE_Z + 1.6, 0x4f585d);
    /* scrap bin, rework bench, dock */
    B.bx("p", 1.5, 0.08, 1.2, 6.2, 0.04, 4.0, 0xa8342a); B.bx("p", 1.5, 1.0, 0.06, 6.2, 0.5, 3.4, 0xa8342a); B.bx("p", 1.5, 1.0, 0.06, 6.2, 0.5, 4.6, 0xa8342a); B.bx("p", 0.06, 1.0, 1.2, 5.45, 0.5, 4.0, 0xa8342a); B.bx("p", 0.06, 1.0, 1.2, 6.95, 0.5, 4.0, 0xa8342a);
    B.bx("x", 2.6, 0.1, 1.2, 9.5, 0.9, 4.2, 0x8c6a42); B.bx("m", 0.1, 0.9, 0.1, 8.4, 0.45, 3.7, 0x4f585d); B.bx("m", 0.1, 0.9, 0.1, 10.6, 0.45, 4.7, 0x4f585d); B.bx("m", 0.1, 0.9, 0.1, 8.4, 0.45, 4.7, 0x4f585d); B.bx("m", 0.1, 0.9, 0.1, 10.6, 0.45, 3.7, 0x4f585d);
    for (let k = 0; k < 2; k++) { B.bx("x", 5.2, 0.12, 5.0, 31 + k * 0, 0.06, -2.6 + k * 6.4, 0x6b5238); }
    statics.add(kit.toGroup(B, M));
    SX.forEach((x, i) => {
      const lamp = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.5, 16), new THREE.MeshStandardMaterial({ color: 0x222222, emissive: 0x000000, emissiveIntensity: 2.4 })); lamp.position.set(x - 1.8, 5.8, 1.2); dyn.add(lamp); lamps.push(lamp);
      const lb = kit.labelSprite(); lb.position.set(x, 7.2, 0.5); dyn.add(lb); labs["s" + i] = lb;
      const ring = new THREE.Mesh(new THREE.RingGeometry(1.6, 1.9, 40), new THREE.MeshBasicMaterial({ color: 0xff3b2f, transparent: true, opacity: 0.7, side: THREE.DoubleSide, depthWrite: false })); ring.rotation.x = -Math.PI / 2; ring.position.set(x, 0.03, -0.5); ring.visible = false; dyn.add(ring); rings.push(ring);
    });
    ["out", "bin", "rw", "esc", "banner"].forEach((k) => { labs[k] = kit.labelSprite(); dyn.add(labs[k]); });
    labs.out.position.set(31, 3.2, -2.6); labs.esc.position.set(31, 3.2, 3.8); labs.bin.position.set(6.2, 2.4, 4.0); labs.rw.position.set(9.5, 2.4, 4.2); labs.banner.position.set(0, 10.2, -6); labs.banner.scale.set(8.6, 2.6, 1);
    const pers = kit.builder(); kit.person(pers, 0, 0, 0, 0xff7a1a); resp = kit.toGroup(pers, M); resp.position.set(HOME[0], 0, HOME[1]); dyn.add(resp);
    const dm = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 0.8), new THREE.MeshBasicMaterial({ map: kit.stencil("TEAM LEADER"), transparent: true, depthWrite: false })); dm.rotation.x = -Math.PI / 2; dm.position.set(HOME[0], 0.02, AISLE_Z + 0.4); dyn.add(dm);
    if (!S._cam) { view.camera("overview"); S._cam = 1; }
  }
  /* shipped and escaped piles are boxes, drawn as instanced units too */
  const pile = (k, base, cols, rows) => { const c = k % cols, r = Math.floor(k / cols) % rows, l = Math.floor(k / (cols * rows)); return [base[0] + c * 1.3 - 2.0, 0.12 + l * 0.75, base[1] + r * 1.1 - 1.2]; };

  const view = {
    canvas: S.canvas,
    show(s, rev) { if (s !== sim) { sim = s; prevM = null; smooth = {}; flights = []; } reveal = !!rev; },
    render(dt) {
      if (S.disposed) return; dt = Math.min(0.1, dt || 0.016); t += dt;
      if (sim) {
        const key = sim.stations.join("|"); if (key !== builtFor) { builtFor = key; build(sim.stations); }
        const m = sim.m; let n = 0; const stopAll = sim.events.some((e) => e.phase !== "closed" && e.stops) || sim.forced > sim.t;
        const place = (p, c, ry) => { tmp.position.set(p[0], p[1], p[2]); tmp.rotation.set(0, ry || 0, 0); tmp.updateMatrix(); units.setMatrixAt(n, tmp.matrix); units.setColorAt(n, c || col); n++; };
        /* units on the belt, gliding between stations */
        sim.wip.forEach((u, pos) => { if (!u) return; const tx = SX[pos], cur = smooth[u.id] == null ? tx - 8 : smooth[u.id], nx = cur + (tx - cur) * Math.min(1, dt * 9); smooth[u.id] = nx; const bad = u.d.length && (reveal || u.removed); col.setHex(bad ? 0xd23a2e : 0x7fb4d8); place([nx, BELT_Y + 0.02, 0], col); });
        Object.keys(smooth).forEach((id) => { if (!sim.wip.some((u) => u && String(u.id) === id)) delete smooth[id]; });
        /* events since last frame: scrapped, shipped, escaped */
        if (prevM) {
          const dScrap = m.scrap - prevM.scrap, dRew = m.rework - prevM.rework;
          for (let i = 0; i < Math.min(3, dScrap); i++) flights.push({ a: [SX[3], 1.2, 0], b: [6.2, 0.5 + 0.1 * (m.scrap % 8), 4.0], d: 0.7, u: 0, c: 0xd23a2e });
          for (let i = 0; i < Math.min(3, dRew); i++) flights.push({ a: [SX[3], 1.2, 0], b: [9.5, 1.05, 4.2], d: 0.7, u: 0, c: 0xe0b25a });
        }
        prevM = { scrap: m.scrap, rework: m.rework };
        for (let k = 0; k < Math.min(m.shippedGood, 160); k++) { col.setHex(0x3f8f5a); place(pile(k, [31, -2.6], 4, 4)); }
        for (let k = 0; k < Math.min(m.escaped, 60); k++) { col.setHex(0xd23a2e); place(pile(k, [31, 3.8], 4, 3)); }
        for (let f = flights.length - 1; f >= 0; f--) { const fl = flights[f]; fl.u += dt / fl.d; if (fl.u >= 1) { flights.splice(f, 1); continue; } const u = fl.u, e = u * u * (3 - 2 * u); col.setHex(fl.c); place([fl.a[0] + (fl.b[0] - fl.a[0]) * e, fl.a[1] + (fl.b[1] - fl.a[1]) * e + Math.sin(u * Math.PI) * 1.6, fl.a[2] + (fl.b[2] - fl.a[2]) * e]); }
        units.count = n; units.instanceMatrix.needsUpdate = true; if (units.instanceColor) units.instanceColor.needsUpdate = true;
        /* lights, hidden conditions, responder */
        const open = sim.events.filter((e) => e.phase !== "closed"); let respEv = null, respFrac = 0;
        SX.forEach((x, i) => {
          const ev = open.filter((e) => e.station === i), anyStop = ev.some((e) => e.stops), hasAs = ev.length > 0; const c = anyStop ? 0xff3b2f : hasAs ? 0xffb000 : 0x3ddc6a;
          if (movers[i]) movers[i].tick(t, !anyStop); lamps[i].material.color.setHex(c); lamps[i].material.emissive.setHex(c); lamps[i].material.emissiveIntensity = anyStop ? 1.2 + 1.4 * Math.sin(t * 8) : 2.2;
          const act = sim.conds.filter((q) => q.active && q.st === i); rings[i].visible = reveal && act.length > 0; if (rings[i].visible) rings[i].material.opacity = 0.35 + 0.35 * Math.sin(t * 4);
          const st = anyStop ? "STOPPED" : hasAs ? "assistance called" : "running", extra = reveal && act.length ? " \u00b7 hidden: " + act[0].type : "";
          labs["s" + i].draw("Station " + (i + 1), st + extra, anyStop);
          const re = ev.find((e) => e.phase === "respond"); if (re) { respEv = re; respFrac = Math.max(0, Math.min(1, (sim.t - re.tSignal) / Math.max(1, re.tRespond - re.tSignal))); } else if (!respEv && ev.length) { respEv = ev[0]; respFrac = 1; }
        });
        const tgt = respEv ? [SX[respEv.station] - 0.4, AISLE_Z - 3.2] : HOME, from = HOME, p = respEv ? respFrac : 0;
        const tx = respEv ? from[0] + (tgt[0] - from[0]) * p : HOME[0], tz = respEv ? from[1] + (tgt[1] - from[1]) * p : HOME[1]; resp.position.x += (tx - resp.position.x) * Math.min(1, dt * 6); resp.position.z += (tz - resp.position.z) * Math.min(1, dt * 6);
        labs.out.draw("Shipped good", m.shippedGood + " units", false); labs.esc.draw("Escaped to customer", m.escaped + " defective", m.escaped > 0);
        labs.bin.draw("Scrap", m.scrap + " units", false); labs.rw.draw("Rework", m.rework + " units", false);
        const down = stopAll ? (sim.forced > sim.t ? "BREAKDOWN, line down" : "LINE STOPPED") : "line running";
        labs.banner.draw(down, "minute " + Math.round(sim.t * sim.minPerTick) + " of " + sim.cfg.shiftMin + (sim.pending ? "  \u00b7  waiting for your decision" : ""), stopAll || !!sim.pending);
      }
      if (dockY) dockY.tick(dt || 0.016, true); S.draw();
    },
    camera(name) {
      if (name === "front") S.camera([-8, 7, 18], [-8, 2, 0]);
      else if (name === "inspection") S.camera([4, 6, 14], [4, 1.5, 0]);
      else if (name === "dock") S.camera([22, 8, 14], [29, 1, 0]);
      else if (name === "top") S.camera([3, 58, 0.01], [3, 0, 0]);
      else S.camera([3, 17, 28], [3, 0, 0]);
    },
    nudge: S.nudge, dispose() { S.dispose(); }
  };
  build();
  return view;
}
window.JD3D = { create: (h, o) => ((o && o.renderer) || kit.webglOK() ? create(h, o) : null), version: 1 };
window.dispatchEvent(new Event("jd3d-ready"));
