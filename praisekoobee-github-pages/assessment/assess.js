/* Operational Excellence self-assessment. Runs entirely in the browser; nothing is sent or stored. */
(function(){
var SCALE=[['Not true today',1],['Partly true',2],['Mostly true',3],['Consistently true',4]];
var CATS=[
{id:'align',name:'Strategic alignment',intro:'Whether the plan reaches the people who have to deliver it.',
 q:['Site and department targets can be traced to the strategy and are set against an external benchmark or a clear baseline.',
    'Most supervisors and front-line leaders can say which two or three targets matter most this year.',
    'When strategy changes, the improvement priorities change with it within one planning cycle.'],
 low:'Start by writing down the five or six outcomes that matter, then check that every site target traces to one of them.',
 mid:'Test the cascade: ask three supervisors what their top targets are, and compare their answers with the plan.',
 high:'Keep the cascade honest. Review it each planning cycle so targets are not carried forward by habit.',
 fw:[['Dual-Funnel Stage-Gate System (G-Framework)','/frameworks/g-framework/'],['Actionable KPI Architecture (POST AT LAB)','/frameworks/post-at-lab/']],
 res:[['Why your project list never gets shorter','/learning-hub/articles/why-your-project-list-never-gets-shorter/']]},
{id:'lead',name:'Leadership commitment',intro:'Whether leaders spend their own time on the system.',
 q:['Senior leaders review improvement results on a fixed schedule, and the review is not skipped when production is busy.',
    'Leaders go to the place where the work is done and ask about problems, not only about results.',
    'Leaders have stopped or deferred a pet project to protect capacity for a higher priority.'],
 low:'Set one fixed monthly review with a single page of results, and protect it from cancellation.',
 mid:'Add a regular floor walk with a standard question set, so leaders see the problems behind the numbers.',
 high:'Check that commitment survives a bad quarter. That is when it is tested.',
 fw:[['Dual-Funnel Stage-Gate System (G-Framework)','/frameworks/g-framework/']],
 res:[['Why improvements slip back after the project team leaves','/learning-hub/articles/why-improvements-slip-back/'],['Kaizen and Sustainment','/lean-sensei/kaizen-and-sustainment/']]},
{id:'perf',name:'Performance management',intro:'Whether the measures drive action.',
 q:['Each key measure has a definition, an owner and a target that everyone uses in the same way.',
    'The scorecard is reviewed at the level where the cause can be fixed, and a miss triggers a named action.',
    'Measures show losses (for example downtime, scrap or rework), not only totals.'],
 low:'Pick a small set of measures, write each definition on one page and name an owner before adding more.',
 mid:'Make sure every red measure has an action, an owner and a date, and review them at the level that can act.',
 high:'Retire measures nobody acts on, and review definitions once a year.',
 fw:[['Actionable KPI Architecture (POST AT LAB)','/frameworks/post-at-lab/'],['DIFT Downtime Index','/frameworks/dift-index/']],
 res:[['OEE, OOE and TEEP','/lean-sensei/oee-ooe-and-teep/'],['When a good OEE hides a bad week','/learning-hub/articles/when-a-good-oee-hides-a-bad-week/']]},
{id:'portfolio',name:'Portfolio governance',intro:'Whether the right projects are started, and finished.',
 q:['Every improvement or capital project has a business case tied to safety, quality, cost, delivery or people before work starts.',
    'There is a limit on how many projects can run at once, and the limit is respected.',
    'Projects are reviewed at defined gates, and some are stopped or sent back.'],
 low:'List every active project, then count them against the people available. The gap is the first finding.',
 mid:'Introduce a work-in-progress limit and a rule that nothing starts without a one-page case.',
 high:'Track how many projects you stop. A portfolio that never stops anything is not governing.',
 fw:[['The Asymmetric Funnel','/frameworks/g-framework/#asymmetric-funnel'],['One-Page Gate Case (powered by PROFIT)','/frameworks/profit/'],['G2 Readiness Filter (formerly PETROL)','/frameworks/petrol/']],
 res:[['What a business case must prove before a project starts','/learning-hub/articles/what-a-business-case-must-prove/'],['Run the Funnel (game)','/lean-games/run-the-funnel/']]},
{id:'problem',name:'Problem-solving capability',intro:'Whether causes are found before fixes are chosen.',
 q:['Significant problems are analysed with a structured method, and the root cause is verified before the fix is approved.',
    'People outside engineering, including operators, take part in problem solving.',
    'Problems with the same cause are checked across lines and sites, not only where they were found.'],
 low:'Adopt one problem-solving format, such as A3, for every significant problem, and coach the first ten.',
 mid:'Add a verification step: the root cause is tested before the fix is approved.',
 high:'Share closed problems across sites in a searchable place so the same cause is not solved twice.',
 fw:[['DIFT Downtime Index','/frameworks/dift-index/']],
 res:[['Root Cause Analysis Workbook','/library/templates/root-cause-analysis-workbook/'],['A3 problem-solving report','/library/templates/a3-problem-solving-report/']]},
{id:'ci',name:'Continuous improvement',intro:'Whether improvement is a routine, not an event.',
 q:['Front-line teams raise and complete improvements as part of the normal week.',
    'Improvement activity is visible: ideas, status and results are posted where the team works.',
    'There is a routine for finding losses, such as waste walks or line studies, with follow-up.'],
 low:'Start with one team: a visible board, a weekly ten-minute huddle and a short list of improvements they can finish.',
 mid:'Count completed improvements, not ideas raised, and review the count monthly.',
 high:'Look for the next constraint. Mature systems drift towards comfortable, small improvements.',
 fw:[['Dual-Funnel Stage-Gate System (G-Framework)','/frameworks/g-framework/']],
 res:[['Eight wastes and flow','/lean-sensei/eight-wastes-and-flow/'],['Kaizen and Sustainment','/lean-sensei/kaizen-and-sustainment/']]},
{id:'discipline',name:'Operational discipline',intro:'Whether the standard is the way the work is done.',
 q:['Critical tasks have a written standard, and the people doing the work have been trained to it.',
    'Audits of standards, such as 5S or standard work, are done on a schedule and the results lead to action.',
    'Deviations from the standard are noticed and corrected the same shift.'],
 low:'Pick the three tasks where a deviation costs the most, and write and train a standard for each.',
 mid:'Move audits from the quality team to the area leaders, and track closure of the findings.',
 high:'Check that standards are updated when a better way is found. A frozen standard is also a risk.',
 fw:[],
 res:[['Standard work and TWI','/lean-sensei/standard-work/'],['5S audit workbook','/library/templates/5s-audit-workbook/'],['Jidoka','/lean-sensei/jidoka/']]},
{id:'change',name:'Change management',intro:'Whether people adopt what the project delivers.',
 q:['Projects plan for adoption: who changes what, what support they need and how adoption will be checked.',
    'People affected by a change are involved before the design is fixed.',
    'After go-live there is reinforcement, such as coaching, measures and consequences, until the new way is the normal way.'],
 low:'For the next project, add one page to the plan: who is affected, what changes for them and how you will know they have adopted it.',
 mid:'Add a reinforcement step with an owner and a date for checking adoption 30, 60 and 90 days after go-live.',
 high:'Review projects that did not stick, and feed the reasons back into planning.',
 fw:[['Dual-Funnel Stage-Gate System (G-Framework, stage G5)','/frameworks/g-framework/']],
 res:[['Why improvements slip back after the project team leaves','/learning-hub/articles/why-improvements-slip-back/']]},
{id:'benefits',name:'Benefits realization',intro:'Whether promised results show up and are counted.',
 q:['Expected benefits are recorded at approval, with a baseline and an owner.',
    'Benefits are checked after completion by someone other than the project team, and finance agrees the figure.',
    'Projects that did not deliver the expected benefit are reviewed and the lesson is used.'],
 low:'Record a baseline and an owner for the benefit on every project from now on, even if the first ones are rough.',
 mid:'Have finance confirm benefits at 6 to 12 months, and report confirmed and forecast figures separately.',
 high:'Compare forecast with confirmed benefits across the portfolio. A consistent gap is a finding about estimating.',
 fw:[['One-Page Gate Case (powered by PROFIT)','/frameworks/profit/']],
 res:[['What a business case must prove before a project starts','/learning-hub/articles/what-a-business-case-must-prove/'],['CAPEX gate deliverables','/learning-hub/articles/capex-gate-deliverables/']]},
{id:'sustain',name:'Sustainability of gains',intro:'Whether results hold after the attention moves on.',
 q:['Controls, such as audits, measures and standards, are in place before a project is closed.',
    'Gains from past projects are still visible in the numbers a year later.'],
 low:'Add a control plan to project closure: what is measured, by whom and how often, and what happens when it slips.',
 mid:'Re-check the last ten closed projects. Find out how many are still holding.',
 high:'Keep re-checking. Sustainment is a routine, not a state you reach.',
 fw:[['Dual-Funnel Stage-Gate System (G-Framework, stage G5)','/frameworks/g-framework/']],
 res:[['Kaizen and Sustainment','/lean-sensei/kaizen-and-sustainment/'],['Why improvements slip back after the project team leaves','/learning-hub/articles/why-improvements-slip-back/']]}
];
var LEVELS=[
 {max:24,name:'Reactive',text:'Improvement happens, but it depends on individuals. Few routines hold it in place.'},
 {max:49,name:'Emerging',text:'Some routines exist in some places. Results are uneven and often depend on who is leading.'},
 {max:74,name:'Established',text:'Routines exist and mostly work. The gaps are in consistency across sites or in sustaining results.'},
 {max:100,name:'Embedded',text:'The routines are part of how the organization runs and survive changes in people and priorities.'}
];
var form=document.getElementById('as-form'),res=document.getElementById('as-res'),bar=document.getElementById('as-bar'),cnt=document.getElementById('as-count');
var total=0;CATS.forEach(function(c){total+=c.q.length});
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function build(){
 var h='',n=0;
 CATS.forEach(function(c,ci){
  h+='<section class="as-cat" aria-labelledby="cat-'+c.id+'"><h2 id="cat-'+c.id+'">'+(ci+1)+'. '+esc(c.name)+'</h2><p>'+esc(c.intro)+'</p>';
  c.q.forEach(function(q,qi){
   n++;var nm='q'+ci+'_'+qi;
   h+='<fieldset class="as-q"><legend>'+n+'. '+esc(q)+'</legend><div class="as-opts">';
   SCALE.forEach(function(o){h+='<label><input type="radio" name="'+nm+'" value="'+o[1]+'"><span>'+o[0]+'</span></label>'});
   h+='</div></fieldset>';
  });
  h+='</section>';
 });
 form.insertAdjacentHTML('afterbegin',h);
}
function answered(){return form.querySelectorAll('input:checked').length}
function progress(){var a=answered();bar.style.width=(a/total*100)+'%';cnt.textContent=a+' of '+total+' answered'}
function level(s){for(var i=0;i<LEVELS.length;i++)if(s<=LEVELS[i].max)return LEVELS[i];return LEVELS[3]}
function score(){
 var out=[],sum=0,cntq=0;
 CATS.forEach(function(c,ci){
  var t=0;c.q.forEach(function(_,qi){var v=+form.querySelector('input[name="q'+ci+'_'+qi+'"]:checked').value;t+=v;sum+=v;cntq++});
  var mean=t/c.q.length;out.push({c:c,score:Math.round((mean-1)/3*100)});
 });
 return{cats:out,overall:Math.round(((sum/cntq)-1)/3*100)};
}
function radar(cats){
 var W=620,H=440,cx=310,cy=220,R=135,n=cats.length,s='<svg viewBox="0 0 '+W+' '+H+'" role="img" aria-label="Radar chart of the ten category scores. The values are listed in the table below the chart.">';
 [25,50,75,100].forEach(function(r){var p=[];for(var i=0;i<n;i++){var a=-Math.PI/2+i*2*Math.PI/n;p.push((cx+R*r/100*Math.cos(a)).toFixed(1)+','+(cy+R*r/100*Math.sin(a)).toFixed(1))}s+='<polygon points="'+p.join(' ')+'" fill="none" stroke="#C9BBA7" stroke-width="1"/>'});
 var pts=[];
 cats.forEach(function(o,i){var a=-Math.PI/2+i*2*Math.PI/n;s+='<line x1="'+cx+'" y1="'+cy+'" x2="'+(cx+R*Math.cos(a)).toFixed(1)+'" y2="'+(cy+R*Math.sin(a)).toFixed(1)+'" stroke="#C9BBA7"/>';
  pts.push((cx+R*o.score/100*Math.cos(a)).toFixed(1)+','+(cy+R*o.score/100*Math.sin(a)).toFixed(1));
  var lx=cx+(R+14)*Math.cos(a),ly=cy+(R+18)*Math.sin(a)+4,anc=Math.cos(a)>0.3?'start':(Math.cos(a)<-0.3?'end':'middle');
  s+='<text x="'+lx.toFixed(1)+'" y="'+ly.toFixed(1)+'" text-anchor="'+anc+'" font-size="11.5" font-family="IBM Plex Sans,Arial,sans-serif" fill="#29241F">'+esc(o.c.name)+'</text>'});
 s+='<polygon points="'+pts.join(' ')+'" fill="rgba(168,134,69,.28)" stroke="#74551F" stroke-width="2"/>';
 pts.forEach(function(p){var xy=p.split(',');s+='<circle cx="'+xy[0]+'" cy="'+xy[1]+'" r="3.5" fill="#74551F"/>'});
 return s+'</svg>';
}
function show(){
 var r=score(),lv=level(r.overall),h='';
 var sorted=r.cats.slice().sort(function(a,b){return a.score-b.score});
 h+='<h2 id="as-results-h" tabindex="-1">Your results</h2><div class="as-score"><div class="as-overall"><b>'+r.overall+'<small style="font-size:.35em"> / 100</small></b><span class="lv">'+lv.name+'</span><p>'+esc(lv.text)+'</p></div><div class="as-chart">'+radar(r.cats)+'</div></div>';
 h+='<ul class="as-bars" aria-label="Category scores">';
 r.cats.forEach(function(o){h+='<li><span>'+esc(o.c.name)+'</span><span class="t"><i style="width:'+o.score+'%"></i></span><span class="n">'+o.score+'</span></li>'});
 h+='</ul>';
 h+='<h2>Where to look first</h2><p>These are your three lowest scores. Each comes with one practical next step and the parts of the site that cover it.</p>';
 sorted.slice(0,3).forEach(function(o){
  var c=o.c,rec=o.score<50?c.low:(o.score<75?c.mid:c.high);
  h+='<div class="as-rec"><h3>'+esc(c.name)+' <span style="color:var(--t3);font-size:.9rem">('+o.score+')</span></h3><p>'+esc(rec)+'</p>';
  var rel=[];c.fw.forEach(function(f){rel.push('<a href="'+f[1]+'">'+esc(f[0])+'</a>')});
  if(rel.length)h+='<p class="rel"><b>Related frameworks:</b> '+rel.join(', ')+'</p>';
  var rs=[];c.res.forEach(function(f){rs.push('<a href="'+f[1]+'">'+esc(f[0])+'</a>')});
  h+='<p class="rel"><b>Learn more:</b> '+rs.join(', ')+'</p></div>';
 });
 h+='<div class="as-rec"><h3>Strongest areas</h3><p>'+sorted.slice(-3).reverse().map(function(o){return esc(o.c.name)+' ('+o.score+')'}).join(', ')+'. Protect these when you work on the gaps.</p></div>';
 h+='<div class="pg-cta"><div><h2>Want to talk through the results?</h2><p>A score is a starting point. If a result surprised you, or you want to know what sits behind a gap, send me a note. You do not need to share your score.</p></div><a class="btn btn-solid" href="/advisory/#enquire">Discuss Your Operational Challenge</a></div>';
 h+='<div class="as-actions"><button type="button" class="btn btn-ghost" id="as-copy">Copy results as text</button><button type="button" class="btn btn-ghost" id="as-print">Print or save as PDF</button><button type="button" class="btn btn-ghost" id="as-redo">Start again</button><span id="as-copied" role="status" style="font-size:.88rem;color:var(--t3)"></span></div>';
 res.innerHTML=h;res.hidden=false;
 var hd=document.getElementById('as-results-h');hd.scrollIntoView({behavior:window.matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'});hd.focus({preventScroll:true});
 document.getElementById('as-redo').onclick=function(){form.reset();progress();res.hidden=true;res.innerHTML='';window.scrollTo(0,0)};
 document.getElementById('as-print').onclick=function(){window.print()};
 document.getElementById('as-copy').onclick=function(){
  var t='Operational excellence self-assessment (indicative)\nOverall: '+r.overall+' / 100 ('+lv.name+')\n'+r.cats.map(function(o){return o.c.name+': '+o.score}).join('\n');
  var done=function(m){document.getElementById('as-copied').textContent=m};
  if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(t).then(function(){done('Copied.')},function(){done('Copy was blocked by the browser.')});else done('Copy is not available in this browser.');
 };
}
build();progress();
form.addEventListener('change',progress);
form.addEventListener('submit',function(e){
 e.preventDefault();var err=document.getElementById('as-err');
 if(answered()<total){
  var first=null;CATS.forEach(function(c,ci){c.q.forEach(function(_,qi){if(!first&&!form.querySelector('input[name="q'+ci+'_'+qi+'"]:checked'))first=form.querySelector('input[name="q'+ci+'_'+qi+'"]')})});
  err.textContent=(total-answered())+' question'+((total-answered())===1?' is':'s are')+' not answered yet. The first one is now in view.';err.hidden=false;
  if(first){first.focus();first.closest('fieldset').scrollIntoView({block:'center'})}
  return;
 }
 err.hidden=true;show();
});
})();
