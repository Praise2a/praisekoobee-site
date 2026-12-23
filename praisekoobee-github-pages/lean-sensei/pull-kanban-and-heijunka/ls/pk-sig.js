/* Pull signals, one run each: two-card kanban, signal (triangle) kanban, two-bin, supplier kanban, electronic kanban, FIFO lane and CONWIP.
   Same demand series, container quantity and lead time as pk-model.js, so the signals can be compared. One period is one hour. All figures are illustrative.
   Each signal has one "break the rule" switch that models a mistake the course names. Nothing here changes pk-model.js or pk-trace.js.
   tests: pk-sig.test.js. */
(function (g) {
  var JD = g.JD = g.JD || {}, C = JD.calc, P = JD.pk, S = P.sig = {};
  var ALPHA = 0.2, T_VISIT = 8, TRI_BATCH_PERIODS = 4;
  S.TYPES = [
    { id: 'kanban', name: 'Two-card kanban', short: 'Withdrawal + production card', brk: 'Make ahead of the cards' },
    { id: 'triangle', name: 'Signal (triangle) kanban', short: 'One triangle, one batch', brk: 'Leave the triangle on the stack until the rack is empty' },
    { id: 'twobin', name: 'Two-bin', short: 'The empty bin is the signal', brk: 'Leave the empty bin at the station for three hours' },
    { id: 'supplier', name: 'Supplier kanban', short: 'Cards go out with the delivery route', brk: 'Size the loop without the delivery interval' },
    { id: 'ekanban', name: 'Electronic kanban', short: 'A scan sends the signal', brk: 'Key in extra orders over the limit' },
    { id: 'fifo', name: 'FIFO lane', short: 'Lane full means stop', brk: 'Keep making when the lane is full' },
    { id: 'conwip', name: 'CONWIP', short: 'One card loop around the whole line', brk: 'Add a card every time the line is short' }
  ];
  S.type = function (id) { for (var i = 0; i < S.TYPES.length; i++) if (S.TYPES[i].id === id) return S.TYPES[i]; return null; };
  var ceil = function (x) { return Math.ceil(x - 1e-9); };
  /* sizing used by each signal, from the formulas in the course and glossary */
  S.sizing = function (o, id, broken) {
    var D = Number(o.D), L = Number(o.L), Cq = Number(o.C), a = ALPHA, cards = ceil(D * L * (1 + a) / Cq);
    if (id === 'triangle') { var R = ceil(D * L * (1 + a)), B = Math.max(Cq, ceil(D * TRI_BATCH_PERIODS / Cq) * Cq); return { reorder: R, batch: B, peak: R + B }; }
    if (id === 'twobin') { var q = ceil(D * L * (1 + a)); return { bin: q, max: 2 * q }; }
    if (id === 'supplier') { var T = T_VISIT, withI = ceil(D * (L + T) * (1 + a) / Cq); return { cards: broken ? cards : withI, interval: T, right: withI, wrong: cards }; }
    if (id === 'fifo') return { lane: cards, cards: cards };
    return { cards: cards };
  };
  function mk(o, id, broken) { return { ok: true, id: id, broken: !!broken, o: o, steps: [], size: S.sizing(o, id, broken) }; }
  function fin(tr) {
    var d = 0, x = 0, w = 0, sh = 0, pk = 0, st = 0; tr.steps.forEach(function (s) { d += s.d; x += s.x; w += s.wip; sh += s.short; if (s.wip > pk) pk = s.wip; if (s.short > 0) st++; });
    tr.result = { fill: d ? x / d * 100 : 100, avg: tr.steps.length ? w / tr.steps.length : 0, peak: pk, short: sh, starved: st, demand: d, delivered: x };
    return tr;
  }
  /* a loop of K containers: a card is in use while its container is full in stock (even part used), being made or in transit.
     cfg: K, pickup(t) true when new containers may be started, cap per period, makeAhead, bypass, grow */
  function loop(tr, dem, cfg) {
    var o = tr.o, Cq = Number(o.C), K = cfg.K, L = Number(o.L), Sx = (cfg.fullStart ? K : Math.min(K, ceil(o.D * L / Cq))) * Cq, pipe = [], xp = [];
    tr.init = { t: -1, d: 0, x: 0, short: 0, stock: Sx, wip: Sx, pipe: [], free: K - ceil(Sx / Cq), K: K, limit: K * Cq, ev: { withdraw: 0, arrived: 0, started: 0, signal: 0, bypass: 0, card: 0 }, bins: ceil(Sx / Cq), unit: Cq, extra: 0, over: 0 };
    for (var t = 0; t < dem.length; t++) {
      var arrived = 0; pipe = pipe.filter(function (c) { if (c <= t) { Sx += Cq; arrived++; return false; } return true; });
      xp = xp.filter(function (c) { if (c <= t) { Sx += Cq; arrived++; return false; } return true; });
      var d = dem[t], x = Math.min(Sx, d); Sx -= x; var wd = x > 0 ? ceil(x / Cq) : 0, ev = { withdraw: wd, arrived: arrived, started: 0, signal: 0, bypass: 0, card: 0 };
      var inUse = ceil(Sx / Cq) + pipe.length, free = K - inUse, started = 0, fresh = 0;
      if (cfg.pickup(t)) { while (inUse < K && started < (cfg.cap == null ? 99 : cfg.cap)) { pipe.push(t + L); inUse++; started++; } }
      if (cfg.makeAhead && t % 2 === 0 && t > 0) { xp.push(t + L); started++; ev.bypass++; }
      if (cfg.bypassEvery && t > 0 && t % cfg.bypassEvery === 0) { xp.push(t + L); started++; ev.bypass++; }
      if (cfg.grow && x < d) { K++; ev.card++; }
      ev.visit = cfg.visit ? cfg.visit(t) : false; ev.started = started; ev.signal = cfg.signalOn === 'withdraw' ? wd : started;
      var wip = Sx + (pipe.length + xp.length) * Cq;
      tr.steps.push({ t: t, d: d, x: x, short: d - x, stock: Sx, wip: wip, pipe: pipe.concat(xp), extra: xp.length, over: Math.max(0, Math.ceil(Sx / Cq) + pipe.length + xp.length - K), free: Math.max(0, K - (ceil(Sx / Cq) + pipe.length)), K: K, limit: K * Cq, ev: ev, bins: ceil(Sx / Cq), unit: Cq });
    }
    return fin(tr);
  }
  /* signal kanban: a triangle sits in the stack at the reorder point; when stock reaches it the triangle goes to the producer, who makes one batch */
  function triangle(tr, dem) {
    var o = tr.o, sz = tr.size, Sx = sz.reorder, pendingDue = -1, Cq = Number(o.C), L = Number(o.L), trig = tr.broken ? 0 : sz.reorder;
    tr.init = { t: -1, d: 0, x: 0, short: 0, stock: Sx, wip: Sx, pipe: [], free: 0, K: 1, limit: sz.peak, ev: { withdraw: 0, arrived: 0, started: 0, signal: 0, bypass: 0, card: 0 }, batch: 0, bins: ceil(Sx / Cq), unit: Cq, pending: false, reorder: sz.reorder, batch: sz.batch };
    for (var t = 0; t < dem.length; t++) {
      var arrived = 0; if (pendingDue >= 0 && pendingDue <= t) { Sx += sz.batch; pendingDue = -1; arrived = sz.batch; }
      var d = dem[t], x = Math.min(Sx, d); Sx -= x; var sent = 0;
      if (pendingDue < 0 && Sx <= trig) { pendingDue = t + L; sent = 1; }
      var wip = Sx + (pendingDue >= 0 ? sz.batch : 0);
      tr.steps.push({ t: t, d: d, x: x, short: d - x, stock: Sx, wip: wip, pipe: pendingDue >= 0 ? [pendingDue] : [], free: 0, K: 1, limit: sz.peak, ev: { withdraw: x > 0 ? ceil(x / Cq) : 0, arrived: arrived ? 1 : 0, started: sent, signal: sent, bypass: 0, card: 0, batch: arrived }, bins: ceil(Sx / Cq), unit: Cq, pending: pendingDue >= 0, reorder: sz.reorder, batch: sz.batch });
    }
    return fin(tr);
  }
  /* two bins: work from the front bin; when it is empty it goes back for refill and the second bin is opened */
  function twobin(tr, dem) {
    var o = tr.o, q = tr.size.bin, L = Number(o.L), extra = tr.broken ? 3 : 0, front = q, avail = [q], refills = [];
    tr.init = { t: -1, d: 0, x: 0, short: 0, stock: 2 * q, wip: 2 * q, pipe: [], free: 0, K: 2, limit: 2 * q, ev: { withdraw: 0, arrived: 0, started: 0, signal: 0, bypass: 0, card: 0 }, bins: 2, unit: q, front: q, reserve: 1, empties: 0 };
    for (var t = 0; t < dem.length; t++) {
      var arrived = 0; refills = refills.filter(function (due) { if (due <= t) { avail.push(q); arrived++; return false; } return true; });
      var d = dem[t], need = d, got = 0, sent = 0;
      while (need > 1e-9) { if (front <= 1e-9) { if (avail.length) front = avail.shift(); else break; } var take = Math.min(front, need); front -= take; need -= take; got += take; if (front <= 1e-9) { front = 0; refills.push(t + L + extra); sent++; } }
      var stock = front + avail.length * q, wip = stock + refills.length * q;
      tr.steps.push({ t: t, d: d, x: got, short: d - got, stock: stock, wip: wip, pipe: refills.slice(), free: 0, K: 2, limit: 2 * q, ev: { withdraw: sent, arrived: arrived, started: sent, signal: sent, bypass: 0, card: 0 }, bins: (front > 0 ? 1 : 0) + avail.length, unit: q, front: front, reserve: avail.length, empties: refills.length });
    }
    return fin(tr);
  }
  /* FIFO lane: containers wait in order; upstream starts a container only while the lane has a free position; the oldest leaves first */
  function fifo(tr, dem) {
    var o = tr.o, Cq = Number(o.C), L = Number(o.L), Lc = tr.size.lane, q = [], pipe = [], r = o.D * o.rate / 100;
    for (var i = 0; i < Math.min(Lc, ceil(o.D * L / Cq)); i++) q.push({ u: Cq, born: -1 });
    tr.init = { t: -1, d: 0, x: 0, short: 0, stock: q.length * Cq, wip: q.length * Cq, pipe: [], free: Lc - q.length, K: Lc, limit: Lc * Cq, ev: { withdraw: 0, arrived: 0, started: 0, signal: 0, bypass: 0, card: 0 }, bins: q.length, unit: Cq, lane: Lc, full: false, over: 0, age: 0, queue: [] };
    for (var t = 0; t < dem.length; t++) {
      var arrived = 0; pipe = pipe.filter(function (p) { if (p.due <= t) { q.push({ u: p.u, born: t }); arrived++; return false; } return true; });
      var d = dem[t], need = d, got = 0, left = 0; while (need > 1e-9 && q.length) { var take = Math.min(q[0].u, need); q[0].u -= take; need -= take; got += take; if (q[0].u <= 1e-9) { q.shift(); left++; } }
      var started = 0, stop = false;
      if (tr.broken) { pipe.push({ due: t + L, u: r }); started = 1; } else { while (q.length + pipe.length < Lc && started < 2) { pipe.push({ due: t + L, u: Cq }); started++; } stop = q.length + pipe.length >= Lc; }
      var stock = 0; q.forEach(function (c) { stock += c.u; }); var wip = stock; pipe.forEach(function (p) { wip += p.u; });
      tr.steps.push({ t: t, d: d, x: got, short: d - got, stock: stock, wip: wip, pipe: pipe.map(function (p) { return p.due; }), free: Math.max(0, Lc - q.length - pipe.length), K: Lc, limit: Lc * Cq, ev: { withdraw: left, arrived: arrived, started: started, signal: stop ? 1 : 0, bypass: tr.broken && q.length + pipe.length > Lc ? 1 : 0, card: 0 }, bins: q.length, unit: Cq, lane: Lc, full: !tr.broken && stop, over: Math.max(0, q.length - Lc), age: q.length ? t - q[0].born : 0, queue: q.map(function (c) { return t - c.born; }) });
    }
    return fin(tr);
  }
  /* run one signal. o: {D,L,C,v,n,seed,rate,cap}; id: type id; broken: true to apply that signal's mistake */
  S.trace = function (o, id, broken) {
    o = Object.assign({}, P.DEFAULTS, o || {}); var e = P.check(o); if (e.length) return { ok: false, errors: e };
    if (!S.type(id)) return { ok: false, errors: ['Unknown signal.'] };
    var dem = P.demand(o.D, o.v, o.n, o.seed), tr = mk(o, id, broken), sz = tr.size;
    if (id === 'triangle') return triangle(tr, dem);
    if (id === 'twobin') return twobin(tr, dem);
    if (id === 'fifo') return fifo(tr, dem);
    if (id === 'supplier') return loop(tr, dem, { K: sz.cards, pickup: function (t) { return t > 0 && t % sz.interval === 0; }, cap: 999, fullStart: true, visit: function (t) { return t > 0 && t % sz.interval === 0; }, signalOn: 'withdraw' });
    if (id === 'ekanban') return loop(tr, dem, { K: sz.cards, pickup: function () { return true; }, cap: o.cap, bypassEvery: broken ? 4 : 0, signalOn: 'withdraw' });
    if (id === 'conwip') return loop(tr, dem, { K: sz.cards, pickup: function () { return true; }, cap: o.cap, grow: !!broken, signalOn: 'withdraw' });
    return loop(tr, dem, { K: sz.cards, pickup: function () { return true; }, cap: o.cap, makeAhead: !!broken, signalOn: 'withdraw' });
  };
})(typeof window !== 'undefined' ? window : globalThis);
