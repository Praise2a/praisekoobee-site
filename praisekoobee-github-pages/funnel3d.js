/* 3D Asymmetric Funnel for the Koobee Method map (home page and /frameworks/).
   Same funnel as the G-Framework page, drawn on a canvas. It turns slowly, can be dragged or moved with the arrow keys,
   and lights the part of the funnel where the chosen framework acts. Stays on a dark panel in both themes.
   If canvas is not available the SVG funnel in the page stays visible. Respects prefers-reduced-motion. */
(function () {
  window.__pkF3d = 1;   // the head script keeps the first-paint hold only while this has not run
  var maps = document.querySelectorAll('.pk-map');
  function fallBack() { document.documentElement.classList.remove('js3d'); }
  Array.prototype.forEach.call(maps, function (map) { try { if (!init(map)) fallBack(); } catch (e) { fallBack(); /* SVG fallback stays */ } });

  function init(map) {
    var cv = map.querySelector('canvas.pk-f3d');
    if (!cv || !cv.getContext) return false;
    var ctx = cv.getContext('2d');
    if (!ctx) return false;
    var REDUCED = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var NECK = 0.075, RIN = 0.64, ROUT = 0.40, NH = 0.06;
    function r(x) { var t; if (x < -NH) { t = (-x - NH) / (1 - NH); return NECK + (RIN - NECK) * Math.pow(t, 1.55); } if (x > NH) { t = (x - NH) / (1 - NH); return NECK + (ROUT - NECK) * Math.pow(t, 1.55); } return NECK; }
    function dr(x) { var h = 0.002; return (r(x + h) - r(x - h)) / (2 * h); }
    var GATES = [-1, -0.66, -0.33, -NH, NH, 0.5, 1];
    var STAGES = [['G0', 'Concept', -0.84, 1], ['G1', 'Initiation', -0.5, -1], ['G2', 'Planned', -0.2, 1], ['G3', 'WIP limit', 0, -1], ['G4', 'Transfer', 0.28, 1], ['G5', 'Sustainment', 0.76, -1]];
    var NS = 48, xs = [], k;
    for (k = 0; k <= 56; k++) xs.push(-1 + 2 * k / 56);
    GATES.forEach(function (g) { if (xs.indexOf(g) < 0) xs.push(g); });
    xs.sort(function (a, b) { return a - b; });
    var GOLD = [24, 196, 178], STEEL = [96, 190, 235], PAPER = [246, 252, 255], MUTED = [215, 240, 245], MINT = [150, 244, 230], PANELC = [11, 35, 53];
    var W = 0, H = 0, dpr = 1, yaw = 0.55, pitch = 0.24, drag = null, offYaw = 0, offPitch = 0, visible = false, raf = 0, spin = false, lastT = 0;
    var focus = null, rings = false, fade = 1, fadeTo = 1;

    function readFocus() {
      var f = map.getAttribute('data-focus') || 'all';
      rings = map.getAttribute('data-rings') === '1';
      if (f === 'all') focus = null;
      else if (f === 'none') focus = [9, 9];
      else { var p = f.split(','); focus = [parseFloat(p[0]), parseFloat(p[1])]; }
      fade = 0.35; kick();
    }
    map.addEventListener('pk-focus', readFocus);

    function size() {
      var b = cv.getBoundingClientRect();
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = Math.max(1, b.width); H = Math.max(1, b.height || W * 0.5);
      cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
    }
    function inFocus(x) { return !focus || (x >= focus[0] - 1e-6 && x <= focus[1] + 1e-6); }

    function draw(time) {
      if (!W) size();
      if (spin) { if (lastT) offYaw += Math.min(0.1, (time - lastT) / 1000) * 0.13; lastT = time; } else lastT = 0;
      if (fade < 1) fade = Math.min(1, fade + 0.08);
      var a = yaw + offYaw, b = pitch + offPitch;
      var ca = Math.cos(a), sa = Math.sin(a), cb = Math.cos(b), sb = Math.sin(b), S = Math.min(W * 0.25, H * 0.52), cx = W * 0.5, cy = H * 0.5, D = 6;
      function rot(x, y, z) { var x1 = x * ca + z * sa, z1 = -x * sa + z * ca, y2 = y * cb - z1 * sb, z2 = y * sb + z1 * cb; return [x1, y2, z2]; }
      function proj(v) { var f = D / (D - v[2]); return [cx + v[0] * f * S * 1.5, cy - v[1] * f * S, v[2]]; }
      var Lv = (function () { var v = [-0.45, 0.75, 0.6], n = Math.hypot(v[0], v[1], v[2]); return [v[0] / n, v[1] / n, v[2] / n]; })();
      var P = [], N = [], i, j;
      for (i = 0; i < xs.length; i++) {
        P.push([]); N.push([]);
        var x = xs[i], rr = r(x), d = dr(x);
        for (j = 0; j < NS; j++) {
          var th = 2 * Math.PI * j / NS, c = Math.cos(th), s2 = Math.sin(th);
          P[i].push(proj(rot(x, rr * c, rr * s2)));
          var nn = rot(-d, c, s2), m = Math.hypot(nn[0], nn[1], nn[2]);
          N[i].push([nn[0] / m, nn[1] / m, nn[2] / m]);
        }
      }
      var items = [];
      for (i = 0; i < xs.length - 1; i++) for (j = 0; j < NS; j++) {
        var j2 = (j + 1) % NS, q = [P[i][j], P[i + 1][j], P[i + 1][j2], P[i][j2]];
        var area = 0; for (var e = 0; e < 4; e++) { var p1 = q[e], p2 = q[(e + 1) % 4]; area += p1[0] * p2[1] - p2[0] * p1[1]; }
        var n0 = N[i][j], n1 = N[i + 1][j2], nx = (n0[0] + n1[0]) / 2, ny = (n0[1] + n1[1]) / 2, nz = (n0[2] + n1[2]) / 2;
        items.push({ t: 0, q: q, z: (q[0][2] + q[1][2] + q[2][2] + q[3][2]) / 4, out: area > 0, l: nx * Lv[0] + ny * Lv[1] + nz * Lv[2], x: (xs[i] + xs[i + 1]) / 2 });
      }
      GATES.forEach(function (g) { var gi = xs.indexOf(g); for (j = 0; j < NS; j++) { var a1 = P[gi][j], a2 = P[gi][(j + 1) % NS]; items.push({ t: 1, a: a1, b: a2, z: (a1[2] + a2[2]) / 2 + 0.004, g: g }); } });
      items.sort(function (u, v) { return u.z - v.z; });
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, W, H); ctx.lineJoin = 'round';
      items.forEach(function (it) {
        if (it.t === 0) {
          var c, k2, on = inFocus(it.x), dim = on ? 1 : 0.5;
          if (it.out) {
            k2 = 0.45 + 0.62 * Math.max(0, it.l) + 0.30 * Math.pow(Math.max(0, it.l), 12);
            var mix = it.x < -NH ? 0 : (it.x > NH ? 0.5 : 0.15);
            c = [GOLD[0] * (1 - mix) + STEEL[0] * mix, GOLD[1] * (1 - mix) + STEEL[1] * mix, GOLD[2] * (1 - mix) + STEEL[2] * mix];
          } else { k2 = 0.34 + 0.22 * Math.abs(it.l); c = [GOLD[0] * 0.75 + PANELC[0] * 0.25, GOLD[1] * 0.75 + PANELC[1] * 0.25, GOLD[2] * 0.75 + PANELC[2] * 0.25]; }
          if (focus && on) k2 = Math.min(1.25, k2 * 1.25 + 0.08);
          var f = on ? 1 : dim;
          var col = 'rgb(' + Math.min(255, c[0] * k2 * f | 0) + ',' + Math.min(255, c[1] * k2 * f | 0) + ',' + Math.min(255, c[2] * k2 * f | 0) + ')';
          ctx.beginPath(); ctx.moveTo(it.q[0][0], it.q[0][1]); for (var e2 = 1; e2 < 4; e2++) ctx.lineTo(it.q[e2][0], it.q[e2][1]); ctx.closePath();
          ctx.fillStyle = col; ctx.fill(); ctx.strokeStyle = col; ctx.lineWidth = 0.7; ctx.stroke();
        } else {
          var neck = Math.abs(it.g) === NH, al = neck ? 0.95 : 0.55;
          if (rings) al = 0.98;
          else if (focus && !inFocus(it.g)) al *= 0.45;
          ctx.beginPath(); ctx.moveTo(it.a[0], it.a[1]); ctx.lineTo(it.b[0], it.b[1]);
          ctx.strokeStyle = 'rgba(' + PAPER[0] + ',' + PAPER[1] + ',' + PAPER[2] + ',' + al + ')'; ctx.lineWidth = (neck || rings) ? 1.7 : 1; ctx.stroke();
        }
      });
      /* gate labels, kept apart from each other */
      var fs = Math.max(12, Math.min(15, W * 0.03)); ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.font = '600 ' + fs + 'px "IBM Plex Sans",Helvetica,Arial,sans-serif'; var minGap = ctx.measureText('Sustainment').width + 22, side;
      var lab = STAGES.map(function (st) { var x = st[2], up = st[3] > 0, rr = r(x), pt = proj(rot(x, up ? rr : -rr, 0)); return { st: st, up: up, pt: pt, lx: pt[0] }; });
      [true, false].forEach(function (u) {
        side = lab.filter(function (o) { return o.up === u; }).sort(function (p, q) { return p.pt[0] - q.pt[0]; });
        var n = side.length, m = minGap / 2 + 4, it2, q2;
        for (it2 = 0; it2 < 40; it2++) {
          for (q2 = 1; q2 < n; q2++) { var d2 = side[q2].lx - side[q2 - 1].lx; if (d2 < minGap) { var s = (minGap - d2) / 2; side[q2].lx += s; side[q2 - 1].lx -= s; } }
          side.forEach(function (o) { o.lx = Math.max(m, Math.min(W - m, o.lx)); });
        }
      });
      lab.forEach(function (o) {
        var st = o.st, pt = o.pt, up = o.up, ly = up ? H * 0.09 : H * 0.91, lit = inFocus(st[2]);
        ctx.beginPath(); ctx.moveTo(pt[0], pt[1]); ctx.lineTo(o.lx, up ? ly + fs * 1.3 : ly - fs * 1.3);
        ctx.strokeStyle = 'rgba(' + MINT.join(',') + ',' + (lit ? 0.85 : 0.35) + ')'; ctx.lineWidth = 1.3; ctx.stroke();
        ctx.font = '600 ' + fs + 'px "IBM Plex Sans",Helvetica,Arial,sans-serif';
        ctx.save(); ctx.fillStyle = '#0b2335'; ctx.globalAlpha = 0.95; var bw = minGap - 2, bx = o.lx - bw / 2, by = ly - fs * 1.25, bh = fs * 3.1;
        ctx.beginPath(); if (ctx.roundRect) ctx.roundRect(bx, by, bw, bh, 6); else ctx.rect(bx, by, bw, bh); ctx.fill(); ctx.globalAlpha = lit ? 0.9 : 0.3; ctx.strokeStyle = 'rgb(' + MINT.join(',') + ')'; ctx.lineWidth = 1.2; ctx.stroke(); ctx.restore();
        ctx.globalAlpha = lit ? 1 : 0.5;
        ctx.fillStyle = 'rgb(' + MINT.join(',') + ')'; ctx.fillText(st[0], o.lx, ly - fs * 0.55);
        ctx.font = '600 ' + (fs * 0.95) + 'px "IBM Plex Sans",Helvetica,Arial,sans-serif';
        ctx.fillStyle = '#ffffff'; ctx.fillText(st[1], o.lx, ly + fs * 0.6);
        ctx.globalAlpha = 1;
      });
    }
    function loop(time) { raf = 0; draw(time || 0); if (!REDUCED && visible && !document.hidden) raf = requestAnimationFrame(loop); else if (fade < 1) raf = requestAnimationFrame(loop); }
    function kick() { if (!raf && visible) raf = requestAnimationFrame(loop); }
    function ready() { map.classList.add('has3d'); size(); readFocus(); }
    window.addEventListener('resize', function () { if (!map.classList.contains('has3d')) return; size(); kick(); });
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (es) { visible = es[0].isIntersecting; if (visible) { if (!map.classList.contains('has3d')) ready(); else size(); kick(); } }).observe(cv.parentNode);
    } else { visible = true; }
    // Show the 3D panel as soon as the script has run, even when the map is below the fold: a first frame is drawn now and the loop starts when it scrolls into view.
    ready(); try { draw(0); } catch (e) { }
    document.addEventListener('visibilitychange', kick);
    cv.addEventListener('pointerdown', function (e) { spin = false; drag = { x: e.clientX, y: e.clientY, a: offYaw, b: offPitch }; try { cv.setPointerCapture(e.pointerId); } catch (_) { } });
    cv.addEventListener('pointermove', function (e) { if (!drag) return; offYaw = drag.a + (e.clientX - drag.x) * 0.01; offPitch = Math.max(-0.9, Math.min(0.9, drag.b - (e.clientY - drag.y) * 0.006)); kick(); });
    cv.addEventListener('keydown', function (e) {
      var kk = e.key, h = true;
      if (kk === 'ArrowLeft') offYaw -= 0.15; else if (kk === 'ArrowRight') offYaw += 0.15; else if (kk === 'ArrowUp') offPitch = Math.min(0.9, offPitch + 0.1); else if (kk === 'ArrowDown') offPitch = Math.max(-0.9, offPitch - 0.1); else if (kk === 'Home') { offYaw = 0; offPitch = 0; } else h = false;
      if (h) { e.preventDefault(); spin = false; kick(); }
    });
    function end() { drag = null; } cv.addEventListener('pointerup', end); cv.addEventListener('pointercancel', end);
    return true;
  }
})();
