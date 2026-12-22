/* Workplace model for the 5S simulator: state, placement rules, illustrative metrics and evaluation. No DOM.
   Every metric is an estimate from stated assumptions, not a measurement and not a saving. */
(function (g) {
  var JD = g.JD = g.JD || {}, D = JD.fsData, C = JD.calc, F = JD.fs = {};
  F.ASSUMPTIONS = ['Scale: 80 pixels = 1 metre. Walking speed 1.2 m/s, out and back from one working position.', 'Search time starts at 3 s for an item that has a marked, labelled place in the area.', 'Add 8 s if the item sits in loose storage (bench top, floor, aisle, pile), 6 s if its place has no label, 4 s if it has no marking.', 'Add 1.2 s per search for each unneeded item still in the area (visual noise), capped at 15 s.', 'Uses per shift are the figures in the item list, not measured values.', 'Scores weigh each pillar as set out below. They are a teaching model, not an audit standard.'];
  F.slot = function (id) { return D.SLOTS.filter(function (s) { return s.id === id; })[0]; };
  F.dist = function (slotId) { var s = F.slot(slotId), t = D.STATION; return Math.sqrt(Math.pow(s.x - t.x, 2) + Math.pow(s.y - t.y, 2)) / D.SCALE; };
  F.truthDisp = function (it) { if (it.cond === 'obsolete') return 'dispose'; if (it.cond === 'duplicate' || it.cond === 'unidentified') return 'redtag'; if (it.cond === 'damaged') return 'repair'; if (it.per <= 2) return 'relocate'; return 'keep'; };
  F.env = function (id) {
    var e = D.ENVS[id]; if (!e) return null;
    return { id: id, name: e.name, station: e.station, machine: e.machine, abn: e.abn.map(function (a, i) { return { id: 'a' + i, name: a[0], kind: a[1], x: a[2], y: a[3], real: !!a[4] }; }),
      items: e.items.map(function (s, i) { var p = s.split('|'); var it = { id: 'i' + i, name: p[0], per: +p[1], cond: p[2] || 'ok', haz: p[3] || '', start: p[4] }; it.need = it.cond === 'ok' || it.cond === 'damaged'; it.truth = F.truthDisp(it); return it; }) };
  };
  F.fresh = function (id) {
    var env = F.env(id), st = { env: id, mode: 'A', items: {}, found: {}, falseFound: {}, clean: {}, audit: { freq: '', who: '', esc: '', checks: [], followUp: false }, notes: '' };
    env.items.forEach(function (it) { st.items[it.id] = { slot: it.start, disp: '', approved: false, lab: false, mrk: false, gone: false }; });
    D.CLEAN_AREAS.forEach(function (a, i) { st.clean[i] = { freq: '', owner: '', pts: [] }; });
    return st;
  };
  F.clone = function (s) { return JSON.parse(JSON.stringify(s)); };
  F.isMessy = function (slotId) { var t = F.slot(slotId).type; return t === 'messy' || t === 'aisle' || t === 'hot'; };
  F.placeCheck = function (env, it, slotId, st) {
    var s = F.slot(slotId); if (!s) return 'Unknown location.';
    if (s.type === 'aisle') return 'Nothing may be stored in the walkway: it blocks the route and the exit.';
    if (s.type === 'hot') return 'Not allowed: the hot-work corner is not a storage place.';
    if (it.haz === 'flammable' && s.type !== 'cabinet') return 'Flammable items go in the flammables cabinet only.';
    if (it.haz !== 'flammable' && s.type === 'cabinet' && s.id === 'c1') return 'The flammables cabinet is for flammable items only.';
    if (it.haz === 'heavy' && s.lvl === 'high') return 'Heavy items must not be stored high: use a low location.';
    if (s.cap < 99) { var used = Object.keys(st.items).filter(function (k) { return k !== it.id && !st.items[k].gone && st.items[k].slot === slotId; }); if (used.length >= s.cap) return 'That location is taken by another item.'; }
    return '';
  };

  /* actions */
  F.applyDisp = function (env, st, id, disp, approved) {
    var it = env.items.filter(function (x) { return x.id === id; })[0], x = st.items[id]; if (!it) return 'Unknown item.';
    if (disp === 'dispose' && !approved) return 'Disposal needs the owner\'s approval and the approved procedure. Record the approval first, or red tag the item and hold it.';
    if ((disp === 'redtag' || disp === 'dispose') && it.haz === 'flammable' && false) return '';
    x.disp = disp; x.approved = !!approved; x.gone = (disp === 'redtag' || disp === 'dispose');
    if (disp === 'relocate') { x.lab = false; x.mrk = false; }
    return '';
  };
  F.undoDisp = function (st, id) { var x = st.items[id]; x.disp = ''; x.approved = false; x.gone = false; };
  F.move = function (env, st, id, slotId) {
    var it = env.items.filter(function (x) { return x.id === id; })[0], x = st.items[id]; if (!it || x.gone) return 'That item has been removed from the area.';
    var bad = F.placeCheck(env, it, slotId, st); if (bad) return bad; if (x.slot !== slotId) { x.slot = slotId; x.lab = false; x.mrk = false; } return '';
  };
  F.nearestSlot = function (x, y) { var best = null, bd = 1e9; D.SLOTS.forEach(function (s) { var d = Math.pow(s.x - x, 2) + Math.pow(s.y - y, 2); if (d < bd) { bd = d; best = s; } }); return best; };
  /* a model solution, used for the "show a model arrangement" button and by the tests */
  F.solve = function (env, st) {
    var s = st;
    env.items.forEach(function (it) { F.applyDisp(env, s, it.id, it.truth, true); });
    var need = env.items.filter(function (it) { return it.need && !s.items[it.id].gone; }).sort(function (a, b) { return b.per - a.per; });
    need.forEach(function (it) {
      var cands = D.SLOTS.filter(function (sl) { return sl.type !== 'messy' && sl.type !== 'aisle' && sl.type !== 'hot' && !F.placeCheck(env, it, sl.id, s) && !(sl.id === 'c1' && it.haz !== 'flammable'); });
      cands = cands.filter(function (sl) { return F.bandOk(it, sl.id); }); if (it.haz === 'flammable') cands = D.SLOTS.filter(function (sl) { return sl.id === 'c1'; });
      cands.sort(function (a, b) { var pa = it.per >= 3 ? F.dist(a.id) : -F.dist(a.id); var pb = it.per >= 3 ? F.dist(b.id) : -F.dist(b.id); return pa - pb; });
      if (it.per < 3) cands.sort(function (a, b) { return (a.lvl === 'low' ? 0 : 1) - (b.lvl === 'low' ? 0 : 1) || F.dist(b.id) - F.dist(a.id) || 0; });
      var pick = cands.filter(function (sl) { return !F.placeCheck(env, it, sl.id, s); })[0] || null;
      if (!pick) pick = D.SLOTS.filter(function (sl) { return sl.type !== 'messy' && sl.type !== 'aisle' && sl.type !== 'hot' && !F.placeCheck(env, it, sl.id, s) && sl.id !== 'c1'; }).sort(function (a, b) { return F.dist(a.id) - F.dist(b.id); })[0] || null; if (pick) { s.items[it.id].slot = pick.id; s.items[it.id].lab = true; s.items[it.id].mrk = true; }
    });
    env.abn.forEach(function (a) { s.found[a.id] = a.real; });
    D.CLEAN_AREAS.forEach(function (n, i) { s.clean[i] = { freq: 'shift', owner: 'operator', pts: ['leaks', 'fasteners', 'cables', 'contam'] }; });
    s.audit = { freq: 'weekly', who: 'rotate', esc: 'board', checks: ['sorted', 'places', 'labels', 'clean', 'standard', 'safe'], followUp: true };
    return s;
  };
  F.unneeded = function (env, st) { return env.items.filter(function (it) { return !it.need && !st.items[it.id].gone; }); };
  F.search = function (env, st, it) {
    var x = st.items[it.id], s = F.slot(x.slot), t = 3, messy = F.isMessy(x.slot), clutter = Math.min(15, 1.2 * F.unneeded(env, st).length);
    if (messy) t += 8; else { if (!x.lab) t += 6; if (!x.mrk) t += 4; }
    return t + clutter;
  };
  F.metrics = function (env, st) {
    var need = env.items.filter(function (it) { return it.need && !st.items[it.id].gone; }), tot = 0, walk = 0, srch = 0, unnec = 0, uses = 0, vce = 0, valid = 0, band = 0;
    need.forEach(function (it) { var x = st.items[it.id], d = F.dist(x.slot), se = F.search(env, st, it), wt = 2 * d / D.SPEED; tot += it.per * (se + wt); srch += it.per * se; walk += it.per * 2 * d; uses += it.per; if (it.per >= 20 && d > 1.5) unnec += it.per; if (it.per >= 3 && it.per < 20 && d > 3.2) unnec += it.per; var good = !F.isMessy(x.slot) && !F.placeCheck(env, it, x.slot, st); if (good) { valid++; if (F.bandOk(it, x.slot)) band++; vce += (x.lab ? 0.5 : 0) + (x.mrk ? 0.5 : 0); } });
    var res = { toolMin: tot / 60, searchMin: srch / 60, walkM: walk, uses: uses, avgSearch: uses ? srch / uses : 0, avgRetrieval: uses ? tot / uses : 0, unnecessaryUses: unnec, vce: need.length ? vce / need.length * 100 : 0, placed: need.length ? valid / need.length * 100 : 0, band: need.length ? band / need.length * 100 : 0 };
    var cat = F.categories(env, st); res.cat = cat; res.org = 0.3 * cat.sort + 0.4 * cat.order + 0.3 * cat.standardize; res.audit = (cat.sort + cat.order + cat.shine + cat.standardize + cat.sustain) / 5;
    return res;
  };
  F.bandOk = function (it, slotId) { var d = F.dist(slotId), s = F.slot(slotId); if (it.per >= 20) return d <= 1.5; if (it.per >= 3) return d <= 3.2; return s.type === 'rack' || s.type === 'shelf' || s.type === 'cabinet'; };
  /* category scores, each 0 to 100 */
  F.categories = function (env, st) {
    var items = env.items, n = items.length, sortOk = 0, falseTag = 0, tagged = 0, cl = 0, clMax = 0;
    items.forEach(function (it) { var x = st.items[it.id]; if (it.truth !== 'keep') { if (x.disp === it.truth || (it.truth === 'redtag' && x.disp === 'dispose' && false)) sortOk++; } else { if (x.disp && x.disp !== 'keep') falseTag++; if (x.disp === 'keep') sortOk++; } });
    var sort = Math.max(0, (sortOk - falseTag) / n * 100);
    var order = 0, nd = items.filter(function (it) { return it.need; });
    nd.forEach(function (it) { var x = st.items[it.id]; if (x.gone) return; if (!F.isMessy(x.slot) && !F.placeCheck(env, it, x.slot, st)) order += F.bandOk(it, x.slot) ? 1 : 0.5; });
    order = nd.length ? order / nd.length * 100 : 0;
    var hits = env.abn.filter(function (a) { return a.real && st.found[a.id]; }).length, real = env.abn.filter(function (a) { return a.real; }).length, fp = env.abn.filter(function (a) { return !a.real && st.found[a.id]; }).length;
    var shine = Math.max(0, (hits - fp * 0.5) / real * 100);
    var lab = 0; nd.forEach(function (it) { var x = st.items[it.id]; if (!F.isMessy(x.slot) && !x.gone) lab += (x.lab ? 0.5 : 0) + (x.mrk ? 0.5 : 0); }); lab = nd.length ? lab / nd.length : 0;
    var cs = 0; D.CLEAN_AREAS.forEach(function (a, i) { cs += F.cleanScore(st.clean[i], i); }); cs = cs / D.CLEAN_AREAS.length;
    var standardize = 100 * (0.6 * lab + 0.4 * cs);
    var sustain = 100 * F.sustainScore(st.audit);
    return { sort: sort, order: order, shine: shine, standardize: standardize, sustain: sustain };
  };
  F.cleanScore = function (c, i) { if (!c) return 0; var s = 0; if (c.freq === 'shift' || (c.freq === 'daily' && i !== 0)) s += 0.35; else if (c.freq === 'daily' || c.freq === 'weekly') s += 0.2; if (c.owner === 'operator') s += 0.3; else if (c.owner === 'maintenance') s += 0.15; var good = D.INSPECT_POINTS.filter(function (p) { return p[2] && (c.pts || []).indexOf(p[0]) >= 0; }).length, bad = (c.pts || []).length - good; s += 0.35 * Math.max(0, Math.min(1, (good - bad) / 3)); return Math.min(1, s); };
  F.sustainScore = function (a) { var s = 0; if (a.freq === 'daily' || a.freq === 'weekly') s += 0.25; else if (a.freq === 'monthly') s += 0.12; if (a.who === 'rotate') s += 0.2; else if (a.who === 'self') s += 0.05; if (a.esc === 'board') s += 0.2; var good = D.CHECKS.filter(function (c) { return c[2] && (a.checks || []).indexOf(c[0]) >= 0; }).length, bad = (a.checks || []).length - good; s += 0.25 * Math.max(0, Math.min(1, (good - bad) / 5)); if (a.followUp) s += 0.1; return Math.min(1, s); };
  /* feedback lists for each mode */
  F.feedbackSort = function (env, st) { return env.items.map(function (it) { var x = st.items[it.id]; var ok = (x.disp || 'keep') === it.truth && (it.truth !== 'dispose' || x.approved); var label = D.DISP.filter(function (d) { return d[0] === it.truth; })[0][1]; var why = { dispose: 'No longer needed. Disposal still needs the owner\'s approval and the approved procedure.', redtag: 'Duplicate or unidentified: red tag it and hold it in the red-tag area until an owner decides.', repair: 'Needed but damaged: tag it and get it repaired or replaced.', relocate: 'Needed only rarely: move it out of the work area to storage.', keep: 'Used often at this station: keep it, and give it a fixed place.' }[it.truth]; return { id: it.id, name: it.name, ok: ok, text: ok ? 'Right. ' + why : 'Expected: ' + label + '. ' + why + (it.truth === 'dispose' && x.disp === 'dispose' && !x.approved ? ' Approval was not recorded.' : '') }; }); };
  F.feedbackOrder = function (env, st) { return env.items.filter(function (it) { return it.need; }).map(function (it) { var x = st.items[it.id], s = F.slot(x.slot), bad = F.placeCheck(env, it, x.slot, st), messy = F.isMessy(x.slot), d = F.dist(x.slot); var txt, ok = false; if (messy) txt = 'Still in loose storage (' + s.name + '). Give it a fixed place.'; else if (bad) txt = bad; else if (!F.bandOk(it, x.slot)) txt = 'Valid, but the distance (' + C.round(d, 1) + ' m) does not match the use (' + it.per + ' times a shift). Items used 20 or more times a shift belong within about 1.5 m, items used 3 to 19 times within about 3.2 m.'; else { ok = true; txt = 'Good place (' + s.name + ', ' + C.round(d, 1) + ' m).'; } return { id: it.id, name: it.name, ok: ok, text: txt }; }); };
  F.feedbackShine = function (env, st) { return env.abn.map(function (a) { var f = !!st.found[a.id]; var ok = a.real === f; return { id: a.id, name: a.name, ok: ok, text: a.real ? (f ? 'Found: ' + D.ABN_NAMES[a.kind] + '. Cleaning exposes this, and it should be reported and fixed, not just wiped.' : 'Missed: ' + D.ABN_NAMES[a.kind] + '. Look again at the area around the machine.') : (f ? 'This is a normal condition. Marking it wastes the maintenance team\'s time.' : 'Right: normal condition.') }; }); };
  F.safetyIssues = function (env, st) { var out = []; env.items.forEach(function (it) { var x = st.items[it.id]; if (x.gone) return; var s = F.slot(x.slot); if (s.type === 'aisle') out.push(it.name + ' is blocking the walkway.'); if (s.type === 'hot' && it.haz) out.push(it.name + ' is in the hot-work corner.'); if (it.haz === 'flammable' && s.type !== 'cabinet') out.push(it.name + ' is a flammable item stored outside the cabinet.'); if (it.haz === 'heavy' && s.lvl === 'high') out.push(it.name + ' is heavy and stored high.'); }); return out; };
  /* the 25 audit questions: 5 for each of the five pillars */
  F.AUDIT = [
    ['Sort', ['Only items needed for the work are in the area. (Evidence: walk the area, look for unneeded items, count red tags.)', 'Unneeded items have been identified using a red-tag process with a holding area.', 'Rarely used items are stored outside the immediate work area.', 'Disposal decisions follow the approved procedure and are recorded, with the owner\'s approval.', 'Supplies and materials in the area are limited to a stated maximum.']],
    ['Set in Order', ['Every tool, material and container has a defined location.', 'Locations are near the point of use in proportion to how often the item is used.', 'Items are labelled and locations are marked so that a missing item is obvious.', 'Walkways, exits and safety equipment are clear and marked.', 'Heavy, sharp and flammable items are stored as the safety rules require.']],
    ['Shine', ['Equipment and the area are clean to the written standard.', 'Operators clean the equipment and use cleaning to look for abnormalities.', 'Leaks, damage, loose parts and contamination are reported and followed up.', 'Sources of dirt are being traced and removed, not only cleaned.', 'Cleaning materials and tools are kept ready where they are used.']],
    ['Standardize', ['A written or visual 5S standard exists for the area and is posted.', 'The standard says what normal looks like: photos, drawings or limits.', 'Cleaning and inspection routines have an owner, a frequency and a checklist.', 'Visual controls follow a common site standard for colours and signs.', 'The standard has a revision date and an owner, and was updated after a change.']],
    ['Sustain', ['Audits are done on schedule by trained people.', 'Audit findings have an owner and a target date, and are tracked to closure.', 'Leaders walk the area on a routine and ask about standards.', 'Operators take part in setting and improving the standards.', 'Scores and trends are visible, and low scores lead to action rather than blame.']]
  ];
  F.auditCategoryNames = function () { return F.AUDIT.map(function (c) { return c[0]; }); };
  /* audit record: entries[25] each {s: 0..4 | null, na: justification}; returns scores */
  F.auditScore = function (entries) {
    var cats = [], errors = [], allScores = [];
    F.AUDIT.forEach(function (c, ci) { var sc = []; c[1].forEach(function (q, qi) { var e = entries[ci * 5 + qi] || {}; if (e.na) { if (!String(e.just || '').trim()) errors.push('Question ' + (ci * 5 + qi + 1) + ' is marked not applicable without a justification.'); else sc.push(null); } else if (e.s == null || e.s === '') { errors.push('Question ' + (ci * 5 + qi + 1) + ' has no score.'); } else sc.push(+e.s); }); cats.push({ name: c[0], res: C.audit(sc), scores: sc }); allScores = allScores.concat(sc); });
    var tot = C.audit(allScores), weakest = null; cats.forEach(function (c) { if (c.res.max > 0 && (!weakest || c.res.pct < weakest.res.pct)) weakest = c; });
    return { ok: !errors.length, errors: errors, cats: cats, total: tot, weakest: weakest ? weakest.name : '' };
  };
})(typeof window !== 'undefined' ? window : globalThis);
