/* 3D Dual-Funnel for the Koobee Method map (home page, /frameworks/, Learning Hub).
   Two funnels meeting at the G3 chamber. Gold orbs are projects: they enter at G0, gather at G2, and the next one enters G3
   only after one has left it for G4 (the limit of 3 is an example). It never turns by itself: drag sideways or use the left and right
   arrow keys; the centre line always stays level (flat-on orthographic camera). Lights the part of the funnel where the chosen
   framework acts. Loads three.js lazily; if that fails the SVG funnel in the page stays. Respects prefers-reduced-motion. */
(function () {
  window.__pkF3d = 1;
  // The head script adds js3d when WebGL2 is available: the flat SVG stays hidden and the panel is held at its final size,
  // so visitors only ever see the 3D funnel. If 3D cannot start, the class is removed and the SVG shows instead.
  function fallBack(map) { document.documentElement.classList.remove('js3d'); if (map) map.classList.remove('has3d'); }
  var maps = Array.prototype.filter.call(document.querySelectorAll('.pk-map'), function(map) {
    return map.querySelector('.pk-fwrap') && map.querySelector('canvas.pk-f3d');
  });
  if (!maps.length) return;
  var modulePromise = null, capable = null;
  function supportsWebGL2() {
    if (capable !== null) return capable;
    try {
      var probe = document.createElement('canvas').getContext('webgl2');
      capable = !!probe;
      if (probe) {
        var lose = probe.getExtension('WEBGL_lose_context');
        if (lose) lose.loseContext();
      }
    } catch(e) { capable = false; }
    return capable;
  }
  function enhance(map) {
    if (map.dataset.pkFunnelRequested) return;
    map.dataset.pkFunnelRequested = '1';
    // Demand-driven: no heavy Three.js download at all when the browser
    // cannot render this enhanced view. The original SVG remains usable.
    if (!supportsWebGL2()) { fallBack(map); return; }
    var giveUp = setTimeout(function() { if (!map.classList.contains('has3d')) fallBack(map); }, 12000);
    if (!modulePromise) modulePromise = import('/lean-games/vendor/three/three.module.min.js');
    modulePromise.then(function(THREE) {
      try { if (!init(map, THREE)) fallBack(map); else clearTimeout(giveUp); }
      catch(e) { fallBack(map); }
    }).catch(function() { fallBack(map); });
  }
  if ('IntersectionObserver' in window) {
    var observer = new IntersectionObserver(function(entries) {
      entries.forEach(function(entry) {
        if (!entry.isIntersecting) return;
        observer.unobserve(entry.target);
        enhance(entry.target.closest('.pk-map'));
      });
    }, { rootMargin:'160px 0px' });
    maps.forEach(function(map) {
      observer.observe(map.querySelector('.pk-fwrap'));
      // Keyboard navigation/direct anchors must not depend on a pointer.
      map.addEventListener('focusin', function() { enhance(map); }, {once:true});
    });
  } else maps.forEach(enhance);

  function init(map, THREE) {
    var cv = map.querySelector('canvas.pk-f3d'), wrap = map.querySelector('.pk-fwrap');
    if (!cv || !wrap) return false;
    var renderer;
    try { renderer = new THREE.WebGLRenderer({ canvas: cv, antialias: true, alpha: true, powerPreference: 'low-power' }); } catch (e) { return false; }
    var REDUCED = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var root = document.documentElement;
    function theme() { return root.getAttribute('data-theme') === 'light' ? 'light' : 'dark'; }
    var th = theme();
    renderer.setClearColor(0x000000, 0);

    var NH = 0.1, NECK = 0.1, RIN = 0.66, ROUT = 0.40, LX = 6, LR = 4;
    function r(x) { var t; if (x < -NH) { t = (-x - NH) / (1 - NH); return NECK + (RIN - NECK) * t; } if (x > NH) { t = (x - NH) / (1 - NH); return NECK + (ROUT - NECK) * t; } return NECK; }
    var GATES = [
      { id: 'G0', name: 'Concept', x: -1, up: true }, { id: 'G1', name: 'Initiation', x: -0.66, up: false }, { id: 'G2', name: 'Planned', x: -0.33, up: true },
      { id: 'G3', name: 'WIP limit', x: 0, up: false, neck: true }, { id: 'G4', name: 'Transfer', x: 0.5, up: true }, { id: 'G5', name: 'Sustainment', x: 1, up: false }];
    var RING_X = [-1, -0.66, -0.33, -NH, NH, 0.5, 1];
    var PAL = {
      dark: { deep: 0xb08a3a, mid: 0xc9a961, light: 0xe6cf93, glass: 0.34, line: 0.42, orb: 0xe8c872, orbEm: 0xc9a961, ring: 0xf1e3bb, exp: 1.15 },
      light: { deep: 0x8f6a1c, mid: 0xb08a3a, light: 0xd9bb72, glass: 0.20, line: 0.55, orb: 0xc99a2e, orbEm: 0x8f6a1c, ring: 0x7a5a14, exp: 1.0 }
    };

    var scene = new THREE.Scene(), cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.1, 100);
    scene.add(new THREE.HemisphereLight(0xfff4dc, 0x3a3020, 1.0));
    var key = new THREE.DirectionalLight(0xffffff, 1.6); key.position.set(-4, 7, 6); scene.add(key);
    var rimL = new THREE.DirectionalLight(0xffe3a0, 0.9); rimL.position.set(6, 2, -5); scene.add(rimL);
    var funnel = new THREE.Group(); scene.add(funnel);

    var NS = 64, xs = [], k, j, i;
    for (k = 0; k <= 120; k++) xs.push(-1 + 2 * k / 120);
    function buildGeo(x0, x1) {
      var pos = [], col = [], idx = [], list = xs.filter(function (x) { return x >= x0 - 1e-6 && x <= x1 + 1e-6; });
      if (list[0] > x0 + 1e-6) list.unshift(x0); if (list[list.length - 1] < x1 - 1e-6) list.push(x1);
      list.forEach(function (x) { for (var j2 = 0; j2 < NS; j2++) { var t2 = 2 * Math.PI * j2 / NS, rr = r(x) * LR; pos.push(x * LX, rr * Math.cos(t2), rr * Math.sin(t2)); col.push(1, 1, 1); } });
      for (var i2 = 0; i2 < list.length - 1; i2++) for (var j3 = 0; j3 < NS; j3++) { var a = i2 * NS + j3, b = i2 * NS + (j3 + 1) % NS, c = (i2 + 1) * NS + j3, d = (i2 + 1) * NS + (j3 + 1) % NS; idx.push(a, c, b, b, c, d); }
      var g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setIndex(idx); g.computeVertexNormals();
      g.userData.list = list; g.userData.pos = pos; return g;
    }
    var bg = buildGeo(-1, 1);
    var bodyMat = new THREE.MeshStandardMaterial({ vertexColors: true, transparent: true, opacity: 0.3, side: THREE.DoubleSide, depthWrite: false, roughness: 0.35, metalness: 0.5 });
    var body = new THREE.Mesh(bg, bodyMat); body.renderOrder = 1; funnel.add(body);
    function paint(g, bright) {
      var p = PAL[th], cD = new THREE.Color(p.deep), cM = new THREE.Color(p.mid), cL = new THREE.Color(p.light), tmp = new THREE.Color(), arr = g.attributes.color.array, list = g.userData.list;
      list.forEach(function (x, i2) { var t2 = (x + 1) / 2; if (t2 < 0.5) tmp.copy(cD).lerp(cM, t2 / 0.5); else tmp.copy(cM).lerp(cL, (t2 - 0.5) / 0.5); tmp.multiplyScalar(bright || 1); for (var j2 = 0; j2 < NS; j2++) { var o = (i2 * NS + j2) * 3; arr[o] = tmp.r; arr[o + 1] = tmp.g; arr[o + 2] = tmp.b; } });
      g.attributes.color.needsUpdate = true;
    }
    var lp = [], pos0 = bg.userData.pos;
    for (j = 0; j < NS; j += 4) for (i = 0; i < xs.length - 1; i++) { var a0 = (i * NS + j) * 3, b0 = ((i + 1) * NS + j) * 3; lp.push(pos0[a0], pos0[a0 + 1], pos0[a0 + 2], pos0[b0], pos0[b0 + 1], pos0[b0 + 2]); }
    var lg = new THREE.BufferGeometry(); lg.setAttribute('position', new THREE.Float32BufferAttribute(lp, 3));
    var lines = new THREE.LineSegments(lg, new THREE.LineBasicMaterial({ transparent: true, opacity: 0.4, depthWrite: false })); lines.renderOrder = 2; funnel.add(lines);
    /* the lit part: a second skin over the range where the chosen framework acts */
    var lit = null, litMat = new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: 0.42, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending });

    var rings = RING_X.map(function (x) {
      var neck = Math.abs(x) === NH, edge = Math.abs(x) === 1;
      var m = new THREE.Mesh(new THREE.TorusGeometry(r(x) * LR, neck ? 0.07 : edge ? 0.06 : 0.04, 14, 96), new THREE.MeshStandardMaterial({ roughness: 0.3, metalness: 0.7, transparent: true }));
      m.rotation.y = Math.PI / 2; m.position.x = x * LX; m.userData = { x: x, pulse: 0, neck: neck }; m.renderOrder = 3; funnel.add(m); return m;
    });
    function radial(c) { var cn = document.createElement('canvas'); cn.width = cn.height = 128; var g = cn.getContext('2d'), gr = g.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, c.replace('A', '1')); gr.addColorStop(0.35, c.replace('A', '.35')); gr.addColorStop(1, c.replace('A', '0')); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); return new THREE.CanvasTexture(cn); }
    var haloTex = radial('rgba(255,225,150,A)'), haloTexDark = radial('rgba(120,85,15,A)');
    var neckGlow = new THREE.Sprite(new THREE.SpriteMaterial({ map: haloTex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0.4 }));
    neckGlow.scale.set(2.6, 2.6, 1); neckGlow.renderOrder = 4; funnel.add(neckGlow);

    /* projects */
    var LIMIT = 3, orbs = [], ORB_GEO = new THREE.SphereGeometry(1, 20, 14), clock = 0, spawnT = 0, delivered = 0, inG3 = 0, waiting = 0;
    function makeOrb() {
      var mat = new THREE.MeshStandardMaterial({ roughness: 0.25, metalness: 0.35, transparent: true }), s = 0.12 + Math.random() * 0.02;
      var mesh = new THREE.Mesh(ORB_GEO, mat); mesh.scale.setScalar(s); mesh.renderOrder = 5;
      var halo = new THREE.Sprite(new THREE.SpriteMaterial({ transparent: true, depthWrite: false })); halo.renderOrder = 6; funnel.add(mesh, halo);
      return { mesh: mesh, halo: halo, mat: mat, s: s, x: -1.12, f: 0.05 + Math.random() * 0.5, th: Math.random() * 6.283, w: (Math.random() - 0.5) * 0.5, st: 'flow', v: 0.055 + Math.random() * 0.01, t: 0, zone: 0, flash: 0 };
    }
    function pulse(x) { rings.forEach(function (m) { if (Math.abs(m.userData.x - x) < 0.02) m.userData.pulse = 1; }); }
    var HEAD = -NH - 0.07, V_NECK = 0.03, V_OUT = 0.085, GAP = 0.06;
    function step(dt) {
      clock += dt; spawnT -= dt;
      if (spawnT <= 0 && orbs.filter(function (o) { return o.x < -NH; }).length < 18) { orbs.push(makeOrb()); spawnT = 1.5 + Math.random() * 0.5; }
      var live = orbs.filter(function (o) { return o.st !== 'gone'; }).sort(function (a, b) { return b.x - a.x; });
      var inZone = live.filter(function (o) { return o.zone === 1; }).length;
      live.forEach(function (o, ix) {
        o.th += o.w * dt; o.flash = Math.max(0, o.flash - dt * 1.5);
        if (o.st === 'done') { o.t += dt; if (o.t > 3.4) o.st = 'gone'; return; }
        var nx;
        if (o.zone === 1) nx = o.x + V_NECK * dt; else if (o.zone === 2) nx = o.x + V_OUT * dt;
        else {
          nx = o.x + o.v * dt * (o.x > -0.33 ? 0.85 : 1);
          var ahead = live.slice(0, ix).reverse().find(function (p) { return p.zone === 0 && p.x > o.x; });
          if (ahead) nx = Math.min(nx, Math.max(ahead.x - GAP, o.x)); else if (inZone < LIMIT) nx = Math.min(nx, -NH + 0.0005); else nx = Math.min(nx, Math.max(HEAD, o.x));
        }
        RING_X.forEach(function (g) { if (o.x < g && nx >= g) { pulse(g); if (g === -NH) { o.zone = 1; o.flash = 1; inZone++; } if (g === NH) { o.zone = 2; o.flash = 1; inZone--; } } });
        o.x = nx; if (o.x >= 0.995) { o.st = 'done'; o.t = 0; delivered++; pulse(1); }
      });
      for (var q = orbs.length - 1; q >= 0; q--) if (orbs[q].st === 'gone') { funnel.remove(orbs[q].mesh, orbs[q].halo); orbs[q].mat.dispose(); orbs[q].halo.material.dispose(); orbs.splice(q, 1); }
      inG3 = orbs.filter(function (o) { return o.zone === 1; }).length; waiting = orbs.filter(function (o) { return o.zone === 0 && o.x > -0.4; }).length;
    }

    /* focus: which part of the funnel the chosen framework acts on */
    var focus = null, rings1 = false, fade = 1;
    function inFocus(x) { return !focus || (x >= focus[0] - 1e-6 && x <= focus[1] + 1e-6); }
    function readFocus() {
      var f = map.getAttribute('data-focus') || 'all'; rings1 = map.getAttribute('data-rings') === '1';
      if (f === 'all') focus = null; else if (f === 'none') focus = [9, 9]; else { var p = f.split(','); focus = [parseFloat(p[0]), parseFloat(p[1])]; if (focus[1] > -0.2 && focus[1] < 0) focus[1] = -NH; }
      if (lit) { funnel.remove(lit); lit.geometry.dispose(); lit = null; }
      if (focus && focus[0] < 2) { var g = buildGeo(Math.max(-1, focus[0]), Math.min(1, focus[1])); paint(g, 1); lit = new THREE.Mesh(g, litMat); lit.renderOrder = 2; funnel.add(lit); }
      fade = 0.4; kick();
    }
    map.addEventListener('pk-focus', readFocus);

    function applyTheme() {
      var p = PAL[th]; paint(bg, 1); bodyMat.opacity = p.glass; lines.material.color.set(p.mid); lines.material.opacity = p.line;
      litMat.blending = th === 'dark' ? THREE.AdditiveBlending : THREE.NormalBlending; litMat.opacity = th === 'dark' ? 0.42 : 0.30; litMat.needsUpdate = true;
      renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = p.exp;
      wrap.setAttribute('data-f3d-theme', th); if (lit) paint(lit.geometry, 1);
    }

    /* camera: flat-on, turns about the vertical axis only, so the centre line stays level */
    var W = 1, H = 1, yaw = 0.42, drag = null, visible = false, raf = 0, last = 0;
    function size() {
      var b = cv.getBoundingClientRect(); W = Math.max(1, b.width); H = Math.max(1, b.height);
      var dpr = Math.min(window.devicePixelRatio || 1, 2); renderer.setPixelRatio(dpr); renderer.setSize(W, H, false);
      // Leave both label rows and a short leader clear of the widest ring.
      var asp = W / H, hh = Math.max(7.6 * H / W, (RIN * LR + 0.12) * H / Math.max(1,H - 138));
      cam.left = -hh * asp; cam.right = hh * asp; cam.top = hh; cam.bottom = -hh; cam.updateProjectionMatrix();
    }
    /* turning stops well before end-on, so the labels and their lines never run across the funnel */
    function clampYaw(v) { return Math.max(-0.7, Math.min(0.7, v)); }
    function place() { cam.position.set(Math.sin(yaw) * 30, 0, Math.cos(yaw) * 30); cam.lookAt(0, 0, 0); }

    /* labels, alternating above and below, with leader lines */
    var lay = document.createElement('div'); lay.className = 'pk-f3d-labels'; lay.setAttribute('aria-hidden', 'true');
    var svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); svg.setAttribute('class', 'pk-f3d-leaders'); svg.setAttribute('aria-hidden', 'true');
    wrap.appendChild(svg); wrap.appendChild(lay);
    var labs = GATES.map(function (g) {
      var d = document.createElement('div'); d.className = 'pk-f3d-lab' + (g.neck ? ' neck' : ''); d.innerHTML = '<b>' + g.id + '</b><span>' + g.name + '</span>'; lay.appendChild(d);
      var ln = document.createElementNS('http://www.w3.org/2000/svg', 'line'); svg.appendChild(ln); return { g: g, d: d, ln: ln, lx: 0, px: 0, py: 0, on: null };
    });
    var v3 = new THREE.Vector3();
    function layoutLabels() {
      cam.updateMatrixWorld(); var bw = Math.min((W - 28) / 3, 124, Math.max(96, W * 0.15)), gap = bw + 8, bh = 46; svg.setAttribute('viewBox', '0 0 ' + W + ' ' + H);
      labs.forEach(function (o) { var rr = r(o.g.x) * LR * (o.g.up ? 1 : -1); v3.set(o.g.x * LX, rr, 0).project(cam); o.px = (v3.x * 0.5 + 0.5) * W; o.py = (-v3.y * 0.5 + 0.5) * H; o.lx = o.px; });
      [true, false].forEach(function (u) { var side = labs.filter(function (o) { return o.g.up === u; }).sort(function (a, b) { return a.px - b.px; }); for (var it = 0; it < 40; it++) { for (var q = 1; q < side.length; q++) { var d = side[q].lx - side[q - 1].lx; if (d < gap) { var s = (gap - d) / 2; side[q].lx += s; side[q - 1].lx -= s; } } side.forEach(function (o) { o.lx = Math.max(bw / 2 + 4, Math.min(W - bw / 2 - 4, o.lx)); }); } });
      labs.forEach(function (o) {
        var up = o.g.up, on = rings1 || inFocus(o.g.x); if (o.on !== on) { o.on = on; o.d.classList.toggle('lit', !!focus && on); o.ln.setAttribute('class', on ? 'on' : ''); }
        o.d.style.width = bw + 'px'; o.d.style.left = (o.lx - bw / 2) + 'px'; o.d.style.top = up ? '8px' : (H - bh - 8) + 'px';
        var ey = up ? 8 + bh : H - bh - 8; o.ln.setAttribute('x1', o.px); o.ln.setAttribute('y1', o.py); o.ln.setAttribute('x2', o.lx); o.ln.setAttribute('y2', ey);
      });
    }
    /* counter under the figure */
    var stat = document.createElement('p'); stat.className = 'pk-fstat'; var cap = map.querySelector('.pk-fcap'); if (cap && cap.parentNode) cap.parentNode.insertBefore(stat, cap.nextSibling);
    var capI = cap && cap.querySelector('i'); if (capI) capI.textContent = 'Drag sideways to turn.';
    var lastStat = '';
    function setStat() { var t = 'Gold dots are projects. In G3 now: ' + inG3 + ' of ' + LIMIT + ' (the limit of ' + LIMIT + ' is an example). Waiting at G2: ' + waiting + '. Delivered: ' + delivered + '.'; if (t !== lastStat) { lastStat = t; stat.textContent = t; } }

    var tc = new THREE.Color(), tw = new THREE.Color(), tg = new THREE.Color();
    function paintScene() {
      var p = PAL[th];
      orbs.forEach(function (o) {
        var rr = r(o.x) * LR * o.f * (o.zone === 1 ? 0.55 : 1);
        o.mesh.position.set(o.x * LX, rr * Math.cos(o.th), rr * Math.sin(o.th)); o.halo.position.copy(o.mesh.position);
        var hot = o.zone === 1, after = o.zone === 2 ? Math.min(1, 0.5 + (o.x - NH) / 0.5) : 0, on = inFocus(o.x);
        tc.set(p.orb); if (hot) tc.set(th === 'dark' ? 0xffe9a8 : 0xe8b020); if (o.zone === 2) tc.lerp(tw.set(th === 'dark' ? 0xfff6dc : 0xd9a53a), after);
        o.mat.color.copy(tc); o.mat.emissive.set(p.orbEm); o.mat.emissiveIntensity = hot ? 1.1 : 0.5 + after * 0.5 + o.flash * 0.8;
        o.mat.opacity = (o.x < -1 ? Math.max(0, (o.x + 1.12) / 0.12) : 1) * (on ? 1 : 0.55);
        var hm = o.halo.material; hm.map = th === 'dark' ? haloTex : haloTexDark; hm.blending = th === 'dark' ? THREE.AdditiveBlending : THREE.NormalBlending;
        hm.opacity = (th === 'dark' ? (hot ? 0.8 : 0.5) : (hot ? 0.4 : 0.26)) * o.mat.opacity * (o.st === 'done' ? 1 + 0.4 * Math.sin(clock * 6) : 1);
        o.halo.scale.setScalar(o.s * (o.st === 'done' ? 7 : hot ? 6.5 : 5));
      });
      rings.forEach(function (m) {
        var u = m.userData, on = rings1 || inFocus(u.x), pp = PAL[th];
        m.material.color.set(u.neck ? pp.ring : pp.mid); m.material.emissive.set(pp.mid);
        m.material.emissiveIntensity = ((u.neck ? 0.9 : 0.45) + u.pulse * 1.6) * (on ? (focus ? 1.25 : 1) : 0.7); m.material.opacity = on ? 0.98 : 0.8; u.pulse = Math.max(0, u.pulse - 0.03);
      });
      bodyMat.opacity = PAL[th].glass * (focus ? 0.8 : 1);
      neckGlow.material.opacity = (th === 'dark' ? 0.35 : 0) + 0.1 * Math.sin(clock * 2.2);
    }
    function draw(t) {
      var dt = Math.min(0.05, (t - last) / 1000 || 0); last = t;
      if (!REDUCED) step(dt);
      if (fade < 1) fade = Math.min(1, fade + 0.08);
      litMat.opacity = (th === 'dark' ? 0.42 : 0.30) * fade;
      paintScene(); place(); renderer.render(scene, cam); layoutLabels(); setStat();
    }
    function loop(t) { raf = 0; draw(t || 0); if (visible && !document.hidden && !REDUCED) raf = requestAnimationFrame(loop); else if (fade < 1) raf = requestAnimationFrame(loop); }
    function kick() { if (!raf) raf = requestAnimationFrame(loop); }
    if (REDUCED) { for (var s2 = 0; s2 < 700; s2++) step(0.05); }
    new MutationObserver(function () { var t2 = theme(); if (t2 !== th) { th = t2; applyTheme(); kick(); } }).observe(root, { attributes: true, attributeFilter: ['data-theme'] });
    window.addEventListener('resize', function () { size(); kick(); });
    if ('IntersectionObserver' in window) new IntersectionObserver(function (es) { visible = es[0].isIntersecting; if (visible) kick(); }).observe(wrap); else visible = true;
    document.addEventListener('visibilitychange', kick);
    cv.addEventListener('pointerdown', function (e) { drag = { x: e.clientX, a: yaw }; try { cv.setPointerCapture(e.pointerId); } catch (_) { } });
    cv.addEventListener('pointermove', function (e) { if (!drag) return; yaw = clampYaw(drag.a - (e.clientX - drag.x) * 0.008); kick(); });
    function end() { drag = null; } cv.addEventListener('pointerup', end); cv.addEventListener('pointercancel', end);
    cv.addEventListener('keydown', function (e) { var h = true; if (e.key === 'ArrowLeft') yaw = clampYaw(yaw - 0.15); else if (e.key === 'ArrowRight') yaw = clampYaw(yaw + 0.15); else if (e.key === 'Home') yaw = 0.42; else h = false; if (h) { e.preventDefault(); kick(); } });
    applyTheme(); size(); readFocus(); map.classList.add('has3d'); size(); try { draw(0); } catch (e) { }
    return true;
  }
})();
