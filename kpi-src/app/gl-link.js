/* Adds a link from a Glossary term to its Industry Metrics entry (formula, worked example, calculator).
   Built by kpi-src/build.py; the map below lists glossary term id -> [[metric id, metric name], ...]. */
(function(){
  var MAP=/*MAP*/{};
  function add(){
    var m=/^#\/term\/([a-z0-9-]+)/.exec(location.hash||''); if(!m||!MAP[m[1]]) return;
    var def=document.getElementById('gl-short'); if(!def||document.getElementById('gl-kpi-link')) return;
    var p=document.createElement('p'); p.id='gl-kpi-link'; p.className='gl-note';
    p.style.cssText='border-left:2px solid var(--accent);padding:6px 0 6px 12px;margin:14px 0';
    var a=MAP[m[1]].map(function(x){return '<a href="/library/industry-metrics/#/kpi/'+x[0]+'" style="color:var(--accent)">'+x[1].replace(/[&<>]/g,'')+'</a>'});
    p.innerHTML='<b>Formula, worked example and calculator:</b> '+a.join(', ')+' in Industry Metrics.';
    def.parentNode.insertBefore(p,def.nextSibling);
  }
  var app=document.getElementById('gl-app')||document.body;
  new MutationObserver(add).observe(app,{childList:true,subtree:true});
  window.addEventListener('hashchange',function(){setTimeout(add,0)}); add();
})();
