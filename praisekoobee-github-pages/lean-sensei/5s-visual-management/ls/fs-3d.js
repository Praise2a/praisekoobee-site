/* 5S and visual management: the 3D workstation (module). Uses the shared kit /lean-sensei/shared/ls3d-kit.js.
   It draws the simulator's own state (JD.fs): every item at the place the learner chose, marked and labelled places, red-tagged items gone, unneeded items still in the way,
   and an operator who walks out to fetch each tool and searches as long as the model says. Nothing is decided here: distances and search times come from JD.fs.
   API: window.FS3D.create(host, opts) -> view | null.  view.setState(D, F, env, st), view.operator(x, z, face), view.bubble(title, line, warn), view.focus(itemId|null),
   view.pos(slotId) -> [x, z], view.render(dt), view.camera(name), view.nudge(), view.dispose() */
import kit from "/lean-sensei/shared/ls3d-kit.js";
const { THREE, COL } = kit;
const WX = (px) => (px - 320) / 80, WZ = (py) => (py - 200) / 80;
const LVL = { low: 0.4, mid: 1.15, high: 1.95 };

function create(host, opts) {
  opts = opts || {};
  const S = kit.stage(host, { label: opts.label || "Real-time 3D view of a workstation. Tools sit where the simulator has put them. An operator walks out to fetch each tool and searches for it as long as the model says. The plan and the figures beside it list the same arrangement." });
  if (!S) return null;
  kit.caption(host, { text: "One workstation seen from the operator's side. Each item sits where the learner put it. The operator walks to fetch each tool and searches as long as the model says. The bubble over the operator names what is being fetched.", key: [["#4aa3ff", "item needed"], ["#8c8f94", "not needed: still in the way"], ["#c9a24b", "tagged to relocate"], ["#d98a2a", "damaged"], ["#d0402f", "flammable"], ["#e0b020", "marked place"]] });
  const { statics, dyn, M } = S;
  let Dd = null, Ff = null, env = null, st = null, builtFor = "", items = {}, op = null, bub = null, focusId = null, t = 0, ring = null, ringOn = false, cache = {}, pend = null;
  const geo = (w, h, d) => { const k = w + "|" + h + "|" + d; return cache[k] || (cache[k] = new THREE.BoxGeometry(w, h, d)); };
  const mat = (c) => cache["m" + c] || (cache["m" + c] = new THREE.MeshStandardMaterial({ color: c, roughness: 0.6, metalness: 0.1 }));
  const slotXZ = (s) => [WX(s.x), WZ(s.y)];
  const slotY = (s) => (s.type === "pou" || s.id === "m1" ? 0.95 : s.type === "shadow" ? 1.3 : s.type === "rack" ? (s.lvl === "high" ? 1.5 : 0.07) : s.type === "shelf" ? (s.lvl === "mid" ? 0.75 : 0.07) : s.type === "cabinet" ? (s.lvl === "mid" ? 0.9 : 0.07) : 0);

  function buildStatic(D) {
    S.clear(); kit.hall(S, -8, 8, 11, { open: true, noRoof: true });
    const B = kit.builder(), m = D.MACHINE;
    kit.machineModel("form", B, WX(m.x + m.w / 2), WZ(m.y + m.h / 2));
    /* bench */
    B.bx("p", 210 / 80, 0.1, 48 / 80, 0, 0.9, WZ(209), 0x8a7a5a); [-1.2, 1.2].forEach((dx) => [-0.25, 0.25].forEach((dz) => B.bx("m", 0.1, 0.85, 0.1, dx, 0.43, WZ(209) + dz, 0x4f585d)));
    /* walkway band */
    B.bx("e", 140 / 80, 0.012, 30 / 80, 0, 0.007, WZ(335), 0xd9a21f); B.bx("e", 140 / 80, 0.012, 0.08, 0, 0.007, WZ(320), 0x1d2023); B.bx("e", 140 / 80, 0.012, 0.08, 0, 0.007, WZ(350), 0x1d2023);
    /* operator spot */
    B.bx("e", 0.9, 0.012, 0.9, WX(D.STATION.x), 0.008, WZ(D.STATION.y), 0x2d8f9f);
    /* storage: racks (two bays across two levels), shelf, cabinets, shadow board */
    D.SLOTS.forEach((s) => { const [x, z] = slotXZ(s);
      if (s.type === "rack") { [0.05, 1.5, 2.3].forEach((y) => B.bx("m", 0.78, 0.05, 0.6, x, y, z, 0x5a6c78)); [-0.38, 0.38].forEach((dx) => [-0.28, 0.28].forEach((dz) => B.bx("m", 0.05, 2.3, 0.05, x + dx, 1.15, z + dz, 0x3d6f9a))); }
      else if (s.type === "shelf") { [0.05, 0.75, 1.5].forEach((y) => B.bx("m", 0.78, 0.05, 0.55, x, y, z, 0x7a6a50)); [-0.38, 0.38].forEach((dx) => [-0.25, 0.25].forEach((dz) => B.bx("m", 0.05, 1.5, 0.05, x + dx, 0.75, z + dz, 0x4f585d))); }
      else if (s.type === "cabinet") { const c = s.id === "c1" ? 0xb5302a : 0x6b7580; B.bx("p", 0.05, 1.7, 0.7, x + 0.33, 0.86, z, c); [-0.33, 0.33].forEach((dz) => B.bx("p", 0.7, 1.7, 0.05, x, 0.86, z + dz, c)); [0.05, 0.9].forEach((y) => B.bx("p", 0.7, 0.05, 0.7, x, y, z, c)); B.bx("p", 0.7, 0.05, 0.7, x, 1.72, z, c); }
      else if (s.type === "shadow") { B.bx("p", 0.55, 0.04, 0.5, x, slotY(s) - 0.02, z, 0x2b3036); }
    });
    B.bx("p", 0.08, 2.2, 3.2, WX(540) + 0.45, 1.1, WZ(232), 0x9a8a68);
    statics.add(kit.toGroup(B, M));
    /* shop floor stencils for the loose-storage places */
    D.SLOTS.forEach((s) => { if (s.type !== "aisle" && s.type !== "hot") return; const [x, z] = slotXZ(s); const q = new THREE.Mesh(new THREE.PlaneGeometry(1.9, 0.5), new THREE.MeshBasicMaterial({ map: kit.stencil(s.type === "aisle" ? "WALKWAY" : "HOT WORK", "rgba(235,235,225,.85)"), transparent: true, depthWrite: false })); q.rotation.x = -Math.PI / 2; q.position.set(x, 0.02, z + 0.7); dyn.add(q); });
    /* operator */
    const pb = kit.builder(); kit.person(pb, 0, 0, 0, 0xf08a2a); op = kit.toGroup(pb, M); dyn.add(op);
    bub = kit.labelSprite(); bub.scale.set(3.3, 1.0, 1); bub.position.set(0, 2.7, 0); op.add(bub);
    ring = new THREE.Mesh(new THREE.RingGeometry(0.5, 0.65, 28), new THREE.MeshBasicMaterial({ color: 0xffb000, side: THREE.DoubleSide })); ring.rotation.x = -Math.PI / 2; ring.position.y = 0.03; ring.visible = false; op.add(ring);
    op.position.set(WX(D.STATION.x), 0, WZ(D.STATION.y));
    if (!S._cam) { view.camera("overview"); S._cam = 1; }
  }

  function condColor(it, x) { if (!it.need) return x.disp === "relocate" ? 0xc9a24b : 0x8c8f94; if (it.cond === "damaged") return 0xd98a2a; if (it.haz === "flammable") return 0xd0402f; if (it.haz === "heavy") return 0x4a5560; return 0x4aa3ff; }
  function buildItems() {
    Object.keys(items).forEach((k) => { dyn.remove(items[k].g); }); items = {};
    const cnt = {};
    env.items.forEach((it) => { const x = st.items[it.id]; if (x.gone) return; const s = Ff.slot(x.slot), [sx, sz] = slotXZ(s), k = s.id, n = (cnt[k] = (cnt[k] || 0) + 1) - 1, loose = s.cap === 99;
      const ox = loose ? (n % 3 - 1) * 0.42 : 0, oz = loose ? (Math.floor(n / 3)) * 0.34 - 0.1 : 0, y = slotY(s), g = new THREE.Group(); g.position.set(sx + ox, y, sz + oz);
      /* marked place and label (only on a proper place) */
      if (!loose && x.mrk) { const fr = new THREE.Mesh(geo(0.62, 0.012, 0.46), mat(0xe0b020)); fr.position.y = 0.01; g.add(fr); const in2 = new THREE.Mesh(geo(0.54, 0.014, 0.38), mat(0x2b3036)); in2.position.y = 0.012; g.add(in2); }
      const body = new THREE.Mesh(geo(0.42, 0.2 + Math.min(0.2, it.per / 120), 0.28), mat(condColor(it, x))); body.position.y = 0.12 + Math.min(0.2, it.per / 120) / 2; body.castShadow = true; g.add(body);
      if (!loose && x.lab) { const lb = new THREE.Mesh(geo(0.34, 0.09, 0.02), mat(0xf4f1ea)); lb.position.set(0, 0.04, 0.2); g.add(lb); }
      if (!it.need && x.disp === "relocate") { const tg = new THREE.Mesh(geo(0.12, 0.12, 0.02), mat(0xe8c040)); tg.position.set(0.2, 0.38, 0.15); g.add(tg); }
      if (!it.need && !x.disp) { const tg = new THREE.Mesh(geo(0.1, 0.1, 0.02), mat(0x777777)); tg.position.set(0.2, 0.38, 0.15); g.add(tg); }
      dyn.add(g); items[it.id] = { g, body, it, base: body.material };
    });
  }
  const view = {
    canvas: S.canvas,
    setState(D, F, e, s) { Dd = D; Ff = F; env = e; st = s; if (builtFor !== "all") { buildStatic(D); builtFor = "all"; } buildItems(); },
    operator(x, z, face, moving) { op.position.set(x, moving ? Math.abs(Math.sin(t * 9)) * 0.06 : 0, z); op.rotation.y = face; },
    bubble(title, line, warn) { bub.draw(title, line, warn); ringOn = !!warn; },
    focus(id) { focusId = id; },
    pos(slotId) { const s = Ff.slot(slotId); return slotXZ(s); },
    render(dt) {
      if (S.disposed || !env) return; t += Math.min(0.1, dt || 0.016);
      Object.keys(items).forEach((k) => { const o = items[k]; const f = k === focusId; o.body.material = f ? mat(0xffe28a) : o.base; o.g.scale.setScalar(f ? 1.0 + 0.12 * Math.sin(t * 7) : 1); });
      ring.visible = ringOn; if (ringOn) ring.scale.setScalar(1 + 0.12 * Math.sin(t * 6));
      S.draw();
    },
    camera(name) { if (name === "bench") S.camera([-1.5, 4.4, 7.4], [0.4, 0.8, 0.2]); else if (name === "storage") S.camera([-3.2, 4.2, 5.6], [-1.6, 1.0, -1.6]); else if (name === "top") S.camera([0, 13, 0.01], [0, 0, 0.2]); else S.camera([1.2, 6.0, 10], [0, 0.6, 0.0]); },
    nudge: S.nudge, dispose() { S.dispose(); }
  };
  return view;
}
window.FS3D = { create: (h, o) => ((o && o.renderer) || kit.webglOK() ? create(h, o) : null), version: 1 };
window.dispatchEvent(new Event("fs3d-ready"));
