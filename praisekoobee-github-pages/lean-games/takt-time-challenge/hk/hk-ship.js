/* Takt Time Challenge: the shipping side, worked out as pure functions of the shift clock. Nothing here draws or keeps state,
   so the scene always shows what the simulation says at time t (and replays or jumps in time stay correct).
   Doors that pass the finish line complete are lowered into a steel door rack under the end of the rail. A full rack rolls
   to the pick-up position, a forklift lifts it, carries it up the dock ramp into a trailer backed up to the dock door and sets it
   down. After two racks the dock door closes, the trailer leaves and the next one backs in. Unfinished doors are swung off the rail
   into a separate set-aside rack. Durations are in seconds at normal game speed and are converted with RATE. */
import { RATE, SP, XF, BELT_Z, SLOTSP, RACK_N, RACK_L, XL, XR, zcOf, ZQ, DOCK, PARK, XM, CAGE } from "./hk-const.js";

export const ease = (u) => (u <= 0 ? 0 : u >= 1 ? 1 : u * u * (3 - 2 * u));
const clamp01 = (u) => Math.max(0, Math.min(1, u));
const cache = new WeakMap();
export const planOf = (sim) => { if (!sim) return null; let p = cache.get(sim); if (!p) { p = build(sim); cache.set(sim, p); } return p; };

/* Lengths used by the forklift: R is the middle of its front axle. The rack centre sits this far ahead of R when carried. */
export const FORK = { carriage: 1.0, tip: 3.3, rackAhead: 1.0 + RACK_L / 2 };
export const TRAILER_SLOT = [DOCK.rear + 2.9];   // rack centre inside the trailer (one rack and one door line per truck)
const rampY = (x) => DOCK.deck * ease(clamp01((x - DOCK.ramp0) / (DOCK.ramp1 - DOCK.ramp0)));
export const groundAt = rampY;

