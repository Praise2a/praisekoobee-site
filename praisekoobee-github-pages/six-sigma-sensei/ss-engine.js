/* Six Sigma Sensei practice engine: pure functions, no DOM. Used by the practice page and by the node tests in sigma-src/tests.
   Rules (from the brief): exact quota per domain, sampled without replacement, excluding every family in the last two full forms
   (abandoned forms count), prefer never-seen then least recently seen, seeded unbiased shuffle, score by stable IDs.
   If a quota cannot be filled, nothing is drawn and the exact shortage is reported. Never silently repeat or relax a rule. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory(); else root.SSEngine = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  var OK_STATUS = { 'machine-checked': 1, 'editorially-reviewed': 1, 'expert-approved': 1 };   // 'draft' is never served

  function hashSeed(str) { var h = 1779033703 ^ str.length; for (var i = 0; i < str.length; i++) { h = Math.imul(h ^ str.charCodeAt(i), 3432918353); h = (h << 13) | (h >>> 19); } return (h >>> 0) || 1; }
  function rng(seed) { var a = typeof seed === 'string' ? hashSeed(seed) : seed >>> 0; return function () { a |= 0; a = (a + 0x6D2B79F5) | 0; var t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  function shuffle(arr, rand) { var a = arr.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(rand() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; }   // Fisher-Yates

  /* proportional quotas by largest remainder, ties in domain order */
  function quotas(weights, total) {
    var s = weights.reduce(function (a, b) { return a + b; }, 0), raw = weights.map(function (w) { return w * total / s; }), fl = raw.map(Math.floor), left = total - fl.reduce(function (a, b) { return a + b; }, 0);
    var order = raw.map(function (r, i) { return i; }).sort(function (x, y) { return (raw[y] - fl[y]) - (raw[x] - fl[x]) || x - y; });
    for (var k = 0; k < left; k++) fl[order[k]]++;
    return fl;
  }

  function newHistory() { return { forms: [], seq: 0, lastSeen: {} }; }

  /* bank: { items:[{id,family,domain,status,options:[{id}],correct,...}] }
     spec: { quotas:{domainKey:count}, full:boolean, seed:string }  history: see newHistory()
     returns {ok:true, form, history'} or {ok:false, shortages:[{domain,need,eligible}]}  (history is never changed on failure) */
  function draw(bank, spec, history) {
    var h = JSON.parse(JSON.stringify(history || newHistory()));
    var rand = rng(spec.seed);
    var fullForms = h.forms.filter(function (f) { return f.full; });
    var excluded = {}; fullForms.slice(-2).forEach(function (f) { f.families.forEach(function (x) { excluded[x] = 1; }); });
    var useExclusion = !!spec.full;   // drills prefer unseen but are not hard-excluded
    var byDomain = {}; bank.items.forEach(function (it) { if (OK_STATUS[it.status]) (byDomain[it.domain] = byDomain[it.domain] || []).push(it); });
    var shortages = [], picked = [];
    Object.keys(spec.quotas).forEach(function (d) {
      var need = spec.quotas[d]; if (!need) return;
      var pool = (byDomain[d] || []).filter(function (it) { return !(useExclusion && excluded[it.family]); });
      if (pool.length < need) { shortages.push({ domain: d, need: need, eligible: pool.length }); return; }
      var jitter = {}; pool.forEach(function (it) { jitter[it.family] = rand(); });
      pool.sort(function (a, b) {
        var sa = h.lastSeen[a.family], sb = h.lastSeen[b.family];
        if (sa === undefined && sb !== undefined) return -1; if (sb === undefined && sa !== undefined) return 1;   // never seen first
        if (sa !== sb && sa !== undefined) return sa - sb;                                                       // then least recently seen
        return jitter[a.family] - jitter[b.family];
      });
      picked = picked.concat(pool.slice(0, need));
    });
    if (shortages.length) return { ok: false, shortages: shortages };
    var order = shuffle(picked, rand);
    var form = { id: 'F' + (h.seq + 1), n: h.seq + 1, full: !!spec.full, seed: spec.seed, bankVersion: bank.version, at: spec.at || null,
      items: order.map(function (it) { return { item: it.id, family: it.family, domain: it.domain, order: shuffle(it.options.map(function (o) { return o.id; }), rand) }; }) };
    h.seq += 1;
    h.forms.push({ id: form.id, full: form.full, families: form.items.map(function (x) { return x.family; }), abandoned: false });
    form.items.forEach(function (x) { h.lastSeen[x.family] = h.seq; });
    return { ok: true, form: form, history: h };
  }

  function score(bank, form, answers) {
    var map = {}; bank.items.forEach(function (it) { map[it.id] = it; });
    var by = {}, correct = 0, missed = [];
    form.items.forEach(function (x, i) {
      var it = map[x.item], a = answers[i], d = by[x.domain] = by[x.domain] || { n: 0, right: 0 };
      d.n++; var ok = a === it.correct; if (ok) { d.right++; correct++; } else missed.push(i);
    });
    return { correct: correct, total: form.items.length, byDomain: by, missed: missed };
  }
  return { draw: draw, score: score, quotas: quotas, rng: rng, shuffle: shuffle, newHistory: newHistory, OK_STATUS: OK_STATUS };
});
