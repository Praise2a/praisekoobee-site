/* Map and symbol drawing. Returns SVG strings. No DOM. */
(function (g) {
  var JD = g.JD = g.JD || {}, V = JD.viz, M = JD.vm, col = V.colors, tx = V.txt, rc = V.rect, esc = V.esc;
  var BG = '#1A1816', PANEL = '#2A2622';
  function f1(x) { return isFinite(x) ? (Math.round(x * 10) / 10).toString() : '?'; }
  function f2(x) { return isFinite(x) ? (Math.round(x * 100) / 100).toString() : '?'; }
  function cut(s, n) { s = String(s == null ? '' : s); return s.length > n ? s.slice(0, n - 1) + '\u2026' : s; }
  function T(x, y, s, o) { return tx(x, y, s, o); }
  var MARK = '<defs><marker id="vmA" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="#C5BDB2"/></marker><marker id="vmY" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="#E3B341"/></marker><marker id="vmB" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="#6BA7D6"/></marker></defs>';
  V.MARK = MARK;
  /* Draw one symbol centred at (x,y). n: {type, props}. o: {A: analysis, selected, bottleneck, demand} */
  V.sym = function (n, o) {
    o = o || {}; var p = n.props || {}, x = n.x, y = n.y, b = '', sel = o.selected ? col.acc : null;
    function box(w, h, stroke) { return rc(x - w / 2, y - h / 2, w, h, PANEL, sel || stroke || col.line, 4); }
    switch (n.type) {
      case 'supplier': case 'customer':
        b += '<path d="M' + (x - 34) + ' ' + (y + 24) + 'L' + (x - 34) + ' ' + (y - 4) + 'L' + (x - 18) + ' ' + (y - 14) + 'L' + (x - 18) + ' ' + (y - 4) + 'L' + (x - 2) + ' ' + (y - 14) + 'L' + (x - 2) + ' ' + (y - 4) + 'L' + (x + 14) + ' ' + (y - 14) + 'L' + (x + 14) + ' ' + (y - 24) + 'L' + (x + 22) + ' ' + (y - 24) + 'L' + (x + 22) + ' ' + (y + 24) + 'Z" fill="' + PANEL + '" stroke="' + (sel || '#B5ADA2') + '" stroke-width="1.5"/>';
        b += T(x, y + 42, cut(p.name, 16), { size: 11, bold: 1 });
        if (n.type === 'customer') b += T(x, y + 55, (isFinite(Number(p.demand)) ? p.demand : '?') + ' / day', { size: 10, fill: col.yellow }); else if (p.freq) b += T(x, y + 55, cut(p.freq, 18), { size: 10, fill: '#9A9288' });
        break;
      case 'process': {
        var st = o.stat, bn = o.bottleneck === n.id;
        b += rc(x - 50, y - 17, 100, 34, PANEL, sel || (bn ? col.red : col.line), 4) + T(x, y + 4, cut(p.name, 15), { size: 11, bold: 1 });
        b += rc(x - 50, y + 17, 100, 74, 'none', sel || (bn ? col.red : col.line), 0);
        var rows = ['C/T ' + p.ct + ' ' + (p.tu || 'min'), 'C/O ' + (p.co === '' || p.co == null ? 0 : p.co) + ' ' + (p.tu || 'min'), 'Up ' + p.up + '%', 'Ops ' + p.ops + '  Batch ' + p.batch, 'Scrap ' + (p.scrap === '' || p.scrap == null ? 0 : p.scrap) + '%', st ? 'Cap ' + Math.round(st.cap) + '/day' : ''];
        rows.forEach(function (r, i) { if (r) b += T(x - 46, y + 31 + i * 11.6, r, { size: 9.5, anchor: 'start', fill: i === 5 ? (bn ? col.red : col.green) : col.ink }); });
        if (p.pace) b += '<path d="M' + (x + 36) + ' ' + (y - 17) + 'L' + (x + 36) + ' ' + (y - 40) + 'L' + (x + 54) + ' ' + (y - 34) + 'L' + (x + 36) + ' ' + (y - 28) + '" fill="' + col.acc + '" stroke="' + col.acc + '" stroke-width="1.5"/>' + T(x + 36, y - 44, 'Pacemaker', { size: 9, fill: col.acc, anchor: 'start' });
        if (bn) b += T(x, y + 104, 'bottleneck', { size: 10, fill: col.red, bold: 1 });
        break; }
      case 'inventory':
        b += '<path d="M' + x + ' ' + (y - 20) + 'L' + (x + 22) + ' ' + (y + 18) + 'L' + (x - 22) + ' ' + (y + 18) + 'Z" fill="' + PANEL + '" stroke="' + (sel || col.yellow) + '" stroke-width="1.5"/>' + T(x, y + 11, 'I', { bold: 1, size: 13, fill: col.yellow });
        b += T(x, y + 33, (p.qty === '' || p.qty == null ? '?' : p.qty), { size: 10.5, bold: 1 });
        if (o.demand && isFinite(Number(p.qty))) b += T(x, y + 45, f1(Number(p.qty) / o.demand) + ' d', { size: 10, fill: '#9A9288' });
        break;
      case 'supermarket':
        b += '<path d="M' + (x - 26) + ' ' + (y - 22) + 'L' + (x + 26) + ' ' + (y - 22) + 'L' + (x + 26) + ' ' + (y + 22) + 'L' + (x - 26) + ' ' + (y + 22) + 'M' + (x - 26) + ' ' + (y - 7) + 'L' + (x + 26) + ' ' + (y - 7) + 'M' + (x - 26) + ' ' + (y + 8) + 'L' + (x + 26) + ' ' + (y + 8) + '" stroke="' + (sel || col.green) + '" stroke-width="2.2" fill="none" stroke-linejoin="miter"/>' + T(x, y + 38, 'Supermarket', { size: 9.5, fill: col.green });
        b += T(x, y + 48, (p.qty === '' || p.qty == null ? '?' : p.qty) + ' / max ' + (p.max || '?'), { size: 10, bold: 1 });
        break;
      case 'fifo':
        b += '<path d="M' + (x - 44) + ' ' + (y - 13) + 'L' + (x + 44) + ' ' + (y - 13) + 'M' + (x - 44) + ' ' + (y + 13) + 'L' + (x + 44) + ' ' + (y + 13) + '" stroke="' + (sel || col.green) + '" stroke-width="2.4" fill="none"/><path d="M' + (x - 38) + ' ' + y + 'L' + (x + 38) + ' ' + y + '" stroke="' + col.green + '" stroke-width="1.6" marker-end="url(#vmA)"/>' + T(x - 6, y - 3, 'FIFO', { size: 9, bold: 1, fill: col.green }) + T(x, y + 30, (p.qty === '' || p.qty == null ? '?' : p.qty) + ' / max ' + (p.cap || '?'), { size: 10, bold: 1 });
        break;
      case 'control':
        b += rc(x - 60, y - 24, 120, 34, PANEL, sel || col.blue, 3) + rc(x - 72, y + 10, 144, 10, PANEL, sel || col.blue, 2) + T(x, y - 3, cut(p.name, 20), { size: 11, bold: 1 });
        break;
      case 'shipment':
        b += rc(x - 32, y - 12, 40, 24, PANEL, sel || col.line, 3) + rc(x + 8, y - 5, 20, 17, PANEL, sel || col.line, 3) + '<circle cx="' + (x - 20) + '" cy="' + (y + 14) + '" r="4" fill="' + col.ink + '"/><circle cx="' + (x + 18) + '" cy="' + (y + 14) + '" r="4" fill="' + col.ink + '"/>' + T(x, y + 36, 'Shipment' + (Number(p.trans) > 0 ? ' ' + p.trans + ' min' : ''), { size: 10 }) + (p.freq ? T(x, y + 48, cut(p.freq, 16), { size: 9.5, fill: '#9A9288' }) : '');
        break;
      case 'kanban':
        var kc = p.kind === 'withdrawal' ? col.blue : col.green;
        b += '<path d="M' + (x - 18) + ' ' + (y - 13) + 'L' + (x + 8) + ' ' + (y - 13) + 'L' + (x + 18) + ' ' + (y - 3) + 'L' + (x + 18) + ' ' + (y + 13) + 'L' + (x - 18) + ' ' + (y + 13) + 'Z" fill="' + (p.kind === 'withdrawal' ? '#243040' : '#2C3A2A') + '" stroke="' + (sel || kc) + '" stroke-width="1.8"/>' + T(x - 2, y + 5, p.kind === 'withdrawal' ? 'W' : 'P', { bold: 1, size: 12 }) + T(x, y + 28, p.kind === 'withdrawal' ? 'withdrawal' : 'production', { size: 9, fill: '#9A9288' });
        break;
      case 'kaizen': {
        var pts = [], r1 = 36, r2 = 22; for (var i = 0; i < 16; i++) { var a = Math.PI * i / 8, r = i % 2 ? r2 : r1; pts.push((x + Math.cos(a) * r * 1.2).toFixed(1) + ',' + (y + Math.sin(a) * r * .8).toFixed(1)); }
        b += '<polygon points="' + pts.join(' ') + '" fill="#3A2F1A" stroke="' + (sel || col.acc) + '" stroke-width="1.5"/>' + V.multi(x, y - 2, cut(p.text || p.name, 30), 11, { size: 9, fill: '#F0E4C8' });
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
  V.link = function (m, l, idx, o) {
    var a = M.node(m, l.from), b2 = M.node(m, l.to); if (!a || !b2) return '';
    var k = anchor(a, b2), x1 = k[0], y1 = k[1], x2 = k[2], y2 = k[3], d, st = '', mk = '', extra = '';
    if (a.type === 'process' && k[4] === 'v' && b2.y < a.y) { y1 = a.y - 17; }
    if (b2.type === 'process' && k[4] === 'v' && b2.y > a.y) { y2 = b2.y - 17; }
    if (k[4] === 'h') d = 'M' + x1 + ' ' + y1 + 'L' + x2 + ' ' + y2; else { var ym = (y1 + y2) / 2 + ((idx || 0) % 4) * 7; d = 'M' + x1 + ' ' + y1 + 'L' + x1 + ' ' + ym + 'L' + x2 + ' ' + ym + 'L' + x2 + ' ' + y2; }
    var sel = o && o.selLink === l.id ? ' filter="drop-shadow(0 0 3px #D9A441)"' : '';
    switch (l.kind) {
      case 'material': st = 'stroke="#8A8378" stroke-width="4"'; mk = 'marker-end="url(#vmA)"'; break;
      case 'push': st = 'stroke="#E3B341" stroke-width="9" stroke-dasharray="7 5"'; mk = 'marker-end="url(#vmY)"'; break;
      case 'pull': st = 'stroke="#5FB37C" stroke-width="3"'; mk = 'marker-end="url(#vmA)"'; var pcx = (x1 + x2) / 2, pcy = (y1 + y2) / 2; extra = '<circle cx="' + pcx + '" cy="' + pcy + '" r="10" fill="' + BG + '" stroke="none"/><path d="M' + (pcx + 7) + ' ' + (pcy - 4) + 'A8 8 0 1 0 ' + (pcx + 7.5) + ' ' + (pcy + 2) + '" fill="none" stroke="#5FB37C" stroke-width="2.2"/><path d="M' + (pcx + 3) + ' ' + (pcy - 5) + 'L' + (pcx + 9) + ' ' + (pcy - 5) + 'L' + (pcx + 8) + ' ' + (pcy + 1) + 'Z" fill="#5FB37C"/>'; break;
      case 'einfo': st = 'stroke="#6BA7D6" stroke-width="1.8"'; mk = 'marker-end="url(#vmB)"'; extra = '<path d="M' + ((x1 + x2) / 2 - 7) + ' ' + ((y1 + y2) / 2 - 1) + 'l5 -8l4 14l5 -8" fill="none" stroke="#6BA7D6" stroke-width="2"/>'; break;
      default: st = 'stroke="#C5BDB2" stroke-width="1.6"'; mk = 'marker-end="url(#vmA)"';
    }
    return '<g data-link="' + esc(l.id) + '"' + sel + '><path d="' + d + '" fill="none" ' + st + ' ' + mk + '/>' + extra + (o && o.interactive ? '<path class="vm-hit" d="' + d + '" fill="none" stroke="transparent" stroke-width="14" pointer-events="stroke" style="cursor:pointer"/>' : '') + '</g>';
  };
  V.timelineBody = function (m, A, Y0, W) {
    var r = M.route(m), pts = [], b = '', y1 = Y0, y2 = Y0 + 24, last = null;
    r.ids.forEach(function (id) {
      var n = M.node(m, id); if (!n) return;
      if (n.type === 'inventory' || n.type === 'supermarket' || n.type === 'fifo') { var d = Number(n.props.qty) / A.demand; pts.push(['w', n.x, d]); }
      if (n.type === 'process') pts.push(['p', n.x, M.toMin(n.props.ct, n.props.tu)]);
    });
    var path = '', first = true;
    pts.forEach(function (q) { var yy = q[0] === 'w' ? y1 : y2; if (first) { path += 'M' + (q[1] - 30) + ' ' + yy; first = false; } else path += 'L' + (q[1] - 30) + ' ' + yy; path += 'L' + (q[1] + 30) + ' ' + yy; if (q[0] === 'w') b += T(q[1], y1 - 5, isFinite(q[2]) ? f1(q[2]) + ' d' : '?', { size: 10, fill: col.yellow }); else b += T(q[1], y2 + 13, f1(q[2]) + ' min', { size: 10, fill: col.green }); });
    var pl = path.replace(/L(\d+\.?\d*) (\d+)L/g, 'L$1 $2L'); 
    var stepped = ''; var cy = null; pts.forEach(function (q, i) { var yy = q[0] === 'w' ? y1 : y2, x0 = q[1] - 30, x1 = q[1] + 30; if (i === 0) stepped += 'M' + x0 + ' ' + yy; else stepped += 'L' + x0 + ' ' + cy + 'L' + x0 + ' ' + yy; stepped += 'L' + x1 + ' ' + yy; cy = yy; });
    b = '<path d="' + stepped + '" fill="none" stroke="' + col.ink + '" stroke-width="1.6"/>' + b;
    b += T(16, Y0 + 52, 'Lead time (estimate) ' + f2(A.leadDays) + ' days of available time  |  Processing ' + f1(A.processing) + ' min  |  Value-added ' + f1(A.va) + ' min  |  PCE ' + f2(A.pce) + '%', { anchor: 'start', size: 11, fill: col.acc, bold: 1 });
    return b;
  };
  V.mapW = function (m) { var mx = 0; m.nodes.forEach(function (n) { mx = Math.max(mx, n.x + 70); }); return Math.max(900, mx + 20); };
  V.mapBody = function (m, o) {
    o = o || {}; var A = o.A || M.analyze(m), W = V.mapW(m), b = '';
    var bn = A.bottleneck && A.capacity < A.demand ? A.bottleneck.id : (o.markBottleneck && A.bottleneck ? A.bottleneck.id : null);
    var stats = {}; A.procs.forEach(function (p) { stats[p.id] = p; });
    b += T(16, 20, m.state === 'future' ? 'FUTURE STATE. Targets and estimates, not measured results.' : 'CURRENT STATE. Entered values; metrics are calculated estimates.', { anchor: 'start', size: 11, fill: m.state === 'future' ? col.green : col.acc, bold: 1 });
    b += T(W - 16, 20, 'Takt ' + f2(A.takt) + ' min | Demand ' + A.demand + '/day | Available ' + A.avail + ' min/day', { anchor: 'end', size: 10.5 });
    m.links.forEach(function (l, i) { b += V.link(m, l, i, o); });
    m.nodes.forEach(function (n) {
      var inner = V.sym(n, { A: A, stat: stats[n.id], bottleneck: bn, demand: A.demand, selected: o.selected === n.id });
      if (o.interactive) b += '<g class="vm-node" data-id="' + esc(n.id) + '" tabindex="0" role="button" aria-label="' + esc((n.props.name || n.type) + ', ' + n.type + ' symbol. Arrow keys move it. Enter selects it. Delete removes it.') + '">' + inner + '</g>'; else b += '<g>' + inner + '</g>';
    });
    if (m.showTimeline !== false) b += V.timelineBody(m, A, 440, W);
    (o.extraBody || '') && (b += o.extraBody);
    return b;
  };
  V.mapH = function () { return 520; };
  V.mapSVG = function (m, o) {
    o = o || {}; var W = V.mapW(m), H = V.mapH(m), body = V.mapBody(m, o), A = o.A || M.analyze(m);
    var desc = (m.state === 'future' ? 'Future-state target map. ' : 'Current-state map. ') + A.steps + ' processes; takt ' + f2(A.takt) + ' minutes; estimated lead time ' + f2(A.leadDays) + ' days; process cycle efficiency ' + f2(A.pce) + ' percent.';
    return '<svg class="jd-svg' + (o.cls ? ' ' + o.cls : '') + '" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="' + esc(m.name) + '" xmlns="http://www.w3.org/2000/svg"' + (o.id ? ' id="' + o.id + '"' : '') + ' font-family="Helvetica, Arial, sans-serif"><title>' + esc(m.name) + '</title><desc>' + esc(desc) + '</desc>' + MARK + body + '</svg>';
  };
  /* Standalone export: includes a background so it stays readable on a white page */
  V.exportSVG = function (m) { var W = V.mapW(m), H = V.mapH(m), A = M.analyze(m); return '<?xml version="1.0" encoding="UTF-8"?>\n<svg xmlns="http://www.w3.org/2000/svg" width="' + W + '" height="' + H + '" viewBox="0 0 ' + W + ' ' + H + '" font-family="Helvetica, Arial, sans-serif"><title>' + esc(m.name) + '</title>' + MARK + '<rect width="' + W + '" height="' + H + '" fill="' + BG + '"/>' + V.mapBody(m, { A: A }) + '</svg>'; };
  V.symbolIcon = function (id) {
    var map = { customer: 'customer', supplier: 'supplier', process: 'process', databox: 'process', inventory: 'inventory', supermarket: 'supermarket', fifo: 'fifo', control: 'control', shipment: 'shipment', wkanban: 'kanban', pkanban: 'kanban', kaizen: 'kaizen', operator: 'operator', pacemaker: 'pacemaker', timeline: 'timeline', flow: 'flow', material: 'material', push: 'push', info: 'info', einfo: 'einfo' };
    var t = map[id] || id, W = 130, H = 96, b = '', n;
    if (['material', 'push', 'info', 'einfo', 'flow'].indexOf(t) >= 0) {
      var m = { nodes: [{ id: 'a', type: 'process', x: 20, y: 48, props: {} }, { id: 'b', type: 'process', x: 110, y: 48, props: {} }], links: [] };
      var kind = t === 'flow' ? 'material' : t; var a = { type: 'inventory', x: 25, y: 48 }, bb = { type: 'inventory', x: 105, y: 48 };
      var st = { material: 'stroke="#8A8378" stroke-width="4" marker-end="url(#vmA)"', push: 'stroke="#E3B341" stroke-width="9" stroke-dasharray="7 5" marker-end="url(#vmY)"', info: 'stroke="#C5BDB2" stroke-width="1.6" marker-end="url(#vmA)"', einfo: 'stroke="#6BA7D6" stroke-width="1.8" marker-end="url(#vmB)"', flow: 'stroke="#8A8378" stroke-width="4" marker-end="url(#vmA)"' }[t];
      b = '<path d="M10 48L112 48" fill="none" ' + st + '/>' + (t === 'einfo' ? '<path d="M52 49l5 -8l4 14l5 -8" fill="none" stroke="#6BA7D6" stroke-width="2"/>' : '') + (t === 'flow' ? rc(18, 32, 38, 32, PANEL, col.line, 3) + rc(72, 32, 38, 32, PANEL, col.line, 3) : '');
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