function build(sim) {
  const tk = sim.takt, v = SP / tk, S = (s) => s * RATE, Dl = 0.5 * tk, Dsh = 0.35 * tk;
  const doors = sim.hooks.map((h) => ({ k: h.k, caught: h.caught, due: h.due, arr: 0, slot: -1, rack: -1 }));
  const list = doors.filter((d) => d.caught), G = Math.ceil(list.length / RACK_N), racks = [], trucks = [], segs = [];
  let rackReady = -Infinity, Rfree = -Infinity, prevJobEnd = -Infinity;
  const nT = G; for (let j = 0; j < nT; j++) trucks.push({ j, racks: [], arrStart: j ? Infinity : -Infinity, arrEnd: j ? Infinity : -Infinity, closeStart: Infinity, closeEnd: Infinity, leaveStart: Infinity, gone: Infinity, openAt: j ? Infinity : -Infinity });
  for (let g = 0; g < G; g++) {
    const r = { g, ks: list.slice(g * RACK_N, (g + 1) * RACK_N).map((d) => d.k), lowerStart: [], lowerEnd: [] }; racks.push(r); r.ready = rackReady;
    let prevEnd = -Infinity;
    r.ks.forEach((k, j) => { const d = doors[k]; d.arr = d.due + (XL - XF) / v; const start = Math.max(d.arr, j === 0 ? rackReady : prevEnd + Dsh); d.slot = j; d.rack = g; r.lowerStart.push(start); r.lowerEnd.push(start + Dl); prevEnd = start + Dl; });
    r.tFull = prevEnd; r.tR0 = Math.max(r.tFull + S(0.3), Rfree); r.atR = r.tR0 + S(2.4); r.slideNext = r.tR0 + S(0.9); rackReady = r.slideNext + S(2.6);
    r.lastSlot = r.ks.length - 1; r.zEnd = zcOf(r.lastSlot);
    // ---- the forklift job for this rack ----
    const tr = g, T = trucks[tr], n = 0, front = r.zEnd + RACK_L / 2, Rz = front + FORK.carriage, A = [XR, Rz + 3.0];
    let t = Math.max(prevJobEnd, r.atR - S(3.3)); r.jobStart = t;
    const mv = (dur, p0, a0, p1, a1, dir, F0, F1, tl0, tl1, kind) => { segs.push({ t0: t, t1: t + dur, p0, a0, p1, a1, dir, F0, F1, tl0, tl1, kind: kind || "move", g }); t += dur; };
    const F_LOW = 0.06, F_UP = 0.95, TILT = 0.12, up = -Math.PI / 2;
    mv(S(2.0), [PARK.x, PARK.z], PARK.a, A, up, 1, F_LOW, F_LOW, 0, 0, "drive");
    mv(S(1.3), A, up, [XR, Rz], up, 1, F_LOW, F_LOW, 0, 0, "drive");
    mv(S(0.4), [XR, Rz], up, [XR, Rz], up, 1, F_LOW, F_LOW, 0, 0, "hold");
    r.liftStart = t; mv(S(1.2), [XR, Rz], up, [XR, Rz], up, 1, F_LOW, F_UP, 0, TILT, "lift"); r.liftEnd = t; Rfree = t;
    const LANE = [XR - 2.0, DOCK.z];
    mv(S(3.0), [XR, Rz], up, LANE, 0, -1, F_UP, F_UP, TILT, TILT, "drive");
    const enter = Math.max(t, T.openAt === -Infinity ? -Infinity : T.openAt); if (enter > t) mv(enter - t, LANE, 0, LANE, 0, 1, F_UP, F_UP, TILT, TILT, "hold");
    const Rset = TRAILER_SLOT[n] - FORK.rackAhead; r.slotX = TRAILER_SLOT[n]; r.truck = tr; r.n = n;
    mv(S(3.6), LANE, 0, [Rset, DOCK.z], 0, 1, F_UP, F_UP, TILT, 0.02, "drive");
    r.lowerFrom = t; mv(S(1.8), [Rset, DOCK.z], 0, [Rset, DOCK.z], 0, 1, F_UP, F_LOW, 0.02, 0, "lower"); r.setEnd = t;
    mv(S(0.5), [Rset, DOCK.z], 0, [Rset, DOCK.z], 0, 1, F_LOW, 0, 0, 0, "hold");
    mv(S(2.6), [Rset, DOCK.z], 0, [DOCK.ramp0 - 1.2, DOCK.z], 0, -1, 0, F_LOW, 0, 0, "drive");
    mv(S(3.0), [DOCK.ramp0 - 1.2, DOCK.z], 0, [PARK.x, PARK.z], PARK.a, -1, F_LOW, F_LOW, 0, 0, "drive");
    r.jobEnd = t; prevJobEnd = t; T.racks.push(g);
    {                                                    // the rack is in: close the dock door and let the truck go
      T.closeStart = r.setEnd + S(3.2); T.closeEnd = T.closeStart + S(2.0); T.leaveStart = T.closeEnd + S(0.5); T.gone = T.leaveStart + S(5.0);
      if (trucks[tr + 1]) { const N = trucks[tr + 1]; N.arrStart = T.leaveStart + S(2.5); N.arrEnd = N.arrStart + S(5.0); N.openAt = N.arrEnd + S(1.6); }
    }
  }
  trucks.forEach((T) => { const rs = T.racks.map((g) => racks[g]); if (rs.length) { const a = doors[rs[0].ks[0]].k + 1, b = doors[rs[rs.length - 1].ks[rs[rs.length - 1].ks.length - 1]].k + 1; T.text = "Truck " + (T.j + 1) + ": orders " + a + " to " + b; } else T.text = "Truck " + (T.j + 1); });
  // set-aside rack: unfinished doors swing off the rail at XM and are lowered into it
  let m = 0; const aside = [];
  doors.forEach((d) => { if (d.caught) return; const x0 = d.due + (XM - XF) / v, swing = 0.7 * tk; d.swingStart = x0; d.swingEnd = x0 + swing; d.lowerStart = d.swingEnd; d.lowerEnd = d.swingEnd + Dl; d.slot = m++; aside.push(d); });
  const end = Math.max(sim.end, ...trucks.map((T) => (T.gone === Infinity ? 0 : T.gone)), ...doors.map((d) => d.lowerEnd || 0));
  return { sim, tk, v, doors, racks, trucks, segs, G, aside, end, rate: RATE, caught: list.length };
}

