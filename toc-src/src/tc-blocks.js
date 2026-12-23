/* Theory of Constraints academy: custom content blocks: embedded tools, live 3D lines and Thinking Process examples. */
(function (g) {
  var JD = g.JD = g.JD || {}, CB = JD.customBlocks = JD.customBlocks || {}, h = JD.ui.h, esc = JD.viz.esc;
  CB.tool = function (b) { var n = h('section', { class: 'jd-box jk-embed' }, '<h4>Practice \u00b7 ' + esc(b.title || (JD.tools.list.filter(function (t) { return t[0] === b.name; })[0] || [0, b.name])[1]) + '</h4>' + (b.intro ? '<p>' + b.intro + '</p>' : '')); var host = h('div'); n.appendChild(host); setTimeout(function () { if (b.name === 'tp') JD.tp.studio(host, { onSave: function () { JD.store.markPractice('tp'); } }); else if (b.name === 'mixgame') JD.tools.mix(host, { game: true }); else JD.tools[b.name](host); }, 0); return n; };
  /* a live 3D line: cfg is 'factory' (the steel cell), 'five' (a five-station line) or a config object */
  CB.line3d = function (b) { var n = h('div', { class: 'jd-simhost' }); setTimeout(function () { var cfg = typeof b.cfg === 'string' ? JD.toc.LINES[b.cfg]() : JD.toc.normalize(b.cfg || JD.toc.factory()); if (b.acts) cfg = JD.toc.applyActions(cfg, b.acts).cfg; if (b.mode) cfg.release.mode = b.mode; JD.simui.live(n, cfg, b); }, 0); return n; };
  CB.tpex = function (b) { var f = h('figure', { class: 'fig' }); f.innerHTML = JD.tp.example(b.kind) + (b.caption ? '<figcaption>' + esc(b.caption) + '</figcaption>' : ''); return f; };
})(typeof window !== 'undefined' ? window : globalThis);
