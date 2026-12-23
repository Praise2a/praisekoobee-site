/* Builds the 3D bay in Node with jsdom and a stub renderer (no GPU here), drives it from the simulator and checks the scene.
   Run with the three package resolvable (a copy of /lean-games/vendor/three as node_modules/three). */
import { JSDOM } from 'jsdom'; import path from 'path'; import { fileURLToPath } from 'url'; import { createRequire } from 'module';
const here = path.dirname(fileURLToPath(import.meta.url)), require = createRequire(import.meta.url);
const JD = require('./load.js')(['ls-core.js', 'tc-core.js', 'tc-sim.js']), T = JD.toc;
const dom = new JSDOM('<!doctype html><div id="h" style="width:800px;height:450px"></div>', { pretendToBeVisual: true });
const w = dom.window; globalThis.window = w; globalThis.document = w.document; globalThis.Event = w.Event; globalThis.HTMLCanvasElement = w.HTMLCanvasElement;
const ctx = new Proxy({}, { get: (t, k) => k === 'createLinearGradient' ? () => ({ addColorStop() {} }) : k === 'canvas' ? {} : typeof k === 'string' ? (t[k] !== undefined ? t[k] : () => {}) : undefined, set: (t, k, v) => { t[k] = v; return true; } });
w.HTMLCanvasElement.prototype.getContext = function () { return ctx; };
let renders = 0, lastScene = null;
const fake = { domElement: w.document.createElement('canvas'), getContext: () => ({}), setPixelRatio() {}, getPixelRatio: () => 1, setSize() {}, render(s) { renders++; lastScene = s; }, dispose() {}, shadowMap: {}, toneMapping: 0, toneMappingExposure: 1, outputColorSpace: '' };
await import(path.join(here, '..', 'src', 'tc-3d.js'));
const TC = w.TC3D; if (!TC) throw new Error('TC3D not registered');
const host = w.document.getElementById('h'); Object.defineProperty(host, 'clientWidth', { value: 800 }); Object.defineProperty(host, 'clientHeight', { value: 450 });
const v = TC.create(host, { renderer: fake }); if (!v) throw new Error('create returned null');
const cfg = T.factory(); v.layout(cfg.stations.map(s => ({ name: s.name, kind: s.id, machines: s.machines, cap: s.cap })));
const sim = new T.Sim(cfg); let ev = 0; sim.on(e => { ev++; v.event(e); });
for (let k = 0; k < 400; k++) { sim.runUntil(sim.now + 6); v.sync(sim.snapshot(), { constraint: 3, showConstraint: true, scrap: sim.stations.map(s => s.scrap), shippedTotal: sim.shipped }); v.render(0.016); }
let meshes = 0, tris = 0, inst = []; lastScene.traverse(o => { if (o.isMesh) { meshes++; const g = o.geometry; tris += g.index ? g.index.count / 3 : g.attributes.position.count / 3; } if (o.isInstancedMesh) inst.push(o.count); });
['overview', 'line', 'top', 'constraint', 2].forEach(c => v.camera(c)); v.nudge(0.3, 0.8, 0.1);
const snap = sim.snapshot(), queued = snap.st.reduce((a, s) => a + s.q, 0);
console.log(JSON.stringify({ renders, events: ev, meshes, triangles: Math.round(tris), instanced: inst, queuedInSim: queued, yard: snap.yard }));
if (renders !== 400 || meshes < 50 || inst[0] + inst[1] < Math.min(queued, 200)) { console.error('3D CHECK FAILED'); process.exit(1); }
/* re-layout for the five-station line and a three-cell weld station */
v.layout(T.LINES.five().stations.map(s => ({ name: s.name, kind: s.kind, machines: s.machines, cap: s.cap }))); v.render(0.016);
const c2 = T.applyActions(T.factory(), ['e1']).cfg; v.layout(c2.stations.map(s => ({ name: s.name, kind: s.id, machines: s.machines, cap: s.cap }))); v.render(0.016);
v.dispose(); console.log('3D harness passed'); process.exit(0);
