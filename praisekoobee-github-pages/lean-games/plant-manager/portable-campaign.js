import {convoyQuote} from './truck-scheduling.js'
// Offline, user-controlled portable campaign files. No user data leaves the
// browser; imports are previewed and never written before explicit approval.
import {yearLimit,stamp} from './campaign.js'
import {pipe} from './engine.js'
import {roles,names} from './career.js'
import {restoreArchive,readRestoreBackup} from './campaign-storage.js'
export const maxBackupBytes=256*1024*1024
const object=x=>x!==null&&typeof x==='object'&&!Array.isArray(x)
const integer=(v,min,max)=>Number.isSafeInteger(v)&&v>=min&&v<=max
const number=(v,min=-Infinity,max=Infinity)=>Number.isFinite(v)&&v>=min&&v<=max
const need=(ok,message)=>{if(!ok)throw Error(message)}
const array=(v,max=1000000)=>Array.isArray(v)&&v.length<=max
const month=/^20\d\d-(0[1-9]|1[0-2])$/
const date=/^\d{4}-\d{2}-\d{2}$/
const spans=['shift','day','week','month','year'],speeds=[1,5,10,50,3600,43200,432000]
function safeTree(value,depth=0){
 need(depth<64,'Campaign data is nested too deeply.')
 if(typeof value==='number')need(Number.isFinite(value),'Campaign contains a non-finite number.')
 if(typeof value==='string')need(value.length<=100000&&!/<\s*[a-z!/]/i.test(value)&&!/["']\s+(?:on\w+|style|src|href)\s*=/i.test(value)&&!/(?:javascript:|data:text\/html)/i.test(value),'Campaign contains unsupported markup.')
 if(value&&typeof value==='object'){
  for(const key in value){need(key!=='__proto__'&&key!=='prototype'&&key!=='constructor','Campaign contains an unsafe property.');safeTree(value[key],depth+1)}
 }
}
function orderedRows(rows,c,label,report){
 need(array(rows,c.index),label+' records invalid.')
 let last=-1
 for(const r of rows){
  need(object(r)&&integer(r.index,0,c.index-1)&&r.index>last,label+' contains duplicate or unordered shifts.')
  need(typeof r.date==='string'&&date.test(r.date)&&r.date===stamp(c,r.index)&&r.shift===(r.index%2?'Night':'Day'),label+' has an inconsistent shift date.')
  const numeric=report?['tons','earned','hours','grossT','rejectT','net']:['good','gross','scrap','hours','run','earned','net']
  for(const k of numeric)need(number(r[k]),label+' is missing numeric '+k+'.')
  last=r.index
 }
}
const registerArrays={
 workforce:['absences','assignments','external'],talent:['training','qualifications','objectives','reviews','leadership'],disruptions:['episodes','pending','orders'],
 erp:['orders'],cmms:['orders'],trace:['raw','finished'],parts:['lots','orders'],qa:['holds','pending'],flow:['staged'],finishing:['entries'],outbound:['appointments'],interlocks:['trips','pending'],procurement:['contracts'],strategy:['projects','bids'],
 studies:['msaHistory','doeHistory','rca','heats','heatPending'],credit:['invoices','collections','assessedMonths'],treasury:['loans','pending'],hse:['cases','training','events']
}
// Older unified saves remain importable. Validate known required structures,
// dates, balances and settings before touching the existing local save.
export function validatePortable(c){
 need(object(c)&&c.version===1,'Choose an exported unified campaign JSON file (version 1).')
 need(month.test(c.start)&&integer(c.years,1,100)&&integer(c.index,0,yearLimit(c.start,c.years)),'Campaign calendar is invalid.')
 need(c.limit===yearLimit(c.start,c.years)&&integer(c.active,0,1)&&number(c.elapsed,0,719.9999999999999)&&spans.includes(c.span)&&speeds.includes(c.speed)&&integer(c.target,0,c.limit),'Campaign clock is inconsistent.')
 need(array(c.mills,2)&&c.mills.length===2,'Both North and South mill records are required.')
 need(!c.uid||typeof c.uid==='string'&&/^[\w-]{1,120}$/.test(c.uid),'Campaign identity is invalid.')
 need(c.revision==null||integer(c.revision,0,Number.MAX_SAFE_INTEGER-1),'Campaign revision is invalid.')
 for(const [i,g] of c.mills.entries()){
  const label=names[i],s=g?.mill
  need(object(g)&&object(s),label+' operating state is missing.')
  for(const k of ['start','index','elapsed','span','speed','target','limit'])need(g[k]===c[k],label+' differs from the shared clock.')
  need(integer(s.day,1,30)&&integer(s.event,0,12)&&integer(s.last,0,pipe.length-1)&&number(s.stock,0)&&integer(s.kits,0,4)&&array(s.wear,3)&&s.wear.length===3&&s.wear.every(x=>number(x,0,100)),label+' equipment or stock state is invalid.')
  if(s.parallel!=null){
   const p=s.parallel;need(object(p)&&p.version===1&&array(p.lines,2)&&p.lines.length===2&&p.lines.every((l,j)=>l.id===['B','C'][j]&&typeof l.installed==='boolean'&&typeof l.pending==='boolean'&&typeof l.active==='boolean'&&typeof l.service==='boolean'&&integer(l.pace,0,2)&&integer(l.sku,-1,2)&&integer(l.allocation,0,220)&&integer(l.last,0,2)&&array(l.wear,3)&&l.wear.length===3&&l.wear.every(v=>number(v,0,100))),label+' parallel line register is invalid.')
  }
  need(array(s.installed,3)&&s.installed.every(x=>integer(x,0,2))&&array(s.log)&&s.log.length===0,label+' contains an invalid open mill record.')
  need(array(s.orders,100000),label+' order list is invalid.')
  const ids=new Set()
  for(const o of s.orders){need(object(o)&&integer(o.id,1,Number.MAX_SAFE_INTEGER)&&!ids.has(o.id)&&integer(o.sku,0,pipe.length-1)&&number(o.qty,0)&&number(o.left,0,o.qty+1e-6)&&number(o.release)&&number(o.due)&&number(o.ship,0)&&(!('price'in o)||number(o.price,0)),label+' contains an invalid or duplicate order.');ids.add(o.id)}
  need(object(g.plan)&&array(g.actions)&&[0,1,2].includes(g.pace)&&typeof g.quality==='boolean',label+' operating plan is invalid.')
  orderedRows(g.rows,c,label+' report',true);orderedRows(g.history,c,label+' history',false)
  for(const [key,fields] of Object.entries(registerArrays))if(g[key]!=null){
   need(object(g[key]),label+' '+key+' register is invalid.')
   // Some earlier module versions omit a field; reject malformed present
   // collections without requiring later optional feature data.
   for(const f of fields)if(f in g[key])need(array(g[key][f]),label+' '+key+' '+f+' register is invalid.')
  }
  if(g.outbound!=null){
   const l=g.outbound,seen=new Set(),reserved=new Set()
   need(l.version===1&&typeof l.enabled==='boolean'&&[1,2].includes(l.availableDocks)&&integer(l.next,1,Number.MAX_SAFE_INTEGER)&&array(l.appointments,100000),label+' outbound scheduler invalid.')
   for(const a of l.appointments){
    need(object(a)&&typeof a.id==='string'&&/^OUT-\d{6,}$/.test(a.id)&&!seen.has(a.id)&&integer(Number(a.id.slice(4)),1,l.next-1)&&integer(a.order,1,Number.MAX_SAFE_INTEGER)&&number(a.qty,1e-7,1248)&&integer(a.booked,0,c.index)&&integer(a.target,a.booked,Math.min(c.limit-1,a.booked+14))&&integer(a.attempts,0,c.index+1)&&['Booked','Dispatched','Cancelled','Order unavailable'].includes(a.status),label+' outbound appointment invalid.')
    const q=convoyQuote(a.qty)
    need(a.fee===q.fee&&a.trailers===q.trailers&&a.dockHours===q.dockHours,label+' outbound quote invalid.')
    if(a.status==='Booked'){need(l.enabled&&!reserved.has(a.order),label+' duplicate active outbound appointment.');reserved.add(a.order)}
    else need(integer(a.closed,a.booked,c.index)&&(a.status!=='Dispatched'||a.charged===a.fee),label+' outbound disposition invalid.')
    seen.add(a.id)
   }
   need(reserved.size<=24,label+' too many open outbound appointments.')
  }
  if(g.strategy!=null){
   const st=g.strategy;need(st.version===1&&st.enabled===true&&st.plant===i&&integer(st.started,0,c.index)&&array(st.projects)&&array(st.bids),label+' corporate strategy registry invalid.')
   for(const p of st.projects)need(object(p)&&['power','water'].includes(p.id)&&typeof p.request==='string'&&['Approved','Cancelled','Deferred','Commissioning','Operational'].includes(p.status)&&integer(p.approved,0,c.index)&&number(p.cost,0)&&(!('online' in p)||integer(p.online,p.approved,c.limit+6)),label+' strategy investment record invalid.')
   for(const b of st.bids)need(object(b)&&typeof b.tender==='string'&&integer(b.index,0,c.index)&&integer(b.sku,0,pipe.length-1)&&number(b.qty,0)&&number(b.price,0)&&['Won','Lost'].includes(b.status)&&integer(b.due,b.index,c.limit+10)&&(b.status!=='Won'||integer(b.order,1,Number.MAX_SAFE_INTEGER)),label+' strategy tender record invalid.')
  }
  for(const r of g.history)if(r.parallel!=null){
   const p=r.parallel,validLine=l=>object(l)&&['A','B','C'].includes(l.id)&&['hours','run','gross','good','earned','setup','pm','repair'].every(k=>number(l[k],0))&&array(l.lots,100000)
   need(object(p)&&p.version===1&&validLine(p.primary)&&p.primary.id==='A'&&array(p.lines,2)&&p.lines.every(validLine)&&new Set(p.lines.map(l=>l.id)).size===p.lines.length&&p.lines.every(l=>l.id!=='A')&&object(p.combined)&&['hours','run','gross','good','earned','ideal'].every(k=>number(p.combined[k],0))&&Math.abs(p.combined.gross-r.gross)<1e-5&&Math.abs(p.combined.good-r.good)<1e-5&&number(p.crew,0,15),label+' parallel line history invalid.')
  }
  for(const r of g.history)if(r.strategy!=null){const st=r.strategy;need(object(st)&&st.version===1&&st.index===r.index&&array(st.assets,2)&&number(st.capex,0)&&object(st.savings)&&number(st.savings.total,0)&&array(st.deliveries),label+' strategy history record invalid.')}
  if(g.closedCycles!=null)need(array(g.closedCycles),label+' archived cycles invalid.')
 }
 if(c.profile!=null){need(object(c.profile)&&integer(c.profile.level??0,0,roles.length-1)&&array(c.profile.awards??[])&&array(c.profile.moves??[]),'Career history is invalid.')}
 if(c.physical!=null)need(object(c.physical)&&array(c.physical.shipments),'Interplant shipment registry is invalid.')
 safeTree(c)
 return c
}
export function previewPortable(c){
 return {start:c.start,index:c.index,limit:c.limit,years:c.years,elapsed:c.elapsed,active:names[c.active],role:roles[c.profile?.level||0],mills:c.mills.map((g,i)=>({name:names[i],rows:g.rows.length,history:g.history.length,stock:g.mill.stock,open:g.mill.orders.filter(o=>!o.ship).length,output:g.rows.reduce((n,r)=>n+r.tons,0),cash:g.rows.reduce((n,r)=>n+(r.cashNet??r.net),0)}))}
}
async function limitedText(stream){
 const reader=stream.getReader(),decoder=new TextDecoder('utf-8',{fatal:true}),parts=[];let total=0
 try{for(;;){const {done,value}=await reader.read();if(done)break;total+=value.byteLength;need(total<=maxBackupBytes,'Uncompressed campaign exceeds the 256 MiB import limit.');parts.push(decoder.decode(value,{stream:true}))}parts.push(decoder.decode());return parts.join('')}
 finally{await reader.cancel().catch(()=>{})}
}
export async function decodePortable(file){
 need(file&&file.size>0&&file.size<=maxBackupBytes,'Select a campaign file under 256 MiB.')
 const head=new Uint8Array(await file.slice(0,2).arrayBuffer()),gzip=head[0]===0x1f&&head[1]===0x8b
 let stream=file.stream()
 if(gzip){need(typeof DecompressionStream==='function','This browser cannot open compressed backups. Use an uncompressed JSON backup.');stream=stream.pipeThrough(new DecompressionStream('gzip'))}
 let c
 try{c=JSON.parse(await limitedText(stream))}catch(e){throw Error('Could not read campaign file: '+e.message)}
 return validatePortable(c)
}
const saveBlob=(blob,name)=>{const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),10000)}
export async function downloadCampaign(c,compress=false,prefix='ERW-unified-campaign'){
 const blob=new Blob([JSON.stringify(c)],{type:'application/json'}),name=prefix+'-'+c.start+'-shift-'+c.index+'.json'
 if(compress){need(typeof CompressionStream==='function','Compressed export is not supported by this browser. Download JSON instead.');saveBlob(await new Response(blob.stream().pipeThrough(new CompressionStream('gzip'))).blob(),name+'.gz')}
 else saveBlob(blob,name)
}
// Separate modal maintains focus and allows cancellation without changing the
// parent workspace. Text is assigned using textContent, never imported HTML.
export async function portableDialog({storage,key,current,onImported,preflight=()=>{}}){
 const modal=document.createElement('dialog');modal.className='portableCampaign';document.body.append(modal)
 modal.innerHTML='<header><small>CAMPAIGN DATA / PORTABLE BACKUP</small><h2>Transfer or recover a campaign</h2></header><p>Download this campaign and import it on another device. The file contains both mills, closed shifts, operating plans, career history and approved engineering records. Unapproved lab drafts are device-local.</p><div class="portableActions"><button id="portablePlain">Download JSON</button><button id="portableGzip">Download compressed backup</button><button id="portablePrior">Download pre-restore recovery copy</button></div><section><h3>Restore from a campaign file</h3><label>Campaign JSON or JSON.GZ (up to 256 MiB uncompressed)<input type="file" id="portableFile" accept=".json,.gz,application/json,application/gzip"></label><div id="portableSummary" class="portableSummary" aria-live="polite">Choose a file to inspect its calendar and plant records. Nothing is overwritten during preview.</div><label class="portableConfirm"><input type="checkbox" id="portableConfirm" disabled> I want to restore this campaign. Keep the current saved campaign as a recovery copy if there is one.</label><p id="portableStatus" role="status"></p><div class="portableActions"><button id="portableRestore" disabled>Restore selected campaign</button><button id="portableClose">Close</button></div></section>'
 const $=id=>modal.querySelector('#'+id),status=$('portableStatus'),summary=$('portableSummary'),file=$('portableFile'),approve=$('portableConfirm'),restore=$('portableRestore'),close=$('portableClose')
 const raw=storage.getItem(key);let candidate=null,sequence=0,busy=false
 const report=message=>status.textContent=message
 $('portablePlain').disabled=!current;$('portableGzip').disabled=!current||typeof CompressionStream!=='function'
 const download=async(compress)=>{if(busy||!current)return;try{report('Preparing backup…');await downloadCampaign(current,compress);report('Backup downloaded.')}catch(e){report(e.message)}}
 $('portablePlain').onclick=()=>download(false);$('portableGzip').onclick=()=>download(true)
 $('portablePrior').onclick=async()=>{try{const backup=await readRestoreBackup(storage,key);if(!backup){report('No pre-restore recovery copy has been recorded.');return}await downloadCampaign(backup,false,'ERW-pre-restore');report('Recovery copy downloaded.')}catch(e){report(e.message)}}
 file.onchange=async()=>{
  const seq=++sequence;candidate=null;approve.checked=false;approve.disabled=true;restore.disabled=true;summary.textContent='Validating file…';report('')
  try{const c=await decodePortable(file.files[0]);if(seq!==sequence)return;preflight(c);candidate=c;const p=previewPortable(c)
   summary.replaceChildren()
   const title=document.createElement('h4');title.textContent=p.start+' · shift '+p.index+' / '+p.limit+' · campaign year '+p.years;summary.append(title)
   const detail=document.createElement('p');detail.textContent=p.role+' · '+(p.elapsed?'Paused inside shift at '+p.elapsed.toFixed(1)+' minutes':'Saved at a shift boundary');summary.append(detail)
   for(const m of p.mills){const card=document.createElement('p');card.textContent=m.name+': '+m.rows+' reports · '+m.history+' recorded shifts · '+m.stock.toFixed(1)+' t steel · '+m.open+' open orders · '+m.output.toFixed(1)+' prime t';summary.append(card)}
   if(current){const warning=document.createElement('p');warning.className='alert';warning.textContent='Current: '+current.start+' · shift '+current.index+'. Restore replaces this browser’s active campaign, preserving it as a recovery copy.';summary.append(warning)}
   approve.disabled=false;report('File validated. Confirm only if this is the campaign you want.')
  }catch(e){if(seq!==sequence)return;summary.textContent='No valid campaign selected.';report(e.message)}
 }
 approve.onchange=()=>{restore.disabled=!candidate||!approve.checked||busy}
 restore.onclick=async()=>{if(!candidate||!approve.checked||busy)return;busy=true;restore.disabled=true;close.disabled=true;file.disabled=true;approve.disabled=true;report('Saving validated campaign and recovery copy…')
  try{const restored=await restoreArchive(storage,key,candidate,raw);modal.close();onImported(restored)}catch(e){busy=false;file.disabled=false;close.disabled=false;approve.disabled=false;restore.disabled=!approve.checked;report('Restore not applied. '+e.message)}
 }
 close.onclick=()=>modal.close();modal.oncancel=e=>{if(busy)e.preventDefault()};modal.onclose=()=>modal.remove()
 modal.showModal()
}
