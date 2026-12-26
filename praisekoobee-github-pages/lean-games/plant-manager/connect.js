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
if(query.has('mill')&&index>=0)connect()
