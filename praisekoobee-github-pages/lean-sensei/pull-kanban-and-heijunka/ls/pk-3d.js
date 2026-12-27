/* Pull and heijunka chapter: the 3D supermarket plant (module). Uses the shared kit /lean-sensei/shared/ls3d-kit.js.
   The view draws one period of the trace from JD.pk.trace and never decides anything: bins on the rack are stock, bins on the conveyor are containers being made,
   cards on the board are free cards, the customer line goes red when a period is short.
   API: window.PK3D.create(host, opts) -> view | null.  view.show(step, frac, info), view.render(dt), view.camera(name), view.nudge(), view.dispose() */
import { addDock } from "/lean-sensei/shared/ls3d-dock.js";
import kit from "/lean-sensei/shared/ls3d-kit.js";
const { THREE, COL } = kit;
const RACK_COLS = 8, RACK_TIERS = 3, RACK_SLOTS = 24, RACK_X0 = -3.85, RACK_DX = 1.1, RACK_Z = -3, CONV_X0 = -17, CONV_X1 = -6, CONV_Y = 0.95, CONV_Z = -3;
const BOARD = { x: -7.4, z: -7.2, cols: 6, rows: 4 }, DROP = [12.2, 0.9, 1.2], FLOOR = { x0: -9, z0: 4.2, cols: 16, rows: 5 };
const MAXB = 420;
const slotPos = (s) => [RACK_X0 + (s % RACK_COLS) * RACK_DX, 0.52 + Math.floor(s / RACK_COLS) * 0.9, RACK_Z + 0.1];
function floorPos(k) { const per = FLOOR.cols * FLOOR.rows, lay = Math.floor(k / per), r = k % per; return [FLOOR.x0 + (r % FLOOR.cols) * 1.12, 0.3 + Math.min(lay, 7) * 0.5, FLOOR.z0 + Math.floor(r / FLOOR.cols) * 1.0]; }
function binPos(k) { return k < RACK_SLOTS ? slotPos(k) : floorPos(k - RACK_SLOTS); }
function boardPeg(i) { return [BOARD.x - 1.35 + (i % BOARD.cols) * 0.54, 1.95 - Math.floor(i / BOARD.cols) * 0.42, BOARD.z + 0.14]; }

