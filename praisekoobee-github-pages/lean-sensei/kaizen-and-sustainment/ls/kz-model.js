/* SMED model, event plan check and 26-week sustainment model. All data fictional. */
(function (g) {
  var JD = g.JD = g.JD || {}, C = JD.calc, M = JD.kz = {};
  var EFF = 0.8, MINCUT = 0.4;
  /* element: {id,name,t,cls:'int'|'ext',conv:bool (can be done with the machine running),safe:bool (safety or verification step)}
     plan per element id: {move:'keep'|'convert'|'streamline', tAfter:number, share:0..0.5}; swDefined: bool */
  function el(id, name, t, cls, conv, safe) { return { id: id, name: name, t: t, cls: cls, conv: !!conv, safe: !!safe }; }
  M.CASES = {
    A: { key: 'A', name: 'Rolling mill stand 4 roll change', unit: 'tonnes', rate: 18.5, perWeek: 4, weeks: 50, run: 6000, cost: 48000, contrib: 1450, varcost: 310,
      els: [el('a1', 'Retrieve and stage tooling with the mill stopped', 41, 'int', 1), el('a2', 'Wait for the crane (radio call)', 18, 'int', 1), el('a3', 'Complete the change paperwork at the stand', 12, 'int', 1), el('a4', 'Clean and preheat the chocks and fit-up surfaces', 9, 'int', 1),
        el('a5', 'Isolate, lock out and verify zero energy', 14, 'int', 0, 1), el('a6', 'Remove the old roll set (24 bolts)', 38, 'int', 0), el('a7', 'Fit the new roll set', 26, 'int', 0), el('a8', 'Adjust and shim after the roll is in', 22, 'int', 0), el('a9', 'Restore guards, remove locks and verify', 6, 'int', 0, 1),
        el('a10', 'Walk the roll cart to the stand', 30, 'ext', 1)],
      plan: { a1: { move: 'convert' }, a2: { move: 'convert' }, a3: { move: 'convert' }, a4: { move: 'convert' }, a6: { move: 'streamline', tAfter: 28, share: 0.5 }, a7: { move: 'streamline', tAfter: 18, share: 0 }, a8: { move: 'streamline', tAfter: 9.2, share: 0 } }, sw: true },
    B: { key: 'B', name: 'Slitting line arbor and knife change', unit: 'tonnes', rate: 12, perWeek: 6, weeks: 48, run: 5500, cost: 22000, contrib: 820, varcost: 210,
      els: [el('b1', 'Fetch knives and spacers from the tool crib', 22, 'int', 1), el('b2', 'Measure and sort spacers for the new width', 18, 'int', 1), el('b3', 'Lock out and verify', 8, 'int', 0, 1), el('b4', 'Withdraw the arbor and strip the old set', 28, 'int', 0), el('b5', 'Build the new set on the arbor', 36, 'int', 1), el('b6', 'Fit the arbor and set the clearance', 20, 'int', 0), el('b7', 'Trial strip and check the first coil', 16, 'int', 0), el('b8', 'Return and log the old set', 12, 'int', 1)],
      plan: { b1: { move: 'convert' }, b2: { move: 'convert' }, b5: { move: 'convert' }, b8: { move: 'convert' }, b4: { move: 'streamline', tAfter: 20 }, b6: { move: 'streamline', tAfter: 12 } }, sw: true },
    C: { key: 'C', name: 'Press line die change', unit: 'parts', rate: 600, perWeek: 10, weeks: 48, run: 5000, cost: 30000, contrib: 95, varcost: 40,
      els: [el('c1', 'Move the new die to the press', 14, 'int', 1), el('c2', 'Preheat and clean the new die', 16, 'int', 1), el('c3', 'Lock out and verify', 6, 'int', 0, 1), el('c4', 'Unclamp and remove the old die (16 bolts)', 20, 'int', 0), el('c5', 'Set the new die and clamp', 24, 'int', 0), el('c6', 'Set shut height and cushion', 14, 'int', 0), el('c7', 'Run first-off and approve', 10, 'int', 0)],
      plan: { c1: { move: 'convert' }, c2: { move: 'convert' }, c4: { move: 'streamline', tAfter: 8, share: 0.5 }, c5: { move: 'streamline', tAfter: 12 }, c6: { move: 'streamline', tAfter: 7 } }, sw: true },
    D: { key: 'D', name: 'Packaging line format change', unit: 'packs', rate: 3000, perWeek: 8, weeks: 50, run: 5200, cost: 12000, contrib: 160, varcost: 55,
      els: [el('d1', 'Fetch the new format parts from the store', 12, 'int', 1), el('d2', 'Find the label reels and film for the next order', 9, 'int', 1), el('d3', 'Lock out and verify', 4, 'int', 0, 1), el('d4', 'Change the guides and fingers (tools needed)', 18, 'int', 0), el('d5', 'Change the label reels and film', 7, 'int', 0), el('d6', 'Adjust and run trial packs', 12, 'int', 0)],
      plan: { d1: { move: 'convert' }, d2: { move: 'convert' }, d4: { move: 'streamline', tAfter: 9 }, d6: { move: 'streamline', tAfter: 8 } }, sw: true },
    E: { key: 'E', name: 'Pipe mill size change (forming and sizing rolls)', unit: 'tonnes', rate: 22, perWeek: 2, weeks: 48, run: 5800, cost: 85000, contrib: 1100, varcost: 260,
      els: [el('e1', 'Stage forming rolls and tooling', 55, 'int', 1), el('e2', 'Preheat the sizing section bearings', 20, 'int', 1), el('e3', 'Lock out and verify', 12, 'int', 0, 1), el('e4', 'Remove the forming rolls', 70, 'int', 0), el('e5', 'Fit the new forming rolls', 85, 'int', 0), el('e6', 'Change the sizing rolls', 60, 'int', 0), el('e7', 'Adjust and set up the welder', 40, 'int', 0), el('e8', 'First pipe, inspect and release', 30, 'int', 0)],
      plan: { e1: { move: 'convert' }, e2: { move: 'convert' }, e4: { move: 'streamline', tAfter: 50, share: 0.5 }, e5: { move: 'streamline', tAfter: 60, share: 0.5 }, e6: { move: 'streamline', tAfter: 45 }, e7: { move: 'streamline', tAfter: 25 } }, sw: true },
    K: { key: 'K', name: 'Bar mill finishing stand change (capstone)', unit: 'tonnes', rate: 15, perWeek: 3, weeks: 48, run: 5600, cost: 40000, contrib: 900, varcost: 200,
      els: [el('k1', 'Stage guides and tooling with the mill stopped', 30, 'int', 1), el('k2', 'Wait for the crane (radio call)', 20, 'int', 1), el('k3', 'Complete the change paperwork at the stand', 10, 'int', 1), el('k4', 'Isolate, lock out and verify zero energy', 12, 'int', 0, 1), el('k5', 'Remove the old guides and rolls', 45, 'int', 0), el('k6', 'Fit the new set', 40, 'int', 0), el('k7', 'Adjust and run the trial bar', 33, 'int', 0), el('k8', 'Restore guards, remove locks and verify', 6, 'int', 0, 1)],
      plan: { k1: { move: 'convert' }, k2: { move: 'convert' }, k3: { move: 'convert' }, k5: { move: 'streamline', tAfter: 32, share: 0.5 }, k6: { move: 'streamline', tAfter: 28 }, k7: { move: 'streamline', tAfter: 14 } }, sw: true }
  };
  M.analyze = function (els, plan, sw) {
    var errs = [], warns = [], rows = [], before = 0, after = 0, extBefore = 0, extAfter = 0, i;
    if (!els || !els.length) return { ok: false, errors: ['Add at least one element.'] };
    for (i = 0; i < els.length; i++) { var e = els[i]; if (!(e.t > 0) || !isFinite(e.t)) errs.push('"' + (e.name || e.id) + '": the time must be greater than zero.'); if (!e.name) errs.push('Element ' + (i + 1) + ' needs a name.'); }
    if (errs.length) return { ok: false, errors: errs };
    els.forEach(function (e) {
      var p = (plan && plan[e.id]) || { move: 'keep' }, mv = p.move || 'keep', t0 = e.t, tA = e.t, note = '';
      if (e.cls === 'ext') { extBefore += e.t; extAfter += e.t; rows.push({ id: e.id, name: e.name, cls: 'ext', t: e.t, move: 'keep', down: 0, after: 0, note: 'Already external.' }); return; }
      before += e.t;
      if (e.safe && mv !== 'keep') { errs.push('"' + e.name + '" is a safety or verification step. It stays as it is: no converting, shortening or sharing.'); mv = 'keep'; }
      if (mv === 'convert') { if (!e.conv) { errs.push('"' + e.name + '" needs the machine stopped, so it cannot be converted to external work.'); tA = t0; mv = 'keep'; } else { tA = 0; extAfter += e.t; note = 'Done while the machine runs, so ' + e.t + ' min of external work.'; } }
      else if (mv === 'streamline') { var ta = parseFloat(p.tAfter); if (!isFinite(ta) || ta <= 0 || ta > t0) { errs.push('"' + e.name + '": the streamlined time must be more than zero and no more than ' + t0 + ' min.'); tA = t0; } else if (ta < MINCUT * t0 - 1e-9) { errs.push('"' + e.name + '": a streamlined element cannot drop below ' + Math.round(MINCUT * 100) + '% of its time without a physical change described and tried. The model allows ' + C.round(MINCUT * t0, 1) + ' min at the least.'); tA = t0; } else tA = ta; }
      var sh = parseFloat(p.share) || 0;
      if (sh > 0) { if (e.safe) { } else if (sh < 0 || sh > 0.5) errs.push('"' + e.name + '": the second person\'s share must be between 0 and 0.5.'); else if (!sw) { warns.push('"' + e.name + '": a second person without written standard work gets in the way, so no time is taken off.'); } else { tA = tA * (1 - sh * EFF); note += (note ? ' ' : '') + 'Two people share it (efficiency ' + EFF + ').'; } }
      after += tA; rows.push({ id: e.id, name: e.name, cls: 'int', t: t0, move: mv, down: t0, after: tA, note: note });
    });
    if (errs.length) return { ok: false, errors: errs, warnings: warns };
    var red = C.reduction(before, after);
    return { ok: true, before: before, after: after, saved: red.saved, pct: red.pct, extBefore: extBefore, extAfter: extAfter, rows: rows, warnings: warns, extraExternal: extAfter - extBefore, intShareConvertible: C.externalShare(C.sum(els.filter(function (e) { return e.cls === 'int' && e.conv; }).map(function (e) { return e.t; })), before) };
  };
  M.EFF = EFF; M.MINCUT = MINCUT;
  /* economics: both ways */
  M.economics = function (o) {
    var red = C.reduction(o.before, o.after), n = o.perWeek * o.weeks, hours = C.capacityHours(red.saved, o.perWeek, o.weeks), ton = C.tonnes(hours, o.rate), db = C.downHours(o.before, n), da = C.downHours(o.after, n), avB = C.availability(o.run, db), avA = C.availability(o.run, da);
    var valC = C.annualValue(hours, o.contrib), valU = C.annualValue(hours, o.varcost), sale = C.saleableHours(hours, true);
    return { saved: red.saved, pct: red.pct, n: n, hours: hours, tonnes: ton, downBefore: db, downAfter: da, availBefore: avB, availAfter: avA, lift: avA - avB, valueConstrained: valC, paybackConstrained: C.paybackMonths(o.cost, valC), valueUnconstrained: valU, paybackUnconstrained: C.paybackMonths(o.cost, valU), saleable: o.soldOut ? hours : 0, value: o.soldOut ? valC : valU, payback: o.soldOut ? C.paybackMonths(o.cost, valC) : C.paybackMonths(o.cost, valU) };
  };
  /* event week: 85% rule */
  M.EVENT_ITEMS = [['Pre-staged roll cart with shadowed tooling (second set)', 41, 1], ['Booked crane slot replaces the radio call', 18, 1], ['Paperwork moved to the pulpit', 12, 1], ['Pre-set shims and standard stand heights', 13, 1], ['Quarter-turn fasteners, drive side', 10, 0], ['Clamps instead of bolts, operator side', 8, 1], ['Written two-person standard work', 14, 1], ['C-shift training with job instruction', 0, 0]];
  M.eventCheck = function (items) { var total = items.length, done = items.filter(function (x) { return x.done; }).length, w = C.sum(items.map(function (x) { return x.w; })), wd = C.sum(items.filter(function (x) { return x.done; }).map(function (x) { return x.w; })), share = C.installedShare(done, total); return { total: total, done: done, share: share, shareW: w > 0 ? wd / w * 100 : share, meets: share >= 85 - 1e-9, open: items.filter(function (x) { return !x.done; }).map(function (x) { return x.name; }) }; };
  /* sustainment over 26 weeks */
  M.SUS = { r0: 0.04, cFactor: 1.75, newsGap: 0.15, auditWeeks: [4, 8, 13], auditCut: 0.4, weeks: 26 };
  M.sustain = function (o) {
    var S = M.SUS, before = o.before, after = o.after, c = o.controls || {}, afterEff = after + (c.newspaper ? 0 : S.newsGap * (before - after)), r = S.r0 * (c.leader ? 0.5 : 1) * (c.huddles ? 0.5 : 1), shifts = ['A', 'B', 'C'], g = { A: 0, B: 1, C: 1 }, trained = { A: true, B: false, C: false }, series = { A: [], B: [], C: [], cell: [] }, w, s;
    if (!(before > after) || !(after > 0)) return { ok: false, errors: ['The changeover before must be longer than after, and after must be more than zero.'] };
    for (w = 0; w <= S.weeks; w++) {
      if (c.twi && w === 2) { trained.B = true; trained.C = true; g.B = 0; g.C = 0; }
      if (w > 0) shifts.forEach(function (sh) { if (trained[sh] || g[sh] < 1) g[sh] = g[sh] + (1 - g[sh]) * Math.min(1, r * (sh === 'C' ? S.cFactor : 1)); });
      if (c.audits && S.auditWeeks.indexOf(w) >= 0) shifts.forEach(function (sh) { if (trained[sh] && (sh !== 'C' || c.auditC)) g[sh] = g[sh] * S.auditCut; });
      var sum = 0; shifts.forEach(function (sh) { var m = afterEff + g[sh] * (before - afterEff); series[sh].push(m); sum += m; }); series.cell.push(sum / 3);
    }
    var fin = series.cell[S.weeks], kept = (before - fin) / (before - after) * 100;
    return { ok: true, series: series, final: fin, kept: kept, holding: kept >= 75, afterEff: afterEff, r: r, shifts: { A: series.A[S.weeks], B: series.B[S.weeks], C: series.C[S.weeks] } };
  };
  M.csv = function (rows) { return rows.map(function (r) { return r.map(function (x) { var s = String(x == null ? '' : x); if (/^[=+\-@\t\r]/.test(s)) s = "'" + s; return /[",\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s; }).join(','); }).join('\n'); };
})(typeof window !== 'undefined' ? window : globalThis);
