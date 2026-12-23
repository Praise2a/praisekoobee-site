/* SVG visualisation helpers. Return strings. Status never depends on colour alone: each bar carries a text label and an icon. */
(function (g) {
  var LB = g.LB = g.LB || {};
  var E = LB.engine, V = LB.viz = {};
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  V.esc = esc;
  /* Status: green below 90% of the target, yellow from 90% to 100%, red above. */
  V.status = function (load, cycle) {
    if (!(cycle > 0)) return { key: 'na', label: 'No target', icon: '–', color: '#8A9AA0' };
    if (load > cycle + 1e-9) return { key: 'over', label: 'Over target', icon: '✕', color: '#E0705A' };
    if (load >= 0.9 * cycle - 1e-9) return { key: 'near', label: 'Near target', icon: '!', color: '#E0C786' };
    return { key: 'ok', label: 'Within target', icon: '✓', color: '#6FB58A' };
  };
  /* Workload bars. loads: array of numbers; opts: cycle, labels, unit, title, height. */
  V.bars = function (loads, o) {
    o = o || {}; var cycle = o.cycle, unit = o.unit || 'min', n = loads.length, W = Math.max(360, 70 * n + 70), H = o.height || 250, top = 28, bot = 54, left = 44, right = 14;
    var mx = Math.max.apply(null, loads.concat([cycle || 0, 0.001])) * 1.12, ph = H - top - bot, pw = W - left - right, bw = Math.min(54, pw / n * 0.62);
    var maxL = Math.max.apply(null, loads), s = '<svg viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="' + esc(o.title || 'Workstation workload chart') + '">';
    s += '<defs><pattern id="hatch" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="6" stroke="#6b645c" stroke-width="2"/></pattern></defs>';
    for (var t = 0; t <= 4; t++) { var yv = mx * t / 4, y = top + ph - yv / mx * ph; s += '<line x1="' + left + '" x2="' + (W - right) + '" y1="' + y + '" y2="' + y + '" stroke="#2E2A27"/><text x="' + (left - 6) + '" y="' + (y + 4) + '" text-anchor="end" font-size="10" fill="#9A938B">' + E.round(yv, 1) + '</text>'; }
    if (cycle > 0) { var cy = top + ph - cycle / mx * ph; s += '<line x1="' + left + '" x2="' + (W - right) + '" y1="' + cy + '" y2="' + cy + '" stroke="#C9A961" stroke-width="2" stroke-dasharray="6 4"/><text x="' + (W - right) + '" y="14" text-anchor="end" font-size="11" fill="#C9A961">- - target ' + cycle + ' ' + unit + '</text>'; }
    loads.forEach(function (l, i) {
      var x = left + pw / n * i + (pw / n - bw) / 2, h = l / mx * ph, y = top + ph - h, st = V.status(l, cycle || maxL);
      var isB = Math.abs(l - maxL) < 1e-9 && maxL > 0;
      if (cycle > 0 && l < cycle) { var ih = (cycle - l) / mx * ph; s += '<rect x="' + x + '" y="' + (top + ph - cycle / mx * ph) + '" width="' + bw + '" height="' + ih + '" fill="url(#hatch)" opacity=".55"><title>Idle time ' + E.round(cycle - l, 2) + ' ' + unit + '</title></rect>'; }
      s += '<rect x="' + x + '" y="' + y + '" width="' + bw + '" height="' + h + '" fill="' + st.color + '" ' + (isB ? 'stroke="#EFEBE4" stroke-width="2"' : '') + '><title>Station ' + (i + 1) + ': ' + E.round(l, 2) + ' ' + unit + ', ' + st.label + (isB ? ', bottleneck' : '') + '</title></rect>';
      s += '<text x="' + (x + bw / 2) + '" y="' + (y - 5) + '" text-anchor="middle" font-size="11" fill="#EFEBE4" stroke="#1B1917" stroke-width="3" paint-order="stroke">' + E.round(l, 2) + '</text>';
      s += '<text x="' + (x + bw / 2) + '" y="' + (H - 34) + '" text-anchor="middle" font-size="11" fill="#C5BDB2">' + esc((o.labels && o.labels[i]) || 'S' + (i + 1)) + '</text>';
      s += '<text x="' + (x + bw / 2) + '" y="' + (H - 20) + '" text-anchor="middle" font-size="11" fill="' + st.color + '">' + st.icon + ' ' + (isB && maxL > 0 ? 'bottleneck' : st.key === 'over' ? 'over' : st.key === 'near' ? 'near' : 'ok') + '</text>';
    });
    s += '</svg>'; return s;
  };
  V.legend = function () { return '<p class="lb-legend"><span><b style="color:#6FB58A">✓</b> within target (below 90% of the target)</span><span><b style="color:#E0C786">!</b> near target (90% to 100%)</span><span><b style="color:#E0705A">✕</b> over target</span><span><svg width="16" height="10" aria-hidden="true"><rect width="16" height="10" fill="#3a3530"/><path d="M0 10L10 0M6 10L16 0" stroke="#8a8279" stroke-width="2"/></svg> idle time up to the target</span></p>'; };

  /* Horizontal bars for rates (equipment capacity). */
  V.rateBars = function (items, o) {
    o = o || {}; var W = 640, rowH = 34, H = items.length * rowH + 24, mx = Math.max.apply(null, items.map(function (i) { return i.rate; }).concat([o.target || 0])) * 1.1, left = 250;
    var mn = Math.min.apply(null, items.map(function (i) { return i.rate; }));
    var s = '<svg viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="' + esc(o.title || 'Stage capacity chart') + '">';
    items.forEach(function (it, i) {
      var y = 10 + i * rowH, w = it.rate / mx * (W - left - 70), isB = Math.abs(it.rate - mn) < 1e-9;
      s += '<text x="' + (left - 8) + '" y="' + (y + 16) + '" text-anchor="end" font-size="11.5" fill="#C5BDB2">' + esc(it.name) + '</text>';
      s += '<rect x="' + left + '" y="' + y + '" width="' + w + '" height="22" fill="' + (isB ? '#E0705A' : '#8A9AA0') + '" ' + (isB ? 'stroke="#EFEBE4" stroke-width="2"' : '') + '><title>' + esc(it.name) + ': ' + E.round(it.rate, 1) + ' ' + (o.unit || '') + (isB ? ' (bottleneck)' : '') + '</title></rect>';
      s += '<text x="' + (left + w + 6) + '" y="' + (y + 16) + '" font-size="11.5" fill="#EFEBE4">' + E.round(it.rate, 1) + (isB ? '  ✕ bottleneck' : '') + '</text>';
    });
    if (o.target) { var tx = left + o.target / mx * (W - left - 70); s += '<line x1="' + tx + '" x2="' + tx + '" y1="4" y2="' + (H - 4) + '" stroke="#C9A961" stroke-width="2" stroke-dasharray="6 4"/><text x="' + tx + '" y="' + (H - 0) + '" font-size="10.5" fill="#C9A961" text-anchor="middle">required ' + o.target + '</text>'; }
    return s + '</svg>';
  };

  /* Precedence diagram, columns by earliest column. opts: assignment (task->station), bad (ids), cycleLabel */
  V.precedence = function (tasks, o) {
    o = o || {}; var cols = E.columns(tasks), nC = 0, byCol = {};
    tasks.forEach(function (t) { var c = cols[t.id]; nC = Math.max(nC, c); (byCol[c] = byCol[c] || []).push(t); });
    var maxRows = 0; for (var c in byCol) maxRows = Math.max(maxRows, byCol[c].length);
    var cw = 96, rh = 58, nw = 66, nh = 40, W = nC * cw + 20, H = maxRows * rh + 30, pos = {};
    for (var cc = 1; cc <= nC; cc++) (byCol[cc] || []).forEach(function (t, r) { var rowsHere = byCol[cc].length, off = (maxRows - rowsHere) * rh / 2; pos[t.id] = { x: 10 + (cc - 1) * cw, y: 22 + r * rh + off }; });
    var s = '<svg viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="' + esc(o.title || 'Precedence diagram') + '"><defs><marker id="arr" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0L10 5L0 10z" fill="#9A938B"/></marker></defs>';
    for (var k = 1; k <= nC; k++) s += '<text x="' + (10 + (k - 1) * cw + nw / 2) + '" y="12" text-anchor="middle" font-size="10" fill="#6f695f">col ' + k + '</text>';
    tasks.forEach(function (t) { (t.pred || []).forEach(function (p) { if (!pos[p]) return; var a = pos[p], b = pos[t.id]; s += '<line x1="' + (a.x + nw) + '" y1="' + (a.y + nh / 2) + '" x2="' + (b.x - 2) + '" y2="' + (b.y + nh / 2) + '" stroke="#6f695f" stroke-width="1.4" marker-end="url(#arr)"/>'; }); });
    var pal = ['#6FB58A', '#C9A961', '#8A9AA0', '#C2563F', '#9C87C9', '#5FA8C9', '#C98A5F', '#7FC9B0', '#C95F9C', '#A8C95F'];
    tasks.forEach(function (t) {
      var p = pos[t.id], st = o.assignment && o.assignment[t.id], bad = o.bad && o.bad.indexOf(t.id) >= 0;
      s += '<g><rect x="' + p.x + '" y="' + p.y + '" width="' + nw + '" height="' + nh + '" rx="5" fill="#1B1917" stroke="' + (bad ? '#E0705A' : st ? pal[(st - 1) % pal.length] : '#9A938B') + '" stroke-width="' + (bad ? 3 : 2) + '"><title>' + esc(t.id + ' ' + (t.name || '') + ', ' + t.time + (st ? ', station ' + st : '')) + '</title></rect>';
      s += '<text x="' + (p.x + nw / 2) + '" y="' + (p.y + 17) + '" text-anchor="middle" font-size="13" font-weight="600" fill="#EFEBE4">' + esc(t.id) + '</text>';
      s += '<text x="' + (p.x + nw / 2) + '" y="' + (p.y + 32) + '" text-anchor="middle" font-size="11" fill="#C5BDB2">' + t.time + (st ? '  S' + st : '') + (bad ? ' ✕' : '') + '</text></g>';
    });
    return s + '</svg>';
  };

  /* Station layout row: boxes in sequence with task ids and load. */
  V.stations = function (stations, cycle) {
    return '<div class="lb-stline" role="list">' + stations.map(function (s) { var st = V.status(s.load, cycle); return '<div class="lb-stbox" role="listitem"><b>Station ' + s.n + '</b><span>' + (s.tasks.join(', ') || '(empty)') + '</span><em style="color:' + st.color + '">' + st.icon + ' ' + E.round(s.load, 2) + (cycle ? ' / ' + cycle : '') + '</em></div>'; }).join('<span class="lb-arrow" aria-hidden="true">→</span>') + '</div>';
  };
})(typeof window !== 'undefined' ? window : globalThis);
