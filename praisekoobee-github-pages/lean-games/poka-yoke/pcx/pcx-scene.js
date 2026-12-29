/* Poka-Yoke: Prevent the Mistake. The 3D plant. It draws what the engine decided and has no rules of its own. */
import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { concreteTexture, brushedTexture, unitGeometry, newWorker, detailHall, detailStation } from "./pcx-detail.js?v=3";

export const ST_X = [-13, -6.5, 0, 6.5, 13];
export const BELT = { z: -1.6, y: 1.05, x0: -17, x1: 17.5 };
export const STATIONS = [
  { name: "Component assembly", text: "Operators fit components into a fixture. A part can be placed in the wrong orientation here." },
  { name: "Fastener installation", text: "Each product needs four fasteners. Counting is the natural check." },
  { name: "Machine processing", text: "Three operations in a fixed order: position, secure, verify." },
  { name: "Quality inspection", text: "People or sensors check work after it is done. Detection happens here." },
  { name: "Packaging", text: "Labels are applied and checked before shipping to the customer." }
];
const mc = {};
export const mat = (c, r = 0.6, m = 0, o = {}) => { const k = [c, r, m, JSON.stringify(o)].join("|"); return mc[k] || (mc[k] = new THREE.MeshStandardMaterial(Object.assign({ color: c, roughness: r, metalness: m }, o))); };
export const box = (p, w, h, d, x, y, z, m, cast = true) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); o.position.set(x, y, z); o.castShadow = cast; o.receiveShadow = true; p.add(o); return o; };
export const cyl = (p, r, h, x, y, z, m, seg = 18) => { const o = new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, seg), m); o.position.set(x, y, z); o.castShadow = true; p.add(o); return o; };
export function ctex(w, h, draw) { const c = document.createElement("canvas"); c.width = w; c.height = h; draw(c.getContext("2d"), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; }
const text = (s, w, h, bg, fg, px) => ctex(w, h, (g) => { g.fillStyle = bg; g.fillRect(0, 0, w, h); g.fillStyle = fg; g.font = "700 " + px + "px Arial"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(s, w / 2, h / 2 + 2); });

export function createScene(stage, canvas, nogl) {
  let renderer;
  try { renderer = new THREE.WebGLRenderer({ canvas, antialias: true }); } catch (e) { nogl.hidden = false; }
  const scene = new THREE.Scene(); scene.background = new THREE.Color(0xc6d3d7); scene.fog = new THREE.Fog(0xc6d3d7, 100, 245);
  const camera = new THREE.PerspectiveCamera(40, 2, 0.1, 255); let controls;
  if (renderer) {
    const compact = matchMedia("(max-width:760px)").matches; renderer.setPixelRatio(Math.min(devicePixelRatio || 1, compact?1.2:1.5)); renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap; renderer.shadowMap.autoUpdate=false; renderer.shadowMap.needsUpdate=true;
    renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = .91; renderer.outputColorSpace = THREE.SRGBColorSpace;
    const pm = new THREE.PMREMGenerator(renderer); scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture; scene.environmentIntensity = .70;
    controls = new OrbitControls(camera, canvas); controls.enableDamping = true; controls.maxPolarAngle = Math.PI * 0.48; controls.minDistance = 4; controls.maxDistance = 210; controls.screenSpacePanning = true;
  }
  const sun = new THREE.DirectionalLight(0xfff5e6, 1.7); sun.position.set(-9, 17, 11); sun.castShadow = true; sun.shadow.mapSize.set(matchMedia("(max-width:760px)").matches?1024:2048, matchMedia("(max-width:760px)").matches?1024:2048);
  Object.assign(sun.shadow.camera, { left: -26, right: 26, top: 12, bottom: -10, near: 1, far: 50 }); sun.shadow.bias = -0.0003; sun.shadow.normalBias=.028; scene.add(sun, new THREE.HemisphereLight(0xebf4f5, 0x7b807b, .87));
  const fill=new THREE.DirectionalLight(0xc6e2f1,.48);fill.position.set(13,10,-10);scene.add(fill);

  const root = new THREE.Group(); scene.add(root); const dyn = new THREE.Group(); scene.add(dyn);
  const pickables = []; const stationG = [];
  const floorTex = concreteTexture(ctex), brushed=brushedTexture(ctex), workTop=new THREE.MeshStandardMaterial({color:0xe0e3df,map:brushed,roughness:.48,metalness:.45});
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(80, 32), new THREE.MeshStandardMaterial({ map: floorTex, roughness: 0.87 })); floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; root.add(floor);
  box(root, 80, 9, 0.5, 0, 4.5, -9, mat(0xb9c4c6, 0.9), false); box(root, 80, 1.1, 0.55, 0, 0.9, -9, mat(0x244a73, 0.7), false);
  for (let i = -7; i <= 7; i++) box(root, 3.4, 2.1, 0.1, i * 5, 5.7, -8.7, mat(0x9fc3e0, 0.1, 0.2, { emissive: 0x6d95b8, emissiveIntensity: 0.08 }), false);
  [-20, -9.7, 3.3, 16.3, 26].forEach((x) => { box(root, 0.6, 8.6, 0.6, x, 4.3, -7.2, mat(0x3a4e63, 0.5, 0.4)); box(root, 1, 0.5, 1, x, 0.25, -7.2, mat(0xf0c23a, 0.6)); });
  for (let i = 0; i < 9; i++) { const x = -22 + i * 6; box(root, 0.12, 4.2, 0.9, x, 2.1, -6.2, mat(0x2f6aa8, 0.5, 0.3)); box(root, 5.8, 0.12, 0.9, x + 3, 1.7, -6.2, mat(0xee8b2d, 0.5, 0.3)); box(root, 5.8, 0.12, 0.9, x + 3, 3.2, -6.2, mat(0xee8b2d, 0.5, 0.3)); [1.8, 3.3].forEach((y) => { for (let j = 0; j < 3; j++) box(root, 1.2, 0.8, 0.7, x + 0.9 + j * 1.9, y + 0.4, -6.2, mat(j % 2 ? 0xc99a62 : 0xb9874e, 0.8)); }); }
  // belt through all stations
  const bl = BELT.x1 - BELT.x0, bx = (BELT.x0 + BELT.x1) / 2;
  box(root, bl, 0.22, 1.3, bx, BELT.y - 0.25, BELT.z, mat(0x24282c, 0.7, 0.2)); box(root, bl, 0.5, 0.1, bx, BELT.y - 0.5, BELT.z + 0.68, mat(0x7d8790, 0.4, 0.8)); box(root, bl, 0.5, 0.1, bx, BELT.y - 0.5, BELT.z - 0.68, mat(0x7d8790, 0.4, 0.8));
  for (let x = BELT.x0 + 1; x < BELT.x1; x += 2.4) box(root, 0.14, BELT.y - 0.4, 0.14, x, (BELT.y - 0.4) / 2, BELT.z, mat(0x606a73, 0.5, 0.6));
  for (let x = BELT.x0 + 0.6; x < BELT.x1; x += 1.3) box(root, 0.05, 0.02, 1.2, x, BELT.y - 0.13, BELT.z, mat(0x3a3f44, 0.8), false);
  // customer dock at the end
  const cu = new THREE.Group(); cu.position.set(BELT.x1 + 2.2, 0, BELT.z); root.add(cu); box(cu, 3, 2.6, 2.8, 0, 1.3, 0, mat(0xf2f2ef, 0.5, 0.1)); box(cu, 3, 0.2, 2.8, 0, 2.7, 0, mat(0x2d64a8, 0.5));
  const sp = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 0.6), new THREE.MeshBasicMaterial({ map: text("CUSTOMER", 256, 64, "#2d64a8", "#fff", 38) })); sp.position.set(0, 2.0, 1.42); cu.add(sp);
  // rework bin marker at each station is added with the stations

  let workerIdx=0;
  function person(x,z,vest){return newWorker(root,x,z,workerIdx++,vest,{mat,box,cyl});}
  const people = [];
  const pick = (mesh, info) => { mesh.userData.info = info; pickables.push(mesh); };
  ST_X.forEach((x, i) => {
    const g = new THREE.Group(); g.position.x = x; root.add(g); stationG.push(g);
    const bench = box(g, 4.4, 0.16, 1.5, 0, 0.92, 0.35, workTop); box(g, 4.2, 0.85, 1.3, 0, 0.42, 0.35, mat(0x6d7b88, 0.55, 0.4)); box(g, 4.4, 0.05, 0.05, 0, 0.98, 1.1, mat(0xe8b83a, 0.5), false);
    pick(bench, { name: "Workbench, " + STATIONS[i].name, text: STATIONS[i].text });
    box(g, 0.1, 2.5, 0.1, -2.0, 2.2, -0.2, mat(0x3a4e63, 0.5, 0.4)); box(g, 1.8, 0.08, 0.3, -1.2, 3.4, -0.2, mat(0xfafafa, 0.4, 0, { emissive: 0xffffee, emissiveIntensity: 0.6 }), false);
    const p = person(x + 1.3, 1.75, i % 2 ? 0xe8b83a : 0xe36a2c); people.push(p);
    const plate = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 0.45), new THREE.MeshBasicMaterial({ map: text((i + 1) + "  " + STATIONS[i].name.toUpperCase(), 512, 90, "#12202b", "#f2eee6", 40) })); plate.position.set(0, 3.9, -0.2); g.add(plate);
    // machine behind the belt
    const mg = new THREE.Group(); mg.position.set(0, 0, -3.7); g.add(mg);
    if (i === 0) { const m = box(mg, 3, 1.1, 1.8, 0, 0.55, 0, mat(0x9aa3ab, 0.5, 0.6)); cyl(mg, 0.3, 3, 0, 2.2, 0, mat(0xe8b83a, 0.4, 0.3)); box(mg, 0.34, 0.34, 2.4, 0, 3.6, 1.0, mat(0xe8b83a, 0.4, 0.3)); box(mg, 0.5, 0.5, 0.6, 0, 3.6, 2.4, mat(0x2a2d30, 0.5, 0.6)); pick(m, { name: "Press feeder", text: "Feeds the components to the assembly bench." }); }
    else if (i === 1) { const m = box(mg, 3.2, 2.0, 1.8, 0, 1.0, 0, mat(0xf3f5f7, 0.35, 0.2)); box(mg, 3.2, 0.25, 1.8, 0, 2.1, 0, mat(0x2fb3a3, 0.4)); box(mg, 2.8, 0.8, 0.06, 0, 1.3, 0.93, mat(0x7fb6e0, 0.1, 0.1, { transparent: true, opacity: 0.65 }), false); pick(m, { name: "Fastening cell", text: "Supplies bolts to the fastener installation bench." }); }
    else if (i === 2) { const m = box(mg, 3.6, 2.6, 2.2, 0, 1.3, 0, mat(0xd8dadc, 0.4, 0.3)); box(mg, 3.6, 0.35, 2.2, 0, 2.75, 0, mat(0xe38b2c, 0.5, 0.2)); box(mg, 1.8, 1.4, 0.06, -0.3, 1.5, 1.12, mat(0x8fb8d6, 0.1, 0.2, { transparent: true, opacity: 0.6 }), false); box(mg, 0.7, 0.9, 0.5, 1.5, 1.4, 1.3, mat(0x23282d, 0.5, 0.4)); pick(m, { name: "Machining center", text: "Processes the part after it is positioned, secured and verified." }); }
    else if (i === 3) { const m = box(mg, 3, 1.1, 1.6, 0, 0.55, 0, mat(0x9aa3ab, 0.5, 0.6)); box(mg, 0.2, 2.2, 0.2, -1.2, 2.2, 0.6, mat(0x23282d, 0.5, 0.5)); box(mg, 0.2, 2.2, 0.2, 1.2, 2.2, 0.6, mat(0x23282d, 0.5, 0.5)); box(mg, 2.6, 0.2, 0.2, 0, 3.3, 0.6, mat(0x23282d, 0.5, 0.5)); box(mg, 0.5, 0.4, 0.5, 0, 3.0, 0.6, mat(0x2b3138, 0.3, 0.6)); pick(m, { name: "Inspection gauge stand", text: "Checks finished work. It finds errors after they are made." }); }
    else { const m = box(mg, 3, 1.4, 1.8, 0, 0.7, 0, mat(0x2d64a8, 0.4, 0.3)); box(mg, 3, 0.2, 1.8, 0, 1.5, 0, mat(0xdfe5ea, 0.4)); for (let k = 0; k < 3; k++) box(mg, 0.8, 0.7, 0.7, -0.9 + k * 0.9, 1.95, 0, mat(0xc99a62, 0.85)); pick(m, { name: "Carton packer", text: "Packs and labels each product before shipping." }); }
  });
  detailHall(root,{mat,box,cyl,ctex},BELT,ST_X);
  stationG.forEach((g,i)=>detailStation(g,i,{mat,box,cyl,ctex},BELT,pick));
  // components on benches (static dressing)
  box(stationG[1], 0.9, 0.4, 0.6, -1.7, 1.2, 0.15, mat(0x9aa3ab, 0.4, 0.8));

  /* ----- units on the belt ----- */
  const productGeo=unitGeometry();
  const unitPool = [];
  for (let i = 0; i < 70; i++) { const m = new THREE.Mesh(productGeo, new THREE.MeshStandardMaterial({ color: 0xc6cbd0, vertexColors:true, metalness: 0.62, roughness: 0.38 })); m.castShadow = true; m.visible = false; m.layers.set(3); dyn.add(m); unitPool.push(m); }
  const unitPoolB = [];
  for (let i = 0; i < 70; i++) { const m = new THREE.Mesh(productGeo, new THREE.MeshStandardMaterial({ color: 0xc6cbd0, vertexColors:true, metalness: 0.62, roughness: 0.38 })); m.castShadow = true; m.visible = false; m.layers.set(2); dyn.add(m); unitPoolB.push(m); }

  /* ----- devices ----- */
  const yellow = mat(0xf0c23a, 0.45, 0.1), dark = mat(0x23282d, 0.5, 0.5), steel = mat(0xbfc7ce, 0.3, 0.9);
  const led = (c) => new THREE.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: 0.9 });
  function tower(g,x,z){
    cyl(g,.05,1.52,x,1.76,z,dark,10);
    cyl(g,.145,.095,x,2.53,z,dark,16);
    const lenses=[];
    [0x27ac67,0xe8a21a,0xd84937].forEach((c,k)=>{
      const l=new THREE.Mesh(new THREE.CylinderGeometry(.13,.13,.16,18),led(c));l.material.emissiveIntensity=k===0?.9:.04;l.position.set(x,2.68+k*.19,z);g.add(l);lenses.push(l);
      cyl(g,.14,.029,x,2.77+k*.19,z,dark,16);
    });
    lenses[0].userData.lenses=lenses;
    return lenses[0];
  }
  function arch(g, x, z, wide) { box(g, 0.2, 2.2, 0.2, x, 1.1, z - wide, dark); box(g, 0.2, 2.2, 0.2, x, 1.1, z + wide, dark); box(g, 0.3, 0.3, wide * 2 + 0.2, x, 2.2, z, dark); }
  /* returns {group, parts}. stationIndex decides where it goes; positions are relative to the station group. */
  function makeDevice(id, extra) {
    const g = new THREE.Group(), d = { group: g, id };
    const cable=mat(0x293133,.8), buttons=mat(0xc0c7ca,.45,.4);
    if (id === "label_warn") { box(g, 0.08, 1.2, 0.08, 0.2, 1.6, 0.9, dark); const p = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.8, 0.06), new THREE.MeshStandardMaterial({ map: text("THIS SIDE UP", 256, 160, "#f0c23a", "#222", 38) })); p.position.set(0.2, 2.2, 0.9); g.add(p); g.userData.y = 0; d.tag = "Warning label"; }
    else if (id === "keyed") {
      // Real geometry: a raised stop on the right occupies the reversed tab's path;
      // matching clearance on the left permits the correctly oriented bracket.
      box(g,1.8,.14,1.19,0,1.07,.3,steel);
      box(g,1.62,.048,.91,0,1.17,.3,dark);
      for(const z of [-.065,.665])box(g,1.48,.13,.065,-.08,1.235,z,steel);
      box(g,.24,.25,.36,.72,1.29,.30,yellow);box(g,.056,.26,.34,.62,1.305,.3,steel);
      for(const x of [-.76,.76])for(const z of [-.17,.77])cyl(g,.044,.033,x,1.16,z,dark,6);
      box(g,.16,.10,.36,-.91,1.23,.3,steel);
      const keyTag=new THREE.Mesh(new THREE.PlaneGeometry(.42,.12),new THREE.MeshBasicMaterial({map:text("KEY",128,48,"#f0c23a","#1c252a",32)}));
      keyTag.rotation.x=-Math.PI/2;keyTag.position.set(.65,1.42,.31);g.add(keyTag);
      d.ghost=true;d.tag="Keyed fixture";
    }
    else if (id === "checklist") { box(g, 0.08, 1.4, 0.08, 1.0, 1.6, 0.95, dark); const p = new THREE.Mesh(new THREE.BoxGeometry(0.9, 1.1, 0.06), new THREE.MeshStandardMaterial({ map: text("CHECK\n", 200, 260, "#fff", "#111", 30) })); p.position.set(1.0, 2.5, 0.95); g.add(p); d.tag = "Inspection checklist"; }
    else if (id === "counter") {
      // Four real fastener positions, powered nutrunner on spring balancer, count display.
      box(g,1.25,.09,.76,-.14,1.14,.35,steel);box(g,.94,.12,.62,-.14,1.24,.35,dark);
      d.bolts=[];for(let k=0;k<4;k++){const x=-.48+(k%2)*.67,z=.13+Math.floor(k/2)*.44;const washer=cyl(g,.085,.026,x,1.32,z,steel,16);const bolt=cyl(g,.061,.075,x,1.37,z,buttons,6);d.bolts.push(bolt);}
      box(g,.075,1.14,.075,.42,1.60,-.05,dark);box(g,.71,.09,.11,.12,2.17,-.05,dark);
      const bal=cyl(g,.112,.115,-.15,2.16,.02,mat(0xcda13a,.45,.3),12);bal.rotation.x=Math.PI/2;
      cyl(g,.018,.38,-.15,1.89,.02,cable,10);cyl(g,.083,.27,-.15,1.65,.02,mat(0x317a87,.45,.3),12);cyl(g,.036,.13,-.15,1.46,.02,steel,8);
      box(g,1,.5,.62,1.25,1.27,.56,mat(0x263943,.43,.3));
      const scr=new THREE.Mesh(new THREE.PlaneGeometry(.76,.32),new THREE.MeshBasicMaterial({map:text("0 / 4",256,96,"#0d201b","#48eaa7",58)}));scr.position.set(1.25,1.35,.88);g.add(scr);d.screen=scr;
      for(let k=0;k<3;k++){const b=cyl(g,.045,.05,.99+k*.25,1.11,.89,[buttons,yellow,mat(0x9f3830,.6)][k],10);b.rotation.x=Math.PI/2;}
      d.light=tower(g,1.86,.67);d.tag="Fastener counter";
    }
    else if (id === "rack") { box(g, 1.4, 2.0, 0.5, 1.9, 1.0, -0.1, mat(0x2f6aa8, 0.5, 0.3)); box(g, 1.3, 0.08, 0.45, 1.9, 1.6, -0.1, mat(0xee8b2d, 0.5)); d.tag = "Extra storage rack"; }
    else if (id === "fast_belt") { for (let k = 0; k < 5; k++) box(g, 0.5, 0.03, 0.9, -1.8 + k * 0.9, BELT.y + 0.01, BELT.z, mat(0xe8742c, 0.6), false); d.tag = "Faster conveyor"; }
    else if (id === "warn_light") { d.light = tower(g, 1.9, 0.6); d.tag = "Warning light"; }
    else if (id === "seq") {
      box(g,2.1,.13,.76,0,1.11,.37,steel);box(g,1.42,.12,.62,0,1.23,.37,dark);
      d.leds=[];const names=["1 POSITION","2 SECURE","3 VERIFY"];
      [-.72,0,.72].forEach((x,k)=>{
        box(g,.15,.34,.19,x,1.46,.16,dark);box(g,.095,.10,.08,x,1.48,.28,steel);
        const l=new THREE.Mesh(new THREE.SphereGeometry(.068,12,10),led(0x68757a));l.position.set(x,1.71,.30);g.add(l);d.leds.push(l);
        const p=new THREE.Mesh(new THREE.PlaneGeometry(.68,.15),new THREE.MeshBasicMaterial({map:text(names[k],200,56,"#213742","#e7efe9",25)}));p.position.set(x,1.82,.31);g.add(p);
      });
      box(g,.075,.57,.075,-.95,1.46,.77,dark);box(g,.075,.57,.075,.95,1.46,.77,dark);
      d.bar=box(g,1.9,.10,.10,0,1.76,.77,yellow);d.light=tower(g,1.82,.62);
      // Physical clamp & guarded sensor.
      cyl(g,.11,.43,.02,1.47,-.03,mat(0x427d82,.45,.3),12);cyl(g,.044,.18,.02,1.26,-.03,steel,10);
      d.tag="Sequence verification";
    }
    else if (id === "big_batch") { for (let k = 0; k < 6; k++) box(g, 0.8, 0.5, 0.6, 1.5 + (k % 3) * 0.9 - 0.9, 1.2 + Math.floor(k / 3) * 0.5, 0.3, mat(0xc99a62, 0.85)); d.tag = "Larger batch"; }
    else if (id === "fast_mach") { cyl(g, 0.35, 0.1, 1.6, 2.0, 0.95, mat(0x23282d, 0.4)).rotation.x = Math.PI / 2; d.tag = "Faster machine speed"; }
    else if (id === "label_light") { d.light = tower(g, 1.9, 0.6); d.tag = "Warning light"; }
    else if(id==="label_gate"){
      arch(g,1.6,BELT.z,.90);
      box(g,.53,.28,.53,1.60,2.04,BELT.z,mat(0x273b48,.49,.3));
      box(g,.37,.04,.37,1.60,1.88,BELT.z,mat(0x5c93a0,.21,.4));
      d.laser=box(g,.02,.025,.96,1.6,1.49,BELT.z,new THREE.MeshBasicMaterial({color:0x49d4b4}),false);d.laser.userData.homeZ=BELT.z;
      for(const z of [BELT.z-.75,BELT.z+.75]){cyl(g,.075,.56,1.60,1.40,z,steel,12);box(g,.15,.15,.18,1.60,1.18,z,dark);}
      d.gate=box(g,.11,.16,1.52,1.6,2.0,BELT.z,mat(0xd59726,.49,.25));
      // Order/label matching status screen and readable physical scanner stand.
      const p=new THREE.Mesh(new THREE.PlaneGeometry(.88,.30),new THREE.MeshBasicMaterial({map:text("MATCH · RELEASE",288,96,"#112b31","#55e9ba",35)}));p.position.set(1.6,2.5,BELT.z+.92);g.add(p);d.screen=p;
      d.light=tower(g,2.12,.58);d.tag="Label verification gate";
    }
    else if (id === "label_scan") { box(g, 0.12, 1.5, 0.12, 1.5, 1.7, 0.55, dark); box(g, 0.4, 0.3, 0.7, 1.5, 2.55, 0.55, mat(0x1d2c3c, 0.4, 0.5)); d.laser = box(g, 0.02, 0.02, 0.8, 1.5, 2.35, 0.55, new THREE.MeshBasicMaterial({ color: 0x35ff77 }), false); d.tag = "Barcode check"; }
    if(id==="label_gate"||id==="label_light"){
      const a=new THREE.Group();g.add(a);a.position.set(1.25,BELT.y+.28,BELT.z);d.sample=a; a.visible=false;
      box(a,.70,.40,.60,0,0,0,mat(0xb49a6e,.83,0));box(a,.66,.015,.095,0,.207,0,mat(0xc7b28f,.86,0));
      const tex=ctex(256,160,(c,w,h)=>{c.fillStyle="#f3f0e3";c.fillRect(0,0,w,h);});
      const label=new THREE.Mesh(new THREE.PlaneGeometry(.47,.27),new THREE.MeshBasicMaterial({map:tex}));label.rotation.x=-Math.PI/2;label.position.set(.035,.217,.01);a.add(label);
      a.userData.setLabel=(v,bad)=>{const c=tex.image.getContext("2d");c.fillStyle="#f3f0e3";c.fillRect(0,0,256,160);c.fillStyle=bad?"#a3302c":"#263c3f";c.font="bold 35px Arial";c.fillText(v,10,42);c.font="17px Arial";c.fillText("PRODUCT A",10,64);c.fillStyle="#172325";let x=12;for(let k=0;k<35;k++){const w=k%3===0?5:2;c.fillRect(x,80,w,58);x+=w+3;}tex.needsUpdate=true;};
    }
    if(d.screen){d.setScreen=(message,bad=false)=>{if(d.lastScreen===message)return;d.lastScreen=message;const t=d.screen.material.map,c=t.image.getContext("2d"),w=t.image.width,h=t.image.height;c.fillStyle=bad?"#331c19":"#10251f";c.fillRect(0,0,w,h);c.fillStyle=bad?"#ffb264":"#65efab";c.font="700 "+Math.round(h*.48)+"px Arial";c.textAlign="center";c.textBaseline="middle";c.fillText(message,w/2,h/2,w-8);t.needsUpdate=true;};}
    g.traverse((o) => { if (o.isMesh) o.castShadow = true; }); return d;
  }

  function resize() { const w = stage.clientWidth, h = stage.clientHeight; if (!w || !h) return; if (renderer) renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); }
  addEventListener("resize", resize); if (window.ResizeObserver) new ResizeObserver(resize).observe(stage); resize();
  return { THREE, scene, camera, controls, renderer, root, dyn, stationG, people, unitPool, unitPoolB, pickables, makeDevice, resize, person };
}
