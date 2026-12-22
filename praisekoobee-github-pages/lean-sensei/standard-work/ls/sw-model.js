/* Process model for the standard work chapter. A process has operators and an ordered list of work elements.
   Element types: manual, auto (machine automatic time), walk, wait, inspect, handling.
   Timeline rules (stated on screen):
   - Each operator has a clock. Manual, walk, wait, inspect and handling elements advance that operator's clock.
   - An auto element starts at the operator's clock when it is reached (the operator loads it) and runs in parallel: it does NOT advance the clock,
     so overlapping machine and manual time is never added twice.
   - An element with "after" (an earlier element's id) cannot start until that element has finished. If the operator arrives early the difference is implied waiting.
   - The operator's loop cannot repeat until every auto element the operator started has finished, so cycle = max(clock at the end, latest auto end). */
(function (g) {
  var JD = g.JD = g.JD || {}, C = JD.calc, S = JD.sw = {};
  S.TYPES = { manual: 'Manual work', auto: 'Machine automatic', walk: 'Walking', wait: 'Waiting', inspect: 'Inspection', handling: 'Material handling' };
  S.WORKING = { manual: 1, walk: 1, inspect: 1, handling: 1 };
  S.clone = function (p) { return JSON.parse(JSON.stringify(p)); };
  S.blank = function () { return { name: 'New process', demand: 100, avail: 420, ops: ['Operator 1'], els: [], note: '' }; };
  S.validate = function (p) {
    var L = [], ids = {}, names = {};
    function err(m) { L.push({ sev: 'error', msg: m }); } function warn(m) { L.push({ sev: 'warn', msg: m }); }
    if (!(p.demand > 0) || !isFinite(p.demand)) err('Customer demand must be a number greater than zero.');
    if (!(p.avail > 0) || !isFinite(p.avail)) err('Net available time must be a number greater than zero.');
    if (!p.ops || !p.ops.length) err('Add at least one operator.');
    if (!p.els || !p.els.length) { err('Add at least one work element.'); return L; }
    p.els.forEach(function (e, i) {
      var tag = 'Element ' + (i + 1) + (e.name ? ' (' + e.name + ')' : '');
      if (!String(e.name || '').trim()) err(tag + ' has no name.');
      if (!S.TYPES[e.type]) err(tag + ' has an unknown type.');
      if (!(+e.t >= 0) || !isFinite(+e.t)) err(tag + ' needs a time of zero or more.'); else if (+e.t === 0 && e.type !== 'wait') warn(tag + ' has zero time.');
      if (p.ops.indexOf(e.op) < 0) err(tag + ' is assigned to an operator that does not exist.');
      if (ids[e.id]) err(tag + ' repeats an id.'); ids[e.id] = i;
      if (e.after) { if (!(e.after in ids) || ids[e.after] >= i) err(tag + ' waits for an element that is not earlier in the sequence.'); else if (e.after === e.id) err(tag + ' cannot wait for itself.'); }
      var k = (e.name || '').trim().toLowerCase(); if (k) { if (names[k]) warn(tag + ' has the same name as another element.'); names[k] = 1; }
    });
    p.ops.forEach(function (o) { var mine = p.els.filter(function (e) { return e.op === o; }); if (!mine.length) warn(o + ' has no work elements.'); else if (mine[0].type === 'auto') warn(o + ' starts with a machine automatic element: someone must load it first.'); });
    return L;
  };
  S.analyze = function (p) {
    var bad = S.validate(p).filter(function (x) { return x.sev === 'error'; });
    var res = { ok: !bad.length, errors: bad.map(function (x) { return x.msg; }), takt: p.demand > 0 && p.avail > 0 ? C.takt(p.avail, p.demand) : NaN, ops: [], segs: [], cell: 0, capacity: 0, mismatch: 0, constraint: '', swip: null };
    if (!res.ok) return res;
    var clock = {}, endOf = {}, autoEnd = {}, st = {}; p.ops.forEach(function (o) { clock[o] = 0; autoEnd[o] = 0; st[o] = { name: o, manual: 0, handling: 0, inspect: 0, walk: 0, wait: 0, implied: 0, auto: 0, segs: [] }; });
    p.els.forEach(function (e) {
      var o = e.op, t = +e.t, s = st[o], dep = e.after ? endOf[e.after] : 0, start = clock[o], seg;
      if (e.type === 'auto') { start = Math.max(clock[o], dep); if (start > clock[o]) { s.implied += start - clock[o]; s.segs.push({ id: '~' + e.id, type: 'wait', name: 'Waiting (implied)', start: clock[o], end: start, op: o, implied: true }); clock[o] = start; } seg = { id: e.id, type: 'auto', name: e.name, start: start, end: start + t, op: o }; s.auto += t; autoEnd[o] = Math.max(autoEnd[o], start + t); endOf[e.id] = start + t; }
      else { if (dep > start) { s.implied += dep - start; s.segs.push({ id: '~' + e.id, type: 'wait', name: 'Waiting (implied)', start: start, end: dep, op: o, implied: true }); start = dep; } seg = { id: e.id, type: e.type, name: e.name, start: start, end: start + t, op: o }; clock[o] = start + t; endOf[e.id] = start + t; if (e.type === 'wait') s.wait += t; else s[e.type] += t; }
      s.segs.push(seg);
    });
    var worst = null;
    p.ops.forEach(function (o) {
      var s = st[o], cyc = Math.max(clock[o], autoEnd[o]), tail = cyc - clock[o]; if (tail > 1e-9) { s.implied += tail; s.segs.push({ id: '~end-' + o, type: 'wait', name: 'Waiting for machine (implied)', start: clock[o], end: cyc, op: o, implied: true }); }
      s.cycle = cyc; s.work = s.manual + s.handling + s.inspect + s.walk; s.waiting = s.wait + s.implied; s.workContent = s.manual + s.handling + s.inspect;
      s.util = res.takt ? C.utilization(s.work, res.takt) : NaN; s.loop = res.takt ? C.utilization(cyc, res.takt) : NaN; s.idle = res.takt - cyc; s.over = cyc > res.takt + 1e-9;
      s.sumAll = s.manual + s.handling + s.inspect + s.walk + s.wait + s.auto; s.elapsedSaved = s.sumAll - cyc;
      if (!worst || cyc > worst.cycle) worst = s; res.ops.push(s); res.segs = res.segs.concat(s.segs);
    });
    res.cell = worst.cycle; res.constraint = worst.name; res.capacity = p.avail / res.cell; res.mismatch = Math.max.apply(null, res.ops.map(function (s) { return s.cycle; })) - Math.min.apply(null, res.ops.map(function (s) { return s.cycle; }));
    res.meets = res.cell <= res.takt + 1e-9; res.manualTotal = C.sum(res.ops.map(function (s) { return s.workContent; })); res.workTotal = C.sum(res.ops.map(function (s) { return s.work; }));
    res.utilTotal = res.workTotal / (res.ops.length * res.takt) * 100; res.span = Math.max.apply(null, res.segs.map(function (x) { return x.end; }));
    res.idleTotal = C.sum(res.ops.map(function (s) { return Math.max(0, res.takt - s.cycle); }));
    return res;
  };
  /* operators needed at the stated takt, from the total work (a first estimate that ignores sequence and walking changes) */
  S.opsNeeded = function (workTotal, takt) { return workTotal / takt; };
  /* time-study element result */
  S.element = function (obs, rating, allow) { var s = C.stats(obs), n = C.normalTime(s.mean, rating), st = C.standardTime(n, allow); return { stats: s, normal: n, standard: st }; };
  /* production capacity sheet */
  S.capacitySheet = function (rows, avail, demand) {
    var errs = [], out = []; if (!(avail > 0)) errs.push('Net available time must be greater than zero.'); if (!(demand > 0)) errs.push('Demand must be greater than zero.');
    rows.forEach(function (r, i) { var tag = 'Step ' + (i + 1) + (r.step ? ' (' + r.step + ')' : ''); if (!String(r.step || '').trim()) errs.push(tag + ' has no name.'); ['manual', 'auto'].forEach(function (k) { if (!(+r[k] >= 0) || !isFinite(+r[k])) errs.push(tag + ': ' + k + ' time must be zero or more.'); }); if ((+r.manual || 0) + (+r.auto || 0) <= 0) errs.push(tag + ' has no manual or machine time.'); if (+r.changeover > 0 && !(+r.pieces > 0)) errs.push(tag + ': pieces between changeovers must be above zero.'); if (!(+r.uptime > 0 && +r.uptime <= 100)) errs.push(tag + ': uptime must be above 0 and at most 100.'); });
    if (errs.length) return { ok: false, errors: errs };
    rows.forEach(function (r) { var pt = C.processTime(+r.manual, +r.auto, +r.changeover || 0, +r.pieces || 0); out.push({ step: r.step, ptime: pt, cap: C.capacity(avail, +r.uptime, pt) }); });
    var lim = out.reduce(function (a, b) { return b.cap < a.cap ? b : a; }); return { ok: true, rows: out, constraint: lim.step, capacity: lim.cap, meets: lim.cap >= demand - 1e-9, gap: lim.cap - demand, takt: C.takt(avail, demand) };
  };
  /* job instruction breakdown sheet (TWI style): important step, key points, reasons */
  S.jibChecks = function (rows) { var L = []; if (rows.length < 3) L.push('Fewer than three steps: check that the job is broken down enough.'); rows.forEach(function (r, i) { if (!String(r.step || '').trim()) L.push('Step ' + (i + 1) + ' has no description.'); if (!String(r.key || '').trim()) L.push('Step ' + (i + 1) + ' has no key point (what makes or breaks the step: safety, quality, ease).'); if (String(r.key || '').trim() && !String(r.why || '').trim()) L.push('Step ' + (i + 1) + ' has a key point but no reason.'); }); return L; };
  /* standardized work chart checks */
  S.chartChecks = function (ch, an) {
    var L = [], c = {}; (ch.items || []).forEach(function (i) { c[i.kind] = (c[i.kind] || 0) + 1; });
    if (!(c.machine >= 1)) L.push('Place at least one machine.'); if (!(c.material >= 1)) L.push('Place at least one material location.'); if (!(c.safety >= 1)) L.push('Add at least one safety checkpoint.'); if (!(c.quality >= 1)) L.push('Add at least one quality checkpoint.');
    if ((ch.route || []).length < 2) L.push('Define an operator route of at least two points.');
    if (an && an.swip != null && (c.swip || 0) !== an.swip) L.push('The chart shows ' + (c.swip || 0) + ' standard WIP marker' + ((c.swip || 0) === 1 ? '' : 's') + ' but the process calls for ' + an.swip + '.');
    return L;
  };
  S.routeLength = function (ch) { var it = ch.items || [], d = 0, r = ch.route || []; for (var i = 1; i < r.length; i++) { var a = it[r[i - 1]], b = it[r[i]]; if (a && b) d += Math.hypot(a.x - b.x, a.y - b.y); } return d / (ch.scale || 40); };
  S.csv = function (rows) { return rows.map(function (r) { return r.map(function (x) { if (typeof x === 'number' && isFinite(x)) return String(x); x = String(x == null ? '' : x); if (/^[=+\-@\t\r]/.test(x)) x = "'" + x; return /[",\n]/.test(x) ? '"' + x.replace(/"/g, '""') + '"' : x; }).join(','); }).join('\n'); };
  /* a starting layout generated from the process: one place per station, material in and out, safety and quality checkpoints, standard WIP markers */
  S.autoLayout = function (p, swip) {
    var sts = [], items = [], route = []; p.els.forEach(function (e) { var s = e.st || 'Station'; if (sts.indexOf(s) < 0) sts.push(s); });
    items.push({ kind: 'material', label: 'Material in', x: 40, y: 190 });
    sts.forEach(function (s, i) { var auto = p.els.some(function (e) { return (e.st || 'Station') === s && e.type === 'auto'; }); items.push({ kind: auto ? 'machine' : 'bench', label: s, x: 130 + i * 120, y: 100 }); });
    items.push({ kind: 'material', label: 'Finished out', x: 130 + sts.length * 120, y: 190 });
    var qi = -1; sts.forEach(function (s, i) { if (p.els.some(function (e) { return (e.st || 'Station') === s && e.type === 'inspect'; })) qi = i; }); if (qi < 0) qi = sts.length - 1;
    items.push({ kind: 'quality', label: 'Quality check', x: 130 + qi * 120, y: 150 }); items.push({ kind: 'safety', label: 'Safety check', x: 130, y: 150 });
    for (var k = 0; k < (swip || 0); k++) items.push({ kind: 'swip', label: 'WIP ' + (k + 1), x: 160 + (k % Math.max(1, sts.length)) * 120, y: 60 });
    route.push(0); sts.forEach(function (s, i) { route.push(i + 1); }); route.push(sts.length + 1);
    return { scale: 40, items: items, route: route };
  };
})(typeof window !== 'undefined' ? window : globalThis);
