/* Six Sigma Sensei: certificates of completion.
   One certificate per belt. It stays locked until every released lesson in that belt reads Complete
   in this browser's saved progress, then the learner types a name and can download or print it.
   Mount points: <div data-ss-cert="yellow"></div> (one belt) or <div data-ss-cert="all"></div> (every belt). */
(function () {
  'use strict';
  var C = window.SSCore, D = window.SSDATA;
  if (!C || !D) return;
  var NAME_KEY = 'pk-ssz-cert-name';

  var BELT = {
    yellow: { colour: '#E3C14B', edge: '#B8952A' },
    green: { colour: '#4E9A62', edge: '#2F6B41' },
    black: { colour: '#15130F', edge: '#15130F' },
    master: { colour: '#B4332E', edge: '#7E1F1B' }
  };

  function lessonsOf(b) { return C.allLessons(b); }
  function status(b) {
    var ls = lessonsOf(b), done = 0, last = '';
    ls.forEach(function (l) {
      var r = C.rec(l.id);
      if (r && r.status === 'complete') { done++; var t = r.reviewedAt || r.updated || ''; if (t > last) last = t; }
    });
    return { total: ls.length, done: done, open: ls.length > 0 && done === ls.length, when: last };
  }
  function longDate(iso) {
    var d = iso ? new Date(iso) : new Date();
    if (isNaN(d)) d = new Date();
    try { return d.toLocaleDateString('en-CA', { year: 'numeric', month: 'long', day: 'numeric' }); } catch (e) { return d.toISOString().slice(0, 10); }
  }
  function readName() { try { return localStorage.getItem(NAME_KEY) || ''; } catch (e) { return ''; } }
  function keepName(v) { try { localStorage.setItem(NAME_KEY, v); } catch (e) {} }

  /* Draws the certificate on an 1800 x 1200 canvas. Same frame, palette and type as the Plant Manager Simulator certificate. */
  function draw(b, name, st, sample) {
    var c = document.createElement('canvas'); c.width = 1800; c.height = 1200;
    var g = c.getContext('2d'), info = BELT[b.id] || BELT.yellow;
    g.fillStyle = '#f8faf6'; g.fillRect(0, 0, 1800, 1200);
    [[35, '#0b3247', 16], [63, '#ac762b', 3]].forEach(function (f) { g.strokeStyle = f[1]; g.lineWidth = f[2]; g.strokeRect(f[0], f[0], 1800 - 2 * f[0], 1200 - 2 * f[0]); });
    function label(text, y, size, colour, font, weight) {
      g.textAlign = 'center'; g.fillStyle = colour || '#0b3247'; g.font = (weight || 'bold') + ' ' + size + 'px ' + (font || 'Arial'); g.fillText(text, 900, y, 1520);
    }
    var serif = 'Georgia, "Times New Roman", serif';
    label('SIX SIGMA SENSEI   /   PRAISEKOOBEE.COM', 151, 31, '#007768');
    label('Independent Six Sigma learning programme', 211, 41, '#0b3247', serif);
    label('Certificate of Completion', 337, 83, '#0b3247', serif);
    label('Awarded to', 425, 33);
    label(name || 'Your name', 537, 90, '#007768', serif);
    label('for completing every lesson in the Six Sigma Sensei course', 624, 37);
    label(b.name, 718, 66, '#996316');
    /* The belt itself: a short band in the belt's colour, under the belt name. */
    g.fillStyle = info.colour; g.fillRect(760, 742, 280, 16);
    g.strokeStyle = info.edge; g.lineWidth = 2; g.strokeRect(760, 742, 280, 16);
    label(b.domains.length + ' domains     \u2022     ' + st.total + ' lessons     \u2022     ' + longDate(st.when), 820, 34);
    label('Praise Koobee', 918, 76, '#123b51', '"Great Vibes", "Segoe Script", "Brush Script MT", "Lucida Handwriting", "Caveat", "URW Chancery L", cursive', 'normal');
    g.beginPath(); g.moveTo(620, 931); g.lineTo(1180, 931); g.strokeStyle = '#ac762b'; g.lineWidth = 2; g.stroke();
    label('Praise Koobee \u00b7 Course author, Six Sigma Sensei', 974, 32);
    label('Completion recorded in the learner\u2019s own browser. Not independently verified.', 1017, 23, '#49636c');
    label('Training course only \u00b7 Not an ASQ certification \u00b7 No professional qualification conferred', 1090, 24);
    if (sample) {
      g.save(); g.translate(900, 620); g.rotate(-0.42); g.globalAlpha = 0.11; g.fillStyle = '#0b3247';
      g.font = 'bold 260px Arial'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('SAMPLE', 0, 0); g.restore();
    }
    return c;
  }

  function fileName(b) { return 'six-sigma-sensei-' + b.id + '-belt-certificate.png'; }
  function download(b, canvas) {
    var a = document.createElement('a'); a.href = canvas.toDataURL('image/png'); a.download = fileName(b);
    document.body.appendChild(a); a.click(); a.remove();
  }
  function printIt(canvas) {
    var host = document.getElementById('ssc-print');
    if (!host) { host = document.createElement('div'); host.id = 'ssc-print'; document.body.appendChild(host); }
    host.innerHTML = '';
    var img = new Image(); img.alt = 'Certificate of completion'; img.src = canvas.toDataURL('image/png'); host.appendChild(img);
    document.documentElement.classList.add('ssc-printing');
    var done = function () { document.documentElement.classList.remove('ssc-printing'); window.removeEventListener('afterprint', done); };
    window.addEventListener('afterprint', done);
    setTimeout(function () { window.print(); setTimeout(done, 1500); }, 80);
  }

  function tile(b, single) {
    var st = status(b), info = BELT[b.id] || BELT.yellow;
    var box = C.el('div', { class: 'ssc-tile' + (st.open ? ' ssc-open' : ' ssc-locked'), style: '--bc:' + info.colour, 'data-cert': b.id });
    var head = C.el('div', { class: 'ssc-head' }, [
      C.el('span', { class: 'ssc-dot', 'aria-hidden': 'true' }),
      C.el(single ? 'h3' : 'h3', { text: b.name + ' certificate' }),
      C.el('span', { class: 'ssc-state', text: st.open ? 'Unlocked' : 'Locked' })
    ]);
    box.appendChild(head);
    var fig = C.el('div', { class: 'ssc-fig' });
    var img = new Image(); img.className = 'ssc-img'; img.width = 1800; img.height = 1200;
    fig.appendChild(img);
    box.appendChild(fig);

    if (!st.open) {
      img.alt = ''; img.setAttribute('aria-hidden', 'true');
      img.src = draw(b, 'Your name', st, true).toDataURL('image/png');
      fig.appendChild(C.el('span', { class: 'ssc-lock', 'aria-hidden': 'true' }, [svgLock()]));
      var left = st.total - st.done;
      box.appendChild(C.el('p', { class: 'ssc-msg', text: 'Locked until every ' + b.name + ' lesson is complete. ' + st.done + ' of ' + st.total + ' complete, ' + left + ' to go.' }));
      var tr = C.el('span', { class: 'ssc-track', 'aria-hidden': 'true' }, [C.el('i', { style: 'width:' + (st.total ? Math.round(100 * st.done / st.total) : 0) + '%' })]);
      box.appendChild(tr);
      return box;
    }

    var id = 'ssc-name-' + b.id;
    var inp = C.el('input', { id: id, type: 'text', maxlength: '48', autocomplete: 'name', placeholder: 'Name as it should appear' });
    inp.value = readName();
    var field = C.el('div', { class: 'ssc-field' }, [C.el('label', { for: id, text: 'Your name' }), inp]);
    var dl = C.el('button', { type: 'button', class: 'btn btn-solid ss-sm', text: 'Download PNG' });
    var pr = C.el('button', { type: 'button', class: 'btn btn-ghost ss-sm', text: 'Print' });
    var row = C.el('div', { class: 'ssc-actions' }, [dl, pr]);
    box.appendChild(C.el('p', { class: 'ssc-msg', text: 'All ' + st.total + ' lessons complete, finished ' + longDate(st.when) + '. Type your name, then download or print.' }));
    box.appendChild(field); box.appendChild(row);
    function render() { var n = inp.value.trim(); img.alt = b.name + ' certificate of completion for ' + (n || 'your name'); img.src = draw(b, n || 'Your name', st, false).toDataURL('image/png'); }
    var t = null;
    inp.addEventListener('input', function () { keepName(inp.value.trim()); clearTimeout(t); t = setTimeout(function () { render(); syncOthers(inp); }, 160); });
    function need() { if (inp.value.trim()) return true; inp.focus(); C.say('Type your name first, so it appears on the certificate.'); inp.setAttribute('aria-invalid', 'true'); return false; }
    inp.addEventListener('change', function () { inp.removeAttribute('aria-invalid'); });
    dl.addEventListener('click', function () { if (need()) download(b, draw(b, inp.value.trim(), st, false)); });
    pr.addEventListener('click', function () { if (need()) printIt(draw(b, inp.value.trim(), st, false)); });
    box._render = render; box._inp = inp;
    render();
    return box;
  }
  function syncOthers(src) {
    C.$$('.ssc-open').forEach(function (t) { if (t._inp && t._inp !== src) { t._inp.value = src.value; t._render(); } });
  }
  function svgLock() {
    var ns = 'http://www.w3.org/2000/svg', s = document.createElementNS(ns, 'svg');
    s.setAttribute('viewBox', '0 0 24 24'); s.setAttribute('width', '30'); s.setAttribute('height', '30');
    s.innerHTML = '<rect x="5" y="10.5" width="14" height="10" rx="2" fill="currentColor"/><path d="M8 10.5V8a4 4 0 0 1 8 0v2.5" fill="none" stroke="currentColor" stroke-width="2.2"/>';
    return s;
  }

  function mount() {
    C.$$('[data-ss-cert]').forEach(function (host) {
      var which = host.getAttribute('data-ss-cert');
      var belts = which === 'all' ? D.belts : D.belts.filter(function (b) { return b.id === which; });
      host.innerHTML = '';
      var grid = C.el('div', { class: 'ssc-grid' + (belts.length === 1 ? ' ssc-one' : '') });
      belts.forEach(function (b) { grid.appendChild(tile(b, belts.length === 1)); });
      host.appendChild(grid);
    });
  }
  /* Wait briefly for the signature font, so the first drawing already uses it. */
  function boot() {
    var go = function () { if (!boot.done) { boot.done = true; mount(); } };
    try { if (document.fonts && document.fonts.load) { document.fonts.load('76px "Great Vibes"').then(go, go); setTimeout(go, 1500); return; } } catch (e) {}
    go();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
  window.SSCert = { draw: draw, status: status, mount: mount };
})();
