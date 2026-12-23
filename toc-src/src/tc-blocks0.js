/* Theory of Constraints academy: block helpers used by the content files (no logic). */
(function (g) {
  var JD = g.JD = g.JD || {}, B = JD.b;
  B.tool = function (name, intro) { return { t: 'tool', name: name, intro: intro }; };
  B.line3d = function (o) { o = o || {}; o.t = 'line3d'; return o; };
  B.tpex = function (kind, caption) { return { t: 'tpex', kind: kind, caption: caption }; };
  B.lnk = function (href, text) { return '<a href="' + href + '">' + text + '</a>'; };
})(typeof window !== 'undefined' ? window : globalThis);
