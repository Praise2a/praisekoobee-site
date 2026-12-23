/* Figures: five-day event roadmap, internal against external time, sustainment curves, the improvement cycle. */
(function (g) {
  var JD = g.JD = g.JD || {}, V = JD.viz, M = JD.kz, C = JD.calc, esc = V.esc;
  var DK = { ink: '#C5BDB2', line: '#4A443C', bg: '#1A1713', panel: '#221F1C', acc: '#D9A441', red: '#E5604D', green: '#5FB37C', blue: '#6BA7D6', violet: '#B28CD9' };
  function T(x, y, s, o) { o = o || {}; return '<text x="' + x + '" y="' + y + '" fill="' + (o.fill || DK.ink) + '" font-size="' + (o.size || 11) + '" text-anchor="' + (o.anchor || 'start') + '"' + (o.bold ? ' font-weight="600"' : '') + '>' + esc(s) + '</text>'; }
  function R(x, y, w, h, fill, stroke) { return '<rect x="' + x + '" y="' + y + '" width="' + Math.max(0, w) + '" height="' + h + '" fill="' + fill + '" stroke="' + (stroke || 'none') + '"/>'; }
  function L(x1, y1, x2, y2, col, w, dash) { return '<line x1="' + x1 + '" y1="' + y1 + '" x2="' + x2 + '" y2="' + y2 + '" stroke="' + (col || DK.line) + '" stroke-width="' + (w || 1) + '"' + (dash ? ' stroke-dasharray="' + dash + '"' : '') + '/>'; }
  function wrap(w, h, title, desc, body) { return '<svg class="jd-svg" viewBox="0 0 ' + w + ' ' + h + '" role="img" xmlns="http://www.w3.org/2000/svg"><title>' + esc(title) + '</title><desc>' + esc(desc) + '</desc>' + R(0, 0, w, h, DK.bg) + body + '</svg>'; }
  var f = function (x, d) { return String(C.round(x, d == null ? 2 : d)); };
  var K = M.viz = {};
  /* internal against external, before and after, for one analysis */
  K.smedSVG = function (a, title) {
    var W = 720, H = 190, x0 = 90, wMax = W - x0 - 20, tot = Math.max(a.before + a.extBefore, a.after + a.extAfter, 1), sc = wMax / tot, b = '';
    function bar(y, lab, i, e) { b += T(x0 - 8, y + 20, lab, { anchor: 'end', size: 12 }) + R(x0, y, i * sc, 30, DK.red) + R(x0 + i * sc, y, e * sc, 30, DK.green) + T(x0 + 6, y + 20, 'Machine stopped ' + f(i, 1) + ' min', { fill: '#1A1713', size: 11, bold: true }) + (e * sc > 6.4 * ('Running ' + f(e, 1) + ' min').length + 14 ? T(x0 + i * sc + 6, y + 20, 'Running ' + f(e, 1) + ' min', { fill: '#1A1713', size: 11, bold: true }) : ''); }
    bar(36, 'Before', a.before, a.extBefore); bar(86, 'After', a.after, a.extAfter);
    b += T(x0, 148, 'Red: internal time, the machine is stopped. Green: external time, done while it runs.', { size: 11 }) + T(x0, 168, f(a.saved, 1) + ' min less stopped time per changeover, ' + f(a.pct, 1) + '% (illustrative).', { size: 11, fill: DK.acc, bold: true });
    for (var t = 0; t <= tot; t += (tot > 300 ? 100 : 50)) b += L(x0 + t * sc, 28, x0 + t * sc, 124, DK.line, 1, '3 4') + T(x0 + t * sc, 22, String(t), { anchor: 'middle', size: 10 });
    return wrap(W, H, title || 'Internal and external time before and after', 'Two bars comparing machine-stopped and running time before and after the event. Before ' + f(a.before, 1) + ' minutes stopped, after ' + f(a.after, 1) + '.', b);
  };
  K.sustainSVG = function (r, before, after) {
    var W = 720, H = 300, x0 = 54, y0 = 20, pw = W - x0 - 130, ph = H - 80, n = M.SUS.weeks, lo = Math.min(after, 0) , hi = before * 1.05, b = '';
    function X(w) { return x0 + w / n * pw; } function Y(v) { return y0 + (1 - (v - lo) / (hi - lo)) * ph; }
    for (var i = 0; i <= 4; i++) { var v = lo + (hi - lo) * i / 4; b += L(x0, Y(v), x0 + pw, Y(v), DK.line, 1, '3 4') + T(x0 - 6, Y(v) + 4, String(Math.round(v)), { anchor: 'end', size: 10 }); }
    for (var w = 0; w <= n; w += 4) b += T(X(w), y0 + ph + 16, String(w), { anchor: 'middle', size: 10 });
    b += T(x0 + pw / 2, y0 + ph + 34, 'Weeks after the event', { anchor: 'middle', size: 11 }) + T(14, y0 + ph / 2, 'Minutes', { size: 11 }).replace('<text', '<text transform="rotate(-90 14 ' + (y0 + ph / 2) + ')"');
    var ends = [];
    [['A', DK.blue], ['B', DK.violet], ['C', DK.acc]].forEach(function (s) { b += '<polyline fill="none" stroke="' + s[1] + '" stroke-width="2" points="' + r.series[s[0]].map(function (v, k) { return f(X(k), 1) + ',' + f(Y(v), 1); }).join(' ') + '"/>'; ends.push([Y(r.series[s[0]][n]) + 4, 'Shift ' + s[0] + ' ' + f(r.series[s[0]][n], 0), s[1], false]); });
    b += '<polyline fill="none" stroke="#fff" stroke-width="2.5" points="' + r.series.cell.map(function (v, k) { return f(X(k), 1) + ',' + f(Y(v), 1); }).join(' ') + '"/>' + L(x0, Y(after), x0 + pw, Y(after), DK.green, 1.5, '6 4') + T(x0 + 4, Y(after) + 15, 'Target after the event: ' + f(after, 0) + ' min', { size: 10, fill: DK.green });
    ends.push([Y(r.series.cell[n]) + 4, 'Mean ' + f(r.series.cell[n], 0), '#fff', true]); ends.sort(function (p, q) { return p[0] - q[0]; });
    ends.forEach(function (e, k) { if (k && e[0] < ends[k - 1][0] + 14) e[0] = ends[k - 1][0] + 14; b += T(x0 + pw + 8, e[0], e[1], { size: 11, fill: e[2], bold: e[3] }); });
    return wrap(W, H, 'Changeover time by shift over 26 weeks', 'Lines for shifts A, B and C and their mean over 26 weeks after an event. Final mean ' + f(r.series.cell[n], 1) + ' minutes against a target of ' + f(after, 1) + '.', b);
  };
  var fig = V.figs;
  fig.roadmap = function () {
    var W = 720, H = 220, b = '', days = [['Day 1', 'Video and baseline', DK.blue], ['Day 2', 'Internal / external split', DK.violet], ['Day 3', 'Trystorm and start installing', DK.acc], ['Day 4', 'Install and use in a real changeover', DK.acc], ['Day 5', 'Report out at the workstation', DK.green]], cw = 130, x;
    days.forEach(function (d, i) { var cut = d[1].length > 20 ? d[1].lastIndexOf(' ', 20) : -1, ln = cut > 0 ? [d[1].slice(0, cut), d[1].slice(cut + 1)] : [d[1], '']; x = 20 + i * (cw + 8); b += R(x, 20, cw, 70, DK.panel, d[2]) + T(x + 8, 40, d[0], { bold: true, fill: d[2] }) + T(x + 8, 60, ln[0], { size: 10.5 }) + T(x + 8, 76, ln[1], { size: 10.5 }); });
    b += R(20 + 2 * (cw + 8), 110, 2 * cw + 8 + 0, 26, DK.acc) + T(20 + 2 * (cw + 8) + 8, 128, 'Physical installation: 85% or more before day five', { fill: '#1A1713', size: 11, bold: true });
    b += T(20, 170, 'Weeks -3 to -1: charter, baseline from the system, video of a real changeover, team of six to eight, materials pre-staged.', { size: 11 }) + T(20, 190, 'Days 30, 60 and 90: newspaper reviews, training on every shift, audits by different levels, including the night shift.', { size: 11 });
    return wrap(W, H, 'Five-day event roadmap', 'Five day event with installation starting on day three and the 85 percent installation standard before day five.', b);
  };
  fig.smed = function (a) { a = a || {}; var c = M.CASES[a.key || 'A'], r = M.analyze(c.els, c.plan, c.sw); return K.smedSVG(r, 'Internal and external time, ' + c.name); };
  fig.sustain = function (a) { a = a || {}; var all = { newspaper: 1, twi: 1, leader: 1, huddles: 1, audits: 1, auditC: 1 }, r1 = M.sustain({ before: 186, after: 64, controls: a.controls || all }); return K.sustainSVG(r1, 186, 64); };
  fig.cycle = function () {
    var W = 720, H = 130, b = '', st = ['Standardize', 'Observe', 'Find waste', 'Improve', 'Verify', 'Update the standard'], cw = 104;
    st.forEach(function (s, i) { var x = 12 + i * (cw + 14); b += R(x, 40, cw, 44, DK.panel, i === 5 ? DK.green : DK.acc) + (s.length > 14 ? T(x + cw / 2, 60, s.slice(0, s.lastIndexOf(' ')), { anchor: 'middle', size: 11 }) + T(x + cw / 2, 75, s.slice(s.lastIndexOf(' ') + 1), { anchor: 'middle', size: 11 }) : T(x + cw / 2, 66, s, { anchor: 'middle', size: 11 })); if (i < 5) b += L(x + cw, 62, x + cw + 14, 62, DK.ink, 1.5) + '<path d="M' + (x + cw + 14) + ',62 L' + (x + cw + 6) + ',58 L' + (x + cw + 6) + ',66Z" fill="' + DK.ink + '"/>'; });
    b += T(12, 112, 'The loop closes: the updated standard is the new baseline for the next pass.', { size: 11 });
    return wrap(W, H, 'The improvement cycle', 'Six boxes in a row from standardize to update the standard, closing the loop.', b);
  };
})(typeof window !== 'undefined' ? window : globalThis);
