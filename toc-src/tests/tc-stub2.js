(function (g) { var JD = g.JD, A = JD.assess, K = JD.capstone; for (var n = 1; n <= 10; n++) A.mc(n, n + '.1', 'Q', 'right', ['w1', 'w2'], 'exp');
  K.WEIGHTS = { 1: 100 }; K.PARTS = { 1: 'All' }; K.items = [{ id: 'a', part: 1, pts: 1, type: 'num', q: 'n', unit: 'u', calc: function () { return 2; }, tol: 0.1, exp: 'e' }]; K.data = {}; K.recommend = { 1: 'r' }; K.intro = function (w, o) { w.appendChild(o.h('p', null, 'intro')); }; K.init();
})(globalThis);
