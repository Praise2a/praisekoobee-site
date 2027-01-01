/* SVG figures. Each returns an HTML string with a title and description for screen readers. No DOM access. */
(function (g) {
  var JD = g.JD = g.JD || {}, V = JD.viz = {};
  function esc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  V.esc = esc;
  var INK = '#C5BDB2', LINE = '#4A443C', ACC = '#D9A441', GRN = '#5FB37C', YEL = '#E3B341', RED = '#E5604D', BLU = '#6BA7D6', PANEL = '#221F1C';
  V.colors = { ink: INK, line: LINE, acc: ACC, green: GRN, yellow: YEL, red: RED, blue: BLU };
  function svg(w, h, title, desc, body) { return '<svg class="jd-svg" viewBox="0 0 ' + w + ' ' + h + '" role="img" aria-label="' + esc(title + (desc && desc !== title ? '. ' + desc : '')) + '" xmlns="http://www.w3.org/2000/svg"><title>' + esc(title) + '</title><desc>' + esc(desc || title) + '</desc>' + body + '</svg>'; }
  function txt(x, y, s, o) { o = o || {}; return '<text x="' + x + '" y="' + y + '" fill="' + (o.fill || INK) + '" font-size="' + (o.size || 12) + '" text-anchor="' + (o.anchor || 'middle') + '"' + (o.bold ? ' font-weight="600"' : '') + '>' + esc(s) + '</text>'; }
  function rect(x, y, w, h, fill, stroke, r) { return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="' + (r || 4) + '" fill="' + (fill || 'none') + '" stroke="' + (stroke || 'none') + '"/>'; }
  function wrap(s, n) { var w = String(s).split(' '), out = [], cur = ''; w.forEach(function (x) { if ((cur + ' ' + x).trim().length > n) { out.push(cur.trim()); cur = x; } else cur += ' ' + x; }); if (cur.trim()) out.push(cur.trim()); return out; }
  function multi(x, y, s, n, o) { return wrap(s, n).map(function (l, i) { return txt(x, y + i * ((o && o.size || 12) + 3), l, o); }).join(''); }

  /* The two pillars of TPS, as a house. */
  V.house = function () {
    var b = '<polygon points="30,70 310,70 170,16" fill="' + PANEL + '" stroke="' + ACC + '"/>' + txt(170, 64, 'Quality, cost, delivery, safety, people', { size: 9.5, fill: ACC });
    b += rect(40, 82, 120, 150, PANEL, BLU) + txt(100, 108, 'Just-in-Time', { bold: 1, size: 13 }) + multi(100, 128, 'Make what is needed, when it is needed, in the amount needed', 20, { size: 10 }) + txt(100, 218, 'Takt, flow, pull', { size: 10, fill: BLU });
    b += rect(180, 82, 120, 150, PANEL, GRN) + txt(240, 108, 'Jidoka', { bold: 1, size: 13 }) + multi(240, 128, 'Machines and people stop when an abnormality occurs; defects are not passed on', 20, { size: 10 }) + txt(240, 218, 'Detect, stop, fix, prevent', { size: 10, fill: GRN });
    b += rect(30, 240, 280, 38, PANEL, LINE) + txt(170, 255, 'Standardized work, levelled production (heijunka),', { size: 10 }) + txt(170, 270, 'stable processes, continuous improvement (kaizen)', { size: 10 });
    return svg(340, 290, 'Two pillars of the Toyota Production System', 'A house diagram. The roof is the goal, the two pillars are Just-in-Time and Jidoka, and the base is standardized work, levelled production, stable processes and kaizen.', b);
  };
  /* Four-step practical cycle. */
  V.cycle = function () {
    var st = [['1 Detect', 'Notice the abnormality, ideally where it occurs'], ['2 Stop', 'Stop or prevent further abnormal processing'], ['3 Correct', 'Fix the immediate condition and contain suspect units'], ['4 Prevent', 'Investigate the cause and stop it coming back']], b = '';
    st.forEach(function (s, i) { var x = 10 + i * 160; b += rect(x, 24, 142, 96, PANEL, i === 3 ? GRN : ACC) + txt(x + 71, 48, s[0], { bold: 1, size: 14 }) + multi(x + 71, 68, s[1], 22, { size: 10.5 }); if (i < 3) b += '<path d="M' + (x + 144) + ' 72 L' + (x + 158) + ' 72" stroke="' + ACC + '" stroke-width="2" marker-end="url(#a)"/>'; });
    b = '<defs><marker id="a" markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto"><path d="M0 0 L8 4 L0 8 Z" fill="' + ACC + '"/></marker></defs>' + b + txt(325, 142, 'A practical teaching model. Real procedures differ by process and site.', { size: 10, fill: '#9A9288' });
    return svg(650, 154, 'Four practical elements of Jidoka', 'Four boxes in sequence: detect, stop, correct, prevent recurrence.', b);
  };
  /* Control limits and specification limits on a run chart. */
  V.limits = function (o) {
    o = o || {}; var xs = o.data || [10.02, 9.98, 10.01, 10.03, 9.99, 10.0, 10.04, 10.02, 10.05, 10.07, 10.08, 10.1, 10.12, 10.14], W = 520, H = 220, lo = 9.7, hi = 10.3, usl = 10.25, lsl = 9.75, ucl = o.ucl || 10.09, lcl = o.lcl || 9.91, mean = o.mean || 10.0;
    function Y(v) { return 20 + (hi - v) / (hi - lo) * 170; }
    var b = '<line x1="50" x2="500" y1="' + Y(usl) + '" y2="' + Y(usl) + '" stroke="' + RED + '" stroke-width="2"/>' + txt(505, Y(usl) + 4, 'USL', { anchor: 'start', size: 11, fill: RED }) + '<line x1="50" x2="500" y1="' + Y(lsl) + '" y2="' + Y(lsl) + '" stroke="' + RED + '" stroke-width="2"/>' + txt(505, Y(lsl) + 4, 'LSL', { anchor: 'start', size: 11, fill: RED });
    b += '<line x1="50" x2="500" y1="' + Y(ucl) + '" y2="' + Y(ucl) + '" stroke="' + YEL + '" stroke-dasharray="6 4"/>' + txt(505, Y(ucl) + 4, 'UCL', { anchor: 'start', size: 11, fill: YEL }) + '<line x1="50" x2="500" y1="' + Y(lcl) + '" y2="' + Y(lcl) + '" stroke="' + YEL + '" stroke-dasharray="6 4"/>' + txt(505, Y(lcl) + 4, 'LCL', { anchor: 'start', size: 11, fill: YEL }) + '<line x1="50" x2="500" y1="' + Y(mean) + '" y2="' + Y(mean) + '" stroke="' + LINE + '"/>' + txt(505, Y(mean) + 4, 'Mean', { anchor: 'start', size: 11 });
    var pts = xs.map(function (v, i) { return [50 + i * (450 / (xs.length - 1)), Y(v)]; }); b += '<polyline fill="none" stroke="' + BLU + '" stroke-width="2" points="' + pts.map(function (p) { return p.join(','); }).join(' ') + '"/>';
    xs.forEach(function (v, i) { var out = v > ucl || v < lcl; b += '<circle cx="' + pts[i][0] + '" cy="' + pts[i][1] + '" r="' + (out ? 5 : 3.5) + '" fill="' + (out ? RED : BLU) + '"/>'; });
    b += txt(275, 214, 'Consecutive units (illustrative data)', { size: 11 });
    return svg(W + 40, H, 'Control limits versus specification limits', 'A run chart. Control limits (yellow dashed) sit inside the specification limits (red). The later points drift upward and cross the upper control limit while still inside specification.', b);
  };
  /* The five-station line, used on lesson pages. cfg: highlighted station and label per station. */
  V.line = function (names, o) {
    o = o || {}; var n = names.length, w = 100, b = '';
    names.forEach(function (nm, i) { var x = 12 + i * (w + 14), f = o.flag === i ? RED : LINE; b += rect(x, 40, w, 62, PANEL, f, 6) + txt(x + w / 2, 58, 'Station ' + (i + 1), { size: 10, fill: '#9A9288' }) + multi(x + w / 2, 74, nm, 14, { size: 11 }); if (i < n - 1) b += '<path d="M' + (x + w + 1) + ' 71 L' + (x + w + 13) + ' 71" stroke="' + ACC + '" stroke-width="2"/>'; if (o.lights) b += '<circle cx="' + (x + w / 2) + '" cy="26" r="8" fill="' + (o.lights[i] || GRN) + '"/>'; });
    if (o.caption) b += txt(12 + n * (w + 14) / 2, 128, o.caption, { size: 10.5, fill: '#9A9288' });
    return svg(12 + n * (w + 14), 140, o.title || 'Production line', o.desc || 'Stations in sequence with Andon lights above each.', b);
  };
  /* Andon signals */
  V.andon = function () {
    var items = [[GRN, 'Green', 'Normal operation'], [YEL, 'Yellow', 'Assistance requested'], [RED, 'Red', 'Line stopped or critical abnormality'], ['#F0F0F0', 'White (some sites)', 'Cycle complete or other local meaning']], b = '';
    items.forEach(function (it, i) { var x = 20 + i * 130; b += '<circle cx="' + (x + 40) + '" cy="40" r="22" fill="' + it[0] + '"/>' + txt(x + 40, 84, it[1], { bold: 1, size: 12 }) + multi(x + 40, 100, it[2], 18, { size: 10 }); });
    return svg(540, 158, 'Illustrative Andon colour conventions', 'Four coloured lamps: green normal, yellow assistance, red stopped, white site-specific. Meanings vary by site.', b + txt(270, 152, 'Illustrative only. Use your site\'s own standard.', { size: 10, fill: '#9A9288' }));
  };
  /* Timeline of response: detection, notification, response, containment, recovery. */
  V.timeline = function (o) {
    o = o || { seg: [['Detection', 2], ['Notification', 1], ['Response', 4], ['Containment', 6], ['Fix', 10], ['Restart check', 3]] };
    var tot = o.seg.reduce(function (a, s) { return a + s[1]; }, 0), x = 20, W = 520, b = '', cols = [BLU, ACC, YEL, GRN, RED, '#A58BD6'];
    o.seg.forEach(function (s, i) { var w = s[1] / tot * W; b += rect(x, 40, w, 36, cols[i % cols.length], 'none', 2) + (w > 46 ? txt(x + w / 2, 62, s[1] + ' min', { fill: '#111', size: 11, bold: 1 }) : '') + txt(x + w / 2, i % 2 ? 98 : 32, s[0], { size: 10.5 }); x += w; });
    return svg(560, 128, o.title || 'Response timeline', 'Segments of one response: ' + o.seg.map(function (s) { return s[0] + ' ' + s[1] + ' minutes'; }).join(', ') + '.', b + txt(280, 122, 'Illustrative minutes. Total ' + tot + ' min.', { size: 10, fill: '#9A9288' }));
  };
  /* Horizontal bars: items [[label, value, color?]] */
  V.hbars = function (items, o) {
    o = o || {}; var max = o.max || Math.max.apply(null, items.map(function (i) { return i[1]; })) * 1.1 || 1, rowH = 28, b = '';
    items.forEach(function (it, i) { var y = 10 + i * rowH, w = it[1] / max * 280; b += txt(215, y + 16, it[0], { anchor: 'end', size: 11 }) + rect(225, y + 3, Math.max(1, w), 18, it[2] || ACC, 'none', 2) + txt(231 + w, y + 17, (o.fmt ? o.fmt(it[1]) : it[1]) + (o.unit ? ' ' + o.unit : ''), { anchor: 'start', size: 11 }); });
    return svg(585, 20 + items.length * rowH, o.title || 'Bar chart', (o.title || 'Bar chart') + ': ' + items.map(function (i) { return i[0] + ' ' + i[1]; }).join('; '), b);
  };
  /* Pareto */
  V.pareto = function (items, o) {
    var tot = items.reduce(function (a, i) { return a + i[1]; }, 0), W = 520, H = 230, bw = 380 / items.length, cum = 0, b = '', pts = [];
    var max = Math.max.apply(null, items.map(function (i) { return i[1]; }));
    items.forEach(function (it, i) { var h = it[1] / tot * 150, x = 50 + i * bw; b += rect(x + 4, 180 - h, bw - 8, h, ACC, 'none', 2) + txt(x + bw / 2, 196, it[0], { size: 9.5 }) + txt(x + bw / 2, 176 - h, it[1], { size: 10 }); cum += it[1]; pts.push([x + bw / 2, 180 - cum / tot * 150]); });
    b += '<polyline fill="none" stroke="' + BLU + '" stroke-width="2" points="' + pts.map(function (p) { return p.join(','); }).join(' ') + '"/>' + pts.map(function (p) { return '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="3" fill="' + BLU + '"/>'; }).join('') + txt(438, 14, 'cumulative %', { size: 10, fill: BLU, anchor: 'start' }) + ['100%|30', '50%|105', '0|180'].map(function (t) { t = t.split('|'); return '<line x1="432" x2="437" y1="' + t[1] + '" y2="' + t[1] + '" stroke="' + BLU + '"/>' + txt(441, +t[1] + 4, t[0], { size: 9.5, fill: BLU, anchor: 'start' }); }).join('') + txt(250, 220, (o && o.caption) || '', { size: 10, fill: '#9A9288' });
    return svg(W, H, (o && o.title) || 'Pareto chart', 'Bars sorted by count with a cumulative line. ' + items.map(function (i) { return i[0] + ' ' + i[1]; }).join(', '), b);
  };
  /* Fishbone */
  V.fishbone = function (effect, cats) {
    var b = '<line x1="30" y1="130" x2="470" y2="130" stroke="' + ACC + '" stroke-width="3"/><polygon points="470,130 458,123 458,137" fill="' + ACC + '"/>' + rect(480, 108, 110, 44, PANEL, ACC) + multi(535, 127, effect, 16, { size: 10.5 });
    cats.forEach(function (c, i) { var top = i % 2 === 0, x = 70 + Math.floor(i / 2) * 150, y0 = top ? 30 : 230; b += '<line x1="' + x + '" y1="' + y0 + '" x2="' + (x + 70) + '" y2="130" stroke="' + LINE + '" stroke-width="2"/>' + txt(x, top ? 20 : 248, c[0], { bold: 1, size: 12, fill: ACC }); c[1].forEach(function (s, j) { var yy = top ? 48 + j * 22 : 212 - j * 22; b += txt(x + (top ? 10 + j * 6 : 10 + j * 6), yy, s, { size: 9.5, anchor: 'start' }); }); });
    return svg(600, 260, 'Cause and effect (fishbone) diagram for ' + effect, 'A fishbone with categories ' + cats.map(function (c) { return c[0]; }).join(', ') + ' leading to ' + effect + '.', b);
  };
  /* Detection tradeoff: sensitivity vs miss and false alarm (illustrative curves). */
  V.tradeoff = function (sens) {
    var W = 520, H = 220, b = '', pts1 = [], pts2 = [];
    for (var i = 0; i <= 20; i++) { var s = i / 20, miss = Math.max(0.01, 1 - Math.min(0.99, 0.9 * (0.5 + s))) * 100, fa = s * s * 25; pts1.push([50 + s * 440, 190 - miss / 100 * 150]); pts2.push([50 + s * 440, 190 - fa / 100 * 150 * 3]); }
    b += '<polyline fill="none" stroke="' + RED + '" stroke-width="2" points="' + pts1.map(function (p) { return p.join(','); }).join(' ') + '"/><polyline fill="none" stroke="' + YEL + '" stroke-width="2" points="' + pts2.map(function (p) { return p.join(','); }).join(' ') + '"/>' + txt(490, 66, 'Missed detections', { fill: RED, size: 11, anchor: 'end' }) + txt(490, 168, 'False alarms', { fill: YEL, size: 11, anchor: 'end' }) + '<line x1="50" y1="190" x2="490" y2="190" stroke="' + LINE + '"/>' + txt(270, 212, 'Detection sensitivity setting, low to high (illustrative shape)', { size: 11 });
    if (sens != null) b += '<line x1="' + (50 + sens * 440) + '" y1="30" x2="' + (50 + sens * 440) + '" y2="190" stroke="' + BLU + '" stroke-dasharray="4 4"/>';
    return svg(W, H, 'Sensitivity trade-off', 'Missed detections fall as sensitivity rises, while false alarms rise. Illustrative curves, not measured data.', b);
  };
  /* Cost of escape: stage vs relative effort (illustrative). */
  V.escapeCost = function () {
    return V.hbars([['At the station (source)', 1, GRN], ['At the next station', 3, BLU], ['At final inspection', 10, YEL], ['In the customer\'s hands', 100, RED]], { title: 'Illustrative relative cost of a defect by where it is found', unit: 'x', max: 110 }) + '<p class="jd-sub">Illustrative multipliers to show the principle that cost grows with distance travelled. They are not measured values; measure your own.</p>';
  };
})(typeof window !== 'undefined' ? window : globalThis);
