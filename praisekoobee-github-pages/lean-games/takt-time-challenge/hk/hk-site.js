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
  press(21.5, -9.8, 0x6a5a48); guard(18.0, 25.0, -11.6, -7.8);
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
  const api = { update(dt, t) { if (!reduced) ramM.forEach((m, i) => { m.position.y = rams[i][1] - 0.55 * Math.max(0, Math.sin(t * 1.3 + i * 2.1)); }); tH -= dt; if (tH <= 0 && !reduced) { tH = 16; const a = [-8, -12.6], b = [8, -9.2]; hauler.haul(Math.floor(t / 16) % 2 ? a : b, Math.floor(t / 16) % 2 ? b : a, palletGeo); } crane.position.x = 6 + Math.sin(t * 0.07) * 14; } };
  return api;
}
