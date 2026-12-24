/* Learning Hub resource finder. Reads the list embedded in the page; no network calls. */
(function () {
  var bar = document.getElementById('hx-bar'), data = document.getElementById('hx-data');
  if (!bar || !data) return;
  var items = JSON.parse(data.textContent);
  var q = document.getElementById('hx-q'), list = document.getElementById('hx-list'), count = document.getElementById('hx-count');
  var typesBox = bar.querySelector('.hx-types');
  var types = ['All'], i;
  items.forEach(function (x) { if (types.indexOf(x.t) < 0) types.push(x.t); });
  var cur = 'All';
  types.forEach(function (t) {
    var b = document.createElement('button'); b.type = 'button'; b.textContent = t; b.setAttribute('aria-pressed', t === 'All' ? 'true' : 'false');
    b.addEventListener('click', function () { cur = t; typesBox.querySelectorAll('button').forEach(function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); }); render(); });
    typesBox.appendChild(b);
  });
  function render() {
    var words = q.value.toLowerCase().split(/\s+/).filter(Boolean), n = 0;
    list.textContent = '';
    items.forEach(function (x) {
      if (cur !== 'All' && x.t !== cur) return;
      var hay = (x.n + ' ' + x.d + ' ' + x.t).toLowerCase();
      for (var k = 0; k < words.length; k++) if (hay.indexOf(words[k]) < 0) return;
      n++;
      var meta = null, li = document.createElement('li'), a = document.createElement('a'), t = document.createElement('span'), b = document.createElement('b'), s = document.createElement('small');
      a.href = x.u; t.className = 'hx-t'; t.textContent = x.t; b.textContent = x.n; s.textContent = x.d.length > 150 ? x.d.slice(0, 147).replace(/\s+\S*$/, '') + '...' : x.d;
      if (x.l || x.m) { var meta = document.createElement('span'); meta.className = 'hx-m'; meta.textContent = [x.l ? 'Suggested level: ' + x.l : '', x.m].filter(Boolean).join(' \u00b7 '); }
      a.appendChild(t); a.appendChild(b); if (meta) a.appendChild(meta); a.appendChild(s); li.appendChild(a); list.appendChild(li);
    });
    count.textContent = n + (n === 1 ? ' resource' : ' resources') + (q.value || cur !== 'All' ? ' match' : '');
    list.hidden = !(q.value || cur !== 'All');
  }
  q.addEventListener('input', render);
  bar.hidden = false; render();
})();
