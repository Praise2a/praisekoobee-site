/* Figures: two-loop kanban diagram, heijunka box, demand amplification, push and pull, card types, and the simulator charts. */
(function (g) {
  var JD = g.JD = g.JD || {}, V = JD.viz, P = JD.pk, C = JD.calc, esc = V.esc;
  var DK = { ink: '#C5BDB2', line: '#4A443C', bg: '#1A1713', panel: '#221F1C', acc: '#D9A441', red: '#E5604D', push: '#E5604D', pull: '#5FB37C', a: '#6BA7D6', b: '#B28CD9', c: '#D9A441', d: '#5FB37C', e: '#E5604D' };
  var PRODUCT = ['#6BA7D6', '#B28CD9', '#D9A441', '#5FB37C', '#E5604D', '#8FC1E3'];
  function T(x, y, s, o) { o = o || {}; return '<text x="' + x + '" y="' + y + '" fill="' + (o.fill || DK.ink) + '" font-size="' + (o.size || 11) + '" text-anchor="' + (o.anchor || 'start') + '"' + (o.bold ? ' font-weight="600"' : '') + '>' + esc(s) + '</text>'; }
  function R(x, y, w, h, fill, stroke, extra) { return '<rect x="' + x + '" y="' + y + '" width="' + Math.max(0, w) + '" height="' + h + '" fill="' + fill + '" stroke="' + (stroke || 'none') + '"' + (extra || '') + '/>'; }
  function L(x1, y1, x2, y2, col, w, dash) { return '<line x1="' + x1 + '" y1="' + y1 + '" x2="' + x2 + '" y2="' + y2 + '" stroke="' + (col || DK.line) + '" stroke-width="' + (w || 1) + '"' + (dash ? ' stroke-dasharray="' + dash + '"' : '') + '/>'; }
  function wrap(w, h, title, desc, body) { return '<svg class="jd-svg" viewBox="0 0 ' + w + ' ' + h + '" role="img" xmlns="http://www.w3.org/2000/svg"><title>' + esc(title) + '</title><desc>' + esc(desc) + '</desc>' + body + '</svg>'; }
  var f = function (x, d) { return String(C.round(x, d == null ? 2 : d)); };
  var fig = V.figs;
  /* push and pull: two lines of WIP across the periods */
  P.chartSVG = function (r) {
    var W = 760, H = 300, l = 50, t = 36, bw = W - l - 20, bh = H - t - 40, n = r.push.wip.length, mx = Math.max(r.push.peak, r.pull.peak, 1) * 1.08, X = function (i) { return l + i / (n - 1) * bw; }, Y = function (v) { return t + bh - v / mx * bh; }, b = '';
    b += T(l, 20, 'Work in process, same demand in both systems', { bold: true, size: 13 }) + L(l, t, l, t + bh) + L(l, t + bh, l + bw, t + bh);
    for (var k = 0; k <= 4; k++) { var v = mx * k / 4; b += L(l, Y(v), l + bw, Y(v), DK.line, 0.5, '2 3') + T(l - 6, Y(v) + 4, String(Math.round(v)), { anchor: 'end', size: 10 }); }
    [[r.push.wip, DK.push], [r.pull.wip, DK.pull]].forEach(function (s) { b += '<polyline fill="none" stroke="' + s[1] + '" stroke-width="2" points="' + s[0].map(function (v, i) { return f(X(i), 1) + ',' + f(Y(v), 1); }).join(' ') + '"/>'; });
    b += R(l + 10, H - 22, 12, 4, DK.push) + T(l + 28, H - 17, 'Push (release rate ' + r.o.rate + '% of average demand)', { size: 10 }) + R(l + 300, H - 22, 12, 4, DK.pull) + T(l + 318, H - 17, 'Pull (' + r.o.K + ' cards of ' + r.o.C + ')', { size: 10 }) + T(l + bw, H - 6, 'Periods', { anchor: 'end', size: 10 });
    return wrap(W, H, 'Push and pull work in process', 'Line chart of work in process over ' + n + ' periods. Push ends at ' + f(r.push.end, 0) + ' units, pull at ' + f(r.pull.end, 0) + '.', b);
  };
  /* rule six: fill rate and average WIP as cards are removed */
  P.tightSVG = function (rows, cur) {
    var W = 760, H = 280, l = 50, t = 40, bw = W - l - 20, bh = H - t - 50, n = rows.length, step = bw / n, b = '', mw = Math.max.apply(null, rows.map(function (r) { return r.avg; })) * 1.1 || 1;
    b += T(l, 20, 'Fill rate (bars) and average WIP (line) as cards are removed', { bold: true, size: 13 }) + L(l, t, l, t + bh) + L(l, t + bh, l + bw, t + bh);
    for (var k = 0; k <= 4; k++) { var v = 100 * k / 4, y = t + bh - v / 100 * bh; b += L(l, y, l + bw, y, DK.line, 0.5, '2 3') + T(l - 6, y + 4, v + '%', { anchor: 'end', size: 10 }); }
    var pts = []; rows.forEach(function (r, i) { var x = l + i * step + step * 0.15, w = step * 0.7, h = r.fill / 100 * bh, hit = cur != null && r.K === cur; b += R(x, t + bh - h, w, h, r.fill >= 97 ? DK.pull : (r.fill >= 90 ? DK.acc : DK.push), hit ? '#fff' : 'none') + T(x + w / 2, t + bh + 14, String(r.K), { anchor: 'middle', size: 10 }) + T(x + w / 2, t + bh - h - 4, f(r.fill, 0), { anchor: 'middle', size: 9 }); pts.push(f(x + w / 2, 1) + ',' + f(t + bh - r.avg / mw * bh, 1)); });
    b += '<polyline fill="none" stroke="' + DK.a + '" stroke-width="2" points="' + pts.join(' ') + '"/>' + T(l + bw / 2, H - 8, 'Number of cards', { anchor: 'middle', size: 10 }) + R(W - 300, 12, 10, 8, DK.pull) + T(W - 286, 20, 'Fill rate', { size: 10 }) + R(W - 226, 14, 14, 3, DK.a) + T(W - 208, 20, 'Average WIP (scaled)', { size: 10 });
    return wrap(W, H, 'Rule six: removing cards', 'Bars show the fill rate for ' + rows.length + ' card counts from ' + rows[0].K + ' down to ' + rows[n - 1].K + '.', b);
  };
  /* heijunka box: a row per product and a column per pitch, a card in each slot */
  P.boxSVG = function (seq, names, pitch, startMin) {
    var W = 760, lw = 110, n = seq.length, cw = Math.min(70, (W - lw - 10) / n), rh = 34, top = 56, H = top + names.length * rh + 60, b = '';
    b += T(10, 20, 'Heijunka box: one card per pitch', { bold: true, size: 13 }) + T(10, 38, 'Pitch ' + f(pitch, 1) + ' min', { size: 11 });
    seq.forEach(function (_, i) { var tm = (startMin || 0) + i * pitch, hh = Math.floor(tm / 60) % 24, mm = Math.round(tm % 60); b += T(lw + i * cw + cw / 2, top - 6, (hh < 10 ? '0' : '') + hh + ':' + (mm < 10 ? '0' : '') + mm, { anchor: 'middle', size: 9 }); });
    names.forEach(function (nm, r) { var y = top + r * rh; b += T(10, y + 21, nm, { size: 12 }) + L(0, y, W, y, DK.line, 0.5); seq.forEach(function (s, i) { var x = lw + i * cw; b += R(x + 2, y + 3, cw - 4, rh - 6, s === nm ? PRODUCT[r % PRODUCT.length] : DK.panel, DK.line); if (s === nm) b += T(x + cw / 2, y + 21, nm.slice(0, 3), { anchor: 'middle', size: 11, fill: '#14110E', bold: true }); }); });
    var y1 = top + names.length * rh + 22; b += T(10, y1, 'Sequence: ' + seq.join(' '), { size: 11, fill: DK.acc }) + T(10, y1 + 18, 'A slot still full at the next pitch means the line is behind.', { size: 10 });
    return wrap(W, H, 'Heijunka box', 'Sequence ' + seq.join(' ') + ' with a pitch of ' + f(pitch, 1) + ' minutes.', b);
  };
  fig.loops = function () {
    var b = T(380, 20, 'Two loops, two authorities', { bold: true, size: 13, anchor: 'middle' }) + R(40, 70, 190, 90, DK.panel, DK.line) + T(135, 100, 'PRODUCING', { anchor: 'middle', size: 11, fill: DK.acc, bold: true }) + T(135, 125, 'process', { anchor: 'middle', size: 13 }) + R(285, 70, 190, 90, DK.panel, DK.acc) + T(380, 100, 'SUPERMARKET', { anchor: 'middle', size: 11, fill: DK.acc, bold: true }) + T(380, 125, 'K cards, C units each', { anchor: 'middle', size: 12 }) + R(530, 70, 190, 90, DK.panel, DK.line) + T(625, 100, 'USING', { anchor: 'middle', size: 11, fill: DK.acc, bold: true }) + T(625, 125, 'process', { anchor: 'middle', size: 13 });
    b += L(230, 105, 285, 105, DK.ink, 2) + T(257, 98, 'material', { anchor: 'middle', size: 9 }) + L(475, 105, 530, 105, DK.ink, 2) + '<path d="M285,105 L277,101 L277,109Z M530,105 L522,101 L522,109Z" fill="' + DK.ink + '"/>' + T(502, 98, 'material', { anchor: 'middle', size: 9 });
    b += '<path d="M 625 160 L 625 205 L 380 205 L 380 160" fill="none" stroke="' + DK.a + '" stroke-width="2" stroke-dasharray="6 3"/><path d="M380,160 L376,169 L384,169Z" fill="' + DK.a + '"/>' + T(500, 222, 'withdrawal kanban: authorises movement only', { anchor: 'middle', size: 10, fill: DK.a });
    b += '<path d="M 380 70 L 380 35 L 135 35 L 135 70" fill="none" stroke="' + DK.d + '" stroke-width="2" stroke-dasharray="6 3"/><path d="M135,70 L131,61 L139,61Z" fill="' + DK.d + '"/>' + T(257, 52, 'production kanban: authorises making only', { anchor: 'middle', size: 10, fill: DK.d });
    b += T(380, 256, 'Merge the two cards and the milk run becomes a scheduler.', { anchor: 'middle', size: 11, fill: DK.red });
    return wrap(760, 270, 'Two kanban loops', 'A producing process, a supermarket and a using process joined by material flow and two card loops.', b);
  };
  fig.pushpull = function () {
    var b = T(190, 20, 'Push', { bold: true, size: 14, anchor: 'middle', fill: DK.push }) + T(570, 20, 'Pull', { bold: true, size: 14, anchor: 'middle', fill: DK.pull }) + L(380, 10, 380, 230, DK.line, 1, '4 4');
    [['Forecast', 'MRP plan'], ['Work order', 'released to each process'], ['Process makes', 'what the plan says'], ['Stock builds', 'where the forecast was wrong']].forEach(function (r, i) { var y = 40 + i * 48; b += R(60, y, 260, 38, DK.panel, DK.line) + T(190, y + 16, r[0], { anchor: 'middle', size: 12, bold: true }) + T(190, y + 31, r[1], { anchor: 'middle', size: 10 }); });
    [['Use', 'downstream takes a container'], ['Card returns', 'to the producing process'], ['Process makes', 'what was taken'], ['Stock stays at K x C', 'set by the number of cards']].forEach(function (r, i) { var y = 40 + i * 48; b += R(440, y, 260, 38, DK.panel, DK.line) + T(570, y + 16, r[0], { anchor: 'middle', size: 12, bold: true }) + T(570, y + 31, r[1], { anchor: 'middle', size: 10 }); });
    b += T(190, 246, 'The trigger is a prediction.', { anchor: 'middle', size: 11 }) + T(570, 246, 'The trigger is consumption.', { anchor: 'middle', size: 11 });
    return wrap(760, 260, 'Push and pull', 'Push is triggered by a forecast; pull is triggered by use.', b);
  };
  fig.cards = function () {
    var cs = [['Withdrawal', 'Moves material. Never authorises making.'], ['Production', 'Authorises making: replace what was taken.'], ['Signal', 'Triangle at a trigger point. Starts a batch.'], ['Two-bin', 'Empty bin is the signal. No cards.']], b = T(380, 20, 'Four ways to send the signal', { bold: true, size: 13, anchor: 'middle' });
    cs.forEach(function (c, i) { var x = 15 + i * 185; b += R(x, 40, 175, 120, DK.panel, DK.line) + T(x + 87, 66, c[0], { anchor: 'middle', size: 13, bold: true, fill: DK.acc }); var words = c[1].split(' '), line = '', y = 92; words.forEach(function (w) { if ((line + ' ' + w).length > 24) { b += T(x + 87, y, line.trim(), { anchor: 'middle', size: 10 }); y += 15; line = w; } else line += ' ' + w; }); b += T(x + 87, y, line.trim(), { anchor: 'middle', size: 10 }); });
    return wrap(760, 175, 'Card types', 'Withdrawal, production, signal and two-bin.', b);
  };
  fig.bullwhip = function () {
    var st = ['Customer', 'Final assembly', 'Finishing', 'Mill', 'Melt shop'], W = 760, H = 270, l = 50, bw = 680, bh = 180, t = 40, b = T(l, 20, 'Demand signal upstream (illustrative)', { bold: true, size: 13 }) + L(l, t, l, t + bh) + L(l, t + bh, l + bw, t + bh);
    var bat = C.amplify(10, 1.5, 4), lev = C.amplify(10, 1.05, 4), mx = bat[4] * 1.1;
    [[bat, DK.push, 'Batched: amplitude grows at every stage'], [lev, DK.pull, 'Levelled: signal stays near flat']].forEach(function (s, k) { var pts = s[0].map(function (v, i) { return f(l + 40 + i * (bw - 80) / 4, 1) + ',' + f(t + bh - v / mx * bh, 1); }); b += '<polyline fill="none" stroke="' + s[1] + '" stroke-width="2.5" points="' + pts.join(' ') + '"/>' + R(l + 10 + k * 280, H - 18, 12, 4, s[1]) + T(l + 28 + k * 280, H - 13, s[2], { size: 10 }); });
    st.forEach(function (s, i) { b += T(l + 40 + i * (bw - 80) / 4, t + bh + 16, s, { anchor: 'middle', size: 10 }); });
    return wrap(W, H, 'Demand amplification', 'Illustrative lines showing a batched order pattern growing at every stage and a levelled one staying close to flat.', b);
  };
  fig.sequence = function (a) { a = a || {}; var names = a.names || ['A', 'B', 'C'], qty = a.qty || [4, 2, 1]; return P.boxSVG(P.levelled(names, qty), names, a.pitch || 48, a.start == null ? 360 : a.start); };
})(typeof window !== 'undefined' ? window : globalThis);
