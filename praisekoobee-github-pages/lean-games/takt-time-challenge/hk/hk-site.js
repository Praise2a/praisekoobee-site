/* Takt Time Challenge: the plant around the line. Calm, slightly muted, nothing in front of the line.
   Everything here is background: it never touches the simulation. */
export function buildSite(THREE, scene, mergeGeometries, createFleet, fleet, reduced) {
  const L = { matte: [], paint: [], metal: [], glow: [] };
  const C = (c) => new THREE.Color(c);
  function tint(g, c, f) { const k = C(c).multiplyScalar(f === undefined ? 0.5 : f), n = g.attributes.position.count, a = new Float32Array(n * 3); for (let i = 0; i < n; i++) { a[i * 3] = k.r; a[i * 3 + 1] = k.g; a[i * 3 + 2] = k.b; } g.setAttribute("color", new THREE.BufferAttribute(a, 3)); return g; }
  const box = (w, h, d, x, y, z, c, k, ry) => { const g = new THREE.BoxGeometry(w, h, d); if (ry) g.rotateY(ry); g.translate(x, y, z); L[k || "paint"].push(tint(g, c, k === "glow" ? 1 : undefined)); };
  const cyl = (r, h, x, y, z, c, k, rx, rz, seg) => { const g = new THREE.CylinderGeometry(r, r, h, seg || 12); if (rx) g.rotateX(rx); if (rz) g.rotateZ(rz); g.translate(x, y, z); L[k || "metal"].push(tint(g, c, k === "glow" ? 1 : undefined)); };
  const rams = [], ZB = -14.6;                                    // back wall

  /* ---- concrete: slab joints, wear, oil and tyre marks (drawn once) ---- */
  function concrete() {
    const c = document.createElement("canvas"); c.width = 1024; c.height = 512; const g = c.getContext("2d");
    g.fillStyle = "#59636a"; g.fillRect(0, 0, 1024, 512);
    let s = 7; const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
    for (let i = 0; i < 9000; i++) { g.fillStyle = `rgba(${r() > 0.5 ? 255 : 0},${r() > 0.5 ? 255 : 0},${r() > 0.5 ? 255 : 0},${r() * 0.05})`; g.fillRect(r() * 1024, r() * 512, 1 + r() * 3, 1 + r() * 3); }
    for (let i = 0; i < 34; i++) { const x = r() * 1024, y = r() * 512, rad = 20 + r() * 60; const gr = g.createRadialGradient(x, y, 0, x, y, rad); gr.addColorStop(0, `rgba(20,24,28,${0.1 + r() * 0.12})`); gr.addColorStop(1, "rgba(20,24,28,0)"); g.fillStyle = gr; g.fillRect(x - rad, y - rad, rad * 2, rad * 2); }
    g.strokeStyle = "rgba(15,18,20,.5)"; g.lineWidth = 2; for (let x = 0; x <= 1024; x += 256) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 512); g.stroke(); } for (let y = 0; y <= 512; y += 256) { g.beginPath(); g.moveTo(0, y); g.lineTo(1024, y); g.stroke(); }
    g.strokeStyle = "rgba(10,12,14,.16)"; g.lineWidth = 9; for (let i = 0; i < 7; i++) { const y = 60 + i * 62 + r() * 20; g.beginPath(); g.moveTo(0, y); g.bezierCurveTo(300, y + (r() - 0.5) * 90, 700, y + (r() - 0.5) * 90, 1024, y + (r() - 0.5) * 40); g.stroke(); }
    g.strokeStyle = "rgba(235,200,70,.55)"; g.lineWidth = 7; g.setLineDash([42, 24]); g.beginPath(); g.moveTo(0, 346); g.lineTo(1024, 346); g.stroke(); g.setLineDash([]);
    g.strokeStyle = "rgba(235,200,70,.5)"; g.lineWidth = 5; g.beginPath(); g.moveTo(0, 292); g.lineTo(1024, 292); g.moveTo(0, 400); g.lineTo(1024, 400); g.stroke();
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; return t;
  }
  const ct = concrete(); ct.repeat.set(3.5, 1);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(70, 10.6), new THREE.MeshStandardMaterial({ map: ct, roughness: 0.88, metalness: 0.02 })); floor.rotation.x = -Math.PI / 2; floor.position.set(5, 0.02, -9.9); floor.receiveShadow = true; scene.add(floor);

  /* ---- plate rack (cantilever) with steel plate ---- */
  function plateRack(x0, n) {
    for (let i = 0; i <= n; i++) { const x = x0 + i * 2.6; box(0.2, 5.4, 0.2, x, 2.7, ZB + 1.7, 0x35516b); box(0.2, 0.18, 2.2, x, 0.09, ZB + 0.9, 0x35516b); for (let a = 0; a < 3; a++) box(0.14, 0.14, 1.9, x, 1.0 + a * 1.55, ZB + 0.95, 0xd0762f); }
    for (let i = 0; i < n; i++) for (let a = 0; a < 3; a++) { const x = x0 + i * 2.6 + 1.3, h = 0.25 + ((i + a) % 3) * 0.15; for (let q = 0; q < 3; q++) box(2.2, 0.05 + h * 0.1, 0.9 - q * 0.02, x, 1.12 + a * 1.55 + 0.1 * q, ZB + 1.0, [0x8a929a, 0x7d858d, 0x9aa1a8][(i + q + a) % 3], "metal"); }
  }
  plateRack(-26, 5); plateRack(-9.5, 3);
  /* ---- pallet racking with cartons and shrink-wrapped pallets ---- */
  function palletRack(x0, bays) {
    for (let i = 0; i <= bays; i++) { const x = x0 + i * 2.7; box(0.16, 6.0, 0.9, x, 3.0, ZB + 0.8, 0x2f5d8c); }
    for (let a = 0; a < 3; a++) for (let i = 0; i < bays; i++) { const x = x0 + i * 2.7 + 1.35, y = 1.0 + a * 1.9; box(2.6, 0.16, 0.12, x, y, ZB + 0.4, 0xd0762f); box(2.6, 0.16, 0.12, x, y, ZB + 1.2, 0xd0762f); box(1.2, 0.14, 1.0, x - 0.5, y + 0.15, ZB + 0.8, 0xa98657, "matte"); box(1.2, 0.14, 1.0, x + 0.8, y + 0.15, ZB + 0.8, 0xa98657, "matte");
      if ((i + a) % 4 !== 3) { box(1.05, 0.95, 0.85, x - 0.5, y + 0.7, ZB + 0.8, [0xb99a6b, 0xc7b289, 0xaa8a5c][(i + a) % 3], "matte"); box(0.97, 0.1, 0.77, x - 0.5, y + 1.22, ZB + 0.8, 0xdde3e6, "matte"); } if ((i * 2 + a) % 5 !== 1) { box(1.05, 0.95, 0.85, x + 0.8, y + 0.7, ZB + 0.8, [0xc7b289, 0xb99a6b][(i + a) % 2], "matte"); } }
    for (let i = 0; i <= bays; i++) box(0.12, 0.9, 0.12, x0 + i * 2.7, 0.45, ZB + 1.4, 0xf1c232);
  }
  palletRack(2.5, 5);
  /* ---- background machines with guarding ---- */
  function guard(x0, x1, z0, z1) { const post = (x, z) => box(0.1, 1.2, 0.1, x, 0.6, z, 0xf1c232); const rail = (xa, za, xb, zb) => { const len = Math.hypot(xb - xa, zb - za), a = Math.atan2(zb - za, xb - xa); box(len, 0.08, 0.06, (xa + xb) / 2, 1.1, (za + zb) / 2, 0xf1c232, "paint", -a); box(len, 0.08, 0.06, (xa + xb) / 2, 0.7, (za + zb) / 2, 0xf1c232, "paint", -a); for (let t = 0; t <= len; t += 1.6) post(xa + (xb - xa) * t / len, za + (zb - za) * t / len); }; rail(x0, z0, x1, z0); rail(x0, z1, x1, z1); rail(x0, z0, x0, z1); rail(x1, z0, x1, z1); }
  function press(x, z, col) { box(0.7, 4.4, 1.8, x - 1.5, 2.2, z, col); box(0.7, 4.4, 1.8, x + 1.5, 2.2, z, col); box(3.7, 0.9, 1.8, x, 4.1, z, col); rams.push([x, 3.1, z]); box(3.0, 0.5, 1.4, x, 0.9, z, 0x3b434a); box(2.6, 0.15, 1.2, x, 1.2, z, 0x8a929a, "metal"); box(0.8, 0.6, 0.15, x + 1.0, 2.0, z + 0.95, 0x1a1e22); box(0.6, 0.35, 0.05, x + 1.0, 2.0, z + 1.04, 0x6bb7ff, "glow"); }
  function cnc(x, z, col) { box(3.2, 2.2, 2.4, x, 1.1, z, col); box(2.2, 1.2, 0.08, x - 0.2, 1.4, z + 1.24, 0x9fb8c8, "glow"); box(0.6, 1.3, 0.5, x + 1.9, 1.3, z + 0.6, 0x2a3036); box(0.5, 0.35, 0.05, x + 1.9, 1.6, z + 0.87, 0x6bb7ff, "glow"); box(1.4, 0.4, 2.4, x - 0.2, 2.4, z, 0x586670); box(0.3, 0.9, 0.3, x + 1.4, 2.65, z, 0xf1c232); }
  function roller(x, z) { for (let i = 0; i < 4; i++) { box(0.9, 2.2, 1.4, x - 3.2 + i * 2.1, 1.1, z, 0x4a5a68); cyl(0.4, 1.6, x - 3.2 + i * 2.1, 1.6, z, 0x8a929a, "metal", Math.PI / 2); } box(9, 0.3, 1.0, x, 0.6, z + 1.2, 0x2a3036); for (let i = 0; i < 10; i++) cyl(0.12, 1.0, x - 4 + i * 0.9, 0.8, z + 1.2, 0xaab2b9, "metal", Math.PI / 2); }
  press(-17.5, -9.6, 0x3d5a78); guard(-21.2, -13.8, -11.4, -7.6);
  cnc(-5.5, -9.8, 0x4a6a62); guard(-8.1, -2.0, -11.4, -8.0);
  roller(9.2, -9.8);
  /* ---- columns and roof steel, high-bay lights ---- */
  for (let x = -24; x <= 40; x += 16) { box(0.7, 12.4, 0.7, x, 6.2, ZB + 0.45, 0x2f3d4a); box(1.0, 0.25, 1.0, x, 0.12, ZB + 0.45, 0x1f2830); }
  for (let x = -26; x <= 40; x += 8) { box(0.35, 0.55, 26, x, 12.0, -1, 0x39495a); box(0.2, 0.2, 26, x, 11.4, -1, 0x4c5f73); for (let z = -13; z <= 11; z += 4) box(0.14, 0.9, 0.14, x, 11.7, z, 0x4c5f73); }
  for (let z = -14; z <= 10; z += 6) box(70, 0.3, 0.4, 5, 12.3, z, 0x2f3d4a);
  for (let x = -22; x <= 36; x += 8) for (const z of [-11.5, -5.5]) { cyl(0.03, 1.4, x + 4, 11.2, z, 0x222a31); cyl(0.55, 0.35, x + 4, 10.4, z, 0x39444e, "metal", 0, 0, 14); box(0.9, 0.06, 0.9, x + 4, 10.2, z, 0xfff1cf, "glow"); }
  /* ---- pipes, cable tray, signs on the back wall ---- */
  box(70, 0.12, 0.6, 5, 8.6, ZB + 0.35, 0x4a5560); for (let x = -28; x < 40; x += 1.4) box(0.05, 0.1, 0.6, x, 8.7, ZB + 0.35, 0x39434c); for (let i = 0; i < 5; i++) cyl(0.02, 0.06, -26 + i * 14, 8.8, ZB + 0.35, 0x222a31);
  cyl(0.2, 70, 5, 9.4, ZB + 0.3, 0x2f6aa0, "paint", 0, Math.PI / 2, 14); cyl(0.14, 70, 5, 9.85, ZB + 0.3, 0xb04a3c, "paint", 0, Math.PI / 2, 14); cyl(0.26, 70, 5, 10.3, ZB + 0.35, 0x8a949c, "metal", 0, Math.PI / 2, 14);
  for (let x = -26; x < 40; x += 6) box(0.1, 1.4, 0.4, x, 9.8, ZB + 0.35, 0x2f3d4a);
  /* ---- builds the merged meshes ---- */
  const mats = { matte: new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.9 }), paint: new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.5, metalness: 0.15 }), metal: new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.32, metalness: 0.75 }), glow: new THREE.MeshStandardMaterial({ vertexColors: true, emissive: 0xffffff, emissiveIntensity: 0.9, roughness: 0.4 }) };
  Object.keys(L).forEach((k) => { if (!L[k].length) return; const m = new THREE.Mesh(mergeGeometries(L[k].map((q) => (q.index ? q.toNonIndexed() : q)), false), mats[k]); m.castShadow = k !== "glow"; m.receiveShadow = true; scene.add(m); });
  mats.glow.emissiveIntensity = 0.7; mats.glow.color.set(0xffffff);

  const ramM = rams.map((r, i) => { const m = new THREE.Mesh(new THREE.BoxGeometry(1.0, 1.2, 1.0), new THREE.MeshStandardMaterial({ color: C(0x7d8890).multiplyScalar(0.55), roughness: 0.3, metalness: 0.7 })); m.position.set(r[0], r[1], r[2]); m.castShadow = true; scene.add(m); return m; });
  /* soft veil behind the hooks so the order signs stand out against the plant */
  { const v = new THREE.Mesh(new THREE.PlaneGeometry(90, 7), new THREE.MeshBasicMaterial({ color: 0x0c2433, transparent: true, opacity: 0.5, depthWrite: false })); v.position.set(5, 7.9, -4.7); scene.add(v); }
  /* ---- safety signs (flat plates with a drawn symbol) ---- */
  function sign(x, y, w, kind) {
    const c = document.createElement("canvas"); c.width = 256; c.height = 256; const g = c.getContext("2d"); g.textAlign = "center"; g.textBaseline = "middle";
    if (kind === "exit") { g.fillStyle = "#1f8f4e"; g.fillRect(0, 0, 256, 256); g.fillStyle = "#fff"; g.font = "700 74px sans-serif"; g.fillText("EXIT", 128, 128); }
    else if (kind === "ppe") { g.fillStyle = "#1f5fa8"; g.beginPath(); g.arc(128, 128, 118, 0, 7); g.fill(); g.fillStyle = "#fff"; g.beginPath(); g.arc(128, 135, 56, Math.PI, 0); g.fill(); g.fillRect(60, 135, 136, 18); }
    else { g.fillStyle = "#f1c232"; g.beginPath(); g.moveTo(128, 14); g.lineTo(246, 230); g.lineTo(10, 230); g.closePath(); g.fill(); g.fillStyle = "#10222c"; g.font = "700 120px sans-serif"; g.fillText("!", 128, 160); }
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; const m = new THREE.Mesh(new THREE.PlaneGeometry(w, w), new THREE.MeshStandardMaterial({ map: t, roughness: 0.6 })); m.position.set(x, y, ZB + 0.06); scene.add(m);
  }
  sign(-12.2, 6.2, 1.5, "ppe"); sign(-0.5, 6.2, 1.5, "warn"); sign(14.5, 6.2, 1.5, "ppe"); sign(28.5, 6.4, 1.7, "exit"); sign(-23.5, 6.2, 1.5, "warn");

  /* ---- overhead crane: bridge over the back bays, slow ---- */
  const crane = new THREE.Group(); { const lm = { matte: [], paint: [] }; const b = (w, h, d, x, y, z, c, k) => { const g = new THREE.BoxGeometry(w, h, d); g.translate(x, y, z); lm[k || "paint"].push(tint(g, c)); }; b(0.7, 0.6, 7.6, 0, 0, -10.6, 0xd0762f); b(0.9, 0.5, 1.0, 0, -0.2, -13.5, 0x2f3d4a); b(0.9, 0.5, 1.0, 0, -0.2, -7.7, 0x2f3d4a); b(1.4, 0.7, 1.2, 0, -0.6, -10.6, 0x39495a); b(0.12, 2.2, 0.12, 0, -1.9, -10.6, 0x8a929a); b(0.5, 0.35, 0.5, 0, -3.1, -10.6, 0xf1c232); b(2.0, 0.12, 0.7, 0, -3.6, -10.6, 0x8a929a); Object.keys(lm).forEach((k) => { if (!lm[k].length) return; const m = new THREE.Mesh(mergeGeometries(lm[k].map((q) => (q.index ? q.toNonIndexed() : q)), false), mats[k]); m.castShadow = true; crane.add(m); }); }
  crane.position.set(0, 10.6, 0); scene.add(crane); box(70, 0.3, 0.4, 5, 10.2, -14.0, 0x2f3d4a); box(70, 0.3, 0.4, 5, 10.2, -7.2, 0x2f3d4a);

  /* ---- people and trucks: reuse the shared fleet (background only) ---- */
  const walk = [[-19, -6.6], [-6, -6.9], [8, -6.5], [20, -6.8]];
  fleet.addWalker({ pts: walk, speed: 0.9, vest: 0xf08c28, shirt: 0xe9ecef, hat: 0xffffff, phase: 0.2 });
  fleet.addWalker({ pts: [[22, -6.7], [10, -6.3], [-2, -6.9], [-14, -6.5]], speed: 0.7, vest: 0x3a7bd5, shirt: 0xe9ecef, hat: 0xe5b83a, phase: 1.4 });
  fleet.addWorker({ x: -17.5, z: -7.2, rot: -Math.PI / 2, scale: 1.45, vest: 0xe5b83a, shirt: 0xe9ecef, hat: 0xf2f2f2, phase: 0.3 });
  fleet.addWorker({ x: -3.4, z: -7.6, rot: -Math.PI / 2, scale: 1.45, vest: 0x2fb870, shirt: 0xe9ecef, hat: 0xffffff, phase: 1.1 });
  fleet.addWorker({ x: 21.5, z: -7.0, rot: -Math.PI / 2, scale: 1.45, vest: 0xf08c28, shirt: 0xe9ecef, hat: 0xf2f2f2, phase: 2.2 });
  const palletGeo = fleet.palletGeo("tube");
  const hauler = fleet.addHauler({ home: [-18, -6.2], heading: 0, color: 0xe5a62a, vest: 0xf08c28, palletGeo, palletMat: fleet.matte });
  let tH = 3;

  const shipHauler = fleet.addHauler({ home: [29.5, 2.2], heading: Math.PI, color: 0xe5a62a, vest: 0xf08c28, palletGeo, palletMat: fleet.matte });
  /* ---- shipping: caught brackets drop onto a pallet, the forklift loads the truck, the truck leaves ---- */
  const SPOT = [[22.8, -0.6], [26.4, -0.6]], LOADPT = [26.3, -7.4], TX0 = 22.2, TZ = -9.0, PER = 8, CAP = 2;
  const wood = 0xa98657, teal = 0x1fc7b3;
  function bracketGeo() { const a = [], mk = (w, h, d, x, y, z, c) => { const g = new THREE.BoxGeometry(w, h, d); g.translate(x, y, z); a.push(tint(g, c, 1)); }; mk(0.9, 0.1, 0.62, 0, 0.05, 0, teal); mk(0.9, 0.3, 0.09, 0, 0.2, -0.27, teal); return mergeGeometries(a.map((q) => (q.index ? q.toNonIndexed() : q)), false); }
  const slotXZ = (i) => [-1.05 + (i % 4) * 0.7, -0.35 + Math.floor(i / 4) * 0.7];
  function palletGeoFor(flags) { const a = [], mk = (w, h, d, x, y, z, c) => { const g = new THREE.BoxGeometry(w, h, d); g.translate(x, y, z); a.push(tint(g, c, 1)); }; mk(2.9, 0.14, 1.55, 0, 0.07, 0, wood); mk(2.9, 0.05, 0.16, 0, 0.165, -0.6, 0x8a6a3e); mk(2.9, 0.05, 0.16, 0, 0.165, 0.6, 0x8a6a3e); flags.forEach((on, i) => { if (!on) return; const [x, z] = slotXZ(i); mk(0.9, 0.1, 0.62, x, 0.25, z, teal); mk(0.9, 0.3, 0.09, x, 0.4, z - 0.27, teal); }); return mergeGeometries(a.map((q) => (q.index ? q.toNonIndexed() : q)), false); }
  const palletMat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.75 });
  const baseGeo = palletGeoFor([]);
  const bases = SPOT.map((p) => { const m = new THREE.Mesh(baseGeo, palletMat); m.position.set(p[0], 0.0, p[1]); m.receiveShadow = true; scene.add(m); return m; });
  const loaded = new THREE.InstancedMesh(bracketGeo(), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.35, metalness: 0.5 }), 16); loaded.frustumCulled = false; loaded.castShadow = true; scene.add(loaded);
  function makeTruck(len, panel, roof, cabC, kind) {
    const g = new THREE.Group(); g.position.set(TX0, 0, TZ); g.visible = false; scene.add(g); g.userData.len = len;
    const M = (c, r, m) => new THREE.MeshStandardMaterial({ color: C(c).multiplyScalar(0.8), roughness: r === undefined ? 0.6 : r, metalness: m || 0 }), add = (w, h, d, x, y, z, mat) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat); m.position.set(x, y, z); m.castShadow = true; m.receiveShadow = true; g.add(m); return m; };
    add(len, 0.28, 2.7, len / 2, 1.2, 0, M(kind === "flat" ? 0x6a5a48 : 0x39424a, 0.7));
    if (kind !== "flat") { add(len, 2.7, 0.12, len / 2, 2.7, -1.29, M(panel)); add(len, 0.14, 2.8, len / 2, 4.1, 0, M(roof)); add(0.12, 2.7, 2.7, len, 2.7, 0, M(panel)); [0, len].forEach((x) => add(0.16, 2.8, 0.16, x, 2.7, 1.3, M(0x5a6670, 0.4, 0.5))); add(len, 0.12, 0.12, len / 2, 3.95, 1.3, M(0x5a6670, 0.4, 0.5)); add(len, 0.12, 0.12, len / 2, 1.4, 1.3, M(0x5a6670, 0.4, 0.5)); }
    else { add(len, 0.5, 0.1, len / 2, 1.6, -1.3, M(panel)); add(0.1, 0.5, 2.7, len, 1.6, 0, M(panel)); [0, len / 2, len].forEach((x) => { add(0.12, 0.9, 0.12, x, 1.8, 1.3, M(0x5a6670, 0.4, 0.5)); add(0.12, 0.9, 0.12, x, 1.8, -1.3, M(0x5a6670, 0.4, 0.5)); }); add(len, 0.08, 0.08, len / 2, 2.2, 1.3, M(0x5a6670, 0.4, 0.5)); }
    add(2.1, 2.5, 2.6, len + 1.2, 1.95, 0, M(cabC, 0.45, 0.2)); add(0.06, 1.0, 2.2, len + 2.25, 2.7, 0, M(0x9fd8ee, 0.1, 0.1)); add(2.4, 0.6, 2.7, len + 1.1, 0.9, 0, M(0x232b33));
    [[1.2, 1.15], [2.5, 1.15], [len + 1.3, 1.15], [1.2, -1.15], [2.5, -1.15], [len + 1.3, -1.15]].forEach(([x, z]) => { const w = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.55, 0.4, 16), M(0x15191d, 0.9)); w.rotation.x = Math.PI / 2; w.position.set(x, 0.55, z); w.castShadow = true; g.add(w); });
    return g;
  }
  const trucks = [makeTruck(8.6, 0xcfd6dc, 0xe6eaee, 0x2f5d8c, "semi"), makeTruck(7.4, 0x2f6aa0, 0x4a7fae, 0xd9dde1, "box"), makeTruck(8.0, 0xa03a32, 0x000000, 0xa03a32, "flat")];
  let truck = trucks[0]; truck.visible = true;
  const cargoM = [0, 1].map(() => { const m = new THREE.Mesh(baseGeo, palletMat); m.visible = false; m.castShadow = true; scene.add(m); return m; });
  const SH = { tg: [], lastT: -1, queue: [], done: new Set(), taken: new Set(), geo: {}, cur: null, cargo: [], inTruck: 0, D: 0, mode: "parked", off: 0, baseOff: [0, 0], n: 0 };
  const flagsOf = (sim, g) => { const f = []; for (let i = 0; i < PER; i++) { const h = sim.hooks[g * PER + i]; f.push(!!(h && h.caught)); } return f; };
  const countOf = (sim, g) => flagsOf(sim, g).filter(Boolean).length;
  function shReset() { SH.queue = []; SH.done = new Set(); SH.taken = new Set(); SH.geo = {}; SH.cur = null; SH.cargo = []; SH.inTruck = 0; SH.D = 0; SH.mode = "parked"; SH.off = 0; SH.baseOff = [0, 0]; SH.n = 0; SH.tg = []; trucks.forEach((q, i) => { q.visible = i === 0; q.position.x = TX0; }); truck = trucks[0]; cargoM.forEach((m) => { m.visible = false; }); }
  const dumM = new THREE.Matrix4(), dumP = new THREE.Vector3(), dumQ = new THREE.Quaternion(), dumS = new THREE.Vector3(1, 1, 1);
  function shipTick(sim, t, dropAfter, AN, dt) {
    if (!sim || t < SH.lastT - 1e-6) { shReset(); if (!sim) { loaded.count = 0; bases.forEach((b) => { b.visible = true; }); SH.lastT = -1; return; } }
    SH.lastT = t; const N = sim.N, groups = Math.ceil(N / PER), mv = fleet.motion;
    // which pallets are complete
    for (let g = 0; g < groups; g++) { if (SH.done.has(g)) continue; const last = Math.min(g * PER + PER - 1, N - 1), hk = sim.hooks[last]; if (t >= hk.due + dropAfter) { SH.done.add(g); if (countOf(sim, g) === 0) SH.taken.add(g); else SH.queue.push(g); } }
    // forklift
    const cur = SH.cur;
    if (!cur && SH.queue.length && SH.mode === "parked" && SH.cargo.length < CAP) { const g = SH.queue.shift(), sp = SPOT[g % 2], geo = palletGeoFor(flagsOf(sim, g)); SH.cur = { g, at: AN + 1.4, cargoAt: AN + 9.5, picked: false }; if (mv) shipHauler.haul([sp[0] + 0.0, sp[1]], LOADPT, geo, () => {}); else { SH.cur.at = AN; SH.cur.cargoAt = AN + 0.2; } SH.geo[g] = geo; }
    else if (cur) {
      if (!cur.picked && AN >= cur.at) { cur.picked = true; SH.taken.add(cur.g); SH.baseOff[cur.g % 2] = AN + 3.2; }
      if (AN >= cur.cargoAt) { SH.cargo.push(cur.g); SH.tg.push(cur.g); SH.inTruck += countOf(sim, cur.g); const m = cargoM[SH.cargo.length - 1]; m.geometry = SH.geo[cur.g]; m.position.set(24.4 + (SH.cargo.length - 1) * 3.3, 1.34, TZ); m.visible = true; SH.cur = null; }
    }
    // truck leaves when it holds CAP pallets, or when everything is loaded at the end of the shift
    const allTaken = SH.done.size === groups && SH.taken.size === groups && !SH.cur;
    if (SH.mode === "parked" && SH.cargo.length && (SH.cargo.length >= CAP || allTaken)) SH.mode = "leaving";
    if (SH.mode === "leaving") { SH.off += dt * 7; if (SH.off > 22) { SH.D += SH.inTruck; SH.inTruck = 0; SH.cargo = []; cargoM.forEach((m) => { m.visible = false; }); SH.tg = []; if (allTaken) { SH.mode = "gone"; truck.visible = false; } else { truck.visible = false; SH.n++; truck = trucks[SH.n % 3]; truck.visible = true; SH.mode = "arriving"; SH.off = 22; } } }
    else if (SH.mode === "arriving") { SH.off -= dt * 7; if (SH.off <= 0) { SH.off = 0; SH.mode = "parked"; } }
    if (SH.mode !== "gone") truck.position.x = TX0 + SH.off; cargoM.forEach((m, i) => { if (m.visible) m.position.x = 24.4 + i * 3.3 + SH.off; });
    // pallets and brackets on them
    bases.forEach((b, i) => { b.visible = AN >= SH.baseOff[i]; });
    let n = 0;
    for (let k = 0; k < N && n < 16; k++) { const h = sim.hooks[k]; if (!h.caught) continue; const dT = h.due + dropAfter; if (t < dT) continue; const g = Math.floor(k / PER); if (SH.taken.has(g)) continue; const sp = SPOT[g % 2], [sx, sz] = slotXZ(k % PER), u = Math.min(1, (t - dT) / 0.4), e = u * u;
      dumP.set(24.0 + (sp[0] + sx - 24.0) * u, 5.6 * (1 - e) + 0.3 * e, -0.6 + (sp[1] + sz + 0.6) * u); dumQ.identity(); dumM.compose(dumP, dumQ, dumS); loaded.setMatrixAt(n++, dumM); }
    loaded.count = n; loaded.instanceMatrix.needsUpdate = true;
  }

  /* ---- inbound: a bundle of raw plate by the first operator, replaced by the forklift from the rack every 10 plates ---- */
  const INX = -15.4, INZ = 1.5, BATCH = 10;
  const inPal = new THREE.Mesh(palletGeoFor([]), palletMat); inPal.position.set(INX, 0, INZ); scene.add(inPal);
  const plates = new THREE.InstancedMesh(new THREE.BoxGeometry(2.0, 0.09, 1.2), new THREE.MeshStandardMaterial({ color: 0x9aa4ac, roughness: 0.4, metalness: 0.7 }), BATCH); plates.castShadow = true; plates.frustumCulled = false; scene.add(plates);
  const IN = { batch: 0, hidden: 0 };
  function inboundTick(sim, t, AN) {
    let started = 0; if (sim) for (const u of sim.units) if (t >= u.s[0] - 1e-6) started++;
    const batch = Math.floor(started / BATCH), left = BATCH - (started % BATCH);
    if (batch !== IN.batch) { if (batch > IN.batch && !reduced && sim) { IN.hidden = AN + 5.5; inHaul = true; hauler.haul([-8, -12.6], [INX - 0.8, INZ + 0.6], palletGeo, () => { inHaul = false; }); } IN.batch = batch; }
    const vis = (!sim) || AN >= IN.hidden || reduced; const nShow = vis ? left : 0;
    for (let i = 0; i < BATCH; i++) { dumP.set(INX, 0.2 + i * 0.1, INZ); dumM.compose(dumP, dumQ.identity(), i < nShow ? dumS : new THREE.Vector3(0.0001, 0.0001, 0.0001)); plates.setMatrixAt(i, dumM); }
    plates.instanceMatrix.needsUpdate = true; inPal.visible = true;
  }
  let inHaul = false;
  const truckInfo = (sim) => { if (!sim || SH.mode === "gone") return null; const g = SH.tg; let text = "Truck " + (SH.n + 1); if (g.length) { const a = g[0] * PER + 1, b = Math.min(sim.N, (g[g.length - 1] + 1) * PER), miss = g.reduce((q, x) => q + PER - countOf(sim, x), 0) - (g.reduce((q, x) => q + Math.max(0, (x + 1) * PER - sim.N - x * PER + PER - PER), 0)); void miss; text += ": orders " + a + " to " + b; } return { text, x: truck.position.x + truck.userData.len / 2 }; };
  const shippingIdle = (sim) => !sim || SH.mode === "gone" || (SH.done.size >= Math.ceil(sim.N / PER) && SH.taken.size >= Math.ceil(sim.N / PER) && !SH.cur && !SH.cargo.length && SH.mode === "parked");
  const api = { truckInfo, shippingIdle, inboundTick, shipTick, shipped: () => SH.D + SH.inTruck, update(dt, t) { if (!reduced) ramM.forEach((m, i) => { m.position.y = rams[i][1] - 0.55 * Math.max(0, Math.sin(t * 1.3 + i * 2.1)); }); tH -= dt;  crane.position.x = 6 + Math.sin(t * 0.07) * 14; } };
  return api;
}
