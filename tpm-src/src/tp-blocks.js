/* Total Productive Maintenance academy: custom content blocks. A tool embedded in a lesson is the same working tool as on the tools page. */
(function (g) {
  var JD = g.JD = g.JD || {}, CB = JD.customBlocks = JD.customBlocks || {}, h = JD.ui.h, esc = JD.viz.esc;
  CB.tool = function (b) { var tp = /^tpl:/.test(b.name) ? b.name.slice(4) : null, t = tp ? [0, (JD.tpl.schemas[tp] || {}).title || tp] : (JD.tools.list.filter(function (x) { return x[0] === b.name; })[0] || [0, b.name]); var n = h('section', { class: 'jd-box jk-embed' }, '<h4>Practice \u00b7 ' + esc(b.title || t[1]) + '</h4>' + (b.intro ? '<p>' + b.intro + '</p>' : '')); var host = h('div'); n.appendChild(host); setTimeout(function () { if (tp) { if (JD.tpl.schemas[tp]) JD.tools.editor(host, tp); } else if (JD.tools[b.name]) JD.tools[b.name](host); }, 0); return n; };
})(typeof window !== 'undefined' ? window : globalThis);
