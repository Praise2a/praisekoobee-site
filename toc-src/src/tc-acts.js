/* The 20 interactive activities. Each has instructions, controls (choices, numeric inputs and, where it helps, a live 3D line or a tool),
   feedback with the working, and a score; 80% or better records it on the dashboard. Answers that are numbers are computed from the same
   model as the lessons and checked by tests/content.test.js. Example data is illustrative. */
(function (g) {
  var JD = g.JD = g.JD || {}, K = JD.calc, TOC = JD.toc, S = JD.SIMREF;
  var A = JD.acts = { meta: {} }, CU = JD.customActs = {};
  var r1 = function (x) { return K.round(x, 1); }, r2 = function (x) { return K.round(x, 2); };
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function el(tag, attrs, html) { var e = document.createElement(tag); if (attrs) Object.keys(attrs).forEach(function (k) { e.setAttribute(k, attrs[k]); }); if (html != null) e.innerHTML = html; return e; }
  var uidN = 0; function uid(p) { return (p || 'ta') + (++uidN) + Date.now().toString(36); }

  /* ---------- data used by several activities ---------- */
  var F = TOC.factory(), P = TOC.plan(F), L5 = TOC.LINES.five(), P5 = TOC.plan(L5), W = P.stations[3];
  var tMean = 0.6 * 260 + 0.4 * 180, cellMin = 2 * F.minPerDay / W.relCap, tMin = tMean / cellMin;

  /* ---------- the runner: steps of type choice (single or multi) or num ---------- */
  function runner(n, def) {
    var box = el('div', { class: 'calcx jd-calc jd-act', role: 'group', 'aria-labelledby': 'act' + n }), i = 0, score = 0, missed = [];
    box.innerHTML = '<h4 id="act' + n + '">Activity ' + n + ' \u00b7 ' + esc(def.title) + '</h4><p class="cx-sub">' + def.intro + '</p>';
    if (def.lead) { var lh = el('div', { class: 'tc-act-lead' }); box.appendChild(lh); try { def.lead(lh); } catch (e) { lh.innerHTML = '<p class="jd-sub">This part could not load in this browser. The steps below can still be completed.</p>'; } }
    var body = el('div'); box.appendChild(body);
    function show() {
      body.innerHTML = '';
      if (i >= def.steps.length) {
        var pct = Math.round(score / def.steps.length * 100), ok = pct >= 80; if (ok) JD.store.markActivity(n);
        body.innerHTML = '<div class="jd-actsum" role="status"><p><b>' + r1(score) + ' of ' + def.steps.length + ' steps correct (' + pct + '%).</b> ' + (ok ? 'Activity complete and recorded on your dashboard.' : 'Below 80%. Read the explanations and try again.') + '</p><p class="jd-sub">Reinforcement: ' + esc(missed.length ? missed.slice(0, 3).join(' ') : def.reinforce || 'You applied each idea correctly. Try the same decisions in the simulator.') + '</p></div>';
        var again = el('button', { type: 'button', class: 'jd-btn' }, 'Try again'); again.onclick = function () { i = 0; score = 0; missed = []; show(); }; body.appendChild(again); return;
      }
      var s = def.steps[i], u = uid('as'), fs = el('fieldset', { class: 'jd-fs' }), fb = el('div', { class: 'jd-fbx', role: 'status', 'aria-live': 'polite' }), btn = el('button', { type: 'button', class: 'jd-btn solid' }, 'Check my answer');
      var multi = s.multi, isNum = s.type === 'num';
      fs.innerHTML = '<legend>Step ' + (i + 1) + ' of ' + def.steps.length + ': ' + s.q + (multi ? ' (select all that apply)' : '') + '</legend>';
      if (isNum) fs.innerHTML += '<div class="cx-f"><label for="' + u + '">Your answer' + (s.unit ? ' (' + esc(s.unit) + ')' : '') + '</label><input id="' + u + '" type="text" inputmode="decimal" autocomplete="off"></div>';
      else s.opts.forEach(function (o, k) { fs.innerHTML += '<label class="jd-rd"><input type="' + (multi ? 'checkbox' : 'radio') + '" name="' + u + '" value="' + k + '"> ' + esc(o[0]) + '</label>'; });
      body.appendChild(fs); var row = el('div', { class: 'jd-row' }); row.appendChild(btn); body.appendChild(row); body.appendChild(fb);
      if (isNum) fs.querySelector('input').addEventListener('keydown', function (e) { if (e.key === 'Enter') btn.click(); });
      btn.onclick = function () {
        var ok, html;
        if (isNum) {
          var raw = fs.querySelector('input').value, x = parseFloat(String(raw).replace(/[,$\s%]/g, ''));
          if (!isFinite(x)) { fb.innerHTML = '<p class="jd-fb bad">Enter a number' + (s.unit ? ' in ' + esc(s.unit) : '') + '.</p>'; return; }
          var tol = Math.max(s.tol == null ? 0.01 : s.tol, Math.abs(s.ans) * 0.005); ok = Math.abs(x - s.ans) <= tol;
          var near = !ok && Math.abs(x - s.ans) <= Math.max(Math.abs(s.ans) * 0.05, tol * 5);
          if (ok) score++; else if (near) score += 0.5;
          html = '<p class="jd-fb ' + (ok ? 'ok' : 'bad') + '">' + (ok ? '\u2713 Correct.' : near ? '\u25d0 Close: within 5%, half credit.' : '\u2715 Not quite.') + ' The answer is <b>' + esc(s.show || r2(s.ans)) + (s.unit ? ' ' + esc(s.unit) : '') + '</b>.</p><p><b>Working:</b> ' + esc(s.work) + '</p>';
          fs.querySelector('input').disabled = true;
        } else {
          var picked = Array.prototype.slice.call(fs.querySelectorAll('input:checked')).map(function (x) { return +x.value; });
          if (!picked.length) { fb.innerHTML = '<p class="jd-fb bad">Choose an answer first.</p>'; return; }
          var right = s.opts.map(function (o, k) { return o[1] ? k : -1; }).filter(function (k) { return k >= 0; });
          ok = picked.length === right.length && picked.every(function (k) { return right.indexOf(k) >= 0; }); if (ok) score++;
          html = '<p class="jd-fb ' + (ok ? 'ok' : 'bad') + '">' + (ok ? '\u2713 Correct.' : '\u2715 Not quite.') + '</p><ul>' + s.opts.map(function (o, k) { return '<li>' + (o[1] ? '\u2713 ' : '\u2715 ') + esc(o[0]) + (o[2] ? ': ' + esc(o[2]) : '') + '</li>'; }).join('') + '</ul>';
          fs.querySelectorAll('input').forEach(function (x) { x.disabled = true; });
        }
        if (!ok) missed.push(s.exp);
        fb.innerHTML = html + '<p>' + esc(s.exp) + '</p>'; btn.disabled = true;
        var nx = el('button', { type: 'button', class: 'jd-btn' }, i + 1 < def.steps.length ? 'Next step' : 'See result'); nx.onclick = function () { i++; show(); }; fb.appendChild(nx); nx.focus();
      };
    }
    show(); return box;
  }
  function choice(q, opts, exp, multi) { return { q: q, opts: opts, exp: exp, multi: !!multi }; }
  function num(q, unit, ans, work, exp, tol, show) { return { type: 'num', q: q, unit: unit, ans: ans, work: work, exp: exp, tol: tol, show: show }; }
  function tableHTML(head, rows) { return '<div class="jd-scroll"><table class="jd-table"><thead><tr>' + head.map(function (x) { return '<th>' + esc(x) + '</th>'; }).join('') + '</tr></thead><tbody>' + rows.map(function (r) { return '<tr>' + r.map(function (c, k) { return k ? '<td>' + esc(c) + '</td>' : '<th>' + esc(c) + '</th>'; }).join('') + '</tr>'; }).join('') + '</tbody></table></div>'; }
  function live(cfg, o) { return function (host) { host.appendChild(el('p', { class: 'jd-sub' }, 'Live 3D view of the discrete-event model. Use the buttons under the view, or the arrow keys when it has focus, to move the camera. The table under it gives the same information as text.')); JD.simui.live(host, cfg, o || { skip: 2 }); }; }
  function def(n, d) { A.meta[n] = d.title; A[n] = { title: d.title, intro: d.intro, steps: d.steps.map(function (s) { return s.type === 'num' ? { q: s.q, opts: [[String(r2(s.ans)), 1, s.work]], exp: s.exp } : s; }) }; CU[n] = function () { return runner(n, d); }; }

  /* 1. Identify the bottleneck */
  var five = L5, sCap = P5.stations.map(function (s) { return s.relCap; }), cI = P5.constraint, maxI = sCap.indexOf(Math.max.apply(null, sCap));
  def(1, { title: 'Identify the bottleneck', intro: 'A five-station bracket line runs below in 3D. Study the view and the station data, then answer. Click a station in the view to see its details. Demand is ' + five.demand.perDay + ' units a day.',
    lead: function (host) { host.innerHTML = tableHTML(['Station', 'Machines', 'Cycle time (min)', 'MTBF (min)', 'MTTR (min)', 'Formula capacity (units a day)'], five.stations.map(function (s, k) { return [s.name, s.machines, s.t.A, s.mtbf, s.mttr, r1(sCap[k])]; })); live(five, { skip: 2 })(host); },
    steps: [choice('Which station is the constraint?', five.stations.map(function (s, k) { return [s.name, k === cI, k === cI ? 'Lowest effective capacity (' + r1(sCap[k]) + ' a day), and the station before it always has a queue.' : r1(sCap[k]) + ' a day, more than ' + five.stations[cI].name + '.']; }), 'Effective capacity, not cycle time, decides. The press stops every 90 minutes for 30.'),
      choice('Which stations are non-constraints?', five.stations.map(function (s, k) { return [s.name, k !== cI, k !== cI ? 'More capacity than the constraint.' : 'This is the constraint.']; }), 'Every resource other than the constraint is a non-constraint.', true),
      choice('Which station has the most excess capacity?', five.stations.map(function (s, k) { return [s.name, k === maxI, r1(sCap[k] - sCap[cI]) + ' units a day above the constraint.']; }), 'Excess capacity = capacity - constraint capacity. Packing has the most.'),
      choice('Which improvement would raise line output most?', [['Stage spares at the press to cut repairs from 30 to 15 minutes', 1, 'Raises the constraint\u2019s effective capacity.'], ['A faster saw blade', 0, 'Saw is a non-constraint.'], ['A second packer', 0, 'Pack already has the most spare capacity.'], ['Run the welders faster', 0, 'Weld is not the constraint, though it is next in line.']], 'Improve the constraint first. Weld is next in line and limits the gain once the press improves.')] });

  /* 2. Distinguish constraints from non-constraints */
  def(2, { title: 'Distinguish constraints from non-constraints', intro: 'Each step describes a resource or a rule in a plant. Decide whether it limits the system\u2019s goal right now.',
    steps: [choice('A paint line runs 22 hours a day, and orders wait for it every week. All other areas have spare hours.', [['Constraint (physical)', 1, ''], ['Non-constraint', 0, ''], ['Market constraint', 0, '']], 'A fully loaded resource with work waiting for it is a physical constraint.'),
      choice('A saw is busy only 60% of the time and never has more than an hour of work waiting.', [['Non-constraint', 1, ''], ['Constraint', 0, ''], ['Policy constraint', 0, '']], 'Spare capacity and short queues mark a non-constraint.'),
      choice('Every machine has spare capacity; sales are flat and the plant often runs short of orders.', [['Market constraint', 1, ''], ['Physical constraint at the busiest machine', 0, ''], ['No constraint', 0, '']], 'When the plant can make more than it sells, the market is the constraint.'),
      choice('A rule requires every order to be run in batches of at least 500, though most orders are for 50 to 100.', [['Policy constraint', 1, ''], ['Non-constraint', 0, ''], ['Market constraint', 0, '']], 'A rule that limits output or lead time is a policy constraint.'),
      choice('A resource is loaded at 92% of its effective capacity on average, and some weeks it runs out of time.', [['Capacity-constrained resource that can act as a constraint', 1, ''], ['Non-constraint with plenty of spare capacity', 0, ''], ['Market constraint', 0, '']], 'Little spare capacity means it can limit the system on bad weeks.')] });

  /* 3. Calculate process capacity */
  var wMean = 0.6 * 10 + 0.4 * 7.8, ff = 1 + 20 / 150, effT = wMean * ff + 2 * 6 * 2 / 20;
  def(3, { title: 'Calculate process capacity', intro: 'Calculate the effective capacity of the steel cell\u2019s weld cells step by step. Data: 2 cells, 480 minutes a day each; frames take 10.0 minutes and plates 7.8 (mix 60/40); mean time between failures 150 minutes; mean repair time 20 minutes; 6-minute changeover between families; work arrives in 20-unit campaign cycles.',
    steps: [num('Mean processing time per unit at the 60/40 mix', 'min', wMean, '0.6 x 10.0 + 0.4 x 7.8 = ' + r2(wMean), 'Weight each product\u2019s time by its share of the mix.'),
      num('Breakdown factor, 1 + MTTR / MTBF', '', ff, '1 + 20 / 150 = ' + K.round(ff, 4), 'Each working minute is stretched by the repair time per minute of running.', 0.001),
      num('Changeover minutes per unit (two changeovers per 20-unit campaign cycle, on each of the two cells)', 'min', 2 * 6 * 2 / 20, '2 changeovers x 6 min x 2 cells / 20 units = 1.2', 'Changeover time is shared over the units of a campaign cycle. See lesson 2.6.'),
      num('Effective minutes per unit', 'min', effT, r2(wMean) + ' x ' + K.round(ff, 4) + ' + 1.2 = ' + r2(effT), 'Effective time = mean time x breakdown factor + changeover time per unit.'),
      num('Effective capacity of the two cells (units a day)', 'units a day', 2 * 480 / effT, '2 x 480 / ' + r2(effT) + ' = ' + r1(2 * 480 / effT), 'Capacity = machines x minutes a day / effective minutes per unit. This counts units processed at Welding; the lessons quote about ' + r1(W.relCap) + ' units of release a day, which allows for the units scrapped before they reach Welding.', 0.2)] });

  /* 4. Analyse queue accumulation */
  def(4, { title: 'Analyze queue accumulation', intro: 'The steel cell runs below with uncontrolled release (120 units a day). Watch the queues build in the 3D view and in the table, then answer.',
    lead: live(F, { skip: 3 }),
    steps: [choice('Where does work pile up first?', [['In front of Welding', 1, 'The constraint cannot keep up with arrivals.'], ['In front of Packaging', 0, 'Packaging only gets what Welding releases.'], ['In front of Inspection', 0, 'Inspection is starved, not overloaded.']], 'Queues form in front of the constraint.'),
      choice('Why does Forming spend time blocked?', [['The weld queue is full, so Forming has nowhere to put finished parts', 1, ''], ['Forming is the constraint', 0, ''], ['Forming has no work', 0, '']], 'Finite queues pass the constraint\u2019s limit back upstream as blocking.'),
      num('The line holds ' + S.free.wip + ' units of WIP and ships ' + S.free.th + ' good units a day. What is the average lead time?', 'days', S.free.wip / S.free.th, S.free.wip + ' / ' + S.free.th + ' = ' + r2(S.free.wip / S.free.th), 'Little\u2019s law: flow time = WIP / throughput.', 0.02),
      choice('Release is cut from 120 to the weld cells\u2019 pace. What happens?', [['WIP and lead time fall sharply; output stays almost the same', 1, ''], ['Output falls by the same share as release', 0, ''], ['Nothing changes', 0, '']], 'The extra release was only adding queue. In the model, WIP falls from about ' + S.free.wip + ' to ' + S.dbr.wip + '.')] });

  /* 5. Apply the Five Focusing Steps (with the game) */
  def(5, { title: 'Apply the Five Focusing Steps', intro: 'Put the steps in order and classify actions by step. Play the Five Focusing Steps game below for a scored run on a live line.',
    lead: function (host) { host.appendChild(el('p', { class: 'jd-sub' }, 'The game is optional for this activity; the steps below are scored.')); var d = el('details', { class: 'jd-vars' }, '<summary>Open the Five Focusing Steps game</summary>'); var gh = el('div'); d.appendChild(gh); host.appendChild(d); var once = false; d.addEventListener('toggle', function () { if (d.open && !once) { once = true; JD.tools.fivesteps(gh); } }); },
    steps: [choice('Which step comes second?', [['Decide how to exploit the constraint', 1, ''], ['Subordinate everything else', 0, ''], ['Elevate the constraint', 0, ''], ['Identify the constraint', 0, '']], 'Identify, exploit, subordinate, elevate, repeat.'),
      choice('Which step comes fourth?', [['Elevate the constraint', 1, ''], ['Exploit the constraint', 0, ''], ['Subordinate', 0, ''], ['Repeat', 0, '']], 'Elevation (spending on capacity) comes after exploiting and subordinating.'),
      choice('\u201cRelease material only one buffer ahead of the weld schedule.\u201d Which step is this?', [['Subordinate', 1, ''], ['Exploit', 0, ''], ['Elevate', 0, '']], 'Release control makes everything else follow the constraint.'),
      choice('\u201cStage repair kits at the weld cells.\u201d Which step is this?', [['Exploit', 1, ''], ['Subordinate', 0, ''], ['Elevate', 0, '']], 'Getting more from the existing constraint without new capacity is exploitation.'),
      choice('\u201cReview the rules written for the old constraint after it moves.\u201d Which step is this?', [['Repeat, and do not let inertia become the constraint', 1, ''], ['Identify', 0, ''], ['Elevate', 0, '']], 'The fifth step warns against policies that outlive their constraint.')] });

  /* 6. Exploit a constraint */
  def(6, { title: 'Exploit a constraint', intro: 'The weld cells are the constraint of the steel cell. Choose the exploitation changes and value constraint time.',
    steps: [choice('Which are exploitation changes for the weld cells?', [['Stage repair kits and spares at the weld cells', 1, 'Shorter repairs.'], ['Pre-stage fixtures for weld changeovers', 1, 'Shorter changeovers.'], ['Gauge weld preparation before welding', 1, 'Less constraint time on bad parts.'], ['Buy a faster saw blade', 0, 'Cutting is a non-constraint.'], ['Add a second inspector', 0, 'Inspection is a non-constraint.']], 'Exploitation targets losses at the constraint itself.', true),
      num('Mean throughput a unit is $' + tMean + ' and the weld cells use ' + r2(cellMin) + ' cell-minutes a unit. What is one weld-cell minute worth?', '$ a minute', tMin, tMean + ' / ' + r2(cellMin) + ' = ' + r2(tMin), 'Throughput per constraint minute = throughput a unit / constraint minutes a unit.', 0.05),
      num('How much throughput is one lost hour on one weld cell worth?', '$', 60 * tMin, '60 x ' + r2(tMin) + ' = ' + Math.round(60 * tMin), 'Multiply the minute value by 60, assuming the lost hour is never recovered and demand exists.', 5),
      choice('Moving a 0.6-minute check from the weld cells to Forming costs Forming 0.15 minute a unit. Is it good exploitation?', [['Yes, because Forming has spare capacity and the weld cells do not', 1, ''], ['No, because Forming\u2019s workload rises', 0, ''], ['No, because checks should never move', 0, '']], 'Offloading the constraint onto a resource with spare capacity is classic exploitation, as long as that resource keeps enough protective capacity.')] });

  /* 7. Subordinate non-constraints */
  def(7, { title: 'Subordinate non-constraints', intro: 'Decide how the rest of the steel cell should support the weld cells.',
    steps: [choice('Which release rule subordinates release to the constraint?', [['Release each order one buffer ahead of its weld slot', 1, ''], ['Release whatever the planning system schedules for the week on Monday', 0, ''], ['Release whenever Cutting runs out of work', 0, '']], 'The rope ties release to the drum.'),
      num('The weld cells can do about ' + r1(W.relCap) + ' units of release a day and are planned at 95% load over a 480-minute day. What is the release interval?', 'min', 480 / (0.95 * W.relCap), '480 / (0.95 x ' + r1(W.relCap) + ') = ' + r2(480 / (0.95 * W.relCap)), 'Release interval = minutes a day / planned units a day.', 0.03),
      choice('Which measure should Cutting be judged on?', [['Share of time the weld buffer is green or yellow', 1, ''], ['Tonnes cut per labour hour', 0, ''], ['Machine utilization', 0, '']], 'Subordination is measured by support to the constraint.'),
      choice('Cutting is idle for an hour with nothing released. What should happen?', [['Use the time for maintenance, training or cleaning; do not release early', 1, ''], ['Release next week\u2019s orders', 0, ''], ['Send the operators home without pay', 0, '']], 'Idle time at a non-constraint is protective capacity.')] });

  /* 8. Evaluate constraint elevation */
  var e1 = TOC.actionById('e1'), dT1 = (S.e1dbr.th - S.x3dbr.th) * tMean, net1 = dT1 - e1.oe;
  def(8, { title: 'Evaluate constraint elevation', intro: 'Exploitation and DBR are in place. A third weld cell costs $' + e1.invest.toLocaleString('en-CA') + ' and adds $' + e1.oe + ' a day of operating expense. The model gives ' + S.x3dbr.th + ' good units a day today and ' + S.e1dbr.th + ' with the third cell. Mean throughput a unit is $' + tMean + '.',
    steps: [num('Extra throughput a day', '$ a day', dT1, '(' + S.e1dbr.th + ' - ' + S.x3dbr.th + ') x ' + tMean + ' = ' + Math.round(dT1), '\u0394T = extra good units x throughput a unit.', 5),
      num('Net gain a day after the extra operating expense', '$ a day', net1, Math.round(dT1) + ' - ' + e1.oe + ' = ' + Math.round(net1), 'Net gain = \u0394T - \u0394OE.', 5),
      num('Payback in working days', 'days', e1.invest / net1, e1.invest + ' / ' + Math.round(net1) + ' = ' + r1(e1.invest / net1), 'Payback = investment / net gain a period.', 1),
      choice('What must be true for this payback to be real?', [['The market buys the extra output at the same throughput a unit', 1, ''], ['The new cell runs at 100% utilization', 0, ''], ['The cell\u2019s allocated unit cost is below price', 0, '']], 'Elevation only pays if the extra output sells.'),
      choice('A second press brake costs $380,000. The weld cells remain the constraint. What does it do for throughput?', [['Nothing; it adds capacity at a non-constraint', 1, ''], ['Raises it in proportion to the new capacity', 0, ''], ['Raises it by half', 0, '']], 'In the model, output stays at about ' + S.e4dbr.th + ' a day.')] });

  /* 9. Identify constraint migration */
  var pe1 = TOC.plan(TOC.applyActions(F, ['e1']).cfg);
  def(9, { title: 'Identify constraint migration', intro: 'Use the formula capacities after a third weld cell to find where the constraint goes. Demand is ' + F.demand.perDay + ' units a day.',
    lead: function (host) { host.innerHTML = tableHTML(['Station', 'Before (a day)', 'After a third weld cell (a day)'], P.stations.map(function (s, k) { return [s.name, r1(s.relCap), r1(pe1.stations[k].relCap)]; })); },
    steps: [choice('Which station has the lowest capacity after the third weld cell?', P.stations.map(function (s, k) { return [s.name, k === pe1.constraint, r1(pe1.stations[k].relCap) + ' a day']; }), 'Forming is now the lowest.'),
      num('How much spare capacity does Forming have against demand?', 'units a day', pe1.stations[2].relCap - F.demand.perDay, r1(pe1.stations[2].relCap) + ' - ' + F.demand.perDay + ' = ' + r1(pe1.stations[2].relCap - F.demand.perDay), 'Spare = capacity - demand.', 0.2),
      choice('Which rule must be reviewed first after the change?', [['The drum and buffer built on the weld cells', 1, 'Inertia: the rope is tied to the old constraint.'], ['The safety rules', 0, 'They stay.'], ['The product prices', 0, '']], 'Step 5: do not let inertia become the constraint.'),
      choice('Demand grows to 115 a day. What limits output?', [['Forming', 1, ''], ['Welding', 0, ''], ['The market', 0, '']], 'Forming (' + r1(pe1.stations[2].relCap) + ') is below 115; Welding (' + r1(pe1.stations[3].relCap) + ') is above.')] });

  /* 10. Build a DBR system */
  def(10, { title: 'Build a Drum-Buffer-Rope system', intro: 'Design DBR for the steel cell, then try it in Mode E of the simulator.',
    lead: function (host) { host.appendChild(el('p', null, '<a class="btn btn-ghost" href="#/sim/E">Open Mode E (Drum-Buffer-Rope) in the simulator</a>')); },
    steps: [choice('Which resource is the drum?', [['Welding', 1, ''], ['Cutting', 0, ''], ['Packaging', 0, ''], ['Material Preparation', 0, '']], 'The drum is the constraint.'),
      choice('Where do the buffers go?', [['Before the weld cells and before the shipping dock', 1, ''], ['Before every station', 0, ''], ['Only at the start of the line', 0, '']], 'DBR protects the constraint and the due date.'),
      num('An order is scheduled on the weld cells at 13:00 (780 minutes after midnight) and the constraint buffer is 300 minutes. At what minute is it released?', 'minute', 480, '780 - 300 = 480 (08:00)', 'Release = drum start - constraint buffer.', 0.5),
      choice('Which planned load should the drum carry?', [['A little below 100% of effective capacity, so it can absorb bad days', 1, ''], ['Exactly 100%', 0, ''], ['120%, to keep pressure on the cells', 0, '']], 'A drum planned at 100% falls behind on every bad day.'),
      choice('What do non-constraints work on?', [['What has been released, first in first out, with red orders first', 1, ''], ['Their own detailed schedules', 0, ''], ['Whatever keeps them busy', 0, '']], 'Only the drum has a detailed schedule.')] });

  /* 11. Configure time buffers */
  var flows = [2.1, 2.4, 2.6, 2.9, 3.0, 3.1, 3.3, 3.4, 3.6, 3.8, 4.0, 4.1, 4.4, 4.7, 5.0, 5.4, 5.9, 6.6, 7.8, 9.5];
  def(11, { title: 'Configure time buffers', intro: 'Twenty orders were timed from release to arrival at the constraint (hours): ' + flows.join(', ') + '.',
    steps: [num('Median flow time (50th percentile)', 'hours', K.percentile(flows, 50), '(3.8 + 4.0) / 2 = 3.9', 'With 20 values the median is the mean of the 10th and 11th.', 0.01),
      num('90th percentile by linear interpolation', 'hours', K.percentile(flows, 90), 'Position (20 - 1) x 0.9 = 17.1: 6.6 + 0.1 x (7.8 - 6.6) = ' + r2(K.percentile(flows, 90)), 'Linear interpolation between the 18th and 19th sorted values.', 0.02),
      choice('A buffer of 6.7 hours is set. What should you expect?', [['About 1 order in 10 reaches the red zone and needs expediting', 1, ''], ['No order will ever be late to the constraint', 0, ''], ['Half the orders will be late', 0, '']], 'The buffer covers about 90% of observed flow times.'),
      choice('Which assumption sits behind this size?', [['The timed orders are typical of future mix and upstream reliability', 1, ''], ['Flow times are normally distributed', 0, ''], ['Every buffer must be 50% of lead time', 0, '']], 'Buffer sizing assumptions must be explicit and revisited with penetration data.')] });

  /* 12. Interpret buffer penetration */
  def(12, { title: 'Interpret buffer penetration', intro: 'The constraint buffer is 6 hours. It is now 14:00. Orders: A released 12:30 at Cutting; B released 10:24 at Forming; C released 09:00 still at Cutting.',
    lead: function (host) { var w = el('div'); host.appendChild(w); try { JD.ui.widget && w.appendChild(JD.ui.widget('buffer')); } catch (e) {} },
    steps: [num('Penetration of order C', '%', (14 - 9) / 6 * 100, '(14:00 - 09:00) / 6 h = 5 / 6 = 83%', 'Penetration = time since release / buffer.', 0.5),
      choice('Which zone is order B in?', [['Yellow (60%)', 1, ''], ['Green', 0, ''], ['Red', 0, '']], '(14:00 - 10:24) = 3.6 h; 3.6 / 6 = 60%: between one third and two thirds.'),
      choice('In what order should Forming work on A, B and C if all are waiting there?', [['C, B, A', 1, ''], ['A, B, C', 0, ''], ['B, A, C', 0, '']], 'Red first, then yellow, then green.'),
      choice('Over a month, 40% of orders went red, most of them while waiting at Forming. What does that suggest?', [['Forming lacks protective capacity or reliability for this buffer', 1, ''], ['The buffer is too large', 0, ''], ['The constraint has too much capacity', 0, '']], 'Red penetration concentrated at one resource points to that resource.')] });

  /* 13. Calculate throughput */
  var FIN = JD.FIN;
  def(13, { title: 'Calculate throughput', intro: 'One month (22 days) of the steel cell: ' + S.free.th + ' good units a day at a mean throughput of $' + FIN.tMean + ' a unit; operating expense $' + FIN.oeDay.toLocaleString('en-CA') + ' a day; investment ' + '$' + Math.round(FIN.free.I).toLocaleString('en-CA') + '.',
    steps: [num('Throughput for the month', '$', FIN.free.T, S.free.th + ' x ' + FIN.tMean + ' x 22 = ' + Math.round(FIN.free.T), 'T = units sold x (price - TVC).', 50),
      num('Net profit for the month', '$', FIN.free.NP, Math.round(FIN.free.T) + ' - ' + FIN.free.OE + ' = ' + Math.round(FIN.free.NP), 'NP = T - OE.', 50),
      num('Annual ROI (net profit x 12 / investment)', '%', FIN.free.roiYear, Math.round(FIN.free.NP) + ' x 12 / ' + Math.round(FIN.free.I) + ' = ' + r1(FIN.free.roiYear) + '%', 'ROI = (T - OE) / I.', 0.2),
      choice('Which cost is not part of TVC here?', [['Weld operators\u2019 wages on fixed shifts', 1, ''], ['Steel plate', 0, ''], ['Weld wire', 0, '']], 'Fixed-shift wages are operating expense.')] });

  /* 14. Throughput per constraint minute */
  var tpc = [['Structural frame', 410, 150, 10], ['Plate assembly', 290, 110, 7.8], ['Light bracket', 200, 60, 4]];
  def(14, { title: 'Calculate throughput per constraint minute', intro: 'The weld cells are the constraint. ' + tpc.map(function (x) { return x[0] + ': price $' + x[1] + ', TVC $' + x[2] + ', ' + x[3] + ' weld minutes'; }).join('; ') + '.',
    steps: tpc.map(function (x) { return num('TPCM of the ' + x[0].toLowerCase(), '$ a minute', (x[1] - x[2]) / x[3], '(' + x[1] + ' - ' + x[2] + ') / ' + x[3] + ' = ' + r2((x[1] - x[2]) / x[3]), 'TPCM = (price - TVC) / constraint minutes.', 0.02); }).concat([choice('In what order should demand be filled if only the weld cells limit sales?', [['Light bracket, structural frame, plate assembly', 1, ''], ['Structural frame, plate assembly, light bracket', 0, ''], ['Plate assembly, light bracket, structural frame', 0, '']], 'Highest TPCM first: $35.00, $26.00, $23.08.')]) });

  /* 15. Optimize product mix */
  var MR = JD.MIXREF;
  def(15, { title: 'Optimize product mix', intro: 'Four products share the weld cells (4,800 minutes a week) and Forming (2,400). Use the optimiser below if you want, then answer.',
    lead: function (host) { var d = el('details', { class: 'jd-vars' }, '<summary>Open the product mix game</summary>'); var gh = el('div'); d.appendChild(gh); host.appendChild(d); var once = false; d.addEventListener('toggle', function () { if (d.open && !once) { once = true; JD.tools.mix(gh, { game: true }); } }); },
    steps: [num('With only the weld cells limiting, what is the best weekly throughput?', '$', MR.best1.obj, 'Rank by weld TPCM: P4 400, P2 300, P3 141 = 36,000 + 66,000 + 25,380 = ' + MR.best1.obj, 'With one constraint the TPCM ranking is optimal.', 1),
      choice('Forming\u2019s 2,400 minutes are added. Is the weld ranking still feasible?', [['No: it needs about 3,295 Forming minutes', 1, ''], ['Yes', 0, ''], ['Only if P1 is dropped', 0, '']], 'P4 uses 3.5 Forming minutes a unit; filling it first overloads Forming.'),
      num('What is the best weekly throughput with both limits (integer quantities)?', '$', MR.best2.obj, 'Integer optimum: ' + MR.products.map(function (m, k) { return m.id + ' ' + MR.best2.x[k]; }).join(', ') + ' = ' + MR.best2.obj, 'Use an optimizer when two resources bind.', 1),
      choice('Why does ranking fail here?', [['The product that ranks first on welding uses the most Forming time per dollar', 1, ''], ['TPCM is calculated wrongly', 0, ''], ['Demand is unlimited', 0, '']], 'Ranking looks at one resource at a time.')] });

  /* 16. Compare local and global optimization */
  def(16, { title: 'Compare local and global optimization', intro: 'Mode H compares strategies on the same random numbers. Reference results: uncontrolled ' + S.free.th + ' a day with WIP ' + S.free.wip + '; local optimization (spending at four non-constraints) ' + S.local.th + ' with WIP ' + S.local.wip + '; exploitation and DBR ' + S.x3dbr.th + ' with WIP ' + S.x3dbr.wip + '.',
    lead: function (host) { host.appendChild(el('p', null, '<a class="btn btn-ghost" href="#/sim/H">Open Mode H (Compare Strategies)</a>')); },
    steps: [choice('What did local optimization do to throughput?', [['Almost nothing', 1, ''], ['Raised it by about 20%', 0, ''], ['Lowered it sharply', 0, '']], 'The four changes were at non-constraints.'),
      num('How much money did the local strategy invest?', '$', TOC.actionById('n1').invest + TOC.actionById('n2').invest + TOC.actionById('n3').invest + TOC.actionById('n4').invest, '18,000 + 25,000 + 160,000 + 60,000 = 263,000', 'Sum of the investments for n1 to n4.', 1),
      choice('Which strategy raised throughput and cut WIP?', [['Exploitation of the weld cells with DBR', 1, ''], ['Local optimization', 0, ''], ['Uncontrolled release', 0, '']], 'Exploit the constraint and subordinate release to it.'),
      choice('Why can every station running at high utilization be a bad sign?', [['Non-constraints at high utilization usually mean overproduction and WIP', 1, ''], ['Utilization is always bad', 0, ''], ['It means the plant is short of work', 0, '']], 'High utilization is good only at the constraint.')] });

  /* 17. Construct a Current Reality Tree */
  def(17, { title: 'Construct a Current Reality Tree', intro: 'Use the example tree and then build your own in the studio. The steps check that you can read and test the logic.',
    lead: function (host) { var f = el('figure', { class: 'fig' }); f.innerHTML = JD.tp.example('crt'); host.appendChild(f); host.appendChild(el('p', null, '<a class="btn btn-ghost" href="#/tool/tp">Open the Thinking Processes studio</a>')); },
    steps: [choice('Which statements are undesirable effects in the example?', [['Customers receive orders late', 1, ''], ['Supervisors expedite every day', 1, ''], ['Release is driven by the calendar, not by the weld cells', 0, 'A root cause.'], ['Work piles up in front of welding', 0, 'An intermediate effect.']], 'UDEs are at the top of the tree.', true),
      choice('What does the ellipse joining two arrows into \u201cwork piles up in front of welding\u201d mean?', [['Both causes are needed together', 1, ''], ['Either cause alone is enough', 0, ''], ['The causes conflict', 0, '']], 'An AND connector.'),
      choice('Which test asks whether something else could cause the same effect?', [['Additional cause', 1, ''], ['Clarity', 0, ''], ['Tautology', 0, '']], 'One of the categories of legitimate reservation.'),
      choice('Which is a core problem in the example?', [['Each area is judged on its own utilization', 1, ''], ['Lead times are long and hard to predict', 0, ''], ['Urgent orders are hidden in the pile', 0, '']], 'Root causes at the bottom that explain several UDEs are candidate core problems.')] });

  /* 18. Resolve an Evaporating Cloud */
  def(18, { title: 'Resolve an Evaporating Cloud', intro: 'Production wants large batches at Forming to keep unit cost low; planning wants small batches to keep lead time short. Forming is not the constraint.',
    lead: function (host) { var f = el('figure', { class: 'fig' }); f.innerHTML = JD.tp.example('ec'); host.appendChild(f); },
    steps: [choice('Which box is the shared objective A?', [['Run the steel cell profitably', 1, ''], ['Run large batches at Forming', 0, ''], ['Keep the cost of each part low', 0, '']], 'A is what both sides want.'),
      choice('Which statement is a want (D or E)?', [['Run small batches at Forming', 1, ''], ['Deliver what customers ordered on time', 0, 'A need.'], ['Run the steel cell profitably', 0, 'The objective.']], 'Wants are the conflicting actions.'),
      choice('Which assumption is invalid here?', [['Every changeover at Forming costs money we would otherwise save', 1, 'Forming has spare capacity; changeovers there use idle time.'], ['Late customers move their orders elsewhere', 0, ''], ['Unit cost drives profit', 0, 'Questionable, but not the most direct.']], 'Changeovers at a non-constraint cost spare time, not throughput.'),
      choice('Which injection breaks the cloud?', [['Use Forming\u2019s spare capacity for more changeovers and run smaller batches', 1, ''], ['Compromise on medium batches', 0, ''], ['Let the more senior side decide', 0, '']], 'An injection removes the reason for the conflict.')] });

  /* 19. Evaluate a Future Reality Tree */
  def(19, { title: 'Evaluate a Future Reality Tree', intro: 'Read the example FRT for pacing release by the weld cells, then evaluate it.',
    lead: function (host) { var f = el('figure', { class: 'fig' }); f.innerHTML = JD.tp.example('frt'); host.appendChild(f); },
    steps: [choice('Which statements are injections?', [['Release each order one buffer ahead of its weld slot', 1, ''], ['Judge areas on support to the weld schedule', 1, ''], ['Lead times are short and predictable', 0, 'A desirable effect.'], ['Orders ship on the promised date', 0, 'A desirable effect.']], 'Injections are the changes that start the tree.', true),
      choice('What is the negative branch?', [['Cutting operators stand idle part of the shift', 1, ''], ['Less cash is tied up in inventory', 0, ''], ['Queues in front of welding stay short', 0, '']], 'A new undesirable effect caused by an injection.'),
      choice('How is it trimmed?', [['Use cutting slack for maintenance and cross-training', 1, ''], ['Release more work to Cutting', 0, ''], ['Ignore it', 0, '']], 'Trim with an added injection that does not undo the solution.'),
      choice('What would make the tree insufficient?', [['A desirable effect reached by an arrow that a sceptic can say \u201cnot necessarily\u201d to', 1, ''], ['Having two injections', 0, ''], ['Including a negative branch', 0, '']], 'Each arrow must be sufficient, alone or with an AND.')] });

  /* 20. Develop a constraint improvement plan */
  def(20, { title: 'Develop a constraint improvement plan', intro: 'Build a short plan for the steel cell with the management studio, then answer.',
    lead: function (host) { var d = el('details', { class: 'jd-vars' }, '<summary>Open the management studio</summary>'); var gh = el('div'); d.appendChild(gh); host.appendChild(d); var once = false; d.addEventListener('toggle', function () { if (d.open && !once) { once = true; JD.tools.mgmt(gh); } }); },
    steps: [choice('Which initiatives belong in the first wave?', [['Staged repair kits at the weld cells', 1, ''], ['Pre-staged weld fixtures', 1, ''], ['Release paced by the weld schedule', 1, ''], ['Third weld cell', 0, 'Elevation comes after exploit and subordinate.'], ['Faster saw blades', 0, 'Non-constraint.']], 'Exploit and subordinate first.', true),
      num('The three exploitation changes x2, x3 and x4 cost $4,000 once and add $260 a day of OE. The model gives ' + S.x3dbr.th + ' good units a day instead of ' + S.dbr.th + '. What is the net gain a day?', '$ a day', (S.x3dbr.th - S.dbr.th) * tMean - 260, '(' + S.x3dbr.th + ' - ' + S.dbr.th + ') x ' + tMean + ' - 260 = ' + Math.round((S.x3dbr.th - S.dbr.th) * tMean - 260), 'Net gain = \u0394T - \u0394OE.', 5),
      choice('How should results be validated?', [['Compare measured throughput and OE before and after, at similar demand, and report uncertainty', 1, ''], ['Report the model estimate as savings', 0, ''], ['Count the actions completed', 0, '']], 'Estimates are not savings until measured.'),
      choice('Which follow-up belongs in the plan?', [['A check of where the constraint is after the changes', 1, ''], ['Higher utilization targets for Cutting', 0, ''], ['Removing the buffer once output rises', 0, '']], 'Step 5 belongs in every plan.')] });
})(typeof window !== 'undefined' ? window : globalThis);
