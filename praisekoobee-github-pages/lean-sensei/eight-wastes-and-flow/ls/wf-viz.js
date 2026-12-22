/* Figures for the flow chapter. Each returns an SVG string with a title and description. No DOM. */
(function (g) {
  var JD = g.JD = g.JD || {}, V = JD.viz, col = V.colors, tx = V.txt, rc = V.rect, sv = V.svg;
  function f0(x) { return Math.round(x).toLocaleString('en-US'); }
  /* WIP over time. series [[hour, wip]], opts {title, cap, warm} */
  V.wipChart = function (series, o) {
    o = o || {}; var W = 640, H = 220, L = 52, R = 14, T = 20, Bm = 36, n = series.length, b = '';
    if (!n) return sv(W, H, o.title || 'WIP over time', 'No data yet.', tx(W / 2, H / 2, 'No data yet', {}));
    var xmax = series[n - 1][0] || 1, ymax = 10; series.forEach(function (s) { if (s[1] > ymax) ymax = s[1]; }); if (o.cap && o.cap > ymax) ymax = o.cap; ymax = Math.ceil(ymax * 1.08 / 10) * 10;
    function X(h) { return L + (W - L - R) * h / xmax; } function Y(v) { return H - Bm - (H - Bm - T) * v / ymax; }
    for (var k = 0; k <= 4; k++) { var v = ymax * k / 4; b += '<line x1="' + L + '" x2="' + (W - R) + '" y1="' + Y(v) + '" y2="' + Y(v) + '" stroke="' + col.line + '" stroke-width="1"/>' + tx(L - 6, Y(v) + 4, f0(v), { anchor: 'end', size: 10 }); }
    if (o.warm) b += rc(L, T, X(o.warm) - L, H - Bm - T, 'rgba(255,255,255,.06)', 'none', 0) + tx(X(o.warm) / 2 + L / 2, T + 12, 'warm-up (not counted)', { size: 10, fill: '#9A9288' });
    if (o.cap) b += '<line x1="' + L + '" x2="' + (W - R) + '" y1="' + Y(o.cap) + '" y2="' + Y(o.cap) + '" stroke="' + col.yellow + '" stroke-dasharray="5 4"/>' + tx(W - R - 4, Y(o.cap) - 5, 'cap ' + f0(o.cap), { anchor: 'end', size: 10, fill: col.yellow });
    b += '<polyline fill="none" stroke="' + col.blue + '" stroke-width="2" points="' + series.map(function (s) { return X(s[0]).toFixed(1) + ',' + Y(s[1]).toFixed(1); }).join(' ') + '"/>';
    b += tx((L + W - R) / 2, H - 8, 'Hours into the run', { size: 10.5 }) + tx(14, T + 6, 'Joints', { anchor: 'start', size: 10.5 });
    var last = series[n - 1][1];
    return sv(W, H, o.title || 'Work in process over time', 'Line chart of the number of joints in the bay across ' + f0(xmax) + ' hours. It ends at ' + f0(last) + ' joints' + (o.cap ? ' against a cap of ' + f0(o.cap) : '') + '.', b);
  };
  /* Release, bay, inspection: schematic with current numbers. m: {wip, cap, rate, state} */
  V.flowDiagram = function (m) {
    m = m || {}; var b = '';
    b += rc(18, 40, 120, 60, '#2A2622', col.line, 4) + tx(78, 66, 'Release', { bold: 1, size: 12 }) + tx(78, 84, m.relText || 'makes joints', { size: 10.5, fill: '#9A9288' });
    b += '<path d="M138 70 H178" stroke="' + col.ink + '" marker-end="url(#ar)"/>';
    b += rc(180, 30, 280, 80, '#1d1b19', col.blue, 4) + tx(320, 50, 'Bay (the queue)', { bold: 1, size: 12 });
    var n = Math.max(0, Math.min(40, Math.round((m.wip || 0) / (m.perDot || 20))));
    for (var i = 0; i < 40; i++) { var cx = 196 + (i % 20) * 13, cy = 72 + Math.floor(i / 20) * 16; b += '<rect x="' + cx + '" y="' + cy + '" width="9" height="11" fill="' + (i < n ? col.blue : '#2A2622') + '"/>'; }
    b += tx(320, 124, (m.wipText || ''), { size: 10.5, fill: '#9A9288' });
    b += '<path d="M460 70 H500" stroke="' + col.ink + '"/>';
    b += rc(502, 40, 120, 60, '#2A2622', col.green, 4) + tx(562, 66, 'Inspection', { bold: 1, size: 12 }) + tx(562, 84, m.rateText || 'the constraint', { size: 10.5, fill: '#9A9288' });
    return sv(640, 140, 'Flow of the simulated bay', 'Joints are released into a bay, wait in a queue, and are taken one at a time by the inspection stage, which sets the output. ' + (m.wipText || ''), '<defs><marker id="ar" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 0 L10 5 L0 10 z" fill="' + col.ink + '"/></marker></defs>' + b);
  };
  /* Eight wastes as a map: each waste with a short sign. */
  V.wastesMap = function () {
    var W8 = [['Overproduction', 'making more or sooner than the next step uses'], ['Waiting', 'people, parts or machines idle'], ['Transportation', 'moving material that does not change it'], ['Over-processing', 'more work than the customer pays for'], ['Inventory', 'material waiting between steps'], ['Motion', 'people reaching, walking, searching'], ['Defects', 'making it again or fixing it'], ['Unused talent', 'knowledge nobody asked for']], b = '';
    W8.forEach(function (w, i) { var x = 14 + (i % 4) * 157, y = 14 + Math.floor(i / 4) * 78; b += rc(x, y, 150, 70, '#2A2622', i === 0 ? col.red : col.line, 4) + tx(x + 75, y + 24, w[0], { bold: 1, size: 12, fill: i === 0 ? col.red : col.ink }); var parts = w[1].split(' '), l1 = '', l2 = ''; parts.forEach(function (q) { if ((l1 + ' ' + q).length < 24 && !l2) l1 += (l1 ? ' ' : '') + q; else l2 += (l2 ? ' ' : '') + q; }); b += tx(x + 75, y + 44, l1, { size: 10, fill: '#9A9288' }) + tx(x + 75, y + 58, l2, { size: 10, fill: '#9A9288' }); });
    return sv(640, 170, 'The eight wastes', 'Overproduction, waiting, transportation, over-processing, inventory, motion, defects and unused talent. Overproduction is marked because it tends to create the others.', b);
  };
  /* River and rocks: WIP level against hidden problems. level 0..100 (% of water left). */
  V.river = function (a) {
    var lvl = a && a.level != null ? a.level : 100, b = '', rocks = [['Breakdowns', 80], ['Rework', 110], ['Late material', 140], ['Long changeovers', 170], ['Bad layout', 200], ['Unclear method', 230]], wy = 120 - (100 - lvl) * 0.85;
    b += rc(10, wy, 620, 160 - wy, 'rgba(70,130,200,.25)', 'none', 0);
    rocks.forEach(function (r, i) { var x = 40 + i * 98, hgt = 18 + (i % 3) * 8, y = 150 - hgt, shown = y < wy; b += '<polygon points="' + x + ',150 ' + (x + 30) + ',' + y + ' ' + (x + 60) + ',150" fill="' + (shown ? col.red : '#4a4540') + '"/>' + tx(x + 30, 164, r[0], { size: 10, fill: shown ? col.red : '#9A9288' }); });
    b += tx(320, 18, 'Water level = work in process: ' + lvl + '% of today', { bold: 1, size: 12 });
    return sv(640, 176, 'River and rocks', 'As the water level (work in process) drops, rocks (hidden problems such as breakdowns, rework and late material) show above the surface.', b);
  };
  /* Before and after distances. a: {before, after} */
  V.spaghetti = function (a) {
    a = a || { before: 212, after: 48 }; var b = '', mx = 640 - 190, x1 = 140, w1 = mx * a.before / Math.max(a.before, a.after), w2 = mx * a.after / Math.max(a.before, a.after);
    b += tx(10, 40, 'Before', { anchor: 'start', size: 12, bold: 1 }) + rc(x1, 24, w1, 24, col.red, 'none', 3) + tx(x1 + w1 + 8, 41, f0(a.before) + ' m per cycle', { anchor: 'start', size: 11 });
    b += tx(10, 84, 'After', { anchor: 'start', size: 12, bold: 1 }) + rc(x1, 68, w2, 24, col.green, 'none', 3) + tx(x1 + w2 + 8, 85, f0(a.after) + ' m per cycle', { anchor: 'start', size: 11 });
    b += tx(320, 120, f0(a.before - a.after) + ' m saved per cycle', { size: 11, fill: col.acc, bold: 1 });
    return sv(640, 132, 'Walking distance before and after', 'Distance walked per cycle fell from ' + f0(a.before) + ' metres to ' + f0(a.after) + ' metres.', b);
  };
  V.figs = V.figs || {};
  V.figs.wastesMap = function () { return V.wastesMap(); };
  V.figs.river = function (a) { return V.river(a); };
  V.figs.spaghetti = function (a) { return V.spaghetti(a); };
  V.figs.wipChart = function (a) { return V.wipChart(a.series, a); };
  V.figs.flowDiagram = function (a) { return V.flowDiagram(a); };
  V.figs.metricBars = function (a) { return V.hbars(a.items, { title: a.title || 'Comparison', unit: a.unit || '', max: a.max, fmt: function (x) { return (Math.round(x * 10) / 10).toFixed(1); } }); };
  V.figs.pareto = function (a) { return V.pareto(a.items, a); };
  V.figs.fishbone = function (a) { return V.fishbone(a.effect, a.cats); };
})(typeof window !== 'undefined' ? window : globalThis);
