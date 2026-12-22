/* Activities. Steps activities are data; 4, 5, 6, 7, 10, 11 and 12 are interactive and use the calculators, the map checker and the studio. */
(function (g) {
  var JD = g.JD = g.JD || {}, A = JD.acts = {}, CA = JD.customActs = {}, M = JD.vm, D = JD.vmData;
  function s(q, opts, exp, multi) { return { q: q, opts: opts, exp: exp, multi: !!multi }; }
  A.meta = { 1: 'Identify value-added and non-value-added work', 2: 'Identify the eight wastes', 3: 'Select the correct VSM symbols', 4: 'Calculate takt time', 5: 'Calculate inventory days', 6: 'Construct a current-state map', 7: 'Identify bottlenecks', 8: 'Analyse material flow', 9: 'Analyse information flow', 10: 'Design a future-state map', 11: 'Compare current and future states', 12: 'Develop a value stream improvement plan' };
  function cls(list) { return function (i, why) { return list.map(function (x, k) { return [x, k === i ? 1 : 0, k === i ? 'Right. ' + why : 'Not this one.']; }); }; }
  var K3 = cls(['Value-added', 'Necessary non-value-added', 'Waste']);
  A[1] = { title: A.meta[1], intro: 'A steel tube is made from coil. Apply the three tests: the customer would pay, it changes the product, and it is right the first time.', steps: [
    s('Forming a flat strip into an open section.', K3(0, 'It changes the product and the customer pays for the finished tube.'), 'It passes all three tests.'),
    s('Hydrostatic testing required by the product standard.', K3(1, 'The standard requires it but the customer does not pay for the test itself.'), 'Shorten it or run it in parallel.'),
    s('Moving a bundle to the yard only to clear a bay.', K3(2, 'Moving does not change the product and nobody pays for it.'), 'Delete it.'),
    s('Cutting a weld out after it failed ultrasonic inspection and welding again.', K3(2, 'Rework fails the third test.'), 'Rework is never value-added.'),
    s('Lock-out before a die change.', K3(1, 'Safety rules require it.'), 'Absorb it into the changeover.'),
    s('A quality hold while the lab confirms a chemistry result.', K3(1, 'Required by the process today.'), 'Look for a faster way to confirm.'),
    s('Coating the pipe to the customer specification.', K3(0, 'It transforms the product to what the customer ordered.'), 'It passes all three tests.'),
    s('Counting a stock pile twice a day for two different reports.', K3(2, 'The second count adds nothing.'), 'Delete one.')
  ] };
  var W8 = cls(['Defects', 'Overproduction', 'Waiting', 'Non-utilised talent', 'Transportation', 'Inventory', 'Motion', 'Extra processing']);
  A[2] = { title: A.meta[2], intro: 'Name the main waste in each situation.', steps: [
    s('Operators who could fix a recurring setup problem are never asked.', W8(3, 'Their skills and ideas are not used.'), 'The kaizen burst is empty.'),
    s('Forming runs a full week of one size and the stock is not needed for two weeks.', W8(1, 'Making more or sooner than needed.'), 'It creates the next waste.'),
    s('Bundles wait two days in front of the test bench.', W8(2, 'The product waits.'), 'The queue is the waiting.'),
    s('Welds are ground flat when the customer accepts as-welded.', W8(7, 'More processing than the customer needs.'), 'Extra processing.'),
    s('A forklift carries pipe across the plant twice between steps.', W8(4, 'Moving without changing the product.'), 'Transportation.'),
    s('A welder walks 40 metres to fetch a gauge each hour.', W8(6, 'Unneeded movement of people.'), 'Motion.'),
    s('3% of tube is scrapped at final inspection.', W8(0, 'Rework and scrap.'), 'Defects.'),
    s('520 joints sit in front of a process that uses 300 a day.', W8(5, 'Stock beyond the immediate need.'), 'Inventory.')
  ] };
  var SY = cls(['Supermarket', 'FIFO lane', 'Push movement', 'Withdrawal kanban', 'Production kanban', 'Kaizen burst', 'Electronic information flow', 'Inventory triangle']);
  A[3] = { title: A.meta[3], intro: 'Pick the symbol for each thing you want to show.', steps: [
    s('A limited store from which the next process takes what it needs.', SY(0, 'A supermarket with a maximum.'), 'It makes the upstream process replenish only what is taken.'),
    s('A lane that holds 13 joints in order and stops the upstream process when full.', SY(1, 'A FIFO lane with its limit.'), 'The limit is the control.'),
    s('Material moved to the next process because the schedule says so.', SY(2, 'Striped arrow.'), 'It signals push.'),
    s('A card that authorises taking 10 joints from the finished-goods store.', SY(3, 'A withdrawal kanban.'), 'It authorises moving, not making.'),
    s('A card that authorises finishing to make 10 joints to replace what was taken.', SY(4, 'A production kanban.'), 'It authorises making.'),
    s('A marked place where the changeover must come down for the future state to work.', SY(5, 'A kaizen burst.'), 'A proposal with an owner.'),
    s('A daily forecast sent by the customer\'s system.', SY(6, 'Electronic information flow.'), 'Label the frequency.'),
    s('A counted pile of 180 coils between two processes.', SY(7, 'An inventory triangle with the count.'), 'Add the days of supply.')
  ] };
  var PUL = cls(['Push', 'Flow (no stock)', 'Pull (limited)']);
  A[8] = { title: A.meta[8], intro: 'Classify the material movement and say what it does to stock.', steps: [
    s('Cutting moves a lift-truck load of 15 to processing when each run ends.', PUL(0, 'Moved at the end of a run, on the sender\'s schedule.'), 'Stock builds before processing.'),
    s('Forming, welding and sizing in a mill with no stock between them.', PUL(1, 'No queue between steps.'), 'A stop at one stops them all.'),
    s('Finishing replaces what shipping took from a supermarket of 245.', PUL(2, 'A limit and a signal.'), 'Finishing stops when full.'),
    s('Receiving sends coils to the yard on arrival, whatever the yard holds.', PUL(0, 'No limit.'), 'The yard fills.'),
    s('A lane of 13 between weld and test; weld stops when it is full.', PUL(2, 'The lane\'s limit stops the upstream process.'), 'A queue with a stopping rule.')
  ] };
  var INF = cls(['One schedule point (pacemaker)', 'Several independent schedules', 'A signal from the customer end', 'A forecast']);
  A[9] = { title: A.meta[9], intro: 'Read the information flow of each map.', steps: [
    s('Planning sends a weekly schedule to five processes.', INF(1, 'Five push points.'), 'Stock builds wherever they disagree.'),
    s('Only the pacemaker receives the daily schedule; others are replenished by cards.', INF(0, 'One point.'), 'The rest follow.'),
    s('A card is returned upstream when a container is emptied.', INF(2, 'A fact, not an intention.'), 'It says exactly what was used.'),
    s('A monthly forecast is acted on as a daily instruction at every process.', INF(3, 'A forecast treated as an order.'), 'It makes push.'),
    s('The map shows no arrow from the customer to production control.', [['The customer\'s demand never reaches planning on the map', 1, 'Right: the information flow is incomplete.'], ['Production is pull', 0, 'No evidence of that.'], ['The map is complete', 0, 'It is missing the first arrow.']], 'Draw the demand signal first.')
  ] };
  /* ---------- interactive ---------- */
  function finish(n, pct) { if (pct >= 80) JD.store.markActivity(n); return pct >= 80 ? 'Activity complete and recorded.' : 'Below 80%. Read the answers and try again.'; }
  function numbers(U, n, intro, items, pass, note) {
    var h = U.h, esc = JD.viz.esc, u = U.uid('a' + n), box = h('div', { class: 'calcx jd-calc jd-act' });
    box.innerHTML = '<h4>Activity ' + n + ' · ' + esc(A.meta[n]) + '</h4><p class="cx-sub">' + esc(intro) + '</p>';
    var grid = h('div', { class: 'cx-grid jd-grid' }); items.forEach(function (it, k) { grid.appendChild(h('div', { class: 'cx-f' }, '<label for="' + u + k + '">' + esc(it[0]) + '</label><input id="' + u + k + '" type="text" inputmode="decimal" autocomplete="off">')); }); box.appendChild(grid);
    var btn = h('button', { type: 'button', class: 'jd-btn solid' }, 'Check my calculations'), out = h('div', { role: 'status', 'aria-live': 'polite' }); box.appendChild(h('div', { class: 'jd-row' })).appendChild(btn); box.appendChild(out);
    btn.onclick = function () { var ok = 0, rows = ''; items.forEach(function (it, k) { var x = parseFloat(box.querySelector('#' + u + k).value), tol = it[2] != null ? it[2] : 0.06, good = isFinite(x) && Math.abs(x - it[1]) <= tol; if (good) ok++; rows += '<li>' + (good ? '✓ ' : '✕ ') + esc(it[0]) + ': ' + M.rnd(it[1], 3) + (it[3] ? ' (' + esc(it[3]) + ')' : '') + '</li>'; }); out.innerHTML = '<p class="jd-fb ' + (ok >= pass ? 'ok' : 'bad') + '">' + ok + ' of ' + items.length + ' correct. ' + finish(n, ok / items.length * 100) + '</p><ul>' + rows + '</ul>' + (note ? '<p class="cx-note">' + esc(note) + '</p>' : ''); };
    return box;
  }
  CA[4] = function (U) { var C = JD.calc; return numbers(U, 4, 'Two shifts of 450 min, with 30 min of breaks and 15 min of planned stops per shift. Demand is 480 seat sets a day. A third question changes the demand. Give minutes to three decimals.', [['Net available time per day (min)', (450 - 30 - 15) * 2, 0.6], ['Takt (min per set)', C.takt(810, 480), 0.002], ['Takt if demand rises to 540 (min)', C.takt(810, 540), 0.002], ['Sets per hour needed at 480 a day', 60 / C.takt(810, 480), 0.06], ['Takt if a third shift of the same net time is added at 480 a day (min)', C.takt(1215, 480), 0.002]], 4, 'Takt is calculated from demand and net available time. Breakdowns are not deducted.'); };
  CA[5] = function (U) { var C = JD.calc; return numbers(U, 5, 'Counted stock at three points in a packaging stream, demand 600 cases a day. Give days to three decimals.', [['1,200 cases before filling (days)', C.invDays(1200, 600), 0.002], ['500 before sealing (days)', C.invDays(500, 600), 0.002], ['450 before inspection (days)', C.invDays(450, 600), 0.002], ['Total of the three (days)', C.invDays(2150, 600), 0.002], ['Days if the system showed 400 before sealing, not the count of 500', C.invDays(400, 600), 0.002, 'the system figure; the count is what you use']], 4, 'Coverage assumes steady demand and first in, first out. It is not a measurement of waiting.'); };
  CA[7] = function (U) { var C = JD.calc; var m = D.get('C', 'current'), A0 = M.analyze(m), P = A0.procs; return numbers(U, 7, 'Packaging stream (case C, illustrative): demand 600 cases a day, 840 min available. Filling: C/T 1.2, C/O 35 every 400, uptime 88, scrap 1. Labeling: 1.0 min, C/O 25 every 300, uptime 94. Inspection: 2.4 min, two stations, uptime 95, scrap 2. Give capacity in cases.', [['Capacity of filling (cases a day)', C.capacity(840, 88, 1.2, 35, 400, 1), 0.6], ['Capacity of labeling (cases a day)', C.capacity(840, 94, 1.0, 25, 300, 0), 0.6], ['Capacity of inspection (cases a day)', C.capacity(840, 95, 1.2, 0, 1, 2), 0.6], ['Capacity of the three together (the lowest)', Math.min(C.capacity(840, 88, 1.2, 35, 400, 1), C.capacity(840, 94, 1.0, 25, 300, 0), C.capacity(840, 95, 1.2, 0, 1, 2)), 0.6], ['Load of the bottleneck at demand (%)', 600 / C.capacity(840, 88, 1.2, 35, 400, 1) * 100, 0.6]], 4, 'Filling is the bottleneck once its changeover and uptime are counted. Its cycle time looks below takt (1.4 min).'); };
  CA[11] = function (U) { var a = M.analyze(D.get('B', 'current')), b = M.analyze(D.get('B', 'future')); return numbers(U, 11, 'Automotive seat assembly, case B (illustrative). Open it in the studio with Compare maps if you want to look. Give values to two decimals.', [['Lead time, current (days)', a.leadDays, 0.06], ['Lead time, future target (days)', b.leadDays, 0.06], ['Reduction in lead time (%)', (a.leadDays - b.leadDays) / a.leadDays * 100, 0.6], ['PCE, current (%)', a.pce, 0.006], ['PCE, future target (%)', b.pce, 0.006]], 4, 'Every future-state value is a target from the design. It is not a result until it has been measured on the floor.'); };
  CA[6] = function (U) {
    var h = U.h, esc = JD.viz.esc, box = h('div', { class: 'calcx jd-calc jd-act' }); box.innerHTML = '<h4>Activity 6 · ' + esc(A.meta[6]) + '</h4><p class="cx-sub">Build the current-state map for the packaging stream from the dataset. You pass at 80% overall.</p>';
    var ex = JD.customBlocks.mapexercise({ key: 'C', onResult: function (r) { if (r.pass) { JD.store.markActivity(6); } } }); box.appendChild(ex); return box;
  };
  CA[10] = function (U) {
    var h = U.h, esc = JD.viz.esc, u = U.uid('a10'), box = h('div', { class: 'calcx jd-calc jd-act' });
    box.innerHTML = '<h4>Activity 10 · ' + esc(A.meta[10]) + '</h4><p class="cx-sub">The steel processing stream (case D, illustrative) is loaded in the studio. Press Create future-state version, then change it: put one pacemaker, add at least one supermarket and one FIFO lane, bring every process to at least the demand, and keep the map free of errors. Then check it.</p>';
    var host = h('div'); box.appendChild(host); var btn = h('button', { type: 'button', class: 'jd-btn solid' }, 'Check my future state'), out = h('div', { role: 'status', 'aria-live': 'polite' }); box.appendChild(btn); box.appendChild(out);
    setTimeout(function () { JD.studio.mount(host, { scenario: 'D', state: 'current' }); }, 0);
    btn.onclick = function () { var m = host.vmStudio && host.vmStudio.get(); if (!m) return; var r = A.checkFuture(m, D.get('D', 'current')); out.innerHTML = '<p class="jd-fb ' + (r.pass ? 'ok' : 'bad') + '">' + Math.round(r.score) + '%. ' + finish(10, r.score) + '</p><ul>' + r.items.map(function (x) { return '<li>' + (x.ok ? '✓ ' : '✕ ') + esc(x.t) + '</li>'; }).join('') + '</ul><p class="cx-note">A passing design is still a design: its numbers are targets until they are measured.</p>'; };
    return box;
  };
  A.checkFuture = function (m, base) {
    var an = M.analyze(m), ab = M.analyze(base), v = M.validate(m).filter(function (x) { return x.sev === 'error'; }), pace = m.nodes.filter(function (n) { return n.type === 'process' && n.props.pace; }).length;
    var sm = m.nodes.filter(function (n) { return n.type === 'supermarket'; }).length, ff = m.nodes.filter(function (n) { return n.type === 'fifo'; }).length, push = m.links.filter(function (l) { return l.kind === 'push'; }).length;
    var items = [{ ok: m.state === 'future', t: 'The map is marked as a future state (use Create future-state version).' }, { ok: pace === 1, t: 'Exactly one pacemaker process (found ' + pace + ').' }, { ok: sm >= 1, t: 'At least one supermarket (found ' + sm + ').' }, { ok: ff >= 1, t: 'At least one FIFO lane (found ' + ff + ').' }, { ok: an.complete && an.fits, t: 'Every process can meet the demand: slowest capacity ' + (isFinite(an.capacity) ? Math.round(an.capacity) : '?') + ' against ' + an.demand + '.' }, { ok: v.length === 0, t: 'No errors in the map checks (found ' + v.length + ').' }, { ok: isFinite(an.leadDays) && an.leadDays <= ab.leadDays * 0.6, t: 'Estimated lead time at least 40% below the current ' + M.rnd(ab.leadDays, 2) + ' days (yours ' + (isFinite(an.leadDays) ? M.rnd(an.leadDays, 2) : '?') + ').' }, { ok: push <= Math.max(1, Math.floor(ab.steps / 3)), t: 'Few push movements remain (found ' + push + ').' }];
    var okn = items.filter(function (x) { return x.ok; }).length; return { items: items, score: okn / items.length * 100, pass: okn / items.length >= 0.8 };
  };
  CA[12] = function (U) {
    var h = U.h, esc = JD.viz.esc, box = h('div', { class: 'calcx jd-calc jd-act' }); box.innerHTML = '<h4>Activity 12 · ' + esc(A.meta[12]) + '</h4><p class="cx-sub">Use the planner to enter at least three improvement actions for a future state you have designed. Each must have an owner, dates, impact and effort, an indicator and a verification plan. Then check the plan.</p>';
    var host = h('div'); box.appendChild(host); JD.simui.mountPlan(host, {}); var btn = h('button', { type: 'button', class: 'jd-btn solid' }, 'Check my plan'), out = h('div', { role: 'status', 'aria-live': 'polite' }); box.appendChild(btn); box.appendChild(out);
    btn.onclick = function () { var rows = []; try { rows = JSON.parse(g.localStorage.getItem('vm.plan.v1')) || []; } catch (e) { } var good = rows.filter(function (r) { return JD.simui.planCheck(r).length === 0; }), withBenefit = good.filter(function (r) { return String(r.benefit).trim(); }), dated = good.length >= 2 ? good.slice().sort(function (a, b) { return Date.parse(a.start) - Date.parse(b.start); }) : [];
      var items = [{ ok: good.length >= 3, t: 'At least three complete actions (found ' + good.length + ').' }, { ok: withBenefit.length >= good.length && good.length > 0, t: 'Every complete action states an expected benefit as a target.' }, { ok: good.length > 0 && new Set(good.map(function (r) { return r.owner.trim().toLowerCase(); })).size >= 1, t: 'Each action has an owner.' }, { ok: good.length >= 2 && Date.parse(dated[dated.length - 1].end) > Date.parse(dated[0].start), t: 'The roadmap spans more than one date.' }, { ok: good.some(function (r) { return Number(r.impact) / Number(r.effort) >= 1; }), t: 'At least one action has impact at least equal to effort.' }];
      var okn = items.filter(function (x) { return x.ok; }).length, pct = okn / items.length * 100; out.innerHTML = '<p class="jd-fb ' + (pct >= 80 ? 'ok' : 'bad') + '">' + Math.round(pct) + '%. ' + finish(12, pct) + '</p><ul>' + items.map(function (x) { return '<li>' + (x.ok ? '✓ ' : '✕ ') + esc(x.t) + '</li>'; }).join('') + '</ul>'; };
    return box;
  };
})(typeof window !== 'undefined' ? window : globalThis);
