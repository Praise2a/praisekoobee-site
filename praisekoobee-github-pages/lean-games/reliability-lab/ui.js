const {seq,sum,avg,sd,random,Phi,inv,check}=Rel
const $=id=>document.getElementById(id)
const esc=v=>String(v??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const f=(v,n=2)=>Number.isFinite(v)?Math.abs(v)>1e7||v!==0&&Math.abs(v)<10**-n?v.toExponential(2):v.toFixed(n):'—'
const pct=v=>Number.isFinite(v)?f(v*100,1)+'%':'—'
const money=v=>Number.isFinite(v)?'$'+Math.round(v).toLocaleString('en-US'):'—'
const table=(h,rows)=>'<div class="roll"><table><thead><tr>'+h.map(t=>'<th>'+esc(t)+'</th>').join('')+'</tr></thead><tbody>'+rows.map(r=>'<tr>'+r.map(v=>'<td>'+esc(v)+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>'
const cards=a=>'<div class="metrics">'+a.map(([k,v])=>'<div>'+esc(k)+'<b>'+esc(v)+'</b></div>').join('')+'</div>'
const select=(id,title,a,i=0)=>'<label>'+title+'<select id="'+id+'">'+a.map((v,j)=>'<option '+(i===j?'selected':'')+'>'+esc(v)+'</option>').join('')+'</select></label>'
const number=(id,title,v)=>'<label>'+title+'<input id="'+id+'" type="number" step="any" value="'+v+'"></label>'
const num=(id,lo=-Infinity,hi=Infinity,integer=false)=>{const v=$(id).valueAsNumber;check(Number.isFinite(v)&&v>=lo&&v<=hi&&(!integer||Number.isInteger(v)),'Check '+$(id).parentElement.firstChild.textContent+' ('+lo+' to '+hi+').');return v}
const idx=id=>$(id).selectedIndex
const note=(s,w=false)=>'<div class="call '+(w?'warn':'')+'">'+s+'</div>'
function download(name,content,type){
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([content],{type}));a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000)
}
function csv(name,rows){
 const cell=v=>'"'+(typeof v==='string'&&/^\s*[=+@-]/.test(v)?"'":'')+String(v??'').replaceAll('"','""')+'"'
 download(name+'.csv','\ufeff'+rows.map(r=>r.map(cell).join(',')).join('\r\n'),'text/csv')
}
function graph(title,series,axis='Operating hours'){
 const colors=['#126393','#c36120','#148172','#765794','#9b3553']
 const W=innerWidth<560?345:555,H=238
 const data=series.flatMap(t=>t[1]).filter(a=>a.every(Number.isFinite))
 if(!data.length)return ''
 const x=data.map(a=>a[0]),y=data.map(a=>a[1]),l=Math.min(...x),r=Math.max(...x),low=Math.min(...y),high=Math.max(...y)
 const X=v=>66+(v-l)/(r-l||1)*(W-92),Y=v=>184-160*(v-low)/(high-low||1)
 let svg=''
 for(let i=0;i<=4;i++){
 const a=l+(r-l)*i/4,b=low+(high-low)*i/4
 svg+='<path stroke="#d6e3e7" d="M66 '+Y(b)+'H'+(W-26)+'"/><text x="60" y="'+(Y(b)+4)+'" text-anchor="end">'+f(b,high-low>20?0:3)+'</text><text x="'+X(a)+'" y="206" text-anchor="middle">'+f(a,r-l>20?0:2)+'</text>'
 }
 series.forEach(([label,pts,style],j)=>{
 const color=colors[j%5],a=pts.filter(v=>v.every(Number.isFinite))
 if(style!=='dot')svg+='<polyline points="'+a.map(([x,y])=>X(x)+','+Y(y)).join(' ')+'" stroke="'+color+'" stroke-width="2" fill="none" '+(style==='dash'?'stroke-dasharray="5 4"':'')+'/>'
 if(style==='dot'||a.length<45)svg+=a.map(([x,y])=>'<circle r="3" cx="'+X(x)+'" cy="'+Y(y)+'" fill="'+color+'"><title>'+esc(label)+' · '+f(x)+' / '+f(y,4)+'</title></circle>').join('')
 })
 return '<div class="plot"><h3>'+esc(title)+'</h3><svg role="img" aria-label="'+esc(title)+'" viewBox="0 0 '+W+' '+H+'">'+svg+'<text x="'+W/2+'" y="232" text-anchor="middle">'+esc(axis)+'</text></svg><div class="legend">'+series.map(([s],i)=>'<span style="color:'+colors[i%5]+'">● '+esc(s)+'</span>').join('')+'</div></div>'
}
