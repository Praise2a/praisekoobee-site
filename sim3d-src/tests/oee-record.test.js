/* node oee-record.test.js <site dir>: the 3D record is the same run as the model */
const g = globalThis; const dir = process.argv[2] + '/lean-sensei/oee-ooe-and-teep/ls/';
for (const f of ['ls-core', 'oee-calc', 'oee-sim']) require(dir + f + '.js');
const S = g.JD.sim; let n = 0, bad = 0;
for (const sc of Object.keys(S.SCENARIOS)) for (const seed of [1, 2026, 77]) for (const reclass of [0, 50]) for (const lever of [0, 1]) {
  const c = S.defaults(sc); c.seed = seed; c.reclass = reclass; if (lever) { c.mttrMin *= 0.6; c.minorPerH *= 0.3; }
  const r = S.record(c), m = S.create(c).run().metrics(), e = r.cum(r.n); n++;
  const keys = [['calendarH', 'calendarH'], ['operationsH', 'operationsH'], ['pptH', 'pptH'], ['operatingH', 'operatingH'], ['netOperatingH', 'netOperatingH'], ['fptH', 'fptH']];
  const ok = keys.every(([a, b]) => Math.abs(e[a] - m[b]) < 1e-6) && Math.abs(r.metrics.OEE - m.OEE) < 1e-9 && Math.abs(e.good - m.good) < 1e-6;
  if (!ok) { bad++; if (bad < 4) console.log('mismatch', sc, seed, reclass, keys.map(([a, b]) => [e[a], m[b]])); }
}
console.log('records', n, 'mismatch', bad); process.exit(bad ? 1 : 0);
