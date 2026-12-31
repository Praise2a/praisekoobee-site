/* Shared navigation behaviour: dropdowns (mouse, touch, keyboard), phone menu, current-page marker.
   Loaded on every page after the markup written by nav-src/build_nav.py. */
(function () {
  var nav = document.querySelector('.nav');
  if (!nav) return;
  var path = location.pathname.replace(/index\.html$/, '');

  /* Shared editorial navigation only. Local application shells (including the
     frozen Takt Time Challenge) keep their existing header and layout. */
  var normalizedPath = path.replace(/\/index\.html$/, '/');
  var frozenApp = /^\/reliabilityworks(?:\/|$)/.test(normalizedPath) ||
    /^\/lean-games\/[^/.]+(?:\/|$)/.test(normalizedPath);
  var menuRoot = document.getElementById('menu');
  var menuInner = menuRoot && menuRoot.querySelector('.inner');
  var topList = nav.querySelector('.wrap > ul');
  var enhanced = !frozenApp && !!(topList && menuInner && topList.querySelector('a[data-sec="hub"]'));
  // Shared guide destinations are available even on earlier editorial pages
  // that have not yet regenerated the canonical header markup.
  function guideLink(id, after, href, title, detail, desktop) {
    var container = document.getElementById(id);
    if (!container || container.querySelector('a[href="' + href + '"]')) return;
    var origin = container.querySelector('a[href="' + after + '"]');
    if (!origin) return;
    var link = document.createElement('a'); link.href = href;
    if (desktop) { var b = document.createElement('b'); b.textContent = title; link.appendChild(b); }
    else link.appendChild(document.createTextNode(title));
    var small = document.createElement('small'); small.textContent = detail; link.appendChild(small);
    origin.insertAdjacentElement('afterend', link);
  }
  if (enhanced) {
    ['dd','m'].forEach(function(prefix) {
      var desktop = prefix === 'dd';
      guideLink(prefix+'-simulators','/simulators/','/simulators/guides/','All Simulator Help Guides','35 guides, controls and worked examples',desktop);
      guideLink(prefix+'-simulators','/simulators/#course-simulators','/simulators/guides/#course-guides','Course simulator guides','Walkthroughs for all 12 Lean Sensei studios',desktop);
      guideLink(prefix+'-hub','/learning-hub/#pathways','/simulators/guides/','Simulator Help Guides','Find guides for every game and lab',desktop);
    });
  }
  /* Skip link target: give the page's main landmark the id the link points to. */
  var mn = document.querySelector('main');
  if (mn && !mn.id && !document.getElementById('main')) mn.id = 'main';

  /* Mark the section the visitor is in. */
  var SECTIONS = [
    ['home', /^\/$/],
    ['method', /^\/frameworks\//],
    ['hub', /^\/(learning-hub|lean-sensei|lean-games|consulting|library|assessment)\//],
    ['insights', /^\/(?:learning-hub\/articles|leadership-case-studies)\//],
    ['advisory', /^\/advisory\//],
    ['about', /^\/about\//],
    ['simulators', /^\/simulators(?:\/|$)/],
    ['search', /^\/search(?:\/|$)/],
    ['dashboard', /^\/dashboard(?:\/|$)/]
  ];
  var cur = '';
  SECTIONS.forEach(function (s) { if (s[1].test(path)) cur = s[0]; });
  if (enhanced && /^\/six-sigma-sensei(?:\/|$)/.test(path)) cur = 'hub';
  if (enhanced && /^\/(lean-games|learning-hub\/engineering-lab)\//.test(path)) cur = 'simulators';
  nav.querySelectorAll('a.link[data-sec]').forEach(function (a) {
    a.classList.toggle('on', a.getAttribute('data-sec') === cur);
  });
  if (enhanced) {
    var navDestinations = nav.querySelectorAll('a.link[data-sec], a.pk-search-shortcut');
    var phoneDestinations = menuInner.querySelectorAll('a.m');
    function markCurrent(a) {
      var href = a.getAttribute('href');
      var exact = href === path;
      var section = a.getAttribute('data-sec');
      if (exact) a.setAttribute('aria-current', 'page');
      else if (section && section === cur) a.setAttribute('aria-current', 'location');
      else a.removeAttribute('aria-current');
      if (a.classList.contains('m')) a.classList.toggle('on', exact || !!(section && section === cur));
    }
    Array.prototype.forEach.call(navDestinations, markCurrent);
    Array.prototype.forEach.call(phoneDestinations, markCurrent);
  }

  /* Pages that carry their own contact form keep the visitor there. */
  var local = document.getElementById('contact') && document.getElementById('enquireform') ? '#contact'
            : document.getElementById('enquire') ? '#enquire' : '';
  if (local) document.querySelectorAll('a[data-contact]').forEach(function (a) { a.setAttribute('href', local); });

  /* Desktop dropdowns */
  var items = Array.prototype.slice.call(nav.querySelectorAll('li.has-drop'));
  function place(li) {
    var d = li.querySelector('.drop'); if (!d) return;
    d.style.transform = '';
    var shown = d.style.display; d.style.display = 'block';
    var r = d.getBoundingClientRect(), vw = document.documentElement.clientWidth, shift = 0;
    if (r.right > vw - 16) shift = vw - 16 - r.right;
    if (r.left + shift < 16) shift = 16 - r.left;
    d.style.display = shown;
    if (shift) d.style.transform = 'translateX(' + Math.round(shift) + 'px)';
  }
  function setDrop(li, open) {
    var c = li.querySelector('.caret');
    if (open) { items.forEach(function (o) { if (o !== li) setDrop(o, false); }); place(li); }
    li.classList.toggle('open', open);
    if (c) c.setAttribute('aria-expanded', String(open));
  }
  items.forEach(function (li) {
    var c = li.querySelector('.caret');
    c.addEventListener('click', function (e) { e.stopPropagation(); setDrop(li, !li.classList.contains('open')); });
    li.addEventListener('mouseenter', function () { place(li); });
    li.addEventListener('mouseleave', function () { li.classList.remove('shut'); });
    li.querySelector('.drop').addEventListener('click', function (e) {
      if (e.target.closest('a')) { setDrop(li, false); li.classList.add('shut'); }
    });
    /* Arrow keys move through the links of an open panel. */
    li.addEventListener('keydown', function (e) {
      if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return;
      var links = Array.prototype.slice.call(li.querySelectorAll('.drop a'));
      if (!links.length) return;
      var i = links.indexOf(document.activeElement);
      if (e.target === c && e.key === 'ArrowDown') { setDrop(li, true); links[0].focus(); e.preventDefault(); return; }
      if (i < 0) return;
      e.preventDefault();
      var n = e.key === 'ArrowDown' ? Math.min(links.length - 1, i + 1) : Math.max(0, i - 1);
      links[n].focus();
    });
  });
  document.addEventListener('click', function (e) { items.forEach(function (li) { if (!li.contains(e.target)) setDrop(li, false); }); });
  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape') return;
    items.forEach(function (li) {
      if (li.classList.contains('open')) { setDrop(li, false); var c = li.querySelector('.caret'); if (c) c.focus(); }
    });
  });

  /* Phone menu */
  var toggle = document.getElementById('navtoggle');
  var menu = document.getElementById('menu');
  if (!toggle || !menu) return;
  function setMenu(open) {
    menu.hidden = !open;
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    document.body.classList.toggle('locked', open);
  }
  toggle.addEventListener('click', function () { setMenu(menu.hidden); });
  menu.addEventListener('click', function (e) { if (e.target.closest('a')) setMenu(false); });
  Array.prototype.forEach.call(menu.querySelectorAll('.msubt'), function (b) {
    var t = document.getElementById(b.getAttribute('aria-controls'));
    if (t) b.addEventListener('click', function () { var o = t.hidden; t.hidden = !o; b.setAttribute('aria-expanded', String(o)); });
  });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !menu.hidden) { setMenu(false); toggle.focus(); } });
  // Never infer that the desktop header fits from the viewport alone.
  // Measure the intrinsic desktop row (including each top-level link and the
  // CTA), then select compact mode before painting. The shared mobile menu
  // remains reachable at large text sizes and when fonts finish loading.
  function fitNavigation() {
    if (!enhanced) {
      if (window.innerWidth > 1099 && !menu.hidden) setMenu(false);
      return;
    }
    nav.removeAttribute('data-pk-nav-compact');
    menu.removeAttribute('data-pk-nav-compact');
    var compact = window.innerWidth < 1240;
    if (!compact) {
      var wrap = nav.querySelector('.wrap');
      var style = getComputedStyle(wrap);
      var edge = wrap.getBoundingClientRect();
      var left = edge.left + (parseFloat(style.paddingLeft)||0);
      var right = edge.right - (parseFloat(style.paddingRight)||0);
      var visible = Array.prototype.slice.call(wrap.querySelectorAll(':scope > a,:scope > button,:scope > ul > li')).map(function(el){return el.getBoundingClientRect();}).filter(function(r){return r.width>0 && r.height>0;}).sort(function(a,b){return a.left-b.left;});
      compact = visible.some(function(r,i){return r.left<left-1 || r.right>right+1 || (i && r.left<visible[i-1].right-1);});
    }
    if (compact) {
      nav.setAttribute('data-pk-nav-compact','');
      menu.setAttribute('data-pk-nav-compact','');
      items.forEach(function(li){setDrop(li,false);});
    } else if (!menu.hidden) setMenu(false);
  }
  window.addEventListener('resize',fitNavigation);
  window.addEventListener('pk-themechange',fitNavigation);
  if (enhanced) {
    fitNavigation();
    if (document.fonts) {
      document.fonts.ready.then(fitNavigation);
      if (document.fonts.addEventListener) document.fonts.addEventListener('loadingdone',fitNavigation);
    }
    // theme.js adds the theme switch after nav.js initializes.
    window.addEventListener('DOMContentLoaded',fitNavigation);
  }
})();

/* Phone width: stack simple content tables (no merged cells) so no column is cut off.
   Each cell gets its column heading as a label. Tables with merged cells, the Six Sigma
   worksheets and anything inside .no-stack keep their sideways scroll. */
(function () {
  var mq = window.matchMedia('(max-width:720px)');
  function prep() {
    document.querySelectorAll('main table, article table, .wrap table').forEach(function (t) {
      if (t.dataset.stack || t.closest('.no-stack,[class^="ss-"],[class*=" ss-"],[class^="ssx-"],[class*=" ssx-"],.fs-sim,.dtab-keep') ) return;
      if (t.querySelector('[colspan],[rowspan]')) return;
      var heads = t.querySelectorAll('thead th');
      if (!heads.length) return;
      var labels = Array.prototype.map.call(heads, function (h) { return h.textContent.trim(); });
      if (labels.length < 3 || labels.length > 7) return;
      var ok = true;
      t.querySelectorAll('tbody tr').forEach(function (r) {
        if (r.children.length !== labels.length) ok = false;
      });
      if (!ok) return;
      t.querySelectorAll('tbody tr').forEach(function (r) {
        Array.prototype.forEach.call(r.children, function (c, i) { c.setAttribute('data-label', labels[i]); });
      });
      t.dataset.stack = '1';
    });
  }
  function go() { prep(); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', go); else go();
})();

/* Ask Praise AI launcher. Site configuration gates the floating coach; the
   frozen Takt Time app and assessment paths never load it. */
(function(){
  var p=location.pathname;
  if(/^\/lean-games\/takt-time-challenge(?:\/|$)/.test(p)||(p.indexOf('/learning-hub/ask-praise/')===0||p.indexOf('/learning-hub/ask-lean-sensei/')===0)||
     /(?:\/assessment\/|\/practice-exam\/|\/certificate\/)/.test(p))return;
  function loadCoach(){
    if(!document.body||document.querySelector('script[data-pk-coach-loader]'))return;
    fetch('/learning-hub/ask-praise/host.json?v=1',{cache:'no-store',credentials:'same-origin'}).then(function(r){return r.ok?r.json():null;}).then(function(c){
      if(!c||c.status!=='active'||typeof c.url!=='string')return;
      window.__pkLeanCoachConfig=c;
      var s=document.createElement('script');s.src='/learning-hub/ask-praise/widget.js?v=1';s.defer=true;s.dataset.pkCoachLoader='1';document.head.appendChild(s);
    }).catch(function(){});
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',loadCoach,{once:true});else loadCoach();
})();
