/* Shared 3D fleet for the Lean Games: articulated trucks, counterbalance forklifts, walking people, and a dock that runs a full visit
   (arrive, reverse in, open up, forklift trips, close up, leave). Everything is built from basic shapes here; three.js is MIT.
   Usage: const fleet = LGF.create(THREE, { mergeGeometries, scene, yardY, reduced }); fleet.addDock({...}); fleet.update(dt); */

const EASE = (t) => t * t * (3 - 2 * t);
const LERPA = (a, b, k) => { let d = ((b - a + Math.PI) % (2 * Math.PI) + 2 * Math.PI) % (2 * Math.PI) - Math.PI; return a + d * k; };

export function create(THREE, opts) {
  const { scene, mergeGeometries } = opts;
  const yardY = opts.yardY || 0;
  const F = { docks: [], walkers: [], motion: !opts.reduced, ts: 1, reduced: !!opts.reduced };

  /* ---------- geometry helpers ---------- */
  function tint(g, c) { const col = new THREE.Color(c), n = g.attributes.position.count, a = new Float32Array(n * 3); for (let i = 0; i < n; i++) { a[i * 3] = col.r; a[i * 3 + 1] = col.g; a[i * 3 + 2] = col.b; } g.setAttribute("color", new THREE.BufferAttribute(a, 3)); return g; }
  const box = (L, w, h, d, x, y, z, c) => L.push(tint(new THREE.BoxGeometry(w, h, d).translate(x, y, z), c));
  const cyl = (L, rt, rb, h, x, y, z, c, rx, rz, seg) => { const g = new THREE.CylinderGeometry(rt, rb, h, seg || 14); if (rx) g.rotateX(rx); if (rz) g.rotateZ(rz); g.translate(x, y, z); L.push(tint(g, c)); };
  const merged = (L, mat, cast) => { const g = mergeGeometries(L.map((q) => (q.index ? q.toNonIndexed() : q)), false); const m = new THREE.Mesh(g, mat); m.castShadow = cast !== false; m.receiveShadow = true; return m; };
  const MATS = {
    matte: new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.8 }),
    paint: new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.38, metalness: 0.25 }),
    metal: new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.35, metalness: 0.8 }),
    tyre: new THREE.MeshStandardMaterial({ color: 0x15181b, roughness: 0.95 }),
    glass: new THREE.MeshStandardMaterial({ color: 0x1a2733, roughness: 0.08, metalness: 0.6 })
  };
  const blobTex = (() => { const c = document.createElement("canvas"); c.width = c.height = 64; const g = c.getContext("2d"), r = g.createRadialGradient(32, 32, 4, 32, 32, 31); r.addColorStop(0, "rgba(0,0,0,.55)"); r.addColorStop(1, "rgba(0,0,0,0)"); g.fillStyle = r; g.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(c); })();
  const blobMat = new THREE.MeshBasicMaterial({ map: blobTex, transparent: true, depthWrite: false });
  function blob(w, d) { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), blobMat); m.rotation.x = -Math.PI / 2; m.position.y = 0.03; m.renderOrder = 1; return m; }
  function logoTex(text, bg, fg) { const c = document.createElement("canvas"); c.width = 1024; c.height = 256; const g = c.getContext("2d"); g.fillStyle = bg; g.fillRect(0, 0, 1024, 256); g.fillStyle = fg; g.font = "bold 120px Arial,sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(text, 512, 136); g.fillStyle = fg; g.fillRect(0, 214, 1024, 14); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; }

  /* ---------- truck: cab-over tractor and box trailer, forward is +x, origin on the ground at the middle ---------- */
  function buildTruck(o) {
    const g = new THREE.Group(), cab = o.cab || 0x2f5d8c, white = 0xeceae4, steel = 0x6d757b;
    const T = { group: g, wheels: [], steer: [], doors: [], lights: {}, roof: null, len: 13, roofAlpha: 1 };
    const L = [], P = [];
    // chassis, fifth wheel, fuel tanks, landing gear
    box(L, 12.9, 0.3, 0.9, 0, 0.95, 0, 0x2b3035); box(L, 1.4, 0.12, 1.6, 3.1, 1.15, 0, 0x3a4046);
    cyl(L, 0.3, 0.3, 1.2, 4.0, 0.75, 1.2, 0x9aa3aa, Math.PI / 2, 0, 12); cyl(L, 0.3, 0.3, 1.2, 4.0, 0.75, -1.2, 0x9aa3aa, Math.PI / 2, 0, 12);
    box(L, 0.1, 0.9, 0.1, 0.9, 0.7, 1.0, 0x555d63); box(L, 0.1, 0.9, 0.1, 0.9, 0.7, -1.0, 0x555d63);
    // trailer shell: floor, side walls with ribs, nose wall, roof is a separate mesh
    box(P, 9.5, 0.12, 2.5, -1.75, 1.2, 0, 0x4b4f52);
    for (const s of [-1, 1]) { box(P, 9.5, 2.7, 0.07, -1.75, 2.55, s * 1.215, white); for (let i = 0; i < 10; i++) box(P, 0.08, 2.7, 0.04, -6.3 + i * 1.0, 2.55, s * 1.25, 0xd5d2cb); box(P, 9.5, 0.45, 0.075, -1.75, 1.55, s * 1.216, o.stripe || cab); box(P, 9.5, 0.1, 0.08, -1.75, 3.95, s * 1.22, 0xb9b6ae); }
    box(P, 0.08, 2.7, 2.5, 3.0, 2.55, 0, white); box(P, 0.12, 0.2, 2.5, -6.55, 1.22, 0, 0x2b3035);
    box(P, 0.3, 0.15, 2.4, -6.7, 0.72, 0, 0xb9bec3);   // rear under-run bar
    // cab: body, windscreen, side glass, roof deflector, grille, bumper
    box(L, 2.5, 2.1, 2.5, 5.1, 1.95, 0, cab); box(L, 2.5, 0.75, 2.45, 5.0, 3.35, 0, cab); box(L, 0.15, 0.5, 2.0, 3.8, 3.3, 0, cab);
    box(L, 2.4, 0.55, 2.6, 5.2, 0.9, 0, 0x2b3035); box(L, 0.2, 0.3, 2.6, 6.45, 0.65, 0, 0x2b3035);
    box(L, 0.1, 0.7, 1.9, 6.33, 1.45, 0, 0x15181b); box(L, 0.08, 0.5, 1.8, 6.34, 1.45, 0, 0x6d757b);
    box(L, 0.15, 0.25, 0.8, 4.9, 4.0, 0, 0xe9ecef); box(L, 0.15, 0.22, 2.0, 4.1, 4.0, 0, 0xe9ecef);
    box(L, 1.3, 0.4, 0.1, 4.1, 3.7, 0, 0xe9ecef);
    for (const s of [-1, 1]) { box(L, 0.1, 0.06, 0.3, 6.1, 0.9, s * 1.0, 0x9aa3aa); box(L, 0.25, 0.9, 0.12, 6.0, 2.2, s * 1.4, 0x15181b); cyl(L, 0.045, 0.045, 1.2, 4.2, 2.2, s * 1.55, 0x2b3035, 0, 0, 8); box(L, 0.4, 0.2, 0.03, 6.25, 1.0, s * 0.8, 0xe9e9e9); }
    for (const s of [-1, 1]) cyl(L, 0.07, 0.07, 1.9, 3.6, 2.9, s * 1.05, 0xaeb6bd, 0, 0, 8);   // exhaust stacks
    const GL = []; box(GL, 0.06, 1.1, 2.1, 6.33, 2.6, 0, 0x1a2733); for (const s of [-1, 1]) box(GL, 1.25, 0.8, 0.06, 5.3, 2.6, s * 1.255, 0x1a2733);
    // wheels: steer axle under the cab, drive tandem, trailer tandem
    const wg = new THREE.CylinderGeometry(0.52, 0.52, 0.42, 20).rotateX(Math.PI / 2), hg = new THREE.CylinderGeometry(0.26, 0.26, 0.45, 12).rotateX(Math.PI / 2);
    const hubMat = new THREE.MeshStandardMaterial({ color: 0xb9bec3, roughness: 0.3, metalness: 0.9 });
    const addWheel = (x, z, steer) => { const w = new THREE.Group(); const t = new THREE.Mesh(wg, MATS.tyre), h = new THREE.Mesh(hg, hubMat); t.castShadow = true; w.add(t, h); const piv = new THREE.Group(); piv.position.set(x, 0.52, z); piv.add(w); g.add(piv); T.wheels.push(w); if (steer) T.steer.push(piv); };
    for (const s of [-1, 1]) { addWheel(5.2, s * 1.15, true); addWheel(3.0, s * 1.15); addWheel(2.1, s * 1.15); addWheel(-4.7, s * 1.15); addWheel(-3.45, s * 1.15); box(L, 0.9, 0.08, 0.3, 3.0, 0.98, s * 1.35, 0x2b3035); box(L, 1.6, 0.08, 0.3, -4.1, 0.98, s * 1.35, 0x2b3035); }
    for (const s of [-1, 1]) box(L, 0.04, 0.4, 0.45, -3.9, 0.5, s * 1.1, 0x15181b);   // mud flaps
    g.add(merged(L, MATS.paint), merged(P, MATS.matte), merged(GL, MATS.glass, false));
    // trailer roof (cut-away while docked)
    const rm = new THREE.MeshStandardMaterial({ color: 0xf1efe9, roughness: 0.6, transparent: true, opacity: 1 }); const roof = new THREE.Mesh(new THREE.BoxGeometry(9.5, 0.1, 2.5), rm); roof.position.set(-1.75, 3.95, 0); roof.castShadow = true; g.add(roof); T.roof = roof;
    // logo on both sides of the trailer
    const lt = logoTex(o.logo || "FREIGHT", "#" + new THREE.Color(o.logoBg || white).getHexString(), "#" + new THREE.Color(o.logoFg || cab).getHexString());
    for (const s of [-1, 1]) { const m = new THREE.Mesh(new THREE.PlaneGeometry(5.6, 1.4), new THREE.MeshStandardMaterial({ map: lt, roughness: 0.5 })); m.position.set(-1.7, 2.85, s * 1.27); m.rotation.y = s > 0 ? 0 : Math.PI; g.add(m); }
    // rear doors that swing flat against the sides
    for (const s of [-1, 1]) { const piv = new THREE.Group(); piv.position.set(-6.5, 2.55, s * 1.24); const dm = new THREE.Mesh(new THREE.BoxGeometry(0.07, 2.7, 1.2), new THREE.MeshStandardMaterial({ color: 0xdedbd4, roughness: 0.6 })); dm.position.set(0, 0, -s * 0.6); dm.castShadow = true; piv.add(dm); g.add(piv); T.doors.push({ piv, s }); }
    // lights: head, tail/brake, reverse
    const mk = (c) => new THREE.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: 0.05, roughness: 0.3 });
    const head = mk(0xfff4cf), brake = mk(0xe0231a), rev = mk(0xf5f5f5), amber = mk(0xffa21a);
    for (const s of [-1, 1]) {
      const h = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.22, 0.4), head); h.position.set(6.34, 1.05, s * 0.85); g.add(h);
      const b = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.22, 0.22), brake); b.position.set(-6.7, 1.0, s * 1.05); g.add(b);
      const r = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.14, 0.2), rev); r.position.set(-6.7, 1.0, s * 0.72); g.add(r);
    }
    const beacon = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.14, 0.3), amber); beacon.position.set(4.9, 4.2, 0); g.add(beacon);
    T.lights = { head, brake, rev, amber };
    g.add(blob(13.6, 3.6));
    g.traverse((m) => { if (m.isMesh && m !== roof) m.receiveShadow = true; });
    T.setLights = (a) => { head.emissiveIntensity = a.head ? 1.6 : 0.05; brake.emissiveIntensity = a.brake ? 2.2 : (a.tail ? 0.7 : 0.05); rev.emissiveIntensity = a.rev ? 2.5 : 0.05; amber.emissiveIntensity = a.amber ? 2.2 : 0.05; };
    T.setDoors = (u) => { T.doors.forEach((d) => { d.piv.rotation.y = d.s * -u * Math.PI * 0.97; }); };
    T.setRoof = (a) => { rm.opacity = a; roof.visible = a > 0.02; };
    return T;
  }

  /* ---------- forklift: counterbalance truck with a driver, forward is +x ---------- */
  function buildForklift(o) {
    const g = new THREE.Group(), F2 = { group: g, lift: null, carried: null, wheels: [], len: 3.2 }, body = o.color || 0xe5a62a;
    const L = [];
    box(L, 1.9, 0.5, 1.15, -0.25, 0.55, 0, body); box(L, 0.8, 0.8, 1.15, -0.95, 1.0, 0, 0x2b3035); box(L, 0.9, 0.2, 1.1, 0.2, 0.92, 0, 0x2b3035);
    box(L, 0.55, 0.12, 0.55, -0.1, 0.98, 0, 0x15181b); box(L, 0.1, 0.55, 0.5, -0.4, 1.25, 0, 0x15181b);
    box(L, 0.08, 0.9, 0.08, 0.35, 1.5, 0.5, 0x2b3035); box(L, 0.08, 0.9, 0.08, 0.35, 1.5, -0.5, 0x2b3035); box(L, 0.08, 1.2, 0.08, -0.55, 1.55, 0.5, 0x2b3035); box(L, 0.08, 1.2, 0.08, -0.55, 1.55, -0.5, 0x2b3035);
    box(L, 1.15, 0.06, 1.15, -0.1, 2.15, 0, 0x2b3035);
    cyl(L, 0.12, 0.12, 0.08, 0.6, 1.2, 0, 0x15181b, 0, 0, 12);
    box(L, 0.1, 1.9, 0.12, 1.2, 1.1, 0.35, 0x59626a); box(L, 0.1, 1.9, 0.12, 1.2, 1.1, -0.35, 0x59626a); box(L, 0.12, 0.1, 0.8, 1.2, 2.0, 0, 0x59626a);
    box(L, 0.3, 0.2, 1.1, 0.95, 0.35, 0, 0x2b3035);
    g.add(merged(L, MATS.paint));
    const wg = new THREE.CylinderGeometry(0.3, 0.3, 0.28, 16).rotateX(Math.PI / 2), wg2 = new THREE.CylinderGeometry(0.24, 0.24, 0.22, 14).rotateX(Math.PI / 2);
    for (const s of [-1, 1]) { const a = new THREE.Mesh(wg, MATS.tyre); a.position.set(0.8, 0.3, s * 0.58); a.castShadow = true; g.add(a); F2.wheels.push(a); const b = new THREE.Mesh(wg2, MATS.tyre); b.position.set(-1.0, 0.24, s * 0.45); b.castShadow = true; g.add(b); F2.wheels.push(b); }
    const lift = new THREE.Group(); lift.position.set(1.28, 0.05, 0); g.add(lift); F2.lift = lift;
    const FL = []; box(FL, 0.1, 0.7, 1.0, 0, 0.5, 0, 0x59626a); box(FL, 1.2, 0.07, 0.14, 0.65, 0.05, 0.3, 0x3a4046); box(FL, 1.2, 0.07, 0.14, 0.65, 0.05, -0.3, 0x3a4046);
    lift.add(merged(FL, MATS.metal));
    const bc = new THREE.MeshStandardMaterial({ color: 0xff9b1a, emissive: 0xff9b1a, emissiveIntensity: 0.05 }); const bm = new THREE.Mesh(new THREE.SphereGeometry(0.1, 10, 8), bc); bm.position.set(-0.55, 2.28, 0); g.add(bm); F2.beacon = bc;
    // driver
    const dr = new THREE.Group(), vest = o.vest || 0xf08c28;
    const tl = []; cyl(tl, 0.19, 0.16, 0.6, 0, 0.55, 0, vest, 0, 0, 10); box(tl, 0.5, 0.22, 0.3, 0.1, 0.18, 0, 0x2a3a52); box(tl, 0.14, 0.4, 0.14, 0.3, 0.05, 0.12, 0x2a3a52); box(tl, 0.14, 0.4, 0.14, 0.3, 0.05, -0.12, 0x2a3a52);
    box(tl, 0.14, 0.5, 0.14, 0.22, 0.6, 0.27, vest); box(tl, 0.14, 0.5, 0.14, 0.22, 0.6, -0.27, vest);
    dr.add(merged(tl, MATS.matte)); const hd = new THREE.Mesh(new THREE.SphereGeometry(0.15, 12, 10), new THREE.MeshStandardMaterial({ color: 0xd9a77a, roughness: 0.7 })); hd.position.y = 1.0; dr.add(hd);
    const ht = new THREE.Mesh(new THREE.SphereGeometry(0.17, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2), new THREE.MeshStandardMaterial({ color: 0xf2f2f2, roughness: 0.5 })); ht.position.y = 1.05; dr.add(ht);
    dr.position.set(-0.1, 0.85, 0); g.add(dr);
    g.add(blob(3.6, 1.8));
    F2.beaconOn = (on) => { bc.emissiveIntensity = on ? 2.2 : 0.05; };
    F2.setLift = (y) => { lift.position.y = 0.05 + y; };
    if (o.palletGeo) { const p = new THREE.Mesh(o.palletGeo, o.palletMat); p.position.set(0.65, 0, 0); p.visible = false; p.castShadow = true; lift.add(p); F2.carried = p; }
    return F2;
  }

  /* ---------- a person who walks: legs and arms swing ---------- */
  function buildWalker(o) {
    const g = new THREE.Group(), col = o.vest || 0xe5b83a, W = { group: g, legs: [], arms: [] };
    const tl = []; cyl(tl, 0.2, 0.17, 0.62, 0, 1.15, 0, o.shirt || 0xf0f0f0, 0, 0, 10); box(tl, 0.44, 0.52, 0.3, 0, 1.2, 0, col); box(tl, 0.42, 0.1, 0.26, 0, 1.52, 0, 0xe8d24a);
    g.add(merged(tl, MATS.matte));
    for (const s of [-1, 1]) {
      const lg = new THREE.Group(); lg.position.set(0, 0.85, s * 0.1); const lm = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.07, 0.85, 8), new THREE.MeshStandardMaterial({ color: 0x2a3a52, roughness: 0.8 })); lm.position.y = -0.42; lm.castShadow = true; lg.add(lm); g.add(lg); W.legs.push(lg);
      const ag = new THREE.Group(); ag.position.set(0, 1.42, s * 0.27); const am = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.055, 0.6, 8), new THREE.MeshStandardMaterial({ color: o.shirt || 0xf0f0f0, roughness: 0.8 })); am.position.y = -0.28; am.castShadow = true; ag.add(am); g.add(ag); W.arms.push(ag);
    }
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.15, 12, 10), new THREE.MeshStandardMaterial({ color: 0xd9a77a, roughness: 0.7 })); head.position.y = 1.72; g.add(head);
    const hat = new THREE.Mesh(new THREE.SphereGeometry(0.17, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2), new THREE.MeshStandardMaterial({ color: o.hat || 0xf2f2f2, roughness: 0.5 })); hat.position.y = 1.77; g.add(hat);
    g.add(blob(0.9, 0.9));
    return W;
  }
  /* a person at a workstation: arms move while the station runs (W.active 0..1) */
  F.workers = [];
  F.addWorker = function (o) {
    const W = buildWalker(o); W.active = 1; W.ph = o.phase || Math.random() * 6; W.scale = o.scale || 1.12; W.group.scale.setScalar(W.scale); W.group.position.set(o.x, 0, o.z); W.group.rotation.y = o.rot || 0;
    scene.add(W.group); F.workers.push(W); return W;
  };
  F.removeWorker = function (W) { scene.remove(W.group); F.workers.splice(F.workers.indexOf(W), 1); };
  function updWorker(W, dt) {
    W.ph += dt * (2.6 + W.active * 2.2); const a = W.active, sw = Math.sin(W.ph), sw2 = Math.sin(W.ph * 0.5 + 1);
    W.arms[0].rotation.z = -0.9 * a + sw * 0.35 * a; W.arms[1].rotation.z = -0.9 * a - sw * 0.35 * a + sw2 * 0.1;
    W.legs[0].rotation.z = 0; W.legs[1].rotation.z = 0; W.group.position.y = Math.abs(sw) * 0.02 * a;
  }
  F.addWalker = function (o) { // o: {pts:[[x,z],...] ping-pong route, speed, vest, shirt, delay}
    const W = buildWalker(o); W.pts = o.pts.map((p) => new THREE.Vector3(p[0], 0, p[1])); W.curve = new THREE.CatmullRomCurve3(W.pts, false, "centripetal"); W.L = W.curve.getLength(); W.u = (o.phase || 0); W.dir = 1; W.speed = o.speed || 1.15; W.wait = 0; W.ph = 0;
    scene.add(W.group); F.walkers.push(W); updWalker(W, 0); return W;
  };
  function updWalker(W, dt) {
    if (!F.motion) { W.legs.forEach((l) => { l.rotation.z = 0; }); W.arms.forEach((a) => { a.rotation.z = 0; }); return; }
    if (W.wait > 0) { W.wait -= dt; W.legs.forEach((l) => { l.rotation.z *= 0.85; }); W.arms.forEach((a) => { a.rotation.z *= 0.85; }); return; }
    W.u += W.dir * W.speed * dt / W.L; if (W.u >= 1) { W.u = 1; W.dir = -1; W.wait = 2.5; } else if (W.u <= 0) { W.u = 0; W.dir = 1; W.wait = 2.5; }
    const p = W.curve.getPointAt(W.u), t = W.curve.getTangentAt(W.u).multiplyScalar(W.dir); W.group.position.set(p.x, 0, p.z);
    W.group.rotation.y = LERPA(W.group.rotation.y, Math.atan2(-t.z, t.x) + Math.PI / 2 * 0 + 0, Math.min(1, dt * 6)); W.ph += dt * W.speed * 5.2;
    W.legs[0].rotation.z = Math.sin(W.ph) * 0.55; W.legs[1].rotation.z = -Math.sin(W.ph) * 0.55; W.arms[0].rotation.z = -Math.sin(W.ph) * 0.45; W.arms[1].rotation.z = Math.sin(W.ph) * 0.45;
    W.group.position.y = Math.abs(Math.sin(W.ph)) * 0.025;
  }

  /* ---------- sequencer: a list of steps one actor plays through ---------- */
  function seq(actor) { return { a: actor, steps: [], i: 0, t: 0, done: true, cur: null }; }
  const S_ = {
    start(q) { q.i = -1; q.done = false; S_.next(q); },
    next(q) { q.i++; if (q.i >= q.steps.length) { q.done = true; q.cur = null; return; } q.cur = q.steps[q.i]; q.t = 0; const s = q.cur; if (s.k === "move") { const pts = typeof s.pts === "function" ? s.pts() : s.pts; s.curve = new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(p[0], 0, p[1])), false, "centripetal"); s.L = Math.max(0.01, s.curve.getLength()); s.dur = s.L / s.sp * (s.ease === false ? 1 : 1.25); s.last = 0; } if (s.k === "call") { s.fn(); } if (s.init) s.init(); },
    run(q, dt) {
      let guard = 0;
      while (!q.done && dt >= 0 && guard++ < 8) {
        const s = q.cur, a = q.a;
        if (s.k === "call") { S_.next(q); continue; }
        if (s.k === "until") { if (s.fn()) { S_.next(q); continue; } return; }
        if (s.k === "wait") { q.t += dt; if (q.t < s.dur) return; dt = q.t - s.dur; S_.next(q); continue; }
        if (s.k === "anim") { q.t += dt; const u = Math.min(1, q.t / s.dur); s.fn(EASE(u)); if (u < 1) return; dt = q.t - s.dur; S_.next(q); continue; }
        if (s.k === "turn") { q.t += dt; const u = Math.min(1, q.t / s.dur); if (s.h0 == null) s.h0 = a.heading; a.setHeading(LERPA(s.h0, s.to, EASE(u))); if (u < 1) return; dt = q.t - s.dur; s.h0 = null; S_.next(q); continue; }
        if (s.k === "move") {
          q.t += dt; const u = Math.min(1, q.t / s.dur), e = s.ease === false ? u : EASE(u), p = s.curve.getPointAt(e), tg = s.curve.getTangentAt(e);
          const dist = (e - s.last) * s.L; s.last = e; let h = Math.atan2(-tg.z, tg.x); if (s.rev) h += Math.PI;
          if (!a.started) { a.heading = h; a.started = true; }
          const prev = a.heading; a.heading = LERPA(a.heading, h, Math.min(1, (dt || 0.016) * (a.turnRate || 6) + 0.0001)); if (u >= 1 && s.snap) a.heading = h;
          a.setPose(p.x, p.z, a.heading); a.rolled(dist * (s.rev ? -1 : 1), (a.heading - prev), Math.abs(dist), dt, !!s.rev);
          if (u < 1) return; dt = q.t - s.dur; S_.next(q); continue;
        }
        S_.next(q);
      }
    }
  };
  const mv = (pts, sp, rev, extra) => Object.assign({ k: "move", pts, sp, rev: !!rev }, extra || {});
  const wt = (dur) => ({ k: "wait", dur });
  const an = (dur, fn) => ({ k: "anim", dur, fn });
  const cl = (fn) => ({ k: "call", fn });
  const un = (fn) => ({ k: "until", fn });
  const tn = (to, dur) => ({ k: "turn", to, dur });

  /* ---------- actor wrappers ---------- */
  function truckActor(T, y) {
    const a = { T, heading: Math.PI, started: false, turnRate: 4, y: y, steerAng: 0 };
    a.setHeading = (h) => { a.heading = h; T.group.rotation.y = h; };
    a.setPose = (x, z, h) => { T.group.position.set(x, y, z); T.group.rotation.y = h; };
    a.rolled = (d, dh, ad, dt, rev) => { T.wheels.forEach((w) => { w.rotation.z -= d / 0.52; }); const st = Math.max(-0.55, Math.min(0.55, (dt > 0 ? dh / Math.max(0.0001, ad) : 0) * 5.5)); a.steerAng += ((rev ? -st : -st) - a.steerAng) * 0.2; T.steer.forEach((p) => { p.rotation.y = a.steerAng; }); };
    return a;
  }
  function forkActor(K) {
    const a = { K, heading: 0, started: false, turnRate: 7 };
    a.setHeading = (h) => { a.heading = h; K.group.rotation.y = h; };
    a.setPose = (x, z, h) => { K.group.position.set(x, 0, z); K.group.rotation.y = h; };
    a.rolled = (d) => { K.wheels.forEach((w) => { w.rotation.z -= d / 0.3; }); };
    return a;
  }

  /* ---------- a dock: door, seals, leveler, truck, forklift, a visit script ---------- */
  F.addDock = function (c) {
    // c: {name, wallX, zd, k, mode:'unload'|'load', cab, logo, logoBg, logoFg, palletGeo, palletMat, trips, target:[x,z], park:[x,z], doorH, yardFrom}
    const D = { c, name: c.name, state: "idle", visits: 0, skipped: 0, queued: 0, onState: null }, zd = c.zd, k = c.k, trips = c.trips || 3, rear = c.wallX - 0.12;
    const doorH = c.doorH || 4.3;
    // roller door, seals, leveler, yard bay markings
    const dg = new THREE.Group(); dg.position.set(c.wallX + 0.55, doorH, zd);
    if (c.bare) dg.visible = false;
    const dt = (() => { const cv = document.createElement("canvas"); cv.width = 64; cv.height = 256; const g = cv.getContext("2d"); g.fillStyle = "#c9ced2"; g.fillRect(0, 0, 64, 256); g.fillStyle = "#8d949a"; for (let i = 0; i < 16; i++) g.fillRect(0, i * 16, 64, 2); const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; return t; })();
    const dm = new THREE.Mesh(new THREE.BoxGeometry(0.08, doorH, 5), new THREE.MeshStandardMaterial({ map: dt, roughness: 0.5, metalness: 0.4 })); dm.position.y = -doorH / 2; dm.castShadow = true; dg.add(dm); scene.add(dg); D.door = dg; D.doorMesh = dm;
    const SL = []; box(SL, 0.5, 4.5, 0.3, c.wallX - 0.2, 2.25, zd - 2.65, 0x1d2126); box(SL, 0.5, 4.5, 0.3, c.wallX - 0.2, 2.25, zd + 2.65, 0x1d2126); box(SL, 0.5, 0.3, 5.6, c.wallX - 0.2, 4.5, zd, 0x1d2126);
    box(SL, 0.9, 0.12, 2.9, c.wallX - 0.45, 0.01, zd, 0x7a838a); box(SL, 0.9, 0.02, 0.1, c.wallX - 0.45, 0.075, zd - 1.4, 0xe5b83a); box(SL, 0.9, 0.02, 0.1, c.wallX - 0.45, 0.075, zd + 1.4, 0xe5b83a);
    box(SL, 0.2, 0.5, 0.3, c.wallX - 0.3, yardY + 0.4, zd - 1.0, 0x15181b); box(SL, 0.2, 0.5, 0.3, c.wallX - 0.3, yardY + 0.4, zd + 1.0, 0x15181b);
    // bay lines on the asphalt
    box(SL, 14, 0.02, 0.14, c.wallX - 7.4, yardY + 0.02, zd - 1.8, 0xf2f2f2); box(SL, 14, 0.02, 0.14, c.wallX - 7.4, yardY + 0.02, zd + 1.8, 0xf2f2f2);
    if (!c.bare) scene.add(merged(SL, MATS.matte));
    // vehicles
    D.T = buildTruck({ cab: c.cab, logo: c.logo, logoBg: c.logoBg, logoFg: c.logoFg, stripe: c.stripe }); D.T.group.visible = false; scene.add(D.T.group);
    D.ta = truckActor(D.T, yardY); D.ta.setPose(0, 0, Math.PI);
    D.K = buildForklift({ palletGeo: c.palletGeo, palletMat: c.palletMat, color: c.fkColor, vest: c.vest }); scene.add(D.K.group); D.ka = forkActor(D.K);
    D.parkAt = c.park; D.ka.started = true; D.ka.setPose(c.park[0], c.park[1], c.parkHeading != null ? c.parkHeading : Math.PI * 0.5); D.ka.heading = c.parkHeading != null ? c.parkHeading : Math.PI * 0.5;
    // pallets riding in the trailer (children of the truck)
    D.slots = []; const xc = rear - 6.5; D.n = trips;
    for (let i = 0; i < trips; i++) { const m = new THREE.Mesh(c.palletGeo, c.palletMat); m.castShadow = true; D.T.group.add(m); D.slots.push({ m, xw: 0 }); }
    const layout = () => D.slots.forEach((z, i) => { z.xw = c.wallX - 1.3 - 1.35 * (c.mode === "unload" ? i : (D.n - 1 - i)); z.m.position.set(xc - z.xw, 1.26, 0); });
    D.truckSeq = seq(D.ta); D.forkSeq = seq(D.ka);
    const rx = rear - 6.5, atDock = [rx, zd];
    const sh = c.wallX + 38.6, SX = (x) => x + sh;                  // the yard layout below is drawn for a wall face at x = -38.6
    const la = SX(k < 0 ? -67.2 : -61.2), dl = SX(k < 0 ? -61.2 : -67.2);     // right-hand traffic on the yard road
    const arrive = [[la, zd + k * 34], [la, zd + k * 9], [la - 0.8, zd - k * 3], [la - 5, zd - k * 8.2], [SX(-71), zd - k * 9.5], [SX(-78), zd - k * 9.5]];
    const reverse = [[SX(-78), zd - k * 9.5], [SX(-66), zd - k * 9.0], [SX(-57), zd - k * 5.0], [SX(-52), zd - k * 1.4], [rx - 4, zd], atDock];
    const departPts = [atDock, [SX(-52), zd], [dl + 5, zd + k * 1.2], [dl + 0.8, zd + k * 6], [dl, zd + k * 14], [dl, zd + k * 26], [dl, zd + k * 40]];
    const tx = c.target[0], tz = c.target[1], X = (x, z) => [x, z];
    const doorOpen = (u) => { dg.position.y = doorH + 0.0; dm.scale.y = Math.max(0.02, 1 - u * 0.97); dm.position.y = -dm.scale.y * doorH / 2; };
    D.doorOpen = doorOpen; doorOpen(0);
    const ts = () => F.ts;
    // forklift script for one visit
    function buildFork() {
      const q = D.forkSeq; q.steps = []; const s = q.steps, K = D.K, ka = D.ka, outX = c.wallX + 3.0;
      s.push(cl(() => { K.beaconOn(true); }));
      for (let i = 0; i < D.n; i++) {
        const sl = D.slots[i], pxw = sl.xw;
        if (c.mode === "unload") {
          s.push(mv(() => [[ka.K.group.position.x, ka.K.group.position.z], [outX + 2.5, zd + (ka.K.group.position.z - zd) * 0.25], [outX, zd], [pxw + 2.2, zd], [pxw + 1.9, zd]], 4.2, false, { ease: i === 0 ? true : true }));
          s.push(an(0.45, (u) => K.setLift(0.22 * u)));
          s.push(cl(() => { sl.m.visible = false; K.carried.visible = true; K.carried.scale.setScalar(1); }));
          s.push(mv(() => [[pxw + 1.9, zd], [pxw + 3.2, zd], [outX + 0.5, zd]], 3.0, true));
          s.push(tn(0, 0.7));
          s.push(mv(() => [[outX + 0.5, zd], [outX + 1.5, zd], [tx - 2.2, zd], [tx - 1.9, zd]], 4.0, false));
          s.push(an(0.45, (u) => K.setLift(0.22 * (1 - u))));
          s.push(an(0.5, (u) => { K.carried.scale.setScalar(Math.max(0.02, 1 - u)); }));
          s.push(cl(() => { K.carried.visible = false; }));
          s.push(mv(() => [[tx - 1.9, zd], [tx - 3.0, zd], [outX + 0.5, zd]], 3.0, true));
          s.push(tn(Math.PI, 0.7));
        } else {
          s.push(mv(() => [[ka.K.group.position.x, ka.K.group.position.z], [outX + 1, zd + (ka.K.group.position.z - zd) * 0.3], [tx - 3.2, zd], [tx - 2.2, zd], [tx - 1.9, zd]], 4.2, false));
          s.push(cl(() => { K.carried.visible = true; K.carried.scale.setScalar(0.02); }));
          s.push(an(0.45, (u) => { K.setLift(0.22 * u); K.carried.scale.setScalar(Math.max(0.02, u)); }));
          s.push(mv(() => [[tx - 1.9, zd], [tx - 3.5, zd], [outX + 0.5, zd]], 3.0, true));
          s.push(tn(Math.PI, 0.7));
          s.push(mv(() => [[outX + 0.5, zd], [outX - 1, zd], [pxw + 2.2, zd], [pxw + 1.9, zd]], 4.0, false));
          s.push(an(0.45, (u) => K.setLift(0.22 * (1 - u))));
          s.push(cl(() => { K.carried.visible = false; sl.m.visible = true; }));
          s.push(mv(() => [[pxw + 1.9, zd], [pxw + 3.2, zd], [outX + 1.0, zd]], 3.0, true));
          s.push(tn(0, 0.7));
        }
      }
      s.push(cl(() => { K.beaconOn(false); }));
      s.push(mv(() => [[ka.K.group.position.x, ka.K.group.position.z], [outX + 1.5, zd + (D.parkAt[1] - zd) * 0.4], [D.parkAt[0], D.parkAt[1]]], 4.2, false, { snap: true }));
      s.push(tn(c.parkHeading != null ? c.parkHeading : Math.PI * 0.5, 0.6));
      s.push(cl(() => { D.forkDone = true; }));
    }
    // truck script for one visit
    function buildTruckSeq() {
      const q = D.truckSeq; q.steps = []; const s = q.steps, T = D.T, ta = D.ta;
      s.push(cl(() => { T.group.visible = true; ta.started = false; T.setRoof(1); T.setDoors(0); doorOpen(0); T.setLights({ head: true, tail: true, amber: false }); layout(); D.slots.forEach((z, i) => { z.m.visible = c.mode === "unload" && i < D.n; }); D.forkDone = false; setSt("arriving"); }));
      s.push(mv(arrive, 11, false, { snap: false }));
      s.push(cl(() => { T.setLights({ head: true, brake: true, amber: true }); setSt("reversing"); }));
      s.push(wt(0.7));
      s.push(cl(() => { T.setLights({ head: false, tail: true, rev: true, amber: true }); }));
      s.push(mv(reverse, 3.8, true, { snap: true }));
      s.push(tn(Math.PI, 0.35));
      s.push(cl(() => { T.setLights({ brake: true, amber: false }); setSt("opening"); }));
      s.push(wt(0.5));
      s.push(an(1.2, (u) => { T.setDoors(u); T.setRoof(1 - 0.82 * u); }));
      s.push(an(1.6, (u) => { doorOpen(u); }));
      s.push(cl(() => { setSt(c.mode === "unload" ? "unloading" : "loading"); buildFork(); S_.start(D.forkSeq); }));
      s.push(un(() => D.forkDone));
      s.push(cl(() => { setSt("closing"); }));
      s.push(an(1.4, (u) => { doorOpen(1 - u); }));
      s.push(an(1.1, (u) => { T.setDoors(1 - u); T.setRoof(0.18 + 0.82 * u); }));
      s.push(cl(() => { T.setLights({ head: true, tail: true, amber: false }); setSt("leaving"); ta.started = false; }));
      s.push(wt(0.4));
      s.push(mv(departPts, 9.0, false, { snap: false }));
      s.push(cl(() => { T.group.visible = false; D.visits++; setSt("idle"); }));
    }
    function setSt(st) { D.state = st; if (D.onState) D.onState(D, st); }
    // park a truck at the dock with everything open (used when motion is off)
    D.showStatic = function () {
      if (D.state !== "idle") return; D.truckSeq.done = true; D.forkSeq.done = true; const T = D.T; T.group.visible = true; D.ta.setPose(rx, zd, Math.PI); T.setRoof(0.18); T.setDoors(1); doorOpen(1); T.setLights({ tail: true });
      D.n = trips; layout(); D.slots.forEach((z, i) => { z.m.visible = c.mode === "unload" ? i > 0 : i < trips - 1; }); D.static = true;
    };
    D.hideStatic = function () { if (!D.static) return; D.static = false; D.T.group.visible = false; D.T.setRoof(1); D.T.setDoors(0); doorOpen(0); };
    D.busy = () => D.state !== "idle";
    const YARD_BUSY = { arriving: 1, reversing: 1, leaving: 1 };
    const blocked = () => F.docks.some((o) => o !== D && YARD_BUSY[o.state]);       // two trucks never manoeuvre in the yard together
    D.request = function (n) { if (D.busy() || !F.motion || D.pending) { D.skipped++; return false; } if (blocked()) { D.pending = n || trips; return true; } return D.start(n); };
    D.start = function (n) { D.hideStatic(); D.n = Math.max(1, Math.min(trips, n || trips)); buildTruckSeq(); S_.start(D.truckSeq); return true; };
    D.update = function (dt) { if (!F.motion) return; if (D.pending && !D.busy() && !blocked()) { const n = D.pending; D.pending = 0; D.start(n); } S_.run(D.truckSeq, dt); S_.run(D.forkSeq, dt); if (D.K.beaconOn && D.forkSeq && !D.forkSeq.done) { D.K.beacon.emissiveIntensity = Math.sin(performance.now() / 120) > 0 ? 2.4 : 0.2; } };
    F.docks.push(D); return D;
  };

  /* asphalt road with two lanes, lamp posts, for a wall face at wallX; zMin..zMax is the length of road */
  F.addRoad = function (o) {
    const sh = o.wallX + 38.6, y = yardY + 0.02, R = [], Lp = [];
    for (let z = o.zMin; z < o.zMax; z += 5) box(R, 0.16, 0.02, 2.4, -64.2 + sh, y, z, 0xf2f2f2);
    box(R, 0.2, 0.02, o.zMax - o.zMin, -58.2 + sh, y, (o.zMin + o.zMax) / 2, 0xe5b83a); box(R, 0.2, 0.02, o.zMax - o.zMin, -70.2 + sh, y, (o.zMin + o.zMax) / 2, 0xe5b83a);
    scene.add(merged(R, MATS.matte, false));
    (o.lamps || []).forEach((z) => { box(Lp, 0.2, 9, 0.2, -52 + sh, 4.5 + yardY, z, 0x59626a); box(Lp, 1.6, 0.18, 0.5, -51.2 + sh, 9 + yardY, z, 0x59626a); box(Lp, 1.2, 0.08, 0.35, -51.2 + sh, 8.88 + yardY, z, 0xfff1c9); });
    if (Lp.length) scene.add(merged(Lp, MATS.metal));
    const cols = [0x2f5d8c, 0xb5472f, 0x4e7d57, 0xc9a13a], C = [];
    (o.containers || []).forEach((p, i) => { const c = cols[i % 4]; box(C, 6.1, 2.6, 2.44, p[0], 1.3 + yardY, p[1], c); for (let r = 0; r < 12; r++) box(C, 0.06, 2.5, 2.5, p[0] - 3 + r * 0.55, 1.3 + yardY, p[1], (c >> 1) & 0x7f7f7f); if (p[2]) box(C, 6.1, 2.6, 2.44, p[0], 3.9 + yardY, p[1], cols[(i + 1) % 4]); });
    if (C.length) scene.add(merged(C, MATS.matte));
  };
  /* a forklift that carries one pallet from A to B on request, then goes home */
  F.haulers = [];
  F.addHauler = function (o) {
    const K = buildForklift({ palletGeo: o.palletGeo, palletMat: o.palletMat, color: o.color, vest: o.vest }), a = forkActor(K), q = seq(a), H = { K, a, q, home: o.home, busy: false };
    a.started = true; a.setPose(o.home[0], o.home[1], o.heading || 0); a.heading = o.heading || 0; scene.add(K.group);
    const face = (p, t) => Math.atan2(-(t[1] - p[1]), t[0] - p[0]);
    H.haul = function (from, to, geo, done) {
      if (H.busy || !F.motion) return false; H.busy = true; const st = q.steps = [], cur = () => [K.group.position.x, K.group.position.z];
      const un = (p, t, back) => { const d = Math.hypot(t[0] - p[0], t[1] - p[1]) || 1; return [t[0] - (t[0] - p[0]) / d * back, t[1] - (t[1] - p[1]) / d * back]; };
      st.push(cl(() => { K.beaconOn(true); K.carried.geometry = geo; K.carried.visible = false; }));
      st.push({ k: "turn", to: 0, dur: 0.5, init() { this.to = face(cur(), from); this.h0 = null; } });
      st.push(mv(() => { const c = cur(); return [c, un(c, from, 1.9)]; }, 4.2, false, { snap: true }));
      st.push(an(0.4, (u) => { K.setLift(0.22 * u); K.carried.visible = true; K.carried.scale.setScalar(Math.max(0.05, u)); }));
      st.push({ k: "turn", to: 0, dur: 0.6, init() { this.to = face(from, to); this.h0 = null; } });
      st.push(mv(() => { const p = un(cur(), from, -0.0); return [cur(), un(from, to, 1.9)]; }, 3.6, false, { snap: true }));
      st.push(an(0.4, (u) => { K.setLift(0.22 * (1 - u)); }));
      st.push(an(0.4, (u) => { K.carried.scale.setScalar(Math.max(0.02, 1 - u)); }));
      st.push(cl(() => { K.carried.visible = false; K.beaconOn(false); }));
      st.push(mv(() => [cur(), [cur()[0] + (H.home[0] - cur()[0]) * 0.5, cur()[1] + (H.home[1] - cur()[1]) * 0.5], H.home], 4.2, false, { snap: true }));
      st.push(cl(() => { H.busy = false; if (done) done(); }));
      S_.start(q); return true;
    };
    F.haulers.push(H); return H;
  };
  /* helpers other scenes can reuse */
  F.matte = MATS.matte;
  F.palletGeo = function (kind) {
    const L = []; box(L, 1.2, 0.14, 1.0, 0, 0.07, 0, 0xb08a55); box(L, 1.2, 0.03, 0.12, 0, 0.155, -0.4, 0x8a6a3e); box(L, 1.2, 0.03, 0.12, 0, 0.155, 0.4, 0x8a6a3e);
    if (kind === "tube") { for (let r = 0; r < 3; r++) for (let c = 0; c < 5; c++) cyl(L, 0.055, 0.055, 1.15, -0.4 + c * 0.2, 0.28 + r * 0.115, 0, 0xaeb6bd, 0, Math.PI / 2, 10); box(L, 0.03, 0.4, 1.0, -0.3, 0.45, 0, 0x2b6cb0); box(L, 0.03, 0.4, 1.0, 0.3, 0.45, 0, 0x2b6cb0); }
    else if (kind === "parts") { box(L, 1.1, 0.5, 0.9, 0, 0.42, 0, 0x3a444c); for (let i = 0; i < 10; i++) box(L, 0.07, 0.07, 0.6, -0.45 + i * 0.1, 0.7, 0, 0xc2c9cf); }
    else { for (let r = 0; r < 2; r++) for (let c = 0; c < 2; c++) { box(L, 0.54, 0.42, 0.9, -0.28 + c * 0.56, 0.37 + r * 0.43, 0, 0xb8905a); box(L, 0.05, 0.43, 0.9, -0.28 + c * 0.56, 0.37 + r * 0.43, 0, 0xd9c28f); } }
    return mergeGeometries(L.map((q) => (q.index ? q.toNonIndexed() : q)), false);
  };
  let asphaltMat = null;
  F.addAsphalt = function (x0, x1, z0, z1) {
    if (!asphaltMat) { const cv = document.createElement("canvas"); cv.width = cv.height = 512; const g = cv.getContext("2d"); g.fillStyle = "#585d62"; g.fillRect(0, 0, 512, 512); for (let i = 0; i < 5200; i++) { const v = 60 + Math.random() * 40 | 0; g.fillStyle = "rgba(" + v + "," + v + "," + (v + 3) + ",.55)"; g.fillRect(Math.random() * 512, Math.random() * 512, 2, 2); } const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; asphaltMat = new THREE.MeshStandardMaterial({ map: t, roughness: 0.92 }); }
    const m = asphaltMat.clone(); m.map = asphaltMat.map.clone(); m.map.needsUpdate = true; m.map.repeat.set((x1 - x0) / 5.4, (z1 - z0) / 8);
    const q = new THREE.Mesh(new THREE.PlaneGeometry(x1 - x0, z1 - z0), m); q.rotation.x = -Math.PI / 2; q.position.set((x0 + x1) / 2, yardY, (z0 + z1) / 2); q.receiveShadow = true; scene.add(q); return q;
  };
  F.setMotion = function (on) { F.motion = !!on; F.docks.forEach((D) => { if (on) { D.hideStatic(); } else if (D.state === "idle") D.showStatic(); }); };
  F.update = function (dt) { const d = dt * F.ts; F.docks.forEach((D) => D.update(d)); F.walkers.forEach((W) => updWalker(W, dt)); if (F.motion) { F.workers.forEach((W) => updWorker(W, dt)); F.haulers.forEach((H) => { S_.run(H.q, dt); if (!H.q.done && H.K.beacon) H.K.beacon.emissiveIntensity = Math.sin(performance.now() / 120) > 0 ? 2.4 : 0.2; }); } };
  F.dispose = function () { };
  return F;
}
export default { create };
