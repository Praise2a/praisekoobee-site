/* Custom lesson blocks: symbol library and the build-a-map exercise with automatic evaluation. */
(function (g) {
  var JD = g.JD = g.JD || {}, M = JD.vm, V = JD.viz, U = JD.ui, D = JD.vmData, E = JD.vmEval, esc = V.esc, h = U.h, uid = U.uid;
  JD.customBlocks = JD.customBlocks || {};
  JD.customBlocks.symlib = function () {
    var u = uid('sy'), root = h('div', { class: 'vm-symlib' }), cur = 'process';
    var groups = {}; M.SYMBOLS.forEach(function (s) { (groups[s.grp] = groups[s.grp] || []).push(s); });
    function draw() {
      var s = M.SYMBOLS.filter(function (x) { return x.id === cur; })[0];
      root.innerHTML = '<div class="vm-symgrid"><div class="vm-symlist" role="group" aria-label="Symbol library">' + Object.keys(groups).map(function (k) { return '<h5>' + esc(k) + '</h5>' + groups[k].map(function (x) { return '<button type="button" class="vm-symbtn" data-s="' + x.id + '" aria-pressed="' + (x.id === cur) + '">' + V.symbolIcon(x.id) + '<span>' + esc(x.name) + '</span></button>'; }).join(''); }).join('') + '</div><div class="vm-symcard" aria-live="polite" tabindex="-1"><div class="vm-symbig">' + V.symbolIcon(cur).replace('width="130" height="96"', 'width="260" height="192"') + '</div><h4>' + esc(s.name) + '</h4><p><b>Meaning.</b> ' + esc(s.meaning) + '</p><p><b>Use it.</b> ' + esc(s.usage) + '</p><p><b>Example.</b> ' + esc(s.example) + '</p><p class="vm-hint"><b>Convention.</b> ' + esc(s.caution) + '</p></div></div>';
      root.querySelectorAll('.vm-symbtn').forEach(function (b) { b.onclick = function () { cur = b.getAttribute('data-s'); draw(); var c = root.querySelector('.vm-symcard'); c && c.focus(); }; });
    }
    draw(); return root;
  };
  var PNAMES = ['ct', 'co', 'up', 'ops', 'batch', 'scrap'];
  JD.customBlocks.mapexercise = function (b) {
    var u = uid('mx'), ref = D.get(b.key, 'current'), A = M.analyze(ref), T = E.truth(ref), root = h('div', { class: 'vm-exercise', 'data-key': b.key }), host = h('div', { class: 'vm-exhost' });
    var rt = M.route(ref), rows = rt.ids.map(function (id) { return M.node(ref, id); });
    var procRows = rows.filter(function (n) { return n.type === 'process'; }).map(function (n) { var p = n.props; return '<tr><td>' + esc(p.name) + '</td><td>' + p.ct + '</td><td>' + (p.co || 0) + '</td><td>' + p.up + '</td><td>' + p.ops + '</td><td>' + p.batch + '</td><td>' + (p.scrap || 0) + '</td></tr>'; }).join('');
    var stock = rows.map(function (n, i) { if (n.type !== 'inventory') return null; return '<li>' + n.props.qty + ' ' + ref.demandUnit + ' between ' + esc(rows[i - 1].props.name) + ' and ' + esc(rows[i + 1].props.name) + '</li>'; }).filter(Boolean).join('');
    var sup = rows[0], cust = rows[rows.length - 1], ctl = M.node(ref, 'ctl'), scheds = ref.links.filter(function (l) { return l.from === 'ctl' && M.node(ref, l.to).type === 'process'; }).map(function (l) { return M.node(ref, l.to).props.name + ' (' + (l.kind === 'einfo' ? 'electronic' : 'manual') + ')'; });
    root.innerHTML = '<div class="jd-flash">ILLUSTRATIVE DATA. Build the current-state map for this stream in the studio below, then check it. The reference map uses the same numbers.</div>' +
      '<div class="vm-dataset"><h4>Dataset: ' + esc(D.title(b.key)) + '</h4><ul><li>Customer: <b>' + esc(cust.props.name) + '</b>, demand <b>' + cust.props.demand + ' ' + ref.demandUnit + ' per day</b>. Available production time: <b>' + ref.avail + ' min per day</b>.</li><li>Supplier: <b>' + esc(sup.props.name) + '</b>' + (sup.props.freq ? ', ' + esc(sup.props.freq) : '') + '.</li><li>Information: orders from the customer reach <b>' + esc(ctl.props.name) + '</b> ' + (ref.links.filter(function (l) { return l.from === cust.id; })[0].kind === 'einfo' ? 'electronically' : 'by manual means') + '; it sends a schedule to: ' + esc(scheds.join(', ')) + '. Supplier orders are ' + (ref.links.filter(function (l) { return l.to === sup.id; })[0].kind === 'einfo' ? 'electronic' : 'manual') + '.</li><li>Every process uses minutes. Cycle time is per station; operators are parallel stations.</li></ul>' +
      '<div class="jd-scroll"><table class="jd-table"><caption>Process data in route order</caption><thead><tr><th>Process</th><th>C/T (min)</th><th>C/O (min)</th><th>Uptime %</th><th>Operators</th><th>Batch</th><th>Scrap %</th></tr></thead><tbody>' + procRows + '</tbody></table></div><p><b>Counted stock</b></p><ul>' + stock + '</ul></div>';
    root.appendChild(host);
    var panel = h('div', { class: 'vm-check' }); root.appendChild(panel);
    function names() { return rows.filter(function (n) { return n.type === 'process'; }).map(function (n) { return n.props.name; }); }
    panel.innerHTML = '<div class="vm-row"><div class="cx-f"><label for="' + u + 'bn">Which process is the bottleneck (lowest effective capacity)?</label><select id="' + u + 'bn"><option value="">Choose</option>' + names().map(function (n) { return '<option>' + esc(n) + '</option>'; }).join('') + '</select></div><div class="cx-f"><label for="' + u + 'lq">Which stock has the most days of supply?</label><select id="' + u + 'lq"><option value="">Choose</option>' + rows.map(function (n, i) { return n.type === 'inventory' ? '<option value="' + (A.inv.map(function (x) { return x.id; }).indexOf(n.id)) + '">' + esc(rows[i - 1].props.name) + ' to ' + esc(rows[i + 1].props.name) + ' (' + n.props.qty + ')</option>' : ''; }).join('') + '</select></div></div><button type="button" id="' + u + 'go" class="jd-btn jd-btn-primary">Check my map</button> <button type="button" id="' + u + 'sol" class="jd-btn">Show the reference map</button><div id="' + u + 'res" aria-live="polite"></div>';
    setTimeout(function () { JD.studio.mount(host, { blank: true }); }, 0);
    panel.querySelector('#' + u + 'go').onclick = function () {
      var m = host.vmStudio && host.vmStudio.get(); var out = panel.querySelector('#' + u + 'res');
      var bn = panel.querySelector('#' + u + 'bn').value, lq = panel.querySelector('#' + u + 'lq').value;
      if (!m) { out.innerHTML = '<p class="jd-flash">The studio is still loading.</p>'; return; }
      var r = E.currentState(m, ref, { bottleneck: bn || '', largestIdx: lq });
      out.innerHTML = '<div class="jd-scroll"><table class="jd-table"><caption>Evaluation: ' + Math.round(r.score) + '% (pass mark 80%)</caption><thead><tr><th>Area</th><th>Weight</th><th>Score</th><th>Feedback</th></tr></thead><tbody>' + r.items.map(function (x) { return '<tr><th scope="row">' + esc(x.label) + '</th><td>' + x.w + '%</td><td>' + Math.round(x.s * 100) + '%</td><td>' + esc(x.fb) + '</td></tr>'; }).join('') + '</tbody></table></div><p class="' + (r.pass ? 'vm-ok' : 'vm-hint') + '">' + (r.pass ? 'Pass. Compare your map with the reference and check anything below 100%.' : 'Not yet 80%. Fix the lowest rows and check again. Open the studio checks list for missing data.') + '</p>';
      if (b.onResult) b.onResult(r);
      host.lastResult = r; root.lastResult = r;
    };
    panel.querySelector('#' + u + 'sol').onclick = function () { var out = panel.querySelector('#' + u + 'res'); out.innerHTML += '<div class="vm-ref"><h4>Reference map</h4>' + V.mapSVG(ref, {}) + '<p>Bottleneck by effective capacity: <b>' + esc(T.bottleneck) + '</b>. Largest stock by days of supply: <b>' + (T.largestIdx >= 0 ? esc(A.inv[T.largestIdx].name) + ' number ' + (T.largestIdx + 1) + ' (' + M.rnd(A.inv[T.largestIdx].days, 2) + ' days)' : 'none') + '</b>. Estimated lead time ' + M.rnd(A.leadDays, 2) + ' days; PCE ' + M.rnd(A.pce, 3) + '%.</p></div>'; };
    root.getResult = function () { return root.lastResult; };
    return root;
  };
})(typeof window !== 'undefined' ? window : globalThis);
