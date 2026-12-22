/* Checks a learner-built map against a reference dataset. No DOM. */
(function (g) {
  var JD = g.JD = g.JD || {}, M = JD.vm, E = JD.vmEval = {};
  function norm(s) { return String(s || '').trim().toLowerCase().replace(/\s+/g, ' '); }
  function near(a, b, tol) { a = Number(a); b = Number(b); if (!isFinite(a) || !isFinite(b)) return false; return Math.abs(a - b) <= Math.max(tol || 0, Math.abs(b) * 0.001); }
  E.truth = function (ref) {
    var A = M.analyze(ref), big = A.inv.slice().sort(function (a, b) { return b.days - a.days; })[0];
    return { bottleneck: A.bottleneck.name, largestQueue: big ? big.name : '', largestIdx: big ? A.inv.indexOf(big) : -1, A: A };
  };
  E.currentState = function (m, ref, extra) {
    extra = extra || {}; var res = [], rr = M.route(ref), lr = M.route(m);
    var refP = rr.ids.map(function (i) { return M.node(ref, i); }).filter(function (n) { return n.type === 'process'; }), lrn = lr.ids.map(function (i) { return M.node(m, i); }).filter(function (n) { return n && n.type === 'process'; });
    var names = refP.map(function (n) { return norm(n.props.name); }), have = lrn.map(function (n) { return norm(n.props.name); });
    var present = names.filter(function (x) { return have.indexOf(x) >= 0; }).length;
    var inOrder = 0, last = -1; names.forEach(function (x) { var k = have.indexOf(x); if (k > last) { inOrder++; last = k; } });
    res.push({ label: 'Process sequence', w: 15, s: refP.length ? 0.5 * present / refP.length + 0.5 * inOrder / refP.length : 0, fb: present + ' of ' + refP.length + ' processes are on the route and ' + inOrder + ' are in the right order.' });
    var needMat = rr.ids.length - 1, okMat = 0; var refSeq = rr.ids.map(function (i) { var n = M.node(ref, i); return n.type + ':' + norm(n.props.name); }), lSeq = lr.ids.map(function (i) { var n = M.node(m, i); return n ? n.type + ':' + norm(n.props.name) : ''; });
    for (var i = 0; i < refSeq.length - 1; i++) { var a = lSeq.indexOf(refSeq[i]); if (a >= 0 && lSeq[a + 1] === refSeq[i + 1]) okMat++; }
    var sup = M.node(m, lr.ids[0]), cust = m.nodes.filter(function (n) { return n.type === 'customer'; })[0], ends = (sup && sup.type === 'supplier' ? 0.5 : 0) + (cust && lr.ids.indexOf(cust.id) >= 0 ? 0.5 : 0);
    res.push({ label: 'Material flow', w: 15, s: needMat ? 0.7 * okMat / needMat + 0.3 * ends : 0, fb: okMat + ' of ' + needMat + ' material connections match the route. Supplier at the start and customer at the end: ' + (ends === 1 ? 'yes' : ends > 0 ? 'one of them' : 'no') + '.' });
    var refInfo = ref.links.filter(function (l) { return l.kind === 'info' || l.kind === 'einfo'; }), lInfo = m.links.filter(function (l) { return l.kind === 'info' || l.kind === 'einfo'; });
    var ctl = m.nodes.filter(function (n) { return n.type === 'control'; })[0], hasCtl = !!ctl, custToCtl = ctl && cust && m.links.some(function (l) { return l.from === cust.id && l.to === ctl.id && (l.kind === 'info' || l.kind === 'einfo'); }), ctlToSup = ctl && sup && m.links.some(function (l) { return l.from === ctl.id && l.to === sup.id && (l.kind === 'info' || l.kind === 'einfo'); });
    var refSched = refInfo.filter(function (l) { return l.from === 'ctl' && M.node(ref, l.to).type === 'process'; }).length, lSched = ctl ? m.links.filter(function (l) { return l.from === ctl.id && M.node(m, l.to) && M.node(m, l.to).type === 'process' && (l.kind === 'info' || l.kind === 'einfo'); }).length : 0;
    var kindOK = refInfo.filter(function (r) { var f = M.node(ref, r.from), t = M.node(ref, r.to); return lInfo.some(function (l) { var a = M.node(m, l.from), b = M.node(m, l.to); return a && b && a.type === f.type && b.type === t.type && l.kind === r.kind; }); }).length;
    res.push({ label: 'Information flow', w: 15, s: (hasCtl ? 0.2 : 0) + (custToCtl ? 0.2 : 0) + (ctlToSup ? 0.15 : 0) + 0.25 * (refSched ? Math.min(1, lSched / refSched) : 1) + 0.2 * (refInfo.length ? kindOK / refInfo.length : 1), fb: 'Production control present: ' + (hasCtl ? 'yes' : 'no') + '. Customer order to control: ' + (custToCtl ? 'yes' : 'no') + '. Control to supplier: ' + (ctlToSup ? 'yes' : 'no') + '. Schedule arrows to processes: ' + lSched + ' of ' + refSched + '. Manual or electronic type matched on ' + kindOK + ' of ' + refInfo.length + '.' });
    var fields = [['ct', 0.01], ['co', 0.01], ['up', 0.1], ['ops', 0], ['batch', 0], ['scrap', 0.01]], tot = 0, okf = 0;
    refP.forEach(function (rn) { var ln = lrn.filter(function (n) { return norm(n.props.name) === norm(rn.props.name); })[0]; fields.forEach(function (f) { tot++; if (ln && near(ln.props[f[0]] === '' || ln.props[f[0]] == null ? 0 : ln.props[f[0]], rn.props[f[0]] == null ? 0 : rn.props[f[0]], f[1])) okf++; }); });
    res.push({ label: 'Data accuracy', w: 20, s: tot ? okf / tot : 0, fb: okf + ' of ' + tot + ' data box values match the dataset.' });
    var refInv = rr.ids.map(function (i) { return M.node(ref, i); }).filter(function (n) { return n.type === 'inventory'; }), okInv = 0;
    refInv.forEach(function (ri) { var idx = rr.ids.indexOf(ri.id), pb = M.node(ref, rr.ids[idx - 1]), nb = M.node(ref, rr.ids[idx + 1]); var k = lr.ids.map(function (id) { return M.node(m, id); }).filter(Boolean).findIndex(function (n, j, arr) { return n.type === 'inventory' && near(n.props.qty, ri.props.qty, 0) && arr[j - 1] && arr[j + 1] && norm(arr[j - 1].props.name) === norm(pb.props.name) && norm(arr[j + 1].props.name) === norm(nb.props.name); }); if (k >= 0) okInv++; });
    res.push({ label: 'Inventory placement', w: 10, s: refInv.length ? okInv / refInv.length : 1, fb: okInv + ' of ' + refInv.length + ' stock points sit between the right two steps with the right count.' });
    var A = M.analyze(m), T = M.analyze(ref), tl = [near(A.takt, T.takt, 0.005), near(A.leadDays, T.leadDays, T.leadDays * 0.01), near(A.pce, T.pce, T.pce * 0.02), near(A.processing, T.processing, 0.05)].filter(Boolean).length;
    res.push({ label: 'Timeline calculations', w: 15, s: A.complete ? tl / 4 : 0, fb: 'Your map gives takt ' + M.rnd(A.takt, 2) + ' (reference ' + M.rnd(T.takt, 2) + '), lead time ' + M.rnd(A.leadDays, 2) + ' days (' + M.rnd(T.leadDays, 2) + '), PCE ' + M.rnd(A.pce, 3) + '% (' + M.rnd(T.pce, 3) + '%), processing ' + M.rnd(A.processing, 1) + ' min (' + M.rnd(T.processing, 1) + ').' });
    var tr = E.truth(ref), ws = 0; if (extra.bottleneck != null) { ws += norm(extra.bottleneck) === norm(tr.bottleneck) ? 0.5 : 0; ws += norm(extra.largest) === norm(tr.largestQueue) || String(extra.largestIdx) === String(tr.largestIdx) ? 0.5 : 0; }
    res.push({ label: 'Waste identification', w: 10, s: ws, fb: extra.bottleneck == null ? 'Choose the bottleneck and the largest queue below.' : 'The bottleneck by effective capacity is ' + tr.bottleneck + ' and the largest queue by days of supply is ' + (tr.largestIdx >= 0 ? tr.A.inv[tr.largestIdx].name + ' number ' + (tr.largestIdx + 1) : 'none') + '.' });
    var tot2 = res.reduce(function (a, r) { return a + r.w; }, 0), sc = res.reduce(function (a, r) { return a + r.w * Math.max(0, Math.min(1, r.s)); }, 0) / tot2 * 100;
    return { items: res, score: sc, pass: sc >= 80 };
  };
})(typeof window !== 'undefined' ? window : globalThis);
