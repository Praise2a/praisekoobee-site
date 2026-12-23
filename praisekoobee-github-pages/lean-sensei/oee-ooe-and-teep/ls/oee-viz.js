/* OEE figures. Each returns an SVG string with a title and description for screen readers. No DOM access. */
(function (g) {
  var JD = g.JD = g.JD || {}, V = JD.viz, C = JD.calc;
  var col = V.colors, tx = V.txt, rc = V.rect, sv = V.svg, mu = V.multi;
  var COLS = { fpt: col.green, quality: '#A58BD6', perf: col.yellow, avail: col.red, planned: col.blue, closure: '#6B645B' };
  function fmt(x) { return (Math.round(x * 10) / 10).toFixed(1); }
  /* Week as one bar: where every hour went. m has the fields from JD.sim metrics or the bridge. */
  V.waterfall = function (m, o) {
    o = o || {}; var W = 640, x0 = 20, bw = 600, cal = m.calendarH, segs = [['Fully productive', m.fptH, COLS.fpt], ['Quality loss', m.qualityLossH, COLS.quality], ['Performance loss', m.perfLossH, COLS.perf], ['Availability loss', m.availLossH, COLS.avail], ['Planned stops', m.plannedStopsH, COLS.planned], ['Unscheduled closure', m.closureH, COLS.closure]];
    var b = '', x = x0, pos = {};
    segs.forEach(function (s, i) { var w = Math.max(0, s[1] / cal * bw); pos[i] = x; b += rc(x, 60, w, 40, s[2], '#111', 1) + (w > 34 ? tx(x + w / 2, 85, fmt(s[1]), { fill: '#111', size: 11, bold: 1 }) : ''); x += w; });
    var ox = x0, ope = (m.fptH + m.qualityLossH + m.perfLossH + m.availLossH + m.plannedStopsH) / cal * bw, ppe = (m.fptH + m.qualityLossH + m.perfLossH + m.availLossH) / cal * bw;
    b += '<g stroke="' + col.ink + '" fill="none"><path d="M' + x0 + ' 50 V44 H' + (x0 + ppe) + ' V50"/><path d="M' + x0 + ' 38 V30 H' + (x0 + ope) + ' V38"/><path d="M' + x0 + ' 24 V16 H' + (x0 + bw) + ' V24"/></g>';
    b += tx(x0 + ppe / 2, 41, 'OEE ' + fmt(m.OEE) + '%', { size: 11, bold: 1, fill: col.acc }) + tx(x0 + ope / 2, 27, 'OOE ' + fmt(m.OOE) + '%', { size: 11, bold: 1, fill: col.acc }) + tx(x0 + bw / 2, 13, 'TEEP ' + fmt(m.TEEP) + '%', { size: 11, bold: 1, fill: col.acc });
    segs.forEach(function (s, i) { var lx = 20 + (i % 3) * 205, ly = 124 + Math.floor(i / 3) * 18; b += rc(lx, ly - 9, 11, 11, s[2], 'none', 2) + tx(lx + 16, ly, s[0] + ' ' + fmt(s[1]) + ' h', { anchor: 'start', size: 10.5 }); });
    return sv(W, 170, o.title || 'Where the calendar hours went', 'One bar for ' + cal + ' calendar hours: ' + segs.map(function (s) { return s[0] + ' ' + fmt(s[1]) + ' hours'; }).join('; ') + '. OEE ' + fmt(m.OEE) + ' percent, OOE ' + fmt(m.OOE) + ' percent, TEEP ' + fmt(m.TEEP) + ' percent.', b);
  };
  /* The nested time levels with their denominators. */
  V.nest = function () {
    var L = [['Total calendar time', 'denominator of TEEP', 0], ['Operations time', 'denominator of OOE', 1], ['Planned production time', 'denominator of OEE', 2], ['Operating time', 'run time', 3], ['Net operating time', 'after performance losses', 4], ['Fully productive time', 'numerator of all three', 5]], b = '';
    var removed = ['', 'less unscheduled closure', 'less planned stops', 'less availability losses', 'less performance losses', 'less quality losses'];
    L.forEach(function (l, i) { var w = 520 - i * 70, y = 10 + i * 34; b += rc(20, y, w, 28, i === 5 ? col.green : i < 3 ? COLS.planned : '#3A352F', col.line, 3) + tx(30, y + 18, l[0], { anchor: 'start', size: 11.5, bold: 1, fill: i === 5 || i < 3 ? '#111' : col.ink }) + (i === 5 ? tx(20 + w + 8, y + 18, l[1], { anchor: 'start', size: 10.5, fill: '#9A9288' }) : tx(20 + w - 8, y + 18, l[1], { anchor: 'end', size: 10.5, fill: i < 3 ? '#111' : '#9A9288' })) + (removed[i] ? tx(560, y + 18, removed[i], { anchor: 'start', size: 10.5, fill: '#9A9288' }) : ''); });
    return sv(720, 222, 'The nested time levels', 'Six nested time levels from total calendar time down to fully productive time. Calendar time is the TEEP denominator, operations time the OOE denominator, planned production time the OEE denominator, and fully productive time is the numerator of all three.', b);
  };
  /* Six big losses mapped to the three factors. */
  V.sixLosses = function () {
    var cols = [['Availability', col.red, ['1 Equipment failures', '2 Setup and adjustment']], ['Performance', col.yellow, ['3 Idling and minor stops', '4 Reduced speed']], ['Quality', '#A58BD6', ['5 Process defects', '6 Reduced yield']]], b = '';
    cols.forEach(function (c, i) { var x = 20 + i * 215; b += rc(x, 12, 200, 30, c[1], 'none', 3) + tx(x + 100, 32, c[0], { fill: '#111', bold: 1, size: 12 }); c[2].forEach(function (s, k) { b += rc(x, 50 + k * 34, 200, 28, '#221F1C', c[1], 3) + tx(x + 100, 69 + k * 34, s, { size: 11 }); }); });
    b += tx(325, 132, 'Scheduling and planned time are not on this list: they sit outside the OEE denominator.', { size: 10.5, fill: '#9A9288' });
    return sv(660, 144, 'The six big losses and the three factors', 'Availability holds equipment failures and setup and adjustment. Performance holds idling and minor stops and reduced speed. Quality holds process defects and reduced yield.', b);
  };
  /* Two metrics side by side to show the gap. items: [[name, value, color]] */
  V.metricBars = function (items, o) { return V.hbars(items, { title: (o && o.title) || 'Metric comparison', unit: '%', max: 100, fmt: function (x) { return fmt(x); } }); };
  V.figs = V.figs || {};
  V.figs.nest = function () { return V.nest(); };
  V.figs.sixLosses = function () { return V.sixLosses(); };
  V.figs.waterfall = function (a) { return V.waterfall(a); };
  V.figs.metricBars = function (a) { return V.metricBars(a.items, a); };
  V.figs.pareto = function (a) { return V.pareto(a.items, a); };
  V.figs.fishbone = function (a) { return V.fishbone(a.effect, a.cats); };
})(typeof window !== 'undefined' ? window : globalThis);
