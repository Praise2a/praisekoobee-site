/* Custom content blocks: embedded tools and decision scenarios. */
(function (g) {
  var JD = g.JD = g.JD || {}, B = JD.b, CB = JD.customBlocks = JD.customBlocks || {};
  var TL = JD.tools; TL.hypothesis = TL.hxb; TL.a3 = function (h) { TL.editor(h, 'a3'); }; TL.hansei = function (h) { TL.editor(h, 'hansei'); };
  CB.tool = function (b) { var n = JD.ui.h('section', { class: 'jd-box jk-embed' }, '<h4>Practice · ' + JD.viz.esc(b.name) + '</h4>' + (b.intro ? '<p>' + b.intro + '</p>' : '')); var host = JD.ui.h('div'); n.appendChild(host); JD.tools[b.name](host); return n; };
  CB.scen = function (b) { var n = JD.ui.h('section', { class: 'jd-box jk-embed' }, '<h4>Practice · decisions</h4>' + (b.intro ? '<p>' + b.intro + '</p>' : '')); var host = JD.ui.h('div'); n.appendChild(host); JD.scen.run(host, b.set, function (pct, pass) { if (pass && b.practice) JD.store.markPractice(b.practice); }); return n; };
})(typeof window !== 'undefined' ? window : globalThis);
