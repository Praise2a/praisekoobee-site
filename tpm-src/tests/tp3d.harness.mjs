/* Builds the 3D tube mill in Node with jsdom and a stub renderer (no GPU here), drives it from the reliability model and checks the scene.
   Run: NODE_PATH=<folder with jsdom and three> node --import ./tests/register.mjs tests/tp3d.harness.mjs  (from tpm-src) */
import { JSDOM } from 'jsdom'; import path from 'path'; import { fileURLToPath } from 'url'; import { createRequire } from 'module';
const here = path.dirname(fileURLToPath(import.meta.url)), require = createRequire(import.meta.url);
const JD = require('./load.js')(['ls-core.js', 'tp-cfg.js', 'tp-core.js', 'tp-sim.js']), T = JD.tpm;
const dom = new JSDOM('<!doctype html><div id="h" style="width:800px;height:450px"></div>', { pretendToBeVisual: true });
const w = dom.window; globalThis.window = w; globalThis.document = w.document; globalThis.Event = w.Event; globalThis.HTMLCanvasElement = w.HTMLCanvasElement; globalThis.CustomEvent = w.CustomEvent; globalThis.getComputedStyle = w.getComputedStyle.bind(w); globalThis.ResizeObserver = class { observe() {} disconnect() {} }; w.ResizeObserver = globalThis.ResizeObserver; globalThis.devicePixelRatio = 1; globalThis.innerWidth = 1200; globalThis.innerHeight = 800; globalThis.matchMedia = () => ({ matches: false, addEventListener() {} }); globalThis.addEventListener = (...a) => w.addEventListener(...a); globalThis.removeEventListener = (...a) => w.removeEventListener(...a);
globalThis.requestAnimationFrame = f => setTimeout(() => f(Date.now()), 16); w.requestAnimationFrame = globalThis.requestAnimationFrame;
const ctx = new Proxy({}, { get: (t, k) => k === 'createLinearGradient' ? () => ({ addColorStop() {} }) : k === 'measureText' ? () => ({ width: 10 }) : k === 'canvas' ? {} : typeof k === 'string' ? (t[k] !== undefined ? t[k] : () => {}) : undefined, set: (t, k, v) => { t[k] = v; return true; } });
w.HTMLCanvasElement.prototype.getContext = function () { return ctx; };
let renders = 0, lastScene = null;
const fake = { domElement: w.document.createElement('canvas'), getContext: () => ({}), setPixelRatio() {}, getPixelRatio: () => 1, setSize() {}, setClearColor() {}, render(s) { renders++; lastScene = s; }, dispose() {}, shadowMap: {}, toneMapping: 0, toneMappingExposure: 1, outputColorSpace: '', setAnimationLoop() {}, compile() {}, info: { render: {} } };
await import(path.join(here, '..', 'src', 'tp-3d.js'));
const TP = w.TP3D; if (!TP) throw new Error('TP3D not registered');
const host = w.document.getElementById('h'); Object.defineProperty(host, 'clientWidth', { value: 800 }); Object.defineProperty(host, 'clientHeight', { value: 450 });
const v = TP.create(host, { renderer: fake }); if (!v) throw new Error('create returned null');
const sim = new T.Sim(T.plant('intermediate'), T.STRATEGIES.reactive.dec(), 11); let ev = 0; sim.on(e => { ev++; v.event(e); });
let downSeen = 0, cuesSeen = 0;
for (let k = 0; k < 600; k++) { sim.runUntil(sim.now + 3); const s = sim.snapshot(); if (s.assets.some(a => a.state === 'down')) downSeen++; if (s.assets.some(a => a.cues && Object.values(a.cues).some(Boolean))) cuesSeen++; v.sync(s); v.render(0.016); }
let meshes = 0, tris = 0; lastScene.traverse(o => { if (o.isMesh) { meshes++; const g = o.geometry; if (g && g.attributes && g.attributes.position) tris += g.index ? g.index.count / 3 : g.attributes.position.count / 3; } });
['overview', 'line', 'top', 'reset', 'GBX', 'HPU', 'SAW', 'GBX.floor'].forEach(c => v.camera(c)); v.nudge(0.3, 0.8, 0.1); if (v.pan) v.pan(1, 1);
const parts = v.parts ? (typeof v.parts === 'function' ? v.parts() : v.parts) : []; const comps = Object.keys(T.COMPONENTS || {}).reduce((a, k) => a.concat(T.COMPONENTS[k].map ? T.COMPONENTS[k].map(c => c.id || c[0]) : []), []);
v.inspection(T.faultsFor('intermediate')); v.render(0.016); v.inspection(null); v.render(0.016);
console.log(JSON.stringify({ renders, events: ev, meshes, triangles: Math.round(tris), downSeen, cuesSeen, parts: Array.isArray(parts) ? parts.length : Object.keys(parts || {}).length, components: comps.length }));
if (renders < 600 || meshes < 80) { console.error('3D CHECK FAILED'); process.exit(1); }
v.dispose(); console.log('3D harness passed'); process.exit(0);
