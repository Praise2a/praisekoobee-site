// Simulated process measurements. Nominal dimensions and tolerances are fictional
// training parameters, not customer specifications, standards or field measurements.
import {pipe} from './engine.js'
import {traceProjection} from './material-trace.js'
import {workforcePlan,assignedWorker} from './workforce.js'
import {actionAllowed} from './executive.js'
import {partsCommitted} from './spare-parts.js'
export const characteristics=[{key:'od',name:'Outside diameter',unit:'mm'},{key:'wall',name:'Wall thickness',unit:'mm'},{key:'seam',name:'Seam indication index',unit:'model units'}]
export const specs=sku=>[[[114.3,.8],[5.0,.35],[1,.65]],[[168.3,1.0],[6.0,.4],[1,.65]],[[219.1,1.2],[8.0,.5],[1,.65]]][sku]
const round=v=>Math.round(v*1000)/1000,mean=a=>a.reduce((s,v)=>s+v,0)/a.length
const esc=v=>String(v??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const rng=key=>{let seed=2166136261;for(const ch of key)seed=Math.imul(seed^ch.charCodeAt(0),16777619)>>>0;return ()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)}
export const verificationFee=180
function measure(batch,row,index,verify=false){
 const random=rng(batch.id+':'+index+':'+(verify?'sorted-prime':'process')),values={},violations=[]
 const line=batch.line&&batch.line!=='A'?row.parallel?.lines?.find(l=>l.id===batch.line):null,wear=line?.wearClose||row.endWear||[0,0,0],risk=Math.min(1,(line?.defect??row.defect??0)/.085)
 for(let j=0;j<3;j++){
  const metric=characteristics[j], [target,tol]=specs(batch.sku)[j]
  const spread=verify?.24:.23+risk*.52,drift=verify?0:j===0?(wear[0]/100-.25)*.67:j===1?-(wear[0]/100-.25)*.7:Math.min(.82,risk*.84)
  const readings=Array.from({length:5},()=>round(target+tol*(drift+spread*((random()+random()+random())-1.5)*1.45)))
  values[metric.key]=readings
  for(let i=0;i<readings.length;i++)if(readings[i]<target-tol-1e-8||readings[i]>target+tol+1e-8)violations.push(metric.key+' #'+(i+1))
 }
 return {values,violations}
}
const available=(g,row)=>!g.mill.inspectionHold&&!row.hse?.siteHold&&!row.auxiliary?.inspectHold&&!row.interlocks?.dispatchHold&&row.workforce?.qualityAvailable!==false
const inspector=row=>row.workforce?assignedWorker(row.workforce,'quality')?.name||'Unstaffed':'Standard simulated QA crew'
export function setQualityEnabled(g,plant,enabled){
 if(g.elapsed||g.index>=g.limit||!!g.qa?.enabled===enabled)return false
 if(!enabled&&(g.qa?.holds?.length||g.qa?.pending?.length||g.qa?.untrackedOrders?.length))return false
 g.qa={...(g.qa||{plant,started:g.index,holds:[],pending:[]}),enabled:!!enabled};return true
}
export function scheduleVerification(g,id,authorized=true){
 if(!authorized||!g.qa?.enabled||g.elapsed||g.index>=g.limit||!g.qa.holds.some(h=>h.batch===id)||g.qa.pending.includes(id)||!g.quality||g.mill.inspectionHold||workforcePlan(g)?.qualityAvailable===false)return false
 g.qa={...g.qa,pending:[...g.qa.pending,id]};return true
}
export function cancelVerification(g,id){if(g.elapsed||!g.qa?.pending.includes(id))return false;g.qa={...g.qa,pending:g.qa.pending.filter(x=>x!==id)};return true}
// Forecast from the same actual lot allocation. Only posted close creates evidence.
// Process samples cover unsorted output; failures quarantine its modeled prime lot.
// A later sorted-prime verification checks that already-accounted-for prime material.
export function qualityProjection(g,row,after){
 if(!g.qa?.enabled)return null
 const q=g.qa,trace=traceProjection(g,row,after,q.plant),canInspect=available(g,row),samples=[],verified=[],holds=q.holds.map(h=>({...h})),pending=q.pending||[]
 // Verification must be scheduled, staffed and use enabled extra checks. It is a
 // separate test of already segregated modeled prime output; no scrap is recovered.
 if(canInspect&&row.quality)for(const h of holds){if(!pending.includes(h.batch))continue;const result=measure({id:h.batch,sku:h.sku},row,g.index,true);verified.push({...h,...result,status:result.violations.length?'Retained on hold':'Verified release',inspector:inspector(row),index:g.index})}
 const released=new Set(verified.filter(v=>v.status==='Verified release').map(v=>v.batch)),remaining=holds.filter(h=>!released.has(h.batch))
 if(trace.error)return {version:1,index:g.index,error:trace.error,samples,verified:[],holds,blocked:[],globalHold:true,fee:0,untrackedOrders:[...new Set([...(q.untrackedOrders||[]),...(row.lots||[]).filter(l=>l.good>1e-7).map(l=>l.id)])]}
 // If a previous shift's genealogy could not reconcile, never fabricate its samples.
 // Once actual retained stock has a valid opening reference, place it into the
 // normal verification queue; keep any remaining unknown order blocked.
 const untrackedOrders=[]
 for(const id of q.untrackedOrders||[]){
  const order=g.mill.orders.find(o=>o.id===id),stock=[...(trace.record.openingBatches||[]),...(!g.trace?.invalid?g.trace?.finished||[]:[])].filter(b=>b.order===id&&b.prime>1e-7)
  if(!stock.length&&order&&order.qty-order.left>1e-7){untrackedOrders.push(id);continue}
  for(const b of stock)if(!remaining.some(h=>h.batch===b.id))remaining.push({batch:b.id,order:b.order,sku:b.sku,prime:b.prime,index:g.index,reason:'Prior trace exception · verification required',coils:b.inputs?.map(i=>i.coil)||[]})
 }
 for(const b of trace.record.batches){
  const test=canInspect?measure(b,row,g.index):{values:null,violations:[]},status=!canInspect?'Awaiting verification':test.violations.length?'Quarantined':'Process sample passed'
  const data={batch:b.id,order:b.order,sku:b.sku,...(b.line?{line:b.line}:{}),prime:b.prime,coils:b.inputs.map(i=>i.coil),index:g.index,inspector:inspector(row),status,...test}
  samples.push(data)
  if(status!=='Process sample passed'&&b.prime>1e-7)remaining.push({batch:b.id,order:b.order,sku:b.sku,prime:b.prime,index:g.index,reason:status==='Quarantined'?test.violations.join(', '):'Inspection unavailable',coils:b.inputs.map(i=>i.coil)})
 }
 return {version:1,index:g.index,samples,verified,holds:remaining,blocked:[...new Set([...remaining.map(h=>h.order),...untrackedOrders])],untrackedOrders,globalHold:false,fee:verified.length*verificationFee}
}
export function commitQuality(g,row){
 if(!g.qa?.enabled||!row.qaInspection)return
 const posted=row.qaInspection
 // Reconciliation failures are clearly marked and never produce fabricated samples.
 if(row.trace?.status!=='Reconciled'&&!posted.error)throw Error('Quality inspection requires reconciled batch genealogy')
 if(!posted.error){const ids=new Set(row.trace.batches.map(b=>b.id));if(posted.samples.some(s=>!ids.has(s.batch)))throw Error('Quality sample batch mismatch');if(row.trace.shipments.some(s=>posted.blocked.includes(s.order)))throw Error('Quarantined order dispatched')}
 g.qa={...g.qa,holds:posted.holds,pending:[],untrackedOrders:posted.untrackedOrders||[]};delete posted.holds
}
export function qualityGroups(g,sku,key,limit=100){
 if(!specs(sku)||!characteristics.some(c=>c.key===key))return []
 const out=[];for(let i=(g.history||[]).length-1;i>=0&&out.length<limit;i--){const r=g.history[i];for(const s of [...(r.qaInspection?.samples||[])].reverse()){if(s.sku!==sku||s.values?.[key]?.length!==5)continue;out.push({index:r.index,date:r.date,shift:r.shift,batch:s.batch,readings:s.values[key],status:s.status});if(out.length===limit)break}}
 return out.reverse()
}
export function qualitySnapshot(g,sku,key){
 const metric=characteristics.find(c=>c.key===key),spec=specs(sku)?.[characteristics.indexOf(metric)]
 if(!metric||!spec)return null
 const rows=qualityGroups(g,sku,key),[target,tol]=spec
 return {product:pipe[sku].name,metric:metric.name,unit:metric.unit,lsl:round(target-tol),usl:round(target+tol),rows}
}
export function qualityCSV(g,sku,key,subgroupsOnly=false){
 if(subgroupsOnly)return qualityGroups(g,sku,key,10000).map(x=>x.readings.join(',')).join('\r\n')
 const rows=[['Date','Shift','Index','Batch','Order','Product','Sample type','Inspector','Disposition','Coils','Characteristic','Unit','LSL','USL','Reading 1','Reading 2','Reading 3','Reading 4','Reading 5']]
 for(const r of g.history||[])for(const s of [...(r.qaInspection?.samples||[]).map(x=>({...x,type:'Process'})),...(r.qaInspection?.verified||[]).map(x=>({...x,type:'Sorted-prime verification'}))])for(const [i,m] of characteristics.entries()){
  const [target,tol]=specs(s.sku)[i];rows.push([r.date,r.shift,r.index+1,s.batch,s.order,pipe[s.sku].name,s.type,s.inspector,s.status,s.coils?.join(' ')||'',m.name,m.unit,round(target-tol),round(target+tol),...(s.values?.[m.key]||[])])
 }
 return rows.map(r=>r.map(v=>'"'+String(v??'').replaceAll('"','""')+'"').join(',')).join('\r\n')
}
const f=v=>Number(v).toFixed(3)
function chart(snapshot){
 const groups=snapshot?.rows||[];if(groups.length<2)return '<p class="note">Collect at least two same-product subgroups to display the chart; use 25 or more stable reference groups before interpreting limits.</p>'
 const points=groups.slice(-40),baseline=groups.slice(0,25),means=points.map(x=>mean(x.readings)),center=mean(baseline.map(x=>mean(x.readings))),range=mean(baseline.map(x=>Math.max(...x.readings)-Math.min(...x.readings))),ucl=center+.577*range,lcl=center-.577*range
 const high=Math.max(ucl,snapshot.usl,...means),low=Math.min(lcl,snapshot.lsl,...means),pad=Math.max(.01,(high-low)*.08),y=v=>220-(v-low+pad)/(high-low+2*pad)*175,x=i=>80+i*730/Math.max(1,points.length-1)
 const guides=[[snapshot.usl,'USL','#9a6c25'],[snapshot.lsl,'LSL','#9a6c25'],[ucl,'UCL','#9f3131'],[lcl,'LCL','#9f3131'],[center,'Mean','#16796b']].map(([v,label,colour])=>'<path d="M80 '+y(v)+' H810" stroke="'+colour+'" stroke-dasharray="5 4"/><text x="74" y="'+(y(v)+4)+'" text-anchor="end" fill="'+colour+'">'+label+' '+f(v)+'</text>').join('')
 const dots=means.map((v,i)=>'<circle cx="'+x(i)+'" cy="'+y(v)+'" r="5" fill="'+(v>ucl||v<lcl?'#a7352f':'#087b70')+'"><title>'+esc(points[i].batch)+' · shift '+(points[i].index+1)+' · '+f(v)+'</title></circle>').join('')
 return '<div class="qaChart"><svg role="img" aria-label="Sample subgroup mean chart with preliminary control limits and model specifications" viewBox="0 0 840 252" font-size="12"><rect width="840" height="252" rx="8" fill="#f6f9fa"/>'+guides+'<polyline fill="none" stroke="#416b80" stroke-width="2" points="'+means.map((v,i)=>x(i)+','+y(v)).join(' ')+'"/>'+dots+'<text x="80" y="246">'+esc(points[0].batch)+'</text><text x="810" y="246" text-anchor="end">'+esc(points.at(-1).batch)+'</text></svg></div><p><b>'+groups.length+' posted subgroups</b> · X̄ limits estimated from first '+baseline.length+' of the selected 100 most recent groups (n=5). '+(baseline.length<25?'Preliminary only. ':'Review baseline stability before interpreting. ')+'Specification limits are not control limits. This chart is a simulated process study, not a release decision.</p>'
}
const table=(headers,rows,empty)=>'<div class="scroll qaTableScroll" tabindex="0"><table><thead><tr>'+headers.map(h=>'<th scope="col">'+esc(h)+'</th>').join('')+'</tr></thead><tbody>'+(rows.length?rows.map(row=>'<tr>'+row.map((v,i)=>'<td>'+((v&&typeof v==='object')?v.html:esc(v))+'</td>').join('')+'</tr>').join(''):'<tr><td colspan="'+headers.length+'">'+esc(empty)+'</td></tr>')+'</tbody></table></div>'
export function qualityPanel(c,plant,r,locked,selection={sku:0,key:'wall'},feedback=''){
 const g=c.mills[plant],q=g.qa,enabled=!!q?.enabled,h=q?.holds||[],forecast=r?.qaInspection,rows=(g.history||[]).slice(-30).flatMap(x=>(x.qaInspection?.samples||[]).map(s=>({...s,date:x.date}))).reverse().slice(0,12),verified=(g.history||[]).slice(-30).flatMap(x=>(x.qaInspection?.verified||[]).map(s=>({...s,date:x.date}))).reverse().slice(0,12),s=qualitySnapshot(g,selection.sku,selection.key),allowVerify=g.quality&&!g.mill.inspectionHold&&!r?.hse?.siteHold&&!r?.auxiliary?.inspectHold&&workforcePlan(g)?.qualityAvailable!==false,done=g.index>=g.limit,allowAuthority=actionAllowed(c,(q?.pending?.length||0)*verificationFee+verificationFee+(workforcePlan(g)?.premium||0)+partsCommitted(g)+(g.logistics?.outbound||[]).reduce((n,s)=>n+s.fee,0))
 const selectedMetric=characteristics.find(x=>x.key===selection.key)||characteristics[1],spec=specs(selection.sku)?.[characteristics.indexOf(selectedMetric)],n=forecast?.samples?.length||0,held=forecast?.blocked?.length||0,option=(v,label,sel)=>'<option value="'+v+'" '+(v===sel?'selected':'')+'>'+esc(label)+'</option>'
 const status=v=>({html:'<span class="qaStatus '+(v==='Process sample passed'||v==='Verified release'?'qaPass':'qaHold')+'">'+esc(v)+'</span>'})
 const sampleRows=samples=>samples.map(x=>[x.batch,'#'+x.order,pipe[x.sku]?.name,x.date||'Current plan',...characteristics.map(m=>x.values?.[m.key]?.map(f).join(' / ')||'Not sampled'),status(x.status)])
 return '<details id="fyQuality" class="fyEnterprise fyQuality"><summary>Quality laboratory · lot inspection &amp; SPC</summary><div class="fyEnterpriseBlock"><div class="qaHero"><div><small>QUALITY CONTROL · SIMULATED LABORATORY</small><h3>'+ (plant?'South Mill':'North Mill')+' · Inspection release centre</h3><p>Five process readings per posted batch, linked to its real simulator genealogy. Fictional tolerances for training only; not real product specifications.</p></div><b class="qaStatus '+(enabled?'qaPass':'')+'">'+(enabled?'MANAGED':'STANDARD')+'</b></div><div class="fyTraceKpis"><div><small>Held stock</small><b>'+h.reduce((a,b)=>a+b.prime,0).toFixed(1)+' t</b><span>'+h.length+' quarantined batches</span></div><div><small>Planned process groups</small><b>'+n+'</b><span>Preview, not posted</span></div><div><small>Forecast blocked orders</small><b>'+held+'</b><span>'+ (forecast?.globalHold?'Genealogy exception · all dispatch held':'Only affected orders blocked')+'</span></div><div><small>Verification cost</small><b>$'+(forecast?.fee||0).toLocaleString()+'</b><span>Charged at shift close</span></div></div>'+(!enabled?'<p>Existing campaigns retain normal inspection behavior until enabled. Earlier shifts and opening material have no invented dimensions.</p><button id="fyEnableQuality" '+(locked||done?'disabled':'')+'>Enable managed inspection</button>':'<p>Process failures quarantine the affected prime batch. Schedule a separate sorted-prime verification with extra checks, a qualified inspector and a valid measurement system. The modeled prime mass is unchanged; only dispatch is affected. Verification costs $180 per batch and posts to quality costs. Disabling is unavailable with open holds.</p><button id="fyDisableQuality" '+(locked||done||h.length||q.pending.length||q.untrackedOrders?.length?'disabled':'')+'>Return to standard inspection</button>')+(feedback?'<p class="note" role="status">'+esc(feedback)+'</p>':'')+'</div>'+
 '<section class="fyEnterpriseBlock"><h3>Quarantine &amp; verification queue</h3>'+(q?.untrackedOrders?.length?'<p class="alert">'+q.untrackedOrders.length+' order(s) held after a trace exception. Awaiting reconciled retained stock references before verification.</p>':'')+table(['Batch / order','Product','Prime t','Reason','Action'],h.map(x=>[x.batch+' / #'+x.order,pipe[x.sku]?.name,x.prime.toFixed(2),x.reason,{html:q.pending.includes(x.batch)?'<button data-qacancel="'+esc(x.batch)+'" '+(locked||done?'disabled':'')+'>Cancel verification</button>':'<button data-qaverify="'+esc(x.batch)+'" '+(locked||done||!allowVerify||!allowAuthority?'disabled':'')+'>Schedule verification · $180</button>'}]),'No posted quarantines.')+(!allowVerify&&h.length?'<p class="alert">Verification unavailable: extra checks, calibrated measurement system, qualified quality crew and site access required.</p>':'')+(!allowAuthority&&h.length?'<p class="alert">Additional verification exceeds current role spending authority.</p>':'')+'</section>'+
 '<section class="fyEnterpriseBlock"><h3>Current shift · forecast inspection</h3><p>These groups are projected for planning. They post only on shared shift close.</p>'+(forecast?.error?'<p class="alert">'+esc(forecast.error)+'</p>':'')+table(['Batch','Order','Product','Shift','OD mm · n=5','Wall mm · n=5','Seam index · n=5','Disposition'],sampleRows(forecast?.samples||[]),'No simulated process samples forecast.')+'</section>'+
 '<section class="fyEnterpriseBlock"><h3>Posted batch samples</h3>'+table(['Batch','Order','Product','Date','OD mm · n=5','Wall mm · n=5','Seam index · n=5','Disposition'],sampleRows(rows),'No posted measurement groups yet.')+'<h3>Verification register</h3>'+table(['Batch','Order','Product','Date','OD mm · n=5','Wall mm · n=5','Seam index · n=5','Disposition'],sampleRows(verified),'No verifications posted.')+'</section>'+
 '<section class="fyEnterpriseBlock"><h3>Statistical process control</h3><div class="row"><label>Product <select id="fyQASku">'+pipe.map((p,i)=>option(i,p.name,selection.sku)).join('')+'</select></label><label>Characteristic <select id="fyQAMetric">'+characteristics.map(m=>option(m.key,m.name,selection.key)).join('')+'</select></label><button id="fyQAChart">Update chart</button><button id="fyQAExport">Export full inspection CSV</button><button id="fyQASubgroups" '+(!s?.rows.length?'disabled':'')+'>Export SPC subgroups</button>'+(s?.rows.length>=2&&!done?'<a class="qaLink" target="_blank" rel="noopener" href="../spc-lab/?campaign='+encodeURIComponent(c.uid)+'&amp;plant='+plant+'&amp;shift='+c.index+'&amp;qa='+selection.sku+'.'+selection.key+'">Open in SPC Lab ↗</a>':'')+'</div><p>'+esc(selectedMetric.name)+' · modeled '+esc(selectedMetric.unit)+' · training limits '+(spec?f(spec[0]-spec[1])+' to '+f(spec[0]+spec[1]):'—')+'</p>'+chart(s)+'</section></details>'
}
