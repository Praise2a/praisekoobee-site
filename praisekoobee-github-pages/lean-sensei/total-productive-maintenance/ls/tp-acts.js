/* The 20 interactive activities. Each has instructions, controls (choices, numeric inputs and, where it helps, a tool or a live view),
   feedback with the working, and a score; 80% or better records it on the dashboard. Numeric answers are computed with the tested
   functions in tp-core.js and checked by tests/content.test.js. Example data is illustrative. */
(function (g) {
  var JD = g.JD = g.JD || {}, T = JD.tpm, S = JD.SIMREF;
  var A = JD.acts = { meta: {} }, CU = JD.customActs = {};
  var r1 = function (x) { return T.r(x, 1); }, r2 = function (x) { return T.r(x, 2); };
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function el(tag, attrs, html) { var e = document.createElement(tag); if (attrs) Object.keys(attrs).forEach(function (k) { e.setAttribute(k, attrs[k]); }); if (html != null) e.innerHTML = html; return e; }
  var uidN = 0; function uid(p) { return (p || 'ta') + (++uidN) + Date.now().toString(36); }
  function toolLead(name, label) { return function (host) { var d = el('details', { class: 'jd-vars' }, '<summary>' + esc(label) + '</summary>'); var gh = el('div'); d.appendChild(gh); host.appendChild(d); var once = false; d.addEventListener('toggle', function () { if (d.open && !once) { once = true; if (/^tpl:/.test(name)) JD.tools.editor(gh, name.slice(4)); else JD.tools[name](gh); } }); }; }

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
  function def(n, d) { A.meta[n] = d.title; A[n] = { title: d.title, intro: d.intro, steps: d.steps.map(function (s) { return s.type === 'num' ? { q: s.q, opts: [[String(r2(s.ans)), 1, s.work]], exp: s.exp } : s; }) }; CU[n] = function () { return runner(n, d); }; }

  var W = T.refWeek(), R = T.REF;
  function lead(html) { return function (host) { host.innerHTML = html; }; }
  var money = function (x) { return (x < 0 ? '-$' : '$') + Math.abs(Math.round(x)).toLocaleString('en-CA'); };

  /* 1. Identify TPM principles */
  def(1, { title: 'Identify TPM principles', intro: 'Six short scenarios from a steel plant. Choose the best answer for each.',
    steps: [choice('A press brake operator hears a new knocking sound but the machine still bends parts within tolerance. What does TPM expect?', [['Report and tag it now, while the problem is small', 1, 'Early detection of abnormalities is central to TPM.'], ['Keep running until it fails, then call maintenance', 0, 'That is reactive maintenance.'], ['Open the guard and look for the cause', 0, 'Work inside guards is not an operator task and needs isolation.']], 'Small abnormalities become breakdowns if ignored.'),
      choice('Which approach fits a non-critical office extraction fan with a spare in stores?', [['Deliberate run to failure', 1, 'Low consequence, evident failure, quick swap.'], ['Monthly vibration analysis', 0, 'Cost exceeds the value.'], ['Weekly preventive replacement', 0, 'Wasteful.']], 'Strategy follows consequence.'),
      choice('Dust builds up on a motor\u2019s cooling fins each week. Which TPM idea does this illustrate?', [['Forced deterioration from a missing basic condition (cleanliness)', 1, ''], ['Natural wear-out', 0, ''], ['A design limit', 0, '']], 'Missing cleanliness, lubrication or tightness speeds up deterioration.'),
      choice('A plant writes "zero breakdowns this quarter" as a guaranteed target. What is the problem?', [['Zero is an aspiration; a guaranteed zero invites hiding breakdowns', 1, ''], ['Zero is too easy', 0, ''], ['There is no problem', 0, '']], 'Use zero as direction and dated, realistic targets to manage.'),
      choice('Which pillar addresses a new saw whose lube points can only be reached by removing guards?', [['Early equipment management', 1, 'Design out the weakness before purchase.'], ['Office TPM', 0, ''], ['Quality maintenance', 0, '']], 'EEM feeds maintenance prevention information into design.'),
      choice('Which statements are TPM principles? Select all that apply.', [['Everyone from top management to operators takes part', 1, ''], ['Maintenance is chosen for each failure mode over the equipment\u2019s life', 1, ''], ['Operators may do any maintenance task they feel able to do', 0, 'Only trained, authorized tasks.'], ['Small groups improve equipment continuously', 1, '']], 'Total participation, a lifetime maintenance system and small-group improvement are Nakajima\u2019s core points.', true)] });

  /* 2. Identify the eight pillars */
  def(2, { title: 'Identify the eight pillars', intro: 'For each problem, choose the pillar that leads the response, the method, and who is involved.',
    steps: [choice('Burrs on cut tubes rise as the saw blade wears. Which pillar leads?', [['Quality maintenance', 1, 'Control the equipment condition that causes the defect.'], ['Office TPM', 0, ''], ['Safety, health and environment', 0, '']], 'Defects caused by equipment conditions are quality maintenance.'),
      choice('Repairs wait because stores records are wrong. Which pillar?', [['Office TPM', 1, ''], ['Autonomous maintenance', 0, ''], ['Focused improvement on the saw', 0, '']], 'Administrative processes are office TPM.'),
      choice('Only one technician can repair the hydraulics. Which pillar?', [['Education and training', 1, ''], ['Planned maintenance', 0, ''], ['Early equipment management', 0, '']], 'A skills gap needs a training plan.'),
      choice('Saw jams cost an hour every shift for two years. Which pillar and method?', [['Focused improvement, with a cross-functional team and loss analysis', 1, ''], ['Autonomous maintenance step 7', 0, ''], ['Buy a new saw', 0, '']], 'Chronic losses need focused improvement.'),
      choice('Hydraulic leaks create a slip hazard. Which pillars are involved? Select all that apply.', [['Safety, health and environment', 1, ''], ['Autonomous maintenance (leak tagging)', 1, ''], ['Planned maintenance (hose replacement)', 1, ''], ['Office TPM', 0, '']], 'Many problems involve several pillars working together.', true),
      choice('What performance effect is expected from fixing the saw jams?', [['Performance (fewer minor stops) rises; OEE rises', 1, ''], ['Quality falls', 0, ''], ['Availability falls', 0, '']], 'Minor stops are a performance loss.')] });

  /* 3. Classify the Six Big Losses */
  var L3 = [['Gearbox bearing seizes; line down 5 hours', 'Equipment breakdown'], ['Roll change from 60 mm to 89 mm tube', 'Setup and adjustment'], ['Tube snags on a guide; cleared in 2 minutes', 'Minor stop'], ['Mill runs at 54 m/min against an ideal of 60', 'Reduced speed'], ['Tubes with burrs scrapped during steady running', 'Process defect'], ['Tubes scrapped while the weld settles after Monday start', 'Start-up loss']];
  var BIG = ['Equipment breakdown', 'Setup and adjustment', 'Minor stop', 'Reduced speed', 'Process defect', 'Start-up loss'];
  def(3, { title: 'Classify the Six Big Losses', intro: 'Classify each event from a tube mill log into one of the Six Big Losses.',
    steps: L3.map(function (x) { return choice(x[0], BIG.map(function (b) { return [b, b === x[1], '']; }), x[0] + ' is ' + x[1].toLowerCase() + '.'); }) });

  /* 4. Calculate OEE */
  def(4, { title: 'Calculate OEE', intro: 'Tube Mill 1, one week (illustrative).', lead: lead('<p>Planned production time ' + W.ppt + ' min; breakdowns ' + R.breakdown + ' min; setups ' + R.setup + ' min; ideal cycle time ' + R.ict + ' min a tube; total ' + R.total + ' tubes; rejects ' + (R.scrapRun + R.scrapStart) + '.</p>'),
    steps: [num('Availability?', '%', W.oee.A, '(' + W.ppt + ' \u2212 ' + W.down + ') / ' + W.ppt + ' = ' + r2(W.oee.A) + '%', 'Operating time over planned production time.', 0.1),
      num('Performance?', '%', W.oee.P, R.ict + ' \u00d7 ' + R.total + ' / ' + W.op + ' = ' + r2(W.oee.P) + '%', 'Ideal time for the total count over operating time.', 0.1),
      num('Quality?', '%', W.oee.Q, W.good + ' / ' + R.total + ' = ' + r2(W.oee.Q) + '%', 'Good over total.', 0.1),
      num('OEE?', '%', W.oee.OEE, r2(W.oee.A) + '% \u00d7 ' + r2(W.oee.P) + '% \u00d7 ' + r2(W.oee.Q) + '% = ' + r2(W.oee.OEE) + '%', 'Product of the three factors.', 0.15),
      choice('Which factor is the largest loss?', [['Performance', W.oee.P < W.oee.A, ''], ['Availability', W.oee.A < W.oee.P, ''], ['Quality', 0, '']], 'The lowest factor holds the largest loss here.')] });

  /* 5. Calculate MTBF */
  var opH = 1820, nF5 = 14;
  def(5, { title: 'Calculate MTBF', intro: 'A stand bearing assembly ran ' + opH + ' operating hours in a quarter with ' + nF5 + ' functional failures (illustrative). The calendar had 2,184 hours.',
    steps: [num('MTBF in operating hours?', 'h', T.mtbf(opH, nF5), opH + ' / ' + nF5 + ' = ' + r2(opH / nF5), 'Use operating time, not calendar time.', 0.1),
      num('What MTBF would wrongly result from calendar time?', 'h', 2184 / nF5, '2,184 / ' + nF5 + ' = ' + r2(2184 / nF5), 'Calendar time inflates MTBF.', 0.1),
      num('Failure rate per 1,000 operating hours?', 'per 1,000 h', nF5 / opH * 1000, nF5 + ' / ' + opH + ' \u00d7 1,000 = ' + r2(nF5 / opH * 1000), 'Failures over exposure.', 0.05),
      choice('The bearings show a rising failure rate with age. What does MTBF hide?', [['The wear-out pattern: risk rises with age, so an average misleads about when failures happen', 1, ''], ['Nothing', 0, ''], ['The cost of each failure', 0, 'Cost is not what MTBF is for.']], 'Use a life distribution for wear-out parts.')] });

  /* 6. Calculate MTTR */
  var seg = [6, 18, 12, 25, 40, 55, 10];
  def(6, { title: 'Calculate MTTR', intro: 'One repair, by segment (minutes): reported 6, travel 18, isolation 12, diagnosis 25, waiting for part 40, repair 55, test and hand back 10.',
    steps: [num('Time to restore (stop to hand-back), minutes?', 'min', 166, '6 + 18 + 12 + 25 + 40 + 55 + 10 = 166', 'All segments count.', 0.5),
      num('Active repair time (isolation, diagnosis, repair, test), minutes?', 'min', 102, '12 + 25 + 55 + 10 = 102', 'Excludes reporting, travel and waiting.', 0.5),
      num('Five repairs took 166, 120, 90, 240 and 74 minutes to restore. MTTR in hours?', 'h', (166 + 120 + 90 + 240 + 74) / 5 / 60, '690 / 5 = 138 min = 2.3 h', 'Total repair time over number of repairs.', 0.02),
      choice('Which change cuts the waiting part of MTTR most?', [['Kitting critical spares at the line', 1, ''], ['Faster technicians', 0, ''], ['More detailed reports', 0, '']], 'Waiting is organizational.')] });

  /* 7. Identify equipment abnormalities */
  def(7, { title: 'Identify equipment abnormalities', intro: 'An operator\u2019s notes from cleaning the hydraulic unit and the saw. Decide which are abnormal.',
    steps: [choice('Which findings are abnormalities? Select all that apply.', [['Oil film under a hose fitting', 1, 'Leak.'], ['Pressure needle in the green band', 0, 'Normal.'], ['Match mark on a guard bolt out of line', 1, 'Looseness.'], ['Lube reservoir above minimum', 0, 'Normal.'], ['Thick dust on motor fins', 1, 'Contamination.'], ['Missing lubricant label', 1, 'Visual abnormality.']], 'Leaks, looseness, contamination and missing labels are abnormalities.', true),
      choice('A gauge has no green band. Why does this matter?', [['Nobody can see at a glance whether the reading is normal', 1, ''], ['It does not', 0, ''], ['Gauges must be replaced yearly', 0, '']], 'Make normal visible.'),
      choice('What should the operator do with the hose leak?', [['Tag it, notify maintenance and keep clear; follow site rules on stopping', 1, ''], ['Tighten it while pressurized', 0, 'Unsafe: stored energy.'], ['Ignore it', 0, '']], 'Escalate specialist work.')] });

  /* 8. Conduct an autonomous maintenance inspection */
  def(8, { title: 'Conduct an autonomous maintenance inspection', intro: 'Walk through an AM inspection of Tube Mill 2. You can open the simulator\u2019s inspection mode (Level 7, mode B) for the same line in 3D.',
    steps: [choice('Before cleaning the saw table, what must happen?', [['Stop and isolate the saw as the AM standard and site lockout procedure require', 1, ''], ['Nothing; cleaning is safe', 0, ''], ['Remove the guard', 0, '']], 'Isolation first.'),
      choice('Which tasks are typically within an operator\u2019s authorized AM standard? Select all that apply.', [['Wipe and inspect the gearbox exterior', 1, ''], ['Top up the lube reservoir with the approved grease', 1, ''], ['Adjust the hydraulic relief valve', 0, 'Protective device: specialist only.'], ['Grease the motor bearings', 0, 'Not on this line\u2019s standard; over-greasing harms motors.'], ['Check fastener match marks', 1, '']], 'Only listed, trained tasks.', true),
      choice('The distributor cycle pin does not move in two minutes. Action?', [['Tag and notify maintenance as priority 1', 1, 'Stand bearings will starve.'], ['Wait for the next shift', 0, ''], ['Hit the block with a hammer', 0, '']], 'Follow the escalation rule.'),
      choice('Which record is most useful from the inspection?', [['What was found, where, and what was done', 1, ''], ['A tick in every box', 0, ''], ['Nothing', 0, '']], 'Record exceptions.'),
      choice('Which item belongs in the audit of this AM area?', [['Tags closed and verified on time', 1, ''], ['Number of cloths used', 0, ''], ['Operators\u2019 lunch times', 0, '']], 'Audit equipment condition, standards and closure.')] });

  /* 9. Create an inspection checklist */
  def(9, { title: 'Create an inspection checklist', intro: 'Build a checklist line for the hydraulic unit. Open the Autonomous Maintenance Checklist template to draft your own.', lead: toolLead('tpl:amcheck', 'Open the checklist template'),
    steps: [choice('Which line is a well-written check?', [['Pressure gauge: look; each shift; normal 140 to 160 bar (green band); amber: notify; red: stop per site rule and notify', 1, ''], ['Check hydraulics', 0, 'No method, normal or action.'], ['Make sure pressure is OK', 0, 'No limit.']], 'Point, method, frequency, normal, abnormal, escalation.'),
      choice('Total checks take 25 minutes; the shift allows 15. What should you do?', [['Shorten by removing sources and improving access, or move some checks to maintenance routes', 1, ''], ['Keep 25 minutes and hope', 0, ''], ['Drop the hardest checks', 0, '']], 'A standard that does not fit is not kept.'),
      choice('Which checks are appropriate for operators? Select all that apply.', [['Oil level in the sight glass', 1, ''], ['Filter differential pressure indicator', 1, ''], ['Accumulator pre-charge pressure', 0, 'Specialist task with stored energy.'], ['Hose condition by sight', 1, '']], 'Visual checks from safe positions.', true)] });

  /* 10. Develop a preventive maintenance schedule */
  var jobs = [{ t: 'Gearbox oil change', hours: 3, people: 1 }, { t: 'Hydraulic filter', hours: 1.5, people: 1 }, { t: 'Saw belt change', hours: 2, people: 2 }, { t: 'Saw blade bearing', hours: 4, people: 2 }, { t: 'Lube distributor clean', hours: 2, people: 1 }];
  var wl = T.windowLoad(jobs, 4, 8);
  def(10, { title: 'Develop a preventive maintenance schedule', intro: 'Fit jobs into the Saturday window: 8 hours, crew of 4. Jobs: gearbox oil change 3 h \u00d7 1; hydraulic filter 1.5 h \u00d7 1; saw belt 2 h \u00d7 2; saw blade bearing 4 h \u00d7 2; lube distributor 2 h \u00d7 1.',
    steps: [num('Crew hours needed?', 'h', wl.need, '3 + 1.5 + 4 + 8 + 2 = ' + wl.need, 'Hours \u00d7 people for each job.', 0.05),
      num('Window load as a percentage of crew hours?', '%', wl.load, wl.need + ' / 32 = ' + r1(wl.load) + '%', 'Need over have.', 0.2),
      choice('A planned corrective job of 16 crew hours is found on the vibration route. Does it fit too?', [['No: 18.5 + 16 = 34.5 crew hours exceeds 32; defer the lowest-priority PM or plan a short stop', 1, ''], ['Yes', 0, ''], ['Cancel the PM', 0, '']], 'Prioritize by criticality.'),
      choice('A belt has a life of about 900 running hours with a rising failure rate. Which interval is sensible?', [['Below the typical life, adjusted from findings (for example every 13 weeks at 50 running hours a week)', 1, ''], ['Every week', 0, 'Wastes good belts.'], ['Never', 0, '']], 'Wear-out parts suit time-based replacement before most failures occur.')] });

  /* 11. Evaluate maintenance strategies */
  def(11, { title: 'Evaluate maintenance strategies', intro: 'Use the simulator\u2019s strategy results (lesson 7.7, 13 weeks, illustrative).', lead: lead('<p>OEE: reactive ' + S.reactive.OEE + '%, preventive ' + S.preventive.OEE + '%, predictive ' + S.predictive.OEE + '%, condition-based ' + S.condition.OEE + '%, TPM ' + S.tpm.OEE + '%. Breakdowns: ' + S.reactive.failures + ', ' + S.preventive.failures + ', ' + S.predictive.failures + ', ' + S.condition.failures + ', ' + S.tpm.failures + '. Cost: ' + money(S.reactive.cost) + ', ' + money(S.preventive.cost) + ', ' + money(S.predictive.cost) + ', ' + money(S.condition.cost) + ', ' + money(S.tpm.cost) + '.</p>'),
    steps: [choice('Which strategy cuts breakdowns most, and why?', [['TPM: operator care removes the forced deterioration that starts most defects', 1, ''], ['Predictive: it detects defects', 0, 'Detection does not stop defects starting.'], ['Preventive: replaces parts', 0, 'Does nothing for random failures.']], 'Prevention lowers the number of failures.'),
      choice('Which has the lowest maintenance cost in the model?', [['Condition-based', 1, ''], ['TPM', 0, ''], ['Reactive', 0, '']], 'Online sensors catch defects early on critical assets at low cost.'),
      num('How many more good tubes does TPM make than reactive in 13 weeks?', 'tubes', S.tpm.good - S.reactive.good, S.tpm.good + ' \u2212 ' + S.reactive.good, 'Difference in good output.', 200),
      choice('Why might the model overstate TPM\u2019s advantage on another line?', [['Its assumption that forced deterioration drives many failures may not hold there', 1, ''], ['It does not', 0, ''], ['TPM always wins', 0, '']], 'Results depend on the assumptions.')] });

  /* 12. Analyze failure history */
  def(12, { title: 'Analyze failure history', intro: 'Stand bearing history on Tube Mill 2 (illustrative): 6 seizures in 26 weeks; teardown shows dry raceways in 5; distributor found blocked twice; reservoir refilled from an open tub; AM tag on the missing lid open for 5 weeks.',
    steps: [choice('What is the best problem statement?', [['Stand bearings seized 6 times in 26 weeks, stopping the mill an average of 5.5 hours each', 1, ''], ['Bad bearings', 0, ''], ['Maintenance is poor', 0, '']], 'What, where, how often, consequence: no cause.'),
      choice('Which hypothesis does the evidence support best?', [['Lubricant starvation from grit-blocked distributors', 1, ''], ['Bearing fatigue from age', 0, 'Dry raceways do not fit.'], ['Overload from heavier gauges', 0, 'No evidence.']], 'Fit all the facts.'),
      choice('Which countermeasures address the latent cause? Select all that apply.', [['A refill standard through a filter cart', 1, ''], ['Distributor cycle alarm', 1, ''], ['More spare bearings', 0, 'Treats the effect.'], ['Closing old AM tags within an agreed time', 1, '']], 'Change the system.', true),
      num('After the changes, 13 weeks pass with no seizures. At the old rate, how many were expected?', 'seizures', 13 * 6 / 26, '13 \u00d7 6/26 = 3', 'Expected count gives the evidence weight.', 0.05)] });

  /* 13. Build a downtime Pareto */
  var PD = [['Saw jams', 1530], ['Stand bearings', 1960], ['Conveyor', 610], ['Gearbox', 1180], ['Motor', 380], ['Hydraulics', 960]];
  var sorted = PD.slice().sort(function (a, b) { return b[1] - a[1]; }), tot = PD.reduce(function (a, x) { return a + x[1]; }, 0);
  CU[13] = function () {
    var box = el('div', { class: 'calcx jd-calc jd-act', role: 'group', 'aria-labelledby': 'act13' });
    box.innerHTML = '<h4 id="act13">Activity 13 \u00b7 Build a downtime Pareto chart</h4><p class="cx-sub">Rank the causes from largest to smallest with the position menus (a keyboard-friendly alternative to dragging), then check. Minutes a month, illustrative: ' + PD.map(function (x) { return esc(x[0]) + ' ' + x[1]; }).join(', ') + '.</p>';
    var rows = el('div'); PD.forEach(function (x, i) { var u = uid('pr'); rows.appendChild(el('div', { class: 'cx-f' }, '<label for="' + u + '">' + esc(x[0]) + ' (' + x[1] + ' min)</label><select id="' + u + '" data-i="' + i + '"><option value="">Rank</option>' + PD.map(function (_, k) { return '<option value="' + (k + 1) + '">' + (k + 1) + '</option>'; }).join('') + '</select>')); });
    box.appendChild(rows); var b = el('button', { type: 'button', class: 'jd-btn solid' }, 'Check my Pareto'), out = el('div', { role: 'status', 'aria-live': 'polite' }); box.appendChild(b); box.appendChild(out);
    b.onclick = function () {
      var rank = {}, ok = 0, bad = false; rows.querySelectorAll('select').forEach(function (s) { var v = +s.value; if (!v) bad = true; rank[s.dataset.i] = v; });
      if (bad) { out.innerHTML = '<p class="jd-fb bad">Give every cause a rank.</p>'; return; }
      PD.forEach(function (x, i) { if (sorted.indexOf(x) + 1 === rank[i]) ok++; });
      var pct = Math.round(ok / PD.length * 100); if (pct >= 80) JD.store.markActivity(13);
      var cum = 0; out.innerHTML = '<p class="jd-fb ' + (pct >= 80 ? 'ok' : 'bad') + '">' + ok + ' of ' + PD.length + ' ranks correct (' + pct + '%).' + (pct >= 80 ? ' Activity complete and recorded on your dashboard.' : ' Below 80%: rank by minutes, largest first.') + '</p>' + JD.viz.pareto(sorted, { title: 'Downtime by cause (min)' }) + '<p>Cumulative: ' + sorted.map(function (x) { cum += x[1]; return esc(x[0]) + ' ' + r1(cum / tot * 100) + '%'; }).join(', ') + '. The top three account for ' + r1((sorted[0][1] + sorted[1][1] + sorted[2][1]) / tot * 100) + '% of the total.</p>';
    };
    return box;
  };
  A.meta[13] = 'Build a downtime Pareto chart'; A[13] = { title: A.meta[13], intro: 'Rank causes by minutes.', steps: [] };

  /* 14. Perform root cause failure analysis */
  def(14, { title: 'Perform root cause failure analysis', intro: 'The hydraulic pump on Tube Mill 2 failed after 14 months against an expected life of several years (illustrative). Oil ISO code 22/20/17 against a target of 17/15/12; breather open to the bay; return filter in bypass; oil topped up from an open drum.',
    steps: [choice('What is the physical cause?', [['Abrasive wear from particle contamination', 1, ''], ['Manufacturing defect', 0, 'No evidence.'], ['Overspeed', 0, '']], 'Evidence points to contamination.'),
      choice('What is the human cause?', [['Topping up from an open drum without filtration', 1, ''], ['The operator ran the pump', 0, ''], ['The pump was bought cheaply', 0, '']], 'What people did that let it happen.'),
      choice('What are the latent causes? Select all that apply.', [['No cleanliness target or oil analysis', 1, ''], ['Filter changed on calendar, not differential pressure', 1, ''], ['Open breather accepted', 1, ''], ['Bad luck', 0, '']], 'System conditions that allowed it.', true),
      choice('Which conclusion would the studio NOT credit?', [['"The pump was poor quality" without any evidence from teardown', 1, 'Unsupported conclusion.'], ['Contamination wore the pump', 0, ''], ['The filter bypassed', 0, '']], 'Only supported conclusions count.'),
      choice('Which countermeasure is NOT permitted?', [['Raise the relief valve setting to keep pressure up as the pump wears', 1, 'Hides the symptom and removes protection.'], ['Kidney-loop filtration', 0, ''], ['Sealed breather', 0, '']], 'Never defeat a protective device.')] });

  /* 15. Equipment criticality analysis */
  var cg = T.criticality({ safety: 2, env: 2, production: 5, quality: 2, cost: 5, likelihood: 4 }), cc = T.criticality({ safety: 1, env: 1, production: 2, quality: 1, cost: 2, likelihood: 2 }), cs = T.criticality({ safety: 4, env: 1, production: 2, quality: 1, cost: 2, likelihood: 1 });
  def(15, { title: 'Conduct equipment criticality analysis', intro: 'Weights: safety 3, environment 2, production 3, quality 2, repair cost 1. Consequence = weighted average; score = consequence \u00d7 likelihood. Class A if safety or environment is 4 or 5, or score 12 or more; B if 6 or more.', lead: toolLead('crit', 'Open the criticality tool'),
    steps: [num('Drive gearbox: safety 2, environment 2, production 5, quality 2, cost 5, likelihood 4. Score?', 'score', cg.score, 'consequence ' + r2(cg.consequence) + ' \u00d7 4 = ' + r2(cg.score), 'Weighted consequence times likelihood.', 0.05),
      choice('Its class?', [['A', cg.cls === 'A', ''], ['B', cg.cls === 'B', ''], ['C', cg.cls === 'C', '']], 'Score ' + r2(cg.score) + '.'),
      num('Coolant pump: safety 1, environment 1, production 2, quality 1, cost 2, likelihood 2. Score?', 'score', cc.score, 'consequence ' + r2(cc.consequence) + ' \u00d7 2 = ' + r2(cc.score), '', 0.05),
      choice('A guard interlock: safety 4, others low, likelihood 1. Class?', [['A', cs.cls === 'A', 'Safety 4 or more forces class A.'], ['B', cs.cls === 'B', ''], ['C', cs.cls === 'C', '']], 'High safety consequence is never averaged away.')] });

  /* 16. Evaluate maintenance costs */
  var mc = T.maintCost({ labourHours: 320, rate: 85, overtimeHours: 90, parts: 18400, contractors: 6200, other: 1100 });
  def(16, { title: 'Evaluate maintenance costs', intro: 'A month on Tube Mill 2 (illustrative): 320 technician hours at $85, of which 90 were overtime at a 50% premium; parts $18,400; contractors $6,200; other $1,100; good output 41,000 tubes.',
    steps: [num('Labour cost including overtime premium?', '$', mc.labour, '320 \u00d7 85 + 90 \u00d7 85 \u00d7 0.5 = ' + Math.round(mc.labour), 'Base hours plus premium.', 1),
      num('Total maintenance cost?', '$', mc.total, Math.round(mc.labour) + ' + 18,400 + 6,200 + 1,100 = ' + Math.round(mc.total), '', 1),
      num('Maintenance cost per good tube?', '$', mc.total / 41000, Math.round(mc.total) + ' / 41,000 = ' + r2(mc.total / 41000), '', 0.01),
      choice('Maintenance cost falls 20% next month but breakdowns double. What happened?', [['Preventive work was probably cut; cost moved into downtime and future repairs', 1, ''], ['Maintenance improved', 0, ''], ['Nothing important', 0, '']], 'Read cost with reliability.')] });

  /* 17. Develop a focused improvement plan */
  def(17, { title: 'Develop a focused improvement plan', intro: 'Plan a focused improvement project on runout guide jams. Open the Focused Improvement Charter template to write your own.', lead: toolLead('tpl:ficharter', 'Open the focused improvement charter'),
    steps: [choice('Which is the best project goal?', [['Cut runout jams from 1.3 to 0.6 an hour within 12 weeks, measured by the line controller', 1, ''], ['Fix the jams', 0, ''], ['Improve the conveyor', 0, '']], 'Specific, measured, dated.'),
      choice('Who belongs on the team? Select all that apply.', [['An operator from each shift', 1, ''], ['A maintenance technician', 1, ''], ['A process engineer', 1, ''], ['Only the manager', 0, '']], 'Cross-functional.', true),
      choice('What comes first after the charter?', [['Measure the baseline and map where jams occur', 1, ''], ['Buy new guides', 0, ''], ['Write the standard', 0, '']], 'Data before solutions.'),
      choice('How will you know the project worked?', [['Jam rate below target for several weeks with no rise in other losses', 1, ''], ['The team says so', 0, ''], ['The guides are new', 0, '']], 'Validate with data.')] });

  /* 18. Create a TPM skills matrix */
  var M = [[3, 2, 1, 3], [2, 3, 3, 1], [1, 1, 2, 2], [3, 1, 0, 2]], sc = T.skillsCover(M, 2);
  def(18, { title: 'Create a TPM skills matrix', intro: 'Four technicians against four skills (0 none, 1 learning, 2 with help, 3 alone, 4 can teach). Skills: alignment, hydraulics, vibration analysis, electrical isolation. Rows: A 3,2,1,3; B 2,3,3,1; C 1,1,2,2; D 3,1,0,2. Target: at least 2 people at level 3 per skill.', lead: toolLead('skills', 'Open the skills matrix tool'),
    steps: [num('How many people are at level 3 or above in hydraulics?', 'people', sc[1].qualified, 'Only B', 'Count of 3s and 4s.', 0),
      choice('Which skills are below target? Select all that apply.', [['Alignment', sc[0].gap > 0, sc[0].qualified + ' qualified'], ['Hydraulics', sc[1].gap > 0, sc[1].qualified + ' qualified'], ['Vibration analysis', sc[2].gap > 0, sc[2].qualified + ' qualified'], ['Electrical isolation', sc[3].gap > 0, sc[3].qualified + ' qualified']], 'Any skill with fewer than 2 at level 3 is a gap.', true),
      choice('Who is the best trainee for vibration analysis?', [['C (already at 2)', 1, ''], ['D (0)', 0, ''], ['A (1)', 0, '']], 'Build on existing skill for speed.')] });

  /* 19. Conduct a TPM audit */
  def(19, { title: 'Conduct a TPM audit', intro: 'Score an area with the audit tool, then answer. Pass rule used here: average of 3 or more, no criterion below 2, and no safety exception.', lead: toolLead('audit', 'Open the audit tool'),
    steps: [choice('Scores 4, 3, 3, 2, 4, 3 with no safety issue. Result?', [['Pass', 1, 'Average 3.2, nothing below 2.'], ['Fail', 0, '']], 'Apply the rule.'),
      choice('Scores 4, 4, 4, 4, 4, 4, but an operator was seen cleaning inside a guard without isolation. Result?', [['Fail', 1, 'A safety exception fails the audit regardless of score.'], ['Pass', 0, '']], 'Safety overrides scores.'),
      choice('What should the auditor leave with?', [['Agreed actions with owners and dates', 1, ''], ['A grade only', 0, ''], ['A list of people to blame', 0, '']], 'Audits coach.')] });

  /* 20. Develop a plant-wide TPM deployment plan */
  def(20, { title: 'Develop a plant-wide TPM deployment plan', intro: 'Use the TPM Deployment Planner above, then answer.', lead: toolLead('deploy', 'Open the deployment planner'),
    steps: [choice('Which is the best first step?', [['Choose a pilot linked to business goals and set a baseline', 1, ''], ['Launch all eight pillars plant-wide', 0, ''], ['Buy software', 0, '']], 'Pilot and baseline first.'),
      choice('Which belongs in the governance plan? Select all that apply.', [['A sponsor and a steering committee', 1, ''], ['Pillar owners', 1, ''], ['A fixed review rhythm', 1, ''], ['No measures, to avoid pressure', 0, '']], 'Governance gives direction and review.', true),
      choice('How should benefits be reported to finance?', [['Separate cash cost savings from capacity gains and count output only if sold', 1, ''], ['Report the most optimistic estimate', 0, ''], ['Do not report', 0, '']], 'Do not overstate benefits.'),
      choice('Which is the strongest sustainability measure?', [['Leader routines and audits that continue after the pilot team moves on', 1, ''], ['A launch event', 0, ''], ['A one-time training', 0, '']], 'Routines sustain.')] });
})(typeof window !== 'undefined' ? window : globalThis);
