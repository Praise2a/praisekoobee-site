/* Search and filter helpers for the existing Simulation Center catalog.
 * No dependency on an app engine, learner progress or network services. */
export const CATEGORIES = Object.freeze([
 'Lean manufacturing','Industrial engineering','Statistical engineering','Quality engineering','Six Sigma',
 'Measurement systems','Statistical Process Control','Design of Experiments','Maintenance and reliability',
 'Manufacturing operations','Supply chain and inventory','Risk and decision analysis','Operational performance',
 'Structured problem-solving','Management and leadership'
]);
export const LEVELS = Object.freeze(['Introductory','Intermediate','Advanced']);
export const TYPES = Object.freeze(['Management simulator','Engineering Lab','Lean Game','Embedded simulator']);
export const VIEWS = Object.freeze(['browse','all','favorites','recent','updated']);
export const ROLES=Object.freeze(['Continuous improvement practitioners','Engineers','Industrial engineers','Instructors','Maintenance practitioners','Manufacturing supervisors','Operations managers','Process engineers','Quality engineers','Reliability engineers','Senior leaders','Six Sigma practitioners','Students','Supply chain practitioners']);
/* Business-problem groups are an explicit mapping to verified catalog topics,
   not claims of a new scenario or an admissions requirement. */
export const PROBLEMS=Object.freeze({
 'Reduce equipment downtime':['Maintenance and reliability'],
 'Improve quality and prevent defects':['Quality engineering'],
 'Diagnose process variation':['Measurement systems','Statistical Process Control','Statistical engineering'],
 'Improve flow and production performance':['Lean manufacturing','Industrial engineering','Operational performance'],
 'Plan inventory and customer service':['Supply chain and inventory'],
 'Evaluate risk and leadership decisions':['Risk and decision analysis','Management and leadership'],
 'Investigate root causes':['Structured problem-solving']
});
export const FAVORITES_KEY = 'pk.simCenter.favorites.v1';
export const RECENTS_KEY = 'pk.simCenter.recent.v1';
export const FILTER_PARAMS = ['q','category','difficulty','type','view','role','problem'];
/* Technical vocabulary and industrial problem phrasing grounded in the catalog's
 * verified objectives, source guides and existing course modules. This is a
 * retrieval aid, not a claim that every method is available in every app. */
