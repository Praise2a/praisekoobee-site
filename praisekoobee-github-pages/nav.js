/* Shared navigation behaviour: dropdowns (mouse, touch, keyboard), phone menu, current-page marker.
   Loaded on every page after the markup written by nav-src/build_nav.py. */
(function () {
  var nav = document.querySelector('.nav');
  if (!nav) return;
  // Include both the visible monogram and wordmark for voice navigation.
  var homeBrand = nav.querySelector('a.brand[href="/"]');
  if (homeBrand && homeBrand.querySelector('.mono') && homeBrand.querySelector('.bname')) {
    if (homeBrand.textContent.replace(/\s/g,'') === 'PKPraiseKoobee') {
      homeBrand.querySelector('.mono').after(' ');
      var surname = homeBrand.querySelector('.bname small');
      if (surname) surname.before(' ');
    }
    homeBrand.setAttribute('aria-label', 'PK Praise Koobee – Home');
  }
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
  // One canonical information architecture for existing editorial headers.
  // Preserve the underlying page routes and standalone application chrome.
  var groups = {
    method: {overview:['Method overview','/frameworks/','See how all eight frameworks work together'], groups:[
      ['Portfolio & strategy',[
        ['Dual-Funnel Stage-Gate System','/frameworks/g-framework/','G-Framework: portfolio governance and G3 WIP limit','01'],
        ['Connected-Plant Maturity Model','/frameworks/higher-sid/','H.I.G.H.E.R. S.I.D.: cross-department systems thinking','06']]],
      ['Measurement & performance',[
        ['Actionable KPI Architecture','/frameworks/post-at-lab/','POST AT LAB: performance measurement','04'],
        ['SCALE','/frameworks/scale/','Yield targets by product mix','08'],
        ['DIFT Downtime Index','/frameworks/dift-index/','Prioritize downtime and reliability losses','02']]],
      ['Investment & implementation',[
        ['One-Page Gate Case','/frameworks/profit/','PROFIT: capital and gate decisions','03'],
        ['G2 Readiness Filter','/frameworks/petrol/','PETROL: feasibility and operational readiness','05'],
        ['4D Capital Revalidation Protocol','/frameworks/4d-approach/','Discover, Design, Decide, Deliver','07']]]
    ]},
    hub: {overview:['Learning Hub','/learning-hub/','Explore all professional learning resources'], groups:[
      ['Learn',[
        ['Lean Sensei','/lean-sensei/','Twelve courses with worked arithmetic'],
        ['Six Sigma Sensei','/six-sigma-sensei/','Belt training and practice exams'],
        ['Learning pathways','/learning-hub/#pathways','Find a professional objective or role-based starting point'],
        ['Training resources','/learning-hub/#learn','Courses and professional development']]],
      ['Apply & develop',[
        ['Industry Toolkits','/consulting/','99 consulting frameworks, explained'],
        ['Templates and Tools','/library/templates/','Practical tools and downloadable forms'],
        ['Self-Assessment','/assessment/','Assess operational excellence maturity'],
        ['My Learning','/dashboard/','Resume your learning and track progress']]],
      ['Reference',[
        ['Glossary','/library/glossary/','Lean terms and worked definitions'],
        ['Industry Metrics','/library/industry-metrics/','Formulas, calculators and examples'],
        ['Questions and Answers','/library/qa/','Practical Lean questions'],
        ['Knowledge Library','/learning-hub/articles/','Find articles and professional perspectives'],
        ['Simulator Help Guides','/simulators/guides/','Walkthroughs for all 35 applications']]]
    ]},
    simulators:{overview:['All Simulations','/simulators/','Explore all 35 applications'], groups:[
      ['Management',[
        ['Plant Manager Simulator','/lean-games/plant-manager/','Run a pipe mill'],
        ['ReliabilityWorks','/reliabilityworks/','Manage maintenance and reliability']]],
      ['Engineering',[
        ['Engineering Lab','/learning-hub/engineering-lab/','11 engineering laboratories'],
        ['Applied Statistics & Analytics Lab','/lean-games/statistical-engineering-lab/','Statistical engineering studies'],
        ['SPC & Process Capability','/lean-games/spc-lab/','Study quality and process variation'],
        ['Reliability Engineering','/lean-games/reliability-lab/','Study asset reliability']]],
      ['Interactive learning',[
        ['Lean Games','/lean-games/','Ten interactive Lean games'],
        ['Course Simulators','/simulators/#course-simulators','Twelve embedded course exercises'],
        ['Simulator Help Guides','/simulators/guides/','All 35 guides'],
        ['Engineering Lab guides','/learning-hub/engineering-lab/help.html','Laboratory walkthroughs'],
        ['Lean Games guides','/lean-games/help.html','Gameplay and scoring'],
        ['Course simulator guides','/simulators/guides/#course-guides','All twelve course guides']]]
    ]},
    insights:{overview:['Knowledge Library','/learning-hub/articles/','Search published insights and technical resources'], groups:[
      ['Leadership & strategy',[
        ['Executive leadership','/learning-hub/articles/?category=executive-leadership','Leadership essays and perspectives'],
        ['Strategy execution','/learning-hub/articles/?category=strategy-execution','Strategy and deployment'],
        ['Performance management','/learning-hub/articles/?category=performance-management','KPIs and measurement'],
        ['Professional case studies','/learning-hub/articles/?category=professional-case-studies','Leadership evidence and operational results'],
        ['Leadership case studies','/leadership-case-studies/','Read the three professional evidence portfolios'],
        ['The Operating Brief','/#brief','Operational excellence newsletter']]],
      ['Engineering & improvement',[
        ['Operational excellence','/learning-hub/articles/?category=operational-excellence','Continuous improvement'],
        ['Lean manufacturing','/learning-hub/articles/?category=lean-manufacturing','Lean principles and applications'],
        ['Quality engineering','/learning-hub/articles/?category=quality-engineering','Statistical and quality resources'],
        ['Reliability engineering','/learning-hub/articles/?category=reliability-engineering','Maintenance and reliability']]]
    ]}
  };
  function link(entry,desktop) {
    var a=document.createElement('a'); a.href=entry[1];
    if(entry[3]) a.dataset.pkFrameworkNumber=entry[3];
    if(desktop){var b=document.createElement('b');b.textContent=entry[0];a.appendChild(b);}
    else a.appendChild(document.createTextNode(entry[0]));
    var small=document.createElement('small');small.textContent=entry[2];a.appendChild(small);
    return a;
  }
  if (enhanced) Object.keys(groups).forEach(function(key){
    var data=groups[key],desktop=document.getElementById('dd-'+key),mobile=document.getElementById('m-'+key);
    if(desktop){
      var panel=desktop.querySelector('.dp');
      if(panel){
        desktop.classList.add('pk-nav-grouped');
        panel.textContent='';
        var overview=link(data.overview,true);overview.classList.add('pk-nav-overview');panel.appendChild(overview);
        var cols=document.createElement('div');cols.className='dcols pk-nav-columns';
        cols.style.setProperty('--pk-nav-columns',String(data.groups.length));
        data.groups.forEach(function(group){
          var col=document.createElement('div');col.className='dcol';
          var heading=document.createElement('p');heading.className='dh';heading.textContent=group[0];col.appendChild(heading);
          group[1].forEach(function(entry){col.appendChild(link(entry,true));});cols.appendChild(col);
        });panel.appendChild(cols);
      }
    }
    if(mobile){
      mobile.classList.add('pk-nav-grouped');mobile.textContent='';
      var over=link(data.overview,false);over.classList.add('pk-nav-overview');mobile.appendChild(over);
      data.groups.forEach(function(group){
        var heading=document.createElement('p');heading.className='mh';heading.textContent=group[0];mobile.appendChild(heading);
        group[1].forEach(function(entry){mobile.appendChild(link(entry,false));});
      });
    }
  });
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
  if (enhanced && /^\/(lean-games|learning-hub\/engineering-lab|reliabilityworks)\//.test(path)) cur = 'simulators';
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
    if(open) li.classList.remove('shut');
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
      if (li.classList.contains('open') || li.matches(':hover')) { setDrop(li, false); li.classList.add('shut'); var c = li.querySelector('.caret'); if (c) c.focus(); }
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
    var compact = window.innerWidth < 1240;
    // Compact is mandatory below this threshold. Font-ready/theme/resize
    // callbacks cannot change that decision, so avoid toggling the attributes
    // and closing already hidden desktop dropdowns on every callback.
    if (compact && nav.hasAttribute('data-pk-nav-compact') && menu.hasAttribute('data-pk-nav-compact')) return;
    nav.removeAttribute('data-pk-nav-compact');
    menu.removeAttribute('data-pk-nav-compact');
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
      var s=document.createElement('script');s.src='/learning-hub/ask-praise/widget.js?v=gate-clearance1';s.defer=true;s.dataset.pkCoachLoader='1';document.head.appendChild(s);
    }).catch(function(){});
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',loadCoach,{once:true});else loadCoach();
})();
