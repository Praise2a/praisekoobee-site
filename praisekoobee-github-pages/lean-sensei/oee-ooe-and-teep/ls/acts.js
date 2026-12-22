/* Activities. Steps-based activities are data here; 2, 9, 10 and 11 are data-driven and use the simulator and calculators. */
(function (g) {
  var JD = g.JD = g.JD || {}, A = JD.acts = {}, CA = JD.customActs = {};
  function s(q, opts, exp, multi) { return { q: q, opts: opts, exp: exp, multi: !!multi }; }
  A.meta = { 1: 'Place each event at the right level', 2: 'Calculate OEE from a week of log data', 3: 'Spot the input error', 4: 'Rank the losses', 5: 'The gaming test', 6: 'Which metric for whom', 7: 'Read a simulated week', 8: 'Choose levers for a target', 9: 'Compare two runs on the same seed', 10: 'Size the planned time released', 11: 'How much can one week vary?', 12: 'The capital decision' };
  var LV = ['Unscheduled closure', 'Planned production stop (maintenance, changeover, break)', 'Availability loss', 'Performance loss', 'Quality loss'];
  function lv(i, why) { return LV.map(function (x, k) { return [x, k === i ? 1 : 0, k === i ? 'Right. ' + why : 'Not this one.']; }); }
  A[1] = { title: A.meta[1], intro: 'Decide which level of the waterfall each event belongs to.', steps: [
    s('No orders from Saturday evening to Monday morning, so the plant is shut.', lv(0, 'An unscheduled closure is outside planned production time and outside OEE and OOE, but inside TEEP.'), 'A closure is a commercial or scheduling decision, not an operating loss.'),
    s('The scheduled 6-hour tundish change on Wednesday.', lv(1, 'It was scheduled, so it is planned time: outside OEE, inside OOE and TEEP.'), 'Scheduled stops are removed from planned production time.'),
    s('A hydraulic failure stops the asset for 90 minutes.', lv(2, 'An unplanned stop inside planned production time.'), 'Breakdowns lower availability.'),
    s('A scheduled 60-minute changeover takes 85 minutes. Where does the extra 25 minutes belong?', lv(2, 'The overrun was not scheduled, so it is an availability loss. The scheduled hour stays planned.'), 'Split the event at the schedule boundary.'),
    s('The asset runs all shift at 93% of its design speed with no stops.', lv(3, 'Reduced speed is a performance loss.'), 'It sits inside operating time.'),
    s('Twelve stops of 2 minutes each are cleared by the operator and never logged.', lv(3, 'Minor stops inside operating time lower performance.'), 'Minor stops are performance, not availability.'),
    s('After a restart, 14 tonnes are scrapped before the product is within spec.', lv(4, 'Startup scrap is reduced yield, a quality loss.'), 'First-pass good excludes it.'),
    s('A batch is reworked and then ships to the customer.', lv(4, 'Reworked product is not first-pass good.'), 'It counts as a quality loss even though it ships.')
  ] };
  A[3] = { title: A.meta[3], intro: 'Each calculation has one inconsistency. Find it.', steps: [
    s('OEE comes out at 108%. What do you check first?', [['The ideal rate and the production counts', 1, 'Above 100% is always an input error, most often an ideal rate that is too slow.'], ['Whether the crew is exceptional', 0, 'No. OEE above 100% is impossible by definition.'], ['Nothing, it is possible', 0, 'It is not.']], 'The ideal rate is the usual cause.'),
    s('A x P x Q gives 71%, fully productive time / planned time gives 74%. Where is the problem?', [['Inputs are inconsistent: for example different counters for total and good units', 1, 'The forms are algebraically equal, so the inputs differ.'], ['The two methods measure different things', 0, 'They are the same equation.'], ['The factor form is wrong', 0, 'Neither form is wrong.']], 'Check that both used the same ideal rate and counts.'),
    s('A scheduled changeover is counted once as planned and again as availability loss. Which is the error?', [['The hours are counted at two levels', 1, 'Each hour belongs at exactly one level.'], ['Nothing', 0, 'The waterfall would not add up.'], ['The changeover should be quality loss', 0, 'No.']], 'Nothing may appear at two levels.'),
    s('Three machines have OEE 82%, 70% and 55%. The report shows the average, 69%, though planned hours were 120, 100 and 60. What is wrong?', [['A plain average ignores planned hours; time-weighted OEE is 71.9%', 1, 'Weight by planned production time.'], ['Nothing', 0, 'The weights matter.'], ['It should be the median', 0, 'No.']], 'Use sum of FPT over sum of planned time.')
  ] };
  A[4] = { title: A.meta[4], intro: 'Use the hours to decide which loss to attack.', steps: [
    s('Hours lost: breakdowns 12.0, reduced speed 8.9, minor stops 3.1, reduced yield 2.2, process defects 2.1, setup 2.0. Which is largest?', [['Breakdowns', 1, 'Yes, 12.0 h.'], ['Reduced speed', 0, '8.9 h is second.'], ['Minor stops', 0, 'Third.']], 'Rank by hours.'),
    s('Reduced speed and minor stops are both in the performance factor. Together they are:', [['12.0 h, as large as the breakdowns', 1, '8.9 + 3.1 = 12.0.'], ['3.1 h', 0, 'That is minor stops alone.'], ['8.9 h', 0, 'That is speed alone.']], 'Group them if the same team owns them.'),
    s('Planned time is 16 h and closure is 24 h in the same week. How should they appear?', [['Separately from the six losses, with the people who own them', 1, 'They are scheduling decisions, not Nakajima losses.'], ['As availability loss', 0, 'They are not.'], ['They should be hidden', 0, 'No.']], 'Rank them separately.'),
    s('Which action is most likely to be quick and cheap?', [['A watch study of minor stops', 1, 'It costs an hour of observation and often finds hidden loss.'], ['A new machine', 0, 'Not a first step.'], ['Waiting for the next audit', 0, 'No.']], 'Observation first.')
  ] };
  A[5] = { title: A.meta[5], intro: 'Predict what happens to each metric when hours are reclassified.', steps: [
    s('6 h of unplanned downtime are moved to planned maintenance. Fully productive time is unchanged. What happens to OEE?', [['It rises', 1, 'Planned production time falls, so the same numerator over a smaller denominator is larger.'], ['It falls', 0, 'No.'], ['Nothing', 0, 'The denominator changed.']], 'OEE rises.'),
    s('What happens to OOE and TEEP?', [['Nothing: their denominators did not change', 1, 'The hour is still inside operations time and calendar time.'], ['They rise', 0, 'No.'], ['They fall', 0, 'No.']], 'The gap between metrics is the warning.'),
    s('What should you do when OEE rises and OOE and TEEP are flat?', [['Check whether time was reclassified', 1, 'Compare fully productive time before and after.'], ['Celebrate', 0, 'Not yet.'], ['Stop measuring', 0, 'No.']], 'Fully productive time is the honest numerator.')
  ] };
  A[6] = { title: A.meta[6], intro: 'Choose the metric for each decision.', steps: [
    s('A crew is held accountable for the time it was given. Which metric?', [['OEE', 1, 'It uses planned production time.'], ['TEEP', 0, 'The crew cannot affect the weekend.'], ['OOE', 0, 'Includes planned time.']], 'Match the denominator to what people control.'),
    s('A shift pattern change from five days to six. Which shows the effect best?', [['TEEP and OOE', 1, 'They include the extra operations time.'], ['OEE only', 0, 'OEE is blind to it.'], ['Quality', 0, 'No.']], 'Use the broader denominators.'),
    s('A capital request for a second strand. Which should be shown first?', [['TEEP and the time blocks outside OEE', 1, 'It shows whether capacity is already owned.'], ['OEE only', 0, 'Misses the planned time.'], ['Availability', 0, 'Too narrow.']], 'TEEP before capital.')
  ] };
  A[7] = { title: A.meta[7], intro: 'Open the simulator in the lesson above, run the default slab caster week and answer.', steps: [
    s('Read the check line after a run. A x P x Q and fully productive time over planned production time:', [['Agree, because they are the same equation', 1, 'They are identical.'], ['Differ by a few points', 0, 'They must not differ.']], 'A difference would be a fault.'),
    s('In the ranking table, which entries are not Nakajima losses?', [['Planned stops and unscheduled closure', 1, 'They are scheduling decisions.'], ['Breakdowns', 0, 'Loss 1.'], ['Reduced speed', 0, 'Loss 4.']], 'Six losses live inside planned time.'),
    s('The OEE to TEEP gap in the default week is mostly:', [['Closure and planned time', 1, 'Utilization is below 100%.'], ['Breakdowns', 0, 'Those are inside OEE.'], ['Defects', 0, 'Inside OEE.']], 'Look at utilization.')
  ] };
  A[8] = { title: A.meta[8], intro: 'A manager wants to raise good output by 5% of fully productive time. Choose levers.', steps: [
    s('Which lever raises OEE, OOE and TEEP by the same number of hours?', [['Removing minor stops', 1, 'Hours stay inside every denominator.'], ['Reclassifying stops', 0, 'No real gain.'], ['Cutting the weekend closure', 0, 'It changes denominators.']], 'Gains inside planned time show in all three.'),
    s('Which lever shows most in OOE and TEEP and least in OEE?', [['Halving scheduled changeover time', 1, 'Planned hours are released.'], ['Cutting repair time', 0, 'That is availability.'], ['Raising speed', 0, 'Performance.']], 'Planned time sits outside OEE.'),
    s('Which pair contains only real gains, with no relabelling?', [['Remove minor stops and cut repair time', 1, 'Both make more product inside operating time. Try them in the simulator with a fixed seed.'], ['Reclassify stops and halve defects', 0, 'Reclassifying only moves hours between buckets.'], ['Reclassify stops and shorten the weekend', 0, 'Neither adds product by itself.']], 'Check fully productive time before and after.')
  ] };
  A[12] = { title: A.meta[12], intro: 'A capital proposal for a second strand rests on 91% availability.', steps: [
    s('Why is 91% availability a weak case for new capital?', [['Availability says nothing about speed, quality or planned time', 1, 'The case needs TEEP.'], ['It is too low', 0, 'It is not the point.'], ['It is too high', 0, 'No.']], 'Show all three metrics.'),
    s('What should be established before committing to the strand?', [['How much capacity the existing asset can release, with a timeline', 1, 'TEEP gap and recoverable blocks.'], ['Nothing', 0, 'No.'], ['Nothing but price', 0, 'No.']], 'Evidence first.'),
    s('Under what condition would you still support the new strand?', [['After verified actions, forecast demand is still unmet at an achievable TEEP', 1, 'Capital as a last resort, based on re-measurement.'], ['If a vendor offers a discount', 0, 'No.'], ['If management insists', 0, 'No.']], 'The decision follows the numbers.')
  ] };

  /* ---------- data-driven activities ---------- */
  function finish(box, n, ok, total, U) { var pct = Math.round(ok / total * 100); if (pct >= 80) JD.store.markActivity(n); return pct >= 80 ? 'Activity complete and recorded.' : 'Below 80%. Read the answers and try again.'; }
  CA[2] = function (U) {
    var h = U.h, esc = JD.viz.esc, Cc = JD.calc, d = { cal: 168, closure: 24, planned: 18, unplanned: 12, ideal: 185, cast: 19000, crop: 400, down: 380 }, b = Cc.bridge(d), u = U.uid('a2');
    var box = h('div', { class: 'calcx jd-calc jd-act' }), items = [['Operations time (h)', b.ops, 1], ['Planned production time (h)', b.ppt, 1], ['Operating time (h)', b.ot, 1], ['Availability (%)', b.A, 1], ['Performance (%)', b.P, 1], ['Quality (%)', b.Q, 1], ['OEE (%)', b.OEE, 1], ['OOE (%)', b.OOE, 1], ['TEEP (%)', b.TEEP, 1]];
    box.innerHTML = '<h4>Activity 2 · ' + esc(A.meta[2]) + '</h4><p class="cx-sub">Fictional week: 168 calendar hours, 24 h closure, 18 h planned stops, 12 h unplanned stops, ideal rate 185 t/h, 19,000 t cast, 400 t crop, 380 t downgraded. Calculate each value to one decimal place.</p>';
    var grid = h('div', { class: 'cx-grid jd-grid' }); items.forEach(function (it, k) { grid.appendChild(h('div', { class: 'cx-f' }, '<label for="' + u + k + '">' + esc(it[0]) + '</label><input id="' + u + k + '" type="text" inputmode="decimal" autocomplete="off">')); }); box.appendChild(grid);
    var btn = h('button', { type: 'button', class: 'jd-btn solid' }, 'Check my calculations'), out = h('div', { role: 'status', 'aria-live': 'polite' }); box.appendChild(h('div', { class: 'jd-row' })).appendChild(btn); box.appendChild(out);
    btn.onclick = function () { var ok = 0, rows = ''; items.forEach(function (it, k) { var x = parseFloat(box.querySelector('#' + u + k).value), good = isFinite(x) && Math.abs(x - it[1]) <= 0.06; if (good) ok++; rows += '<li>' + (good ? '✓ ' : '✕ ') + esc(it[0]) + ': ' + Cc.round(it[1], 1) + '</li>'; }); out.innerHTML = '<p class="jd-fb ' + (ok >= 8 ? 'ok' : 'bad') + '">' + ok + ' of ' + items.length + ' correct. ' + finish(box, 2, ok, items.length) + '</p><ul>' + rows + '</ul>'; };
    return box;
  };
  CA[9] = function (U) {
    var h = U.h, esc = JD.viz.esc, S = JD.sim, M = JD.simui, Cc = JD.calc, box = h('div', { class: 'calcx jd-calc jd-act' }), c0 = S.defaults('caster'); c0.seed = 4242;
    box.innerHTML = '<h4>Activity 9 · ' + esc(A.meta[9]) + '</h4><p class="cx-sub">Run the default caster week (seed 4242) against the same week with changeovers halved and 70% of minor stops removed, then answer from the numbers.</p>';
    var out = h('div'), run = h('button', { type: 'button', class: 'jd-btn solid' }, 'Run both simulations'); box.appendChild(h('div', { class: 'jd-row' })).appendChild(run); box.appendChild(out);
    run.onclick = function () {
      var c1 = {}; Object.keys(c0).forEach(function (k) { c1[k] = c0[k]; }); c1.changeoverH = c0.changeoverH / 2; c1.minorPerH = c0.minorPerH * 0.3;
      var r = S.compare(c0, c1), a = r.A.metrics(), b = r.B.metrics(), u = U.uid('q');
      var qs = [['Which run has more fully productive time?', ['Run A', 'Run B', 'Equal'], b.fptH > a.fptH ? 1 : a.fptH > b.fptH ? 0 : 2], ['Which metric rose by the most points?', ['OEE', 'OOE', 'TEEP'], (function () { var d = [b.OEE - a.OEE, b.OOE - a.OOE, b.TEEP - a.TEEP]; return d.indexOf(Math.max.apply(null, d)); })()], ['Planned production time rose in run B?', ['Yes', 'No'], b.pptH > a.pptH ? 0 : 1]];
      out.innerHTML = M.compareTable([{ name: 'Run A', m: a }, { name: 'Run B', m: b }]);
      var form = h('div'); qs.forEach(function (q, k) { var f = h('fieldset', { class: 'jd-fs' }); f.innerHTML = '<legend>' + esc(q[0]) + '</legend>' + q[1].map(function (o, j) { return '<label class="jd-rd"><input type="radio" name="' + u + k + '" value="' + j + '"> ' + esc(o) + '</label>'; }).join('') + '<p class="jd-fb" role="status"></p>'; form.appendChild(f); }); out.appendChild(form);
      var chk = h('button', { type: 'button', class: 'jd-btn solid' }, 'Check my answers'), sum = h('p', { class: 'cx-note', role: 'status' }); out.appendChild(chk); out.appendChild(sum);
      chk.onclick = function () { var ok = 0; qs.forEach(function (q, k) { var el = form.querySelector('input[name="' + u + k + '"]:checked'), good = el && +el.value === q[2], fb = form.querySelectorAll('.jd-fb')[k]; if (good) ok++; fb.className = 'jd-fb ' + (good ? 'ok' : 'bad'); fb.textContent = (good ? '✓ ' : '✕ ') + 'From these runs: ' + q[1][q[2]] + '.'; }); sum.innerHTML = ok + ' of ' + qs.length + ' correct. ' + finish(box, 9, ok, qs.length) + ' ' + esc(M.explain(a, b)[0]); };
    };
    return box;
  };
  CA[10] = function (U) {
    var h = U.h, esc = JD.viz.esc, Cc = JD.calc, u = U.uid('a10'), box = h('div', { class: 'calcx jd-calc jd-act' }),
      v = { cal: 168, ops: 144, ppt: 128, ot: 114, P: 89.5, Q: 95.7, released: 7 }, r = Cc.release(v);
    var items = [['Planned production time after (h)', r.ppt1], ['Operating time after (h)', r.ot1], ['OEE before (%)', r.OEE0], ['OEE after (%)', r.OEE1], ['OOE after (%)', r.OOE1], ['TEEP after (%)', r.TEEP1], ['Extra productive hours a week', r.extraH]];
    box.innerHTML = '<h4>Activity 10 · ' + esc(A.meta[10]) + '</h4><p class="cx-sub">Fictional: calendar 168 h, operations 144 h, planned production 128 h, operating 114 h, performance 89.5%, quality 95.7%. 7 planned hours are released, and unplanned losses, performance and quality do not change. Calculate to one decimal place.</p>';
    var grid = h('div', { class: 'cx-grid jd-grid' }); items.forEach(function (it, k) { grid.appendChild(h('div', { class: 'cx-f' }, '<label for="' + u + k + '">' + esc(it[0]) + '</label><input id="' + u + k + '" type="text" inputmode="decimal" autocomplete="off">')); }); box.appendChild(grid);
    var btn = h('button', { type: 'button', class: 'jd-btn solid' }, 'Check my calculations'), out = h('div', { role: 'status', 'aria-live': 'polite' }); box.appendChild(h('div', { class: 'jd-row' })).appendChild(btn); box.appendChild(out);
    btn.onclick = function () { var ok = 0, rows = ''; items.forEach(function (it, k) { var x = parseFloat(box.querySelector('#' + u + k).value), good = isFinite(x) && Math.abs(x - it[1]) <= 0.06; if (good) ok++; rows += '<li>' + (good ? '✓ ' : '✕ ') + esc(it[0]) + ': ' + Cc.round(it[1], 1) + '</li>'; }); out.innerHTML = '<p class="jd-fb ' + (ok >= 6 ? 'ok' : 'bad') + '">' + ok + ' of ' + items.length + ' correct. ' + finish(box, 10, ok, items.length) + '</p><ul>' + rows + '</ul><p class="cx-note">Notice how little OEE moved compared with OOE and TEEP.</p>'; };
    return box;
  };
  CA[11] = function (U) {
    var h = U.h, esc = JD.viz.esc, S = JD.sim, Cc = JD.calc, box = h('div', { class: 'calcx jd-calc jd-act' });
    box.innerHTML = '<h4>Activity 11 · ' + esc(A.meta[11]) + '</h4><p class="cx-sub">Run the default caster week with 20 different seeds. The settings never change, only the random events do.</p>';
    var out = h('div'), run = h('button', { type: 'button', class: 'jd-btn solid' }, 'Run 20 weeks'); box.appendChild(h('div', { class: 'jd-row' })).appendChild(run); box.appendChild(out);
    run.onclick = function () {
      var oee = []; for (var sd = 1; sd <= 20; sd++) { var c = S.defaults('caster'); c.seed = sd * 7919; var s = S.create(c); s.run(); oee.push(s.metrics().OEE); }
      var mn = Math.min.apply(null, oee), mx = Math.max.apply(null, oee), mean = oee.reduce(function (a, b) { return a + b; }, 0) / oee.length;
      out.innerHTML = '<div class="cx-res jd-res"><div class="cx-kpi"><b>' + Cc.round(mn, 1) + ' %</b><span>Lowest OEE</span></div><div class="cx-kpi"><b>' + Cc.round(mean, 1) + ' %</b><span>Mean OEE</span></div><div class="cx-kpi"><b>' + Cc.round(mx, 1) + ' %</b><span>Highest OEE</span></div><div class="cx-kpi"><b>' + Cc.round(mx - mn, 1) + ' pts</b><span>Range</span></div></div>';
      var u = U.uid('q'), qs = [['A change moves OEE by less than the range above. Can one week show that it worked?', ['Yes', 'No, you need more weeks or a paired comparison'], 1]], form = h('div');
      qs.forEach(function (q, k) { var f = h('fieldset', { class: 'jd-fs' }); f.innerHTML = '<legend>' + esc(q[0]) + '</legend>' + q[1].map(function (o, j) { return '<label class="jd-rd"><input type="radio" name="' + u + k + '" value="' + j + '"> ' + esc(o) + '</label>'; }).join('') + '<p class="jd-fb" role="status"></p>'; form.appendChild(f); }); out.appendChild(form);
      var chk = h('button', { type: 'button', class: 'jd-btn solid' }, 'Check my answer'), sum = h('p', { class: 'cx-note', role: 'status' }); out.appendChild(chk); out.appendChild(sum);
      chk.onclick = function () { var el = form.querySelector('input:checked'), good = el && +el.value === 1; var fb = form.querySelector('.jd-fb'); fb.className = 'jd-fb ' + (good ? 'ok' : 'bad'); fb.textContent = (good ? '✓ ' : '✕ ') + 'Right: the range across weeks is ' + Cc.round(mx - mn, 1) + ' points, so a smaller change on one week is within the noise.'; if (good) JD.store.markActivity(11); sum.textContent = good ? 'Activity complete and recorded.' : 'Try again.'; };
    };
    return box;
  };
})(typeof window !== 'undefined' ? window : globalThis);