const TERMS = Object.freeze({
 'statistical-engineering-lab':'applied statistics analytics statistical analysis descriptive statistics probability distribution hypothesis testing regression anova design of experiments doe control charts spc measurement system analysis msa process capability cpk confidence interval time series data science worksheets p value variance mean median sample sizes statistical study',
 'msa-lab':'msa measurement systems analysis gage gauge r&r gage rr grr repeatability reproducibility operator variation measurement bias linearity stability attribute agreement crossed study trust readings measuring instrument',
 'spc-lab':'spc statistical process control control chart shewhart capability cp cpk pp ppk control limits specification limits process variation wall thickness defect proportion abnormal signals process stability out of control',
 'inference-lab':'hypothesis test testing t test paired samples confidence interval anova analysis of variance regression correlation sample size p value comparison shifts statistical significance yield energy use',
 'doe-lab':'doe design of experiments experimental design factorial fractional factorial screening trial randomization confirmatory experiment anova welding defects response surface optimization settings',
 'precision-launch':'doe design of experiments experimental design response surface response modeling regression confirmation experimental budget target launcher repeatability optimum',
 'reliabilityworks':'machine equipment breakdown breakdowns maintenance preventive planned predictive reactive maintenance reliability pm cmms work orders condition monitoring vibration failure analysis fmea downtime mtbf mttr spare parts reliability career maintenance budgets financial appraisal maintenance planning scheduling',
 'reliability-lab':'reliability failure data life data weibull lognormal exponential reliability engineering survival mtbf mttr fmea predictive preventive maintenance replacement bearing failures downtime hazard function repairable systems warranty',
 'supply-chain-lab':'supply chain inventory management eoq economic order quantity safety stock reorder point demand forecasting stockout replenishment service levels purchasing procurement logistics inventory optimization rail closure',
 'monte-carlo-lab':'monte carlo simulation risk probability uncertain uncertainty sensitivity outage loss distribution decision analysis risk limit investment spare drive',
 'plant-manager':'plant management operations manager manufacturing production scheduling production orders workforce safety quality maintenance oee overall equipment effectiveness downtime financial reports annual budgets manufacturing leadership enterprise',
 'oee-lab':'oee overall equipment effectiveness ooe overall operations effectiveness teep total effective equipment performance throughput calendar time utilization availability performance quality speed downtime defect production losses equipment output manufacturing',
 'rca-lab':'rca root cause analysis structured problem solving 8d a3 cause and effect evidence corrective action ishikawa containment defect investigation verification customer complaints prevent recurrence',
 'lean-factory-floor':'lean production flow lean manufacturing takt cycle time line balancing pull kanban stop and fix jidoka work in process wip throughput inventory lead time',
 'one-piece-flow':'single piece flow one piece flow batch transfer lot batch size lead time throughput bottleneck wip work in process cycle time inventory',
 'smed-changeover':'smed single minute exchange of die changeover setup time internal external activities payback changeover economics',
 'jidoka-andon':'jidoka andon stop the line stop and fix autonomation built in quality containment abnormality prevention defects downtime response',
 'value-stream-map':'vsm value stream mapping current state future state lead time process time work in process wip pacemaker supermarket pull material information flow bottleneck inventory',
 '5s-workplace':'5s sort set in order shine standardize sustain workplace organization visual management searching walking audit',
 'run-the-funnel':'stage gate asymmetric funnel portfolio projects roi return on investment payback prioritization execution strategy gates resource capacity',
 'heijunka-production-leveling':'heijunka production leveling level loading volume mix pitch kanban pull time demand variation changeover smed',
 'poka-yoke':'poka yoke error proofing mistake proofing prevent warn detect control contact fixed value motion step sequencing incorrect orientation defects quality',
 'takt-time-challenge':'takt time customer demand balance operator workload cycle time line balancing orders',
 'embedded-eight-wastes-and-flow':'muda mura muri eight wastes overproduction waiting transportation overprocessing inventory motion defects unused talent little law work in process wip throughput lead time flow calculator',
 'embedded-value-stream-mapping':'vsm value stream mapping current state future state map studio discrete event takt capacity flow lead time value added inventory symbols calculator',
 'embedded-5s-visual-management':'5s sort set in order shine standardize sustain workplace organization visual controls audit calculator',
 'embedded-standard-work':'standard work standardized work time study time measurement takt cycle time operator combination table work chart capacity balance calculator',
 'embedded-pull-kanban-and-heijunka':'pull kanban heijunka just in time jit push pull work in process wip grocery supermarket replenishment pitch leveled sequence changeover loop sizing calculator',
 'embedded-kaizen-and-sustainment':'kaizen continuous improvement smed single minute exchange of die changeover sustainment event economics payback calculator',
 'embedded-oee-ooe-and-teep':'oee overall equipment effectiveness ooe overall operations effectiveness teep total effective equipment performance availability performance quality downtime time waterfall equipment losses week calculator',
 'embedded-line-balancing':'line balance takt time cycle time ranked positional weight rpw station task allocation efficiency bottleneck precedence calculator',
 'embedded-jidoka':'jidoka andon autonomation stop the line abnormality prevent defects quality response containment downtime calculator',
 'embedded-jishuken':'jishuken gemba scientific thinking evidence observation hypothesis study design structured problem solving improvement coaching learning studio',
 'embedded-theory-of-constraints':'toc theory of constraints drum buffer rope dbr bottleneck five focusing steps throughput accounting work in process wip inventory constraints thinking processes calculator',
 'embedded-total-productive-maintenance':'tpm total productive maintenance autonomous maintenance planned maintenance reliability mtbf mttr oee equipment losses failure analysis fmea maintenance optimization calculator'
});
const STOP = new Set('a an the and or for to from in on of at by with as is are be how can could do does i my we your our need want learn study about using use show me find make improve reduce increase check test practice compare help'.split(' '));
export function normalize(v){
 return String(v??'').normalize('NFKD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/&/g,' ').replace(/[^\p{L}\p{N}]+/gu,' ').trim().replace(/\s+/g,' ');
}
export function slug(v){ return normalize(v).replace(/ +/g,'-'); }
export function tokens(q){
 const list=normalize(q).split(' ').filter(Boolean);
 const technical=list.filter(x=>!STOP.has(x));
 return [...new Set(technical.length?technical:list)];
}
const SYNONYMS={
 machine:['equipment','asset','machine'],machines:['equipment','asset','machine'],breakdown:['failure','breakdown','down time','downtime'],breakdowns:['failure','breakdown','downtime'],
 failures:['failure','breakdown'],failed:['failure','breakdown'],downtime:['downtime','down time','stoppage'],
 scraps:['scrap','defect','reject'],scrap:['scrap','defect','reject'],defective:['defect','reject'],defects:['defect','reject','scrap'],
 bottleneck:['bottleneck','constraint'],bottlenecks:['bottleneck','constraint'],stockouts:['stockout','stock out','shortage'],stockout:['stockout','stock out','shortage'],
 changeovers:['changeover','setup'],setups:['setup','changeover'],setup:['setup','changeover'],gauges:['gage','gauge'],gauge:['gage','gauge'],
 leveling:['leveling','levelling','levelled','leveled','heijunka'],levelling:['leveling','levelling','levelled','leveled','heijunka']
};
function contains(hay,term){
 return hay.includes(term)||(SYNONYMS[term]||[]).some(alias=>hay.includes(alias));
}
function termScore(term,fields){
 let score=0;
 for(const [value,weight] of fields){
  if(contains(value,term)){
   const exact=(' '+value+' ').includes(' '+term+' ');
   score=Math.max(score,weight+(exact?3:0));
  }
 }
 return score;
}
export function buildIndex(entries){
 return entries.map((entry,order)=>{
  const lessonTools=entry.lessonTools||[];
  const definitions=new Map((entry.widgetDefinitions||[]).map(x=>[x.id,x.title]));
  const lessons=lessonTools.map(l=>{
   const labels=(l.interactive||[]).map(t=>t.widgetTitle||t.title||definitions.get(t.id)||t.id||t.type).filter(Boolean);
   return {lesson:l,hay:normalize([l.lessonTitle,...labels].join(' ')),labels:[...new Set(labels)]};
  });
  const title=normalize(entry.title);
  const aliases=normalize(TERMS[entry.id]||'');
  const body=normalize([entry.description,...(entry.learningObjectives||[]),...(entry.prerequisites||[]),...(entry.audience||[])].join(' '));
  const tags=normalize((entry.tags||[]).join(' '));
  const topics=normalize([...(entry.categories||[]),entry.courseTitle,entry.trainingModes].join(' '));
  const lessonText=normalize(lessons.map(l=>l.hay).join(' '));
  return {entry,order,title,aliases,body,topics,tags,lessonText,lessons,fields:[[title,20],[tags,18],[aliases,14],[topics,10],[body,7],[lessonText,3]]};
 });
}
export function match(record,q){
 const query=normalize(q); if(!query)return {score:0,lessons:[]};
 const terms=tokens(query); if(!terms.length)return {score:0,lessons:[]};
 const points=terms.map(t=>termScore(t,record.fields));
 if(points.some(x=>x===0))return null;
 const lessonMatches=record.lessons.filter(l=>terms.every(t=>contains(l.hay,t)));
 const score=points.reduce((a,b)=>a+b,0)+(record.title===query?200:record.title.includes(query)?60:record.tags.includes(query)?36:record.aliases.includes(query)?28:record.topics.includes(query)?12:0);
 return {score,lessons:lessonMatches};
}
export function levelsFor(entry){
 const stated=normalize(entry.difficulty||entry.difficultyRecommended||'');
 const exact=LEVELS.map(normalize);
 let i=exact.findIndex(v=>stated===v);
 if(i>=0)return [LEVELS[i]];
 let matches=exact.map((v,i)=>stated.includes(v)?i:-1).filter(i=>i>=0);
 if(matches.length>1){
  return LEVELS.slice(Math.min(...matches),Math.max(...matches)+1);
 }
 return matches.length?[LEVELS[matches[0]]]:[];
}
const known=(value,values)=>values.find(x=>slug(x)===slug(value))||'';
export function readFilters(url){
 const p=(url instanceof URL?url:new URL(url,'https://praisekoobee.com/simulators/')).searchParams;
 const state={q:(p.get('q')||'').slice(0,160),category:known(p.get('category'),CATEGORIES),difficulty:known(p.get('difficulty'),LEVELS),type:known(p.get('type'),TYPES),view:VIEWS.includes(p.get('view'))?p.get('view'):'all'};
 const role=known(p.get('role'),ROLES),problem=known(p.get('problem'),Object.keys(PROBLEMS));
 if(role)state.role=role;if(problem)state.problem=problem;
 return state;
}
export const defaultFilters=()=>({q:'',category:'',difficulty:'',type:'',view:'all'});
export function hasFilters(s){return !!(s.q.trim()||s.category||s.difficulty||s.type||s.role||s.problem||(s.view!=='all'&&s.view!=='browse'));}
export function filterURL(url,s){
 const next=new URL(url);
 for(const key of FILTER_PARAMS)next.searchParams.delete(key);
 if(s.q.trim())next.searchParams.set('q',s.q.trim());
 if(s.category)next.searchParams.set('category',slug(s.category));
 if(s.difficulty)next.searchParams.set('difficulty',slug(s.difficulty));
 if(s.type)next.searchParams.set('type',slug(s.type));
 if(s.role)next.searchParams.set('role',slug(s.role));
 if(s.problem)next.searchParams.set('problem',slug(s.problem));
 if(s.view!=='all'&&s.view!=='browse')next.searchParams.set('view',s.view);
 return next;
}
export function updateDate(value){
 if(typeof value!=='string'||!/^\d{4}-\d{2}-\d{2}(?:T.*)?$/.test(value))return null;
 const time=Date.parse(value);if(!Number.isFinite(time))return null;
 // A date-only metadata entry must be an actual Gregorian day.
 if(value.length===10&&new Date(time).toISOString().slice(0,10)!==value)return null;
 return time;
}
export function select(index,s,favorites=[],recent=[]){
 const f=new Set(favorites);const r=new Map(recent.map(x=>[x.id,x.at]));
 const results=[];
 for(const rec of index){
  const x=rec.entry;
  if(s.category&&!(x.categories||[]).includes(s.category))continue;
  if(s.difficulty&&!levelsFor(x).includes(s.difficulty))continue;
  if(s.type&&x.type!==s.type)continue;
  if(s.role&&!(x.audience||[]).includes(s.role))continue;
  if(s.problem&&!(PROBLEMS[s.problem]||[]).some(c=>(x.categories||[]).includes(c)))continue;
  if(s.view==='favorites'&&!f.has(x.id))continue;
  if(s.view==='recent'&&!r.has(x.id))continue;
  if(s.view==='updated'&&updateDate(x.lastMeaningfulUpdate)===null)continue;
  const found=match(rec,s.q);if(found===null)continue;
  results.push({...rec,...found});
 }
 return results.sort((a,b)=>{
  if(s.view==='recent')return r.get(b.entry.id)-r.get(a.entry.id)||a.order-b.order;
  if(s.view==='updated')return updateDate(b.entry.lastMeaningfulUpdate)-updateDate(a.entry.lastMeaningfulUpdate)||a.order-b.order;
  return b.score-a.score||a.order-b.order;
 });
}
export function cleanFavorites(value,allowed){
 return Array.isArray(value)?[...new Set(value.filter(x=>typeof x==='string'&&allowed.has(x)))].slice(0,allowed.size):[];
}
export function cleanRecents(value,allowed){
 if(!Array.isArray(value))return [];
 const valid=value.filter(x=>x&&typeof x.id==='string'&&allowed.has(x.id)&&Number.isFinite(x.at)&&x.at>=0).sort((a,b)=>b.at-a.at);
 const unique=new Set();
 return valid.filter(x=>{if(unique.has(x.id))return false;unique.add(x.id);return true;}).slice(0,35).map(x=>({id:x.id,at:x.at}));
}
