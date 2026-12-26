import {saveFile} from './ui.js'
export const fmt=v=>Number.isFinite(v)?(v!==0&&Math.abs(v)<.0001?v.toExponential(3):String(+v.toFixed(4))):'—'
const colors=['#243b73','#175991','#187eaa','#28a3ae','#71c5ae','#bfdc93','#f4df78','#efa443','#c75b38']
const range=n=>Array.from({length:n},(_,i)=>i)
const svg=(content,h=335)=>'<svg role="img" aria-label="Fitted response by factor settings" viewBox="0 0 520 '+h+'" style="background:white;width:100%;max-width:650px;font:13px sans-serif;fill:#183858">'+content+'</svg>'
const text=(x,y,t)=>'<text x="'+x+'" y="'+y+'" text-anchor="middle">'+t+'</text>'
export function trace(root,predict,names,label){
 const series=range(3).map(i=>range(61).map(j=>predict(range(3).map(k=>k===i?j/60:(1-j/60)/2))))
 const all=series.flat().filter(Number.isFinite),lo=Math.min(...all),hi=Math.max(...all)
 root.innerHTML='<h3>Response trace · '+label+'</h3>'+svg(series.map((ys,i)=>{
 const c=['#1260a0','#bf5615','#008572'][i]
 return '<polyline fill="none" stroke="'+c+'" stroke-width="2.5" points="'+ys.map((v,j)=>Number.isFinite(v)?(76+7*j)+','+(245-190*(v-lo)/(hi-lo||1)):'').join(' ')+'"/><g style="fill:'+c+'">'+text(95+i*165,22,names[i])+'</g>'
 }).join('')+'<path d="M76 55V245H496M216 55V245" stroke="#92aabd" fill="none"/>'+text(37,58,fmt(hi))+text(37,245,fmt(lo))+text(76,265,'0%')+text(216,265,'Equal blend')+text(490,265,'100%')+text(280,292,'Share of the selected feed'),310)+'<p>Follow one component from the equal blend. The remaining pair stays in a 1 to 1 ratio. A steep curve means a small substitution can shift the response. Gaps exclude unsupported blends.</p>'
}
export function map(root,{names,points,predict,mix=false,onlyPoints=false,continuous=false,allowed=()=>true,label,pass,choose,initial,physical=(i,v)=>fmt(v)}){
 let base=initial||points[0],a=0,b=1,angle=32,depth=false,data=[]
 const options=i=>names.map((n,k)=>'<option value="'+k+'" '+(i===k?'selected':'')+'>'+n+'</option>').join('')
 root.innerHTML='<div class="ax-row">'+(mix?'': '<label>Horizontal<select>'+options(a)+'</select></label><label>Vertical<select>'+options(b)+'</select></label><label>Hold others at run<select>'+points.map((x,i)=>'<option value="'+i+'">'+(i+1)+'</option>').join('')+'</select></label>')+'<label><input type="checkbox"> 3D view</label><label>Rotation<input type="range" min="-180" max="180" value="32"></label><button type="button">Map CSV</button></div><div class="ax-info"></div><div class="ax-map"></div><p class="ax-read" aria-live="polite">Select a point to inspect its predicted response.</p>'
 const $=q=>root.querySelector(q)
 const draw=()=>{
 let values=[]
 const add=(x,u,v)=>{
 if(!allowed(x))return
 const y=predict(x)
 if(Number.isFinite(y))values.push({x,u,v,y,ok:pass?.(x)})
 }
 const held=names.map((n,i)=>[a,b].includes(i)?'':n+' '+physical(i,base[i])).filter(Boolean)
 $('.ax-info').textContent=mix?'Triangle vertices from left, right and top · '+names.join(' / '):'Held constant · '+held.join(' · ')
 if(onlyPoints){
 for(const x of points)if(mix||x.every((v,i)=>i===a||i===b||base[i]===v))add(x,mix?x[1]+x[2]/2:(x[a]+1)/2,mix?x[2]:(x[b]+1)/2)
 }else if(mix||continuous){
 const n=depth?22:40
 for(let i=0;i<=n;i++)for(let j=0;j<=n;j++){
 const u=i/n,v=j/n
 if(mix){if(i+j<=n)add([(n-i-j)/n,u,v],u+v/2,v)}
 else{const x=base.slice();x[a]=2*u-1;x[b]=2*v-1;add(x,u,v)}
 }
 }else{
 const unique=arr=>[...new Set(arr)].sort((p,q)=>p-q)
 const U=unique(points.map(x=>x[a])),V=unique(points.map(x=>x[b]))
 U.forEach((i,r)=>V.forEach((j,s)=>{const x=base.slice();x[a]=i;x[b]=j;add(x,r/(U.length-1||1),s/(V.length-1||1))}))
 }
 data=values
 const ys=data.map(q=>q.y),lo=Math.min(...ys),hi=Math.max(...ys)
 if(!ys.length){$('.ax-map').textContent='No supported points on this slice. Choose another run.';return}
 if(!mix&&!depth&&(onlyPoints||!continuous)){
  // Use one labeled cell per factor combination, leaving unsupported settings empty.
  const levels=i=>[...new Set(points.map(x=>x[i]))].sort((x,y)=>x-y)
  const xs=levels(a),ys=levels(b).reverse()
  const w=394/xs.length,h=82,height=95+h*ys.length
  const X=i=>96+(i+.5)*w,Y=j=>48+(j+.5)*h
  let g='<g font-size="17" font-weight="600">'+text(260,25,'Fitted '+label)+'</g>'
  ys.forEach((v,j)=>{
   g+=text(66,Y(j)+5,physical(b,v))
   xs.forEach((u,i)=>{
    const k=data.findIndex(q=>q.x[a]===u&&q.x[b]===v)
    const q=data[k],x=X(i),y=Y(j)
    g+='<rect x="'+(x-w/2)+'" y="'+(y-h/2)+'" width="'+w+'" height="'+h+'" fill="'+(!q?'#f2f3f5':q.ok?'#e8f5f1':'white')+'" stroke="#b7c1cb"/>'
    if(!q){g+=text(x,y+5,'—');return}
    g+='<g data-pt="'+k+'"><rect data-pt="'+k+'" x="'+(x-w/2)+'" y="'+(y-h/2)+'" width="'+w+'" height="'+h+'" fill="transparent"/><g pointer-events="none"><g font-size="17" font-weight="600" fill="#145ba0">'+text(x,y+(pass?-3:5),fmt(q.y))+'</g>'+(pass?'<g fill="'+(q.ok?'#006550':'#a13816')+'">'+text(x,y+18,q.ok?'Meets limits':'Outside limits')+'</g>':'')+'</g></g>'
   })
  })
  xs.forEach((v,i)=>g+=text(X(i),height-27,physical(a,v)))
  g+=text(293,height-5,names[a])+'<g transform="translate(22 '+(48+h*ys.length/2)+') rotate(-90)">'+text(0,0,names[b])+'</g>'
  let interaction=''
  if(xs.length>=2&&xs.length<=5&&ys.length<=5){
   const X=i=>88+267*i/(xs.length-1),Y=v=>hi===lo?135:206-142*(v-lo)/(hi-lo)
   const palette=['#1162ae','#bf3825','#16805e','#754395','#a66a02']
   let lines='<g font-size="16" font-weight="600">'+text(260,22,'Interaction Plot for '+label)+'</g>'+text(220,41,'Fitted Means')+text(433,60,names[b])
   for(let i=0;i<=4;i++){
    if(lo===hi&&i!==2)continue
    const y=206-142*i/4
    lines+='<path d="M88 '+y+'H355" stroke="#d6dde4"/>'+text(48,y+4,fmt(lo+(hi-lo)*i/4))
   }
   lines+='<path d="M88 64V206H355V64Z" stroke="#85909b" fill="none"/>'
   xs.forEach((v,i)=>lines+=text(X(i),226,physical(a,v)))
   lines+=text(222,249,names[a])
   ys.forEach((v,j)=>{
    const color=palette[j],dash=j%2?'6 4':'none',ly=83+j*24
    const line=(x,y,u,v)=>'<path d="M'+x+' '+y+'L'+u+' '+v+'" stroke="'+color+'" stroke-width="2" stroke-dasharray="'+dash+'"/>'
    lines+=line(390,ly,421,ly)+text(458,ly+4,physical(b,v))
    let prev
    xs.forEach((u,i)=>{
     const k=data.findIndex(q=>q.x[a]===u&&q.x[b]===v)
     if(k<0){prev=null;return}
     const x=X(i),y=Y(data[k].y)
     if(prev)lines+=line(...prev,x,y)
     lines+='<circle data-pt="'+k+'" cx="'+x+'" cy="'+y+'" r="5" fill="'+color+'"><title>'+fmt(data[k].y)+'</title></circle>'
     prev=[x,y]
    })
   })
   interaction=svg(lines,262)+'<small>Lines connect fitted values at the displayed levels. Check the interaction term on the model scale.</small>'
  }
  $('.ax-map').innerHTML=interaction+svg(g,height+8)+'<small>Only the listed levels are shown. A dash indicates an unavailable prediction.</small>'
  $('.ax-read').textContent='Select a cell to inspect its settings.'
  return
 }
 const rad=angle*Math.PI/180
 const project=(u,v,z)=>{
 const r=(u-.5)*Math.sin(rad)+(v-.5)*Math.cos(rad)
 return depth?[260+193*((u-.5)*Math.cos(rad)-(v-.5)*Math.sin(rad)),195+83*r-116*z,r]:[95+330*u,262-213*v,0]
 }
 let body=text(260,20,label+'   ·   '+fmt(lo)+' to '+fmt(hi))
 data.forEach(q=>{q.z=(q.y-lo)/(hi-lo||1);q.pos=project(q.u,q.v,q.z)})
 data.sort((p,q)=>p.pos[2]-q.pos[2])
 body+=data.map(({pos:[x,y],z,ok},i)=>{
 const color=colors[Math.round(z*8)],attrs=' data-pt="'+i+'" fill="'+color+'" stroke="'+(ok&&(!continuous&&!mix||onlyPoints)?'#005840':color)+'" stroke-width="'+(ok&&(!continuous&&!mix||onlyPoints)?3:.6)+'"'
 return onlyPoints||!continuous&&!mix?'<circle cx="'+x+'" cy="'+y+'" r="15"'+attrs+'/>':depth?'<path d="M'+x+' '+(y-5)+'l9 5 -9 5 -9 -5Z"'+attrs+'/>':'<rect x="'+(x-4.4)+'" y="'+(y-2.9)+'" width="8.8" height="5.8"'+attrs+'/>'
 }).join('')
 if(!depth&&pass&&(continuous||mix)&&!onlyPoints){
 const key=(u,v)=>Math.round(u*80)+','+Math.round(v*40)
 const feasible=new Set(data.filter(q=>q.ok).map(q=>key(q.u,q.v)))
 for(const {u,v,pos:[x,y],ok} of data)if(ok){
 for(const [i,j] of [[1,0],[-1,0],[0,1],[0,-1]]){
 if(feasible.has(key(u+i/40+(mix?j/80:0),v+j/40)))continue
 const X=x+i*4.125,Y=y-j*2.6625
 body+='<path pointer-events="none" stroke="#005840" stroke-width="2.6" d="M'+(X-4.3*j)+' '+(Y-2.8*i)+'l'+8.6*j+' '+5.6*i+'"/>'
 }
 }
 }
 if(!depth){
 points.forEach(x=>{
 if(!mix&&x.some((v,i)=>i!==a&&i!==b&&v!==base[i]))return
 const u=mix?x[1]+x[2]/2:(x[a]+1)/2,v=mix?x[2]:(x[b]+1)/2
 if(u<0||u>1||v<0||v>1||!allowed(x))return
 const [X,Y]=project(u,v,0)
 body+='<circle cx="'+X+'" cy="'+Y+'" r="3" stroke="white" fill="#152f46" pointer-events="none"/>'
 })
 body+=mix?text(95,285,names[0])+text(425,285,names[1])+text(260,39,names[2]):text(260,301,names[a])+[-1,-.5,0,.5,1].map(v=>text(260+165*v,282,physical(a,v))+text(61,160-106.5*v,physical(b,v))).join('')+'<g transform="translate(15 156) rotate(-90)">'+text(0,0,names[b])+'</g>'
 }else body+=text(260,290,mix?names.join(' / '):names[a]+' × '+names[b])
 body+=colors.map((c,i)=>'<rect x="'+(125+30*i)+'" y="310" width="30" height="10" fill="'+c+'"/>').join('')+text(83,320,fmt(lo))+text(437,320,fmt(hi))
 $('.ax-map').innerHTML=svg(body)+'<small>Blue is low and orange is high. '+(depth?'Height shows the fitted response. ':'Black dots mark trials on this slice. ')+(pass&&!depth?'Green outlines mark settings meeting all acceptance limits. ':'')+'Blank regions have no displayed estimate.</small>'
 $('.ax-read').textContent='Select a point to inspect its predicted response.'
 }
 const selects=root.querySelectorAll('select')
 selects.forEach((el,i)=>el.onchange=()=>{
 if(i===2)base=points[+el.value]
 else{if(i===0){if(+el.value===b)b=a;a=+el.value}else{if(+el.value===a)a=b;b=+el.value}
 selects[0].value=a;selects[1].value=b}
 draw()
 })
 $('input[type=checkbox]').onchange=e=>{depth=e.target.checked;draw()}
 $('input[type=range]').oninput=e=>{depth=true;$('input[type=checkbox]').checked=true;angle=+e.target.value;draw()}
 $('button').onclick=()=>saveFile('DOE-map',[[...names,label,'Acceptable'],...data.map(q=>[...q.x.map((v,i)=>physical(i,v)),q.y,q.ok])])
 $('.ax-map').onclick=e=>{
 const q=data[e.target.dataset.pt];if(!q)return
 $('.ax-read').textContent=q.x.map((v,i)=>names[i]+' '+physical(i,v)).join(' · ')+' → '+label+' '+fmt(q.y)
 choose?.(q.x)
 }
 draw()
}
