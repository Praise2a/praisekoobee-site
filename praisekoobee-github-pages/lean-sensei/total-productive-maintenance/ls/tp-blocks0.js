/* Total Productive Maintenance academy: block helpers used by the content files (no logic). */
(function (g) {
  var JD = g.JD = g.JD || {}, B = JD.b;
  B.tool = function (name, intro) { return { t: 'tool', name: name, intro: intro }; };
  B.lnk = function (href, text) { return '<a href="' + href + '">' + text + '</a>'; };
})(typeof window !== 'undefined' ? window : globalThis);
