/* Shipping dock for the Lean Sensei 3D plants: raised loading slab at the open end of the hall, asphalt yard, road,
   and the fleet module's truck + forklift loading routine. Usage:
   const dk = addDock(kit, S, { xEdge: 26, z: 0, label: "Customer", logo: "CUSTOMER", cab: 0x2f5d8c });
   dk.request(3) sends a truck that is loaded with 3 pallets; dk.update(dt) every frame. Lean Games fleet module is reused as it is. */
import { create as createFleet } from "/lean-games/vendor/fleet/lg-fleet.js";

export function addDock(kit, S, o) {
  const THREE = kit.THREE, reduced = !!(window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches);
  const xe = o.xEdge, z0 = o.z || 0, depth = 8.5, hw = 4.6, g = new THREE.Group(); S.statics.add(g);
  /* raised slab (1.2 m, truck-bed height) with a short ramp from the hall floor */
  const slabM = new THREE.MeshStandardMaterial({ color: 0x77736c, roughness: 0.9 });
  const slab = new THREE.Mesh(new THREE.BoxGeometry(depth, 1.2, hw * 2), slabM); slab.position.set(xe + depth / 2, 0.6, z0); slab.castShadow = slab.receiveShadow = true; g.add(slab);
  const ramp = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.12, hw * 2), slabM); ramp.position.set(xe - 1.6, 0.52, z0); ramp.rotation.z = Math.atan2(1.2, 4.2) * -1; ramp.receiveShadow = true; g.add(ramp);
  const edge = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.14, hw * 2), new THREE.MeshStandardMaterial({ color: 0xe0b020, roughness: 0.7 })); edge.position.set(xe + depth - 0.1, 1.27, z0); g.add(edge);
  /* yard: ground slightly below zero so the road sits under the trailer bed */
  const fg = new THREE.Group(); fg.position.set(xe + depth, 1.2, z0); fg.rotation.y = Math.PI; S.statics.add(fg);
  const fleet = createFleet(THREE, { scene: fg, mergeGeometries: kit.mergeGeometries, yardY: -1.2, reduced });
  const dock = fleet.addDock({ name: o.label || "Customer pickup", bare: true, wallX: 0, zd: 0, k: 1, mode: o.mode || "load", cab: o.cab || 0x2f5d8c, logo: o.logo || "CUSTOMER", logoBg: "#eceae4", logoFg: "#2d5a8a", palletGeo: fleet.palletGeo("carton"), palletMat: fleet.matte, trips: 3, target: [4.6, 0], park: [2.6, 2.6], parkHeading: Math.PI / 2, fkColor: 0xe0ac2b });
  const yq = fleet.addAsphalt(-90, 0, -36, 36); yq.position.y = -1.18;
  fleet.addRoad({ wallX: 0, zMin: -36, zMax: 36, lamps: [-26, 0, 26] });
  if (reduced) fleet.setMotion(false);
  const api = { fleet, dock, request: (n) => { if (!reduced || true) dock.request(n || 3); }, update: (dt) => { fleet.update(dt); } };
  api.amb = o.ambient === false ? null : (o.ambientFirst || 6);
  api.tick = (dt, idleSim) => { api.update(dt); if (api.amb != null && idleSim) { api.amb -= dt; if (api.amb <= 0) { api.amb = o.ambientEvery || 40; dock.request(3); } } };
  return api;
}
