/* The 3D cell tab of the standard work studio: guess which operator sets the cycle, watch one cycle, change one thing, watch it again and compare.
   Every number comes from JD.sw.analyze (the same timeline as the other tabs). Illustrative teaching data only. */
(function (g) {
  var JD = g.JD = g.JD || {}, S = JD.sw, V = JD.viz, C = JD.calc, esc = V.esc, D = JD.swData;
  var f2 = function (x) { return isFinite(x) ? C.round(x, 2).toFixed(2) : '-'; };
  var SPEEDS = [['Slow (about 30 s a cycle)', 30], ['Normal (about 15 s)', 15], ['Fast (about 6 s)', 6]];
  function opt(list, cur) { return list.map(function (v) { return '<option value="' + esc(v[0]) + '"' + (String(v[0]) === String(cur) ? ' selected' : '') + '>' + esc(v[1]) + '</option>'; }).join(''); }
  /* what-if: move the last movable element from the constraint operator to the operator with the most room; picks the move that gives the shortest cell cycle */
  function rebalance(p, an) {
    var hi = an.ops.slice().sort(function (a, b) { return b.cycle - a.cycle; })[0], best = null;
    p.ops.forEach(function (o) { if (o === hi.name) return; p.els.forEach(function (e, i) {
      if (e.op !== hi.name || e.type === 'auto' || e.type === 'wait' || e.type === 'walk' || e.after || p.els.some(function (x) { return x.after === e.id; })) return;
      var q = S.clone(p); q.els[i].op = o; var a = S.analyze(q); if (a.ok && (!best || a.cell < best.an.cell - 1e-9)) best = { p: q, an: a, name: e.name, to: o };
    }); });
    return best && best.an.cell < an.cell - 1e-9 ? best : null;
  }
  S.cell3dFixes = function (st, an) {
    var L = []; if (st.key && D[st.key] && D[st.key].future) L.push(['future', 'Use the improved standard work for this process']);
    L.push(['rebalance', 'Move one element from the longest operator to the lightest']); L.push(['nowait', 'Take out the waiting elements (a what-if, not a method)']); return L;
  };
  S.cell3dApply = function (st, fix) {
    var p = S.clone(st.p), an = S.analyze(p);
    if (fix === 'future' && st.key && D[st.key]) { var q = D.get(st.key, 'future'); q.demand = p.demand; q.avail = p.avail; return { p: q, note: 'the improved standard work loaded from the dataset' }; }
    if (fix === 'nowait') { p.els = p.els.filter(function (e) { return e.type !== 'wait'; }); p.els.forEach(function (e) { if (e.after && !p.els.some(function (x) { return x.id === e.after; })) e.after = ''; }); return { p: p, note: 'the explicit waiting elements removed' }; }
    var r = rebalance(p, an); return r ? { p: r.p, note: '"' + r.name + '" moved to ' + r.to } : { p: p, note: 'no single move helps in this process (nothing changed)' };
  };
  S.cell3d = function (host, api) {
    var st = api.state(), ui = st.f3 = st.f3 || {}, sig = JSON.stringify(st.p);
    if (ui.sig !== sig) { ui.sig = sig; ui.guess = ''; ui.A = null; ui.B = null; ui.fix = 'rebalance'; ui.speed = 15; ui.which = 'A'; }
    var A0 = S.analyze(st.p);
    if (!A0.ok) { host.innerHTML = '<p class="fs-err">Fix the errors on the Process tab first.</p>'; return; }
    var view = null, raf = 0, lastT = 0, tm = 0, playing = false, cur = null, failed = false, fixes = S.cell3dFixes(st, A0); if (!ui.fix || !fixes.some(function (x) { return x[0] === ui.fix; })) ui.fix = fixes[0][0];
    host.innerHTML = '<section class="jd-box sw-f3"><h4>3D cell</h4><p class="jd-sub sw-f3-q"></p><div class="sw-f3-chart" role="group" aria-label="Time chart of one cycle: one row per operator"></div><div class="sw-f3-view"></div>' +
      '<div class="sw-f3-row" role="group" aria-label="Camera"><button type="button" class="jd-btn" data-c="overview">Overview</button><button type="button" class="jd-btn" data-c="operator">First operator</button><button type="button" class="jd-btn" data-c="top">Top</button><button type="button" class="jd-btn" data-n="l" aria-label="Rotate left">\u21b6</button><button type="button" class="jd-btn" data-n="r" aria-label="Rotate right">\u21b7</button></div>' +
      '<div class="sw-f3-row"><label>Your guess: which operator sets the cell cycle? <select data-s="guess"><option value="">choose an operator</option>' + opt(st.p.ops.map(function (o) { return [o, o]; }), ui.guess) + '</select></label></div>' +
      '<div class="sw-f3-row"><button type="button" class="jd-btn solid sw-f3-run" data-a="runA">Watch one cycle</button><label>Speed <select data-s="speed">' + opt(SPEEDS.map(function (s) { return [s[1], s[0]]; }), ui.speed) + '</select></label></div>' +
      '<div class="sw-f3-fix" hidden><div class="sw-f3-row"><label>Now change one thing: <select data-s="fix">' + opt(fixes, ui.fix) + '</select></label><button type="button" class="jd-btn solid" data-a="runB">Watch it again with the change</button></div></div>' +
      '<p class="sw-f3-fb" role="status" aria-live="polite"></p><div class="sw-f3-res"></div><div class="sw-f3-keep" hidden><button type="button" class="jd-btn" data-a="keep">Keep the changed process in the studio</button></div>' +
      '<p class="jd-sub">Each operator walks between stations and works, inspects or waits when the timeline says. A green lamp on a machine means its automatic element is running. The time chart above the scene shows every operator\'s cycle: the white line is the clock and the dashed orange line is takt.</p></section>';
    var root = host.querySelector('.sw-f3'); function $(q) { return root.querySelector(q); }

    var TCOL = { manual: '#4aa3ff', auto: '#7a8a99', walk: '#ffb000', wait: '#ff3b2f', inspect: '#a06ad8', handling: '#2d8f9f' }, TNAME = { manual: 'Manual work', auto: 'Machine running', walk: 'Walking', wait: 'Waiting', inspect: 'Inspection', handling: 'Material handling' };
    var chartSpan = 1;
    function chart(an, p) {
      var el = $('.sw-f3-chart'); if (!an || !an.ok) { el.innerHTML = ''; return; }
      var span = Math.max(an.takt, an.cell) * 1.06, step = span <= 3 ? 0.25 : span <= 6 ? 0.5 : span <= 14 ? 1 : span <= 40 ? 2 : span <= 100 ? 5 : 10; chartSpan = span;
      var pc = function (t) { return (t / span * 100).toFixed(3) + '%'; }, h = '<div class="sw-ch-legend">' + Object.keys(TCOL).map(function (k) { return '<span><i style="background:' + TCOL[k] + '"></i>' + TNAME[k] + '</span>'; }).join('') + '<span class="sw-ch-note">Hover a block for its name and minutes. The thin grey strip under a row is a machine running on its own.</span></div>';
      h += '<div class="sw-ch-body"><div class="sw-ch-plot">';
      an.ops.forEach(function (o) {
        var main = o.segs.filter(function (s) { return s.type !== 'auto'; }), auto = o.segs.filter(function (s) { return s.type === 'auto'; });
        h += '<div class="sw-ch-row"><div class="sw-ch-name"><b>' + esc(o.name) + '</b><span>cycle ' + f2(o.cycle) + ' min' + (o.over ? ' (over takt)' : '') + '</span></div><div class="sw-ch-lanes"><div class="sw-ch-lane">';
        main.forEach(function (s) { var w = s.end - s.start, imp = s.implied || String(s.id).charAt(0) === '~', nm = imp ? 'Waiting (implied)' : s.name, wpx = w / span; var txt = wpx > 0.11 ? '<em>' + esc(nm.length > 26 ? nm.slice(0, 25) + '\u2026' : nm) + '</em><u>' + f2(w) + '</u>' : wpx > 0.045 ? '<u>' + f2(w) + '</u>' : '';
          h += '<div class="sw-ch-blk" style="left:' + pc(s.start) + ';width:' + pc(w) + ';background:' + TCOL[s.type] + '" title="' + esc(nm + ': ' + f2(w) + ' min (' + f2(s.start) + ' to ' + f2(s.end) + '), ' + TNAME[s.type]) + '">' + txt + '</div>'; });
        h += '</div><div class="sw-ch-lane sw-ch-auto">'; auto.forEach(function (s) { h += '<div class="sw-ch-blk" style="left:' + pc(s.start) + ';width:' + pc(s.end - s.start) + ';background:' + TCOL.auto + '" title="' + esc(s.name + ': ' + f2(s.end - s.start) + ' min, machine running') + '"></div>'; });
        h += '</div></div></div>'; });
      h += '<div class="sw-ch-axis">'; for (var t = 0; t <= span + 1e-9; t += step) h += '<span style="left:' + pc(t) + '">' + (Math.round(t * 100) / 100) + '</span>'; h += '<b>minutes</b></div>';
      h += '<div class="sw-ch-ov"><div class="sw-ch-line sw-ch-takt" style="left:' + pc(an.takt) + '"><span>Takt ' + f2(an.takt) + ' min</span></div><div class="sw-ch-line sw-ch-now" style="left:0%"><span>Now 0.00</span></div></div>';
      el.innerHTML = h + '</div></div>';
    }
    function chartNow(m) { var ln = root.querySelector('.sw-ch-now'); if (!ln) return; ln.style.left = (Math.min(m, chartSpan) / chartSpan * 100).toFixed(3) + '%'; ln.firstChild.textContent = 'Now ' + f2(m); ln.classList.toggle('flip', m / chartSpan > 0.85); }
    function q() { var m = ui.B ? 'Compare the two runs. What changed in the constraint, and what did it cost somewhere else?' : ui.A && ui.A.done ? 'Now change one thing and watch the cell again. What do you expect to happen to the cell cycle?' : 'Before you run it: which operator will take longest per cycle, and will the cell meet takt (' + f2(A0.takt) + ' min)?'; $('.sw-f3-q').textContent = q_(m); }
    function q_(m) { return m; }
    function curAn() { return ui.which === 'B' && ui.B ? ui.B.an : ui.A ? ui.A.an : A0; }
    function show(which) { var r = which === 'B' ? ui.B : (ui.A || { p: st.p, an: A0 }); ui.which = which; cur = r; if (view) view.setProcess(r.p, r.an); chart(r.an, r.p); }
    function mk() {
      if (view || failed || !host.isConnected) return; if (!g.SW3D) { g.addEventListener('sw3d-ready', mk, { once: true }); return; }
      view = g.SW3D.create($('.sw-f3-view'), {}); if (!view) { failed = true; $('.sw-f3-view').hidden = true; root.querySelector('[role=group][aria-label="Camera"]').hidden = true; $('.sw-f3-fb').textContent = '3D is not available in this browser. The results below still use the same model.'; return; }
      view.setProcess(st.p, A0); cur = { p: st.p, an: A0 };
    }
    function frame(ts) { raf = 0; if (!host.isConnected) { if (view) view.dispose(); view = null; return; } var dt = lastT ? Math.min(0.1, (ts - lastT) / 1000) : 0.016; lastT = ts;
      if (playing && cur) { tm += dt * cur.an.cell / ui.speed; if (tm >= cur.an.cell) { tm = cur.an.cell; playing = false; finish(); } }
      chartNow(tm); if (view) { view.at(tm); view.render(dt); } raf = g.requestAnimationFrame(frame); }
    function row(label, a, b, fmt, better) { var d = b ? (b - a) : 0; return '<tr><th scope="row">' + esc(label) + '</th><td>' + fmt(a) + '</td>' + (b == null ? '' : '<td>' + fmt(b) + '</td>') + '</tr>'; }
    function finish() {
      var r = ui.which === 'B' ? ui.B : ui.A; r.done = true; var an = r.an, hi = an.ops.slice().sort(function (a, b) { return b.cycle - a.cycle; })[0], lo = an.ops.slice().sort(function (a, b) { return a.cycle - b.cycle; })[0];
      if (ui.which === 'A') {
        var gs = ui.guess ? (ui.guess === hi.name ? 'You guessed ' + ui.guess + ' and that is right. ' : 'You guessed ' + ui.guess + '; the longest cycle is ' + hi.name + '. ') : 'You did not pick an operator, so there is nothing to compare. ';
        $('.sw-f3-fb').textContent = gs + hi.name + ' takes ' + f2(hi.cycle) + ' min per cycle against a takt of ' + f2(an.takt) + ' min (' + (an.meets ? 'the cell meets takt' : 'the cell misses takt by ' + f2(an.cell - an.takt) + ' min') + '). ' + lo.name + ' finishes at ' + f2(lo.cycle) + ' min and then waits ' + f2(Math.max(0, an.cell - lo.cycle)) + ' min for the cell.';
        $('.sw-f3-fix').hidden = false;
      } else {
        var a = ui.A.an; $('.sw-f3-fb').textContent = 'With ' + ui.B.note + ' the cell cycle goes from ' + f2(a.cell) + ' to ' + f2(an.cell) + ' min and the constraint is now ' + an.constraint + '. Look at who waits now, and at what the change costs in walking, handling or quality checks that the model does not show.'; $('.sw-f3-keep').hidden = false;
      }
      var A = ui.A.an, B = ui.B ? ui.B.an : null, wt = function (x) { return C.sum(x.ops.map(function (o) { return o.waiting; })); };
      var h = '<div class="jd-tablewrap" role="region" tabindex="0" aria-label="Cell results table; scroll horizontally if needed"><table class="jd-table"><caption>Cell results (estimates from the timeline)</caption><thead><tr><th scope="col"></th><th scope="col">Before</th>' + (B ? '<th scope="col">After the change</th>' : '') + '</tr></thead><tbody>';
      h += row('Takt (min)', A.takt, B ? B.takt : null, f2) + row('Cell cycle (min)', A.cell, B ? B.cell : null, f2) + row('Constraint', A.constraint, B ? B.constraint : null, String) + row('Capacity in the available time (units)', A.capacity, B ? B.capacity : null, function (x) { return String(C.round(x, 0)); }) + row('Waiting, all operators (min per cycle)', wt(A), B ? wt(B) : null, f2) + row('Meets takt', A.meets ? 'yes' : 'no', B ? (B.meets ? 'yes' : 'no') : null, String);
      $('.sw-f3-res').innerHTML = h + '</tbody></table></div>'; q();
    }
    function start(which) {
      var r; if (which === 'B') { var ch = S.cell3dApply(st, ui.fix), an = S.analyze(ch.p); if (!an.ok) { $('.sw-f3-fb').textContent = 'That change leaves the process with errors: ' + an.errors[0]; return; } ui.B = { p: ch.p, an: an, note: ch.note, done: false }; $('.sw-f3-keep').hidden = true; }
      else { ui.A = { p: st.p, an: A0, done: false }; ui.B = null; $('.sw-f3-fix').hidden = true; $('.sw-f3-res').innerHTML = ''; $('.sw-f3-keep').hidden = true; }
      show(which); tm = 0; playing = true; $('.sw-f3-fb').textContent = which === 'B' ? 'Running the same cycle with ' + ui.B.note + '.' : 'Running one cycle of the current process.';
    }
    root.addEventListener('click', function (e) { var b = e.target.closest('button'); if (!b) return; var c = b.getAttribute('data-c'), n = b.getAttribute('data-n'), a = b.getAttribute('data-a');
      if (c && view) view.camera(c); else if (n && view) view.nudge(n === 'l' ? 0.25 : -0.25); else if (a === 'runA') start('A'); else if (a === 'runB') start('B'); else if (a === 'keep') api.apply(ui.B.p); });
    root.addEventListener('input', onSet); root.addEventListener('change', onSet);
    function onSet(e) { var k = e.target.getAttribute && e.target.getAttribute('data-s'); if (!k) return; ui[k] = k === 'speed' ? Number(e.target.value) : e.target.value; }
    if (ui.A && ui.A.done) { $('.sw-f3-fix').hidden = false; }
    chart(A0, st.p); mk(); q(); raf = g.requestAnimationFrame(frame);
    host.sw3d = { start: start, state: function () { return ui; }, finish: function () { tm = (cur || { an: A0 }).an.cell; playing = false; finish(); }, at: function (m) { tm = m; } };
  };
})(typeof window !== 'undefined' ? window : globalThis);
