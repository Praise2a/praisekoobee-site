import {esc} from './plot.js?v=steps23'

// Snapshot rendered evidence only. Never serialize application storage, scripts or file inputs.
export function evidenceReport(box,name,family,reviewed,download){
 const out=box.cloneNode(true)
 const controls='input,select,textarea'
 const original=box.querySelectorAll(controls)
 out.querySelectorAll(controls).forEach((el,i)=>{
  const source=original[i]
  if(source.type==='file'||source.closest('[hidden]')){el.remove();return}
  const val=source.tagName==='SELECT'?source.selectedOptions[0]?.textContent:
   ['checkbox','radio'].includes(source.type)?(source.checked?'Yes':'No'):source.value
  const span=document.createElement('span')
  span.className='answer'
  span.textContent=val||'—'
  el.replaceWith(span)
 })
 out.querySelectorAll('button,script,iframe,object,[hidden],#related,#choices,#savedState,.katex-html').forEach(el=>el.remove())
 out.querySelector('.bar')?.remove()
 out.querySelectorAll('details').forEach(el=>el.open=true)
 out.querySelectorAll('a').forEach(el=>{
  if(el.href.startsWith('https://support.minitab.com/'))el.href=el.href
  else el.replaceWith(document.createTextNode(el.textContent))
 })
 const date=new Date().toISOString()
 const html='<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta http-equiv="Content-Security-Policy" content="default-src &apos;none&apos;; style-src &apos;unsafe-inline&apos;"><title>'+esc(name)+'</title><style>body{font:15px/1.5 system-ui;color:#18344b;max-width:990px;margin:auto;padding:4%}h2,h3{color:#105689;break-after:avoid}h2{font-size:26px}h3{border-top:1px solid #cedde5;padding-top:12px}table{border-collapse:collapse;font-size:13px;max-width:100%}td,th{text-align:right;padding:6px;border-bottom:1px solid #cedde5}td:first-child,th:first-child{text-align:left}label,small{display:block}label{font-weight:600;margin:8px 0}small{font-weight:400;color:#406174}.answer{white-space:pre-wrap;overflow-wrap:anywhere;font-weight:400;color:#134b6c}label .answer{display:block;padding:5px 10px;background:#edf6fa}svg{display:block;max-width:100%;max-height:78vh;break-inside:avoid}tr{break-inside:avoid}.scroll{overflow:auto}summary{font-weight:bold}@media print{.scroll{overflow:visible}td,th{font-size:8pt;padding:3px}}</style><body><small>Applied Statistics &amp; Analytics Lab · '+esc(family)+' · '+date+'</small><p>'+ (reviewed?'Self-reviewed evidence':'Draft evidence')+' · Independent training record</p>'+out.innerHTML+'</body></html>'
 download('Evidence-'+name.replace(/[^a-z0-9]+/gi,'-')+'-'+date.slice(0,10)+'.html',html,'text/html')
}
