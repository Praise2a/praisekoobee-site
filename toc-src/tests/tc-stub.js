/* harness stub: minimal content so the engine can start before the real content exists */
(function (g) { var JD = g.JD, B = JD.b, C = JD.content;
  for (var n = 1; n <= 10; n++) C.levels[n] = { title: JD.cfg.levelTitles[n], color: '#D9A441', intro: 'Stub', objectives: ['x'], lessons: [{ id: n + '.1', title: 'Stub lesson', blocks: [B.p('x'), B.widget('capacity'), B.fig('fivesteps'), B.sim({ mode: 'B', modes: ['B'] }), B.line3d({ cfg: 'five' }), B.tool('bottleneck'), B.tpex('crt')] }] };
  var A = JD.acts = { meta: {} }; JD.customActs = {}; for (var i = 1; i <= 20; i++) { A.meta[i] = 'Stub ' + i; A[i] = { title: 'Stub', intro: 'x', steps: [{ q: 'q', opts: [['a', 1, 'r'], ['b', 0, 'w']], exp: 'e' }] }; }
})(globalThis);
