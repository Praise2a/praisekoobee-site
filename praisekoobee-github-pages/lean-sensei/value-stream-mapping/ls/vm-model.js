/* Value stream map model: data, calculations, validation, comparison. No DOM.
   Time is in minutes unless a process says otherwise (tu: 'sec' | 'min' | 'hr'); demand is units per day;
   available time is minutes per day. Process cycle time ct is per station; ops stations in parallel give an output interval of ct / ops. */
(function (g) {
  var JD = g.JD = g.JD || {}, M = JD.vm = {};
  function num(x) { return x === '' || x == null ? NaN : Number(x); }
  function ok(x) { return typeof x === 'number' && isFinite(x); }
  function rnd(x, d) { var k = Math.pow(10, d == null ? 2 : d); return Math.round((x + Number.EPSILON) * k) / k; }
  M.rnd = rnd;
  var TU = { sec: 1 / 60, min: 1, hr: 60 };
  M.toMin = function (v, tu) { return num(v) * (TU[tu || 'min'] || 1); };

  /* ---- Symbols: id, name, group, meaning, usage, example, caution ---- */
  M.SYMBOLS = [
    { id: 'customer', name: 'Customer', grp: 'Boundaries', meaning: 'The end of the stream. Carries the demand the whole map is designed against.', usage: 'Place it at the right-hand end. Record demand per day, the delivery pattern and the pack size.', example: 'A pipe distributor ordering 350 joints a day in two weekly shipments.', caution: 'Some organisations draw the customer and supplier with the same factory icon.' },
    { id: 'supplier', name: 'Supplier', grp: 'Boundaries', meaning: 'The start of the stream: where material enters.', usage: 'Place it at the left-hand end. Note delivery frequency and lot size.', example: 'A coil mill delivering three trucks a week.', caution: 'For an internal stream the supplier may be the previous process.' },
    { id: 'process', name: 'Process box', grp: 'Material', meaning: 'One area of continuous flow. It ends where flow stops, at a queue or a change of batch.', usage: 'One box for each area of flow, not one for each machine. Put the data box under it.', example: 'A forming mill with weld, size and cut in the same coupled line, mapped as one box if no stock sits between them.', caution: 'Boxes drawn per machine hide where the queues really are.' },
    { id: 'databox', name: 'Data box', grp: 'Material', meaning: 'The numbers that describe a process: cycle time, changeover time, uptime, operators, batch size, scrap, available time.', usage: 'Directly under the process box. Collect the numbers at the process, not from a report.', example: 'CT 2.0 min, C/O 90 min, uptime 85%, batch 120.', caution: 'Show which numbers were observed and which are estimates.' },
    { id: 'inventory', name: 'Inventory', grp: 'Material', meaning: 'A pile of material between processes: a queue.', usage: 'Triangle with an I. Write the counted quantity and the days of supply under it.', example: '520 joints before the test bench, 1.5 days of supply.', caution: 'Days of supply is coverage at current demand, not a measured wait.' },
    { id: 'material', name: 'Material flow', grp: 'Flow', meaning: 'Material moves on with no signal that it is wanted, or inside a flow.', usage: 'Plain arrow between boxes for flow that is not pushed against a schedule.', example: 'Weld to sizing in the same mill.', caution: 'Conventions differ. Add a legend to the map.' },
    { id: 'push', name: 'Push movement', grp: 'Flow', meaning: 'Material is moved on because a schedule says so, not because the next process asked.', usage: 'Striped arrow. Mark every place it happens, because each one is a queue generator.', example: 'Form releases to weld on a weekly schedule.', caution: 'A pushed arrow is not wrong in itself. Look at what it does to the queue.' },
    { id: 'info', name: 'Information flow (manual)', grp: 'Information', meaning: 'A paper, verbal or visual signal.', usage: 'Thin straight arrow. Label it: schedule, order, call.', example: 'A weekly paper schedule to the weld cell.', caution: 'Say how often.' },
    { id: 'einfo', name: 'Electronic information flow', grp: 'Information', meaning: 'A signal sent through a system: EDI, ERP, email.', usage: 'A straight line with one lightning bolt in it. Label the frequency.', example: 'Daily electronic forecast from the customer.', caution: 'Electronic does not mean accurate. Check what was last updated.' },
    { id: 'control', name: 'Production control', grp: 'Information', meaning: 'The function that turns demand into schedules.', usage: 'Box at the top. Draw arrows to every process it schedules.', example: 'The planner who issues weekly schedules to four processes.', caution: 'More than one scheduling arrow is a sign of push.' },
    { id: 'shipment', name: 'Shipment / truck movement', grp: 'Flow', meaning: 'External movement to the customer or from the supplier.', usage: 'Truck icon on the arrow. Note frequency and transit time.', example: 'Daily truck, 4 hours in transit.', caution: 'Include transit time in the lead time if the customer counts it.' },
    { id: 'supermarket', name: 'Supermarket', grp: 'Pull', meaning: 'A controlled stock from which a downstream process takes what it needs.', usage: 'Drawn as open shelves: a back with shelves, the open side facing the supplying process. Write the maximum and the replenishment trigger.', example: 'Finished pipe by size, 90 joints maximum.', caution: 'A supermarket with no maximum is only a pile.' },
    { id: 'wkanban', name: 'Withdrawal kanban', grp: 'Pull', meaning: 'A card that authorises moving material out of a supermarket.', usage: 'A card with a clipped corner and diagonal hatching, on the line between the user process and the supermarket.', example: 'Coating takes 10 joints of 12-inch pipe.', caution: 'Kanban is a signal, not a schedule.' },
    { id: 'pkanban', name: 'Production kanban', grp: 'Pull', meaning: 'A card that authorises a process to make a quantity to replace what was taken.', usage: 'The same card with a clipped corner, plain white, on the line back to the process that refills the supermarket.', example: 'Finishing makes 10 joints when the card returns.', caution: 'Check the number of cards in circulation.' },
    { id: 'fifo', name: 'FIFO lane', grp: 'Pull', meaning: 'A limited lane where material keeps its order. When it is full, the upstream process stops.', usage: 'Two parallel lines with a FIFO arrow between them. Write the maximum.', example: 'Between weld and test, 15 joints.', caution: 'A FIFO lane that overflows is a queue with a name.' },
    { id: 'flow', name: 'Continuous flow', grp: 'Flow', meaning: 'Steps connected so a unit passes with no queue between them.', usage: 'Draw as one process box or boxes joined by a plain arrow with no triangle.', example: 'Forming, weld and size in one mill.', caution: 'Feasible only where cycle times and changeovers allow.' },
    { id: 'kaizen', name: 'Kaizen burst', grp: 'Improvement', meaning: 'A marked place where improvement is needed to reach the future state.', usage: 'Starburst with a short description. Attach an owner outside the map.', example: 'Reduce forming changeover from 90 to 40 min.', caution: 'A burst is a proposal, not a result.' },
    { id: 'timeline', name: 'Timeline', grp: 'Analysis', meaning: 'The ladder along the bottom showing waiting time and processing time.', usage: 'Waiting in the high steps, processing in the low steps. Total at the right.', example: '2.9 days waiting, 8 minutes processing.', caution: 'Waiting from coverage is an estimate.' },
    { id: 'operator', name: 'Operator', grp: 'Material', meaning: 'A person working at the process.', usage: 'Small person icon in the process box, or the number in the data box.', example: 'Two operators at inspection.', caution: 'Show the count in the data box as well.' },
    { id: 'pacemaker', name: 'Pacemaker process', grp: 'Pull', meaning: 'The one process that is signalled directly, by the schedule or by the finished-goods production kanban. Everything downstream flows from it and everything upstream is replenished.', usage: 'A flag on the chosen process.', example: 'The coating line, where the families separate.', caution: 'Choose one. Two pacemakers are two schedules.' }
  ];

  /* ---- Map construction ---- */
  M.NODE_TYPES = ['supplier', 'process', 'inventory', 'supermarket', 'fifo', 'control', 'shipment', 'customer', 'kanban', 'kaizen', 'level'];
  M.LINK_KINDS = ['material', 'push', 'pull', 'info', 'einfo', 'kbw', 'kbp'];
  M.SIZE = { process: [104, 36], inventory: [44, 40], supermarket: [60, 44], fifo: [78, 30], supplier: [72, 50], customer: [72, 50], control: [120, 40], shipment: [74, 40], kanban: [34, 26], kaizen: [76, 52], level: [64, 24] };
  var seq = 0;
  M.uid = function (p) { seq++; return p + '_' + seq + '_' + Math.floor(Math.random() * 1e4); };
  M.clone = function (m) { return JSON.parse(JSON.stringify(m)); };
  M.defaultProps = function (type) {
    switch (type) {
      case 'process': return { name: 'Process', ct: 1, co: 0, up: 95, ops: 1, batch: 1, scrap: 0, va: 100, tu: 'min' };
      case 'inventory': return { name: 'Inventory', qty: 0 };
      case 'supermarket': return { name: 'Supermarket', qty: 0, max: 0 };
      case 'fifo': return { name: 'FIFO lane', qty: 0, cap: 0 };
      case 'supplier': return { name: 'Supplier', freq: '' };
      case 'customer': return { name: 'Customer', demand: 100, freq: '' };
      case 'control': return { name: 'Production control' };
      case 'shipment': return { name: 'Shipment', trans: 0, freq: '' };
      case 'kanban': return { name: 'Kanban', kind: 'production' };
      case 'kaizen': return { name: 'Improve', text: 'Describe the improvement' };
      case 'level': return { name: 'Load levelling' };
    }
    return { name: type };
  };
  /* DSL. step: ['S', id, name, freq] ['P', id, name, ct, co, up, ops, batch, scrap, va, tu] ['I', id, qty] ['SM', id, qty, max] ['F', id, qty, cap] ['SH', id, trans, freq] ['C', id, name, demand] */
  M.build = function (o) {
    var nodes = [], links = [], x = 70, prev = null, id2n = {};
    o.steps.forEach(function (s) {
      var t = s[0], n = { id: s[1], type: ({ S: 'supplier', P: 'process', I: 'inventory', SM: 'supermarket', F: 'fifo', SH: 'shipment', C: 'customer' })[t], x: 0, y: 300, props: {} };
      var d = M.defaultProps(n.type);
      if (t === 'S') d.name = s[2], d.freq = s[3] || '';
      if (t === 'P') { d.name = s[2]; d.ct = s[3]; d.co = s[4]; d.up = s[5]; d.ops = s[6]; d.batch = s[7]; d.scrap = s[8] || 0; d.va = s[9] == null ? 100 : s[9]; d.tu = s[10] || 'min'; }
      if (t === 'I') { d.qty = s[2]; d.name = 'Inventory'; }
      if (t === 'SM') { d.qty = s[2]; d.max = s[3]; d.name = 'Supermarket'; }
      if (t === 'F') { d.qty = s[2]; d.cap = s[3]; d.name = 'FIFO lane'; }
      if (t === 'SH') { d.trans = s[2]; d.freq = s[3] || ''; d.name = 'Shipment'; }
      if (t === 'C') { d.name = s[2]; d.demand = s[3]; }
      n.props = d; nodes.push(n); id2n[n.id] = n;
      var w = M.SIZE[n.type][0], kind = null, gap = 48;
      if (prev) { kind = (o.kinds && o.kinds[prev.id + '>' + n.id]) || (o.flow && o.flow.indexOf(prev.id) >= 0 ? 'material' : o.flowAll ? 'material' : o.pull ? (prev.type === 'supermarket' ? 'pull' : 'material') : 'push');
        if (prev.type === 'process' && n.type === 'process' && kind === 'material') gap = 22; else if (prev.type === 'fifo' || n.type === 'fifo') gap = 32; }
      n.x = prev ? prev.x + M.SIZE[prev.type][0] / 2 + gap + w / 2 : 40 + w / 2;
      if (prev) links.push({ id: 'L' + links.length, from: prev.id, to: n.id, kind: kind });
      x = n.x + w / 2; prev = n;
    });
    var ctl = { id: 'ctl', type: 'control', x: Math.max(300, x / 2), y: 66, props: { name: o.control || 'Production control' } };
    nodes.push(ctl);
    var cust = nodes.filter(function (n) { return n.type === 'customer'; })[0], sup = nodes.filter(function (n) { return n.type === 'supplier'; })[0];
    if (cust) links.push({ id: 'Lc', from: cust.id, to: 'ctl', kind: o.custInfo || 'einfo' });
    if (sup) links.push({ id: 'Ls', from: 'ctl', to: sup.id, kind: o.supInfo || 'einfo' });
    (o.sched || []).forEach(function (pid, i) { links.push({ id: 'Lp' + i, from: 'ctl', to: pid, kind: o.schedKind || 'info', label: i === 0 && o.schedLabel ? o.schedLabel : undefined }); });
    (o.bursts || []).forEach(function (b, i) { var t = id2n[b[0]]; if (t) nodes.push({ id: 'kz' + i, type: 'kaizen', x: t.x + ((o.level === b[0] || o.pace === b[0]) ? -8 : 6), y: 246, props: { name: 'Kaizen ' + (i + 1), text: b[1] } }); });
    /* Pull loops, drawn as lines with the card on them. Every supermarket gets a withdrawal loop (from the process that takes from it) and a production loop (back to the process that refills it, or to o.pk[id]).
       The production kanban for o.levelFrom goes through a load levelling box above the pacemaker. */
    if (o.pull) {
      var order = o.steps.map(function (s) { return s[0] === 'P' || s[0] === 'S' ? s[1] : (s[0] === 'SM' ? s[1] : null); });
      var isP = function (id) { return id2n[id] && id2n[id].type === 'process'; };
      o.steps.forEach(function (s, i) {
        if (s[0] !== 'SM') return;
        var up = null, dn = null, j;
        for (j = i - 1; j >= 0; j--) if (o.steps[j][0] === 'P') { up = o.steps[j][1]; break; }
        for (j = i + 1; j < o.steps.length; j++) { if (o.steps[j][0] === 'P') { dn = o.steps[j][1]; break; } if (o.steps[j][0] === 'C') break; }
        var tgt = (o.pk && o.pk[s[1]]) || up, lv = o.level && o.levelFrom === s[1] ? 'lv' : null;
        if (dn) links.push({ id: 'Lw' + s[1], from: dn, to: s[1], kind: 'kbw' });
        if (lv) links.push({ id: 'Lq' + s[1], from: s[1], to: 'lv', kind: 'kbp' });
        else if (tgt) links.push({ id: 'Lq' + s[1], from: s[1], to: tgt, kind: 'kbp' });
      });
      if (o.level && id2n[o.level]) {
        var pt = id2n[o.level];
        nodes.push({ id: 'lv', type: 'level', x: pt.x + 46, y: 185, props: { name: 'Load levelling' } });
        links.push({ id: 'Llv', from: 'lv', to: o.level, kind: 'kbp', nocard: true });
        links.push({ id: 'Lcl', from: 'ctl', to: 'lv', kind: 'info', label: 'Mix pattern' });
      }
    } else (o.kanban || []).forEach(function (k, i) { var t = id2n[k[0]], tg = id2n[k[2]]; if (t) { nodes.push({ id: 'kb' + i, type: 'kanban', x: t.x + 70, y: 236, props: { name: 'Kanban', kind: k[1] } }); if (tg) links.push({ id: 'Lk' + i, from: 'kb' + i, to: k[2], kind: 'info' }); } });
    (o.extra || []).forEach(function (n) { nodes.push(n); });
    return { name: o.name, state: o.state || 'current', demandUnit: o.unit || 'units', avail: o.avail, variants: o.variants || 1, showTimeline: true, nodes: nodes, links: links, note: o.note || '' };
  };
  M.node = function (m, id) { for (var i = 0; i < m.nodes.length; i++) if (m.nodes[i].id === id) return m.nodes[i]; return null; };
  M.demand = function (m) { var c = m.nodes.filter(function (n) { return n.type === 'customer'; })[0]; return c ? num(c.props.demand) : NaN; };

  /* ---- Route and analysis ---- */
  var MAT = { material: 1, push: 1, pull: 1 };
  M.route = function (m) {
    var out = {}, inn = {}, byId = {}, info = { ids: [], branches: [], cycle: false, stray: [] };
    m.nodes.forEach(function (n) { byId[n.id] = n; out[n.id] = []; inn[n.id] = []; });
    m.links.forEach(function (l) { if (MAT[l.kind] && byId[l.from] && byId[l.to]) { out[l.from].push(l.to); inn[l.to].push(l.from); } });
    var start = m.nodes.filter(function (n) { return n.type === 'supplier'; })[0];
    if (!start) start = m.nodes.filter(function (n) { return n.type !== 'control' && n.type !== 'kaizen' && n.type !== 'kanban' && out[n.id].length && !inn[n.id].length; })[0];
    var seen = {}, cur = start;
    while (cur && !seen[cur.id]) { seen[cur.id] = 1; info.ids.push(cur.id); if (out[cur.id].length > 1) info.branches.push(cur.id); var nx = out[cur.id][0]; cur = nx ? byId[nx] : null; if (cur && seen[cur.id]) info.cycle = true; }
    m.nodes.forEach(function (n) { if (!seen[n.id] && ['process', 'inventory', 'supermarket', 'fifo', 'customer', 'shipment', 'supplier'].indexOf(n.type) >= 0) info.stray.push(n.id); });
    return info;
  };
  function pNum(p, k) { return num(p[k]); }
  M.processStats = function (m, avail, demand) {
    var avl = avail || num(m.avail), res = [];
    var r = M.route(m);
    r.ids.forEach(function (id) {
      var n = M.node(m, id); if (!n || n.type !== 'process') return; var p = n.props;
      var ct = M.toMin(p.ct, p.tu), co = M.toMin(p.co == null || p.co === '' ? 0 : p.co, p.tu), up = pNum(p, 'up'), ops = pNum(p, 'ops'), b = pNum(p, 'batch'), sc = p.scrap === '' || p.scrap == null ? 0 : pNum(p, 'scrap'), va = p.va === '' || p.va == null ? 100 : pNum(p, 'va');
      var interval = ct / ops, eff = interval + (co > 0 && b > 0 ? co / b : 0), cap = avl * (up / 100) / eff * (1 - sc / 100);
      var s = { id: id, name: p.name, ct: ct, co: co, up: up, ops: ops, batch: b, scrap: sc, va: va, interval: interval, eff: eff, cap: cap, vaMin: ct * va / 100, util: isFinite(demand) ? demand / cap : NaN, pace: !!p.pace };
      res.push(s);
    });
    return res;
  };
  M.analyze = function (m, ov) {
    ov = ov || {}; var avl = ov.avail != null ? ov.avail : num(m.avail), dem = ov.demand != null ? ov.demand : M.demand(m), r = M.route(m);
    var procs = M.processStats(m, avl, dem), inv = [], trans = 0;
    r.ids.forEach(function (id) { var n = M.node(m, id); if (!n) return; if (n.type === 'inventory' || n.type === 'supermarket' || n.type === 'fifo') inv.push({ id: id, type: n.type, name: n.props.name, qty: num(n.props.qty), days: num(n.props.qty) / dem }); if (n.type === 'shipment') trans += M.toMin(n.props.trans || 0, 'min'); });
    var A = { takt: avl / dem, avail: avl, demand: dem, procs: procs, inv: inv, steps: procs.length, complete: true };
    A.processing = procs.reduce(function (a, p) { return a + p.ct; }, 0);
    A.va = procs.reduce(function (a, p) { return a + p.vaMin; }, 0);
    A.transport = trans;
    A.waitDays = inv.reduce(function (a, i) { return a + i.days; }, 0);
    A.leadDays = A.waitDays + (A.processing + trans) / avl; A.leadMin = A.leadDays * avl;
    A.pce = A.va / A.leadMin * 100;
    A.wip = inv.reduce(function (a, i) { return a + i.qty; }, 0);
    A.capacity = procs.length ? Math.min.apply(null, procs.map(function (p) { return p.cap; })) : NaN;
    A.bottleneck = procs.length ? procs.reduce(function (b, p) { return p.cap < b.cap ? p : b; }, procs[0]) : null;
    A.throughput = Math.min(dem, A.capacity);
    A.little = A.wip / A.throughput;
    A.fits = A.capacity >= dem;
    A.complete = [A.takt, A.processing, A.waitDays, A.pce, A.capacity].every(ok);
    return A;
  };
  M.compare = function (a, b) {
    var rows = [['Total lead time (days of available time)', 'leadDays', 2, -1], ['Processing time (min)', 'processing', 1, -1], ['Value-added time (min)', 'va', 1, 0], ['Waiting (days of supply)', 'waitDays', 2, -1], ['Inventory (units)', 'wip', 0, -1], ['Process cycle efficiency (%)', 'pce', 2, 1], ['Estimated capacity (units/day)', 'capacity', 0, 1], ['Process steps', 'steps', 0, -1]];
    return rows.map(function (r) { var x = a[r[1]], y = b[r[1]]; return { label: r[0], k: r[1], a: x, b: y, d: y - x, pct: x ? (y - x) / x * 100 : NaN, dp: r[2], better: r[3] }; });
  };
  M.timeline = function (m) { var A = M.analyze(m), t = []; A.procs.forEach(function () { }); var r = M.route(m); r.ids.forEach(function (id) { var n = M.node(m, id); if (!n) return; if (n.type === 'inventory' || n.type === 'supermarket' || n.type === 'fifo') t.push({ kind: 'wait', id: id, v: num(n.props.qty) / A.demand }); if (n.type === 'process') t.push({ kind: 'proc', id: id, v: M.toMin(n.props.ct, n.props.tu) / A.avail }); }); return t; };

  /* ---- Validation ---- */
  M.validate = function (m) {
    var L = [], add = function (sev, msg, id) { L.push({ sev: sev, msg: msg, id: id }); };
    var r = M.route(m), byId = {}, names = {}, tus = {};
    m.nodes.forEach(function (n) { if (byId[n.id]) add('error', 'Duplicate identifier: ' + n.id + '.', n.id); byId[n.id] = n; });
    var cust = m.nodes.filter(function (n) { return n.type === 'customer'; }), sup = m.nodes.filter(function (n) { return n.type === 'supplier'; }), procs = m.nodes.filter(function (n) { return n.type === 'process'; });
    if (!cust.length) add('error', 'There is no customer. Takt time and every pull decision start at the customer.');
    else { var d = num(cust[0].props.demand); if (!ok(d) || d <= 0) add('error', 'Customer demand is missing or not a positive number.', cust[0].id); }
    if (cust.length > 1) add('warn', 'More than one customer. A map covers one product family and one customer demand; make a map for each.');
    if (!ok(num(m.avail)) || num(m.avail) <= 0) add('error', 'Available production time per day is missing or not a positive number.');
    if (!sup.length) add('warn', 'There is no supplier. Say where material enters.');
    if (!procs.length) add('error', 'There are no processes on the map.');
    procs.forEach(function (n) {
      var p = n.props, nm = String(p.name || '').trim().toLowerCase();
      if (!nm) add('error', 'A process has no name.', n.id); else if (names[nm]) add('error', 'Duplicate process name: ' + p.name + '. Names identify processes in results.', n.id); names[nm] = 1;
      [['ct', 'cycle time', 1, 0], ['up', 'uptime', 1, 0], ['ops', 'operators', 1, 0], ['batch', 'batch size', 1, 0]].forEach(function (f) {
        var v = num(p[f[0]]); if (p[f[0]] === '' || p[f[0]] == null) add('error', p.name + ': ' + f[1] + ' is missing.', n.id); else if (!ok(v) || v <= 0) add('error', p.name + ': ' + f[1] + ' must be a positive number.', n.id);
      });
      var up = num(p.up); if (ok(up) && (up > 100)) add('error', p.name + ': uptime cannot be above 100%.', n.id);
      ['ops', 'batch'].forEach(function (k) { var v = num(p[k]); if (ok(v) && v > 0 && Math.floor(v) !== v) add('error', p.name + ': ' + (k === 'ops' ? 'operators' : 'batch size') + ' must be a whole number.', n.id); });
      var sc = p.scrap === '' || p.scrap == null ? 0 : num(p.scrap); if (!ok(sc) || sc < 0 || sc >= 100) add('error', p.name + ': scrap must be from 0 to under 100%.', n.id);
      var co = p.co === '' || p.co == null ? 0 : num(p.co); if (!ok(co) || co < 0) add('error', p.name + ': changeover time must be zero or more.', n.id);
      var va = p.va === '' || p.va == null ? 100 : num(p.va); if (!ok(va) || va < 0 || va > 100) add('error', p.name + ': value-added share must be 0 to 100%.', n.id);
      tus[p.tu || 'min'] = 1;
    });
    if (Object.keys(tus).length > 1) add('warn', 'Inconsistent units: processes use ' + Object.keys(tus).join(', ') + '. They are converted to minutes, so check the units are what you meant.');
    m.links.forEach(function (l) {
      var a = byId[l.from], b = byId[l.to]; if (!a || !b) { add('error', 'A connection points at a symbol that does not exist.'); return; }
      if (l.from === l.to) add('error', 'A symbol is connected to itself: ' + a.props.name + '.', l.from);
      if (MAT[l.kind]) {
        if (b.type === 'supplier') add('error', 'Material cannot flow into a supplier (' + a.props.name + ' to ' + b.props.name + ').', l.to);
        if (a.type === 'customer') add('error', 'Material cannot flow out of a customer.', l.from);
        if (a.type === 'control' || b.type === 'control' || a.type === 'kaizen' || b.type === 'kaizen' || a.type === 'kanban' || b.type === 'kanban') add('error', 'Material flow connects processes, stock, shipments, suppliers and customers only: ' + a.props.name + ' to ' + b.props.name + '.', l.from);
      } else {
        if (a.type === 'kaizen' || b.type === 'kaizen') add('error', 'A kaizen burst is a marker, not part of a signal path.', l.from);
      }
    });
    var seen = {}; m.links.forEach(function (l) { var k = l.from + '>' + l.to + ':' + l.kind; if (seen[k]) add('warn', 'Two identical connections between the same symbols.', l.from); seen[k] = 1; });
    r.stray.forEach(function (id) { var n = byId[id]; if (n) add('error', 'Disconnected from the route: ' + n.props.name + '. Connect it to the material flow.', id); });
    if (r.branches.length) add('warn', 'Material splits after ' + byId[r.branches[0]].props.name + '. Map one product family at a time.', r.branches[0]);
    if (r.cycle) add('error', 'The material route loops back on itself.');
    r.ids.forEach(function (id, i) {
      var n = byId[id]; if (!n) return;
      if (n.type === 'inventory' || n.type === 'supermarket' || n.type === 'fifo') {
        var q = num(n.props.qty); if (n.props.qty === '' || n.props.qty == null || !ok(q) || q < 0) add('error', 'Inventory quantity is missing, so the timeline is incomplete (' + n.props.name + ').', id);
        var prev = byId[r.ids[i - 1]], nxt = byId[r.ids[i + 1]];
        if (!prev || !nxt || prev.type === 'supplier' && nxt.type === 'customer' || (prev.type !== 'process' && prev.type !== 'supplier') && (nxt.type !== 'process' && nxt.type !== 'customer' && nxt.type !== 'shipment')) add('warn', 'Ambiguous inventory: ' + n.props.name + ' is not clearly between a supplying and a using process.', id);
        var cap = n.type === 'supermarket' ? num(n.props.max) : n.type === 'fifo' ? num(n.props.cap) : NaN;
        if (n.type !== 'inventory' && (!ok(cap) || cap <= 0)) add('warn', n.props.name + ' has no maximum. A supermarket or lane without a limit is only a pile.', id);
        if (ok(cap) && cap > 0 && q > cap) add('warn', n.props.name + ' holds ' + q + ', above its maximum of ' + cap + '.', id);
      }
    });
    if (m.state === 'future') { var pc = procs.filter(function (n) { return n.props.pace; }).length; if (pc !== 1) add('warn', 'A future-state map should have exactly one pacemaker process (found ' + pc + ').'); }
    var pr = m.links.filter(function (l) { return l.kind === 'push'; }).length; if (m.state === 'future' && pr > 0) add('info', pr + ' push movement(s) remain. Check each is deliberate.');
    return L;
  };
  M.validCount = function (L) { return { errors: L.filter(function (x) { return x.sev === 'error'; }).length, warns: L.filter(function (x) { return x.sev === 'warn'; }).length }; };

  /* ---- Future state helpers ---- */
  M.futureOf = function (m) { var f = M.clone(m); f.state = 'future'; f.name = m.name.replace(/ \(current state\)$/, '') + ' (future state, target)'; return f; };
})(typeof window !== 'undefined' ? window : globalThis);
