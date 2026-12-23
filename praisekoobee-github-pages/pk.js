/* Interactive Koobee Method map (home page and /frameworks/).
   Each .pk-fw button carries data-* text; choosing one fills the detail panel. */
(function () {
  var maps = document.querySelectorAll('.pk-map');
  Array.prototype.forEach.call(maps, function (map) {
    var btns = map.querySelectorAll('.pk-fw');
    var box = map.querySelector('.pk-detail');
    if (!btns.length || !box) return;
    var t = box.querySelector('h3'), p = box.querySelector('.pd-text'), pp = box.querySelector('.pp'), pr = box.querySelector('.pd-prob'), a = box.querySelector('a.pk-link');
    function show(b) {
      Array.prototype.forEach.call(btns, function (x) { x.classList.toggle('on', x === b); x.setAttribute('aria-pressed', String(x === b)); });
      t.textContent = b.getAttribute('data-name');
      pp.textContent = b.getAttribute('data-stage');
      pr.textContent = b.getAttribute('data-problem');
      p.textContent = b.getAttribute('data-text');
      a.setAttribute('href', b.getAttribute('data-href'));
      a.textContent = b.getAttribute('data-link') + ' \u2192';
    }
    Array.prototype.forEach.call(btns, function (b) {
      b.addEventListener('click', function () { show(b); });
      b.addEventListener('mouseenter', function () { if (window.matchMedia('(hover:hover)').matches) show(b); });
      b.addEventListener('focus', function () { show(b); });
    });
    show(btns[0]);
  });
})();
