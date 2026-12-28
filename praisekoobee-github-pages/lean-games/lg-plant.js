/* Shared plant setting for the Lean Games: polished concrete floor with slab joints, epoxy work zones and
   painted aisles, a steel-framed building shell with wall cladding, windows and column guards, and a
   few buildings and trees outside the fence. Every texture is drawn here with canvas 2D; no image files.
   The games only call plantFloor() and plantShell(); nothing here changes how a game plays or scores. */
function tex(THREE, w, h, draw) { const c = document.createElement("canvas"); c.width = w; c.height = h; draw(c.getContext("2d"), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; }
function rng(seed) { let s = seed >>> 0; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); }

/* o: { w, d (metres), cx, cz, ppm (pixels per metre, default 16), zones:[{x,z,w,d,c}], lines:[{x0,z0,x1,z1,c,wd}], walkways:[{x,z,w,d}] } */
export function plantFloor(THREE, scene, o) {
  const ppm = o.ppm || 16, W = Math.round(o.w * ppm), H = Math.round(o.d * ppm), R = rng(7);
  const X = (x) => (x - o.cx + o.w / 2) * ppm, Z = (z) => (z - o.cz + o.d / 2) * ppm;
  const map = tex(THREE, W, H, (g) => {
    g.fillStyle = "#5e6b75"; g.fillRect(0, 0, W, H);
    // slab shading: each 5 m x 5 m slab a touch different, as a poured floor is
    const sl = 5 * ppm;
    for (let x = 0; x < W; x += sl) for (let y = 0; y < H; y += sl) { const v = Math.floor(R() * 14 - 7); g.fillStyle = v > 0 ? `rgba(255,255,255,${v / 120})` : `rgba(10,30,40,${-v / 100})`; g.fillRect(x, y, sl, sl); }
    // fine concrete grain
    for (let i = 0; i < W * H / 40; i++) { g.fillStyle = R() > 0.5 ? "rgba(255,255,255,.06)" : "rgba(20,40,50,.07)"; g.fillRect(R() * W, R() * H, 1 + R() * 2, 1 + R() * 2); }
    // epoxy work zones (teal-grey), under the stations
    (o.zones || []).forEach((z) => { g.fillStyle = z.c || "rgba(24,110,118,.55)"; g.fillRect(X(z.x - z.w / 2), Z(z.z - z.d / 2), z.w * ppm, z.d * ppm); g.strokeStyle = "rgba(255,255,255,.55)"; g.lineWidth = Math.max(2, ppm * 0.12); g.strokeRect(X(z.x - z.w / 2), Z(z.z - z.d / 2), z.w * ppm, z.d * ppm); });
    // pedestrian walkways: green with white edges
    (o.walkways || []).forEach((z) => { g.fillStyle = "rgba(40,150,110,.42)"; g.fillRect(X(z.x - z.w / 2), Z(z.z - z.d / 2), z.w * ppm, z.d * ppm); g.strokeStyle = "rgba(255,255,255,.8)"; g.lineWidth = Math.max(2, ppm * 0.1); g.strokeRect(X(z.x - z.w / 2), Z(z.z - z.d / 2), z.w * ppm, z.d * ppm); });
    // slab joints
    g.strokeStyle = "rgba(25,40,50,.38)"; g.lineWidth = 1.5; for (let x = 0; x <= W; x += sl) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, H); g.stroke(); } for (let y = 0; y <= H; y += sl) { g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke(); }
    // painted lines
    (o.lines || []).forEach((l) => { g.strokeStyle = l.c || "#f1c232"; g.lineWidth = (l.wd || 0.18) * ppm; g.setLineDash(l.dash ? [ppm * 0.9, ppm * 0.6] : []); g.beginPath(); g.moveTo(X(l.x0), Z(l.z0)); g.lineTo(X(l.x1), Z(l.z1)); g.stroke(); });
    g.setLineDash([]);
    // perimeter safety stripe just inside the walls
    if (!o.noperim) { g.strokeStyle = "#f1c232"; g.lineWidth = 0.22 * ppm; g.strokeRect(ppm * 1.3, ppm * 1.3, W - ppm * 2.6, H - ppm * 2.6); }
    // oil-stain scuffs and tyre marks near the gate side: faint, to make it look used
    for (let i = 0; i < 40; i++) { g.fillStyle = "rgba(20,25,30,.07)"; g.beginPath(); g.ellipse(R() * W, R() * H, 6 + R() * 22, 3 + R() * 8, R() * 3, 0, 6.3); g.fill(); }
  });
  map.wrapS = map.wrapT = THREE.ClampToEdgeWrapping;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(o.w, o.d), new THREE.MeshStandardMaterial({ map, roughness: 0.9, metalness: 0 }));
  m.rotation.x = -Math.PI / 2; m.position.set(o.cx, o.y == null ? 0.004 : o.y, o.cz); m.receiveShadow = true; scene.add(m);
  return m;
}

