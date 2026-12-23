/* Theory of Constraints academy: SVG figures. Each returns an HTML string with a title and description. No DOM access.
   Figures are drawn for a dark panel; the site keeps .fig and simulator panels dark in the light look too. */
(function (g) {
  var JD = g.JD = g.JD || {}, V = JD.viz, esc = V.esc, svg = V.svg, txt = V.txt, rect = V.rect, multi = V.multi, CO = V.colors, F = V.figs;
  var INK = CO.ink, LINE = CO.line, ACC = CO.acc, GRN = CO.green, YEL = CO.yellow, RED = CO.red, BLU = CO.blue, PANEL = '#221F1C', MUT = '#9A9288';
  function arrow(x1, y1, x2, y2, col, dash) { var a = Math.atan2(y2 - y1, x2 - x1), hx = x2 - 9 * Math.cos(a), hy = y2 - 9 * Math.sin(a); return '<line x1="' + x1 + '" y1="' + y1 + '" x2="' + hx + '" y2="' + hy + '" stroke="' + (col || INK) + '" stroke-width="1.6"' + (dash ? ' stroke-dasharray="5 4"' : '') + '/><polygon points="' + x2 + ',' + y2 + ' ' + (hx - 5 * Math.sin(a)) + ',' + (hy + 5 * Math.cos(a)) + ' ' + (hx + 5 * Math.sin(a)) + ',' + (hy - 5 * Math.cos(a)) + '" fill="' + (col || INK) + '"/>'; }
  V.arrow = arrow;
  function fmt(x, d) { return JD.calc.round(x, d == null ? 1 : d); }

  /* A line of stations with capacity bars. items: [{name, cap, q?}] demand: number. The lowest capacity is marked. */
  V.lineCaps = function (items, o) {
    o = o || {}; var n = items.length, W = 640, bw = Math.min(96, (W - 60) / n - 14), max = Math.max.apply(null, items.map(function (i) { return i.cap; }).concat([o.demand || 0])) * 1.12, H = 290, b = '', mi = 0, TOP = 40;
    var yLine = o.demand ? 190 - o.demand / max * 150 : null;
    items.forEach(function (it, i) { if (it.cap < items[mi].cap) mi = i; });
    items.forEach(function (it, i) {
      var x = 40 + i * (bw + 14), h = it.cap / max * 150, isC = i === mi && !o.noMark, top = 190 - h, ly = 184 - h, inside = yLine != null && Math.abs(ly - yLine) < 16 + 3;
      b += rect(x, top, bw, h, isC ? RED : BLU, 'none', 2);
      /* a bar value that would sit on the demand line goes inside the bar, in dark type */
      b += inside ? txt(x + bw / 2, top + 17, fmt(it.cap, o.dp == null ? 1 : o.dp), { size: 12, bold: true, fill: '#131110' }) : txt(x + bw / 2, ly, fmt(it.cap, o.dp == null ? 1 : o.dp), { size: 11, bold: isC });
      b += multi(x + bw / 2, 208, it.name, 13, { size: 10 }); if (i < n - 1) b += arrow(x + bw + 1, 120, x + bw + 13, 120, MUT);
    });
    var dem = o.demand ? Math.round(o.demand * 10) / 10 : 0, takt = o.demand && o.minPerDay ? Math.round(o.minPerDay / o.demand * 100) / 100 : null;
    if (o.demand) {
      /* dark halo under a thicker, brighter dashed line so it shows on bars and background in both looks */
      b += '<line x1="30" x2="' + (W - 10) + '" y1="' + yLine + '" y2="' + yLine + '" stroke="#131110" stroke-width="5" opacity=".85"/><line x1="30" x2="' + (W - 10) + '" y1="' + yLine + '" y2="' + yLine + '" stroke="#F2D27A" stroke-width="2.4" stroke-dasharray="9 5"/>';
      var l1 = 'Demand rate: ' + dem + ' ' + (o.demandUnit || 'units a day'), l2 = takt ? 'Takt time = ' + o.minPerDay + ' min \u00F7 ' + dem + ' = ' + takt + ' min a unit' : 'Takt time = available minutes \u00F7 this rate';
      b += rect(W - 290, 36 - TOP + 4, 280, 36, '#131110', '#F2D27A', 4) + '<line x1="' + (W - 280) + '" x2="' + (W - 258) + '" y1="' + (36 - TOP + 15) + '" y2="' + (36 - TOP + 15) + '" stroke="#F2D27A" stroke-width="2.4" stroke-dasharray="6 3"/>' + txt(W - 250, 36 - TOP + 19, l1, { anchor: 'start', size: 11, fill: '#F2D27A', bold: true }) + txt(W - 280, 36 - TOP + 35, l2, { anchor: 'start', size: 10, fill: '#E7DFD2' });
    }
    b += txt(20, 22 - TOP + 12, o.unit || 'units per day', { anchor: 'start', size: 10.5, fill: MUT });
    var body = '<g transform="translate(0,' + TOP + ')">' + b + '</g>';
    return svg(W, H, o.title || 'Capacity of each station', 'Capacity per station: ' + items.map(function (i) { return i.name + ' ' + fmt(i.cap); }).join(', ') + (o.demand ? '. Demand rate ' + dem + ' units a day' + (takt ? ', which is a takt time of ' + takt + ' minutes a unit' : '') + '.' : '') + ' The lowest is ' + items[mi].name + '.', body);
  };
  /* Two bars per station: formula capacity and simulated output, so the learner can see the difference. */
  V.formulaVsSim = function (names, formula, sim, o) {
    o = o || {}; var n = names.length, W = 660, H = 260, gw = (W - 70) / n, max = Math.max.apply(null, formula.concat(sim)) * 1.12 || 1, b = '';
    names.forEach(function (nm, i) { var x = 50 + i * gw, h1 = formula[i] / max * 160, h2 = sim[i] / max * 160; b += rect(x + 4, 200 - h1, gw / 2 - 6, h1, BLU, 'none', 2) + rect(x + gw / 2, 200 - h2, gw / 2 - 6, h2, GRN, 'none', 2) + txt(x + gw / 4, 196 - h1, fmt(formula[i]), { size: 9.5 }) + txt(x + gw * 0.73, 196 - h2, fmt(sim[i]), { size: 9.5 }) + multi(x + gw / 2, 216, nm, 12, { size: 9.5 }); });
    b += rect(52, 14, 12, 10, BLU) + txt(70, 23, o.a || 'Capacity by formula (no queues, average losses)', { anchor: 'start', size: 10 }) + rect(52, 32, 12, 10, GRN) + txt(70, 41, o.b || 'Output per day in the simulation', { anchor: 'start', size: 10 });
    return svg(W, H, 'Formula capacity against simulated output', 'For each station the formula capacity and the simulated output. ' + names.map(function (n, i) { return n + ' formula ' + fmt(formula[i]) + ', simulated ' + fmt(sim[i]); }).join('; '), b);
  };
  /* time series: series [{label, color, pts:[[x,y]]}] */
  V.series = function (series, o) {
    o = o || {}; var W = o.w || 640, H = o.h || 220, xs = [], ys = []; series.forEach(function (s) { s.pts.forEach(function (p) { xs.push(p[0]); ys.push(p[1]); }); });
    if (!xs.length) return svg(W, 60, o.title || 'Chart', 'No data yet', txt(W / 2, 34, 'No data yet', { fill: MUT }));
    var x0 = Math.min.apply(null, xs), x1 = Math.max.apply(null, xs) || 1, y1 = (o.ymax != null ? o.ymax : Math.max.apply(null, ys) * 1.1) || 1, y0 = o.ymin || 0, L = 48, R = W - 14, T = 18, Bm = H - 34;
    function X(x) { return L + (x - x0) / Math.max(1e-9, x1 - x0) * (R - L); } function Y(y) { return Bm - (y - y0) / Math.max(1e-9, y1 - y0) * (Bm - T); }
    var b = '<line x1="' + L + '" y1="' + Bm + '" x2="' + R + '" y2="' + Bm + '" stroke="' + LINE + '"/><line x1="' + L + '" y1="' + T + '" x2="' + L + '" y2="' + Bm + '" stroke="' + LINE + '"/>';
    for (var k = 0; k <= 4; k++) { var yv = y0 + (y1 - y0) * k / 4; b += txt(L - 6, Y(yv) + 4, fmt(yv, yv < 10 ? 1 : 0), { anchor: 'end', size: 9.5, fill: MUT }); }
    (o.bands || []).forEach(function (bd) { b += '<rect x="' + L + '" y="' + Y(bd[1]) + '" width="' + (R - L) + '" height="' + Math.max(0, Y(bd[0]) - Y(bd[1])) + '" fill="' + bd[2] + '" opacity=".14"/>'; });
    series.forEach(function (s, si) { if (!s.pts.length) return; b += '<polyline fill="none" stroke="' + s.color + '" stroke-width="' + (s.w || 2) + '"' + (s.dash ? ' stroke-dasharray="5 4"' : '') + ' points="' + s.pts.map(function (p) { return X(p[0]).toFixed(1) + ',' + Y(p[1]).toFixed(1); }).join(' ') + '"/>' + rect(L + 8 + si * 150, H - 18, 10, 8, s.color) + txt(L + 22 + si * 150, H - 10, s.label, { anchor: 'start', size: 9.5 }); });
    b += txt(R, H - 10, o.xlabel || '', { anchor: 'end', size: 9.5, fill: MUT });
    return svg(W, H, o.title || 'Chart over time', (o.title || 'Chart') + '. ' + series.map(function (s) { var last = s.pts[s.pts.length - 1]; return s.label + (last ? ' ends at ' + fmt(last[1]) : ''); }).join('; '), b);
  };
  /* stacked horizontal bars of station time: busy, setup, down, blocked, starved */
  V.timeSplit = function (rows, o) {
    var W = 660, rowH = 26, H = 40 + rows.length * rowH, cols = [GRN, BLU, RED, YEL, '#55504A'], lab = ['working', 'changeover', 'down', 'blocked', 'starved'], b = '';
    rows.forEach(function (r, i) { var y = 30 + i * rowH, x = 170; b += txt(160, y + 14, r.name, { anchor: 'end', size: 10.5 }); [r.util, r.setup, r.down, r.blocked, r.starved].forEach(function (v, k) { var w = Math.max(0, v) / 100 * 440; if (w > 0) b += rect(x, y + 3, w, 16, cols[k], 'none', 0) + (w > 26 ? txt(x + w / 2, y + 15, Math.round(v) + '%', { size: 9, fill: '#141210' }) : ''); x += w; }); });
    lab.forEach(function (l, k) { b += rect(170 + k * 92, 8, 10, 9, cols[k]) + txt(184 + k * 92, 16, l, { anchor: 'start', size: 9.5 }); });
    return svg(W, H, (o && o.title) || 'Where each station spent its time', rows.map(function (r) { return r.name + ': working ' + Math.round(r.util) + '%, changeover ' + Math.round(r.setup) + '%, down ' + Math.round(r.down) + '%, blocked ' + Math.round(r.blocked) + '%, starved ' + Math.round(r.starved) + '%'; }).join('. '), b);
  };
  /* bars for comparing strategies */
  V.compareBars = function (rows, key, o) {
    o = o || {}; var max = Math.max.apply(null, rows.map(function (r) { return Math.abs(r[key]); })) * 1.15 || 1, W = 640, rowH = 26, H = 16 + rows.length * rowH, b = '';
    rows.forEach(function (r, i) { var y = 8 + i * rowH, w = Math.abs(r[key]) / max * 330; b += txt(230, y + 15, r.name, { anchor: 'end', size: 10.5 }) + rect(240, y + 3, Math.max(1, w), 16, r[key] < 0 ? RED : (r.color || ACC), 'none', 2) + txt(246 + w, y + 15, (o.fmt ? o.fmt(r[key]) : fmt(r[key])) + (o.unit ? ' ' + o.unit : ''), { anchor: 'start', size: 10 }); });
    return svg(W, H, o.title || key, (o.title || key) + ': ' + rows.map(function (r) { return r.name + ' ' + fmt(r[key]); }).join('; '), b);
  };
  /* buffer zones bar with a marker */
  V.bufferBar = function (pen, o) { var W = 520, b = rect(20, 20, 160, 26, GRN, 'none', 0) + rect(180, 20, 160, 26, YEL, 'none', 0) + rect(340, 20, 160, 26, RED, 'none', 0), x = 20 + Math.max(0, Math.min(1.2, pen)) * 480; b += '<line x1="' + x + '" x2="' + x + '" y1="12" y2="56" stroke="#fff" stroke-width="3"/>' + txt(x, 72, Math.round(pen * 100) + '% of the buffer used', { size: 11 }) + txt(100, 37, 'green', { fill: '#141210', size: 11 }) + txt(260, 37, 'yellow', { fill: '#141210', size: 11 }) + txt(420, 37, 'red', { fill: '#141210', size: 11 }); return svg(W, 82, 'Buffer penetration', 'The marker is at ' + Math.round(pen * 100) + '% of the buffer, in the ' + JD.calc.bufferZone(pen) + ' zone.', b); };

  /* ------------ named figures for lessons ------------ */
  F.chain = function () { /* a chain is as strong as its weakest link */
    var b = ''; for (var i = 0; i < 7; i++) { var x = 40 + i * 78, weak = i === 4; b += '<ellipse cx="' + (x + 30) + '" cy="70" rx="34" ry="20" fill="none" stroke="' + (weak ? RED : INK) + '" stroke-width="' + (weak ? 3 : 7) + '"/>'; }
    b += txt(330, 120, 'Strengthening any link except the weak one does not raise the load the chain can carry.', { size: 11.5 });
    return svg(640, 140, 'A chain and its weakest link', 'Seven links; one thin link limits the chain.', b);
  };
  F.funnel = function () { var b = '', st = [['Saw', 120], ['Press', 110], ['Weld', 80], ['Paint', 140], ['Pack', 160]]; st.forEach(function (s, i) { var x = 30 + i * 120, w = s[1] / 160 * 90; b += '<path d="M' + (x + 50 - 45) + ',30 L' + (x + 50 + 45) + ',30 L' + (x + 50 + w / 2) + ',110 L' + (x + 50 - w / 2) + ',110 Z" fill="' + (s[1] === 80 ? RED : BLU) + '" opacity=".85"/>' + txt(x + 50, 132, s[0] + ' ' + s[1] + '/day', { size: 11 }); if (i < 4) b += arrow(x + 98, 70, x + 118, 70, MUT); }); b += txt(330, 160, 'Output of the whole line = 80 a day, the narrowest neck.', { size: 11.5, fill: ACC }); return svg(660, 172, 'Five funnels in series', 'Saw 120, press 110, weld 80, paint 140, pack 160 units a day; the line delivers 80.', b); };
  F.fivesteps = function () {
    var steps = ['1 Identify the constraint', '2 Decide how to exploit it', '3 Subordinate everything else', '4 Elevate the constraint', '5 If it moved, go back to 1. Do not let inertia become the constraint'], b = '', cx = 300, cy = 160, rx = 200, ry = 108, pos = [];
    steps.forEach(function (s, i) { var a = -Math.PI / 2 + i * 2 * Math.PI / 5, x = cx + rx * Math.cos(a), y = cy + ry * Math.sin(a); pos.push([x, y]); b += rect(x - 85, y - 29, 170, 58, PANEL, i === 0 ? RED : ACC, 6) + multi(x, y + 4 - ((multi(0, 0, s, 26, { size: 10.5 }).match(/<text/g) || []).length - 1) * 6.75, s, 26, { size: 10.5 }); });
    pos.forEach(function (p, i) { var q = pos[(i + 1) % 5], mx = (p[0] + q[0]) / 2, my = (p[1] + q[1]) / 2, px = cx + 0.55 * (mx - cx), py = cy + 0.55 * (my - cy), dx = q[0] - p[0], dy = q[1] - p[1], d = Math.sqrt(dx * dx + dy * dy); dx /= d; dy /= d; b += arrow(px - 13 * dx, py - 13 * dy, px + 13 * dx, py + 13 * dy, MUT); });
    b += txt(cx, cy + 4, 'Goal: more', { size: 11, fill: ACC }) + txt(cx, cy + 20, 'throughput', { size: 11, fill: ACC });
    return svg(600, 320, 'The Five Focusing Steps as a cycle', 'Identify, exploit, subordinate, elevate, and go back to identify when the constraint moves, without letting inertia become the constraint.', b);
  };
  F.dbr = function () {
    var b = '', xs = [10, 102, 194, 358, 450, 542], names = ['Release', 'Cut', 'Form', 'Weld (drum)', 'Pack', 'Ship'];
    xs.forEach(function (x, i) { b += rect(x, 90, 78, 46, i === 3 ? '#3A1F1A' : i === 5 ? PANEL : PANEL, i === 3 ? RED : i === 5 ? GRN : LINE, 4) + multi(x + 39, 117, names[i], 12, { size: 11, bold: i === 3 }); });
    b += rect(286, 96, 62, 34, 'none', YEL, 3) + txt(317, 117, 'buffer', { size: 10, fill: YEL });
    [[88, 102], [180, 194], [272, 286], [348, 358], [436, 450], [528, 542]].forEach(function (p) { b += arrow(p[0], 113, p[1] - 1, 113, MUT); });
    b += '<path d="M397,90 C397,30 49,30 49,86" fill="none" stroke="' + ACC + '" stroke-width="2.2" stroke-dasharray="7 5"/><path d="M49,90 L44,79 L54,79Z" fill="' + ACC + '"/>' + txt(223, 36, 'Rope: release is tied to the drum, one buffer-length ahead', { size: 11, fill: ACC });
    b += txt(397, 160, 'Drum: the constraint\u2019s schedule sets the pace', { size: 10.5 }) + txt(317, 178, 'Buffer: time that protects the drum', { size: 10.5, fill: YEL });
    return svg(650, 190, 'Drum-Buffer-Rope', 'The constraint is the drum, a time buffer sits in front of it, and a rope ties material release to the drum schedule.', b);
  };
  F.sdbr = function () {
    var b = rect(30, 70, 110, 46, PANEL, LINE, 4) + txt(85, 98, 'Order release', { size: 11 }) + rect(200, 70, 220, 46, PANEL, LINE, 4) + txt(310, 98, 'The whole plant (no internal constraint)', { size: 10.5 }) + rect(480, 70, 110, 46, PANEL, GRN, 4) + txt(535, 98, 'Due date', { size: 11 });
    b += arrow(142, 93, 198, 93, MUT) + arrow(422, 93, 478, 93, MUT) + rect(150, 140, 440, 22, 'none', YEL, 3) + txt(370, 156, 'Shipping buffer: release = due date minus the buffer', { size: 10.5, fill: YEL });
    b += txt(310, 40, 'The market is the constraint; capacity is checked by load control, not a detailed drum schedule', { size: 10.5, fill: ACC });
    return svg(620, 180, 'Simplified Drum-Buffer-Rope', 'Orders are released a shipping buffer ahead of their due date; the market is treated as the constraint.', b);
  };
  F.zones = function () { return V.bufferBar(0.55); };
  F.tioe = function () {
    var b = rect(30, 40, 170, 90, PANEL, GRN, 6) + txt(115, 68, 'Throughput (T)', { bold: 1, size: 12 }) + multi(115, 88, 'Sales revenue minus totally variable cost', 22, { size: 10 });
    b += rect(235, 40, 170, 90, PANEL, BLU, 6) + txt(320, 68, 'Investment (I)', { bold: 1, size: 12 }) + multi(320, 88, 'Money tied up in things the system intends to sell, and in assets', 24, { size: 10 });
    b += rect(440, 40, 170, 90, PANEL, RED, 6) + txt(525, 68, 'Operating expense (OE)', { bold: 1, size: 12 }) + multi(525, 88, 'Money spent turning I into T', 22, { size: 10 });
    b += txt(320, 160, 'Net profit = T - OE      ROI = (T - OE) / I      Productivity = T / OE      Turns = T / I', { size: 11, fill: ACC });
    return svg(640, 180, 'The three TOC measures', 'Throughput, investment and operating expense, and the ratios built from them.', b);
  };
  F.ec = function (a) {
    a = a || {}; var b = '', box = function (x, y, t, h, c) { return rect(x, y, 170, 60, PANEL, c || LINE, 6) + txt(x + 85, y + 16, h, { size: 9.5, fill: MUT }) + multi(x + 85, y + 33, t, 26, { size: 10.5 }); };
    b += box(20, 95, a.A || 'Run the plant profitably', 'A objective') + box(240, 30, a.B || 'Keep unit cost low', 'B need') + box(240, 160, a.C || 'Deliver on time', 'C need') + box(460, 30, a.D || 'Run large batches', 'D want', YEL) + box(460, 160, a.E || 'Run small batches', "D' want", YEL);
    b += arrow(238, 60, 192, 115, MUT) + arrow(238, 190, 192, 140, MUT) + arrow(458, 60, 412, 60, MUT) + arrow(458, 190, 412, 190, MUT) + '<line x1="545" y1="92" x2="545" y2="158" stroke="' + RED + '" stroke-width="2.5"/>' + txt(560, 130, 'conflict', { anchor: 'start', size: 10, fill: RED });
    return svg(650, 235, 'Evaporating Cloud', 'Objective A needs B and C; B needs D, C needs D-prime; D and D-prime conflict. Assumptions sit under each arrow.', b);
  };
  F.vati = function () {
    var b = '', y = 150; function node(x, yy, c) { return '<circle cx="' + x + '" cy="' + yy + '" r="8" fill="' + (c || BLU) + '"/>'; }
    /* V */ b += node(70, 150) + node(40, 90) + node(100, 90) + node(20, 40) + node(60, 40) + node(80, 40) + node(120, 40) + '<path d="M70,150 L40,90 L20,40 M40,90 L60,40 M70,150 L100,90 L80,40 M100,90 L120,40" stroke="' + INK + '" fill="none"/>' + txt(70, 185, 'V: one material,', { size: 10 }) + txt(70, 198, 'many products', { size: 10 });
    /* A */ b += node(230, 40) + node(200, 100) + node(260, 100) + node(180, 150) + node(215, 150) + node(245, 150) + node(280, 150) + '<path d="M230,40 L200,100 L180,150 M200,100 L215,150 M230,40 L260,100 L245,150 M260,100 L280,150" stroke="' + INK + '" fill="none"/>' + txt(230, 185, 'A: many parts,', { size: 10 }) + txt(230, 198, 'one assembly', { size: 10 });
    /* T */ b += [340, 370, 400, 430].map(function (x) { return node(x, 150) + node(x, 110); }).join('') + node(385, 60) + '<path d="M340,150 L340,110 M370,150 L370,110 M400,150 L400,110 M430,150 L430,110 M340,110 L385,60 M370,110 L385,60 M400,110 L385,60 M430,110 L385,60" stroke="' + INK + '" fill="none"/>' + txt(385, 185, 'T: common parts,', { size: 10 }) + txt(385, 198, 'many final assemblies', { size: 10 });
    /* I */ b += [40, 80, 120, 160].map(function (x) { return node(520, 30 + x / 1.2); }).join('') + '<line x1="520" y1="63" x2="520" y2="163" stroke="' + INK + '"/>' + txt(520, 185, 'I: one line', { size: 10 });
    return svg(600, 212, 'V, A, T and I plant structures', 'Four product-flow structures with different constraint behaviour.', b);
  };
  F.kingman = function () {
    var pts = []; for (var u = 0.3; u <= 0.96; u += 0.02) pts.push([u * 100, JD.calc.kingman(u, 1, 1, 1)]);
    var pts2 = []; for (var u2 = 0.3; u2 <= 0.96; u2 += 0.02) pts2.push([u2 * 100, JD.calc.kingman(u2, 0.5, 0.5, 1)]);
    return V.series([{ label: 'high variability (ca = cs = 1)', color: RED, pts: pts }, { label: 'low variability (ca = cs = 0.5)', color: GRN, pts: pts2 }], { title: 'Queue time grows sharply as utilization nears 100%', xlabel: 'utilization %', ymax: 25 });
  };
  F.localglobal = function () {
    var b = rect(30, 40, 270, 120, PANEL, RED, 6) + txt(165, 64, 'Every station kept 100% busy', { bold: 1, size: 11.5 }) + multi(165, 88, 'Saw and press run flat out. Weld can take 80 a day. Work piles up in front of weld. Output: 80 a day, with 400 units on the floor and long lead times.', 46, { size: 10 });
    b += rect(340, 40, 270, 120, PANEL, GRN, 6) + txt(475, 64, 'Release paced to the weld cells', { bold: 1, size: 11.5 }) + multi(475, 88, 'Saw and press idle part of the day. Weld runs every available minute. Output: 80 a day, with a small buffer and short lead times.', 46, { size: 10 });
    return svg(640, 175, 'Local and global optimization', 'Keeping every station busy raises work in process, not output.', b);
  };
  F.crt = function () { return JD.tp ? JD.tp.example('crt') : ''; };
  F.migration = function () {
    var T = JD.toc, a = T.plan(T.factory()), b2 = T.plan(T.applyActions(T.factory(), ['e1']).cfg), m = function (p) { return p.stations.map(function (s) { return { name: s.name, cap: s.relCap }; }); };
    return '<div class="tc-two">' + V.lineCaps(m(a), { title: 'Before: two weld cells', unit: 'units of release a day (formula)' }) + V.lineCaps(m(b2), { title: 'After a third weld cell: Forming limits', unit: 'units of release a day (formula)' }) + '</div>';
  };
  F.ccpm = function () { var b = '', tasks = [['A', 0, 50, 'R1'], ['B', 50, 30, 'R2'], ['D', 80, 20, 'R1']], feed = [['C', 26, 24, 'R2']]; tasks.forEach(function (t) { b += rect(40 + t[1] * 4, 60, t[2] * 4, 26, RED, 'none', 3) + txt(40 + t[1] * 4 + t[2] * 2, 78, t[0] + ' ' + t[3], { size: 10.5, fill: '#141210' }); }); feed.forEach(function (t) { b += rect(40 + t[1] * 4, 110, t[2] * 4, 26, BLU, 'none', 3) + txt(40 + t[1] * 4 + t[2] * 2, 128, t[0] + ' ' + t[3], { size: 10.5, fill: '#141210' }); }); b += rect(40 + 50 * 4 - 24, 110, 24, 26, 'none', YEL, 3) + txt(40 + 50 * 4 - 12, 128, 'FB', { size: 9.5, fill: YEL }) + rect(40 + 100 * 4, 60, 50 * 4 * 0.5, 26, 'none', YEL, 3) + txt(40 + 100 * 4 + 50, 78, 'project buffer', { size: 10, fill: YEL }); b += txt(40, 40, 'Critical chain (red) runs through a resource conflict; a feeding buffer protects the merge', { anchor: 'start', size: 10.5, fill: ACC }); return svg(660, 160, 'Critical chain with buffers', 'A critical chain with a project buffer at the end and a feeding buffer where a non-critical path joins.', b); };
  F.fever = function (a) {
    a = a || {}; var W = 420, H = 260, L = 50, R = 400, T = 20, Bm = 220, X = function (x) { return L + x * (R - L); }, Y = function (y) { return Bm - y * (Bm - T); };
    var o = a.o || { g0: 0.15, g1: 0.35, y0: 0.35, y1: 0.70 }, b = '<polygon points="' + X(0) + ',' + Y(0) + ' ' + X(1) + ',' + Y(0) + ' ' + X(1) + ',' + Y(o.g1) + ' ' + X(0) + ',' + Y(o.g0) + '" fill="' + GRN + '" opacity=".35"/><polygon points="' + X(0) + ',' + Y(o.g0) + ' ' + X(1) + ',' + Y(o.g1) + ' ' + X(1) + ',' + Y(o.y1) + ' ' + X(0) + ',' + Y(o.y0) + '" fill="' + YEL + '" opacity=".35"/><polygon points="' + X(0) + ',' + Y(o.y0) + ' ' + X(1) + ',' + Y(o.y1) + ' ' + X(1) + ',' + Y(1) + ' ' + X(0) + ',' + Y(1) + '" fill="' + RED + '" opacity=".35"/>';
    b += '<line x1="' + L + '" y1="' + Bm + '" x2="' + R + '" y2="' + Bm + '" stroke="' + LINE + '"/><line x1="' + L + '" y1="' + T + '" x2="' + L + '" y2="' + Bm + '" stroke="' + LINE + '"/>' + txt((L + R) / 2, H - 12, 'critical chain completed', { size: 10 }) + '<text x="16" y="' + (T + Bm) / 2 + '" fill="' + INK + '" font-size="10" text-anchor="middle" transform="rotate(-90 16 ' + (T + Bm) / 2 + ')">buffer consumed</text>';
    var pts = a.pts || [[0, 0], [0.2, 0.1], [0.35, 0.3], [0.5, 0.45], [0.62, 0.5]]; b += '<polyline fill="none" stroke="#fff" stroke-width="2" points="' + pts.map(function (p) { return X(p[0]) + ',' + Y(p[1]); }).join(' ') + '"/>' + pts.map(function (p) { return '<circle cx="' + X(p[0]) + '" cy="' + Y(p[1]) + '" r="3.5" fill="#fff"/>'; }).join('');
    return svg(W, H, 'Fever chart', 'Buffer consumed against chain completed, with green, yellow and red zones. The zone lines are settings you choose, not fixed rules.', b);
  };
  F.dice = function () {
    var b = '', st = ['Station 1', 'Station 2', 'Station 3', 'Station 4', 'Station 5']; st.forEach(function (s, i) { b += rect(20 + i * 120, 50, 90, 40, PANEL, LINE, 4) + txt(65 + i * 120, 75, s, { size: 11 }); if (i < 4) b += arrow(112 + i * 120, 70, 138 + i * 120, 70, MUT); });
    b += txt(320, 30, 'Each station can move 1 to 6 units a round (average 3.5), never more than it has waiting', { size: 10.5, fill: ACC }) + txt(320, 120, 'Averages say 3.5 a round. The line delivers less, and work piles up between stations.', { size: 11 });
    return svg(640, 140, 'Dependent events and statistical fluctuation', 'Five dependent stations each with a die roll for capacity: high rolls are lost when there is nothing to work on, low rolls are never made up.', b);
  };
  F.prt = function () { return JD.tp ? JD.tp.example('prt') : ''; };
  F.frt = function () { return JD.tp ? JD.tp.example('frt') : ''; };
  F.tt = function () { return JD.tp ? JD.tp.example('tt') : ''; };
  F.ecfig = function (a) { return F.ec(a); };
  F.lineCaps = function (a) { return V.lineCaps(a.items, a); };
  F.timeSplit = function (a) { return V.timeSplit(a.rows, a); };
  F.factoryPlan = function () { var p = JD.toc.plan(JD.toc.factory()); return V.lineCaps(p.stations.map(function (s) { return { name: s.name, cap: s.relCap }; }), { demand: p.demand, minPerDay: JD.toc.factory().minPerDay, title: 'The steel cell: capacity of each station in units released a day', unit: 'units of release a day the station can handle (formula)' }); };
})(typeof window !== 'undefined' ? window : globalThis);
