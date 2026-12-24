/* Content tests: 200 questions (20 a level), numeric answers agree with their hand-worked values, every lesson, figure, calculator,
   tool and activity referenced exists, grading and the 80% gate work, and the capstone model answers score 100%. Run: node tests/content.test.js */
const assert = require('assert'), fs = require('fs'), path = require('path');
const files = fs.readFileSync(path.join(__dirname, '..', 'scripts.txt'), 'utf8').split(/\s+/).filter(f => f.endsWith('.js') && !['ls-ui.js', 'tp-simui.js', 'tp-tools.js', 'tp-blocks.js', 'ls-ui2.js', 'tp-3d.js'].includes(f));
const JD = require('./load.js')(files); let n = 0; const ok = (c, m) => { n++; assert.ok(c, m); };
const A = JD.assess, C = JD.content;
ok(A.questions.length === 200, '200 questions'); for (let l = 1; l <= 10; l++) ok(A.byLevel(l).length === 20, 'level ' + l + ' has 20');
const ids = {}; for (let l = 1; l <= 10; l++) { const L = C.levels[l]; ok(L && L.title && L.objectives.length && L.lessons.length, 'level ' + l); L.lessons.forEach(x => { ok(!ids[x.id], 'unique lesson ' + x.id); ids[x.id] = l; }); }
A.questions.forEach(q => { ok(ids[q.lesson] === q.level, 'question lesson exists in its level ' + q.level + ' ' + q.lesson);
  if (q.type === 'num') ok(Math.abs(q.hand - q.value) <= Math.max(q.tol, Math.abs(q.value) * 0.005), 'hand value matches calculation: ' + q.q.slice(0, 60) + ' ' + q.hand + ' vs ' + q.value);
  else { ok(q.opts.length >= 3 && new Set(q.opts).size === q.opts.length, 'options distinct: ' + q.q.slice(0, 50)); ok(q.exp && q.exp.length > 5, 'explanation'); } });
ok(A.questions.filter(q => q.type === 'num').length >= 30, 'enough numeric questions'); ok(A.questions.filter(q => q.type === 'scenario').length >= 30, 'enough scenario questions');
/* grading, randomization and the gate */
for (let l = 1; l <= 10; l++) { const P = A.prepare(l, 12345), right = P.map(p => p.q.type === 'num' ? String(p.q.value) : p.order.indexOf(p.q.ans)); const r = A.score(P, right); ok(r.percent === 100 && r.passed, 'all right passes ' + l);
  const some = right.slice(); for (let i = 0; i < 5; i++) some[i] = P[i].q.type === 'num' ? '-99999' : (right[i] + 1) % P[i].q.opts.length; const r2 = A.score(P, some); ok(!r2.passed && r2.weak.length > 0, 'five wrong fails with topic feedback ' + l);
  const P2 = A.prepare(l, 999); ok(P2.map(p => p.q.q).join() !== P.map(p => p.q.q).join(), 'question order randomized ' + l); }
ok(A.unlocked({ levels: {} }, 1) && !A.unlocked({ levels: {} }, 2) && A.unlocked({ levels: { 1: { passed: true } } }, 2), 'progression gate');
/* blocks: figures, widgets, tools, activities */
const figs = new Set(), widgets = new Set(), tools = new Set(), acts = new Set();
const KNOWN = new Set(['p', 'h', 'ul', 'ol', 'note', 'table', 'box', 'worked', 'src', 'check', 'widget', 'fig', 'topic', 'sim', 'act', 'tool', 'formula']);
function walk(bs) { bs.forEach(b => { ok(KNOWN.has(b.t), 'block type is rendered: ' + b.t); if (b.t === 'fig') figs.add(b.kind); if (b.t === 'widget') widgets.add(b.id); if (b.t === 'tool') tools.add(b.name); if (b.t === 'act') acts.add(b.n); if (b.t === 'topic') { if (b.ex.t === 'widget') widgets.add(b.ex.id); } }); }
for (let l = 1; l <= 10; l++) C.levels[l].lessons.forEach(x => { if (x.case) C.cases[x.case].forEach(s => walk(s.blocks)); else walk(x.blocks); });
figs.forEach(f => { ok(typeof JD.viz.figs[f] === 'function', 'figure ' + f); });
widgets.forEach(w => ok(JD.widgets[w], 'widget ' + w));
const TOOLS = ['calc', 'pillars', 'planner', 'fa', 'crit', 'pmopt', 'skills', 'audit', 'deploy', 'results'];
tools.forEach(t => ok(/^tpl:/.test(t) ? JD.tpl.schemas[t.slice(4)] : TOOLS.indexOf(t) >= 0, 'tool ' + t));
for (let a = 1; a <= 20; a++) { ok(acts.has(a), 'activity ' + a + ' placed in a lesson'); ok(JD.acts[a] && JD.acts.meta[a] && JD.customActs[a], 'activity ' + a + ' defined'); }
/* topics: 30 in Level 9 and 25 in Level 10, each with all parts */
const topics = l => C.levels[l].lessons.reduce((s, x) => s.concat(x.blocks.filter(b => b.t === 'topic')), []);
ok(topics(9).length === 30, '30 topics in Level 9'); ok(topics(10).length === 25, '25 topics in Level 10');
topics(9).concat(topics(10)).forEach(t => ok(t.concept && t.example && t.assume.length && t.limit && t.ex, 'topic complete ' + t.title));
ok(topics(9).every(t => /tp-origin/.test(t.concept)), 'Level 9 topics say whether they are TPM practice or complementary');
/* cases: 8 with 12 sections */
ok(JD.TPMCASES.length === 8, '8 cases'); JD.TPMCASES.forEach(cs => ok(C.cases[cs.key].length === 12, '12 sections ' + cs.key));
/* capstone */
const K = JD.capstone; ok(K.items.length === 18, '18 tasks'); ok(Object.values(K.WEIGHTS).reduce((a, b) => a + b, 0) === 100, 'weights sum to 100');
const m = K.score(K.modelAnswers()); ok(Math.abs(m.total - 100) < 1e-9, 'model answers score 100');
const blank = K.score({}); ok(blank.total === 0, 'blank scores 0');
const half = K.modelAnswers(); ['t3', 't4', 't5', 't14', 't15'].forEach(k => half[k] = '1'); ok(K.score(half).total < 80, 'wrong numbers fail');
/* illustrative labelling */
JD.TPMCASES.forEach(cs => ok(JSON.stringify(C.cases[cs.key]).indexOf('illustrative') >= 0, 'case labelled illustrative ' + cs.key));
console.log('content tests passed:', n);
