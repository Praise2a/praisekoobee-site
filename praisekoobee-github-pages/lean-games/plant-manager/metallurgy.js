// Fictional heat chemistry and process engineering for the unified campaign.
// Heat references are actual simulator genealogy IDs; generated values, limits
// and process effects are educational assumptions, never steel certificates or
// real engineering release criteria. No unknown legacy heat is back-certified.
const round=(v,d=4)=>Number(v.toFixed(d)),clamp=(v,lo,hi)=>Math.max(lo,Math.min(hi,v))
const sum=(a,f)=>a.reduce((n,x)=>n+f(x),0)
const esc=v=>String(v??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const number=(v,d=2)=>Number.isFinite(v)?v.toFixed(d):'—'
const money=v=>Number(v||0).toLocaleString('en-US',{style:'currency',currency:'USD',maximumFractionDigits:0})
function rand(key){let h=2166136261;for(const ch of key)h=Math.imul(h^ch.charCodeAt(0),16777619)>>>0;return()=>((h=(Math.imul(h,1664525)+1013904223)>>>0)/4294967296)}
export const compositionKeys=['C','Mn','Si','P','S','Cr','Mo','V','Ni','Cu']
export const chemistryLimits={C:[.05,.23],Mn:[.55,1.6],Si:[.08,.35],P:[0,.03],S:[0,.028],Cr:[0,.18],Mo:[0,.07],V:[0,.06],Ni:[0,.20],Cu:[0,.25],CE:[0,.47]}
export const metallurgySpecs={
 family:'TM-C1 · fictional common pipe steel family',
 yieldMPa:[275,450],tensileMPa:[390,620],elongation:[18,38],
 preferredCE:.36
}
export const metallurgyFee=275
export const recipes={
 standard:{label:'Standard practice',fee:0,description:'Normal modeled operating practice; elevated chemistry risk remains.'},
 controlled:{label:'Controlled process review',fee:325,description:'Additional qualified process monitoring; mitigates part of the modeled chemistry sensitivity.'},
 intensive:{label:'Enhanced process assurance',fee:650,description:'Greater modeled control effort; mitigates more sensitivity at additional quality cost.'}
}
const testRange=(v,r)=>Number.isFinite(v)&&v>=r[0]&&v<=r[1]
export function evaluateChemistry(chem,mechanical){
 const ce=round(chem.C+chem.Mn/6+(chem.Cr+chem.Mo+chem.V)/5+(chem.Ni+chem.Cu)/15)
 const measured={...chem,CE:ce},violations=[]
 for(const [key,lim] of Object.entries(chemistryLimits))if(!testRange(measured[key],lim))violations.push(key+' outside training envelope')
 for(const key of ['yieldMPa','tensileMPa','elongation'])if(!testRange(mechanical[key],metallurgySpecs[key]))violations.push(key+' outside training envelope')
 return {composition:measured,mechanical:{...mechanical},family:metallurgySpecs.family,status:violations.length?'Quarantined':'Released',violations,processClass:violations.length?'Not eligible':ce>metallurgySpecs.preferredCE?'Higher modeled sensitivity':'Preferred process window'}
}
export function heatAssay(heat,index=0){
 const random=rand(String(heat)+':TM-C1-v1'),sample=(lo,hi)=>round(lo+(hi-lo)*random())
 const chem={C:sample(.075,.185),Mn:sample(.70,1.30),Si:sample(.12,.29),P:sample(.008,.023),S:sample(.006,.022),Cr:sample(.025,.085),Mo:sample(.003,.025),V:sample(.004,.025),Ni:sample(.015,.095),Cu:sample(.045,.145)}
 // Rare deterministic training exceptions represent a nonconforming incoming
 // supplier heat. Values do not change when forecast, shifted or transferred.
 if(random()<.065)chem.S=sample(.030,.045)
 const mechanical={yieldMPa:round(285+chem.C*330+chem.Mn*29+random()*20,1),tensileMPa:round(405+chem.C*440+chem.Mn*35+random()*25,1),elongation:round(32-chem.C*22-chem.Mn*2+random()*3,1)}
 return {heat,index,fee:metallurgyFee,...evaluateChemistry(chem,mechanical)}
}
const enabled=g=>!!g.studies?.metallurgy?.enabled
export const metallurgyEnabled=enabled
export function quarantinedMetalT(g){if(!enabled(g))return 0;const bad=new Set(g.studies.heats.filter(h=>h.status==='Quarantined').map(h=>h.heat));return sum((g.trace?.raw||[]).filter(x=>bad.has(x.heat)),x=>x.remaining)}
export const assayedRelease=h=>h?.status==='Released'&&h.assay?.status==='Released'&&Number.isFinite(h.assay?.composition?.CE)&&Number.isFinite(h.assay?.composition?.S)
export const metallurgyAllowsTransfer=(g,coil)=>!enabled(g)||!!coil&&(coil.opening||g.studies.heats.some(h=>h.heat===coil.heat&&assayedRelease(h)))
export function metallurgyPlan(g){
 if(!enabled(g))return null
 const s=g.studies,rawHeats=new Set((g.trace?.raw||[]).map(x=>x.heat)),prepared=s.metallurgy.recipeIndex===g.index?s.metallurgy.recipe:'standard'
 return {version:1,index:g.index,recipe:recipes[prepared]?prepared:'standard',
  heats:Object.fromEntries(s.heats.filter(h=>assayedRelease(h)&&rawHeats.has(h.heat)).map(h=>[h.heat,{...h.assay.composition,class:h.assay.processClass,disposition:h.status}]))}
}
// The actual engine supplies the real staged/eligible buffer to this hook.
// The planned exposure (conservative max sensitivity) is distinct from exact
// consumed batch exposure, which is appended after physical reconciliation.
export function metallurgyEffect(policy,row){
 if(!policy)return null
 const allowed=row.flow?.active?row.flow.allowed:[],known=allowed.filter(x=>policy.heats[x.heat]),unknown=allowed.filter(x=>!policy.heats[x.heat]),qualification=!row.inspectionHold&&!row.hse?.siteHold&&!row.auxiliary?.inspectHold&&!row.interlocks?.dispatchHold&&row.workforce?.qualityAvailable!==false
 const recipe=qualification?policy.recipe:'standard',maxCE=known.length?Math.max(...known.map(x=>policy.heats[x.heat].CE)):null
 const maxS=known.length?Math.max(...known.map(x=>policy.heats[x.heat].S)):null
 const risk=maxCE==null?0:clamp((maxCE-.29)*.13+Math.max(0,maxS-.012)*.7,0,.03)
 const residual=risk*(recipe==='intensive'?.20:recipe==='controlled'?.45:1)
 return {version:1,index:policy.index,requested:policy.recipe,recipe,qualification,knownT:round(sum(known,x=>x.qty),6),unknownT:round(sum(unknown,x=>x.qty),6),maxCE,maxS,
  eligibleHeats:[...new Set(known.map(x=>x.heat))],rejectAdd:round(residual,6),baselineRejectAdd:round(risk,6),fee:0,plannedFee:recipes[recipe].fee,
  reason:!row.flow?.active?'No reconciled managed strip buffer':!qualification&&policy.recipe!=='standard'?'Process assurance deferred · qualified QA unavailable':maxCE==null?'No assayed heat in eligible strip buffer':'Conservative chemistry sensitivity from eligible strip'}
}
export function closeMetallurgy(g,r){
 if(!r.metallurgy)return
 const m=r.metallurgy,assays=new Map((g.studies?.heats||[]).filter(x=>x.assay).map(x=>[x.heat,x.assay]))
 const batches=(r.trace?.batches||[]).map(b=>{
  const total=b.inputs.reduce((v,x)=>v+x.gross,0),known=b.inputs.filter(x=>assays.has(x.heat)),knownGross=sum(known,x=>x.gross),sample=r.qaInspection?.samples?.find(x=>x.batch===b.id)
  return {id:b.id,order:b.order,sku:b.sku,...(b.line?{line:b.line}:{}),gross:b.gross,prime:b.prime,scrap:b.scrap,heats:[...new Set(b.inputs.map(x=>x.heat))],knownGross,unknownGross:Math.max(0,total-knownGross),weightedCE:knownGross?sum(known,x=>x.gross*assays.get(x.heat).composition.CE)/knownGross:null,sourceYield:knownGross?sum(known,x=>x.gross*assays.get(x.heat).mechanical.yieldMPa)/knownGross:null,sourceTensile:knownGross?sum(known,x=>x.gross*assays.get(x.heat).mechanical.tensileMPa)/knownGross:null,qa:sample?.status||b.inspection||'Not separately measured',disposition:knownGross+1e-6<total?'Contains unknown opening heat':'All consumed heat references assayed'}
 })
 m.batches=batches;m.consumedKnown=sum(batches,x=>x.knownGross);m.consumedUnknown=sum(batches,x=>x.unknownGross);m.weightedCE=m.consumedKnown?sum(batches,x=>(x.weightedCE||0)*x.knownGross)/m.consumedKnown:null
}
const table=(heads,rows,empty)=>'<div class="scroll hseScroll studyTable" tabindex="0"><table><thead><tr>'+heads.map(h=>'<th scope="col">'+esc(h)+'</th>').join('')+'</tr></thead><tbody>'+(rows.length?rows.map(r=>'<tr>'+r.map(x=>'<td>'+esc(x)+'</td>').join('')+'</tr>').join(''):'<tr><td colspan="'+heads.length+'">'+esc(empty)+'</td></tr>')+'</tbody></table></div>'
export function metallurgySection(g,r,locked){
 const s=g.studies,active=enabled(g),record=r?.metallurgy,latest=(g.history||[]).findLast?.(x=>x.metallurgy)||[...(g.history||[])].reverse().find(x=>x.metallurgy),m=s?.metallurgy
 const assays=(s?.heats||[]).filter(x=>x.assay).slice(-40).reverse()
 const held=quarantinedMetalT(g)
 const current=m?.recipeIndex===g.index?m.recipe:'standard'
 return '<section class="fyEnterpriseBlock"><h3>Advanced metallurgy · heat chemistry &amp; process engineering</h3><p>Optional fictional TM-C1 material specification. Paid $275 assay per known heat measures a synthetic composition and modeled mechanical references; it does not represent a certified supplier test, actual product specification or real welding instruction. Legacy opening heat remains unknown. An out-of-envelope heat stays quarantined and cannot be staged while this policy is active.</p><div class="row"><label><input id="fyMetallurgyEnabled" type="checkbox" '+(active?'checked':'')+' '+(locked?'disabled':'')+'> Enable advanced material release</label><button id="fyApplyMetallurgy" '+(locked?'disabled':'')+'>Apply metallurgy policy</button></div><p><b>'+esc(active?'ADVANCED CHEMISTRY GATE ACTIVE':'STANDARD TRAINING MATERIAL REVIEW')+'</b> · '+number(held,1)+' t quarantined raw steel. Enable with managed strip flow and empty prepared buffer; previously plain-reviewed available heats require a new chemistry assay. Queue assays in Physical heat reference review below. Quarantined consigned stock remains recorded, excluded from usable automatic replenishment and transfer; no unmodeled scrapping, return or stock credit is assumed.</p><details><summary>Fictional TM-C1 chemistry and property envelope</summary>'+table(['Training characteristic','Minimum','Maximum','Unit'],[...Object.entries(chemistryLimits).map(([key,range])=>[key,number(range[0],4),number(range[1],4),key==='CE'?'calculated training index':'synthetic mass %']),...['yieldMPa','tensileMPa','elongation'].map(key=>[key,...metallurgySpecs[key],key==='elongation'?'synthetic %':'synthetic MPa'])],'')+'<p>Preferred CE training index ≤ '+metallurgySpecs.preferredCE+'. Standard, structural and heavy wall simulated orders use this common fictional envelope; dimensions remain in the Quality laboratory. This is not an industry grade or a substitute for actual materials engineering.</p></details><h4>Process response for this shift</h4><div class="row"><label>Process assurance <select id="fyMetalRecipe" '+(!active||locked?'disabled':'')+'>'+Object.entries(recipes).map(([id,x])=>'<option value="'+id+'" '+(id===current?'selected':'')+'>'+esc(x.label+' · '+money(x.fee))+'</option>').join('')+'</select></label><button id="fySaveMetalRecipe" '+(!active||locked?'disabled':'')+'>Authorize this shift</button></div><p>'+esc(recipes[current]?.description||recipes.standard.description)+' Additional charges post only on a producing shift with available qualified QA. The engine accounts for modeled reject sensitivity before actual production and dispatch, not a retrospective output adjustment.</p>'+(record?'<p><b>Current projection:</b> '+number(record.knownT,1)+' t assayed eligible stock · '+number(record.unknownT,1)+' t unknown · max CE '+number(record.maxCE,3)+' · modeled extra reject '+number(100*record.rejectAdd,2)+' percentage points · projected assurance '+money(record.fee)+' · '+esc(record.reason)+'</p>':'')+'<h4>Posted heat assays · retained genealogy</h4>'+table(['Heat / receipt','Shift','Disposition','Class','C %','Mn %','Si %','P %','S %','CE','Yield MPa','Tensile MPa','Elongation %','Reasons'],assays.map(h=>[h.heat+' / '+h.receipt,h.reviewed+1,h.status,h.assay.processClass,...['C','Mn','Si','P','S','CE'].map(k=>number(h.assay.composition[k],4)),number(h.assay.mechanical.yieldMPa,1),number(h.assay.mechanical.tensileMPa,1),number(h.assay.mechanical.elongation,1),h.assay.violations.join('; ')||'Inside fictional envelope']),'No advanced assays posted.')+'<h4>Most recent closed shift · actual consumption evidence</h4>'+table(['Batch / order','Actual input heat references','Gross t','Prime t','Scrap t','Weighted CE','Source yield / tensile MPa','Actual lot QA','Trace disposition'],(latest?.metallurgy?.batches||[]).map(b=>[b.id+' / '+b.order+(b.line?' / line '+b.line:''),b.heats.join(', '),number(b.gross),number(b.prime),number(b.scrap),number(b.weightedCE,4),number(b.sourceYield,1)+' / '+number(b.sourceTensile,1),b.qa,b.disposition]),'No metallurgy-enabled producing history yet.')+'<p class="muted">Conservative process sensitivity uses the highest assayed eligible-buffer CE and sulfur; consumed weighted CE and source mechanical reference values above derive from actual posted batches and their coil allocations. Source properties are not a new finished-pipe mechanical test. Actual QA status refers to the existing inspection evidence. Opening unknown material is reported separately.</p><button id="fyMetallurgyCSV">Export metallurgy evidence CSV</button></section>'
}
const c=r=>r.map(v=>'"'+String(v??'').replaceAll('"','""')+'"').join(',')
export function metallurgyCSV(g){
 const rows=[['Type','Shift','Heat / batch','Receipt / order','Disposition','Line',...compositionKeys.map(x=>x+' %'),'CE','Yield MPa','Tensile MPa','Elongation %','Gross t','Prime t','Scrap t','Known gross t','Unknown gross t','Process recipe','Process fee','Evidence']]
 for(const h of g.studies?.heats||[])if(h.assay)rows.push(['Heat assay',h.reviewed+1,h.heat,h.receipt,h.status,'',...compositionKeys.map(x=>h.assay.composition[x]),h.assay.composition.CE,h.assay.mechanical.yieldMPa,h.assay.mechanical.tensileMPa,h.assay.mechanical.elongation,'','','','','','','',h.assay.violations.join('; ')||h.assay.processClass])
 for(const r of g.history||[])if(r.metallurgy){const m=r.metallurgy;rows.push(['Process shift',r.index+1,'','','','',...compositionKeys.map(()=>''),m.weightedCE,'','','',r.gross,r.good,r.scrap,m.consumedKnown,m.consumedUnknown,m.recipe,m.fee,m.reason]);for(const b of m.batches||[])rows.push(['Consumed batch',r.index+1,b.id,b.order,b.disposition,b.line||'',...compositionKeys.map(()=>''),b.weightedCE,b.sourceYield,b.sourceTensile,'',b.gross,b.prime,b.scrap,b.knownGross,b.unknownGross,m.recipe,'',b.heats.join('; ')+' | '+(b.qa||'')])}
 return rows.map(c).join('\r\n')
}