function create(host, opts) {
  opts = opts || {};
  const S = kit.stage(host, { label: opts.label || "Real-time 3D view of a machining cell, a kanban supermarket and a customer line. The figures below list the same state.", renderer: opts.renderer, capture: opts.capture });
  if (!S) return null;
  kit.caption(host, { text: "Parts flow left to right: machining cell, then the supermarket rack, then the customer line. Boxes on the floor are stock nobody asked for. In pull, the cards on the board limit how many parts can exist.", key: [["#4aa3df", "parts in the rack"], ["#e0832a", "parts on the floor (overflow)"], ["#d23a2e", "customer line short"], ["#3f8f5a", "kanban card free"]] });
  const { statics, dyn, M, scene } = S, tmp = new THREE.Object3D();
  S.scene.fog.near = 80; S.scene.fog.far = 190;
  const h = kit.hall(S, -26, 26, 24, { open: true, noRoof: true });
  const B = kit.builder();
  /* ---- upstream machining cell (left) ---- */
  kit.machineModel("form", B, -21.5, 2.6); kit.machineModel("cut", B, -21.5, -4.8);
  kit.person(B, -19.4, 4.9, Math.PI * 0.6, 0xf08a2a); kit.person(B, -19.4, -2.7, Math.PI * 0.4, 0xd8e02a);
  /* roller conveyor from the cell to the rack */
  const cl = CONV_X1 - CONV_X0; B.bx("m", cl, 0.08, 0.9, CONV_X0 + cl / 2, 0.8, CONV_Z, 0x5a6166);
  for (let r = 0; r < cl / 0.35; r++) B.cy("m", 0.05, 0.05, 0.8, CONV_X0 + 0.2 + r * 0.35, 0.87, CONV_Z, 0x9ba2a6, "z", 8);
  for (let x = CONV_X0 + 1; x < CONV_X1; x += 2.2) { B.bx("m", 0.1, 0.8, 0.1, x, 0.4, CONV_Z - 0.4, 0x4f585d); B.bx("m", 0.1, 0.8, 0.1, x, 0.4, CONV_Z + 0.4, 0x4f585d); }
  /* ---- flow rack: three tiers of eight bays, shelf boards and uprights, bay labels ---- */
  for (let c = 0; c <= RACK_COLS; c++) B.bx("p", 0.08, 3.1, 1.2, RACK_X0 - RACK_DX / 2 + c * RACK_DX, 1.55, RACK_Z, 0x2f5f8a);
  for (let t = 0; t < RACK_TIERS; t++) { B.bx("m", RACK_COLS * RACK_DX, 0.06, 1.2, RACK_X0 + (RACK_COLS - 1) * RACK_DX / 2, 0.27 + t * 0.9, RACK_Z, 0xa8b0b4, 0, 0, t % 2 ? 0.0 : 0.0); B.bx("p", RACK_COLS * RACK_DX, 0.07, 0.08, RACK_X0 + (RACK_COLS - 1) * RACK_DX / 2, 0.45 + t * 0.9, RACK_Z + 0.62, COL.yellow); }
  B.bx("p", RACK_COLS * RACK_DX, 0.12, 0.1, RACK_X0 + (RACK_COLS - 1) * RACK_DX / 2, 3.12, RACK_Z + 0.55, 0x2f5f8a);
  /* ---- kanban board: a stand with a panel and 24 pegs ---- */
  B.bx("m", 0.1, 2.5, 0.1, BOARD.x - 1.6, 1.25, BOARD.z, 0x4f585d); B.bx("m", 0.1, 2.5, 0.1, BOARD.x + 1.6, 1.25, BOARD.z, 0x4f585d); B.bx("p", 3.5, 2.0, 0.1, BOARD.x, 1.7, BOARD.z, 0xe8e4d8); B.bx("p", 3.6, 0.3, 0.14, BOARD.x, 2.8, BOARD.z, COL.green);
  for (let i = 0; i < 24; i++) { const p = boardPeg(i); B.bx("m", 0.04, 0.04, 0.05, p[0], p[1] + 0.2, p[2] - 0.05, 0x777777); }
  /* ---- customer line (right): assembly bench, point-of-use table, andon pole ---- */
  kit.machineModel("pack", B, 16.5, -2.2); B.bx("x", 3.0, 0.1, 1.3, DROP[0] + 0.1, 0.78, DROP[2], 0x8c6a42); B.bx("m", 0.1, 0.78, 0.1, DROP[0] - 1.3, 0.39, DROP[2] - 0.5, 0x4f585d); B.bx("m", 0.1, 0.78, 0.1, DROP[0] + 1.5, 0.39, DROP[2] + 0.5, 0x4f585d); B.bx("m", 0.1, 0.78, 0.1, DROP[0] - 1.3, 0.39, DROP[2] + 0.5, 0x4f585d); B.bx("m", 0.1, 0.78, 0.1, DROP[0] + 1.5, 0.39, DROP[2] - 0.5, 0x4f585d);
  kit.person(B, 14.4, -0.2, Math.PI * 0.5, 0xf08a2a); kit.person(B, 14.6, 2.6, Math.PI * 0.5, 0xd8e02a);
  B.bx("m", 0.12, 4.6, 0.12, 12.2, 2.3, -5.4, 0x4f585d); B.bx("m", 4.0, 0.12, 0.12, 14.2, 4.6, -5.4, 0x4f585d);
  /* finished pallets and the truck at the dock */
  const dockY = addDock(kit, S, { xEdge: 26, z: 0, label: "Customer pickup", logo: "CUSTOMER", cab: 0x2f5d8c, ambientFirst: 8, ambientEvery: 45 }); let takenAcc = 0, lastPer = -1;
  statics.add(kit.toGroup(B, M));
  /* floor markings for the overflow stock area and walkways */
  const mk = new THREE.Mesh(new THREE.PlaneGeometry(FLOOR.cols * 1.12 + 1, FLOOR.rows * 1.0 + 1), new THREE.MeshBasicMaterial({ map: kit.hatch(), transparent: true, opacity: 0.35, depthWrite: false })); mk.rotation.x = -Math.PI / 2; mk.position.set(FLOOR.x0 + FLOOR.cols * 0.56 - 0.5, 0.012, FLOOR.z0 + FLOOR.rows * 0.5 - 0.5); statics.add(mk);
  [["CELL", -17, 4.6, 0], ["STORE", 0, 0.2, 0], ["OVERFLOW", FLOOR.x0 + FLOOR.cols * 0.56, FLOOR.z0 + FLOOR.rows + 0.9, 0]].forEach((s) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(4.2, 1.05), new THREE.MeshBasicMaterial({ map: kit.stencil(s[0]), transparent: true, depthWrite: false })); m.rotation.x = -Math.PI / 2; m.position.set(s[1], 0.02, s[2]); statics.add(m); });

  /* ---- moving parts ---- */
  const bodyG = (() => { const b = kit.builder(); b.bx("p", 0.9, 0.05, 0.6, 0, 0.025, 0, 0x2d5f8f); b.bx("p", 0.9, 0.4, 0.04, 0, 0.22, 0.28, 0x3a6fa0); b.bx("p", 0.9, 0.4, 0.04, 0, 0.22, -0.28, 0x3a6fa0); b.bx("p", 0.04, 0.4, 0.6, 0.43, 0.22, 0, 0x3a6fa0); b.bx("p", 0.04, 0.4, 0.6, -0.43, 0.22, 0, 0x3a6fa0); b.bx("p", 0.3, 0.08, 0.04, 0, 0.4, 0.3, 0xe8e4d8); return kit.mergeGeometries(b.L.p, false); })();
  const fillG = new THREE.BoxGeometry(0.8, 0.36, 0.5); kit.tint(fillG, 0xe0ac2b); fillG.translate(0, 0.18, 0);
  const bins = new THREE.InstancedMesh(bodyG, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.55, metalness: 0.1 }), MAXB), fills = new THREE.InstancedMesh(fillG, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.5, metalness: 0.3 }), MAXB);
  [bins, fills].forEach((m) => { m.castShadow = true; m.receiveShadow = true; m.count = 0; m.frustumCulled = false; dyn.add(m); });
  const cardG = new THREE.BoxGeometry(0.34, 0.26, 0.02), cards = new THREE.InstancedMesh(cardG, new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.5, emissive: 0x2a2a2a }), 40); cards.count = 0; cards.frustumCulled = false; dyn.add(cards);
  /* a tugger route for the person who moves containers: forklift between rack and customer */
  const fork = kit.forkliftModel(M); dyn.add(fork);
  /* upstream machine movers and lights */
  const mv1 = kit.moverFor("form", M, -21.5, 2.6), mv2 = kit.moverFor("cut", M, -21.5, -4.8); dyn.add(mv1.group); dyn.add(mv2.group);
  const lamp = (x, y, z) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.5, 14), new THREE.MeshStandardMaterial({ color: 0x222222, emissive: 0x000000, emissiveIntensity: 2.4 })); m.position.set(x, y, z); dyn.add(m); return m; };
  const andon = lamp(12.2, 4.9, -5.4), cellLamp = lamp(-19.9, 2.6, 4.0);
  /* labels */
  const labs = {}; [["cell", -19, 6.2, -2], ["rack", 0, 5.2, RACK_Z], ["board", BOARD.x, 4.4, BOARD.z], ["cust", 15, 5.8, -0.5], ["floor", FLOOR.x0 + 8, 2.6, FLOOR.z0 + FLOOR.rows + 0.5]].forEach((l) => { const s = kit.labelSprite(); s.position.set(l[1], l[2], l[3]); dyn.add(s); labs[l[0]] = s; });
  /* info panels */
  const info = { mode: "pull", C: 12, K: 10 };
  const flying = []; let prev = null, t = 0, last = null, frac = 0;
  const cardCol = [0x3f8f5a, 0x2d5f8f, 0xd27a1e];
  function place(inst, n, p, sx, sy, sz, ry, col) { tmp.position.set(p[0], p[1], p[2]); tmp.rotation.set(0, ry || 0, 0); tmp.scale.set(sx || 1, sy || 1, sz || 1); tmp.updateMatrix(); inst.setMatrixAt(n, tmp.matrix); }
  function putBin(n, p, fill, ry) { place(bins, n, p, 1, 1, 1, ry); place(fills, n, p, 1, Math.max(0.001, fill), 1, ry); }

  const view = {
    canvas: S.canvas,
    /* step: trace step or null (start); frac 0..1 into the following period; inf: {mode, C, K} */
    show(step, f, inf) { last = step; frac = f || 0; Object.assign(info, inf || {}); },
    event(kind, n) { /* spawn flights between periods */
      if (!last) return; const C = info.C;
      if (kind === "step" && prev) {
        const nbNow = Math.ceil(last.stock / C - 1e-9), nbPrev = Math.ceil(prev.stock / C - 1e-9);
        for (let a = 0; a < Math.min(last.arrived ? Math.ceil(last.arrived / C - 1e-9) : 0, 6); a++) flying.push({ a: [CONV_X1, CONV_Y, CONV_Z], b: binPos(Math.max(0, nbNow - 1 - a)), t: -a * 0.18, d: 0.6, f: 1 });
        if (last.x > 0) { const k = Math.min(3, Math.max(1, Math.ceil(last.x / C))); for (let a = 0; a < k; a++) flying.push({ a: binPos(Math.max(0, nbPrev - 1 - a)), b: [DROP[0] + (a - 1) * 0.5, DROP[1] + 0.1, DROP[2]], t: -a * 0.18, d: 0.9, f: 0.6, w: 1 }); }
      }
      prev = last;
    },
    render(dt) {
      if (S.disposed) return; dt = Math.min(0.1, dt || 0.016); t += dt; dockY.tick(dt, !(last && last.t > 0)); const C = info.C, push = info.mode === "push", st = last;
      if (st && st.t !== lastPer) { if (st.t < lastPer) takenAcc = 0; lastPer = st.t; takenAcc += st.x || 0; if (takenAcc >= 36) { takenAcc -= 36; dockY.request(3); } } /* one truck for every 36 units the customer line takes */
      let nb = 0, nf = 0, nc = 0;
      /* forklift shuttle: it drives to the customer when a withdrawal has just happened */
      const fx = st && st.x > 0 ? -2 + (11 - (-2)) * Math.min(1, frac * 1.6) : -2 + 13 * Math.max(0, 1 - frac * 1.2); fork.position.set(fx, 0, 2.2); fork.rotation.y = Math.PI / 2;
      if (st) {
        const nbS = Math.ceil(st.stock / C - 1e-9), rem = st.stock - (nbS - 1) * C; /* the oldest bin is the one being used: it may be part full */
        const hidden = flying.filter((q) => q.f === 1 && q.t < 1).length; /* bins still in flight onto the rack are drawn in flight, not on the rack */
        for (let k = 0; k < nbS && nb < MAXB - 20; k++) { if (k >= nbS - hidden && hidden) continue; const part = k === 0 ? (st.stock - (nbS - 1) * C) / C : 1; putBin(nb, binPos(k), Math.min(1, part), Math.PI * 0.0); nb++; }
        void rem;
        /* containers in the pipeline: on the conveyor */
        if (push) { st.pipe.forEach((u, j) => { const pr = Math.max(0, Math.min(1, 1 - (j + 1 - frac) / info.L)); for (let b = 0; b < Math.ceil(u / C - 1e-9) && b < 4; b++) { const px = CONV_X0 + 0.6 + pr * (CONV_X1 - CONV_X0 - 1.2) - b * 0.0; putBin(nb++, [px, CONV_Y, CONV_Z + (b - 0.5) * 0.0 + (b % 2 ? 0.0 : 0)], Math.min(1, u / C - b), Math.PI / 2); } }); }
        else st.pipe.forEach((due) => { const pr = Math.max(0, Math.min(1, (st.t + 1 + frac - (due - info.L)) / info.L)); putBin(nb++, [CONV_X0 + 0.7 + pr * (CONV_X1 - CONV_X0 - 1.4), CONV_Y, CONV_Z], 1, Math.PI / 2); });
        /* free cards on the board, plus the card that rides on each container in stock is not drawn */
        if (!push) for (let i = 0; i < Math.min(24, st.free); i++) { place(cards, nc, boardPeg(i), 1, 1, 1, 0); cards.setColorAt && cards.setColorAt(nc, new THREE.Color(cardCol[i % 3])); nc++; }
        /* labels */
        const stockBins = nbS, over = Math.max(0, nbS - RACK_SLOTS);
        labs.rack.draw(push ? "Supermarket + overflow" : "Supermarket", st.stock.toFixed(0) + " units in " + stockBins + (stockBins === 1 ? " bin" : " bins") + (over ? " (" + over + " on floor)" : ""), st.short > 0);
        labs.cell.draw("Machining cell", push ? "released " + st.started.toFixed(0) + " this period" : st.started ? "started " + st.started + " container" + (st.started > 1 ? "s" : "") : "no card, no work", false);
        labs.board.draw(push ? "No card board in use" : "Kanban board", push ? "schedule releases work" : st.free + " free card" + (st.free === 1 ? "" : "s") + " = work to make", false);
        labs.cust.draw("Customer line", st.short > 0 ? "SHORT " + st.short.toFixed(0) + " units" : "took " + st.x.toFixed(0) + " units", st.short > 0);
        labs.floor.draw("Overflow stock area", over ? over + (over === 1 ? " bin" : " bins") + " on the floor" : "empty", over > 20);
        andon.material.color.setHex(st.short > 0 ? 0xff3b2f : 0x3ddc6a); andon.material.emissive.setHex(st.short > 0 ? 0xff3b2f : 0x3ddc6a); andon.material.emissiveIntensity = st.short > 0 ? 1.2 + 1.2 * Math.sin(t * 8) : 1.6;
        const working = push ? st.started > 0 : (st.pipe.length > 0); cellLamp.material.color.setHex(working ? 0x3ddc6a : 0x404448); cellLamp.material.emissive.setHex(working ? 0x3ddc6a : 0x000000); mv1.tick(t, working); mv2.tick(t + 1, working);
      } else { labs.rack.draw("Supermarket", "empty", false); labs.cell.draw("Machining cell", "ready", false); labs.board.draw("Kanban board", "press Run", false); labs.cust.draw("Customer line", "waiting for the first period", false); labs.floor.draw("Overflow stock area", "empty", false); mv1.tick(t, false); mv2.tick(t, false); }
      /* bins in flight */
      for (let q = flying.length - 1; q >= 0; q--) { const f = flying[q]; f.t += dt / f.d; if (f.t >= 1) { flying.splice(q, 1); continue; } if (f.t < 0) continue; const u = f.t, e = u * u * (3 - 2 * u); putBin(nb++, [f.a[0] + (f.b[0] - f.a[0]) * e, f.a[1] + (f.b[1] - f.a[1]) * e + Math.sin(u * Math.PI) * 0.9, f.a[2] + (f.b[2] - f.a[2]) * e], f.f, Math.PI / 2 * (1 - e)); }
      bins.count = nb; fills.count = nb; cards.count = nc; bins.instanceMatrix.needsUpdate = true; fills.instanceMatrix.needsUpdate = true; cards.instanceMatrix.needsUpdate = true; if (cards.instanceColor) cards.instanceColor.needsUpdate = true;
      S.draw();
    },
    camera(name) {
      if (name === "rack") S.camera([-1, 6, 15], [0, 1.2, -3]);
      else if (name === "board") S.camera([-5, 4, 7], [-7.4, 1.7, -7.2]);
      else if (name === "customer") S.camera([6, 5, 12], [14, 1.2, 0]);
      else if (name === "top") S.camera([0, 52, 0.01], [0, 0, 0]);
      else S.camera([-3, 17, 25], [-1, 0, -1]);
    },
    nudge: S.nudge, dispose() { S.dispose(); }, snapshotPNG() { try { return S.canvas.toDataURL("image/png"); } catch (e) { return null; } }
  };
  view.camera("overview");
  return view;
}
window.PK3D = { create: (h, o) => ((o && o.renderer) || kit.webglOK() ? create(h, o) : null), version: 1 };
window.dispatchEvent(new Event("pk3d-ready"));
