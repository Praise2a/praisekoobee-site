/* The 3D line in the Jidoka simulator: a view of the simulator's own run (jd-3d.js draws it) with camera buttons.
   JD.sim3d(host, {onReady}) -> { show(sim, reveal), ok() }. The simulator form, decisions and event history stay as they are. */
(function (g) {
  var JD = g.JD = g.JD || {};
  JD.sim3d = function (host, o) {
    var view = null, raf = 0, lastT = 0, cur = null, rev = false, failed = false;
    host.innerHTML = '<div class="jd-v3"><div class="jd-v3-view"></div><div class="jd-v3-cam" role="group" aria-label="Camera"><button type="button" class="jd-btn" data-c="overview">Overview</button><button type="button" class="jd-btn" data-c="front">Stations 1 to 3</button><button type="button" class="jd-btn" data-c="inspection">Inspection</button><button type="button" class="jd-btn" data-c="dock">Dispatch</button><button type="button" class="jd-btn" data-c="top">From above</button><span class="jd-gap"></span><button type="button" class="jd-btn" data-n="l" aria-label="Turn left">&#8630;</button><button type="button" class="jd-btn" data-n="r" aria-label="Turn right">&#8631;</button><button type="button" class="jd-btn" data-n="i" aria-label="Zoom in">+</button><button type="button" class="jd-btn" data-n="o" aria-label="Zoom out">&minus;</button></div><p class="jd-sub">The lamp over each station is green while it runs, amber when assistance is called and red when the line is stopped. The orange-vested responder walks from the team leader desk to the station in the time the model gives for the response. Press Start, or tick "Let me make each decision" to be the one who chooses at every alarm.</p></div>';
    var box = host.firstChild;
    function mk() {
      if (view || failed || !host.isConnected) return; var vh = box.querySelector('.jd-v3-view'); if (!g.JD3D) { g.addEventListener('jd3d-ready', mk, { once: true }); return; }
      view = g.JD3D.create(vh, { label: 'Real-time 3D view of a six-station line with an andon light at each station. The event history and figures beside it list the same run.' });
      if (!view) { failed = true; box.style.display = 'none'; return; }
      if (cur) view.show(cur, rev); if (o && o.onReady) o.onReady();
    }
    box.addEventListener('click', function (e) { var b = e.target.closest('button'); if (!b || !view) return; var c = b.getAttribute('data-c'), n = b.getAttribute('data-n'); if (c) view.camera(c); else if (n === 'l') view.nudge(0.25); else if (n === 'r') view.nudge(-0.25); else if (n === 'i') view.nudge(0, 0.8); else if (n === 'o') view.nudge(0, 1.25); });
    function frame(ts) { raf = 0; if (!host.isConnected) { if (view) view.dispose(); view = null; return; } var dt = lastT ? Math.min(0.1, (ts - lastT) / 1000) : 0.016; lastT = ts; if (view) view.render(dt); raf = g.requestAnimationFrame(frame); }
    mk(); raf = g.requestAnimationFrame(frame);
    return { show: function (sim, reveal) { cur = sim; rev = reveal; if (view) view.show(sim, reveal); }, ok: function () { return !!view; }, get view() { return view; } };
  };
})(typeof window !== 'undefined' ? window : globalThis);
