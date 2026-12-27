import {campaignKey} from './campaign.js'
import {readCampaign} from './campaign-storage.js'
import {campaignStudyKey,labEvidence,labRecordsCSV,validStudy} from './engineering.js'
import {names} from './career.js'
import {prepare} from './fiscal.js'
import {qualitySnapshot} from './quality-inspection.js'
import {labs,insight,prefix,describe} from './exchange.js'
const query=new URLSearchParams(location.search)
const index=labs.indexOf(location.pathname.split('/').find(x=>x.endsWith('-lab'))?.slice(0,-4))
function connect(){
 const dock=document.createElement('details')
 dock.open=true
 dock.style.cssText='display:block;background:#102f41;color:white;padding:12px 18px;font:14px/1.6 Arial;margin:0;position:relative;z-index:2'
 dock.innerHTML='<summary style="color:white;cursor:pointer">Plant Manager · linked shift</summary><div></div><output style="color:#86f2d6;display:block"></output><button type="button" style="padding:8px 12px;background:white;color:#12455c;border-radius:5px">Send to mill</button>'
 document.body.prepend(dock)
 const [summary,text,out,send]=dock.children
 let value=index<3?null:1
 function refresh(){
  send.disabled=true
  let saved
  try{saved=JSON.parse(localStorage.getItem('erw.manager.v2'))}catch{}
  if(!saved||saved.s.linkId!==query.get('mill')||saved.s.day!==Number(query.get('day'))||saved.live||saved.s.day>30){
   text.textContent='Shift unavailable. Reopen from the current mill planning screen.'
   return
  }
  const {s,plan}=saved
  summary.textContent='Plant Manager · Day '+s.day+' · '+s.log.length+' shifts closed'
  text.textContent=insight(index,s,plan)
  send.disabled=value===null
  out.textContent=value===null?'Complete the linked study to send a result.':index<3?describe(index,value):'Send a recommendation for review.'
  return s
 }
 window.addEventListener('mill-evidence',e=>{value=e.detail;refresh()})
 window.addEventListener('storage',refresh)
 send.onclick=()=>{
  const s=refresh()
  if(!s||value===null)return
  try{
   localStorage.setItem(prefix(s)+index,JSON.stringify({value,stamp:Date.now()}))
   out.textContent='Sent. Switch back to Plant Manager → Labs to review.'
  }catch{out.textContent='Browser storage unavailable.'}
 }
 refresh()
}
function connectUnified(){
 const mill=Number(query.get('plant')),shift=Number(query.get('shift')),id=query.get('campaign')
 const dock=document.createElement('details');dock.open=true;dock.style.cssText='display:block;background:#102f41;color:white;padding:12px 18px;font:14px/1.6 Arial;margin:0;position:relative;z-index:2'
 dock.innerHTML='<summary style="color:white;cursor:pointer">Plant Manager · unified engineering evidence</summary><div></div><output style="color:#86f2d6;display:block"></output><button type="button" style="padding:8px 12px;background:white;color:#12455c;border-radius:5px">Send recommendation to mill</button> <button type="button" style="padding:8px 12px;background:white;color:#12455c;border-radius:5px">Download actual shift records</button>'
 document.body.prepend(dock);const [summary,text,out,send,download]=dock.children;let value=index<3?null:1
 let version=0
 const qaChoice=/^([012])\.(od|wall|seam)$/.exec(query.get('qa')||'');let qaButton=null
 if(index===1&&qaChoice){qaButton=document.createElement('button');qaButton.textContent='Analyze posted simulator subgroups';qaButton.style.cssText='padding:8px 12px;background:#ddf4ef;color:#12455c;border-radius:5px';qaButton.disabled=true;dock.append(qaButton)}
 async function refresh(){
  const v=++version;send.disabled=download.disabled=true;if(qaButton)qaButton.disabled=true;let c;try{c=await readCampaign(localStorage,campaignKey)}catch{if(v===version)text.textContent='Campaign archive is currently unavailable.';return}if(v!==version)return;const g=c?.mills?.[mill]
  if(!c||!g||c.uid!==id||c.index!==shift||c.index>=c.limit){text.textContent='This campaign shift is no longer current. Reopen the lab from Engineering Labs in the plant manager.';out.textContent='';return}
  let r;try{r=prepare(g,()=>.99999).log.at(-1)}catch{}
  summary.textContent=names[mill]+' · Shared shift '+(shift+1)+' · '+(g.history||[]).length+' recorded shifts';text.textContent=labEvidence(g,r)[index];download.disabled=false
  if(qaButton)qaButton.disabled=(qualitySnapshot(g,Number(qaChoice[1]),qaChoice[2])?.rows.length||0)<2
  send.disabled=value===null||!!c.elapsed;out.textContent=c.elapsed?'Shift already started; review results before the next shift.':value===null?'Complete the linked training study to send a result.':index<3?describe(index,value):'Send a recommendation for manager review. This is not a validated physical measurement.'
  return c
 }
 if(qaButton)qaButton.onclick=async()=>{const c=await refresh();if(!c)return;const data=qualitySnapshot(c.mills[mill],Number(qaChoice[1]),qaChoice[2]);if(!data||data.rows.length<2)return;if(typeof window.openCampaignSPC!=='function'){out.textContent='Chart studio unavailable; reopen this lab.';return}window.openCampaignSPC(data,names[mill]);out.textContent='Loaded posted simulated production measurements into Chart studio.'}
 window.addEventListener('mill-evidence',e=>{value=e.detail;refresh()});window.addEventListener('storage',refresh)
 download.onclick=async()=>{const c=await refresh();if(!c)return;const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([labRecordsCSV(c.mills[mill],index)],{type:'text/csv'}));a.download=names[mill]+'-'+labs[index]+'-shift-records.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000)}
 send.onclick=async()=>{const c=await refresh();if(!c||value===null||c.elapsed)return;const d={campaign:id,mill,shift,lab:index,value,stamp:Date.now()};if(!validStudy(d,c,mill,index))return;try{localStorage.setItem(campaignStudyKey(id,mill,shift,index),JSON.stringify(d));out.textContent='Sent for approval. Return to Plant Manager → Engineering labs.'}catch{out.textContent='Browser storage unavailable.'}}
 refresh()
}
if(query.has('campaign')&&index>=0)connectUnified();else if(query.has('mill')&&index>=0)connect()
