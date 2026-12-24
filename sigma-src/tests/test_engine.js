// node sigma-src/tests/test_engine.js   (run from the repo root)
const fs = require('fs'), path = require('path'), assert = require('assert');
const E = require('../../praisekoobee-github-pages/six-sigma-sensei/ss-engine.js');
global.window = {}; eval(fs.readFileSync('praisekoobee-github-pages/six-sigma-sensei/bank-green.js', 'utf8'));
const REAL = window.SSBANK.green;
const DOM = ['I', 'II', 'III', 'IV', 'V', 'VI'], ALLOC = [28, 50, 50, 45, 40, 37];
// synthetic 750-family bank: 3x each quota, ONLY for testing the draw rules (not shipped)
const items = []; DOM.forEach((d, i) => { for (let k = 0; k < ALLOC[i] * 3; k++) { const f = `T-${d}-${k}`; items.push({ id: f + '.v1', family: f, domain: d, status: 'machine-checked', correct: f + '-b', options: ['a', 'b', 'c', 'd'].map(c => ({ id: f + '-' + c })) }); } });
const SYN = { version: 'synthetic', items };
assert.strictEqual(items.length, 750);
const quotas = {}; DOM.forEach((d, i) => quotas[d] = ALLOC[i]);
let h = E.newHistory(), prev = [], results = { runs: 0, minExp: 1e9, maxExp: 0 }, exposure = {};
for (let r = 0; r < 100; r++) {
  const out = E.draw(SYN, { quotas, full: true, seed: 'run-' + r }, h);
  assert(out.ok, 'draw failed at run ' + r + JSON.stringify(out.shortages));
  const f = out.form, fam = f.items.map(x => x.family);
  assert.strictEqual(f.items.length, 250);
  assert.strictEqual(new Set(fam).size, 250, 'duplicate family');
  DOM.forEach((d, i) => assert.strictEqual(f.items.filter(x => x.domain === d).length, ALLOC[i], 'quota ' + d));
  prev.slice(-2).forEach(p => assert(!fam.some(x => p.has(x)), 'overlap with a preceding form at run ' + r));
  f.items.forEach(x => { assert.strictEqual(x.order.length, 4); assert.strictEqual(new Set(x.order).size, 4); exposure[x.family] = (exposure[x.family] || 0) + 1; });
  // scoring after option shuffle: answer by the stable correct id
  const bank = {}; items.forEach(i => bank[i.id] = i);
  const right = f.items.map(x => bank[x.item].correct), wrong = f.items.map(x => x.order.find(o => o !== bank[x.item].correct));
  assert.strictEqual(E.score(SYN, f, right).correct, 250); assert.strictEqual(E.score(SYN, f, wrong).correct, 0);
  // determinism: same history and spec give the same form
  if (r % 25 === 0) { const again = E.draw(SYN, { quotas, full: true, seed: 'run-' + r }, h); assert.deepStrictEqual(again.form, f); }
  prev.push(new Set(fam)); h = out.history; results.runs++;
}
const ex = Object.values(exposure); results.minExp = Math.min(...ex); results.maxExp = Math.max(...ex); results.seenFamilies = ex.length;
// shortage on the real sample bank: nothing is drawn, history untouched, exact shortages
const before = JSON.stringify(E.newHistory());
const sh = E.draw(REAL, { quotas, full: true, seed: 's' }, E.newHistory());
assert(!sh.ok && sh.shortages.length === 6 && sh.shortages[0].eligible === 3);
// drill of 10 on the real bank: proportional quotas fit (max 3 per domain)
const q10 = E.quotas(ALLOC, 10), qo = {}; DOM.forEach((d, i) => qo[d] = q10[i]);
const dr = E.draw(REAL, { quotas: qo, full: false, seed: 'd' }, E.newHistory()); assert(dr.ok && dr.form.items.length === 10);
// drill of 25 cannot be filled: reported, not weakened
const q25 = E.quotas(ALLOC, 25), q25o = {}; DOM.forEach((d, i) => q25o[d] = q25[i]);
const d25 = E.draw(REAL, { quotas: q25o, full: false, seed: 'd25' }, E.newHistory()); assert(!d25.ok);
// abandoned forms count in the exclusion rule: drawing then redrawing without submitting still excludes the first form
let h2 = E.newHistory(), a = E.draw(SYN, { quotas, full: true, seed: 'x1' }, h2); h2 = a.history;
const b = E.draw(SYN, { quotas, full: true, seed: 'x2' }, h2); const fa = new Set(a.form.items.map(x => x.family));
assert(!b.form.items.some(x => fa.has(x.family)));
// quotas by largest remainder equal the brief
assert.deepStrictEqual(E.quotas([20, 14, 15, 17, 14], 250), [62, 44, 47, 53, 44]);
assert.deepStrictEqual(E.quotas([11, 20, 20, 18, 16, 15], 250), [28, 50, 50, 45, 40, 37]);
assert.deepStrictEqual(E.quotas([12, 12, 15, 20, 25, 22, 21, 17, 6], 250), [20, 20, 25, 33, 42, 37, 35, 28, 10]);
assert.deepStrictEqual(E.quotas([20, 20, 15, 10, 10, 25], 250), [50, 50, 38, 25, 25, 62]);
console.log('PASS', JSON.stringify(results), 'q25', q25.join('/'), 'shortage example', JSON.stringify(d25.shortages[0]));
