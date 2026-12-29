/* Poka-Yoke: Prevent the Mistake. Everyday activity in the plant: forklift, walkers, a truck at the dock, moving machine parts. Visual only; no game numbers come from here. */
import * as THREE from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { create as createFleet } from "../../vendor/fleet/lg-fleet.js";
import { newWorker } from "./pcx-detail.js?v=3";
import { mat, box, cyl, ctex, ST_X, BELT } from "./pcx-scene.js?v=3";

export function addLife(S3, speed) {
  const { scene, root, stationG, people } = S3;
  const reduced = !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  const T = { t: 0, move: [], fns: [] };

  /* ground outside the hall and painted floor markings */
  const apron = new THREE.Mesh(new THREE.PlaneGeometry(400, 400), new THREE.MeshStandardMaterial({ color: 0x5c6166, roughness: 0.95 })); apron.rotation.x = -Math.PI / 2; apron.position.y = -0.04; apron.receiveShadow = true; scene.add(apron);
  const yellow = mat(0xf0c23a, 0.6), green = mat(0x2f9e5b, 0.6);
  const line = (x, z, w, d, m) => { const o = new THREE.Mesh(new THREE.PlaneGeometry(w, d), m); o.rotation.x = -Math.PI / 2; o.position.set(x, 0.02, z); o.receiveShadow = true; root.add(o); };
  line(2, 3.6, 40, 0.14, yellow); line(2, 8.4, 40, 0.14, yellow); line(2, -3.9, 40, 0.14, yellow);               // forklift aisle and walkway edges
  for (let i = 0; i < 18; i++) line(-17 + i * 2.4, 6.0, 1.2, 0.1, mat(0xffffff, 0.6));                                // aisle centre dashes
  [-13, -6.5, 0, 6.5, 13].forEach((x) => { line(x, 2.9, 3.4, 0.5, green); });                                         // operator standing zones
  for (let k = 0; k < 8; k++) line(-19 + k * 0.5, -5.2, 0.28, 1.6, k % 2 ? yellow : mat(0x23272b, 0.7));               // hazard strip on the back aisle

  /* bollards and a few real-looking details */
  [-18.5, -0.5, 18.2].forEach((x) => { cyl(root, 0.16, 1.1, x, 0.55, 3.6, yellow); });
  box(root, 0.5, 1.6, 0.4, -19.2, 0.8, -7.8, mat(0xd8392b, 0.5)); box(root, 0.44, 0.34, 0.1, -19.2, 1.2, -7.57, mat(0xffffff, 0.5));    // fire extinguisher cabinet
  [-14, 0, 14].forEach((x) => { box(root, 5, 0.12, 0.5, x, 7.6, 0, mat(0xfafafa, 0.4, 0, { emissive: 0xffffee, emissiveIntensity: 0.9 }), false); box(root, 0.05, 1.1, 0.05, x - 2, 8.1, 0, mat(0x3a4e63, 0.5)); box(root, 0.05, 1.1, 0.05, x + 2, 8.1, 0, mat(0x3a4e63, 0.5)); });

  /* material staging: pallets with stretch-wrapped cartons, and totes */
  const carton = mat(0xc99b62, 0.85), wood = mat(0x9a7547, 0.9), wrap = mat(0xcfe6f5, 0.15, 0, { transparent: true, opacity: 0.35 });
  const palletStack = (x, z, n) => { const g = new THREE.Group(); g.position.set(x, 0, z); root.add(g); box(g, 1.3, 0.14, 1.1, 0, 0.1, 0, wood); for (let i = 0; i < n; i++) for (let a = 0; a < 2; a++) for (let b = 0; b < 2; b++) box(g, 0.56, 0.4, 0.48, -0.3 + a * 0.6, 0.37 + i * 0.41, -0.26 + b * 0.52, carton); box(g, 1.26, 0.41 * n + 0.04, 1.06, 0, 0.18 + 0.205 * n, 0, wrap, false); return g; };
  palletStack(-17.6, 8.0, 3); palletStack(-15.6, 8.0, 2); palletStack(8.8, 8.0, 2); palletStack(16.2, 8.0, 3);
  [-8.5, 4.5].forEach((x) => { for (let i = 0; i < 3; i++) box(root, 0.7, 0.4, 0.5, x + i * 0.75, 0.2, 7.6, mat(i % 2 ? 0x2f6aa8 : 0xee8b2d, 0.6)); });

  /* fleet: forklift hauling between staging pallets, two people walking the aisles, a truck loading at the customer dock */
  const fleet = createFleet(THREE, { scene, mergeGeometries, yardY: 0, reduced });
  const pg = fleet.palletGeo("carton");
  const hauler = fleet.addHauler({ palletGeo: pg, palletMat: fleet.matte, home: [-15.5, 6.2], heading: 0, color: 0xe8b83a, vest: 0x2fb870 });
  const stops = [[-15.5, 6.2], [-3, 6.2], [9, 6.2], [15.5, 6.2]]; let leg = 0, gap = 2.5;
  const betterWalkers=[];
  function addWalker(opts){
    const w=fleet.addWalker(opts);[...w.group.children].forEach(o=>o.visible=false);
    const b=newWorker(w.group,0,0,betterWalkers.length+1,opts.vest,{mat,box,cyl,ctex});b.rotation.y=-Math.PI/2;betterWalkers.push({w,b});return w;
  }
  addWalker({ pts: [[-18, 3.05], [-4, 3.05], [10, 3.05], [18, 3.05]], speed: 1.1, vest: 0xe8b83a, shirt: 0x2f6aa8, phase: 0.2 });
  addWalker({ pts: [[18, -4.6], [6, -4.6], [-6, -4.6], [-18, -4.6]], speed: 0.95, vest: 0xe36a2c, shirt: 0x4a525b, phase: 0.6 });
  addWalker({ pts: [[-12, 3.05], [-10.5, 3.05]], speed: 0.5, vest: 0x2fb870, shirt: 0xdfe5ea, phase: 0 });
  // dock on the east side: the trailer backs in along the z axis; the forklift loads from beside the customer box
  const dg = new THREE.Group(); dg.position.set(23.6, 0, 3.4); dg.rotation.y = Math.PI / 2; scene.add(dg);
  const dockFleet = createFleet(THREE, { scene: dg, mergeGeometries, yardY: 0, reduced });
  const dock = dockFleet.addDock({ name: "Customer pickup", bare: true, wallX: 0, zd: 0, k: 1, mode: "load", cab: 0x2d5a8a, logo: "CUSTOMER", logoBg: "#eceae4", logoFg: "#2d5a8a", palletGeo: dockFleet.palletGeo("carton"), palletMat: dockFleet.matte, trips: 3, target: [4.8, 0], park: [2.8, 2.8], parkHeading: Math.PI / 2, fkColor: 0xe8b83a, vest: 0x2fb870 });
  let dockWait = 4;

  /* machine motion: press ram at station 3, sweeping scanner at station 4, spinning beacons, belt marks */
  const ram = box(stationG[2], 0.5, 1.0, 0.5, 0.2, 1.91, -2.49, mat(0xe38b2c, 0.5, 0.3)); const ramBase = ram.position.y;
  const scan = box(stationG[3], 0.08, 0.04, 1.5, 0.3, 1.5, -1.6, new THREE.MeshBasicMaterial({ color: 0xff3b2f })); scan.userData.base = scan.position.x;
  const beacons = ST_X.map((x, i) => { const m = new THREE.Mesh(new THREE.SphereGeometry(0.16, 12, 10), new THREE.MeshBasicMaterial({ color: 0x35d07f })); m.position.set(x - 2.0, 3.75, -0.2); root.add(m); return m; });
  const marks = []; for (let x = BELT.x0 + 0.6; x < BELT.x1; x += 1.3) { const m = box(root, 0.07, 0.025, 1.2, x, BELT.y - 0.1, BELT.z, mat(0x4a5055, 0.8), false); marks.push(m); }
  const span = BELT.x1 - BELT.x0;

  return {
    update(dt, line) {
      T.t += dt; const t = T.t;
      fleet.update(dt); dockFleet.update(dt);
      betterWalkers.forEach(({w,b})=>{const ul=b.userData;ul.legs.forEach((q,k)=>q.rotation.x=w.legs[k].rotation.z);ul.aL.rotation.x=w.arms[0].rotation.z;ul.aR.rotation.x=w.arms[1].rotation.z;ul.aL.userData.fore.rotation.x=.18;ul.aR.userData.fore.rotation.x=.18;});
      gap -= dt; if (!hauler.busy && gap <= 0 && !reduced) { const a = stops[leg % 4], b = stops[(leg + 1) % 4]; if (hauler.haul(a, b, pg)) { leg++; gap = 3; } }
      dockWait -= dt; if (dockWait <= 0) { dockWait = 70; dock.request && dock.request(3); }
      if (reduced) return;
      const active=!!line&&!line.done; const tLine=active?line.t:0;
      ram.position.y=ramBase+(active?Math.max(0,Math.sin(tLine*6))*-.55:0);
      scan.position.x=scan.userData.base+(active?Math.sin(tLine*4)*.9:0);scan.visible=active;beacons.forEach((b,i)=>{const ev=active&&line.evs.some(e=>e.st===i+1&&e.t<=tLine&&tLine-e.t<.65&&e.type!=="prevented");b.material.color.setHex(ev?0xffa928:active?0x35d07f:0x577b75);});
      marks.forEach((m) => { m.position.x += active ? dt * speed * 0.25 : 0; if (m.position.x > BELT.x1 - 0.3) m.position.x -= span - 0.6; });
      people.forEach((p,i)=>{p.rotation.y=(active?Math.sin(t*.6+i*1.7)*.075:0);p.position.y=0;});
    }
  };
}