/* ---- queries ---- */
export function doorPose(plan, k, t) {                 // a door on or just after the rail
  const d = plan.doors[k], tk = plan.tk, v = plan.v, enter = k * tk, due = d.due;
  if (t <= due) return { phase: "line", x: XF - (due - t) * v, y: 1.2, z: BELT_Z, rot: 0 };
  if (d.caught) {
    const x = Math.min(XF + (t - due) * v, XL);
    if (t < d.lowerStart) return { phase: "carry", x, y: 1.2, z: BELT_Z, rot: 0 };
    const u = ease((t - d.lowerStart) / (0.5 * tk)); if (t >= d.lowerEnd) return { phase: "settled" };
    return { phase: "lower", x: XL, y: 1.2 + (0.35 - 1.2) * u, z: BELT_Z, rot: 0 };
  }
  const x = Math.min(XF + (t - due) * v, XM);
  if (t < d.swingStart) return { phase: "carry", x, y: 1.2, z: BELT_Z, rot: 0 };
  const zt = CAGE.z0 - Math.min(d.slot, RACK_N - 1) * SLOTSP;
  if (t < d.swingEnd) { const u = ease((t - d.swingStart) / (d.swingEnd - d.swingStart)); return { phase: "swing", x: XM, y: 1.2, z: BELT_Z + (zt - BELT_Z) * u, rot: 0 }; }
  if (t < d.lowerEnd) { const u = ease((t - d.lowerStart) / (0.5 * tk)); return { phase: "lower", x: XM, y: 1.2 + (0.35 - 1.2) * u, z: zt, rot: 0 }; }
  return { phase: "settled" };
}

/* The filling rack (g) while doors are lowered into it, then its slide to the pick-up spot, then the forklift. */
export function rackPose(plan, g, t) {
  const r = plan.racks[g]; if (!r) return null;
  const tk = plan.tk, S = (s) => s * RATE;
  // before it slides in: waiting in the lane behind
  const slideIn0 = g === 0 ? -Infinity : plan.racks[g - 1].slideNext, slideIn1 = r.ready;
  if (t < slideIn0) { let n = 0; for (let q = 0; q < g; q++) if (plan.racks[q].slideNext > t) n++; const nn = Math.max(1, n); return { x: XL, y: 0, z: ZQ(nn), rot: 0, where: "queue" }; }
  const dur = S(2.6);
  if (t < slideIn1) { const u = ease((t - slideIn0) / dur), from = ZQ(1); return { x: XL, y: 0, z: from + (zcOf(0) - from) * u, rot: 0, where: "slide" }; }
  // filling: the rack steps back one slot after each door
  const Dsh = 0.35 * tk; let z = zcOf(0);
  for (let j = 1; j < r.ks.length; j++) z -= SLOTSP * ease((t - r.lowerEnd[j - 1]) / Dsh);
  if (t < r.tR0) return { x: XL, y: 0, z, rot: 0, where: "fill" };
  if (t < r.atR) { const u = ease((t - r.tR0) / (r.atR - r.tR0)); return { x: XL + (XR - XL) * u, y: 0, z, rot: 0, where: "roll" }; }
  if (t < r.liftStart) return { x: XR, y: 0, z, rot: 0, where: "wait" };
  if (t >= r.setEnd) return { where: "truck", g };
  return { where: "fork" };
}

