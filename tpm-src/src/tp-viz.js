/* Total Productive Maintenance academy: SVG figures. Each returns an SVG string with a title and a description for screen readers. No DOM.
   Figures that show numbers compute them with tp-core.js, so the picture and the lesson text agree. */
(function (g) {
  var JD = g.JD = g.JD || {}, V = JD.viz, T = JD.tpm, F = V.figs, svg = V.svg, txt = V.txt, rect = V.rect, multi = V.multi, C = V.colors;
  var PANEL = '#221F1C', ACC = C.acc, GRN = C.green, RED = C.red, BLU = C.blue, YEL = C.yellow, INK = C.ink, LINE = C.line;
  function arrow(x1, y1, x2, y2, col) { var a = Math.atan2(y2 - y1, x2 - x1), s = 7; return '<line x1="' + x1 + '" y1="' + y1 + '" x2="' + x2 + '" y2="' + y2 + '" stroke="' + (col || LINE) + '" stroke-width="2"/><polygon points="' + x2 + ',' + y2 + ' ' + (x2 - s * Math.cos(a - 0.4)) + ',' + (y2 - s * Math.sin(a - 0.4)) + ' ' + (x2 - s * Math.cos(a + 0.4)) + ',' + (y2 - s * Math.sin(a + 0.4)) + '" fill="' + (col || LINE) + '"/>'; }
  V.arrow = arrow;
  /* the TPM house: eight pillars on a 5S foundation */
  F.house = function (a) {
    var P = (a && a.pillars) || ['Focused improvement', 'Autonomous maintenance', 'Planned maintenance', 'Quality maintenance', 'Early equipment management', 'Education and training', 'Safety, health and environment', 'Office TPM'], b = '';
    b += '<polygon points="20,70 320,14 620,70" fill="' + PANEL + '" stroke="' + ACC + '"/>' + txt(320, 52, 'Zero breakdowns, zero defects, zero accidents (aspirations)', { size: 12, bold: 1, fill: ACC });
    P.forEach(function (p, i) { var x = 26 + i * 74; b += rect(x, 80, 66, 170, '#2a2622', i === (a && a.hi) ? ACC : LINE, 3) + multi(x + 33, 150, p, 10, { size: 10.5 }) + txt(x + 33, 98, String(i + 1), { size: 12, bold: 1, fill: ACC }); });
    b += rect(20, 258, 600, 30, PANEL, ACC, 3) + txt(320, 278, 'Foundation: 5S, standard work, visual management and leadership commitment', { size: 11.5 });
    return svg(640, 300, 'The house of TPM', 'A house with a roof of zero-loss aspirations, eight pillars (' + P.join(', ') + ') and a foundation of 5S and leadership.', b);
  };
  /* OEE waterfall from the Six Big Losses (reference week) */
  F.sixloss = function (a) {
    var R = T.REF, w = T.refWeek(), ict = R.ict, l = (a && a.breakdown != null) ? a : { breakdown: R.breakdown, setup: R.setup, minor: R.minor, speed: Math.round(w.op - ict * R.total - R.minor), defect: ict * R.scrapRun, startup: ict * R.scrapStart };
    var steps = [['Planned production', w.ppt, 'total'], ['Breakdowns', l.breakdown], ['Setup and adjustment', l.setup], ['Minor stops', l.minor], ['Reduced speed', l.speed], ['Process defects', l.defect], ['Start-up losses', l.startup]], sl = T.sixLosses(w.ppt, l);
    steps.push(['Fully productive', sl.fullyProductive, 'total']);
    var max = w.ppt, H = 200, bw = 66, b = '', run = max;
    steps.forEach(function (s, i) { var x = 30 + i * 74, isT = s[2] === 'total', top, hgt; if (isT) { hgt = s[1] / max * H; top = 230 - hgt; } else { hgt = s[1] / max * H; top = 230 - run / max * H; run -= s[1]; }
      b += rect(x, top, bw, Math.max(1.5, hgt), isT ? (i ? GRN : BLU) : RED, 'none', 2) + txt(x + bw / 2, top - 5, Math.round(s[1]) + ' min', { size: 10 }) + multi(x + bw / 2, 248, s[0], 12, { size: 9.5 }); });
    return svg(630, 280, 'From planned production time to fully productive time', 'Waterfall: planned production ' + w.ppt + ' min less breakdowns ' + l.breakdown + ', setup ' + l.setup + ', minor stops ' + l.minor + ', reduced speed ' + Math.round(l.speed) + ', defects ' + Math.round(l.defect) + ' and start-up ' + Math.round(l.startup) + ' leaves ' + Math.round(sl.fullyProductive) + ' min, an OEE of ' + T.r(sl.OEE, 1) + '%.', b);
  };
  /* bathtub curve and Weibull shapes */
  F.bathtub = function () {
    var b = '<line x1="50" y1="200" x2="600" y2="200" stroke="' + INK + '"/><line x1="50" y1="20" x2="50" y2="200" stroke="' + INK + '"/>' + txt(325, 228, 'Age or running time', { size: 11 }) + '<text x="18" y="110" fill="' + INK + '" font-size="11" transform="rotate(-90 18 110)" text-anchor="middle">Failure rate</text>';
    b += '<path d="M60,40 C100,150 140,165 200,165 L450,165 C520,165 560,120 595,40" fill="none" stroke="' + ACC + '" stroke-width="3"/>' + txt(120, 70, 'Early life (beta < 1)', { size: 11 }) + txt(325, 155, 'Useful life: random (beta about 1)', { size: 11 }) + txt(530, 70, 'Wear-out (beta > 1)', { size: 11 });
    return svg(620, 240, 'The bathtub curve', 'Failure rate against age: falling in early life, flat during useful life, rising at wear-out. Studies of airline equipment found that most items do not follow this full curve.', b);
  };
  F.weibull = function () {
    var b = '<line x1="50" y1="200" x2="600" y2="200" stroke="' + INK + '"/><line x1="50" y1="20" x2="50" y2="200" stroke="' + INK + '"/>' + txt(325, 226, 'Running hours (0 to 6,000)', { size: 11 }) + '<text x="18" y="110" fill="' + INK + '" font-size="11" transform="rotate(-90 18 110)" text-anchor="middle">Hazard rate</text>';
    [[0.7, BLU, 'beta 0.7 (early life)'], [1, GRN, 'beta 1.0 (random)'], [2.5, RED, 'beta 2.5 (wear-out)']].forEach(function (q, k) { var pts = []; for (var i = 1; i <= 60; i++) { var t = i * 100, hz = T.weibullH(t, q[0], 3000); pts.push((50 + t / 6000 * 550).toFixed(1) + ',' + (200 - Math.min(hz / 0.0012, 1) * 175).toFixed(1)); } b += '<polyline fill="none" stroke="' + q[1] + '" stroke-width="2.5" points="' + pts.join(' ') + '"/>' + txt(470, 40 + k * 18, q[2], { size: 11, fill: q[1], anchor: 'start' }); });
    return svg(620, 240, 'Weibull hazard rates for three shapes', 'Hazard rate against running hours for a scale of 3,000 h: falling for beta 0.7, constant for beta 1, rising for beta 2.5.', b);
  };
  /* P-F curve */
  F.pf = function () {
    var b = '<line x1="50" y1="200" x2="600" y2="200" stroke="' + INK + '"/><line x1="50" y1="20" x2="50" y2="200" stroke="' + INK + '"/>' + txt(325, 228, 'Time', { size: 11 }) + '<text x="18" y="110" fill="' + INK + '" font-size="11" transform="rotate(-90 18 110)" text-anchor="middle">Condition</text>';
    b += '<path d="M60,40 L200,40 C330,45 430,95 560,190" fill="none" stroke="' + ACC + '" stroke-width="3"/>';
    [[200, 'Defect starts'], [250, 'P: vibration'], [330, 'P: oil analysis'], [400, 'P: heat (thermography)'], [470, 'P: audible noise'], [520, 'P: hot to touch'], [560, 'F: functional failure']].forEach(function (p, i) { var y = p[0] < 205 ? 40 : 40 + Math.pow((p[0] - 200) / 360, 1.6) * 150; b += '<circle cx="' + p[0] + '" cy="' + y + '" r="5" fill="' + (i === 6 ? RED : i ? YEL : INK) + '"/>' + txt(p[0] + 6, y - 9 - (i % 2) * 12, p[1], { size: 10, anchor: 'start' }); });
    b += '<line x1="250" y1="208" x2="560" y2="208" stroke="' + GRN + '" stroke-width="2"/>' + txt(405, 222, 'P-F interval for vibration analysis', { size: 10, fill: GRN });
    return svg(620, 240, 'The P-F curve', 'Condition falls after a defect starts. Different techniques detect it at different points P before functional failure F; the earlier the technique, the longer its P-F interval. Positions are illustrative.', b);
  };
  /* maintenance strategy spectrum */
  F.spectrum = function () {
    var S = [['Reactive', 'Repair after failure', RED], ['Preventive', 'By time or usage', YEL], ['Predictive', 'Trend condition, forecast', BLU], ['Condition-based', 'Act at a threshold', '#6BA7D6'], ['TPM integrated', 'Operators, maintenance and design together', GRN]], b = '';
    S.forEach(function (s, i) { var x = 20 + i * 122; b += rect(x, 40, 112, 90, PANEL, s[2], 4) + txt(x + 56, 64, s[0], { bold: 1, size: 12, fill: s[2] }) + multi(x + 56, 88, s[1], 18, { size: 10.5 }); if (i < 4) b += arrow(x + 113, 85, x + 121, 85); });
    b += txt(320, 160, 'Left to right: more planning and knowledge of condition; the right choice depends on the failure mode and its consequences.', { size: 11 });
    return svg(640, 180, 'Maintenance strategy spectrum', 'Five approaches from reactive to TPM integrated, with what each does.', b);
  };
  /* equipment lifecycle */
  F.lifecycle = function () {
    var S = ['Specify and design', 'Install', 'Commission', 'Operate', 'Maintain', 'Improve', 'Replace or retire'], b = '', cx = 320, cy = 140, R = 105;
    S.forEach(function (s, i) { var a = -Math.PI / 2 + i / S.length * Math.PI * 2, x = cx + R * Math.cos(a), y = cy + R * Math.sin(a), a2 = -Math.PI / 2 + (i + 1) / S.length * Math.PI * 2; b += rect(x - 62, y - 16, 124, 32, PANEL, i === 0 ? ACC : LINE, 5) + txt(x, y + 4, s, { size: 11 }); b += arrow(cx + (R - 30) * Math.cos(a + 0.25), cy + (R - 30) * Math.sin(a + 0.25), cx + (R - 30) * Math.cos(a2 - 0.25), cy + (R - 30) * Math.sin(a2 - 0.25), ACC); });
    b += txt(cx, cy - 4, 'Lessons learned', { size: 11, bold: 1, fill: ACC }) + txt(cx, cy + 12, 'feed the next design', { size: 10.5 });
    return svg(640, 285, 'The equipment lifecycle', 'Seven stages from specification to retirement in a loop, with lessons learned feeding the next design (early equipment management).', b);
  };
  F.timeline = function () {
    var E = [['1950s', 'Preventive maintenance from the US taken up in Japan'], ['1960s', 'Productive maintenance: maintenance prevention, reliability'], ['Late 1960s', 'Nippondenso (now Denso) brings operators into routine maintenance'], ['1971', 'PM Prize awarded to Nippondenso for TPM'], ['1988', 'Nakajima\u2019s Introduction to TPM in English'], ['Later', 'JIPM\u2019s eight pillars, office TPM, wide adoption']], b = '<line x1="30" y1="90" x2="610" y2="90" stroke="' + ACC + '" stroke-width="3"/>';
    E.forEach(function (e, i) { var x = 60 + i * 104; b += '<circle cx="' + x + '" cy="90" r="6" fill="' + ACC + '"/>' + txt(x, i % 2 ? 125 : 62, e[0], { size: 11, bold: 1, fill: ACC }) + multi(x, i % 2 ? 142 : 20, e[1], 18, { size: 10 }); });
    return svg(640, 190, 'TPM timeline', 'From preventive maintenance in the 1950s to the eight-pillar TPM of the 1990s, with the PM Prize to Nippondenso in 1971. See lesson 1.2 for sources.', b);
  };
  F.cilt = function () {
    var S = [['Clean', 'Cleaning is inspection: find what dirt hides'], ['Inspect', 'Compare with a written normal'], ['Lubricate', 'Approved points, right lubricant, right amount'], ['Tighten', 'Match marks; designated fasteners only']], b = '';
    S.forEach(function (s, i) { var x = 30 + i * 150; b += rect(x, 40, 130, 90, PANEL, i === 0 ? ACC : LINE, 6) + txt(x + 65, 66, s[0], { bold: 1, size: 13, fill: ACC }) + multi(x + 65, 88, s[1], 20, { size: 10.5 }); if (i < 3) b += arrow(x + 132, 85, x + 148, 85, ACC); });
    b += txt(320, 160, 'Anything outside the approved task list is tagged and reported to maintenance.', { size: 11 });
    return svg(640, 180, 'Clean, inspect, lubricate, tighten', 'The four basic conditions operators restore: clean, inspect, lubricate approved points, check and tighten designated fasteners.', b);
  };
  F.amsteps = function () {
    var S = ['Initial cleaning and inspection', 'Eliminate contamination sources, improve access', 'Provisional cleaning, inspection and lube standards', 'General inspection (skills by system)', 'Autonomous inspection', 'Standardize and organize the workplace', 'Autonomous management'], b = '';
    S.forEach(function (s, i) { var x = 20 + i * 86, y = 210 - i * 26; b += rect(x, y, 82, 250 - y, '#2a2622', i < 3 ? ACC : i < 5 ? BLU : GRN, 2) + txt(x + 41, y + 18, 'Step ' + (i + 1), { size: 11, bold: 1, fill: ACC }) + multi(x + 41, y + 36, s, 13, { size: 9.5 }); });
    b += txt(110, 275, 'Steps 1 to 3: restore basic conditions', { size: 10.5, fill: ACC }) + txt(330, 275, 'Steps 4 and 5: inspection skill', { size: 10.5, fill: BLU }) + txt(540, 275, 'Steps 6 and 7: self-management', { size: 10.5, fill: GRN });
    return svg(640, 290, 'Seven steps of autonomous maintenance', 'A staircase of the seven commonly used steps of autonomous maintenance, grouped into restoring basic conditions, building inspection skill and self-management. Organizations vary the steps and names.', b);
  };
  F.tagflow = function () {
    var S = ['Find', 'Tag', 'Report', 'Prioritize', 'Assign owner', 'Fix', 'Verify', 'Close and learn'], b = '';
    S.forEach(function (s, i) { var x = 14 + i * 78; b += rect(x, 50, 70, 44, PANEL, i === 1 ? YEL : LINE, 5) + txt(x + 35, 76, s, { size: 11 }); if (i < S.length - 1) b += arrow(x + 71, 72, x + 77, 72, ACC); });
    b += rect(80, 120, 200, 46, '#3a2f12', YEL, 4) + txt(180, 140, 'Operator can fix (approved task)', { size: 10.5 }) + txt(180, 156, 'white or green tag, owner: area team', { size: 10 }) + rect(360, 120, 200, 46, '#3a1712', RED, 4) + txt(460, 140, 'Needs specialist', { size: 10.5 }) + txt(460, 156, 'red tag + notification, owner: maintenance', { size: 10 });
    return svg(640, 180, 'Abnormality tag lifecycle', 'From finding an abnormality through tagging, reporting, prioritizing, assigning, fixing and verifying to closing. Tag colours vary by plant.', b);
  };
  F.critgrid = function () {
    var b = '', L = ['Rare', 'Unlikely', 'Possible', 'Likely', 'Frequent'], Cn = ['Minor', 'Moderate', 'Serious', 'Major', 'Severe'];
    for (var i = 0; i < 5; i++) for (var j = 0; j < 5; j++) { var s = (i + 1) * (j + 1), col = s >= 12 ? '#7a2a22' : s >= 6 ? '#6b5418' : '#2f5a3e'; b += rect(130 + j * 90, 20 + (4 - i) * 40, 88, 38, col, 'none', 2) + txt(174 + j * 90, 44 + (4 - i) * 40, String(s), { size: 11 }); }
    L.forEach(function (l, j) { b += txt(174 + j * 90, 232, l, { size: 10 }); }); Cn.forEach(function (c, i) { b += txt(122, 44 + (4 - i) * 40, c, { size: 10, anchor: 'end' }); });
    b += txt(355, 250, 'Likelihood of failure', { size: 11 }) + txt(570, 60, 'A: 12 or more', { size: 10.5, anchor: 'start', fill: '#F2B8A9' }) + txt(570, 80, 'B: 6 to 11', { size: 10.5, anchor: 'start', fill: '#E5C06A' }) + txt(570, 100, 'C: below 6', { size: 10.5, anchor: 'start', fill: '#9AD6B0' }) + txt(570, 130, 'Safety or', { size: 10, anchor: 'start' }) + txt(570, 144, 'environment 4+', { size: 10, anchor: 'start' }) + txt(570, 158, 'is always A', { size: 10, anchor: 'start' });
    return svg(680, 260, 'Criticality matrix', 'A five by five grid of consequence against likelihood. Scores of 12 or more are class A, 6 to 11 class B, below 6 class C; any severe safety or environmental consequence is class A.', b);
  };
  F.rcm = function () {
    var b = '', Q = [['Is the failure evident to operators in normal duties?', 'No: hidden. Use a failure-finding task (scheduled function check).'], ['Does it have safety or environmental consequences?', 'Yes: a task must reduce risk to tolerable, or redesign.'], ['Is there a P-F interval long and steady enough?', 'Yes: on-condition task at an interval shorter than P-F.'], ['Is there an age where the failure rate rises?', 'Yes: scheduled restoration or replacement.'], ['None of the above is worth doing?', 'Run to failure (if consequences allow) or redesign.']];
    Q.forEach(function (q, i) { var y = 14 + i * 50; b += rect(20, y, 300, 40, PANEL, ACC, 4) + multi(170, y + 17, q[0], 46, { size: 10.5 }) + arrow(322, y + 20, 352, y + 20, ACC) + rect(354, y, 270, 40, '#2a2622', LINE, 4) + multi(489, y + 17, q[1], 42, { size: 10 }); if (i < 4) b += arrow(170, y + 41, 170, y + 49, LINE); });
    return svg(640, 270, 'Simplified RCM task selection', 'A simplified version of the RCM decision logic: hidden failures need failure-finding; safety consequences need risk reduction; then on-condition, then scheduled restoration or replacement, then run to failure or redesign. After Moubray (1997) and SAE JA1011.', b);
  };
  F.chronic = function () {
    var b = '<line x1="50" y1="200" x2="600" y2="200" stroke="' + INK + '"/><line x1="50" y1="30" x2="50" y2="200" stroke="' + INK + '"/>', pts = [], r = JD.rng(5);
    for (var i = 0; i <= 54; i++) { var y = 150 - r() * 16; if (i === 30) y = 60; pts.push((50 + i * 10) + ',' + y.toFixed(1)); }
    b += '<polyline fill="none" stroke="' + ACC + '" stroke-width="2" points="' + pts.join(' ') + '"/><line x1="50" y1="185" x2="600" y2="185" stroke="' + GRN + '" stroke-dasharray="6 4"/>' + txt(352, 50, 'Sporadic loss: a sudden, visible change. Restore the previous condition.', { size: 10.5, anchor: 'start' }) + txt(120, 128, 'Chronic loss: the everyday gap, accepted as normal', { size: 10.5, anchor: 'start' }) + txt(120, 180, 'Optimal condition', { size: 10.5, anchor: 'start', fill: GRN }) + txt(325, 225, 'Weeks', { size: 11 }) + '<text x="20" y="115" fill="' + INK + '" font-size="11" transform="rotate(-90 20 115)" text-anchor="middle">Loss</text>';
    return svg(620, 240, 'Chronic and sporadic losses', 'Loss over time: a steady chronic gap above the optimal condition, with one sporadic spike. Illustrative.', b);
  };
  F.agerepl = function (a) {
    a = (a && a.beta) ? a : { beta: 2.5, eta: 3400, cp: 2200, cf: 9800 }; var pts = [], mx = 0, mn = Infinity, best = T.optimalAge(a.beta, a.eta, a.cp, a.cf), rtf = T.runToFailureCost(a.beta, a.eta, a.cf);
    for (var i = 4; i <= 60; i++) { var tp = a.eta * i / 30, c = T.ageReplCost(tp, a.beta, a.eta, a.cp, a.cf) * 1000; pts.push([tp, c]); mx = Math.max(mx, c); mn = Math.min(mn, c); }
    var X = function (t) { return 60 + t / (a.eta * 2) * 520; }, Y = function (c) { return 200 - c / (mx * 1.05) * 170; }, b = '<line x1="60" y1="200" x2="590" y2="200" stroke="' + INK + '"/><line x1="60" y1="20" x2="60" y2="200" stroke="' + INK + '"/>';
    b += '<polyline fill="none" stroke="' + ACC + '" stroke-width="3" points="' + pts.map(function (p) { return X(p[0]).toFixed(1) + ',' + Y(p[1]).toFixed(1); }).join(' ') + '"/><line x1="60" x2="590" y1="' + Y(rtf * 1000) + '" y2="' + Y(rtf * 1000) + '" stroke="' + RED + '" stroke-dasharray="6 4"/>' + txt(585, Y(rtf * 1000) - 6, 'run to failure: $' + T.r(rtf * 1000, 2) + ' per 1,000 h', { size: 10.5, anchor: 'end', fill: '#F2B8A9' });
    if (isFinite(best.T)) b += '<circle cx="' + X(best.T) + '" cy="' + Y(best.cost * 1000) + '" r="6" fill="' + GRN + '"/>' + txt(X(best.T) + 8, Y(best.cost * 1000) + 20, 'best: replace at ' + Math.round(best.T) + ' h, $' + T.r(best.cost * 1000, 2) + ' per 1,000 h', { size: 10.5, anchor: 'start', fill: '#9AD6B0' });
    b += txt(325, 228, 'Planned replacement age (running hours)', { size: 11 }) + '<text x="18" y="110" fill="' + INK + '" font-size="11" transform="rotate(-90 18 110)" text-anchor="middle">Cost per 1,000 h</text>';
    return svg(620, 240, 'Cost rate against planned replacement age', 'Expected cost per 1,000 running hours of replacing at a planned age or on failure, for Weibull beta ' + a.beta + ', eta ' + a.eta + ' h, planned cost $' + a.cp + ' and failure cost $' + a.cf + '. Illustrative.', b);
  };
  F.availbounds = function () {
    var R = [['Calendar time', 640, '#55504a'], ['Operations time (staffed)', 520, '#6d7478'], ['Planned production time', 470, BLU], ['Operating time (OEE availability)', 400, GRN]], b = '';
    R.forEach(function (r, i) { b += rect(20, 20 + i * 34, r[1] * 0.9, 26, r[2], 'none', 2) + txt(28, 37 + i * 34, r[0], { size: 11, anchor: 'start', fill: '#fff' }); });
    b += rect(20, 170, 330, 26, '#2f5a3e', 'none', 2) + rect(350, 170, 26, 26, '#7a2a22', 'none', 2) + txt(28, 187, 'Uptime', { size: 11, anchor: 'start', fill: '#fff' }) + txt(384, 187, 'Corrective repair only: inherent (Ai)', { size: 10.5, anchor: 'start' }) + rect(20, 204, 300, 26, '#2f5a3e', 'none', 2) + rect(320, 204, 40, 26, '#7a2a22', 'none', 2) + txt(368, 221, 'All active maintenance: achieved (Aa)', { size: 10.5, anchor: 'start' }) + rect(20, 238, 280, 26, '#2f5a3e', 'none', 2) + rect(300, 238, 70, 26, '#7a2a22', 'none', 2) + txt(378, 255, 'All downtime incl. waiting: operational (Ao)', { size: 10.5, anchor: 'start' });
    return svg(640, 275, 'Time boundaries of availability measures', 'Top: the OEE time ladder from calendar time to operating time. Bottom: inherent, achieved and operational availability count different downtime. Bar lengths are illustrative.', b);
  };
  F.roadmap = function () {
    var P = [['Preparation', ['1 Announce the decision', '2 Education campaign', '3 Organization and steering', '4 Policy and targets', '5 Master plan']], ['Introduction', ['6 Kick-off']], ['Implementation', ['7 Pilot: focused improvement, AM, PM, training', '8 Early equipment management', '9 Quality maintenance', '10 Office TPM', '11 Safety and environment']], ['Consolidation', ['12 Sustain and raise targets']]], b = '', x = 14;
    P.forEach(function (p, i) { var w = i === 2 ? 210 : i === 0 ? 200 : 100; b += rect(x, 20, w, 26, i % 2 ? BLU : ACC, 'none', 3) + txt(x + w / 2, 38, p[0], { size: 11.5, bold: 1, fill: '#111' }); p[1].forEach(function (s, k) { b += multi(x + w / 2, 66 + k * 30, s, w > 150 ? 34 : 16, { size: 10 }); }); x += w + 10; });
    return svg(640, 230, 'A TPM implementation roadmap in twelve steps', 'Twelve steps in four phases, after the JIPM model described by Nakajima (1988): preparation (steps 1 to 5), introduction (6), implementation (7 to 11) and consolidation (12). Organizations adapt the steps.', b);
  };
  F.governance = function () {
    var b = rect(230, 10, 180, 40, PANEL, ACC, 5) + txt(320, 34, 'Plant TPM steering committee', { size: 11 }) + rect(40, 90, 170, 40, PANEL, LINE, 5) + txt(125, 114, 'Pillar teams (leads)', { size: 11 }) + rect(235, 90, 170, 40, PANEL, LINE, 5) + txt(320, 114, 'TPM office (coordinator)', { size: 11 }) + rect(430, 90, 170, 40, PANEL, LINE, 5) + txt(515, 114, 'Area management', { size: 11 }) + rect(150, 170, 340, 40, PANEL, LINE, 5) + txt(320, 194, 'Small group teams at the equipment (operators, technicians)', { size: 11 });
    b += arrow(320, 52, 125, 88) + arrow(320, 52, 320, 88) + arrow(320, 52, 515, 88) + arrow(125, 132, 260, 168) + arrow(515, 132, 380, 168) + txt(320, 232, 'Overlapping small groups: each leader is a member of the group above (after Nakajima, 1988).', { size: 10.5 });
    return svg(640, 245, 'TPM governance structure', 'A steering committee directs pillar teams, a TPM office and area management, which support small group teams at the equipment.', b);
  };
  F.skills = function () {
    var L = [['0', 'Not trained'], ['1', 'Knows the theory'], ['2', 'Does it with help'], ['3', 'Does it alone to standard'], ['4', 'Can teach it']], b = '';
    L.forEach(function (l, i) { var x = 30 + i * 120; b += '<circle cx="' + (x + 50) + '" cy="60" r="26" fill="none" stroke="' + LINE + '" stroke-width="2"/>'; for (var q = 0; q < +l[0]; q++) { var a0 = -Math.PI / 2 + q * Math.PI / 2, a1 = a0 + Math.PI / 2; b += '<path d="M' + (x + 50) + ',60 L' + (x + 50 + 26 * Math.cos(a0)) + ',' + (60 + 26 * Math.sin(a0)) + ' A26,26 0 0,1 ' + (x + 50 + 26 * Math.cos(a1)) + ',' + (60 + 26 * Math.sin(a1)) + ' Z" fill="' + ACC + '"/>'; } b += txt(x + 50, 108, 'Level ' + l[0], { size: 11, bold: 1, fill: ACC }) + multi(x + 50, 126, l[1], 16, { size: 10.5 }); });
    return svg(640, 160, 'Skills matrix levels', 'Five levels shown as quarter-filled circles: 0 not trained, 1 knows the theory, 2 does it with help, 3 does it alone to standard, 4 can teach it. Scales vary by organization.', b);
  };
  F.tps = function () {
    var b = '<polygon points="60,70 320,16 580,70" fill="' + PANEL + '" stroke="' + ACC + '"/>' + txt(320, 54, 'Best quality, lowest cost, shortest lead time, safety, morale', { size: 11 });
    b += rect(70, 80, 150, 150, '#2a2622', LINE, 3) + txt(145, 104, 'Just-in-Time', { bold: 1, size: 12, fill: ACC }) + multi(145, 130, 'Continuous flow, takt time, pull, SMED', 18, { size: 10.5 }) + rect(420, 80, 150, 150, '#2a2622', LINE, 3) + txt(495, 104, 'Jidoka', { bold: 1, size: 12, fill: ACC }) + multi(495, 130, 'Stop at the abnormality, separate people from machines', 18, { size: 10.5 });
    b += rect(235, 80, 170, 150, '#2a2622', LINE, 3) + multi(320, 110, 'People: kaizen, standardized work, problem solving', 20, { size: 10.5 });
    b += rect(60, 238, 520, 30, '#2f3a2f', GRN, 3) + txt(320, 258, 'Stability: TPM (equipment you can rely on), 5S, visual management, heijunka', { size: 11 });
    return svg(640, 280, 'TPM in the Toyota Production System house', 'The TPS house with Just-in-Time and Jidoka pillars; TPM sits in the stability foundation with 5S, visual management and level loading.', b);
  };
  F.oeetree = function () {
    var b = rect(260, 10, 120, 36, PANEL, ACC, 5) + txt(320, 33, 'OEE', { bold: 1, size: 13, fill: ACC }), K = [['Availability', ['Breakdowns', 'Setup and adjustment']], ['Performance', ['Minor stops', 'Reduced speed']], ['Quality', ['Process defects', 'Start-up losses']]];
    K.forEach(function (k, i) { var x = 40 + i * 200; b += rect(x, 80, 160, 34, PANEL, LINE, 5) + txt(x + 80, 102, k[0], { size: 12 }) + arrow(320, 48, x + 80, 78, ACC); k[1].forEach(function (l, j) { var y = 150 + j * 44; b += rect(x + 10, y, 140, 32, '#2a2622', RED, 4) + txt(x + 80, y + 21, l, { size: 11 }); }); b += '<line x1="' + (x + 80) + '" y1="116" x2="' + (x + 80) + '" y2="148" stroke="' + LINE + '"/>'; });
    return svg(640, 240, 'OEE and the Six Big Losses', 'OEE splits into availability, performance and quality; each has two of the Six Big Losses.', b);
  };
  F.maturity = function () {
    var L = ['Reactive: fix on failure', 'Planned: PM and basic records', 'Proactive: AM in pilot areas, loss data', 'Integrated: all pillars, criticality-based strategies', 'Self-sustaining: teams own losses, continuous gains'], b = '';
    L.forEach(function (l, i) { var x = 20 + i * 122, y = 170 - i * 30; b += rect(x, y, 116, 210 - y, '#2a2622', i === 4 ? GRN : ACC, 3) + txt(x + 58, y + 18, 'Level ' + (i + 1), { size: 11, bold: 1, fill: ACC }) + multi(x + 58, y + 38, l, 18, { size: 10 }); });
    return svg(640, 225, 'TPM maturity levels', 'Five maturity levels from reactive to self-sustaining. The level names are a common teaching device, not a standard.', b);
  };
  F.fi = function () {
    var S = ['Select the loss and the team', 'Understand the current condition', 'Find and restore deterioration', 'Analyse causes', 'Plan and run countermeasures', 'Check the results', 'Standardize and spread'], b = '';
    S.forEach(function (s, i) { var a = -Math.PI / 2 + i / 7 * Math.PI * 2, x = 320 + 120 * Math.cos(a), y = 140 + 105 * Math.sin(a); b += rect(x - 70, y - 18, 140, 36, PANEL, i ? LINE : ACC, 5) + multi(x, y - 2, (i + 1) + '. ' + s, 24, { size: 10 }); });
    b += txt(320, 144, 'Kobetsu kaizen', { size: 12, bold: 1, fill: ACC });
    return svg(640, 285, 'Focused improvement steps', 'Seven focused improvement steps in a cycle, from selecting a loss to standardizing and spreading the result. Step names vary by organization.', b);
  };
  F.pareto = function (a) { return V.pareto(a.items, a); };
  F.fishbone = function (a) { return V.fishbone(a.effect, a.cats); };
  F.hbars = function (a) { return V.hbars(a.items, a); };
})(typeof window !== 'undefined' ? window : globalThis);
