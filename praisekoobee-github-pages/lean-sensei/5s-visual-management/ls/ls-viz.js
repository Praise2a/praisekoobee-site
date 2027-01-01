/* SVG figures. Each returns an HTML string with a title and description for screen readers. No DOM access. */
(function (g) {
  var JD = g.JD = g.JD || {}, V = JD.viz = {};
  function esc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  V.esc = esc;
  var INK = '#C5BDB2', LINE = '#4A443C', ACC = '#D9A441', GRN = '#5FB37C', YEL = '#E3B341', RED = '#E5604D', BLU = '#6BA7D6', PANEL = '#221F1C';
  V.svg = svg; V.txt = txt; V.rect = rect; V.multi = multi; V.colors = { ink: INK, line: LINE, acc: ACC, green: GRN, yellow: YEL, red: RED, blue: BLU };
  function svg(w, h, title, desc, body) { return '<svg class="jd-svg" viewBox="0 0 ' + w + ' ' + h + '" role="img" aria-label="' + esc(title + (desc && desc !== title ? '. ' + desc : '')) + '" xmlns="http://www.w3.org/2000/svg"><title>' + esc(title) + '</title><desc>' + esc(desc || title) + '</desc>' + body + '</svg>'; }
  function txt(x, y, s, o) { o = o || {}; return '<text x="' + x + '" y="' + y + '" fill="' + (o.fill || INK) + '" font-size="' + (o.size || 12) + '" text-anchor="' + (o.anchor || 'middle') + '"' + (o.bold ? ' font-weight="600"' : '') + '>' + esc(s) + '</text>'; }
  function rect(x, y, w, h, fill, stroke, r) { return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="' + (r || 4) + '" fill="' + (fill || 'none') + '" stroke="' + (stroke || 'none') + '"/>'; }
  function wrap(s, n) { var w = String(s).split(' '), out = [], cur = ''; w.forEach(function (x) { if ((cur + ' ' + x).trim().length > n) { out.push(cur.trim()); cur = x; } else cur += ' ' + x; }); if (cur.trim()) out.push(cur.trim()); return out; }
  function multi(x, y, s, n, o) { return wrap(s, n).map(function (l, i) { return txt(x, y + i * ((o && o.size || 12) + 3), l, o); }).join(''); }

  V.figs = {};
  /* Horizontal bars: items [[label, value, color?]] */
  V.hbars = function (items, o) {
    o = o || {}; var max = o.max || Math.max.apply(null, items.map(function (i) { return i[1]; })) * 1.1 || 1, rowH = 28, b = '';
    items.forEach(function (it, i) { var y = 10 + i * rowH, w = it[1] / max * 280; b += (String(it[0]).length > 26 ? multi(215, y + 10, it[0], 28, { anchor: 'end', size: 10 }) : txt(215, y + 16, it[0], { anchor: 'end', size: 11 })) + rect(225, y + 3, Math.max(1, w), 18, it[2] || ACC, 'none', 2) + txt(231 + w, y + 17, (o.fmt ? o.fmt(it[1]) : it[1]) + (o.unit ? ' ' + o.unit : ''), { anchor: 'start', size: 11 }); });
    return svg(585, 20 + items.length * rowH, o.title || 'Bar chart', (o.title || 'Bar chart') + ': ' + items.map(function (i) { return i[0] + ' ' + i[1]; }).join('; '), b);
  };
  /* Pareto */
  V.pareto = function (items, o) {
    var tot = items.reduce(function (a, i) { return a + i[1]; }, 0), W = 520, H = 230, bw = 380 / items.length, cum = 0, b = '', pts = [];
    var max = Math.max.apply(null, items.map(function (i) { return i[1]; }));
    items.forEach(function (it, i) { var h = it[1] / tot * 150, x = 50 + i * bw; b += rect(x + 4, 180 - h, bw - 8, h, ACC, 'none', 2) + multi(x + bw / 2, 196, it[0], 11, { size: 9.5 }) + txt(x + bw / 2, 176 - h, it[1], { size: 10 }); cum += it[1]; pts.push([x + bw / 2, 180 - cum / tot * 150]); });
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
})(typeof window !== "undefined" ? window : globalThis);
