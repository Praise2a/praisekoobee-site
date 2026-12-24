/* Adds a link from a Glossary term to its Industry Metrics entry (formula, worked example, calculator).
   Built by kpi-src/build.py; the map below lists glossary term id -> [[metric id, metric name], ...]. */
(function(){
  var MAP={"schedule-adherence":[["plan-attainment","Production Plan Attainment"],["schedule-adherence","Schedule Adherence"]],"throughput":[["throughput","Throughput"]],"capacity-utilization":[["capacity-utilization","Capacity Utilization"]],"oee":[["oee","Overall Equipment Effectiveness"]],"teep":[["teep","Total Effective Equipment Performance"]],"ooe":[["ooe","Overall Operations Effectiveness"]],"cycle-time":[["cycle-time","Cycle Time"]],"takt-time":[["takt-time","Takt Time"]],"lead-time":[["lead-time","Lead Time"]],"work-in-process":[["wip","Work in Process"]],"pce":[["process-cycle-efficiency","Process Cycle Efficiency"]],"ole":[["ole","Overall Labour Effectiveness"]],"changeover-time":[["changeover-time","Changeover Time"]],"epei":[["epei","Every Part Every Interval"]],"labor-productivity":[["labour-productivity","Labour Productivity"]],"fpy":[["first-pass-yield","First Pass Yield"]],"scrap-rate":[["scrap-rate","Scrap Rate"]],"rework-rate":[["rework-rate","Rework Rate"]],"cost-of-poor-quality":[["cost-of-poor-quality","Cost of Poor Quality"]],"operational-availability-vs-operating-rate":[["equipment-availability","Equipment Availability"]],"mtbf":[["mtbf","Mean Time Between Failures"]],"mttr":[["mttr","Mean Time to Repair"]],"downtime":[["unplanned-downtime","Unplanned Downtime"]],"planned-maintenance":[["planned-maintenance-percentage","Planned Maintenance Percentage"]],"inventory-turnover":[["inventory-turnover","Inventory Turnover"]],"on-time-delivery":[["on-time-delivery","On-Time Delivery"]],"service-level":[["order-fill-rate","Order Fill Rate"]],"replenishment-lead-time":[["supplier-lead-time","Supplier Lead Time"]]};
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
