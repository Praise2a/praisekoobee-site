/* Content block helpers. Content files use these; no logic. */
(function (g) {
  var JD = g.JD = g.JD || {};
  var B = JD.b = {
    p: function (x) { return { t: 'p', x: x }; }, h: function (x) { return { t: 'h', x: x }; }, ul: function (a) { return { t: 'ul', items: a }; }, ol: function (a) { return { t: 'ol', items: a }; },
    note: function (x) { return { t: 'note', x: x }; }, table: function (head, rows) { return { t: 'table', head: head, rows: rows }; }, box: function (title, items) { return { t: 'box', title: title, items: items }; },
    check: function (q, right, wrong, exp) { return { t: 'check', q: q, opts: [right].concat(wrong), ans: 0, exp: exp }; }, widget: function (id, v) { return { t: 'widget', id: id, v: v }; },
    fig: function (kind, caption, arg) { return { t: 'fig', kind: kind, caption: caption, arg: arg }; }, act: function (n) { return { t: 'act', n: n }; },
    worked: function (title, steps, result) { return { t: 'worked', title: title, steps: steps, result: result }; }, formula: function (name, expr, vars, units) { return { t: 'formula', name: name, expr: expr, vars: vars, units: units }; },
    topic: function (o) { o.t = 'topic'; return o; }, sim: function (o) { o = o || {}; o.t = 'sim'; return o; }, rca: function (id) { return { t: 'rca', id: id }; }, src: function (a) { return { t: 'src', items: a.map(function (x) { return Array.isArray(x) ? x[0] : x; }) }; }
  };
  var p = B.p, h = B.h, ul = B.ul, ol = B.ol, note = B.note, table = B.table, check = B.check, fig = B.fig, box = B.box, act = B.act, widget = B.widget, worked = B.worked, formula = B.formula, topic = B.topic, sim = B.sim, rca = B.rca;
  JD.content = JD.content || { levels: {}, cases: {} };
})(typeof window !== "undefined" ? window : globalThis);
