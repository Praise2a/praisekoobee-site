import {esc} from './plot.js?v=steps23'
const $=id=>document.getElementById(id)
const text=v=>esc(String(v??''))
export function decorate(){
 for(const svg of $('plot').querySelectorAll(':scope > svg')){
  const [sub,foot]=['chartSub','chartFoot'].map(k=>$(k).value.trim())
  const box=svg.viewBox.baseVal
  if(!box.width||(!sub&&!foot))continue
  const w=box.width,h=box.height
  const top=sub?34:0,bottom=foot?35:0
  svg.setAttribute('viewBox','0 '+(-top)+' '+w+' '+(h+top+bottom))
  const add=(y,s)=>{
   const node=document.createElementNS('http://www.w3.org/2000/svg','text')
   node.setAttribute('x',w/2);node.setAttribute('y',y);node.setAttribute('text-anchor','middle')
   node.setAttribute('font-size',Math.min(15,w*1.4/s.length));node.setAttribute('fill','#254461')
   node.textContent=s;svg.append(node)
  }
  if(sub)add(-10,sub)
  if(foot)add(h+22,foot)
 }
}
export function reportFile({title,study,comment,theory,path,question,explanation,download}){
 const clean=html=>{
  const box=document.createElement('div');box.innerHTML=html
  box.querySelectorAll('.katex-html,button,script,style,iframe,object,input,select').forEach(n=>n.remove())
  box.querySelectorAll('textarea').forEach(n=>n.remove())
  box.querySelectorAll('details').forEach(n=>n.open=true)
  return box.innerHTML
 }
 const notes=[...$('result').querySelectorAll('textarea')].map(t=>t.value.trim()).filter(Boolean)
 const p=(title,value)=>value?'<h2>'+text(title)+'</h2><p>'+text(value)+'</p>':''
 const settings=[...document.querySelectorAll('#analysisArea aside select,#analysisArea aside input')].filter(n=>!n.closest('[hidden],#sheet')&&n.id&&n.type!=='button'&&n.type!=='file').map(n=>{
  const label=n.closest('label')?.cloneNode(true)
  label?.querySelectorAll('select,input,small').forEach(t=>t.remove())
  const value=n.type==='checkbox'?(n.checked?'Yes':'No'):n.selectedOptions?.[0]?.textContent??n.value
  return '<tr><td>'+text(label?.textContent.trim()||n.id)+'</td><td>'+text(value)+'</td></tr>'
 }).join('')
 const date=new Date().toISOString()
 const html='<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><meta http-equiv="Content-Security-Policy" content="default-src &apos;none&apos;; style-src &apos;unsafe-inline&apos;"><title>'+text(title)+'</title><style>body{font:15px/1.55 system-ui;color:#18344f;max-width:960px;padding:4%;margin:auto}h1,h2,h3{color:#134f82;break-after:avoid}h2{border-top:1px solid #c4d5e4;padding-top:14px;font-size:19px}h3{font-size:16px}svg{width:100%;height:auto;break-inside:avoid}table{border-collapse:collapse;font-size:13px;max-width:100%}td,th{padding:5px 9px;text-align:right;border-bottom:1px solid #ccdce5}td:first-child,th:first-child{text-align:left}tr{break-inside:avoid}p,td{overflow-wrap:anywhere}math{font-size:16px}.scroll{overflow:auto}@media print{body{padding:0;font-size:11pt}.scroll{overflow:visible}table{font-size:8pt}svg{max-height:80vh}}</style><body><small>Applied Statistics &amp; Analytics Lab · Independent training · '+date+'</small><h1>'+text(title)+'</h1><p>'+text($('filename').textContent)+' · '+text($('counts').textContent)+'</p>'+p('Study question',study.problem)+p('Business impact',study.impact)+p('Purpose',study.aim)+p('Training example · data dictionary and sampling plan',study.sample)+p('Conditions and method',study.why)+p('Minitab procedure',path)+'<h2>Mathematical foundation</h2>'+clean(theory)+'<h2>Analysis settings</h2><table>'+settings+'</table><h2>Results</h2>'+clean($('result').innerHTML)+clean($('plot').innerHTML)+p('Interpretation',comment)+p('Reading the evidence',study.read)+p('Recommended verification',study.act)+p('Analyst notes',notes.join(' '))+p('Knowledge check',question)+p('Review',explanation)+'</body></html>'
 download('Lab-'+title.replace(/[^a-z0-9]+/gi,'-').slice(0,55)+'-'+date.slice(0,10)+'.html',html,'text/html')
}
