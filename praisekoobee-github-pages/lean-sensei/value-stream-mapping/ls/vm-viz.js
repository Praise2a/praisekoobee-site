/* Map and symbol drawing. Returns SVG strings. No DOM. */
(function (g) {
  var JD = g.JD = g.JD || {}, V = JD.viz, M = JD.vm, col = V.colors, tx = V.txt, rc = V.rect, esc = V.esc;
  /* Maps are drawn dark-on-warm-white so the builder, the comparison, the lesson figures, the export and print all read the same way in either theme. */
  var BG = '#FFFCF7', PANEL = '#F3ECDD';
  var col = { ink: '#29241F', mut: '#51483D', line: '#29241F', acc: '#74551F', green: '#285943', yellow: '#8A5E0C', red: '#A8321F', blue: '#1F5F8F', gold: '#B8975A', tint: '#FBF0D4' };
  function f1(x) { return isFinite(x) ? (Math.round(x * 10) / 10).toString() : '?'; }
  function f2(x) { return isFinite(x) ? (Math.round(x * 100) / 100).toString() : '?'; }
  function cut(s, n) { s = String(s == null ? '' : s); return s.length > n ? s.slice(0, n - 1) + '\u2026' : s; }
  function T(x, y, s, o) { o = o || {}; if (!o.fill) o.fill = col.ink; return tx(x, y, s, o); }
  function wrapLines(s, n, maxLines) { var w = String(s == null ? '' : s).split(' '), out = [], cur = ''; w.forEach(function (x) { if ((cur + ' ' + x).trim().length > n && cur) { out.push(cur.trim()); cur = x; } else cur = (cur + ' ' + x).trim(); }); if (cur) out.push(cur); if (maxLines && out.length > maxLines) { out = out.slice(0, maxLines); out[maxLines - 1] = cut(out[maxLines - 1] + '\u2026', n); } return out; }
  function lines(x, y, s, n, maxLines, o) { var ls = wrapLines(s, n, maxLines), step = ((o && o.size) || 11) + 2; return { svg: ls.map(function (l, i) { return T(x, y + i * step, l, o); }).join(''), n: ls.length, step: step }; }
  var MARK = '<defs>' +
    '<marker id="vmA" viewBox="0 0 10 10" refX="9" refY="5" markerUnits="userSpaceOnUse" markerWidth="10" markerHeight="10" orient="auto"><path d="M0 0L10 5L0 10z" fill="#51483D"/></marker>' +
    '<marker id="vmG" viewBox="0 0 10 10" refX="9" refY="5" markerUnits="userSpaceOnUse" markerWidth="10" markerHeight="10" orient="auto"><path d="M0 0L10 5L0 10z" fill="#285943"/></marker>' +
    '<marker id="vmB" viewBox="0 0 10 10" refX="9" refY="5" markerUnits="userSpaceOnUse" markerWidth="9" markerHeight="9" orient="auto"><path d="M0 0L10 5L0 10z" fill="#1F5F8F"/></marker>' +
    '<pattern id="vmStripeL" width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="5" height="5" fill="#FFFFFF"/><rect width="1.6" height="5" fill="#29241F"/></pattern>' +
    '<pattern id="vmStripe" width="8" height="8" patternUnits="userSpaceOnUse"><rect width="8" height="8" fill="#FFFFFF"/><rect width="4.5" height="8" fill="#29241F"/></pattern></defs>';
  var uidc = 0;
  function uniq(str) { var u = 'u' + (++uidc); return str.replace(/\bvm(A|G|B|StripeL|Stripe)\b/g, 'vm$1' + u); }
  V.MARK = MARK;
  /* Draw one symbol centred at (x,y). n: {type, props}. o: {A: analysis, selected, bottleneck, demand} */
  V.sym = function (n, o) {
    o = o || {}; var p = n.props || {}, x = n.x, y = n.y, b = '', sel = o.selected ? col.acc : null;
    function box(w, h, stroke) { return rc(x - w / 2, y - h / 2, w, h, PANEL, sel || stroke || col.line, 4); }
    switch (n.type) {
      case 'supplier': case 'customer': {
        b += '<path d="M' + (x - 32) + ' ' + (y + 22) + 'L' + (x - 32) + ' ' + (y - 6) + 'L' + (x - 16) + ' ' + (y - 16) + 'L' + (x - 16) + ' ' + (y - 6) + 'L' + x + ' ' + (y - 16) + 'L' + x + ' ' + (y - 6) + 'L' + (x + 16) + ' ' + (y - 16) + 'L' + (x + 16) + ' ' + (y - 6) + 'L' + (x + 16) + ' ' + (y - 24) + 'L' + (x + 30) + ' ' + (y - 24) + 'L' + (x + 30) + ' ' + (y + 22) + 'Z" fill="#E9E0CF" stroke="' + (sel || col.line) + '" stroke-width="1.6" stroke-linejoin="round"/>';
        var nm = lines(x, y + 40, p.name, 20, 3, { size: 10.5, bold: 1 }); b += nm.svg;
        var yy = y + 40 + nm.n * nm.step;
        if (n.type === 'customer') b += T(x, yy, (isFinite(Number(p.demand)) ? p.demand : '?') + ' / day', { size: 10.5, fill: col.yellow, bold: 1 }); else if (p.freq) b += lines(x, yy, p.freq, 19, 2, { size: 10, fill: col.mut }).svg;
        break; }
      case 'process': {
        var st = o.stat, bn = o.bottleneck === n.id, edge = sel || (bn ? col.red : col.line);
        b += rc(x - 52, y - 18, 104, 36, PANEL, edge, 3);
        var hl = lines(x, y - 2, p.name, 15, 2, { size: 10.5, bold: 1 }); var shift = hl.n === 1 ? 5 : 0;
        b += lines(x, y - 2 + shift, p.name, 15, 2, { size: 10.5, bold: 1 }).svg;
        b += rc(x - 52, y + 18, 104, 82, '#FFFCF7', edge, 0);
        var rows = ['C/T ' + p.ct + ' ' + (p.tu || 'min'), 'C/O ' + (p.co === '' || p.co == null ? 0 : p.co) + ' ' + (p.tu || 'min'), 'Up ' + p.up + '%', 'Ops ' + p.ops + '   Batch ' + p.batch, 'Scrap ' + (p.scrap === '' || p.scrap == null ? 0 : p.scrap) + '%', st ? 'Cap ' + Math.round(st.cap) + '/day' : ''];
        rows.forEach(function (r, i) { if (r) b += T(x - 47, y + 33 + i * 12.6, r, { size: 10, anchor: 'start', fill: i === 5 ? (bn ? col.red : col.green) : col.ink, bold: i === 5 }); });
        if (p.pace) b += '<path d="M' + (x + 58) + ' ' + (y - 18) + 'L' + (x + 58) + ' ' + (y - 44) + 'L' + (x + 76) + ' ' + (y - 38) + 'L' + (x + 58) + ' ' + (y - 32) + '" fill="' + col.acc + '" stroke="' + col.acc + '" stroke-width="1.6"/>' + T(x + 58, y - 50, 'Pacemaker', { size: 10, fill: col.acc, anchor: 'start', bold: 1 });
        if (bn) b += T(x, y + 116, 'bottleneck', { size: 10.5, fill: col.red, bold: 1 });
        break; }
      case 'inventory':
        b += '<path d="M' + x + ' ' + (y - 20) + 'L' + (x + 22) + ' ' + (y + 18) + 'L' + (x - 22) + ' ' + (y + 18) + 'Z" fill="' + col.tint + '" stroke="' + (sel || col.line) + '" stroke-width="1.6" stroke-linejoin="round"/>' + T(x, y + 12, 'I', { bold: 1, size: 13 });
        b += T(x, y + 35, (p.qty === '' || p.qty == null ? '?' : p.qty), { size: 10.5, bold: 1 });
        if (o.demand && isFinite(Number(p.qty))) b += T(x, y + 48, f1(Number(p.qty) / o.demand) + ' d', { size: 10, fill: col.mut });
        break;
      case 'supermarket':
        b += '<path d="M' + (x - 26) + ' ' + (y - 22) + 'L' + (x + 26) + ' ' + (y - 22) + 'L' + (x + 26) + ' ' + (y + 22) + 'L' + (x - 26) + ' ' + (y + 22) + 'M' + (x - 26) + ' ' + (y - 7) + 'L' + (x + 26) + ' ' + (y - 7) + 'M' + (x - 26) + ' ' + (y + 8) + 'L' + (x + 26) + ' ' + (y + 8) + '" stroke="' + (sel || col.green) + '" stroke-width="2.2" fill="none" stroke-linejoin="miter"/>' + T(x, y + 38, 'Supermarket', { size: 10, fill: col.green, bold: 1 });
        b += T(x, y + 50, (p.qty === '' || p.qty == null ? '?' : p.qty) + ' / max ' + (p.max || '?'), { size: 10, bold: 1 });
        break;
      case 'fifo':
        b += '<path d="M' + (x - 43) + ' ' + (y - 13) + 'L' + (x + 43) + ' ' + (y - 13) + 'M' + (x - 43) + ' ' + (y + 13) + 'L' + (x + 43) + ' ' + (y + 13) + '" stroke="' + (sel || col.green) + '" stroke-width="2.4" fill="none"/><path d="M' + (x - 36) + ' ' + y + 'L' + (x + 36) + ' ' + y + '" stroke="' + col.green + '" stroke-width="1.6" marker-end="url(#vmG)"/>' + T(x - 6, y - 4, 'FIFO', { size: 9.5, bold: 1, fill: col.green }) + T(x, y + 30, (p.qty === '' || p.qty == null ? '?' : p.qty) + ' / max ' + (p.cap || '?'), { size: 10, bold: 1 });
        break;
      case 'control':
        b += rc(x - 66, y - 30, 132, 40, PANEL, sel || col.line, 3) + rc(x - 76, y + 10, 152, 10, '#E9E0CF', sel || col.line, 2) + (function(){var L=lines(x, y, p.name, 22, 2, { size: 10.5, bold: 1 }); return lines(x, y - 10 - (L.n - 1) * 6 + 5, p.name, 22, 2, { size: 10.5, bold: 1 }).svg;})();
        break;
      case 'shipment':
        b += rc(x - 32, y - 12, 40, 24, PANEL, sel || col.line, 3) + rc(x + 8, y - 5, 20, 17, PANEL, sel || col.line, 3) + '<circle cx="' + (x - 20) + '" cy="' + (y + 14) + '" r="4" fill="' + col.ink + '"/><circle cx="' + (x + 18) + '" cy="' + (y + 14) + '" r="4" fill="' + col.ink + '"/>' + T(x, y + 36, 'Shipment' + (Number(p.trans) > 0 ? ' ' + p.trans + ' min' : ''), { size: 10.5 }) + (p.freq ? T(x, y + 49, cut(p.freq, 16), { size: 10, fill: col.mut }) : '');
        break;
      case 'kanban': {
        /* withdrawal kanban: card with a cut corner and diagonal hatching; production kanban: the same card, plain white */
        var wk = p.kind === 'withdrawal';
        b += '<path d="M' + (x - 18) + ' ' + (y - 13) + 'L' + (x + 8) + ' ' + (y - 13) + 'L' + (x + 18) + ' ' + (y - 3) + 'L' + (x + 18) + ' ' + (y + 13) + 'L' + (x - 18) + ' ' + (y + 13) + 'Z" fill="' + (wk ? 'url(#vmStripeL)' : '#FFFFFF') + '" stroke="' + (sel || col.line) + '" stroke-width="1.6" stroke-linejoin="miter"/>' + (wk ? '<rect x="' + (x - 8) + '" y="' + (y - 6) + '" width="12" height="14" fill="#FFFFFF"/>' : '') + T(x - 2, y + 6, wk ? 'W' : 'P', { bold: 1, size: 12 }) + T(x, y - 19, wk ? 'withdrawal' : 'production', { size: 9.5, fill: col.mut });
        break; }
      case 'kaizen': {
        var pts = [], rx = 46, ry = 30; for (var i = 0; i < 20; i++) { var a = Math.PI * i / 10, k2 = i % 2 ? .66 : 1; pts.push((x + Math.cos(a) * rx * k2).toFixed(1) + ',' + (y + Math.sin(a) * ry * k2).toFixed(1)); }
        b += '<polygon points="' + pts.join(' ') + '" fill="#FBE3A1" stroke="' + (sel || col.acc) + '" stroke-width="1.6" stroke-linejoin="round"/>' + (function(){var L=lines(x, y, p.text || p.name, 15, 3, { size: 8.5, fill: col.ink, bold: 1 }); return lines(x, y - (L.n - 1) * L.step / 2 + 3, p.text || p.name, 15, 3, { size: 8.5, fill: col.ink, bold: 1 }).svg;})();
        break; }
      default: b += box(70, 40) + T(x, y + 4, cut(p.name || n.type, 12), { size: 10 });
    }
    return b;
  };
  function half(n) { var s = M.SIZE[n.type] || [60, 40]; return [s[0] / 2, s[1] / 2]; }
  function anchor(a, b2) {
    var A = half(a), B = half(b2), dx = b2.x - a.x;
    if (Math.abs(b2.y - a.y) < 30 && dx > 0) return [a.x + A[0], a.y, b2.x - B[0], b2.y, 'h'];
    if (Math.abs(b2.y - a.y) < 30 && dx < 0) return [a.x - A[0], a.y, b2.x + B[0], b2.y, 'h'];
    return [a.x, a.y + (b2.y > a.y ? A[1] : -A[1]), b2.x, b2.y + (b2.y > a.y ? -B[1] : B[1]), 'v'];
  }
  /* A zigzag along a polyline, straight for the first and last few pixels so the arrowhead sits cleanly */
  function zig(pts, amp, per, lead) {
    var out = [pts[0]];
    for (var i = 0; i < pts.length - 1; i++) {
      var p = pts[i], q = pts[i + 1], dx = q[0] - p[0], dy = q[1] - p[1], L = Math.sqrt(dx * dx + dy * dy); if (!L) continue;
      var ux = dx / L, uy = dy / L, nx = -uy, ny = ux, s0 = i === 0 ? lead : 0, s1 = i === pts.length - 2 ? lead : 0, t = s0 + per / 2, sg = 1;
      if (s0) out.push([p[0] + ux * s0, p[1] + uy * s0]);
      while (t < L - s1 - per / 4) { out.push([p[0] + ux * t + nx * amp * sg, p[1] + uy * t + ny * amp * sg]); sg = -sg; t += per / 2; }
      if (s1) out.push([q[0] - ux * s1, q[1] - uy * s1]);
      out.push([q[0], q[1]]);
    }
    return 'M' + out.map(function (c) { return c[0].toFixed(1) + ' ' + c[1].toFixed(1); }).join('L');
  }
  function poly(pts) { return 'M' + pts.map(function (c) { return c[0] + ' ' + c[1]; }).join('L'); }
  V.link = function (m, l, idx, o) {
    var a = M.node(m, l.from), b2 = M.node(m, l.to); if (!a || !b2) return '';
    var k = anchor(a, b2), x1 = k[0], y1 = k[1], x2 = k[2], y2 = k[3], d, st = '', mk = '', extra = '', pts, isInfo = l.kind === 'info' || l.kind === 'einfo', ctlLine = a.type === 'control' || b2.type === 'control';
    if (k[4] === 'h') { var pad = 3; x1 += x2 > x1 ? pad : -pad; x2 += x2 > x1 ? -pad : pad; pts = [[x1, y1], [x2, y2]]; }
    else if (ctlLine && (a.type === 'customer' || a.type === 'supplier' || b2.type === 'customer' || b2.type === 'supplier')) {
      /* customer to control, control to supplier: up from the factory, then across at the control box height */
      var fac = (a.type === 'customer' || a.type === 'supplier') ? a : b2, ctl = fac === a ? b2 : a, fx = fac.x, fy = fac.y - 28, cx = fx > ctl.x ? ctl.x + 76 : ctl.x - 76, cy = ctl.y - 10;
      pts = fac === a ? [[fx, fy], [fx, cy], [cx, cy]] : [[cx, cy], [fx, cy], [fx, fy - 2]];
    } else if (a.type === 'control' && b2.type === 'process') {
      /* production control to a process: down from the control box, across above the bursts, then straight into the top of the header */
      var tx0 = b2.x - 49, bus = a.y + 52 + (idx % 5) * 13; pts = [[Math.max(a.x - 50, Math.min(a.x + 50, tx0)), a.y + 20], [Math.max(a.x - 50, Math.min(a.x + 50, tx0)), bus], [tx0, bus], [tx0, b2.y - 19]];
    } else {
      if (a.type === 'process' && k[4] === 'v' && b2.y < a.y) { y1 = a.y - 18; }
      if (b2.type === 'process' && k[4] === 'v' && b2.y > a.y) { y2 = b2.y - 19; }
      var ym = (y1 + y2) / 2 + ((idx || 0) % 4) * 7; pts = [[x1, y1], [x1, ym], [x2, ym], [x2, y2]];
    }
    d = poly(pts);
    var sel = o && o.selLink === l.id ? ' filter="drop-shadow(0 0 3px #B8975A)"' : '', body = '';
    switch (l.kind) {
      case 'material': body = '<path d="' + d + '" fill="none" stroke="#51483D" stroke-width="2.6" marker-end="url(#vmA)"/>'; break;
      case 'push': {
        if (k[4] === 'h') {
          var dir = x2 > x1 ? 1 : -1, L = Math.abs(x2 - x1), hl = Math.min(13, L * 0.45), sh = 6, hh = 11, xs = x1, xe = x2, xb = xe - dir * hl;
          body = '<rect x="' + Math.min(xs, xb) + '" y="' + (y1 - sh) + '" width="' + Math.abs(xb - xs) + '" height="' + (2 * sh) + '" fill="url(#vmStripe)" stroke="#29241F" stroke-width="1.3"/><path d="M' + xb + ' ' + (y1 - hh) + 'L' + xe + ' ' + y1 + 'L' + xb + ' ' + (y1 + hh) + 'Z" fill="#FFFFFF" stroke="#29241F" stroke-width="1.3" stroke-linejoin="miter"/>';
        } else body = '<path d="' + d + '" fill="none" stroke="#B8975A" stroke-width="6" stroke-dasharray="7 4" marker-end="url(#vmA)"/>';
        break; }
      case 'pull': {
        /* pull arrow: the circular arrow of Learning to See, sitting on the line to the process that withdraws */
        var pcx = (x1 + x2) / 2, pcy = (y1 + y2) / 2, pr = 11, A0 = -50 * Math.PI / 180, A1 = A0 - 290 * Math.PI / 180;
        var sx = pcx + pr * Math.cos(A0), sy = pcy + pr * Math.sin(A0), ex = pcx + pr * Math.cos(A1), ey = pcy + pr * Math.sin(A1), tx = Math.sin(A1), ty = -Math.cos(A1), nx2 = -ty, ny2 = tx;
        body = '<path d="' + d + '" fill="none" stroke="#29241F" stroke-width="1.8" marker-end="url(#vmA)"/><circle cx="' + pcx + '" cy="' + pcy + '" r="' + (pr + 4) + '" fill="' + BG + '"/>'
          + '<path d="M' + sx.toFixed(1) + ' ' + sy.toFixed(1) + 'A' + pr + ' ' + pr + ' 0 1 0 ' + ex.toFixed(1) + ' ' + ey.toFixed(1) + '" fill="none" stroke="#29241F" stroke-width="2.2"/>'
          + '<polygon points="' + (ex + tx * 5).toFixed(1) + ',' + (ey + ty * 5).toFixed(1) + ' ' + (ex + nx2 * 4.5).toFixed(1) + ',' + (ey + ny2 * 4.5).toFixed(1) + ' ' + (ex - nx2 * 4.5).toFixed(1) + ',' + (ey - ny2 * 4.5).toFixed(1) + '" fill="#29241F"/>';
        break; }
      case 'einfo': body = '<path d="' + zig(pts, 5, 40, 12) + '" fill="none" stroke="#1F5F8F" stroke-width="1.7" stroke-linejoin="round" marker-end="url(#vmB)"/>'; break;
      case 'info': body = String(l.id).indexOf('Lk') === 0 ? '<path d="' + d + '" fill="none" stroke="#29241F" stroke-width="1.5" marker-end="url(#vmA)"/>' : '<path d="' + zig(pts, 4, 36, 12) + '" fill="none" stroke="#51483D" stroke-width="1.6" stroke-linejoin="round" marker-end="url(#vmA)"/>'; break;
      default: body = '<path d="' + d + '" fill="none" stroke="#51483D" stroke-width="1.6" marker-end="url(#vmA)"/>';
    }
    return '<g data-link="' + esc(l.id) + '"' + sel + '>' + body + (o && o.interactive ? '<path class="vm-hit" d="' + d + '" fill="none" stroke="transparent" stroke-width="14" pointer-events="stroke" style="cursor:pointer"/>' : '') + '</g>';
  };
  /* Timeline: each step sits exactly under its own box or triangle */
  V.timelineBody = function (m, A, Y0, W) {
    var r = M.route(m), pts = [], b = '', y1 = Y0, y2 = Y0 + 26;
    r.ids.forEach(function (id) {
      var n = M.node(m, id); if (!n) return; var hw = half(n)[0];
      if (n.type === 'inventory' || n.type === 'supermarket' || n.type === 'fifo') pts.push(['w', n.x, Number(n.props.qty) / A.demand, hw]);
      if (n.type === 'process') pts.push(['p', n.x, M.toMin(n.props.ct, n.props.tu), hw]);
    });
    var stepped = '', cy = null;
    pts.forEach(function (q, i) {
      var yy = q[0] === 'w' ? y1 : y2, x0 = q[1] - q[3], x1 = q[1] + q[3];
      if (i === 0) stepped += 'M' + x0 + ' ' + yy; else stepped += 'L' + x0 + ' ' + cy + 'L' + x0 + ' ' + yy; stepped += 'L' + x1 + ' ' + yy; cy = yy;
      if (q[0] === 'w') b += T(q[1], y1 - 7, isFinite(q[2]) ? f1(q[2]) + ' d' : '?', { size: 10.5, fill: col.yellow, bold: 1 }); else b += T(q[1], y2 + 15, f1(q[2]) + ' min', { size: 10.5, fill: col.green, bold: 1 });
    });
    b = '<path d="' + stepped + '" fill="none" stroke="' + col.ink + '" stroke-width="1.8" stroke-linejoin="miter"/>' + b;
    b += T(16, Y0 + 62, 'Lead time (estimate) ' + f2(A.leadDays) + ' days of available time  |  Processing ' + f1(A.processing) + ' min  |  Value-added ' + f1(A.va) + ' min  |  PCE ' + f2(A.pce) + '%', { anchor: 'start', size: 11.5, fill: col.acc, bold: 1 });
    return b;
  };
  V.mapW = function (m) { var mx = 0; m.nodes.forEach(function (n) { mx = Math.max(mx, n.x + 70); }); return Math.max(900, mx + 20); };
  V.mapBody = function (m, o) {
    o = o || {}; var A = o.A || M.analyze(m), W = V.mapW(m), b = '';
    var bn = A.bottleneck && A.capacity < A.demand ? A.bottleneck.id : (o.markBottleneck && A.bottleneck ? A.bottleneck.id : null);
    var stats = {}; A.procs.forEach(function (p) { stats[p.id] = p; });
    b += '<rect x="0" y="0" width="' + W + '" height="' + V.mapH(m) + '" fill="' + BG + '"/>';
    b += T(16, 22, m.state === 'future' ? 'FUTURE STATE. Targets and estimates, not measured results.' : 'CURRENT STATE. Entered values; metrics are calculated estimates.', { anchor: 'start', size: 11.5, fill: m.state === 'future' ? col.green : col.acc, bold: 1 });
    b += T(W - 16, 22, 'Takt ' + f2(A.takt) + ' min | Demand ' + A.demand + '/day | Available ' + A.avail + ' min/day', { anchor: 'end', size: 11, fill: col.mut });
    m.links.forEach(function (l, i) { b += V.link(m, l, i, o); });
    m.nodes.forEach(function (n) {
      var inner = V.sym(n, { A: A, stat: stats[n.id], bottleneck: bn, demand: A.demand, selected: o.selected === n.id });
      if (o.interactive) b += '<g class="vm-node" data-id="' + esc(n.id) + '" tabindex="0" role="button" aria-label="' + esc((n.props.name || n.type) + ', ' + n.type + ' symbol. Arrow keys move it. Enter selects it. Delete removes it.') + '">' + inner + '</g>'; else b += '<g>' + inner + '</g>';
    });
    if (m.showTimeline !== false) b += V.timelineBody(m, A, 452, W);
    (o.extraBody || '') && (b += o.extraBody);
    return b;
  };
  V.mapH = function () { return 545; };
  V.mapSVG = function (m, o) { return uniq(V.mapSVG0(m, o)); };
  V.mapSVG0 = function (m, o) {
    o = o || {}; var W = V.mapW(m), H = V.mapH(m), body = V.mapBody(m, o), A = o.A || M.analyze(m);
    var desc = (m.state === 'future' ? 'Future-state target map. ' : 'Current-state map. ') + A.steps + ' processes; takt ' + f2(A.takt) + ' minutes; estimated lead time ' + f2(A.leadDays) + ' days; process cycle efficiency ' + f2(A.pce) + ' percent.';
    return '<svg class="jd-svg vm-map' + (o.cls ? ' ' + o.cls : '') + '" viewBox="0 0 ' + W + ' ' + H + '" width="' + W + '" height="' + H + '" role="img" aria-label="' + esc(m.name) + '" xmlns="http://www.w3.org/2000/svg"' + (o.id ? ' id="' + o.id + '"' : '') + ' font-family="Helvetica, Arial, sans-serif"><title>' + esc(m.name) + '</title><desc>' + esc(desc) + '</desc>' + MARK + body + '</svg>';
  };
  /* Standalone export: includes a background so it stays readable on a white page */
  V.exportSVG = function (m) { return uniq(V.exportSVG0(m)); };
  V.exportSVG0 = function (m) { var W = V.mapW(m), H = V.mapH(m), A = M.analyze(m); return '<?xml version="1.0" encoding="UTF-8"?>\n<svg xmlns="http://www.w3.org/2000/svg" width="' + W + '" height="' + H + '" viewBox="0 0 ' + W + ' ' + H + '" font-family="Helvetica, Arial, sans-serif"><title>' + esc(m.name) + '</title>' + MARK + '<rect width="' + W + '" height="' + H + '" fill="' + BG + '"/>' + V.mapBody(m, { A: A }) + '</svg>'; };
  V.symbolIcon = function (id) { return uniq(V.symbolIcon0(id).replace(/(<svg[^>]*>)/, '$1<rect x="0" y="0" width="100%" height="100%" fill="' + BG + '"/>')); };
  V.symbolIcon0 = function (id) {
    var map = { customer: 'customer', supplier: 'supplier', process: 'process', databox: 'process', inventory: 'inventory', supermarket: 'supermarket', fifo: 'fifo', control: 'control', shipment: 'shipment', wkanban: 'kanban', pkanban: 'kanban', kaizen: 'kaizen', operator: 'operator', pacemaker: 'pacemaker', timeline: 'timeline', flow: 'flow', material: 'material', push: 'push', info: 'info', einfo: 'einfo' };
    var t = map[id] || id, W = 130, H = 96, b = '', n;
    if (['material', 'push', 'info', 'einfo', 'flow'].indexOf(t) >= 0) {
      var m = { nodes: [{ id: 'a', type: 'process', x: 20, y: 48, props: {} }, { id: 'b', type: 'process', x: 110, y: 48, props: {} }], links: [] };
      var kind = t === 'flow' ? 'material' : t; var a = { type: 'inventory', x: 25, y: 48 }, bb = { type: 'inventory', x: 105, y: 48 };
      var zz = function (c, mk, w) { return '<path d="' + zig([[12, 48], [112, 48]], 5, 36, 14) + '" fill="none" stroke="' + c + '" stroke-width="' + w + '" stroke-linejoin="round" marker-end="url(#' + mk + ')"/>'; };
      if (t === 'push') b = '<rect x="12" y="42" width="84" height="12" fill="url(#vmStripe)" stroke="#29241F" stroke-width="1.4"/><path d="M96 36L116 48L96 60Z" fill="#FFFFFF" stroke="#29241F" stroke-width="1.4" stroke-linejoin="miter"/>';
      else if (t === 'info') b = zz('#51483D', 'vmA', 1.6);
      else if (t === 'einfo') b = zz('#1F5F8F', 'vmB', 1.8);
      else b = '<path d="M10 48L112 48" fill="none" stroke="#51483D" stroke-width="2.6" marker-end="url(#vmA)"/>' + (t === 'flow' ? rc(18, 32, 38, 32, PANEL, col.line, 3) + rc(72, 32, 38, 32, PANEL, col.line, 3) : '');
      return '<svg viewBox="0 0 ' + W + ' ' + H + '" width="' + W + '" height="' + H + '" aria-hidden="true" focusable="false">' + MARK + b + '</svg>';
    }
    if (t === 'timeline') { b = '<path d="M10 30L40 30L40 60L70 60L70 30L100 30L100 60L122 60" fill="none" stroke="' + col.ink + '" stroke-width="1.6"/>' + T(25, 24, '2.1 d', { size: 9, fill: col.yellow }) + T(55, 76, '8 min', { size: 9, fill: col.green }); return '<svg viewBox="0 0 ' + W + ' ' + H + '" width="' + W + '" height="' + H + '" aria-hidden="true" focusable="false">' + b + '</svg>'; }
    if (t === 'operator') { b = '<path d="M40 58A25 25 0 0 1 90 58Z" fill="' + col.ink + '"/><circle cx="65" cy="60" r="9" fill="' + col.ink + '" stroke="' + BG + '" stroke-width="3"/>'; return '<svg viewBox="0 0 ' + W + ' ' + H + '" width="' + W + '" height="' + H + '" aria-hidden="true" focusable="false">' + b + '</svg>'; }
    var props = Object.assign(M.defaultProps(t === 'pacemaker' ? 'process' : t), t === 'pacemaker' ? { pace: true, name: 'Coating' } : {}, t === 'inventory' || t === 'supermarket' || t === 'fifo' ? { qty: 120, max: 200, cap: 20 } : {});
    if (t === 'kanban') props.kind = id === 'wkanban' ? 'withdrawal' : 'production';
    n = { type: t === 'pacemaker' ? 'process' : t, x: 65, y: t === 'process' || t === 'pacemaker' ? 20 : 40, props: props };
    var sc = t === 'process' || t === 'pacemaker' ? .8 : 1, H2 = t === 'process' || t === 'pacemaker' ? 124 : H;
    if (t === 'kaizen') props.text = 'Kaizen';
    n.props = props;
    return '<svg viewBox="0 0 ' + W + ' ' + H2 + '" width="' + W + '" height="' + H2 + '" aria-hidden="true" focusable="false">' + MARK + '<g transform="translate(' + (65 - 65 * sc) + ' ' + (t === 'process' || t === 'pacemaker' ? 20 : 0) + ') scale(' + sc + ')">' + V.sym(n, { demand: 100, bottleneck: '__none__' }) + '</g></svg>';
  };
  V.figs.map = function (a) { var m = JD.vmData.get(a.key, a.state || 'current'); return V.mapSVG(m, {}); };
  V.figs.symbolsStrip = function () { return '<div class="vm-strip">' + ['customer', 'process', 'inventory', 'supermarket', 'fifo', 'kaizen'].map(function (i) { return '<span>' + V.symbolIcon(i) + '</span>'; }).join('') + '</div>'; };
  V.figs.mapCompare = function (a) { var A = JD.vm.analyze(JD.vmData.get(a.key, 'current')), B = JD.vm.analyze(JD.vmData.get(a.key, 'future')); return V.hbars([['Current (days)', M.rnd(A.leadDays, 2), col.yellow], ['Future target (days)', M.rnd(B.leadDays, 2), col.green]], { title: 'Estimated lead time, current against future target', max: Math.max(A.leadDays, B.leadDays) * 1.2 }); };
})(typeof window !== 'undefined' ? window : globalThis);
