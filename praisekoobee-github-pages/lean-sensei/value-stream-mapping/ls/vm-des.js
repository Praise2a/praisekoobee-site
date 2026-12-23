/* Discrete-event simulation of a mapped value stream. No DOM.
   Entities are units. Events: release, demand, finish, fail, repair. Resources: ops stations per process (servers) with failures.
   Queues: one buffer between each pair of processes, limited in pull mode by supermarket maxima and FIFO lane capacities.
   Time is minutes of available time; a day is the map's available minutes. */
(function (g) {
  var JD = g.JD = g.JD || {}, M = JD.vm, S = JD.vmDes = {};
  function Heap() { this.a = []; }
  Heap.prototype.push = function (e) { var a = this.a, i = a.length; a.push(e); while (i > 0) { var p = (i - 1) >> 1; if (a[p].t > a[i].t || (a[p].t === a[i].t && a[p].s > a[i].s)) { var x = a[p]; a[p] = a[i]; a[i] = x; i = p; } else break; } };
  Heap.prototype.pop = function () { var a = this.a; if (!a.length) return null; var top = a[0], last = a.pop(); if (a.length) { a[0] = last; var i = 0, n = a.length; for (;;) { var l = 2 * i + 1, r = l + 1, m = i; if (l < n && (a[l].t < a[m].t || (a[l].t === a[m].t && a[l].s < a[m].s))) m = l; if (r < n && (a[r].t < a[m].t || (a[r].t === a[m].t && a[r].s < a[m].s))) m = r; if (m === i) break; var x = a[m]; a[m] = a[i]; a[i] = x; i = m; } } return top; };
  Heap.prototype.size = function () { return this.a.length; };
  S.defaults = function (map) { return { seed: 2026, days: 30, warmDays: 5, mode: 'auto', cv: 0.1, mttr: 20, breakdowns: true, demCv: 0, over: 0, variants: map && map.variants || 1 }; };
  S.WHATIF = { demandPct: 100, ctPct: 100, coPct: 100, batchPct: 100, qtyPct: 100, capPct: 100, upAdd: 0, scrapAdd: 0, opsAdd: 0, proc: 'all' };
  S.applyWhatIf = function (map, w) {
    var m = M.clone(map); w = Object.assign({}, S.WHATIF, w || {});
    m.nodes.forEach(function (n) {
      var p = n.props;
      if (n.type === 'customer') p.demand = Number(p.demand) * w.demandPct / 100;
      if (n.type === 'process' && (w.proc === 'all' || w.proc === n.id)) {
        p.ct = Number(p.ct) * w.ctPct / 100; p.co = Number(p.co || 0) * w.coPct / 100; p.batch = Math.max(1, Math.round(Number(p.batch) * w.batchPct / 100));
        p.up = Math.min(100, Math.max(1, Number(p.up) + w.upAdd)); p.scrap = Math.min(50, Math.max(0, Number(p.scrap || 0) + w.scrapAdd)); p.ops = Math.max(1, Math.round(Number(p.ops) + w.opsAdd));
      }
      if (n.type === 'inventory' || n.type === 'supermarket' || n.type === 'fifo') { p.qty = Math.round(Number(p.qty) * w.qtyPct / 100); if (n.type === 'supermarket' && p.max) p.max = Math.round(Number(p.max) * w.capPct / 100); if (n.type === 'fifo' && p.cap) p.cap = Math.round(Number(p.cap) * w.capPct / 100); }
    });
    return m;
  };
  S.model = function (map) {
    var r = M.route(map), procs = [], bufs = [], cur = { qty: 0, cap: 0, has: false, caps: [], names: [] }, prePend = true, trans = 0, kinds = [];
    function flush(isFirst) { bufs.push({ qty: cur.qty, cap: cur.has ? (cur.caps.indexOf(Infinity) >= 0 ? Infinity : cur.caps.reduce(function (a, b) { return a + b; }, 0)) : 1, has: cur.has, name: cur.names.join(' + ') || 'direct hand-off' }); cur = { qty: 0, cap: 0, has: false, caps: [], names: [] }; }
    var seenProc = false;
    r.ids.forEach(function (id) {
      var n = M.node(map, id); if (!n) return;
      if (n.type === 'process') { if (seenProc) flush(); else { bufs.push({ qty: 0, cap: Infinity, has: true, name: 'raw material' }); cur = { qty: 0, cap: 0, has: false, caps: [], names: [] }; } seenProc = true; procs.push(n); }
      if (n.type === 'inventory' || n.type === 'supermarket' || n.type === 'fifo') { if (!seenProc) return; cur.has = true; cur.qty += Number(n.props.qty) || 0; cur.names.push(n.props.name); var c = n.type === 'supermarket' ? Number(n.props.max) : n.type === 'fifo' ? Number(n.props.cap) : 0; cur.caps.push(c > 0 ? c : Infinity); kinds.push(n.type); }
      if (n.type === 'shipment') trans += Number(n.props.trans) || 0;
    });
    flush();
    return { procs: procs, bufs: bufs, trans: trans, pullLike: kinds.some(function (k) { return k !== 'inventory'; }) || map.links.some(function (l) { return l.kind === 'pull'; }), pace: procs.filter(function (p) { return p.props.pace; }).map(function (p) { return p.id; }) };
  };
  S.check = function (map, set) {
    var L = [], v = M.validate(map).filter(function (x) { return x.sev === 'error'; });
    v.forEach(function (x) { L.push({ sev: 'error', msg: x.msg }); });
    if (L.length) return L;
    var A = M.analyze(map); if (!A.complete) L.push({ sev: 'error', msg: 'The map is incomplete, so there is nothing to simulate.' });
    if (set) { if (!(set.days >= 1 && set.days <= 120)) L.push({ sev: 'error', msg: 'Run length must be from 1 to 120 days.' }); if (!(set.warmDays >= 0 && set.warmDays < set.days)) L.push({ sev: 'error', msg: 'Warm-up must be zero or more and shorter than the run.' }); if (!(set.cv >= 0 && set.cv <= 0.6)) L.push({ sev: 'error', msg: 'Variability must be from 0 to 0.6.' }); if (!(set.mttr > 0 && set.mttr <= 480)) L.push({ sev: 'error', msg: 'Mean repair time must be above 0 and at most 480 minutes.' }); if (!(set.variants >= 1 && set.variants <= 6 && Math.floor(set.variants) === set.variants)) L.push({ sev: 'error', msg: 'Product variants must be a whole number from 1 to 6.' }); if (!(set.demCv >= 0 && set.demCv <= 1)) L.push({ sev: 'error', msg: 'Demand variability must be from 0 to 1.' }); if (!(set.over >= -50 && set.over <= 100)) L.push({ sev: 'error', msg: 'Release above demand must be from -50 to 100 percent.' }); if (!(set.seed >= 1 && set.seed <= 999999)) L.push({ sev: 'error', msg: 'Seed must be a whole number from 1 to 999999.' }); }
    if (L.length) return L;
    A.procs.forEach(function (p) { if (p.cap < A.demand) L.push({ sev: 'warn', msg: 'Infeasible at this demand: ' + p.name + ' can make about ' + Math.round(p.cap) + ' a day against ' + Math.round(A.demand) + '. Backorders will grow without limit.' }); });
    return L;
  };
  S.run = function (map, set) {
    set = Object.assign(S.defaults(map), set || {});
    var errs = S.check(map, set).filter(function (x) { return x.sev === 'error'; }); if (errs.length) return { ok: false, errors: errs.map(function (x) { return x.msg; }) };
    var mod = S.model(map), P = mod.procs, nP = P.length, B = mod.bufs, dem = M.demand(map), avail = Number(map.avail), takt = avail / dem;
    var pull = set.mode === 'pull' || (set.mode === 'auto' && mod.pullLike), rng = JD.rng(set.seed), H = new Heap(), sid = 0;
    function gauss() { var u = Math.max(1e-9, rng()), v = rng(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); }
    function expo(m) { return -m * Math.log(Math.max(1e-9, rng())); }
    function ev(t, type, a, b) { var e = { t: t, type: type, a: a, b: b, s: sid++, dead: false }; H.push(e); return e; }
    var q = B.map(function (b, i) { var a = []; for (var k = 0; k < b.qty && i > 0; k++) a.push({ rel: -1, v: 0, id: -(i * 100000 + k) }); return a; });
    var pr = P.map(function (n, i) {
      var p = n.props, ct = M.toMin(p.ct, p.tu), co = M.toMin(p.co || 0, p.tu), up = Number(p.up), mttr = set.mttr, mtbf = up < 100 && set.breakdowns ? mttr * up / (100 - up) : Infinity;
      return { id: n.id, name: p.name, ct: ct, co: co, n: Number(p.ops), batch: Number(p.batch), scrap: Number(p.scrap || 0) / 100, va: ct * Number(p.va == null ? 100 : p.va) / 100, busy: 0, down: false, cnt: 0, finEv: [], mtbf: mtbf, mttr: mttr, busyA: 0, downA: 0, starvA: 0, blockA: 0, scrapped: 0, started: 0 };
    });
    var T0 = set.warmDays * avail, T1 = set.days * avail, now = 0, lastT = 0, area = B.map(function () { return 0; }), inProcA = 0, rawA = 0;
    var shipAll = 0, shipped = 0, unmet = 0, dEvents = 0, backlog = 0, leadSum = 0, leadN = 0, scrapAll = 0, seq = 0, firstB = pr[0] ? pr[0].batch : 1;
    function cap(i) { return B[i].has ? (pull ? B[i].cap : Infinity) : Math.max(1, pr[i - 1].n, i < nP ? pr[i].n : 1); }
    function accumulate(t) {
      var a = Math.max(lastT, T0), b = Math.min(t, T1); if (b > a) { var dt = b - a;
        for (var i = 1; i < B.length; i++) area[i] += q[i].length * dt; rawA += q[0].length * dt;
        pr.forEach(function (p, i) { p.busyA += p.busy * dt; if (p.down) p.downA += dt; else if (p.busy < p.n) { var idleF = (p.n - p.busy) / p.n; if (!inputAvail(i)) p.starvA += dt * idleF; else if (!outRoom(i)) p.blockA += dt * idleF; } inProcA += p.busy * dt; });
      } lastT = t;
    }
    function inputAvail(i) { return i === 0 && pull ? true : q[i].length > 0; }
    function outRoom(i) { var c = cap(i + 1); return c === Infinity || q[i + 1].length + pr[i].busy < c; }
    function newUnit(t) { var u = { rel: t, id: seq }; seq++; return u; }
    function start(i, t) {
      var p = pr[i], u = i === 0 && pull ? newUnit(t) : q[i].shift(); p.busy++; p.started++;
      var st = Math.max(0.3 * p.ct, p.ct * (1 + set.cv * gauss())); if (set.variants > 1 && p.co > 0 && p.cnt > 0 && p.cnt % p.batch === 0) st += p.co; p.cnt++;
      var e = ev(t + st, 'fin', i, u); p.finEv.push(e);
    }
    function dispatch(t) { var again = true, guard = 0; while (again && guard++ < 10000) { again = false; for (var i = nP - 1; i >= 0; i--) { var p = pr[i]; if (p.down) continue; while (p.busy < p.n && inputAvail(i) && outRoom(i)) { start(i, t); again = true; } } } }
    function ship(u, t) { shipAll++; shipped += (t >= T0 && t <= T1) ? 1 : 0; if (u.rel >= 0 && t >= T0 && t <= T1) { leadSum += t - u.rel + mod.trans; leadN++; } }
    function demandEvent(t) { if (t >= T0 && t <= T1) dEvents++; var fg = q[B.length - 1]; if (fg.length) ship(fg.shift(), t); else { backlog++; if (t >= T0 && t <= T1) unmet++; } }
    /* seed events */
    var gap0 = takt; ev(takt, 'dem'); if (!pull) ev(takt / (1 + set.over / 100), 'rel');
    pr.forEach(function (p, i) { if (p.mtbf < Infinity) ev(expo(p.mtbf), 'fail', i); });
    ev(T1, 'end'); dispatch(0);
    var e, guardN = 0, tr = set.trace ? { dt: avail / (set.traceN || 48), next: 0, rows: [] } : null;
    function snap(t) { tr.rows.push({ t: t, q: q.map(function (a) { return a.length; }), busy: pr.map(function (p) { return p.busy; }), down: pr.map(function (p) { return p.down ? 1 : 0; }), ship: shipAll, back: backlog }); }
    while ((e = H.pop()) && guardN++ < 5e6) {
      if (e.dead) continue; if (tr) while (tr.next <= Math.min(e.t, T1)) { snap(tr.next); tr.next += tr.dt; }
      if (e.t > T1) { accumulate(T1); break; }
      accumulate(e.t); now = e.t;
      if (e.type === 'end') break;
      if (e.type === 'dem') { demandEvent(now); var gp = takt * Math.max(0.1, 1 + set.demCv * gauss()); ev(now + gp, 'dem'); }
      else if (e.type === 'rel') { q[0].push(newUnit(now)); ev(now + takt / (1 + set.over / 100), 'rel'); }
      else if (e.type === 'fin') {
        var i = e.a, p = pr[i], u = e.b; p.busy--; p.finEv = p.finEv.filter(function (x) { return x !== e; });
        if (rng() < p.scrap) { p.scrapped++; scrapAll++; } else { q[i + 1].push(u); if (i + 1 === B.length - 1 && backlog > 0 && q[i + 1].length) { backlog--; ship(q[i + 1].shift(), now); } }
      }
      else if (e.type === 'fail') { var i2 = e.a, p2 = pr[i2], rep = Math.max(1, p2.mttr * (0.5 + rng())); p2.down = true; p2.finEv.forEach(function (fe) { fe.dead = true; var ne = ev(fe.t + rep, 'fin', fe.a, fe.b); p2.finEv[p2.finEv.indexOf(fe)] = ne; }); ev(now + rep, 'repair', i2); }
      else if (e.type === 'repair') { var p3 = pr[e.a]; p3.down = false; ev(now + expo(p3.mtbf), 'fail', e.a); }
      dispatch(now);
    }
    accumulate(T1);
    var W = T1 - T0, days = W / avail, bi = 0, bu = -1;
    var res = { ok: true, settings: set, mode: pull ? 'pull (limits enforced)' : 'push (no limits)', days: days, demandPerDay: dem, shipped: shipped, throughput: shipped / days, unmet: unmet, demandEvents: dEvents, serviceLevel: dEvents ? 100 * (1 - unmet / dEvents) : 100, backlog: backlog, scrapped: scrapAll,
      leadMin: leadN ? leadSum / leadN : NaN, leadN: leadN, avgWip: 0, rawQueue: rawA / W, inv: [], procs: [], warnings: S.check(map, set).filter(function (x) { return x.sev === 'warn'; }).map(function (x) { return x.msg; }) };
    res.leadDays = res.leadMin / avail;
    var wipStart = 0, wipEnd = pr.reduce(function (a, p) { return a + p.busy; }, 0); for (var z = 1; z < B.length; z++) { wipStart += B[z].qty; wipEnd += q[z].length; } res.wipStart = wipStart; res.wipEnd = wipEnd;
    var wipSum = inProcA / W; for (var k = 1; k < B.length; k++) { res.inv.push({ name: B[k].name, avg: area[k] / W, cap: B[k].cap }); wipSum += area[k] / W; }
    res.avgWip = wipSum; res.littleDays = res.avgWip / (res.throughput || NaN);
    pr.forEach(function (p, i) { var u = p.busyA / (p.n * W); res.procs.push({ id: p.id, name: p.name, util: u * 100, starved: p.starvA / W * 100, blocked: p.blockA / W * 100, down: p.downA / W * 100, scrapped: p.scrapped }); if (u > bu) { bu = u; bi = i; } });
    res.bottleneck = res.procs[bi] || null;
    if (wipStart > 0 && wipEnd < 0.8 * wipStart && res.serviceLevel > 90) res.warnings.push('Shipments held up, but stock fell from ' + Math.round(wipStart) + ' to ' + Math.round(wipEnd) + ' units. The run is partly living on starting stock; a longer run would show whether it lasts.');
    var va = pr.reduce(function (a, p) { return a + p.va; }, 0); res.va = va; res.pce = va / (isFinite(res.leadMin) ? res.leadMin : NaN) * 100;
    if (tr) { while (tr.next <= T1) { snap(tr.next); tr.next += tr.dt; } res.trace = { dt: tr.dt, avail: avail, warmDays: set.warmDays, rows: tr.rows, names: P.map(function (n) { return n.props.name; }), bufNames: B.map(function (b) { return b.name; }), caps: B.map(function (b) { return b.has ? b.cap : null; }) }; }
    res.assumptions = S.ASSUMPTIONS; return res;
  };
  S.ASSUMPTIONS = [
    'Discrete-event model: units are released or started, wait in queues, are served by ops parallel stations in each process, and finish at randomly varied times. The clock jumps from event to event.',
    'Time runs only in available minutes. Shifts, breaks and nights are not modelled. One day is the map available time.',
    'Cycle time varies by a normal factor with the stated coefficient of variation, never below 30% of the entered time.',
    'Breakdowns: each process fails after an exponential time set by its uptime and the mean repair time, and is repaired in 0.5 to 1.5 times that time. A unit being worked on finishes late by the repair time.',
    'Changeovers: when the product variants setting is above 1, each process loses its changeover time once every batch size units it starts. With one variant there are no changeovers.',
    'Push: units are released at demand rate plus the stated overrelease, every process works whenever it has input, and stock is not limited. Pull: a process starts only when the buffer after it, including units in progress, is under its supermarket maximum or FIFO capacity.',
    'Customer demand arrives at takt intervals with the stated variability. Demand that finds no finished stock becomes a backorder that ships when stock arrives.',
    'Units in the starting inventory are not timed for lead time. Lead time is measured only for units released or started after the run begins and shipped inside the measuring window.',
    'Scrap leaves the stream at the process that makes it and is not replaced unless the pull limits release a new start.',
    'Results are one seeded run, not a forecast. The same map, settings and seed give the same output.'
  ];
})(typeof window !== 'undefined' ? window : globalThis);
