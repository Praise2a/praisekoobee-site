/* Theory of Constraints academy: Thinking Processes studio. Diagram data, automatic layout, SVG drawing, logic checks (JD.calc.treeChecks),
   saving in this browser and export. Every edit can be made with form controls; clicking a box in the drawing is only a shortcut. */
(function (g) {
  var JD = g.JD = g.JD || {}, C = JD.calc, V = JD.viz, esc = V.esc, TP = JD.tp = {}, KEY = 'toc.tp.v1';
  var KINDS = TP.KINDS = {
    crt: { title: 'Current Reality Tree', read: 'Read from the bottom: if the cause below is true, then the effect above it is true. Undesirable effects (UDEs) sit near the top; the root causes sit at the bottom with nothing below them.', types: [['ude', 'Undesirable effect (UDE)', '#E5604D'], ['mid', 'Cause and effect entity', '#8A9AA0'], ['root', 'Root cause', '#D9A441']] },
    frt: { title: 'Future Reality Tree', read: 'Read from the bottom: if the injection is put in place, then these effects follow, up to the desired effects. Write the negative branches too, with what trims them.', types: [['injection', 'Injection (a change you will make)', '#6BA7D6'], ['mid', 'Expected effect', '#8A9AA0'], ['de', 'Desired effect', '#5FB37C'], ['nbr', 'Negative effect (branch to trim)', '#E5604D']] },
    prt: { title: 'Prerequisite Tree', read: 'Read from the bottom: each obstacle is overcome by an intermediate objective (IO); the IOs, in order, lead to the ambitious objective at the top.', types: [['goal', 'Ambitious objective', '#D9A441'], ['obstacle', 'Obstacle', '#E5604D'], ['io', 'Intermediate objective', '#5FB37C']] },
    tt: { title: 'Transition Tree', read: 'Read from the bottom: in order to meet the need, take the action; the action produces the expected effect, which sets up the next step.', types: [['need', 'Need (why a step is necessary)', '#8A9AA0'], ['action', 'Action', '#6BA7D6'], ['effect', 'Expected effect', '#D9A441'], ['de', 'Final desired effect', '#5FB37C']] },
    ec: { title: 'Evaporating Cloud', read: 'In order to have A, we must have B and C. In order to have B we must D; in order to have C we must D\u2019. D and D\u2019 conflict. Write the assumption under each arrow and look for the one that is not true.', types: [['obj', 'A: objective', '#D9A441'], ['needA', 'B: need', '#8A9AA0'], ['needB', 'C: need', '#8A9AA0'], ['wantA', 'D: want', '#E3B341'], ['wantB', 'D\u2019: want', '#E3B341']] }
  };
  TP.CLR = ['Clarity: would someone outside the team understand every box?', 'Entity existence: is each box actually true now (or, in a future tree, likely)?', 'Causality existence: does the cause really lead to the effect?', 'Cause insufficiency: is something else needed as well (an AND)?', 'Additional cause: could something else cause the same effect?', 'Cause-effect reversal: is the arrow the right way round?', 'Predicted effect existence: if the cause were true, what else would we expect to see, and do we?', 'Tautology: is the effect being used as the only evidence for the cause?'];
  /* examples used in lessons and as starting points */
  var EX = TP.EXAMPLES = {
    crt: { kind: 'crt', name: 'Example: late orders at the steel cell', nodes: [
      { id: 'r1', type: 'root', text: 'Release is driven by the calendar, not by the weld cells' }, { id: 'r2', type: 'root', text: 'Each area is judged on its own utilization' },
      { id: 'm1', type: 'mid', text: 'More work is released than the weld cells can take' }, { id: 'm2', type: 'mid', text: 'Cutting and forming run ahead to stay busy' }, { id: 'm3', type: 'mid', text: 'Work piles up in front of welding' }, { id: 'm4', type: 'mid', text: 'Urgent orders are hidden in the pile' },
      { id: 'u1', type: 'ude', text: 'Lead times are long and hard to predict' }, { id: 'u2', type: 'ude', text: 'Supervisors expedite every day' }, { id: 'u3', type: 'ude', text: 'Customers receive orders late' }, { id: 'u4', type: 'ude', text: 'Inventory on the floor ties up cash' }],
      edges: [{ from: 'r1', to: 'm1' }, { from: 'r2', to: 'm2' }, { from: 'm1', to: 'm3', and: true }, { from: 'm2', to: 'm3', and: true }, { from: 'm3', to: 'm4' }, { from: 'm3', to: 'u1' }, { from: 'm3', to: 'u4' }, { from: 'm4', to: 'u2' }, { from: 'u1', to: 'u3' }, { from: 'm4', to: 'u3' }] },
    frt: { kind: 'frt', name: 'Example: release paced by the weld cells', nodes: [
      { id: 'i1', type: 'injection', text: 'Release each order one buffer ahead of its weld slot' }, { id: 'i2', type: 'injection', text: 'Judge areas on support to the weld schedule' },
      { id: 'm1', type: 'mid', text: 'Only the work the weld cells can take is on the floor' }, { id: 'm2', type: 'mid', text: 'Queues in front of welding stay short and visible' },
      { id: 'd1', type: 'de', text: 'Lead times are short and predictable' }, { id: 'd2', type: 'de', text: 'Orders ship on the promised date' }, { id: 'd3', type: 'de', text: 'Less cash is tied up in inventory' },
      { id: 'n1', type: 'nbr', text: 'Cutting operators stand idle part of the shift' }, { id: 't1', type: 'injection', text: 'Use cutting slack for maintenance and cross-training' }],
      edges: [{ from: 'i1', to: 'm1' }, { from: 'i2', to: 'm1' }, { from: 'm1', to: 'm2' }, { from: 'm2', to: 'd1' }, { from: 'm1', to: 'd3' }, { from: 'd1', to: 'd2' }, { from: 'i1', to: 'n1' }, { from: 't1', to: 'n1' }] },
    prt: { kind: 'prt', name: 'Example: run the plant on Drum-Buffer-Rope', nodes: [
      { id: 'g', type: 'goal', text: 'All releases are paced by the weld schedule within three months' },
      { id: 'o1', type: 'obstacle', text: 'Supervisors are measured on their own utilization' }, { id: 'o2', type: 'obstacle', text: 'The ERP releases work orders automatically' }, { id: 'o3', type: 'obstacle', text: 'Nobody knows the real weld capacity' },
      { id: 'io1', type: 'io', text: 'New area measures agreed with the plant manager' }, { id: 'io2', type: 'io', text: 'Automatic release switched off and a release desk set up' }, { id: 'io3', type: 'io', text: 'Weld capacity measured over four weeks' }],
      edges: [{ from: 'o1', to: 'io1' }, { from: 'o2', to: 'io2' }, { from: 'o3', to: 'io3' }, { from: 'io3', to: 'io2' }, { from: 'io1', to: 'g' }, { from: 'io2', to: 'g' }] },
    tt: { kind: 'tt', name: 'Example: set up the release desk', nodes: [
      { id: 'n1', type: 'need', text: 'Planners need one place where release is decided' }, { id: 'a1', type: 'action', text: 'Name a release planner and give them the weld schedule' }, { id: 'e1', type: 'effect', text: 'One person releases work against the schedule' },
      { id: 'a2', type: 'action', text: 'Switch off automatic release in the ERP for the cell' }, { id: 'e2', type: 'effect', text: 'No work reaches the floor without the planner' }, { id: 'd1', type: 'de', text: 'Release is paced by the weld cells' }],
      edges: [{ from: 'n1', to: 'a1' }, { from: 'a1', to: 'e1' }, { from: 'e1', to: 'a2' }, { from: 'a2', to: 'e2' }, { from: 'e2', to: 'd1' }] },
    ec: { kind: 'ec', name: 'Example: big batches or small batches at Forming', nodes: [
      { id: 'A', type: 'obj', text: 'Run the steel cell profitably' }, { id: 'B', type: 'needA', text: 'Keep the cost of each part low' }, { id: 'C', type: 'needB', text: 'Deliver what customers ordered on time' }, { id: 'D', type: 'wantA', text: 'Run large batches at Forming' }, { id: 'E', type: 'wantB', text: 'Run small batches at Forming' }], edges: [],
      assumptions: [{ arrow: 'B-D', text: 'Every changeover at Forming costs money we would otherwise save' }, { arrow: 'C-E', text: 'Small batches are the only way to keep lead time short' }, { arrow: 'A-B', text: 'Unit cost drives the profit of the cell' }, { arrow: 'A-C', text: 'Late customers move their orders elsewhere' }, { arrow: 'D-E', text: 'Forming has no time to spare for more changeovers' }],
      injection: 'Forming is not the constraint, so its spare time can pay for more changeovers at no cost to throughput' }
  };

  /* ---------- layout: layers from the bottom, by longest path from the sources ---------- */
  TP.layout = function (d) {
    var n = d.nodes, e = d.edges.filter(function (x) { return find(d, x.from) && find(d, x.to) && x.from !== x.to; }), lvl = {}, guard = 0;
    n.forEach(function (x) { lvl[x.id] = 0; }); var changed = true;
    while (changed && guard++ < n.length + 2) { changed = false; e.forEach(function (x) { if (lvl[x.to] < lvl[x.from] + 1 && lvl[x.from] + 1 <= n.length) { lvl[x.to] = lvl[x.from] + 1; changed = true; } }); }
    var rows = {}, maxL = 0; n.forEach(function (x) { var l = lvl[x.id]; maxL = Math.max(maxL, l); (rows[l] = rows[l] || []).push(x); });
    var pos = {}, BW = 170, GAP = 26, RH = 112, W = 0;
    for (var l = 0; l <= maxL; l++) { var r = rows[l] || []; if (l > 0) r.sort(function (a, b) { return bary(a) - bary(b); }); r.forEach(function (x, i) { pos[x.id] = { x: 20 + i * (BW + GAP), y: 20 + (maxL - l) * RH, w: BW, h: 70 }; }); W = Math.max(W, 20 + r.length * (BW + GAP)); }
    function bary(x) { var p = e.filter(function (y) { return y.to === x.id && pos[y.from]; }).map(function (y) { return pos[y.from].x; }); return p.length ? p.reduce(function (a, b) { return a + b; }, 0) / p.length : 0; }
    /* centre short rows */ for (var l2 = 0; l2 <= maxL; l2++) { var rr = rows[l2] || [], rw = rr.length * (BW + GAP), off = (W - rw) / 2; rr.forEach(function (x) { pos[x.id].x += off; }); }
    return { pos: pos, w: Math.max(W + 10, 600), h: 40 + (maxL + 1) * RH, edges: e };
  };
  function find(d, id) { for (var i = 0; i < d.nodes.length; i++) if (d.nodes[i].id === id) return d.nodes[i]; return null; }
  TP.find = find;
  function colorOf(kind, type) { var t = (KINDS[kind].types.filter(function (x) { return x[0] === type; })[0]); return t ? t[2] : '#8A9AA0'; }
  function labelOf(kind, type) { var t = (KINDS[kind].types.filter(function (x) { return x[0] === type; })[0]); return t ? t[1] : type; }
  TP.labelOf = labelOf;
  /* ---------- drawing ---------- */
  TP.svg = function (d, sel) {
    if (d.kind === 'ec') return ecSvg(d);
    var L = TP.layout(d), b = '<defs><marker id="tpah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" fill="#B5ADA3"/></marker></defs>';
    var andGroups = {};
    L.edges.forEach(function (x) { var a = L.pos[x.from], c = L.pos[x.to]; if (!a || !c) return; var x1 = a.x + a.w / 2, y1 = a.y, x2 = c.x + c.w / 2, y2 = c.y + c.h; b += '<line x1="' + x1 + '" y1="' + y1 + '" x2="' + x2 + '" y2="' + (y2 + 2) + '" stroke="#B5ADA3" stroke-width="1.6" marker-end="url(#tpah)"/>'; if (x.and) (andGroups[x.to] = andGroups[x.to] || []).push([x1, y1, x2, y2]); });
    Object.keys(andGroups).forEach(function (k) { var gq = andGroups[k]; if (gq.length < 2) return; var pts = gq.map(function (s) { var t = 0.72; return [s[0] + (s[2] - s[0]) * t, s[1] + (s[3] - s[1]) * t]; }); var xs = pts.map(function (p) { return p[0]; }), ys = pts.map(function (p) { return p[1]; }), cx = (Math.min.apply(null, xs) + Math.max.apply(null, xs)) / 2, cy = ys.reduce(function (a, v) { return a + v; }, 0) / ys.length, rx = (Math.max.apply(null, xs) - Math.min.apply(null, xs)) / 2 + 14; b += '<ellipse cx="' + cx + '" cy="' + cy + '" rx="' + rx + '" ry="9" fill="none" stroke="#E0C786" stroke-width="1.8"/><text x="' + (cx + rx + 4) + '" y="' + (cy + 4) + '" fill="#E0C786" font-size="10">AND</text>'; });
    d.nodes.forEach(function (x, i) { var p = L.pos[x.id], c = colorOf(d.kind, x.type); b += '<g class="tp-node' + (sel === x.id ? ' sel' : '') + '" data-node="' + esc(x.id) + '"><rect x="' + p.x + '" y="' + p.y + '" width="' + p.w + '" height="' + p.h + '" rx="' + (x.type === 'ude' || x.type === 'nbr' ? 22 : 6) + '" fill="#221F1C" stroke="' + c + '" stroke-width="2"/><text x="' + (p.x + 8) + '" y="' + (p.y + 13) + '" fill="' + c + '" font-size="9.5">' + esc(String(i + 1) + ' \u00b7 ' + labelOf(d.kind, x.type)) + '</text>' + V.multi(p.x + p.w / 2, p.y + 31, x.text || '(empty)', 27, { size: 10.5 }) + '</g>'; });
    return '<svg class="jd-svg" viewBox="0 0 ' + L.w + ' ' + L.h + '" width="' + L.w + '" role="img" xmlns="http://www.w3.org/2000/svg"><title>' + esc(KINDS[d.kind].title + ': ' + (d.name || '')) + '</title><desc>' + esc(TP.statements(d).join(' ')) + '</desc><rect x="0" y="0" width="' + L.w + '" height="' + L.h + '" fill="#1B1917"/>' + b + '</svg>';
  };
  function ecSvg(d) {
    var get = function (t) { var x = d.nodes.filter(function (y) { return y.type === t; })[0]; return x ? x.text : ''; };
    var s = V.figs.ec({ A: get('obj'), B: get('needA'), C: get('needB'), D: get('wantA'), E: get('wantB') });
    var ass = (d.assumptions || []).filter(function (a) { return a.text; }); if (ass.length || d.injection) s += '<div class="jd-sub"><b>Assumptions:</b> ' + ass.map(function (a) { return esc(a.arrow + ': ' + a.text); }).join(' / ') + (d.injection ? '<br><b>Injection:</b> ' + esc(d.injection) : '') + '</div>';
    return s;
  }
  TP.example = function (k) { return '<div class="tp-canvas">' + TP.svg(EX[k]) + '</div>'; };
  /* if-then statements for screen readers, Markdown export and checking */
  TP.statements = function (d) {
    if (d.kind === 'ec') { var get = function (t) { var x = d.nodes.filter(function (y) { return y.type === t; })[0]; return x ? x.text : '...'; }; return ['In order to ' + get('obj') + ', we must ' + get('needA') + '.', 'In order to ' + get('obj') + ', we must ' + get('needB') + '.', 'In order to ' + get('needA') + ', we must ' + get('wantA') + '.', 'In order to ' + get('needB') + ', we must ' + get('wantB') + '.', get('wantA') + ' conflicts with ' + get('wantB') + '.']; }
    var out = []; d.nodes.forEach(function (n) { var ins = d.edges.filter(function (e) { return e.to === n.id; }); if (!ins.length) return; var ands = ins.filter(function (e) { return e.and; }), ors = ins.filter(function (e) { return !e.and; }); var t = function (id) { var x = find(d, id); return x ? x.text : id; };
      if (ands.length > 1) out.push('If ' + ands.map(function (e) { return t(e.from); }).join(' AND ') + ', then ' + n.text + '.'); else if (ands.length === 1) ors.push(ands[0]);
      ors.forEach(function (e) { out.push((d.kind === 'tt' || d.kind === 'prt' ? 'From "' + t(e.from) + '" to "' + n.text + '".' : 'If ' + t(e.from) + ', then ' + n.text + '.')); }); });
    return out;
  };
  TP.checks = function (d) { return C.treeChecks(d.kind, d); };
  TP.toMarkdown = function (d) { var k = KINDS[d.kind], out = ['# ' + (d.name || k.title), '_' + k.title + '. Saved ' + new Date(d.updated || Date.now()).toISOString().slice(0, 10) + '. Learner-entered content._', '', '## Boxes']; d.nodes.forEach(function (n, i) { out.push((i + 1) + '. [' + labelOf(d.kind, n.type) + '] ' + n.text); }); out.push('', '## Logic'); TP.statements(d).forEach(function (s) { out.push('- ' + s); }); if (d.kind === 'ec') { out.push('', '## Assumptions'); (d.assumptions || []).forEach(function (a) { out.push('- ' + a.arrow + ': ' + a.text); }); out.push('', '## Injection', d.injection || ''); } out.push('', '## Logic checks'); TP.checks(d).forEach(function (c) { out.push('- [' + (c.ok ? 'x' : ' ') + '] ' + c.label); }); return out.join('\n'); };
  /* storage */
  function load() { try { return JSON.parse(g.localStorage.getItem(KEY)) || { docs: [] }; } catch (e) { return { docs: [] }; } }
  function save(o) { try { g.localStorage.setItem(KEY, JSON.stringify(o)); return true; } catch (e) { return false; } }
  TP.list = function () { return load().docs; };
  TP.save = function (doc) { var o = load(), i = -1; o.docs.forEach(function (d, k) { if (d.id === doc.id) i = k; }); doc.updated = Date.now(); if (i >= 0) o.docs[i] = doc; else o.docs.push(doc); return save(o); };
  TP.remove = function (id) { var o = load(); o.docs = o.docs.filter(function (d) { return d.id !== id; }); return save(o); };
  TP.blank = function (kind) { var d = { id: 'tp' + Date.now().toString(36) + Math.floor(Math.random() * 1e4).toString(36), kind: kind, name: KINDS[kind].title, nodes: [], edges: [], assumptions: [], injection: '' }; if (kind === 'ec') d.nodes = KINDS.ec.types.map(function (t, i) { return { id: 'ABCDE'[i], type: t[0], text: '' }; }); return d; };
  TP.validate = function (d) { /* imported JSON must have this shape */ if (!d || !KINDS[d.kind] || !Array.isArray(d.nodes) || !Array.isArray(d.edges)) return false; return d.nodes.every(function (n) { return n && typeof n.id === 'string' && typeof n.text === 'string'; }) && d.edges.every(function (e) { return e && typeof e.from === 'string' && typeof e.to === 'string'; }); };

  /* ---------- the studio ---------- */
  TP.studio = function (host, opt) {
    opt = opt || {}; var h = JD.ui.h, cur = null, sel = null, u = JD.ui.uid('tp');
    function dl(name, mime, data) { try { var bl = new g.Blob([data], { type: mime }), a = g.document.createElement('a'); a.href = g.URL.createObjectURL(bl); a.download = name; g.document.body.appendChild(a); a.click(); setTimeout(function () { a.remove(); g.URL.revokeObjectURL(a.href); }, 500); } catch (e) {} }
    function home() {
      sel = null; cur = null; host.innerHTML = ''; var kinds = opt.kinds || ['crt', 'ec', 'frt', 'prt', 'tt'];
      host.appendChild(h('p', null, 'Build any of the five Thinking Process diagrams. Start blank or from a worked example. Everything is saved in this browser and can be exported as JSON (to reload later), SVG (the drawing), Markdown (the logic as sentences) or printed.'));
      var nb = h('div', { class: 'jd-row' }); kinds.forEach(function (k) { var b = h('button', { type: 'button', class: 'jd-btn solid' }, 'New ' + KINDS[k].title); b.onclick = function () { open(TP.blank(k)); }; nb.appendChild(b); var b2 = h('button', { type: 'button', class: 'jd-btn' }, 'Start from the ' + KINDS[k].title.toLowerCase() + ' example'); b2.onclick = function () { var d = JSON.parse(JSON.stringify(EX[k])); d.id = TP.blank(k).id; open(d); }; nb.appendChild(b2); }); host.appendChild(nb);
      var imp = h('div', { class: 'cx-f' }, '<label for="' + u + 'im">Import a diagram saved as JSON</label><input id="' + u + 'im" type="file" accept="application/json,.json">'); host.appendChild(imp);
      var msg = h('p', { class: 'jd-sub', role: 'status', 'aria-live': 'polite' }); host.appendChild(msg);
      imp.querySelector('input').onchange = function () { var f = this.files && this.files[0]; if (!f) return; var r = new g.FileReader(); r.onload = function () { try { var d = JSON.parse(r.result); if (!TP.validate(d)) throw new Error('not a diagram'); d.id = TP.blank(d.kind).id; open(d); } catch (e) { msg.textContent = 'That file is not a diagram saved by this studio.'; } }; r.readAsText(f); };
      var docs = TP.list().filter(function (d) { return kinds.indexOf(d.kind) >= 0; }), list = h('ul', { class: 'jk-doclist' }); docs.forEach(function (d) { var li = h('li', null, '<button type="button" class="jd-link" data-o="' + d.id + '">' + esc(d.name) + '</button> <small>' + esc(KINDS[d.kind].title) + ', ' + new Date(d.updated).toISOString().slice(0, 10) + '</small> <button type="button" class="jd-btn" data-d="' + d.id + '" aria-label="Delete ' + esc(d.name) + '">Delete</button>'); list.appendChild(li); }); if (!docs.length) list.appendChild(h('li', { class: 'jd-sub' }, 'No saved diagrams yet.'));
      host.appendChild(h('h3', { class: 'jd-h2' }, 'Saved diagrams')); host.appendChild(list);
      list.querySelectorAll('[data-o]').forEach(function (b) { b.onclick = function () { open(JSON.parse(JSON.stringify(TP.list().filter(function (d) { return d.id === b.getAttribute('data-o'); })[0]))); }; });
      list.querySelectorAll('[data-d]').forEach(function (b) { b.onclick = function () { if (!g.confirm || g.confirm('Delete this diagram?')) { TP.remove(b.getAttribute('data-d')); home(); } }; });
    }
    function open(d) { cur = d; sel = null; draw(); }
    function newId() { var i = cur.nodes.length + 1; while (find(cur, 'n' + i)) i++; return 'n' + i; }
    function draw() {
      var d = cur, K = KINDS[d.kind]; host.innerHTML = '';
      host.appendChild(h('p', null, '<button type="button" class="jd-link" id="' + u + 'bk">\u2190 All diagrams</button>'));
      host.querySelector('#' + u + 'bk').onclick = home;
      host.appendChild(h('h3', { class: 'jd-h2' }, esc(K.title))); host.appendChild(h('p', { class: 'jd-sub' }, esc(K.read)));
      var nm = h('div', { class: 'cx-f' }, '<label for="' + u + 'nm">Diagram name</label><input id="' + u + 'nm" type="text" value="' + esc(d.name) + '">'); host.appendChild(nm); nm.querySelector('input').oninput = function () { d.name = this.value || K.title; };
      var wrap = h('div', { class: 'tp-wrap' }); host.appendChild(wrap);
      var cv = h('div', { class: 'tp-canvas fig', 'aria-hidden': 'false' }); wrap.appendChild(cv); cv.innerHTML = TP.svg(d, sel);
      cv.onclick = function (e) { var gN = e.target.closest && e.target.closest('[data-node]'); if (gN) { sel = gN.getAttribute('data-node'); draw(); } };
      var form = h('div', { class: 'tp-form' }); wrap.appendChild(form);
      if (d.kind === 'ec') {
        form.innerHTML = K.types.map(function (t, i) { var n = d.nodes.filter(function (x) { return x.type === t[0]; })[0]; return '<div class="cx-f"><label for="' + u + 'e' + i + '">' + esc(t[1]) + '</label><input id="' + u + 'e' + i + '" type="text" data-ty="' + t[0] + '" value="' + esc(n ? n.text : '') + '"></div>'; }).join('') +
          '<p class="jk-lab">Assumptions under the arrows</p>' + (d.assumptions || []).map(function (a, i) { return '<div class="cx-f"><label for="' + u + 'as' + i + '">Arrow</label><select id="' + u + 'as' + i + '" data-ai="' + i + '" data-k="arrow">' + ['A-B', 'A-C', 'B-D', "C-D'", "D-D'"].map(function (x) { return '<option' + (a.arrow === x ? ' selected' : '') + '>' + x + '</option>'; }).join('') + '</select><label for="' + u + 'at' + i + '">Because ...</label><input id="' + u + 'at' + i + '" type="text" data-ai="' + i + '" data-k="text" value="' + esc(a.text) + '"><button type="button" class="jd-btn" data-arm="' + i + '">Remove</button></div>'; }).join('') + '<button type="button" class="jd-btn" id="' + u + 'aadd">Add an assumption</button>' +
          '<div class="cx-f"><label for="' + u + 'inj">Injection</label><textarea id="' + u + 'inj" rows="3">' + esc(d.injection || '') + '</textarea></div>';
        form.querySelectorAll('[data-ty]').forEach(function (el) { el.oninput = function () { d.nodes.filter(function (x) { return x.type === el.getAttribute('data-ty'); })[0].text = el.value; refresh(); }; });
        form.querySelectorAll('[data-ai]').forEach(function (el) { var f = function () { d.assumptions[+el.getAttribute('data-ai')][el.getAttribute('data-k')] = el.value; refresh(); }; el.oninput = f; el.onchange = f; });
        form.querySelectorAll('[data-arm]').forEach(function (b) { b.onclick = function () { d.assumptions.splice(+b.getAttribute('data-arm'), 1); draw(); }; });
        form.querySelector('#' + u + 'aadd').onclick = function () { (d.assumptions = d.assumptions || []).push({ arrow: 'B-D', text: '' }); draw(); };
        form.querySelector('#' + u + 'inj').oninput = function () { d.injection = this.value; refresh(); };
      } else {
        var opts = K.types.map(function (t) { return '<option value="' + t[0] + '">' + esc(t[1]) + '</option>'; }).join(''), nodeOpts = d.nodes.map(function (n, i) { return '<option value="' + esc(n.id) + '">' + (i + 1) + ' ' + esc((n.text || '').slice(0, 40)) + '</option>'; }).join('');
        var sn = sel && find(d, sel);
        form.innerHTML = '<fieldset class="jd-fs"><legend>Add a box</legend><div class="cx-f"><label for="' + u + 'ty">Type</label><select id="' + u + 'ty">' + opts + '</select></div><div class="cx-f"><label for="' + u + 'tx">Statement (a full sentence)</label><textarea id="' + u + 'tx" rows="2"></textarea></div><button type="button" class="jd-btn solid" id="' + u + 'add">Add box</button></fieldset>' +
          '<fieldset class="jd-fs"><legend>Edit a box</legend><div class="cx-f"><label for="' + u + 'sl">Box</label><select id="' + u + 'sl"><option value="">Choose a box</option>' + nodeOpts + '</select></div>' + (sn ? '<div class="cx-f"><label for="' + u + 'ety">Type</label><select id="' + u + 'ety">' + K.types.map(function (t) { return '<option value="' + t[0] + '"' + (t[0] === sn.type ? ' selected' : '') + '>' + esc(t[1]) + '</option>'; }).join('') + '</select></div><div class="cx-f"><label for="' + u + 'etx">Statement</label><textarea id="' + u + 'etx" rows="2">' + esc(sn.text) + '</textarea></div><button type="button" class="jd-btn" id="' + u + 'del">Delete this box</button>' : '') + '</fieldset>' +
          '<fieldset class="jd-fs"><legend>Connect two boxes</legend><div class="cx-f"><label for="' + u + 'fr">From (cause, or earlier step)</label><select id="' + u + 'fr">' + nodeOpts + '</select></div><div class="cx-f"><label for="' + u + 'to">To (effect, or later step)</label><select id="' + u + 'to">' + nodeOpts + '</select></div><label class="jd-rd"><input type="checkbox" id="' + u + 'and"> This cause is needed together with another (AND)</label><button type="button" class="jd-btn solid" id="' + u + 'con">Add arrow</button><p class="jd-err" id="' + u + 'cerr" role="alert"></p></fieldset>' +
          '<p class="jk-lab">Arrows</p><ul class="tp-list">' + (d.edges.length ? d.edges.map(function (e, i) { var a = find(d, e.from), b = find(d, e.to), ia = d.nodes.indexOf(a) + 1, ib = d.nodes.indexOf(b) + 1; return '<li><span>' + ia + ' \u2192 ' + ib + (e.and ? ' (AND)' : '') + '</span><button type="button" class="jd-btn" data-erm="' + i + '" aria-label="Remove arrow from ' + ia + ' to ' + ib + '">Remove</button></li>'; }).join('') : '<li class="jd-sub">No arrows yet.</li>') + '</ul>';
        var $ = function (s) { return form.querySelector('#' + u + s); };
        $('add').onclick = function () { var t = $('tx').value.trim(); if (!t) { $('tx').focus(); return; } var id = newId(); d.nodes.push({ id: id, type: $('ty').value, text: t }); sel = id; draw(); };
        $('sl').value = sel || ''; $('sl').onchange = function () { sel = this.value || null; draw(); };
        if (sn) { $('ety').onchange = function () { sn.type = this.value; refresh(); }; $('etx').oninput = function () { sn.text = this.value; refresh(); }; $('del').onclick = function () { d.nodes = d.nodes.filter(function (x) { return x.id !== sn.id; }); d.edges = d.edges.filter(function (x) { return x.from !== sn.id && x.to !== sn.id; }); sel = null; draw(); }; }
        if (d.nodes.length > 1) $('to').selectedIndex = 1;
        $('con').onclick = function () { var f = $('fr').value, t = $('to').value, er = $('cerr'); if (!f || !t) { er.textContent = 'Add at least two boxes first.'; return; } if (f === t) { er.textContent = 'An arrow needs two different boxes.'; return; } if (d.edges.some(function (e) { return e.from === f && e.to === t; })) { er.textContent = 'That arrow already exists.'; return; } d.edges.push({ from: f, to: t, and: $('and').checked }); draw(); };
        form.querySelectorAll('[data-erm]').forEach(function (b) { b.onclick = function () { d.edges.splice(+b.getAttribute('data-erm'), 1); draw(); }; });
      }
      var chk = h('section', { class: 'jd-box', 'aria-live': 'polite' }); host.appendChild(chk);
      var st = h('details', { class: 'jd-vars' }, '<summary>The diagram as sentences (for screen readers and for checking the logic aloud)</summary><ol id="' + u + 'st"></ol>'); host.appendChild(st);
      host.appendChild(h('details', { class: 'jd-vars' }, '<summary>Categories of Legitimate Reservation: questions to test each arrow</summary><ul>' + TP.CLR.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul><p class="jd-sub">The automatic checks look at structure only. These questions test whether the logic is true, and need a person who knows the process.</p>'));
      var bar = h('div', { class: 'jd-row' }, '<button type="button" class="jd-btn solid" data-x="save">Save</button><button type="button" class="jd-btn" data-x="json">Export JSON</button><button type="button" class="jd-btn" data-x="svg">Export SVG</button><button type="button" class="jd-btn" data-x="md">Export Markdown</button><button type="button" class="jd-btn" data-x="print">Print</button><span class="jd-sub" role="status" aria-live="polite" data-x="msg"></span>'); host.appendChild(bar);
      bar.querySelectorAll('[data-x]').forEach(function (b) { b.onclick = function () { var k = b.getAttribute('data-x'), m = bar.querySelector('[data-x=msg]'), fn = (d.name || 'diagram').replace(/\W+/g, '-'); if (k === 'save') { var ok = TP.save(d); m.textContent = ok ? 'Saved in this browser at ' + new Date().toLocaleTimeString() + '.' : 'Could not save: this browser is blocking local storage. Export instead.'; if (ok && opt.onSave) opt.onSave(d); } else if (k === 'json') dl(fn + '.json', 'application/json', JSON.stringify(d, null, 2)); else if (k === 'svg') { var s = TP.svg(d); if (d.kind === 'ec') s = s.replace(/<div[\s\S]*$/, ''); dl(fn + '.svg', 'image/svg+xml', s.replace('<svg ', '<svg xmlns:xlink="http://www.w3.org/1999/xlink" ')); } else if (k === 'md') dl(fn + '.md', 'text/markdown', TP.toMarkdown(d)); else if (k === 'print') g.print(); }; });
      function refresh() { cv.innerHTML = TP.svg(d, sel); var cs = TP.checks(d), ok = cs.filter(function (c) { return c.ok; }).length; chk.innerHTML = '<h4>Logic checks: ' + ok + ' of ' + cs.length + '</h4><ul class="tp-checks">' + cs.map(function (c) { return '<li class="' + (c.ok ? 'ok' : 'bad') + '">' + esc(c.label) + (c.ok || !c.detail ? '' : ' <span class="jd-sub">' + esc(c.detail) + '</span>') + '</li>'; }).join('') + '</ul>'; host.querySelector('#' + u + 'st').innerHTML = TP.statements(d).map(function (s) { return '<li>' + esc(s) + '</li>'; }).join(''); if (opt.onChange) opt.onChange(d, cs); }
      refresh();
    }
    if (opt.open) open(opt.open); else home();
    return { open: open, home: home, current: function () { return cur; } };
  };
})(typeof window !== 'undefined' ? window : globalThis);
