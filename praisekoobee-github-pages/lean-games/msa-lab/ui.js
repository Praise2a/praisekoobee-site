export const $=id=>document.getElementById(id)
export const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
export const f=(v,n=4)=>Number.isFinite(v)?(v!==0&&Math.abs(v)<10**-n?v.toExponential(2):v.toFixed(n)):'—'
export const pct=v=>Number.isFinite(v)?f(100*v,1)+'%':'—'
export const table=(h,rows)=>'<div class="scroll"><table><thead><tr>'+h.map(v=>'<th>'+esc(v)+'</th>').join('')+'</tr></thead><tbody>'+rows.map(r=>'<tr>'+r.map(v=>'<td>'+esc(v)+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>'
export const cards=a=>'<div class="metrics">'+a.map(([k,v])=>'<div>'+k+'<b>'+v+'</b></div>').join('')+'</div>'
export const select=(id,label,opts,i=0)=>'<label>'+label+'<select id="'+id+'">'+opts.map((v,j)=>'<option '+(j===i?'selected':'')+'>'+esc(v)+'</option>').join('')+'</select></label>'
export function csv(name,a){
 const link=document.createElement('a')
 const q=v=>'"'+(typeof v==='string'&&/^\s*[=+@-]/.test(v)?"'":'')+String(v).replaceAll('"','""')+'"'
 link.href=URL.createObjectURL(new Blob([a.map(r=>r.map(q).join(',')).join('\r\n')],{type:'text/csv'}));link.download='MSA-'+name+'.csv';link.click();setTimeout(()=>URL.revokeObjectURL(link.href),2000)
}
export function plot(title,series,labels,legend=[],refs=[],dots=false){
 const vals=series.flat().concat(refs).filter(Number.isFinite)
 if(!vals.length)return ''
 const W=innerWidth<620?360:690,H=220,lo=Math.min(...vals),hi=Math.max(...vals),colors=['#175f91','#ba581d','#047763','#8549a2','#9e3549','#517439']
 const X=i=>67+(W-93)*i/Math.max(1,labels.length-1),Y=v=>H-36-161*(v-lo)/(hi-lo||1)
 let body=''
 for(let i=0;i<5;i++){
 const v=lo+(hi-lo)*i/4
 body+='<path d="M62 '+Y(v)+'H'+(W-20)+'" stroke="#dae5e9"/><text x="57" y="'+(Y(v)+4)+'" text-anchor="end">'+v.toFixed(hi-lo<.1?4:3)+'</text>'
 }
 labels.forEach((v,i)=>{if(i%Math.ceil(labels.length/(W<400?5:10))===0)body+='<text x="'+X(i)+'" y="208" text-anchor="middle">'+esc(v)+'</text>'})
 refs.forEach(v=>body+='<path d="M62 '+Y(v)+'H'+(W-20)+'" stroke="#a04f38" stroke-dasharray="5 4"/>')
 series.forEach((a,j)=>{
 const color=colors[j%colors.length]
 if(!dots)body+='<polyline fill="none" stroke="'+color+'" stroke-width="1.7" points="'+a.map((v,i)=>X(i)+','+Y(v)).join(' ')+'"/>'
 a.forEach((v,i)=>body+='<circle cx="'+X(i)+'" cy="'+Y(v)+'" r="3.3" fill="'+color+'" stroke="white" stroke-width=".6"><title>'+esc(labels[i])+' · '+f(v)+'</title></circle>')
 })
 return '<div class="plot"><h3>'+title+'</h3><svg role="img" aria-label="'+title+'" viewBox="0 0 '+W+' '+H+'">'+body+'</svg><div class="legend">'+legend.map((s,i)=>'<span style="color:'+colors[i%6]+'">● '+esc(s)+'</span>').join('')+'</div></div>'
}

// Keep long study reports navigable without rerunning the measurements.
export function graphIndex(root){
 const graphs=[...root.querySelectorAll('.plot')]
 if(!graphs.length)return
 const menu=document.createElement('div')
 menu.className='graphIndex'
 menu.innerHTML=select('graph-'+root.id,'Jump to graph',['Choose a graph',...graphs.map(el=>el.getAttribute('aria-label')||el.querySelector('svg')?.getAttribute('aria-label')||'Graph')])
 const picker=menu.querySelector('select')
 picker.onchange=()=>{
  const graph=graphs[picker.selectedIndex-1]
  if(!graph)return
  graph.tabIndex=-1
  graph.focus({preventScroll:true})
  graph.scrollIntoView({block:'center'})
  picker.selectedIndex=0
 }
 root.prepend(menu)
}
