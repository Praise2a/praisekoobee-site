/* Custom content blocks: embedded tools and decision scenarios. */
(function (g) {
  var JD = g.JD = g.JD || {}, B = JD.b;
  B.tool = function (name, intro) { return { t: 'tool', name: name, intro: intro }; };
  B.scen = function (set, intro, practice) { return { t: 'scen', set: set, intro: intro, practice: practice }; };
  B.lnk = function (href, text) { return '<a href="' + href + '">' + text + '</a>'; };
})(typeof window !== 'undefined' ? window : globalThis);