/* o: { w, d, cx, cz, h (wall height), gate:{side:"s", x0, x1} | null, colEvery } */
export function plantShell(THREE, scene, o) {
  const h = o.h || 8, x0 = o.cx - o.w / 2, x1 = o.cx + o.w / 2, z0 = o.cz - o.d / 2, z1 = o.cz + o.d / 2;
  const clad = tex(THREE, 512, 256, (g, w, hh) => {
    g.fillStyle = "#d3dbe1"; g.fillRect(0, 0, w, hh);
    for (let x = 0; x < w; x += 16) { g.fillStyle = x % 32 ? "rgba(255,255,255,.35)" : "rgba(40,70,90,.12)"; g.fillRect(x, 0, 8, hh); }   // corrugated profile
    g.fillStyle = "#18344b"; g.fillRect(0, hh * 0.86, w, hh * 0.14);                                                                    // navy base band
    g.fillStyle = "#1cb9aa"; g.fillRect(0, hh * 0.84, w, hh * 0.02);                                                                    // teal line
    g.fillStyle = "#2c4a5f"; g.fillRect(0, 0, w, hh * 0.1);                                                                                 // eaves
    // clerestory windows
    for (let x = 18; x < w - 40; x += 128) { g.fillStyle = "#1f3b50"; g.fillRect(x - 3, hh * 0.2 - 3, 100, hh * 0.3 + 6); const gr = g.createLinearGradient(0, hh * 0.2, 0, hh * 0.5); gr.addColorStop(0, "#e9f6fb"); gr.addColorStop(1, "#9fc7da"); g.fillStyle = gr; g.fillRect(x, hh * 0.2, 94, hh * 0.3); g.fillStyle = "#1f3b50"; g.fillRect(x + 46, hh * 0.2, 3, hh * 0.3); g.fillRect(x, hh * 0.34, 94, 3); }
  });
  clad.wrapS = THREE.RepeatWrapping;
  const wallM = (rep) => { const t = clad.clone(); t.needsUpdate = true; t.wrapS = THREE.RepeatWrapping; t.repeat.set(rep, 1); return new THREE.MeshStandardMaterial({ map: t, roughness: 0.75, emissive: 0x1a2a35, emissiveIntensity: 0.25 }); };
  const wall = (len, cx, cz, ry, hh) => { hh = hh || h; const m = new THREE.Mesh(new THREE.BoxGeometry(len, hh, 0.5), wallM(Math.max(1, Math.round(len / 16)))); m.position.set(cx, hh / 2, cz); m.rotation.y = ry; m.castShadow = false; m.receiveShadow = true; scene.add(m); return m; };
  wall(o.w + 0.5, o.cx, z0 - 0.25, 0);
  wall(o.d, x0 - 0.25, o.cz, Math.PI / 2); wall(o.d, x1 + 0.25, o.cz, Math.PI / 2);
  if (o.gate) { const g = o.gate; wall(g.x0 - x0, (x0 + g.x0) / 2, z1 + 0.25, 0, o.hs || 3.2); wall(x1 - g.x1, (x1 + g.x1) / 2, z1 + 0.25, 0, o.hs || 3.2); // lintel and door posts at the gate
    const lm = new THREE.MeshStandardMaterial({ color: 0x18344b, roughness: 0.6 }); const lin = new THREE.Mesh(new THREE.BoxGeometry(g.x1 - g.x0 + 1, 0.8, 0.7), lm); lin.position.set((g.x0 + g.x1) / 2, 3.6, z1 + 0.25); scene.add(lin);
    const stripe = new THREE.Mesh(new THREE.BoxGeometry(g.x1 - g.x0 + 1, 0.12, 0.72), new THREE.MeshBasicMaterial({ color: 0x1cb9aa })); stripe.position.set((g.x0 + g.x1) / 2, 3.15, z1 + 0.25); scene.add(stripe);
  } else wall(o.w + 0.5, o.cx, z1 + 0.25, 0, o.hs || 3.2);
  // columns: steel I-section look with yellow-black guards, along both long walls
  const colM = new THREE.MeshStandardMaterial({ color: 0x3b5266, roughness: 0.5, metalness: 0.5 });
  const guardM = new THREE.MeshStandardMaterial({ color: 0xf1c232, roughness: 0.6 }); const n = Math.round(o.w / (o.colEvery || 12));
  const cols = new THREE.InstancedMesh(new THREE.BoxGeometry(0.5, h, 0.5), colM, (n + 1) * 2), gds = new THREE.InstancedMesh(new THREE.BoxGeometry(0.62, 1.1, 0.62), guardM, (n + 1) * 2), mt = new THREE.Matrix4(); let k = 0;
  for (let i = 0; i <= n; i++) for (const z of [z0 + 0.6, z1 - 0.6]) { const x = x0 + (o.w * i) / n; mt.makeTranslation(x, h / 2, z); cols.setMatrixAt(k, mt); mt.makeTranslation(x, 0.55, z); gds.setMatrixAt(k, mt); k++; }
  cols.castShadow = true; scene.add(cols, gds);
  // overhead trusses along the two long walls only, so the camera still sees down into the plant
  const truss = new THREE.Mesh(new THREE.BoxGeometry(o.w, 0.5, 0.35), colM); [z0 + 0.6, z1 - 0.6].forEach((z) => { const t = truss.clone(); t.position.set(o.cx, h - 0.4, z); scene.add(t); });
  // outside: gravel apron, distant buildings and trees, soft in the fog
  const R = rng(11), apron = tex(THREE, 256, 256, (g, w, hh) => { g.fillStyle = "#59636b"; g.fillRect(0, 0, w, hh); for (let i = 0; i < 4000; i++) { g.fillStyle = R() > 0.5 ? "rgba(255,255,255,.08)" : "rgba(0,0,0,.12)"; g.fillRect(R() * w, R() * hh, 2, 2); } });
  apron.wrapS = apron.wrapT = THREE.RepeatWrapping; apron.repeat.set(40, 40);
  const ap = new THREE.Mesh(new THREE.PlaneGeometry(400, 300), new THREE.MeshStandardMaterial({ map: apron, roughness: 1 })); ap.rotation.x = -Math.PI / 2; ap.position.set(o.cx, -0.04, o.cz + 40); ap.receiveShadow = true; scene.add(ap);
  const bm = new THREE.MeshStandardMaterial({ color: 0xaab6bf, roughness: 0.9 }), tm = new THREE.MeshStandardMaterial({ color: 0x3f7f6e, roughness: 1 }), tk = new THREE.MeshStandardMaterial({ color: 0x5a4a3a, roughness: 1 });
  for (let i = 0; i < 7; i++) { const w = 22 + R() * 30, hh = 9 + R() * 8, b = new THREE.Mesh(new THREE.BoxGeometry(w, hh, 20 + R() * 14), bm); b.position.set(o.cx - 110 + i * 38 + R() * 10, hh / 2, o.cz - 90 - R() * 26); scene.add(b); }
  const trees = new THREE.InstancedMesh(new THREE.ConeGeometry(2.3, 6.5, 7), tm, 40), trunks = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.3, 0.4, 2, 6), tk, 40);
  for (let i = 0; i < 40; i++) { const side = i % 2 ? 1 : -1, x = side > 0 ? x1 + 9 + R() * 14 : x0 - 9 - R() * 14, z = o.cz - 38 + (i / 40) * 100, sc = 0.8 + R() * 0.7; mt.compose(new THREE.Vector3(x, 3.2 * sc + 1, z), new THREE.Quaternion(), new THREE.Vector3(sc, sc, sc)); trees.setMatrixAt(i, mt); mt.compose(new THREE.Vector3(x, 1 * sc, z), new THREE.Quaternion(), new THREE.Vector3(sc, sc, sc)); trunks.setMatrixAt(i, mt); }
  trees.castShadow = true; scene.add(trees, trunks);
}