export function forkliftPose(plan, t) {
  const segs = plan ? plan.segs : []; let sg = null, last = null;
  for (const s of segs) { if (t >= s.t0) { last = s; if (t <= s.t1) { sg = s; break; } } else break; }
  const use = sg || last;
  if (!use) return { x: PARK.x, z: PARK.z, a: PARK.a, F: 0.06, tilt: 0, speed: 0, kind: "park", g: -1, y: 0, pitch: 0 };
  const u = sg ? clamp01((t - sg.t0) / (sg.t1 - sg.t0)) : 1, s = ease(u);
  let x, z, a, speed = 0;
  if (use.kind === "hold" || use.kind === "lift" || use.kind === "lower") { x = use.p1[0]; z = use.p1[1]; a = use.a1; } else {
    const p0 = use.p0, p1 = use.p1, dx = p1[0] - p0[0], dz = p1[1] - p0[1], L = Math.hypot(dx, dz) * 1.25, d = use.dir;
    const T0 = [d * Math.cos(use.a0) * L, d * Math.sin(use.a0) * L], T1 = [d * Math.cos(use.a1) * L, d * Math.sin(use.a1) * L];
    const h00 = 2 * s ** 3 - 3 * s ** 2 + 1, h10 = s ** 3 - 2 * s ** 2 + s, h01 = -2 * s ** 3 + 3 * s ** 2, h11 = s ** 3 - s ** 2;
    x = h00 * p0[0] + h10 * T0[0] + h01 * p1[0] + h11 * T1[0]; z = h00 * p0[1] + h10 * T0[1] + h01 * p1[1] + h11 * T1[1];
    const d00 = 6 * s ** 2 - 6 * s, d10 = 3 * s ** 2 - 4 * s + 1, d01 = -6 * s ** 2 + 6 * s, d11 = 3 * s ** 2 - 2 * s;
    const vx = d00 * p0[0] + d10 * T0[0] + d01 * p1[0] + d11 * T1[0], vz = d00 * p0[1] + d10 * T0[1] + d01 * p1[1] + d11 * T1[1];
    a = Math.atan2(vz, vx); if (d < 0) a += Math.PI; if (Math.hypot(vx, vz) < 1e-6) a = use.a1;
    speed = sg ? Math.hypot(vx, vz) * 6 * u * (1 - u) / ((use.t1 - use.t0) / RATE || 1) : 0;
  }
  const F = use.F0 + (use.F1 - use.F0) * ease(u), tilt = use.tl0 + (use.tl1 - use.tl0) * ease(u);
  const y = rampY(x);
  return { x, z, a, F, tilt, speed, kind: use.kind, g: use.g, y, pitch: Math.cos(a) > 0 ? Math.atan2(y - rampY(x - 1.9), 1.9) : -Math.atan2(y - rampY(x + 1.9), 1.9) };
}

export function truckPose(plan, j, t) {
  const T = plan.trucks[j]; if (!T) return null; const S = (s) => s * RATE;
  let off = 0, vis = true, door = 1;
  if (t < T.arrStart) { off = 70; vis = j === 0 ? true : false; if (j === 0) off = 0; }
  else if (t < T.arrEnd) { const u = (t - T.arrStart) / (T.arrEnd - T.arrStart); off = 70 * (1 - u) * (1 - u); }
  else if (t < T.leaveStart) off = 0; else if (t < T.gone) { const u = (t - T.leaveStart) / (T.gone - T.leaveStart); off = 70 * u * u; } else { off = 70; vis = false; }
  const open = j === 0 ? 1 : 0;
  let sink = 0; T.racks.forEach((g) => { sink -= 0.07 * ease((t - plan.racks[g].setEnd) / S(1.0)); });
  return { off, vis, sink, light: t >= T.leaveStart - S(0.6) ? "red" : t < T.openAt ? "red" : "green", open };
}
export function dockDoor(plan, t) {      // 1 = open, 0 = closed
  if (!plan || !plan.trucks.length) return 1; let val = 1;
  plan.trucks.forEach((T, i) => { if (i > 0 && t >= T.arrEnd) val = ease((t - T.arrEnd) / (T.openAt - T.arrEnd)); if (t >= T.closeStart) val = 1 - ease((t - T.closeStart) / (T.closeEnd - T.closeStart)); });
  return val;
}
export function shippedCount(plan, t) { if (!plan) return 0; let n = 0; plan.racks.forEach((r) => { if (t >= r.setEnd) n += r.ks.length; }); return n; }
export function currentTruck(plan, t) { if (!plan || !plan.trucks.length) return null; let c = plan.trucks[0]; plan.trucks.forEach((T) => { if (t >= T.arrStart && t < T.gone) c = T; }); return c; }
export const idle = (plan, t) => !plan || t >= plan.end;
