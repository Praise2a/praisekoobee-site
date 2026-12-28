import {esc,table,csv} from './ui.js?v=nelson58'
export function attach(root,title,raw,fields=[]){
 const bar=document.createElement('div')
 bar.className='sessionActions row'
 bar.innerHTML='<button type="button">Download full report ↓</button><button type="button">Results CSV ↓</button><button type="button">Print results</button>'
 root.prepend(bar)
 function snapshot(){
  const copy=root.cloneNode(true)
  copy.prepend(document.getElementById('case').cloneNode(true))
  copy.querySelectorAll('button,.sessionActions,.graphIndex,script').forEach(n=>n.remove())
  copy.querySelectorAll('details').forEach(n=>n.open=true)
  copy.querySelectorAll('input,textarea,select').forEach((n,i)=>n.replaceWith(document.createTextNode(root.querySelectorAll('input,textarea,select')[i]?.value||'')))
  if(fields.length)copy.insertAdjacentHTML('beforeend','<h3>Analysis settings</h3>'+table(['Option','Selection'],fields))
  return copy
 }
 const stamp=new Date().toLocaleString()
 const doc=()=>{
  const a=raw?.()||[]
  return '<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta http-equiv="Content-Security-Policy" content="default-src '+ "'none'; style-src 'unsafe-inline'"+'"><title>'+esc(title)+'</title><style>body{font:14px/1.45 Arial;color:#20262e;max-width:990px;margin:2em auto;padding:0 1em}h1,h2,h3,h4{color:#145892;break-after:avoid}table{border-collapse:collapse;font-variant-numeric:tabular-nums}td,th{padding:4px 10px;text-align:right}th{border-bottom:1px solid #456}td:first-child,th:first-child{text-align:left}tr,.plot,svg{break-inside:avoid}svg{display:block;width:100%;max-width:780px;font-size:12px}.agreement-panels{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,320px),1fr))}.variation-row{display:flex;gap:10px}.variation-row>span:first-child{display:block;background:#1764a5;height:10px}.series-1>span:first-child{background:#9a4221}.series-2>span:first-child{background:#007466}.metrics{display:flex;gap:25px;flex-wrap:wrap}.metrics b{display:block}.legend span{margin-right:12px}.scroll{overflow:auto}@media print{body{font-size:10pt}.scroll{overflow:visible}table{font-size:9pt}svg{max-height:70vh}}.protocol{padding:12px 16px;background:#f4f8fa;border-left:3px solid #08786b}.protocol li{margin:8px 0}.plot h3{text-align:center;color:#222}.plot{border:1px solid #ccd4da;padding:12px;margin:14px 0}.scroll{overflow:auto}td{overflow-wrap:anywhere}summary{font-weight:bold}</style><h1>'+esc(title)+'</h1><p>Measurement System Analysis Lab · '+esc(stamp)+' · Independently calculated training results</p>'+snapshot().innerHTML+(a.length?'<h2>Run sheet</h2>'+table(a[0],a.slice(1)):'')+'</html>'
 }
 const [save,data,print]=bar.children
 save.onclick=()=>{
  const a=document.createElement('a')
  a.download='MSA-'+title.replace(/[^a-z0-9]+/gi,'-')+'.html'
  a.href=URL.createObjectURL(new Blob([doc()],{type:'text/html;charset=utf-8'}))
  a.click();setTimeout(()=>URL.revokeObjectURL(a.href),3000)
 }
 data.onclick=()=>{
  const rows=[[title],[stamp]]
  snapshot().querySelectorAll('h2,h3,h4,table,.metrics,p,li,.call').forEach(n=>{
   if(n.tagName==='TABLE')rows.push(...Array.from(n.rows,r=>Array.from(r.cells,c=>c.textContent)))
   else if(n.classList.contains('metrics'))rows.push(...Array.from(n.children,c=>[c.firstChild.textContent,c.lastChild.textContent]))
   else rows.push([n.textContent])
  })
  csv('Results',rows)
 }
 print.onclick=()=>{
  const w=window.open('','_blank')
  if(!w){save.click();return}
  w.document.write(doc());w.document.close();w.focus();w.print()
 }
}
