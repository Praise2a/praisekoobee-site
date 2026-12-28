/* Takt Time Challenge: the shipping dock, drawn from the plan in hk-ship.js. Door racks, the forklift, trailers, dock door and the
   set-aside rack. Everything is a function of the shift clock: nothing here decides anything. */
import * as SH from "./hk-ship.js?v=hk12";
import { BELT_Z, SLOTSP, RACK_N, RACK_L, RACK_W, RACK_H, DECK, XL, XR, XM, CAGE, DOCK, PARK, XF, zcOf } from "./hk-const.js?v=hk12";

export function buildDock(THREE, scene, mergeGeometries, makePerson, reduced) {
  const col = (c) => new THREE.Color(c);
  const mat = (c, r, m, extra) => new THREE.MeshStandardMaterial(Object.assign({ color: c, roughness: r === undefined ? 0.6 : r, metalness: m || 0 }, extra || {}));
  function merged(parts) { // parts: [{g, c}] -> one mesh with vertex colours
    const arr = parts.map(({ g, c }) => { const k = col(c), n = g.attributes.position.count, a = new Float32Array(n * 3); for (let i = 0; i < n; i++) { a[i * 3] = k.r; a[i * 3 + 1] = k.g; a[i * 3 + 2] = k.b; } g.setAttribute("color", new THREE.BufferAttribute(a, 3)); return g.index ? g.toNonIndexed() : g; });
    return mergeGeometries(arr, false);
  }
  const B = (w, h, d, x, y, z, c) => { const g = new THREE.BoxGeometry(w, h, d); g.translate(x, y, z); return { g, c }; };
  const vcMat = (r, m) => new THREE.MeshStandardMaterial({ vertexColors: true, roughness: r === undefined ? 0.55 : r, metalness: m || 0 });
  const addMesh = (parent, geo, material, shadow) => { const m = new THREE.Mesh(geo, material); m.castShadow = shadow !== false; m.receiveShadow = true; parent.add(m); return m; };

  /* ---------- static: wall with dock opening, yard, ramp, bumpers, seal, light ---------- */
  const api = { plan: null, lamps: null, doorM: null };
  const W = DOCK.wall, Z = DOCK.z, OPEN = 3.9, OPENH = 3.9;
  {
    const g = new THREE.Group(); scene.add(g);
    const zl = Z - OPEN / 2, zr = Z + OPEN / 2, zmin = -15, zmax = 9.4;
    const parts = [B(0.6, 4.9, zl - zmin, W + 0.1, 2.45, (zl + zmin) / 2, 0x6d7780), B(0.6, 4.9, zmax - zr, W + 0.1, 2.45, (zr + zmax) / 2, 0x6d7780), B(0.6, 4.9 - OPENH, OPEN, W + 0.1, OPENH + (4.9 - OPENH) / 2, Z, 0x6d7780),
      B(0.2, OPENH, 0.35, W - 0.28, OPENH / 2, zl - 0.18, 0xf1c232), B(0.2, OPENH, 0.35, W - 0.28, OPENH / 2, zr + 0.18, 0xf1c232), B(0.2, 0.35, OPEN + 0.7, W - 0.28, OPENH + 0.18, Z, 0xf1c232),
      B(0.5, 0.7, 0.5, W + 0.55, 0.9, Z - OPEN / 2 + 0.4, 0x15191d), B(0.5, 0.7, 0.5, W + 0.55, 0.9, Z + OPEN / 2 - 0.4, 0x15191d),            // bumpers
      B(0.5, OPENH + 0.2, 0.3, W + 0.5, OPENH / 2 + 0.1, zl - 0.0, 0x1c2024), B(0.5, OPENH + 0.2, 0.3, W + 0.5, OPENH / 2 + 0.1, zr + 0.0, 0x1c2024), B(0.5, 0.3, OPEN + 0.6, W + 0.5, OPENH + 0.1, Z, 0x1c2024), // dock seal
      B(2.2, 0.08, 0.1, W - 1.5, 0.05, Z + OPEN / 2 + 0.4, 0xf1c232), B(0.08, 0.04, 6.5, W - 3.1, 0.04, Z, 0xf1c232)];
    const m = addMesh(g, merged(parts), vcMat(0.7)); void m;
    // yard slab outside
    const yard = new THREE.Mesh(new THREE.PlaneGeometry(26, 26), mat(0x2b3034, 0.95)); yard.rotation.x = -Math.PI / 2; yard.position.set(W + 13.5, 0.03, -1.5); yard.receiveShadow = true; scene.add(yard);
    const lane = new THREE.Mesh(new THREE.PlaneGeometry(26, 0.14), mat(0xe9edf0, 0.8)); lane.rotation.x = -Math.PI / 2; lane.position.set(W + 13.5, 0.045, Z + 2.4); scene.add(lane);
    const lane2 = lane.clone(); lane2.position.z = Z - 2.4; scene.add(lane2);
    // dock plate (leveler) up to the trailer bed
    const len = DOCK.ramp1 - DOCK.ramp0, rl = Math.hypot(len, DOCK.deck), ramp = new THREE.Mesh(new THREE.BoxGeometry(rl, 0.14, OPEN - 0.5), mat(0x7e8a94, 0.45, 0.6)); ramp.rotation.z = Math.atan2(DOCK.deck, len); ramp.position.set((DOCK.ramp0 + DOCK.ramp1) / 2, DOCK.deck / 2 - 0.07, Z); ramp.castShadow = ramp.receiveShadow = true; scene.add(ramp);
    const rampSide = (zz) => { const s = new THREE.Mesh(new THREE.BoxGeometry(rl, 0.12, 0.12), mat(0xf1c232, 0.5)); s.rotation.z = ramp.rotation.z; s.position.set(ramp.position.x, ramp.position.y + 0.1, zz); scene.add(s); };
    rampSide(Z - OPEN / 2 + 0.28); rampSide(Z + OPEN / 2 - 0.28);
    // red/green dock light on the wall beside the opening
    const lightBox = new THREE.Mesh(new THREE.BoxGeometry(0.25, 1.3, 0.55), mat(0x15191d, 0.6)); lightBox.position.set(W - 0.35, 4.0, Z + OPEN / 2 + 1.0); scene.add(lightBox);
    api.lamps = [0xff3b30, 0x2fd06b].map((c, i) => { const m = new THREE.Mesh(new THREE.SphereGeometry(0.2, 12, 10), new THREE.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: 0.1 })); m.position.set(W - 0.52, 4.3 - i * 0.55, Z + OPEN / 2 + 1.0); scene.add(m); return m; });
    // roller door, rolled up above the opening
    const doorM = new THREE.Mesh(new THREE.BoxGeometry(0.16, OPENH, OPEN - 0.1), mat(0xb7c0c8, 0.5, 0.3)); doorM.position.set(W - 0.1, OPENH / 2, Z); scene.add(doorM); doorM.castShadow = true; api.doorM = doorM;
    // chocks and a wheel stop are drawn with each trailer
  }
  function api_() { return api; }
  void api_;

  /* ---------- door racks ---------- */
  function rackFrame(color, accent) {
    const P = [], rail = 0x56636e;
    [-RACK_W / 2 + 0.2, 0, RACK_W / 2 - 0.2].forEach((x) => P.push(B(0.45, 0.2, RACK_L, x, 0.1, 0, color)));
    P.push(B(RACK_W, 0.1, RACK_L, 0, DECK - 0.05, 0, rail));
    [-1, 1].forEach((sx) => [-1, 1].forEach((sz) => P.push(B(0.12, RACK_H - DECK, 0.12, sx * (RACK_W / 2 - 0.06), (RACK_H + DECK) / 2, sz * (RACK_L / 2 - 0.06), color))));
    [-1, 1].forEach((sx) => { P.push(B(0.1, 0.1, RACK_L, sx * (RACK_W / 2 - 0.06), RACK_H - 0.05, 0, accent)); P.push(B(0.08, 0.08, RACK_L, sx * (RACK_W / 2 - 0.06), 1.1, 0, rail)); P.push(B(0.08, 0.08, RACK_L, sx * (RACK_W / 2 - 0.06), 2.2, 0, rail)); });
    [-1, 1].forEach((sz) => P.push(B(RACK_W, 0.1, 0.1, 0, RACK_H - 0.05, sz * (RACK_L / 2 - 0.06), accent)));
    return merged(P);
  }
  function slabGeo(finished) {
    const P = [B(2.4, 1.5, 0.1, 0, 0.75, -0.04, 0x2f6fae), B(0.1, 1.0, 0.1, -1.15, 2.0, -0.04, 0x2f6fae), B(0.1, 1.0, 0.1, 1.15, 2.0, -0.04, 0x2f6fae), B(2.4, 0.1, 0.1, 0, 2.45, -0.04, 0x2f6fae)];
    if (finished) { P.push(B(2.2, 1.2, 0.1, 0, 0.78, 0.07, 0xcabfae), B(2.15, 0.85, 0.03, 0, 2.0, -0.04, 0x7fb6d0), B(0.8, 0.1, 0.12, 0.55, 1.1, 0.16, 0xc8d0d6)); } else P.push(B(2.2, 1.25, 0.05, 0, 0.78, 0.05, 0x626c75));
    return merged(P);
  }
  const slabMat = vcMat(0.4, 0.15), frameMat = vcMat(0.55, 0.25), M4 = new THREE.Matrix4(), Q4 = new THREE.Quaternion(), P4 = new THREE.Vector3(), S1 = new THREE.Vector3(1, 1, 1), HID = new THREE.Vector3(0.0001, 0.0001, 0.0001);
  function makeRack(color, accent, finished) {
    const g = new THREE.Group(); addMesh(g, rackFrame(color, accent), frameMat);
    const slabs = new THREE.InstancedMesh(slabGeo(finished), slabMat, RACK_N); slabs.castShadow = true; slabs.receiveShadow = true; slabs.frustumCulled = false; g.add(slabs); g.userData.slabs = slabs; scene.add(g);
    // blob shadow so a rack set on the floor does not float
    const sh = new THREE.Mesh(new THREE.PlaneGeometry(RACK_W + 0.8, RACK_L + 0.8), new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.28, depthWrite: false })); sh.rotation.x = -Math.PI / 2; sh.position.y = 0.04; sh.userData.blob = true; g.add(sh); g.userData.blob = sh;
    return g;
  }
  function setSlabs(rack, n, visibleN, slotZ) { const s = rack.userData.slabs; for (let j = 0; j < RACK_N; j++) { P4.set(0, DECK, slotZ(j)); M4.compose(P4, Q4.identity(), j < visibleN ? S1 : HID); s.setMatrixAt(j, M4); } s.instanceMatrix.needsUpdate = true; }
  const lz = (j) => (j - (RACK_N - 1) / 2) * SLOTSP;
  const racks = []; for (let g = 0; g < 4; g++) racks.push(makeRack(0x4a5a68, 0xd9892b, true));
  const cage = makeRack(0x6a3a36, 0xc0392b, false); cage.position.set(CAGE.x, 0, CAGE.z0 - ((RACK_N - 1) / 2) * SLOTSP);

  /* ---------- forklift ---------- */
  const fk = new THREE.Group(), body = new THREE.Group(), forks = new THREE.Group(), mast = new THREE.Group(); scene.add(fk); fk.add(body); body.add(mast); mast.add(forks);
  const rearWheels = [];
  { // model faces +x; the origin is the middle of the front axle
    const Y = 0xe5a62a, D = 0x2b3238, G = 0x4a5159, add = (w, h, d, x, y, z, m, p) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); o.position.set(x, y, z); o.castShadow = true; o.receiveShadow = true; (p || body).add(o); return o; };
    add(2.2, 0.8, 1.5, -1.05, 0.95, 0, mat(Y, 0.45, 0.15)); add(1.2, 1.0, 1.5, -1.85, 1.15, 0, mat(0xd8922a, 0.5, 0.2));              // chassis and counterweight
    add(1.0, 0.1, 1.2, -0.9, 1.4, 0, mat(0x1d2329, 0.8));                                                                               // seat base
    add(0.15, 0.75, 1.2, -1.45, 1.8, 0, mat(0x1d2329, 0.8));                                                                            // seat back
    [-0.65, 0.65].forEach((z) => { add(0.12, 1.6, 0.12, -0.1, 2.15, z, mat(G, 0.5, 0.6)); add(0.12, 1.6, 0.12, -1.6, 2.15, z, mat(G, 0.5, 0.6)); }); add(1.7, 0.1, 1.5, -0.85, 2.95, 0, mat(G, 0.5, 0.6)); // overhead guard
    [-0.55, 0.55].forEach((z) => add(1.5, 0.05, 0.05, -0.85, 2.95, z * 0.5, mat(G, 0.5, 0.6)));
    add(0.1, 0.8, 0.1, 0.12, 1.7, 0, mat(D, 0.7)); const sw = add(0.05, 0.45, 0.45, 0.2, 2.0, 0, mat(D, 0.7)); sw.rotation.z = 0.5;     // steering column and wheel
    [-0.78, 0.78].forEach((z) => { const w = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.55, 0.45, 18), mat(0x171b1f, 0.9)); w.rotation.x = Math.PI / 2; w.position.set(0, 0.55, z); w.castShadow = true; body.add(w); });
    [-0.7, 0.7].forEach((z) => { const w = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.38, 16), mat(0x171b1f, 0.9)); w.rotation.x = Math.PI / 2; w.position.set(-1.9, 0.42, z); w.castShadow = true; const pv = new THREE.Group(); pv.position.set(-1.9, 0, z); pv.add(w); w.position.set(0, 0.42, 0); body.add(pv); rearWheels.push(pv); });
    // mast, carriage and forks
    [-0.45, 0.45].forEach((z) => add(0.14, 3.6, 0.16, 0.55, 1.9, z, mat(0x3b434a, 0.5, 0.5), mast)); add(0.14, 0.14, 1.2, 0.55, 3.6, 0, mat(0x3b434a, 0.5, 0.5), mast);
    forks.position.set(0.7, 0, 0); add(0.12, 0.8, 1.3, 0, 0.5, 0, mat(0x2b3238, 0.5, 0.5), forks); [-0.4, 0.4].forEach((z) => add(2.4, 0.12, 0.22, 1.2, 0.06, z, mat(0x2b3238, 0.5, 0.6), forks));
  }
  const driver = makePerson(0xff7a2b, 0xffffff, 0xc58c6a); driver.scale.setScalar(1.15); driver.position.set(-0.9, 0.32, 0); driver.rotation.y = -Math.PI / 2 + Math.PI; driver.rotation.y = Math.PI / 2; body.add(driver);
  { const a = driver.userData.arms; a[0].sh.rotation.x = 1.05; a[1].sh.rotation.x = 1.05; a[0].fo.rotation.x = 0.6; a[1].fo.rotation.x = 0.6; }
  const fkShadow = new THREE.Mesh(new THREE.PlaneGeometry(4.6, 2.2), new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.3, depthWrite: false })); fkShadow.rotation.x = -Math.PI / 2; fkShadow.position.y = 0.05; scene.add(fkShadow);

  /* ---------- trailers ---------- */
  const STYLE = [{ side: 0xe6ebee, roof: 0xf2f4f5, stripe: 0x2f6fae, cab: 0x2f5d8c }, { side: 0x2f6aa0, roof: 0x4a7fae, stripe: 0xe9edf0, cab: 0xd9dde1 }, { side: 0xa6483d, roof: 0xb86a60, stripe: 0xe9edf0, cab: 0x31363b }, { side: 0xe0b94a, roof: 0xecd07c, stripe: 0x2f6fae, cab: 0x2f6fae }];
  function makeTrailer(st) {
    const g = new THREE.Group(), LEN = 13, x0 = DOCK.rear, P = [], D = 3.5;
    P.push(B(LEN, 0.3, D, x0 + LEN / 2, DOCK.deck - 0.2, 0, 0x39424a), B(LEN, 0.2, 0.3, x0 + LEN / 2, DOCK.deck - 0.55, D / 2 - 0.4, 0x2a3036), B(LEN, 0.2, 0.3, x0 + LEN / 2, DOCK.deck - 0.55, -D / 2 + 0.4, 0x2a3036));
    P.push(B(LEN, 3.4, 0.12, x0 + LEN / 2, DOCK.deck + 1.7, -D / 2 + 0.06, st.side), B(LEN, 0.1, D, x0 + LEN / 2, DOCK.deck + 3.4, 0, st.roof), B(0.12, 3.4, D, x0 + LEN, DOCK.deck + 1.7, 0, st.side), B(LEN, 0.5, 0.14, x0 + LEN / 2, DOCK.deck + 1.2, -D / 2 + 0.1, st.stripe));
    for (let i = 0; i <= 4; i++) P.push(B(0.16, 3.4, 0.16, x0 + 0.1 + i * (LEN - 0.2) / 4, DOCK.deck + 1.7, D / 2 - 0.08, 0x59636b));          // open curtain side: posts only
    P.push(B(LEN, 0.14, 0.14, x0 + LEN / 2, DOCK.deck + 3.35, D / 2 - 0.08, 0x59636b), B(0.16, 3.4, 0.16, x0 + 0.1, DOCK.deck + 1.7, -D / 2 + 0.08, 0x59636b));
    P.push(B(0.12, 3.2, 1.65, x0 - 0.02, DOCK.deck + 1.7, -D / 2 + 0.85, st.side), B(0.12, 3.2, 1.65, x0 - 0.02, DOCK.deck + 1.7, D / 2 - 0.85, st.side));          // rear doors opened back
    // cab and tractor
    P.push(B(2.4, 0.5, 2.6, x0 + LEN + 2.0, 1.0, 0, 0x2a3036), B(2.4, 2.4, 2.8, x0 + LEN + 2.4, 2.4, 0, st.cab), B(0.08, 1.0, 2.4, x0 + LEN + 3.62, 2.9, 0, 0x9fd8ee));
    addMesh(g, merged(P), vcMat(0.5, 0.15));
    const wm = mat(0x15191d, 0.9);
    [[x0 + 2.0, 1], [x0 + 3.5, 1], [x0 + 2.0, -1], [x0 + 3.5, -1], [x0 + LEN + 1.6, 1], [x0 + LEN + 3.0, 1], [x0 + LEN + 1.6, -1], [x0 + LEN + 3.0, -1]].forEach(([x, s]) => { const w = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.62, 0.5, 18), wm); w.rotation.x = Math.PI / 2; w.position.set(x, 0.62, s * (D / 2 - 0.1)); w.castShadow = true; g.add(w); });
    const choke = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.35, 0.3), mat(0xf1c232, 0.6)); choke.position.set(x0 + 1.2, 0.18, D / 2 + 0.1); g.add(choke);
    const sh = new THREE.Mesh(new THREE.PlaneGeometry(LEN + 6, D + 1), new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.25, depthWrite: false })); sh.rotation.x = -Math.PI / 2; sh.position.set(x0 + (LEN + 3) / 2 - 0.5, 0.05, 0); g.add(sh);
    g.position.z = Z; scene.add(g); return g;
  }
  const trailers = [0, 1, 2, 3].map((i) => makeTrailer(STYLE[i]));

  /* ---------- per frame ---------- */
  let lastPlan = null;
  const hideAll = () => { racks.forEach((r) => { r.visible = false; }); };
  function update(sim, t, dt, AN) {
    const plan = SH.planOf(sim); lastPlan = plan; api.plan = plan;
    // dock door and lamps
    const dd = plan ? SH.dockDoor(plan, t) : 1; api.doorM.scale.y = Math.max(0.03, 1 - dd * 0.97); api.doorM.position.y = 3.9 - api.doorM.scale.y * 3.9 / 2;
    // trailers
    trailers.forEach((tr, j) => {
      const p = plan ? SH.truckPose(plan, j, t) : (j === 0 ? { off: 0, vis: true, sink: 0, light: "green" } : null);
      if (!p || !p.vis) { tr.visible = false; return; } tr.visible = true; tr.position.x = p.off; tr.position.y = p.sink;
    });
    const cur = plan ? SH.currentTruck(plan, t) : null, tp = plan && cur ? SH.truckPose(plan, cur.j, t) : { light: "green" };
    api.lamps[0].material.emissiveIntensity = tp.light === "red" ? 2.2 : 0.08; api.lamps[1].material.emissiveIntensity = tp.light === "green" ? 2.2 : 0.08;
    // racks
    const fp = SH.forkliftPose(plan, t); let carried = -1;
    racks.forEach((r, g) => {
      const rp = plan ? SH.rackPose(plan, g, t) : (g === 0 ? { x: XL, y: 0, z: zcOf(0), rot: 0, where: "fill" } : null);
      if (!rp) { r.visible = false; return; } r.visible = true; const rk = plan && plan.racks[g];
      if (rp.where === "fork") { carried = g; const ca = fp.a, lift = Math.max(0, fp.F - 0.06); r.position.set(fp.x + SH.FORK.rackAhead * Math.cos(ca), fp.y + lift, fp.z + SH.FORK.rackAhead * Math.sin(ca)); r.rotation.y = -(ca + Math.PI / 2); }
      else if (rp.where === "truck") { const tj = rk.truck, tpz = SH.truckPose(plan, tj, t); r.position.set(SH.TRAILER_SLOT[0] + tpz.off, DOCK.deck + tpz.sink, DOCK.z); r.rotation.y = -Math.PI / 2; }
      else { r.position.set(rp.x, 0, rp.z); r.rotation.y = 0; }
      r.userData.blob.visible = rp.where !== "fork" && rp.where !== "truck";
      const n = rk ? rk.ks.length : 0; let vis = 0; if (rk) for (let j = 0; j < n; j++) if (t >= rk.lowerEnd[j]) vis++;
      setSlabs(r, n, vis, lz);
    });
    // set-aside rack
    { let vis = 0; if (plan) plan.aside.forEach((d) => { if (t >= d.lowerEnd && d.slot < RACK_N) vis++; }); setSlabs(cage, RACK_N, vis, (j) => ((RACK_N - 1) / 2 - j) * SLOTSP); }
    // forklift
    fk.position.set(fp.x, fp.y, fp.z); fk.rotation.y = -fp.a; body.rotation.z = fp.pitch; mast.rotation.z = -fp.tilt; forks.position.y = fp.F; fkShadow.position.set(fp.x - Math.cos(fp.a) * 0.6, 0.05, fp.z - Math.sin(fp.a) * 0.6); fkShadow.rotation.z = fp.a; fkShadow.visible = fp.y < 0.05;
    const steer = Math.max(-0.7, Math.min(0.7, (fp.speed ? Math.sin((fp.a - (api._a || fp.a)) * 14) : 0))); api._a = fp.a; rearWheels.forEach((w) => { w.rotation.y += (steer - w.rotation.y) * 0.2; });
    const reversing = fp.kind === "drive" && fp.speed > 0 && Math.cos(0) && false; void reversing;
    driver.rotation.y = Math.PI / 2 + (fp.speed > 0.01 ? Math.sin(AN * 0.8) * 0.12 : Math.sin(AN * 0.5) * 0.25);
    return { carried };
  }
  Object.assign(api, { update, racks, cage, trailers, forklift: fk });
  return api;
}
