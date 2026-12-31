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
    yellow: { colour: '#E3C14B', on: '#0b3247' },
    green: { colour: '#4E9A62', on: '#ffffff' },
    black: { colour: '#15130F', on: '#E9D9AE' },
    master: { colour: '#B4332E', on: '#ffffff' }
  };

  function lessonsOf(b) { return C.allLessons(b); }
  function status(b) {
    var ls = lessonsOf(b), done = 0, last = 0;
    ls.forEach(function (l) {
      // Certificate attests to released lesson completion only. The same current
      // record drives the lesson button and course dashboard; the existing migration
      // carries old completed lessons into it and preserves explicit unmarks.
      if (C.isDone(l.id)) { done++; var old=C.rec(l.id), t = C.completedAt ? C.completedAt(l.id) : (old && Date.parse(old.reviewedAt || old.updated || '')) || 0; if (t > last) last = t; }
    });
    return { total: ls.length, done: done, open: ls.length > 0 && done === ls.length, when: last ? new Date(last).toISOString() : '' };
  }
  function longDate(iso) {
    var d = iso ? new Date(iso) : null;
    if (!d || isNaN(d)) return 'Date not recorded';
    try { return d.toLocaleDateString('en-CA', { year: 'numeric', month: 'long', day: 'numeric' }); } catch (e) { return d.toISOString().slice(0, 10); }
  }
  function readName() { try { return localStorage.getItem(NAME_KEY) || ''; } catch (e) { return ''; } }
  function keepName(v) { try { localStorage.setItem(NAME_KEY, v); } catch (e) {} }

  /* The certificate: white with a gold frame, navy text, the learner's name in gold script,
     a tied belt in the belt colour and a gold rosette seal. */
  function draw(b, name, st, sample) { return drawCertificate(b, name, st, sample); }
  function watermark(g) {
    g.save(); g.translate(900, 620); g.rotate(-0.42); g.globalAlpha = 0.11; g.fillStyle = '#0b3247';
    g.font = 'bold 260px Arial'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('SAMPLE', 0, 0); g.restore();
  }
  var SCRIPT = '"Great Vibes", "Segoe Script", "Brush Script MT", "Lucida Handwriting", "Caveat", "URW Chancery L", cursive';
  function drawCertificate(b, name, st, sample) {
    var c = document.createElement('canvas'); c.width = 1800; c.height = 1200;
    var g = c.getContext('2d'), info = BELT[b.id] || BELT.yellow, serif = 'Georgia, "Times New Roman", serif';
    /* 1800 x 1200 canvas. INK is the main text colour. */
    var GOLD = '#b8892c', GOLD2 = '#c9a24f', INK = '#0b3247', NAMEC = '#a77a22';
    var SOFT = 'rgba(11,50,71,0.75)', FOOT = 'rgba(11,50,71,0.8)', SEALIN = '#ffffff';
    g.fillStyle = '#ffffff'; g.fillRect(0, 0, 1800, 1200);
    g.strokeStyle = GOLD; g.lineWidth = 6; g.strokeRect(40, 40, 1720, 1120);
    g.strokeStyle = GOLD2; g.lineWidth = 2; g.strokeRect(62, 62, 1676, 1076);
    /* Corner brackets. */
    [[62, 62, 1, 1], [1738, 62, -1, 1], [62, 1138, 1, -1], [1738, 1138, -1, -1]].forEach(function (k) {
      g.beginPath(); g.moveTo(k[0] + k[2] * 90, k[1] + k[3] * 18); g.lineTo(k[0] + k[2] * 18, k[1] + k[3] * 18); g.lineTo(k[0] + k[2] * 18, k[1] + k[3] * 90);
      g.strokeStyle = GOLD; g.lineWidth = 4; g.stroke();
      g.beginPath(); g.arc(k[0] + k[2] * 18, k[1] + k[3] * 18, 7, 0, 2 * Math.PI); g.fillStyle = GOLD; g.fill();
    });
    function text(t, x, y, size, colour, font, weight, max, align) {
      g.textAlign = align || 'center'; g.fillStyle = colour || INK; g.font = (weight || 'normal') + ' ' + size + 'px ' + (font || 'Arial'); g.fillText(t, x, y, max || 1500);
    }
    function spaced(t, y, size, colour, gap) {
      g.font = 'bold ' + size + 'px Arial'; var w = 0, i; for (i = 0; i < t.length; i++) w += g.measureText(t[i]).width + gap; w -= gap;
      var x = 900 - w / 2; g.textAlign = 'left'; g.fillStyle = colour;
      for (i = 0; i < t.length; i++) { g.fillText(t[i], x, y); x += g.measureText(t[i]).width + gap; }
    }
    /* Monogram and programme name. */
    g.beginPath(); g.arc(900, 150, 44, 0, 2 * Math.PI); g.strokeStyle = GOLD; g.lineWidth = 3; g.stroke();
    g.fillStyle = GOLD; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = 'bold 54px ' + serif; g.fillText('\u03c3', 900, 144); g.textBaseline = 'alphabetic';
    spaced('SIX SIGMA SENSEI', 240, 26, GOLD, 9);
    text('Certificate of Completion', 900, 345, 96, INK, serif, 'italic');
    spaced('THIS IS PRESENTED TO', 420, 22, INK, 6);
    text(name || 'Your name', 900, 545, 132, NAMEC, SCRIPT, 'normal', 1300);
    var lg = g.createLinearGradient(450, 0, 1350, 0); lg.addColorStop(0, 'rgba(212,175,95,0)'); lg.addColorStop(0.5, GOLD); lg.addColorStop(1, 'rgba(212,175,95,0)');
    g.fillStyle = lg; g.fillRect(450, 578, 900, 2);
    text('for completing every lesson of the Six Sigma Sensei training course', 900, 640, 30, INK, 'Arial', 'normal', 1300);
    spaced(b.name.toUpperCase(), 718, 46, INK, 8);
    /* A tied belt in the belt colour. */
    var by = 758, bw = 620, bx = 900 - bw / 2;
    g.fillStyle = info.colour; g.fillRect(bx, by, bw, 26);
    g.strokeStyle = GOLD; g.lineWidth = 2; g.strokeRect(bx, by, bw, 26);
    [[-1, -0.35], [1, 0.35]].forEach(function (t) {
      g.save(); g.translate(900 + t[0] * 18, by + 22); g.rotate(t[1]);
      g.fillStyle = info.colour; g.fillRect(-11, 0, 22, 52); g.strokeStyle = GOLD; g.strokeRect(-11, 0, 22, 52); g.restore();
    });
    g.fillStyle = info.colour; g.fillRect(876, by - 8, 48, 42); g.strokeStyle = GOLD; g.lineWidth = 2; g.strokeRect(876, by - 8, 48, 42);
    /* Bottom row: date, rosette, signature. */
    var rowY = 965;
    text(longDate(st.when), 430, rowY, 34, INK, serif, 'normal', 460);
    g.fillStyle = GOLD2; g.fillRect(230, rowY + 22, 400, 2);
    spaced2('DATE COMPLETED', 430, rowY + 58);
    text(st.total + ' lessons \u00b7 ' + b.domains.length + ' domains', 430, rowY + 92, 22, SOFT, 'Arial', 'normal', 460);
    text('Praise Koobee', 1370, rowY - 4, 84, '#123b51', SCRIPT, 'normal', 460);
    g.fillStyle = GOLD2; g.fillRect(1170, rowY + 22, 400, 2);
    spaced2('COURSE AUTHOR', 1370, rowY + 58);
    text('Praise Koobee', 1370, rowY + 92, 22, SOFT, 'Arial', 'normal', 460);
    function spaced2(t, cx, y) {
      g.font = 'bold 18px Arial'; var w = 0, i, gap = 5; for (i = 0; i < t.length; i++) w += g.measureText(t[i]).width + gap; w -= gap;
      var x = cx - w / 2; g.textAlign = 'left'; g.fillStyle = GOLD;
      for (i = 0; i < t.length; i++) { g.fillText(t[i], x, y); x += g.measureText(t[i]).width + gap; }
    }
    var cx = 900, cy = 975, n = 28, i;
    g.beginPath();
    for (i = 0; i <= 2 * n; i++) { var a = Math.PI * i / n, r = i % 2 ? 104 : 120; g[i ? 'lineTo' : 'moveTo'](cx + r * Math.cos(a), cy + r * Math.sin(a)); }
    g.closePath(); g.fillStyle = GOLD; g.fill();
    g.beginPath(); g.arc(cx, cy, 92, 0, 2 * Math.PI); g.fillStyle = SEALIN; g.fill();
    g.beginPath(); g.arc(cx, cy, 84, 0, 2 * Math.PI); g.strokeStyle = GOLD; g.lineWidth = 2; g.stroke();
    g.beginPath(); g.arc(cx, cy, 62, 0, 2 * Math.PI); g.fillStyle = info.colour; g.fill(); g.strokeStyle = GOLD; g.lineWidth = 2; g.stroke();
    g.fillStyle = info.on; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = 'bold 64px ' + serif; g.fillText('\u03c3', cx, cy - 6); g.textBaseline = 'alphabetic';
    text('Training course certificate \u00b7 No professional qualification conferred \u00b7 Completion recorded in the learner\u2019s own browser, not independently verified', 900, 1112, 20, FOOT, 'Arial', 'normal', 1560);
    if (sample) watermark(g);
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
    box.appendChild(C.el('p', { class: 'ssc-msg', text: 'All ' + st.total + ' lessons complete' + (st.when ? ', finished ' + longDate(st.when) : ', completion date not recorded') + '. Type your name, then download or print.' }));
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
