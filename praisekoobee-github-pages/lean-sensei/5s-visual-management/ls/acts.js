/* Activities. Steps activities are data. 3, 5, 7, 8, 9, 11 and 12 are interactive and use the simulator, audit tool, design studio and calculators. All data fictional. */
(function (g) {
  var JD = g.JD = g.JD || {}, A = JD.acts = {}, CA = JD.customActs = {}, F = JD.fs, D = JD.fsData, K = JD.calc;
  function s(q, opts, exp, multi) { return { q: q, opts: opts, exp: exp, multi: !!multi }; }
  A.meta = { 1: 'Identify unnecessary items', 2: 'Perform red tagging', 3: 'Organize a tool board', 4: 'Identify abnormalities during cleaning', 5: 'Design a visual workplace', 6: 'Identify missing visual controls', 7: 'Conduct a 5S audit', 8: 'Calculate tool search losses', 9: 'Improve a workplace layout', 10: 'Identify sustainability failures', 11: 'Design a daily management board', 12: 'Develop a plant-wide 5S deployment plan' };
  function cls(list) { return function (i, why) { return list.map(function (x, k) { return [x, k === i ? 1 : 0, k === i ? 'Right. ' + why : 'Not this one.']; }); }; }
  var YN = cls(['Needed at the workstation', 'Not needed at the workstation']);
  A[1] = { title: A.meta[1], intro: 'A forming stand workstation (illustrative). Decide whether each item is needed for the work done here today.', steps: [
    s('A 17 mm spanner used on every die change.', YN(0, 'Used every changeover.'), 'Keep it close.'),
    s('A roll part from a product retired two years ago.', YN(1, 'Nothing here uses it today.'), 'Tag it for the owner to decide.'),
    s('A second feeler gauge identical to the first, with no one assigned to it.', YN(1, 'A duplicate.'), 'Tag it unless a second user needs it.'),
    s('A box of unmarked bolts.', YN(1, 'Unidentified material cannot be used safely.'), 'Tag it for identification.'),
    s('The operator\'s marker pen used on every bundle.', YN(0, 'Used in each cycle.'), 'Give it a fixed place.'),
    s('A cracked hose clamp lying on the bench.', YN(1, 'It should be repaired or replaced, not stored here.'), 'Send to maintenance and record it.'),
    s('The current work instruction.', YN(0, 'Needed at the point of use.'), 'Display it where it is read.'),
    s('A folding chair left from an audit visit.', YN(1, 'Not part of the work.'), 'Return it to its owner.')
  ] };
  var DS = cls(['Keep at the workstation', 'Relocate to a rack or shelf', 'Red tag for the owner to decide', 'Send for repair', 'Dispose, with approval']);
  A[2] = { title: A.meta[2], intro: 'Decide the disposition of each item. Red tagging is a holding step: nothing is thrown away without the authorisation the site requires.', steps: [
    s('A caliper used every shift.', DS(0, 'Used every shift.'), 'It stays within reach.'),
    s('A torque wrench used about once a month.', DS(1, 'Used rarely, so keep it nearby but not at the bench.'), 'A rack or shelf location.'),
    s('A duplicate gauge, nobody sure whose it is.', DS(2, 'Ownership is unknown, so tag and ask.'), 'Do not discard what you do not own.'),
    s('A chisel with a mushroomed head.', DS(3, 'It can be made safe or replaced.'), 'Record the repair.'),
    s('Obsolete tooling for a product the plant no longer makes, confirmed by the owner and the approval signed.', DS(4, 'Obsolete and approved, so dispose through the approved route.'), 'Follow the site procedure and records rules.'),
    s('A binder of old records with unknown retention rules.', DS(2, 'Records often have retention rules.'), 'Do not dispose of records without authorisation.'),
    s('A box of fasteners with no label.', DS(2, 'Unidentified material.'), 'Tag, identify, then decide.')
  ] };
  var AB = cls(['Leak or drip', 'Loose or missing fastener', 'Contamination or build-up', 'Damaged guard or cable', 'Abnormal noise or heat']);
  A[4] = { title: A.meta[4], intro: 'While cleaning a machine you find the following. Name the kind of abnormality and remember to report it, not just clean it.', steps: [
    s('A wet patch under a hydraulic hose coupling after you wiped it dry an hour ago.', AB(0, 'A repeating wet patch is a leak.'), 'Tag it and report it.'),
    s('A guard bolt on the floor under the machine.', AB(1, 'A bolt that has fallen out is a missing fastener.'), 'Find where it came from.'),
    s('Metal dust building up on a motor housing in a thick layer.', AB(2, 'Build-up can hide heat and wear.'), 'Clean it and ask why it collects there.'),
    s('A cable with the outer jacket worn through next to the stand.', AB(3, 'Damaged cable.'), 'Tag it out of use and report it.'),
    s('The motor casing is hot to touch and humming louder than yesterday.', AB(4, 'Heat and noise are signals.'), 'Report it. Do not open covers you are not authorised to open.')
  ] };
  var VC = cls(['Shadow board / outline', 'Floor marking', 'Label with location code', 'Normal-range mark on a gauge', 'Status indicator with words']);
  A[6] = { title: A.meta[6], intro: 'Choose the visual control that would make each problem visible straight away.', steps: [
    s('Nobody can tell if a wrench is missing from the bench.', VC(0, 'An outline shows the gap at once.'), 'Missing is visible.'),
    s('Pallets are left in the walkway.', VC(1, 'A marked staging square shows where they belong.'), 'Follow the site marking standard.'),
    s('Spare parts are put in the wrong bin.', VC(2, 'A location code on the bin and the shelf.'), 'Make mix-ups obvious.'),
    s('Operators do not know if the oil pressure is normal.', VC(3, 'A marked normal band.'), 'The abnormal reading is obvious.'),
    s('A machine stops and visitors cannot tell why.', VC(4, 'A status indicator with a word, not colour alone.'), 'Say what it means.')
  ] };
  var SU = cls(['No owner', 'No time in the shift', 'No leader attention', 'The standard does not match the work', 'Findings not closed']);
  A[10] = { title: A.meta[10], intro: 'A workplace that was 5S-audited at 85 six months ago now scores 52. Match each observation to the most likely cause.', steps: [
    s('Nobody can say who looks after the cabinet, and it is the messiest.', SU(0, 'Nobody owns it.'), 'Name an owner.'),
    s('Operators say cleaning is the first thing dropped when orders are tight.', SU(1, 'No protected time.'), 'Put it in the standard work.'),
    s('The plant manager has not walked the area since the launch.', SU(2, 'Leaders signal what matters.'), 'Walk regularly.'),
    s('The board has outlines for tools no one uses and none for the ones they do.', SU(3, 'The layout was not designed with the people who work there.'), 'Redesign with them.'),
    s('The last three audits found the same five items, still open.', SU(4, 'Findings are recorded, not fixed.'), 'Close findings or change the plan.')
  ] };
  /* ---------- interactive ---------- */
  function finish(n, pct) { if (pct >= 80) JD.store.markActivity(n); return pct >= 80 ? 'Activity complete and recorded.' : 'Below 80%. Read the feedback and try again.'; }
  function numbers(U, n, intro, items) {
    var h = U.h, esc = JD.viz.esc, u = U.uid('a' + n), box = h('div', { class: 'calcx jd-calc jd-act' });
    box.innerHTML = '<h4>Activity ' + n + ' · ' + esc(A.meta[n]) + '</h4><p class="cx-sub">' + esc(intro) + '</p>';
    var grid = h('div', { class: 'cx-grid jd-grid' }); items.forEach(function (it, k) { grid.appendChild(h('div', { class: 'cx-f' }, '<label for="' + u + k + '">' + esc(it[0]) + '</label><input id="' + u + k + '" type="text" inputmode="decimal" autocomplete="off">')); }); box.appendChild(grid);
    var btn = h('button', { type: 'button', class: 'jd-btn solid' }, 'Check my calculations'), out = h('div', { role: 'status', 'aria-live': 'polite' }); box.appendChild(h('div', { class: 'jd-row' })).appendChild(btn); box.appendChild(out);
    btn.onclick = function () { var ok = 0, rows = ''; items.forEach(function (it, k) { var x = parseFloat(box.querySelector('#' + u + k).value), tol = it[2] != null ? it[2] : 0.06, good = isFinite(x) && Math.abs(x - it[1]) <= tol; if (good) ok++; rows += '<li>' + (good ? '✓ ' : '✕ ') + esc(it[0]) + ': ' + K.round(it[1], 3) + (it[3] ? ' (' + esc(it[3]) + ')' : '') + '</li>'; }); var pct = ok / items.length * 100; out.innerHTML = '<p class="jd-fb ' + (pct >= 80 ? 'ok' : 'bad') + '">' + ok + ' of ' + items.length + ' correct. ' + finish(n, pct) + '</p><ul>' + rows + '</ul><p class="jd-hint">Time released is not a saving until it is used for something.</p>'; };
    return box;
  }
  CA[8] = function (U) { return numbers(U, 8, 'A fabricator searches for tools 18 times per shift. Search takes 4.5 minutes before and 1.5 minutes after. There are 5 shifts a week and 48 weeks a year. One operator. Give minutes or hours to one decimal.', [['Time saved per search (min)', 3.0, 0.06], ['Time released per shift (min)', 54, 0.6], ['Time released per week (h)', 54 * 5 / 60, 0.06, '4.5 h'], ['Time released per year (h)', 54 * 5 * 48 / 60, 0.6, '216 h'], ['Share of an 8 h shift released (%)', 54 / 480 * 100, 0.3]]); };
  function simAct(n, intro, env, mode, check) {
    return function (U) {
      var h = U.h, esc = JD.viz.esc, box = h('div', { class: 'calcx jd-calc jd-act' }); box.innerHTML = '<h4>Activity ' + n + ' · ' + esc(A.meta[n]) + '</h4><p class="cx-sub">' + esc(intro) + '</p>';
      var host = h('div'); box.appendChild(host); setTimeout(function () { JD.simui.mount(host, { tool: 'sim', mode: mode, env: env }); }, 0);
      var btn = h('button', { type: 'button', class: 'jd-btn solid' }, 'Check my result'), out = h('div', { role: 'status', 'aria-live': 'polite' }); box.appendChild(btn); box.appendChild(out);
      btn.onclick = function () { var sim = host.fsSim; if (!sim) return; var r = check(sim); var ok = r.items.filter(function (x) { return x.ok; }).length, pct = ok / r.items.length * 100; out.innerHTML = '<p class="jd-fb ' + (pct >= 80 ? 'ok' : 'bad') + '">' + Math.round(pct) + '%. ' + finish(n, pct) + '</p><ul>' + r.items.map(function (x) { return '<li>' + (x.ok ? '✓ ' : '✕ ') + esc(x.t) + '</li>'; }).join('') + '</ul><p class="jd-hint">Estimates from the simulator\'s stated assumptions, not measured results.</p>'; };
      return box;
    };
  }
  CA[3] = simAct(3, 'Arrange the tools and materials of the tool store. Keep fast-moving items close, heavy items low, flammables in the cabinet, and the walkway clear. You pass at 80%.', 'tools', 'C', function (sim) {
    var env = sim.env(), st = sim.get(), m = F.metrics(env, st), b = sim.base(), safe = F.safetyIssues(env, st);
    return { items: [{ ok: safe.length === 0, t: 'No unsafe storage (' + safe.length + ' issues).' }, { ok: m.placed >= 90, t: 'At least 90% of the items are in a valid, labelled place (' + Math.round(m.placed) + '%).' }, { ok: m.avgRetrieval <= b.avgRetrieval * 0.75, t: 'Average retrieval time is at least 25% lower than the starting layout (' + K.round(m.avgRetrieval, 1) + ' s against ' + K.round(b.avgRetrieval, 1) + ' s).' }, { ok: m.cat.order >= 70, t: 'Set-in-order score is at least 70 (' + Math.round(m.cat.order) + ').' }, { ok: m.vce >= 60, t: 'Visual control effectiveness is at least 60% (' + Math.round(m.vce) + '%): add labels and markings.' }] };
  });
  CA[9] = simAct(9, 'Improve the packaging workstation layout. Reduce average retrieval time and walking without creating any unsafe storage. You pass at 80%.', 'pack', 'C', function (sim) {
    var env = sim.env(), st = sim.get(), m = F.metrics(env, st), b = sim.base(), safe = F.safetyIssues(env, st);
    return { items: [{ ok: safe.length === 0, t: 'No unsafe storage (' + safe.length + ' issues).' }, { ok: m.avgRetrieval <= b.avgRetrieval * 0.7, t: 'Average retrieval time is at least 30% lower than the start (' + K.round(m.avgRetrieval, 1) + ' s against ' + K.round(b.avgRetrieval, 1) + ' s).' }, { ok: m.unnecessaryUses <= b.unnecessaryUses * 0.5, t: 'Fewer than half of the original frequent-use trips are far from the work (' + Math.round(m.unnecessaryUses) + ' against ' + Math.round(b.unnecessaryUses) + ').' }, { ok: m.cat.order >= 70, t: 'Set-in-order score is at least 70 (' + Math.round(m.cat.order) + ').' }, { ok: m.placed >= 90, t: 'At least 90% of the items have valid places (' + Math.round(m.placed) + '%).' }] };
  });
  CA[7] = function (U) {
    var h = U.h, esc = JD.viz.esc, box = h('div', { class: 'calcx jd-calc jd-act' }); box.innerHTML = '<h4>Activity 7 · ' + esc(A.meta[7]) + '</h4><p class="cx-sub">Score all 25 questions for the illustrative scenario below, then press Check. Scores are checked for completeness, for a justification for each N/A and for the maths. The scenario: tools are labelled but several duplicates remain, cleaning happens weekly, standards exist as photos without owners, and audits are done only when a visitor is expected.</p>';
    var host = h('div'); box.appendChild(host); setTimeout(function () { JD.simui.mount(host, { tool: 'audit' }); }, 0);
    var btn = h('button', { type: 'button', class: 'jd-btn solid' }, 'Check my audit'), out = h('div', { role: 'status', 'aria-live': 'polite' }); box.appendChild(btn); box.appendChild(out);
    btn.onclick = function () { var a = host.fsAudit; if (!a) return; var d = a.get(), r = F.auditScore(d.entries), c = {}; r.cats.forEach(function (x) { c[x.name] = x.res.pct; }); var ks = r.cats.map(function (x) { return x.name; }), pct0 = r.total.pct, items = [{ ok: !r.errors.some(function (e) { return /no score/.test(e); }), t: 'All 25 questions scored or marked N/A.' }, { ok: !r.errors.some(function (e) { return /justification/.test(e); }), t: 'Every N/A has a justification.' }, { ok: isFinite(pct0) && pct0 >= 30 && pct0 <= 70, t: 'The overall score reflects the partial implementation described (between 30 and 70; yours is ' + (isFinite(pct0) ? K.round(pct0, 0) : 'not calculated') + ').' }, { ok: ks.length === 5 && c[ks[4]] <= c[ks[0]] + 10, t: 'Sustain is not scored above Sort: audits only for visitors is a weak Sustain.' }, { ok: (d.findings || []).filter(function (f) { return f.action && f.owner && f.due; }).length >= 2, t: 'At least two findings with action, owner and date.' }], ok = items.filter(function (x) { return x.ok; }).length, pct = ok / items.length * 100; out.innerHTML = '<p class="jd-fb ' + (pct >= 80 ? 'ok' : 'bad') + '">' + Math.round(pct) + '%. ' + finish(7, pct) + '</p><ul>' + items.map(function (x) { return '<li>' + (x.ok ? '✓ ' : '✕ ') + esc(x.t) + '</li>'; }).join('') + '</ul>'; };
    return box;
  };
  function studioAct(n, intro, tpl, check) {
    return function (U) {
      var h = U.h, esc = JD.viz.esc, box = h('div', { class: 'calcx jd-calc jd-act' }); box.innerHTML = '<h4>Activity ' + n + ' · ' + esc(A.meta[n]) + '</h4><p class="cx-sub">' + esc(intro) + '</p>';
      var host = h('div'); box.appendChild(host); setTimeout(function () { JD.simui.mount(host, { tool: 'studio', tpl: tpl }); }, 0);
      var btn = h('button', { type: 'button', class: 'jd-btn solid' }, 'Check my design'), out = h('div', { role: 'status', 'aria-live': 'polite' }); box.appendChild(btn); box.appendChild(out);
      btn.onclick = function () { var st = host.fsStudio; if (!st) return; var d = st.get(), items = check(d), ok = items.filter(function (x) { return x.ok; }).length, pct = ok / items.length * 100; out.innerHTML = '<p class="jd-fb ' + (pct >= 80 ? 'ok' : 'bad') + '">' + Math.round(pct) + '%. ' + finish(n, pct) + '</p><ul>' + items.map(function (x) { return '<li>' + (x.ok ? '✓ ' : '✕ ') + esc(x.t) + '</li>'; }).join('') + '</ul>'; };
      return box;
    };
  }
  function filled(d, k) { return d.rows.filter(function (r) { return String(r[k] || '').trim(); }).length; }
  CA[5] = studioAct(5, 'Use the studio to design a shadow board for a maintenance bench: at least 6 tools, each labelled with a location, and a note that the markings follow the site standard. You pass at 80%.', 'shadow', function (d) { var errs = F.designChecks(d).filter(function (x) { return x[0] === 'error'; }); return [{ ok: d.rows.length >= 6, t: 'At least six tools (found ' + d.rows.length + ').' }, { ok: errs.length === 0, t: 'No design errors' + (errs.length ? ': ' + errs[0][1] : '.') }, { ok: filled(d, 'a') === d.rows.length, t: 'Every tool has a label.' }, { ok: String(d.title).trim().length >= 4, t: 'The design has a clear title.' }, { ok: String(d.note || '').trim().length > 10, t: 'There is a note on site requirements for markings.' }]; });
  CA[11] = studioAct(11, 'Design a daily management board with at least six measures covering safety, quality, delivery, cost and people. Every measure needs a target, an actual and an action with an owner where it is off target. You pass at 80%.', 'daily', function (d) { var errs = F.designChecks(d).filter(function (x) { return x[0] === 'error'; }); var names = d.rows.map(function (r) { return String(r.a || '').toLowerCase(); }).join(' '); var cover = ['safety', 'quality', 'deliver', 'cost', 'people'].filter(function (w) { return names.indexOf(w) >= 0 || names.indexOf(w === 'people' ? 'morale' : w) >= 0; }).length; return [{ ok: d.rows.length >= 6, t: 'At least six measures (found ' + d.rows.length + ').' }, { ok: errs.length === 0, t: 'No design errors' + (errs.length ? ': ' + errs[0][1] : '.') }, { ok: cover >= 4, t: 'Covers at least four of safety, quality, delivery, cost and people (found ' + cover + ').' }, { ok: filled(d, 'b') === d.rows.length && filled(d, 'c') === d.rows.length, t: 'Every measure has a target and an actual.' }, { ok: filled(d, 'd') >= Math.ceil(d.rows.length / 2), t: 'At least half the measures have an action and owner.' }]; });
  CA[12] = function (U) {
    var h = U.h, esc = JD.viz.esc, u = U.uid('a12'), box = h('div', { class: 'calcx jd-calc jd-act' });
    var Q = [['Sponsor named at plant level', 'A named plant-level sponsor and area owners'], ['Pilot first', 'A pilot area with a baseline before widening'], ['Waves with dates', 'Waves with scope, dates and owners'], ['Training', 'Training for owners and auditors'], ['Standard', 'A site standard for marking, labels and the audit method, within the safety rules'], ['Audit calibration', 'Auditor calibration and a way to handle disagreement'], ['Protected time', 'Time in the shift for the routine'], ['Findings closed', 'A way to track findings to closure with owners and dates'], ['Leader walks', 'Regular leader walks of the areas'], ['Review', 'A review of results and the plan at fixed points']];
    box.innerHTML = '<h4>Activity 12 · ' + esc(A.meta[12]) + '</h4><p class="cx-sub">A site with four areas (forming, maintenance, warehouse, packaging) wants a 12-month 5S deployment. Tick what your plan includes, and choose a first area with a reason. You pass at 80%.</p>';
    var f = h('fieldset', { class: 'jd-fs' }, '<legend>The plan includes</legend>' + Q.map(function (q, i) { return '<label class="jd-chk"><input type="checkbox" id="' + u + 'c' + i + '"> ' + esc(q[1]) + '</label>'; }).join('')); box.appendChild(f);
    box.appendChild(h('div', { class: 'cx-f' }, '<label for="' + u + 's">First area</label><select id="' + u + 's"><option value="">Choose</option><option value="forming">Forming (heavy, noisy, many hazards, high visibility)</option><option value="warehouse">Warehouse (large, low engagement so far)</option><option value="packaging">Packaging (small, simple, quick result)</option><option value="maintenance">Maintenance workshop (tools and spares, skilled staff)</option></select>'));
    box.appendChild(h('div', { class: 'cx-f' }, '<label for="' + u + 'r">Why this area first? (one or two sentences)</label><textarea id="' + u + 'r" rows="3"></textarea>'));
    var btn = h('button', { type: 'button', class: 'jd-btn solid' }, 'Check my plan'), out = h('div', { role: 'status', 'aria-live': 'polite' }); box.appendChild(btn); box.appendChild(out);
    btn.onclick = function () { var n = Q.filter(function (q, i) { return box.querySelector('#' + u + 'c' + i).checked; }).length, sel = box.querySelector('#' + u + 's').value, why = box.querySelector('#' + u + 'r').value.trim(), good = sel === 'packaging' || sel === 'maintenance'; var items = [{ ok: n >= 8, t: n + ' of 10 plan elements ticked (8 needed).' }, { ok: !!sel, t: 'A first area is chosen.' }, { ok: good, t: good ? 'A small, contained area is a sound pilot: you learn the method and the audit before the harder areas.' : 'The first area is large or hazardous. A pilot is better in a smaller area where you can learn quickly. This is a judgement, not a rule.' }, { ok: why.split(/\s+/).length >= 6, t: 'A reason of at least six words.' }, { ok: box.querySelector('#' + u + 'c0').checked && box.querySelector('#' + u + 'c6').checked, t: 'Includes a sponsor and protected time, the two most often missing.' }], ok = items.filter(function (x) { return x.ok; }).length, pct = ok / items.length * 100; out.innerHTML = '<p class="jd-fb ' + (pct >= 80 ? 'ok' : 'bad') + '">' + Math.round(pct) + '%. ' + finish(12, pct) + '</p><ul>' + items.map(function (x) { return '<li>' + (x.ok ? '✓ ' : '✕ ') + esc(x.t) + '</li>'; }).join('') + '</ul>'; };
    return box;
  };
})(typeof window !== 'undefined' ? window : globalThis);
