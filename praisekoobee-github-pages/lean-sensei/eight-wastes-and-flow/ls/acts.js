/* Activities. Steps-based activities are data here; 2, 8, 9, 10 and 11 are data-driven and use the simulator and calculators. */
(function (g) {
  var JD = g.JD = g.JD || {}, A = JD.acts = {}, CA = JD.customActs = {};
  function s(q, opts, exp, multi) { return { q: q, opts: opts, exp: exp, multi: !!multi }; }
  A.meta = { 1: 'Name the waste', 2: "Little's Law by hand", 3: 'Muda, mura or muri?', 4: 'Spot the misclassified waste', 5: 'Transportation or motion?', 6: 'What does the measure reward?', 7: 'Choose the next WIP step', 8: 'The value of the WIP removed', 9: 'Compare a cap against no cap', 10: 'Find where the cap starts to cost output', 11: 'How much can one run vary?', 12: 'Which claim can you defend?' };
  var W = ['Overproduction', 'Waiting', 'Transportation', 'Over-processing', 'Inventory', 'Motion', 'Defects', 'Unused talent'];
  function wl(i, why) { return W.map(function (x, k) { return [x, k === i ? 1 : 0, k === i ? 'Right. ' + why : 'Not this one.']; }); }
  A[1] = { title: A.meta[1], intro: 'Decide which of the eight wastes each observation shows.', steps: [
    s('The cutoff line runs at 60 an hour while the bay behind it clears 42.', wl(0, 'It makes more than the next step takes.'), 'The difference builds a pile.'),
    s('Racks of joints sit for a day between inspection and threading.', wl(4, 'Material waiting between steps.'), 'Count the racks and the hours.'),
    s('A bundle is lifted to the yard, then to a rack, then to the loading bay.', wl(2, 'The product moves and does not change.'), 'Count moves per joint.'),
    s('An operator walks 40 m to a cabinet for a gauge on every cycle.', wl(5, 'The person is moving.'), 'Move the gauge to the point of use.'),
    s('Welds are polished to a finish the drawing does not require.', wl(3, 'More work than the customer asked for.'), 'Ask the user of the part.'),
    s('A threading machine stops for 25 minutes while it waits for joints from the bay.', wl(1, 'A resource idle because work has not arrived.'), 'Find out why the work was late.'),
    s('Five percent of joints fail gauging and are re-threaded.', wl(6, 'Making it again.'), 'Find where it was made wrong.'),
    s('Three operators know why the furnace setpoint is overridden. Nobody has asked them.', wl(7, 'Knowledge the process does not use.'), 'Start with the conversation.')
  ] };
  var M3 = ['Muda (waste)', 'Mura (unevenness)', 'Muri (overburden)'];
  function m3(i, why) { return M3.map(function (x, k) { return [x, k === i ? 1 : 0, k === i ? 'Right. ' + why : 'Not this one.']; }); }
  A[3] = { title: A.meta[3], intro: 'Place each observation as muda, mura or muri.', steps: [
    s('Orders arrive in a rush on Tuesday and Wednesday and almost none on Thursday.', m3(1, 'The load swings.'), 'Mura creates both of the others.'),
    s('The operator needs 118 s of work in a 110 s takt, so skips a gauge check.', m3(2, 'More than the person can do in the time.'), 'Muri leads to defects.'),
    s('A finished joint is gauged a second time because the first gauge was not trusted.', m3(0, 'An activity that adds no value.'), 'It also hides a quality problem.'),
    s('A crane runs near its limit all afternoon and then waits all morning.', m3(1, 'Uneven load.'), 'Smooth it first.'),
    s('An operator works through breaks to catch up.', m3(2, 'Overburden.'), 'Look for the mura upstream.')
  ] };
  A[4] = { title: A.meta[4], intro: 'Each item was reported under a respectable label. What is it more likely to be?', steps: [
    s('"Safety stock" of 300 joints sits in front of inspection, and nobody can say what it protects against.', [['Inventory covering an unfixed problem', 1, 'Right. Ask what it covers, and who owns the cause.'], ['A real buffer for the constraint', 0, 'It could be, but nobody can say why.'], ['Quality finish', 0, 'No.']], 'Label it by what it does.'),
    s('"Quality finish": welds polished beyond the drawing.', [['Over-processing', 1, 'Right, unless the user needs it.'], ['Defects', 0, 'No defect is described.'], ['Inventory', 0, 'No.']], 'Ask the user.'),
    s('"Operator skill": a new operator takes twice as long because parts are not at the station.', [['Motion and searching because the method is not written down', 1, 'Right.'], ['Operator skill', 0, 'The same task is slow only because of the layout and the missing method.'], ['Waiting', 0, 'No.']], 'Watch a new operator.'),
    s('"Buffer": 40 minutes of work waiting in front of a step, on average.', [['Waiting stored in a queue', 1, 'Right. Count it and time it.'], ['Value-adding time', 0, 'Nothing is being done to it.'], ['Defects', 0, 'No.']], 'Time how long items sit.')
  ] };
  A[5] = { title: A.meta[5], intro: 'Who or what is moving?', steps: [
    s('A forklift takes a rack of joints from finishing to the loading bay.', [['Transportation', 1, 'The product moves.'], ['Motion', 0, 'The driver moves because the product does.']], 'Count moves per joint.'),
    s('An operator reaches across a bench and bends to get a thread gauge.', [['Motion', 1, 'The person moves.'], ['Transportation', 0, 'The gauge is a tool.']], 'Rearrange the workstation.'),
    s('A bundle is lifted twice by the crane because the first rack was full.', [['Transportation', 1, 'The product moves and nothing is added.'], ['Motion', 0, 'No.']], 'Fix the yard layout.'),
    s('An inspector walks to the office to get the drawing for each joint.', [['Motion', 1, 'The person moves.'], ['Transportation', 0, 'No.']], 'Put the drawing at the station.'),
    s('Which fixes belong to transportation? Select all that apply.', [['Shorten the route between the two bays', 1, 'Yes.'], ['Cut the batch moved at one time', 1, 'Yes.'], ['Put tools at the point of use', 0, 'That fixes motion.'], ['Add a second forklift', 0, 'It may speed the move but not remove it.']], 'Fix the route, not the vehicle.', true)
  ] };
  A[6] = { title: A.meta[6], intro: 'What behaviour does each measure encourage?', steps: [
    s('A cutoff line is paid on joints cut. What does it do?', [['Runs flat out whatever the bay can take', 1, 'Right.'], ['Cuts to the bay\'s need', 0, 'Not what it rewards.']], 'Measure what the next step can use.'),
    s('A machine is judged on utilization. A queue forms in front of it. What happens next?', [['Someone feeds it more, and the queue grows', 1, 'Right.'], ['Utilization falls', 0, 'It rises as the queue grows.']], 'Utilization of a non-constraint is a poor target.'),
    s('Local OEE is the target on a machine that is not the constraint. It speeds up. What does the system get?', [['More pile, not more output', 1, 'Right.'], ['More output', 0, 'The constraint sets the output.']], 'Push the constraint, not everything.'),
    s('Which pair would show the cost of the pile? Select all that apply.', [['WIP between the two stations', 1, 'Yes.'], ['Lead time through the section', 1, 'Yes.'], ['Tonnage per shift', 0, 'It is the cause, not the cost.'], ['Number of operators', 0, 'No.']], 'Put the cost next to the output.', true)
  ] };
  A[7] = { title: A.meta[7], intro: 'A bay holds 630 joints and throughput is 42 an hour. Plan the reduction.', steps: [
    s('First step. Which is the better one?', [['Cap at 540 (about 14%) and watch inspection starved time', 1, 'Right.'], ['Cap at 252 at once', 0, 'Too big a step to find the rocks one at a time.'], ['Leave it and report the problem', 0, 'Nothing learned.']], 'Step, watch, fix.'),
    s('After the first step, inspection starved time rises from 0% to 6%. What do you do?', [['Pause, find the cause upstream, and fix it before the next step', 1, 'Right.'], ['Cut again to make the problem show', 0, 'You have found one already.'], ['Ignore it, as the average is fine', 0, 'Starvation costs output.']], 'The stop rule exists for this.'),
    s('What is a sensible stop rule? Select all that apply.', [['Constraint starved more than an agreed share of the time', 1, 'Yes.'], ['Output below an agreed figure two shifts running', 1, 'Yes.'], ['Whenever the supervisor feels worried', 0, 'Not measurable.'], ['After a set number of steps whatever happens', 0, 'The data should decide.']], 'Write it before you start.', true)
  ] };
  A[12] = { title: A.meta[12], intro: 'A report says: "Removing 420 joints saves $285,600 + $62,832 = $348,432 and 196 m² worth $X." Which statements can you defend?', steps: [
    s('Adding the two figures as one saving.', [['Cannot defend it', 1, 'One is cash released once, the other recurs every year.'], ['Defensible', 0, 'It mixes a stock and a flow.']], 'Carry them separately.'),
    s('The carrying rate of 22%.', [['Defensible if finance agreed it and the report says so', 1, 'It is an assumption, shown as one.'], ['A fact of the plant', 0, 'It is a choice.']], 'Show the 15% and 30% cases.'),
    s('196 m² released.', [['Report as space; claim dollars only if something will use it', 1, 'Right.'], ['Value it at the rent per m² and add to savings', 0, 'Not if nothing uses it.']], 'Space is not a saving until used.'),
    s('Output is unchanged.', [['Only if the constraint was never starved, which the data must show', 1, 'Right.'], ['Always true', 0, 'A cap that is too low costs output.']], 'Show the starved time.')
  ] };
  /* ---------- data-driven activities ---------- */
  function finish(box, n, ok, total) { var pct = Math.round(ok / total * 100); if (pct >= 80) JD.store.markActivity(n); return pct >= 80 ? 'Activity complete and recorded.' : 'Below 80%. Read the answers and try again.'; }
  function numbers(U, n, intro, items, pass, note) {
    var h = U.h, esc = JD.viz.esc, Cc = JD.calc, u = U.uid('a' + n), box = h('div', { class: 'calcx jd-calc jd-act' });
    box.innerHTML = '<h4>Activity ' + n + ' · ' + esc(A.meta[n]) + '</h4><p class="cx-sub">' + esc(intro) + '</p>';
    var grid = h('div', { class: 'cx-grid jd-grid' }); items.forEach(function (it, k) { grid.appendChild(h('div', { class: 'cx-f' }, '<label for="' + u + k + '">' + esc(it[0]) + '</label><input id="' + u + k + '" type="text" inputmode="decimal" autocomplete="off">')); }); box.appendChild(grid);
    var btn = h('button', { type: 'button', class: 'jd-btn solid' }, 'Check my calculations'), out = h('div', { role: 'status', 'aria-live': 'polite' }); box.appendChild(h('div', { class: 'jd-row' })).appendChild(btn); box.appendChild(out);
    btn.onclick = function () { var ok = 0, rows = ''; items.forEach(function (it, k) { var x = parseFloat(box.querySelector('#' + u + k).value), tol = it[2] != null ? it[2] : 0.06, good = isFinite(x) && Math.abs(x - it[1]) <= tol; if (good) ok++; rows += '<li>' + (good ? '✓ ' : '✕ ') + esc(it[0]) + ': ' + Cc.round(it[1], 2) + '</li>'; }); out.innerHTML = '<p class="jd-fb ' + (ok >= pass ? 'ok' : 'bad') + '">' + ok + ' of ' + items.length + ' correct. ' + finish(box, n, ok, items.length) + '</p><ul>' + rows + '</ul>' + (note ? '<p class="cx-note">' + esc(note) + '</p>' : ''); };
    return box;
  }
  CA[2] = function (U) { var C = JD.calc; return numbers(U, 2, 'A bay holds 630 joints and inspection passes 42 an hour. Calculate each value. Give hours to one decimal place.', [['Lead time now (h)', C.leadTime(630, 42), 0.06], ['Lead time with a cap of 210 (h)', C.leadTime(210, 42), 0.06], ['Hours removed', C.leadTime(420, 42), 0.06], ['WIP for a 6 h lead time (joints)', C.wipFor(6, 42), 0.6], ['Joints to remove for that target', 630 - C.wipFor(6, 42), 0.6], ['Reduction to reach that target (%)', C.pct(378, 630), 0.6]], 5); };
  CA[8] = function (U) { var C = JD.calc, m = C.carry(378, 680, 22), f = C.floor(378, 24, 11.2); return numbers(U, 8, 'Gemba challenge, part 1. The target is a 6 h lead time, so 378 joints go. Cost $680 per joint, carrying rate 22%, 24 joints and 11.2 m² per rack.', [['Capital released ($)', m.capital, 1], ['Carrying cost avoided ($ a year)', m.perYear, 1], ['Racks freed', f.racks, 0.02], ['Floor released (m²)', f.area, 0.2]], 4, 'Capital is released once. The carrying cost recurs. The floor is money only if used.'); };
  function twoRuns(a, b) { var S = JD.sim, r = S.compare(a, b); return { a: r.A.metrics(), b: r.B.metrics() }; }
  CA[9] = function (U) {
    var h = U.h, esc = JD.viz.esc, S = JD.sim, M = JD.simui, box = h('div', { class: 'calcx jd-calc jd-act' }), c0 = S.defaults(); c0.seed = 4242;
    box.innerHTML = '<h4>Activity 9 · ' + esc(A.meta[9]) + '</h4><p class="cx-sub">Run the default bay (630 joints to start, no cap, seed 4242) against the same bay with a cap of 210, then answer from the numbers.</p>';
    var out = h('div'), run = h('button', { type: 'button', class: 'jd-btn solid' }, 'Run both simulations'); box.appendChild(h('div', { class: 'jd-row' })).appendChild(run); box.appendChild(out);
    run.onclick = function () {
      var c1 = {}; Object.keys(c0).forEach(function (k) { c1[k] = c0[k]; }); c1.cap = 210; var r = twoRuns(c0, c1), a = r.a, b = r.b, u = U.uid('q');
      var qs = [['Which run has the shorter measured lead time?', ['Run A (no cap)', 'Run B (cap 210)', 'Equal'], b.leadTime < a.leadTime ? 1 : 0], ['Throughput in the two runs is:', ['Higher with the cap', 'Higher without the cap', 'About the same (within 3%)'], Math.abs(a.throughput - b.throughput) <= 0.03 * a.throughput ? 2 : (b.throughput > a.throughput ? 0 : 1)], ['Which run has the lower average WIP?', ['Run A', 'Run B', 'Equal'], b.avgWip < a.avgWip ? 1 : 0]];
      out.innerHTML = M.compareTable([{ name: 'Run A', m: a }, { name: 'Run B', m: b }]);
      var form = h('div'); qs.forEach(function (q, k) { var f = h('fieldset', { class: 'jd-fs' }); f.innerHTML = '<legend>' + esc(q[0]) + '</legend>' + q[1].map(function (o, j) { return '<label class="jd-rd"><input type="radio" name="' + u + k + '" value="' + j + '"> ' + esc(o) + '</label>'; }).join('') + '<p class="jd-fb" role="status"></p>'; form.appendChild(f); }); out.appendChild(form);
      var chk = h('button', { type: 'button', class: 'jd-btn solid' }, 'Check my answers'), sum = h('p', { class: 'cx-note', role: 'status' }); out.appendChild(chk); out.appendChild(sum);
      chk.onclick = function () { var ok = 0; qs.forEach(function (q, k) { var el = form.querySelector('input[name="' + u + k + '"]:checked'), good = el && +el.value === q[2], fb = form.querySelectorAll('.jd-fb')[k]; if (good) ok++; fb.className = 'jd-fb ' + (good ? 'ok' : 'bad'); fb.textContent = (good ? '✓ ' : '✕ ') + 'From these runs: ' + q[1][q[2]] + '.'; }); sum.innerHTML = ok + ' of ' + qs.length + ' correct. ' + finish(box, 9, ok, qs.length) + ' ' + esc(M.explain(a, b)[1] || ''); };
    };
    return box;
  };
  CA[10] = function (U) {
    var h = U.h, esc = JD.viz.esc, S = JD.sim, Cc = JD.calc, box = h('div', { class: 'calcx jd-calc jd-act' });
    box.innerHTML = '<h4>Activity 10 · ' + esc(A.meta[10]) + '</h4><p class="cx-sub">Run the unreliable-inspection bay (breakdowns every 4 h, 8% failures, variability 0.4) at five caps with the same seed, and find the cap at which throughput starts to fall.</p>';
    var out = h('div'), run = h('button', { type: 'button', class: 'jd-btn solid' }, 'Run five caps'); box.appendChild(h('div', { class: 'jd-row' })).appendChild(run); box.appendChild(out);
    run.onclick = function () {
      var caps = [210, 120, 60, 30, 8], rows = [], best = 0;
      caps.forEach(function (cp) { var c = S.defaults(); c.seed = 777; c.cap = cp; c.startWip = Math.min(cp, 210); c.mtbfH = 4; c.mttrMin = 40; c.rework = 8; c.cv = 0.4; var s = S.create(c); s.run(); var m = s.metrics(); rows.push({ cap: cp, m: m }); if (m.throughput > best) best = m.throughput; });
      var knee = null; rows.forEach(function (r) { if (knee === null && r.m.throughput < 0.97 * best) knee = r.cap; });
      out.innerHTML = '<div class="jd-scroll"><table class="jd-table"><caption>Same seed, five caps (teaching data)</caption><thead><tr><th>Cap</th><th>Throughput (joints/h)</th><th>Lead time (h)</th><th>Inspection starved (%)</th></tr></thead><tbody>' + rows.map(function (r) { return '<tr><th scope="row">' + r.cap + '</th><td>' + Cc.round(r.m.throughput, 1).toFixed(1) + '</td><td>' + Cc.round(r.m.leadTime, 2).toFixed(2) + '</td><td>' + Cc.round(r.m.idlePct, 1).toFixed(1) + '</td></tr>'; }).join('') + '</tbody></table></div>';
      var u = U.uid('q'), opts = caps.map(String).concat(['None, throughput never fell by 3%']), right = knee === null ? caps.length : caps.indexOf(knee), form = h('fieldset', { class: 'jd-fs' });
      form.innerHTML = '<legend>At which cap does throughput first fall more than 3% below the best of the five runs?</legend>' + opts.map(function (o, j) { return '<label class="jd-rd"><input type="radio" name="' + u + '" value="' + j + '"> ' + esc(o) + '</label>'; }).join('') + '<p class="jd-fb" role="status"></p>'; out.appendChild(form);
      var chk = h('button', { type: 'button', class: 'jd-btn solid' }, 'Check my answer'), sum = h('p', { class: 'cx-note', role: 'status' }); out.appendChild(chk); out.appendChild(sum);
      chk.onclick = function () { var el = form.querySelector('input:checked'), good = el && +el.value === right, fb = form.querySelector('.jd-fb'); fb.className = 'jd-fb ' + (good ? 'ok' : 'bad'); fb.textContent = (good ? '✓ ' : '✕ ') + 'From these runs: ' + opts[right] + '.'; sum.textContent = (good ? 'Correct. ' : 'Not this one. ') + (good ? finish(box, 10, 1, 1) : 'Read the table again and try once more.') + ' Where output starts to fall depends on variability, breakdowns and rework, so a rougher process needs a bigger cap.'; };
    };
    return box;
  };
  CA[11] = function (U) {
    var h = U.h, esc = JD.viz.esc, S = JD.sim, Cc = JD.calc, box = h('div', { class: 'calcx jd-calc jd-act' });
    box.innerHTML = '<h4>Activity 11 · ' + esc(A.meta[11]) + '</h4><p class="cx-sub">Run the capped, unreliable bay (cap 60) with 20 different seeds. The settings never change, only the random events do.</p>';
    var out = h('div'), run = h('button', { type: 'button', class: 'jd-btn solid' }, 'Run 20 seeds'); box.appendChild(h('div', { class: 'jd-row' })).appendChild(run); box.appendChild(out);
    run.onclick = function () {
      var tp = []; for (var sd = 1; sd <= 20; sd++) { var c = S.defaults(); c.seed = sd * 7919; c.cap = 60; c.startWip = 60; c.mtbfH = 4; c.mttrMin = 40; c.rework = 8; c.cv = 0.4; var s = S.create(c); s.run(); tp.push(s.metrics().throughput); }
      var mn = Math.min.apply(null, tp), mx = Math.max.apply(null, tp), mean = tp.reduce(function (a, b) { return a + b; }, 0) / tp.length;
      out.innerHTML = '<div class="cx-res jd-res"><div class="cx-kpi"><b>' + Cc.round(mn, 1) + '</b><span>Lowest throughput</span></div><div class="cx-kpi"><b>' + Cc.round(mean, 1) + '</b><span>Mean</span></div><div class="cx-kpi"><b>' + Cc.round(mx, 1) + '</b><span>Highest</span></div><div class="cx-kpi"><b>' + Cc.round(mx - mn, 1) + '</b><span>Range (joints/h)</span></div></div>';
      var u = U.uid('q'), qs = [['A change moves throughput by less than the range above. Can one run show it worked?', ['Yes', 'No, you need several seeds or a paired comparison'], 1], ['Which is the better test of a change?', ['One run of each, any seed', 'The same seeds for A and for B, over many seeds'], 1]], form = h('div');
      qs.forEach(function (q, k) { var f = h('fieldset', { class: 'jd-fs' }); f.innerHTML = '<legend>' + esc(q[0]) + '</legend>' + q[1].map(function (o, j) { return '<label class="jd-rd"><input type="radio" name="' + u + k + '" value="' + j + '"> ' + esc(o) + '</label>'; }).join('') + '<p class="jd-fb" role="status"></p>'; form.appendChild(f); }); out.appendChild(form);
      var chk = h('button', { type: 'button', class: 'jd-btn solid' }, 'Check my answers'), sum = h('p', { class: 'cx-note', role: 'status' }); out.appendChild(chk); out.appendChild(sum);
      chk.onclick = function () { var ok = 0; qs.forEach(function (q, k) { var el = form.querySelector('input[name="' + u + k + '"]:checked'), good = el && +el.value === q[2], fb = form.querySelectorAll('.jd-fb')[k]; if (good) ok++; fb.className = 'jd-fb ' + (good ? 'ok' : 'bad'); fb.textContent = (good ? '✓ ' : '✕ ') + q[1][q[2]] + '.'; }); sum.textContent = ok + ' of ' + qs.length + ' correct. ' + finish(box, 11, ok, qs.length); };
    };
    return box;
  };
})(typeof window !== 'undefined' ? window : globalThis);
