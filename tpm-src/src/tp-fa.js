/* Total Productive Maintenance academy: failure investigation cases for the Failure Investigation Studio (Level 6) and simulator Mode E.
   All records are illustrative and internally consistent with the Tube Mill 2 model. Each countermeasure maps to a change in the model's
   decisions, so a learner's choice can be validated by running the model on the same seeds. No DOM. */
(function (g) {
  var JD = g.JD = g.JD || {}, T = JD.tpm = JD.tpm || {};
  function O(t, ok, why, patch) { return { t: t, ok: ok, why: why, patch: patch || null }; }
  T.FA = [
    { id: 'brg', title: 'Stand 4 bearing seizure', asset: 'BRG', target: ['b1', 'b2'], metric: 'bearing failures',
      event: 'Day 38, 02:40. The lower roll bearing on forming stand 4 seized. The mill stopped for 7.2 hours, including 2 hours for a damaged roll shaft. It is the third stand bearing failure in 13 weeks (illustrative).',
      evidence: {
        history: { head: ['Date', 'Asset', 'Event', 'Downtime h'], rows: [['Day 9', 'Stand 3 lower bearing', 'Seized, replaced', '5.8'], ['Day 22', 'Stand 4 upper bearing', 'Seized, replaced', '6.1'], ['Day 31', 'Conveyor roller 7', 'Seized, replaced', '1.3'], ['Day 38', 'Stand 4 lower bearing', 'Seized, roll shaft scored', '7.2']] },
        conditions: { head: ['Measure', 'Days 30 to 37', 'Normal'], rows: [['Mill load (motor current)', '610 to 640 A', 'up to 700 A'], ['Product', '60.3 mm x 3.2 mm, same as last quarter', 'n/a'], ['Line speed', '58 to 60 m/min', '60 m/min'], ['Bearing block temperature, stand 4 (fixed indicator)', '51 \u00b0C on days 30 to 36, 74 \u00b0C on day 37 at 22:00', 'below 65 \u00b0C']] },
        records: { head: ['Record', 'What it says'], rows: [['Lube reservoir refills', 'Refilled on day 1 and day 33; no entries in between. No one owns the task.'], ['Stores issue', 'Bearings issued were the specified part number for all three replacements.'], ['Work orders', 'Each repair: "replaced seized bearing". No cause recorded. No check of the lube supply.'], ['Distributor cycle indicator', 'No inspection record. Not on any checklist.']] },
        findings: { head: ['Finding at teardown', 'Detail'], rows: [['Rolling elements and races', 'Blue-brown heat discolouration, no grease in the bearing, no fatigue spalling'], ['Seals', 'Intact; no water, no mill scale inside'], ['Distributor block feeding stands 3 and 4', 'Blocked with hardened grease; cycle pin seized'], ['Fit and clearance', 'Shaft and housing fits within tolerance']] }
      },
      problem: [O('Stand bearings on Tube Mill 2 have seized three times in 13 weeks, stopping the mill for 19 hours; the latest was stand 4 lower on day 38.', true, 'Specific: what, where, how often and how much, with no cause assumed.'), O('Maintenance keeps fitting bad bearings.', false, 'This assumes a cause, and the stores record shows the right part was fitted.'), O('The mill is unreliable.', false, 'Too vague to investigate or to measure a result against.'), O('Operators run the mill too hard.', false, 'Blames people and assumes a cause the load data contradicts.')],
      hyps: [
        { h: 'Overload: the product or speed put too much load on the bearings.', truth: 'refuted', why: 'Motor current stayed under its normal ceiling and the product and speed were unchanged from last quarter.' },
        { h: 'Lubrication starvation from a blocked distributor and an empty reservoir.', truth: 'supported', why: 'No grease in the bearing, heat discolouration, a blocked distributor and a reservoir refilled only twice in 33 days all point the same way.' },
        { h: 'The wrong bearing was fitted.', truth: 'refuted', why: 'Stores issued the specified part number, and fits and clearances were within tolerance.' },
        { h: 'Contamination got in through damaged seals.', truth: 'refuted', why: 'Seals were intact and there was no water or scale inside.' },
        { h: 'The bearings simply wore out at the end of their life.', truth: 'refuted', why: 'There is no fatigue spalling, and three bearings of different ages failed within a month.' }],
      cause: [O('Grease supply to stands 3 and 4 stopped: the distributor block was blocked and the reservoir was not refilled, and nothing in place would show either condition.', true, 'Supported by teardown, records and the timing of the failures.'), O('The bearings were overloaded.', false, 'The load data refutes this.'), O('Poor bearing quality from the supplier.', false, 'No evidence: correct part, no manufacturing defect found.'), O('Operator error.', false, 'No evidence ties an operator action to the failure.')],
      cms: [
        O('Replace the seized bearing and the scored shaft, and restart.', false, 'Necessary to restart, but on its own it changes nothing: the next bearing on that line will starve too.', {}),
        O('Clear the distributor and fit a cycle indicator with an alarm and an inline filter.', true, 'Removes the hidden failure and makes the next blockage visible.', { fi: ['fi_lubealarm'] }),
        O('Put the reservoir level and the cycle pin on the operators\u2019 shift check, with clear limits, and refill as an approved operator task.', true, 'Restores a basic condition and gives early detection every shift.', { am: { lube: true, inspect: true, criteria: true, freq: 'shift', assets: ['LUB', 'BRG'] } }),
        O('Replace all stand bearings every 8 weeks.', false, 'Treats a lubrication problem with parts and labour. New bearings starve just as fast, and every replacement can introduce a fitting defect.', { pm: { pm_sbrg: 8 } }),
        O('Fit a larger bearing size.', false, 'There is no evidence of overload; a larger bearing without grease still seizes.', {}),
        O('Add a 4-weekly ultrasound route on the stand bearings.', false, 'Useful for detection, but it finds starving bearings after the damage starts and does not remove the cause. Pair it with a cause fix, not instead of one.', { pdm: { ultra: 4 } })],
      prevent: [O('Write the lube check into the autonomous maintenance standard with a photo of normal and abnormal, and audit it weekly.', true, 'Standardizes the countermeasure so it outlives the people who made it.'), O('Add the distributor to the criticality list and the PM system, with a failure-finding check.', true, 'A hidden function needs a scheduled check that proves it still works.'), O('Share the finding with the other mills that use the same lube design (yokoten).', true, 'Spreads the learning to the same failure mode elsewhere.'), O('Tell everyone to be more careful.', false, 'Not a control: it changes nothing anyone can check.')] },
    { id: 'hyd', title: 'Slow saw clamps and hydraulic pump wear', asset: 'HPU', target: ['h1', 'h3'], metric: 'hydraulic stops and wear', speed: true,
      event: 'Weeks 6 to 9. Saw clamp cycle time rose from 1.9 to 2.3 seconds, so the mill ran at 85% speed for long stretches. Two short stops for a blocked return filter. The pump was replaced in week 3 of last quarter (illustrative).',
      evidence: {
        history: { head: ['Week', 'Event', 'Effect'], rows: [['3', 'Return filter blocked, line stopped', '1.1 h stop'], ['6', 'Clamp cycle slower; line slowed to 85%', '14 h at reduced speed'], ['8', 'Return filter blocked again', '0.9 h stop'], ['9', 'Pump case drain flow high', 'measured by maintenance']] },
        conditions: { head: ['Measure', 'Now', 'Normal'], rows: [['System pressure', '148 bar', '150 bar'], ['Fluid temperature', '52 \u00b0C', '40 to 55 \u00b0C'], ['Pump case drain flow', '9.5 L/min', 'below 4 L/min'], ['Clamp cycle time', '2.3 s', '1.9 s']] },
        records: { head: ['Record', 'What it says'], rows: [['Filter changes', 'Last change 11 weeks ago; interval in the manual is 4 weeks.'], ['Tank breather', 'Open breather cap, no filter element.'], ['Top-ups', 'Topped up from an open drum with a funnel.'], ['Oil analysis', 'None on file.']] },
        findings: { head: ['Finding', 'Detail'], rows: [['Oil sample (taken now)', 'ISO 4406 cleanliness code 23/21/18 against a target of 18/16/13'], ['Water content', '0.04%, acceptable'], ['Return filter element', 'Collapsed bypass indication; heavy silt'], ['Pump', 'Scored port plate and pistons on teardown']] }
      },
      problem: [O('Since week 6 the saw clamp cycle has been 0.4 s slower, holding Tube Mill 2 at 85% speed for about 14 hours, with two filter-related stops this quarter.', true, 'States the change, the size and the effect, without a cause.'), O('The hydraulic pump is bad.', false, 'Jumps to a cause; the pump may be a victim.'), O('Hydraulics are always a problem.', false, 'Not specific or measurable.'), O('The relief valve is set too low.', false, 'A cause guess; pressure is close to normal.')],
      hyps: [
        { h: 'Contaminated fluid wore the pump and blocked the filter.', truth: 'supported', why: 'Cleanliness code far above target, a silted filter, scored pump parts and an open breather and funnel top-ups all agree.' },
        { h: 'The relief valve setting drifted low.', truth: 'refuted', why: 'System pressure is 148 bar against 150 bar normal.' },
        { h: 'Water in the oil.', truth: 'refuted', why: 'Water content is acceptable.' },
        { h: 'Overheating of the fluid.', truth: 'refuted', why: 'Fluid temperature is in its normal band.' }],
      cause: [O('Particle contamination entered through an open breather and open-drum top-ups and was not removed because filters were changed late.', true, 'Supported by the oil sample, the filter, the breather and the records.'), O('The pump was a poor-quality unit.', false, 'The previous pump failed the same way, and the oil sample explains the wear.'), O('Operators run the saw too fast.', false, 'No evidence.'), O('Low system pressure.', false, 'Refuted by the pressure reading.')],
      cms: [
        O('Replace the pump and restart.', false, 'Puts a new pump into the same dirty fluid.', {}),
        O('Fit kidney-loop filtration and a desiccant breather, and top up only through a filter cart.', true, 'Removes the source and keeps the fluid clean.', { fi: ['fi_filter'] }),
        O('Change filters every 4 weeks as the manual says.', true, 'Restores the basic condition that was missing.', { pm: { pm_filter: 4 } }),
        O('Take oil samples every 4 weeks and trend the cleanliness code.', true, 'Gives early warning and proves the countermeasure works.', { pdm: { oil: 4 } }),
        O('Raise the relief valve setting so the clamps close faster.', false, 'Not permitted: pressure settings are engineered limits changed only by an authorized person under the site\u2019s change process. It also does not address the cause.', {}),
        O('Add the tank level, filter indicator and leaks to the operators\u2019 shift check.', true, 'Operators see a blocked filter or a leak early, within their approved tasks.', { am: { clean: true, inspect: true, criteria: true, freq: 'shift', assets: ['HPU'] } })],
      prevent: [O('Write a fluid cleanliness target into the maintenance standard and review the oil trend monthly.', true, 'Makes clean fluid a measured standard.'), O('Label the hydraulic fluid type at every fill point and keep sealed, filtered top-up equipment at the unit.', true, 'Prevents contamination at the source.'), O('Order more spare pumps.', false, 'Treats the symptom and ties up cash.'), O('Spread the cleanliness standard to the other hydraulic units on site.', true, 'The same cause exists wherever the same practice does.')] },
    { id: 'mtr', title: 'Main drive motor winding failure', asset: 'MTR', target: ['m2'], metric: 'motor winding failures',
      event: 'Day 61, 14:10. The main drive motor tripped on thermal overload and would not reset; the winding insulation had failed. The mill was down 16 hours while the spare motor was fitted (illustrative).',
      evidence: {
        history: { head: ['Date', 'Event', 'Detail'], rows: [['Day 44', 'Thermal pre-alarm', 'Acknowledged; no work order'], ['Day 52', 'Thermal pre-alarm', 'Acknowledged; no work order'], ['Day 58', 'Thermal trip, reset', 'Restarted after 40 min'], ['Day 61', 'Trip, winding failed', 'Motor changed']] },
        conditions: { head: ['Measure', 'Days 40 to 60', 'Normal'], rows: [['Motor current', '600 to 650 A', 'up to 700 A (rating)'], ['Winding temperature (display)', '104 \u00b0C rising to 131 \u00b0C', 'about 85 to 95 \u00b0C'], ['Ambient temperature', '24 \u00b0C', '18 to 30 \u00b0C'], ['Supply voltage balance', 'within 1%', 'within 2%']] },
        records: { head: ['Record', 'What it says'], rows: [['Cleaning', 'No cleaning of the motor recorded in the last 9 months.'], ['Thermography', 'No route covers this motor.'], ['Alarm log', 'Pre-alarms acknowledged by the shift without action; no one knew what to do with them.']] },
        findings: { head: ['Finding', 'Detail'], rows: [['Cooling fins', 'Packed with mill dust and oil mist; about 70% of the fin area blocked'], ['Fan cowl intake', 'Partly blocked by dust'], ['Winding', 'Insulation darkened evenly, failed between turns'], ['Bearings', 'Normal']] }
      },
      problem: [O('The main drive motor winding failed on day 61 after three thermal alarms in 17 days, stopping Tube Mill 2 for 16 hours.', true, 'Specific, measurable and free of assumed cause.'), O('The motor is too small.', false, 'Assumes a cause; current is below rating.'), O('Electrical problems keep happening.', false, 'Vague.'), O('The night shift ignored alarms.', false, 'Blames a group; the record shows no one had a standard for the alarm.')],
      hyps: [
        { h: 'Blocked cooling fins stopped the motor shedding heat.', truth: 'supported', why: 'Fins 70% blocked, winding temperature rising at normal current and ambient, even darkening of the insulation.' },
        { h: 'Overload from the product.', truth: 'refuted', why: 'Current stayed below the rating.' },
        { h: 'Voltage imbalance.', truth: 'refuted', why: 'Balance was within 1%.' },
        { h: 'Bearing failure overheated the motor.', truth: 'refuted', why: 'Bearings were normal.' }],
      cause: [O('Dust built up on the cooling fins and fan intake because the motor was never cleaned, and thermal alarms had no response standard.', true, 'Supported by the findings, the temperature trend and the records.'), O('The motor was undersized.', false, 'Refuted by current and rating.'), O('A supply fault.', false, 'Refuted by the voltage data.'), O('Old age.', false, 'No evidence of age-related breakdown; the cause is thermal.')],
      cms: [
        O('Fit the spare motor and restart.', false, 'Necessary, but the new motor sits in the same dust.', {}),
        O('Add fin and fan cowl cleaning to the AM standard at the planned stop, with the approved brush, and a temperature limit on the display.', true, 'Restores the basic condition operators can control, safely.', { am: { clean: true, inspect: true, criteria: true, freq: 'shift', assets: ['MTR'] } }),
        O('Fit a fan cowl shroud and filtered cooling air.', true, 'Reduces dust ingress at the source.', { fi: ['fi_shroud'] }),
        O('Add the motor to a 4-weekly thermography route and write a response for thermal pre-alarms.', true, 'Detects the next temperature rise early and makes the alarm actionable.', { pdm: { ir: 4 } }),
        O('Raise the thermal trip setting to stop nuisance trips.', false, 'Not permitted: protective device settings are not changed to keep running. It would have destroyed the motor sooner.', {}),
        O('Buy a larger motor.', false, 'No evidence of overload; a larger motor with blocked fins overheats too.', {})],
      prevent: [O('Put a one-point lesson on fin cleaning and the alarm response at the motor and in the AM training.', true, 'Builds the skill the gap revealed.'), O('Add every large motor on site to the thermography route.', true, 'Horizontal deployment of the detection.'), O('Disable the pre-alarm because it is ignored anyway.', false, 'Removes the last warning instead of fixing the response.'), O('Audit motor cleanliness monthly for three months.', true, 'Checks that the new standard holds.')] }
  ];
  /* merge a decision patch into a decision set */
  T.applyPatch = function (dec, patch) {
    var d = T.clone(dec); if (!patch) return d;
    if (patch.am) { var a = d.am, was = a.clean || a.lube || a.inspect || a.tighten; ['clean', 'lube', 'tighten', 'inspect', 'criteria'].forEach(function (k) { if (patch.am[k]) a[k] = true; }); if (patch.am.freq) a.freq = was && T.AM_FREQ[a.freq] <= T.AM_FREQ[patch.am.freq] ? a.freq : patch.am.freq; (patch.am.assets || []).forEach(function (x) { if (a.assets.indexOf(x) < 0) a.assets.push(x); }); }
    if (patch.pm) Object.keys(patch.pm).forEach(function (k) { d.pm[k] = d.pm[k] ? Math.min(d.pm[k], patch.pm[k]) : patch.pm[k]; });
    if (patch.pdm) Object.keys(patch.pdm).forEach(function (k) { d.pdm[k] = d.pdm[k] ? Math.min(d.pdm[k], patch.pdm[k]) : patch.pdm[k]; });
    (patch.fi || []).forEach(function (k) { if (d.fi.indexOf(k) < 0) d.fi.push(k); });
    (patch.online || []).forEach(function (k) { if (d.online.indexOf(k) < 0) d.online.push(k); });
    return d;
  };
  /* validate chosen countermeasures: reactive base with and without the patches, same seeds */
  T.validateFA = function (caseId, chosen, seeds) {
    var C = T.FA.filter(function (c) { return c.id === caseId; })[0], base = T.STRATEGIES.reactive.dec(), withD = base; seeds = seeds || T.SEEDS;
    chosen.forEach(function (i) { withD = T.applyPatch(withD, C.cms[i].patch); });
    function count(r) { return C.target.reduce(function (a, id) { return a + r.byMode[id].failures; }, 0); }
    var b = seeds.map(function (s) { return T.runDecisions(base, s); }), w = seeds.map(function (s) { return T.runDecisions(withD, s); }), avg = function (l, f) { return l.reduce(function (a, r) { return a + f(r); }, 0) / l.length; };
    return { before: { fails: avg(b, count), oee: avg(b, function (r) { return r.OEE; }), speedH: avg(b, function (r) { return r.speedH; }), cost: avg(b, function (r) { return r.cost; }) }, after: { fails: avg(w, count), oee: avg(w, function (r) { return r.OEE; }), speedH: avg(w, function (r) { return r.speedH; }), cost: avg(w, function (r) { return r.cost; }) }, dec: withD };
  };
  T.scoreFA = function (caseId, a) { /* a: {problem, hyps:[...], cause, cms:[...], prevent:[...]} */
    var C = T.FA.filter(function (c) { return c.id === caseId; })[0], pts = 0, max = 0, notes = [];
    max += 15; if (C.problem[a.problem] && C.problem[a.problem].ok) pts += 15; else notes.push('Problem statement: ' + (C.problem[a.problem] ? C.problem[a.problem].why : 'not chosen.'));
    C.hyps.forEach(function (h, i) { max += 5; if (a.hyps && a.hyps[i] === h.truth) pts += 5; else notes.push('Hypothesis "' + h.h + '": the evidence says ' + h.truth + '. ' + h.why); });
    max += 25; var causeOk = C.cause[a.cause] && C.cause[a.cause].ok; if (causeOk) pts += 25; else notes.push('Root cause: ' + (C.cause[a.cause] ? C.cause[a.cause].why : 'not chosen.') + ' A cause earns credit only when the evidence supports it.');
    var right = C.cms.filter(function (o) { return o.ok; }).length, got = 0, wrong = 0; (a.cms || []).forEach(function (i) { if (C.cms[i].ok) got++; else wrong++; }); max += 25; var cf = Math.max(0, (got - wrong) / right); pts += 25 * (causeOk ? cf : cf * 0.5);
    var pr = C.prevent.filter(function (o) { return o.ok; }).length, pg = 0, pw = 0; (a.prevent || []).forEach(function (i) { if (C.prevent[i].ok) pg++; else pw++; }); max += 15; pts += 15 * Math.max(0, (pg - pw) / pr);
    return { score: Math.round(pts / max * 100), notes: notes };
  };
})(typeof window !== 'undefined' ? window : globalThis);
