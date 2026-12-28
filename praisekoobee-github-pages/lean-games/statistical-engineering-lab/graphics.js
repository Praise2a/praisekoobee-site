import {esc} from './plot.js?v=steps23'
import {attributePlot} from './attributes.js?v=checks56'
import {detect} from './signals.js?v=laney21'
const seq=n=>Array.from({length:n},(_,i)=>i)
const sum=a=>a.reduce((s,v)=>s+v,0),mean=a=>sum(a)/a.length
const requireOk=(test,msg)=>{if(!test)throw Error(msg)}
const short=v=>Number(v.toPrecision(4))
export function monitoring(key,raw,split,stats,table){
 const stage=key==='stage',geom=key==='rareG',y=stage?raw:raw.slice(1).map((v,i)=>v-raw[i])
 const n=y.length,index=seq(n)
 const hits={},hi=[],lo=[],center=[],duration=geom?'Days between events':'Elapsed time'
 let subtitle=''
 requireOk(raw.every(Number.isFinite)&&n>=2,'Provide at least three finite event times or two complete stages.')
 let axis=stage?'Individual value':duration
 if(stage){
  requireOk(Number.isInteger(split)&&split>=3&&split<=n-3,'Leave at least three observations in each stage.')
  const list=[y.slice(0,split),y.slice(split)].map((v,i)=>{
   const sigma=mean(v.slice(1).map((t,j)=>Math.abs(t-v[j])))/1.128,m=mean(v)
   requireOk(sigma>0,'Each stage must contain variation.')
   v.forEach(()=>{hi.push(m+3*sigma);lo.push(m-3*sigma);center.push(m)})
   return [i+1,v.length,m,sigma,m-3*sigma,m+3*sigma]
  })
  table('Stage limits',['Stage','N','Mean','Within σ','LCL','UCL'],list)
 }else{
  requireOk(y.every(v=>geom?v>=0&&Number.isInteger(v):v>0),'Preserve time order. Use whole event days for G and strictly increasing numeric times for T.')
  let quantile
  if(geom){
   const p=(n-1)/n/(1+mean(y)),run=Math.ceil(Math.log(jStat.normal.cdf(-3,0,1))/Math.log(p))
   quantile=q=>{
    const a=Math.floor(Math.log1p(-q)/Math.log1p(-p)),tail=(1-p)**a
    return Math.max(0,a-1+(q-1+tail)/(p*tail))
   }
   subtitle='Event Probability = '+p.toFixed(3)
   stats({Intervals:n,'Event probability':p,'Benneyan run length':run})
   let len=0
   y.forEach((v,i)=>{len=v===0?len+1:0;if(len>=run)hits[i+1]=['B']})
  }else{
   requireOk(new Set(y).size>1,'Durations must vary to estimate a Weibull shape.')
   const logs=y.map(Math.log),max=Math.max(...logs),w=b=>logs.map(v=>Math.exp((v-max)*b))
   let l=0,u=1e5
   for(let i=0;i<75;i++){
    const b=(l+u)/2,weights=w(b)
    if(1/b+mean(logs)-sum(weights.map((v,j)=>v*logs[j]))/sum(weights)>0)l=b;else u=b
   }
   const shape=(l+u)/2,scale=Math.exp(max+Math.log(mean(w(shape)))/shape)
   quantile=p=>scale*(-Math.log1p(-p))**(1/shape)
   subtitle='Weibull fit · Shape = '+shape.toFixed(3)+', Scale = '+scale.toFixed(3)
   stats({Intervals:n,Shape:shape,Scale:scale})
  }
  const tail=geom?.00135:jStat.normal.cdf(-3,0,1)
  for(const i of index){lo.push(quantile(tail));hi.push(quantile(1-tail));center.push(quantile(.5))}
  stats({LCL:lo[0],Median:center[0],UCL:hi[0]},'Control limits')
  if(!geom)Object.assign(hits,detect(y,[2],center,index.map(()=>1)).hits)
 }
 for(const i of index)if(y[i]<lo[i]||y[i]>hi[i])hits[i+1]=[1,...(hits[i+1]||[])]
 table('Individual results',['Observation','Value','LCL','CL','UCL','Signal'],index.map(i=>[i+1,y[i],lo[i],center[i],hi[i],hits[i+1]?.join(', ')||'—']))
 const flags=Object.keys(hits)
 return {monitor:true,subtitle,sizes:index.map(()=>1),panel:{values:y,center,lo,hi,hits,axis,split:stage?split:null},note:(flags.length?'Investigate observations '+flags.join(', ')+'.':'No signals under the selected rules.')+(geom?' B marks a Benneyan run of zero gaps.':'')}
}
export function graphic(c,title,color){
 if(c.monitor)return attributePlot(c,title,color)
 const {style,series,names}=c
 let svg='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 820 520" role="img" aria-label="'+esc(title)+'" font-family="Arial" font-size="13" fill="#173247" text-anchor="middle"><rect width="820" height="520" fill="#fff"/>'
 const text=(x,y,t,size=13)=>{svg+='<text x="'+x+'" y="'+y+'" font-size="'+size+'">'+esc(String(t).slice(0,72))+'</text>'}
 const rect=(x,y,w,h,fill='white',stroke='none')=>{svg+='<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" fill="'+fill+'" stroke="'+stroke+'"/>'}
 function points(x,y,w,h,u,v){
  rect(x,y,w,h,'#fff','#adbac4')
  u.forEach((t,i)=>{svg+='<circle cx="'+(x+6+(w-12)*t)+'" cy="'+(y+h-6-(h-12)*v[i])+'" r="2.8" fill="'+color+'" opacity=".76"/>'})
 }
 text(410,29,title,19)
 const ranges=series.map(v=>[Math.min(...v),Math.max(...v)])
 const norm=series.map((v,i)=>v.map(t=>(t-ranges[i][0])/(ranges[i][1]-ranges[i][0]||1)))
 const bins=v=>{const b=seq(10).fill(0);v.forEach(t=>b[Math.min(9,Math.floor(10*t))]++);return b}
 if(style==='matrixPlot'){
  for(let i=0;i<3;i++)for(let j=0;j<3;j++){
   const x=90+216*j,y=48+i*146
   if(i===j){rect(x,y,209,139,'#eef5f9');text(x+103,y+64,names[i].slice(0,23),15);text(x+103,y+87,ranges[i].map(short).join(' – '))}
   else points(x,y,209,139,norm[j],norm[i])
  }
 }else if(style==='marginal'){
  points(120,149,488,287,norm[1],norm[0])
  const top=bins(norm[1]),side=bins(norm[0])
  top.forEach((v,i)=>{const h=86*v/Math.max(...top);rect(126+i*47.6,143-h,46,h,color)})
  side.forEach((v,i)=>rect(614,403-i*27.5,126*v/Math.max(...side),26,color))
  text(364,481,names[1]);text(128,456,short(ranges[1][0]));text(600,456,short(ranges[1][1]))
  text(78,158,short(ranges[0][1]));text(78,435,short(ranges[0][0]))
  svg+='<text transform="translate(28 292) rotate(-90)">'+esc(names[0].slice(0,30))+'</text>'
 }else if(style==='panels'){
  const g=c.groups.length,columns=g===2?2:3,h=380/Math.ceil(g/columns),w=735/columns
  const hist=c.groups.map(v=>bins(norm[0].filter((_,i)=>c.factor[i]===v))),max=Math.max(...hist.flat())
  hist.forEach((b,i)=>{
   const x=58+w*(i%columns),y=60+Math.floor(i/columns)*h
   text(x+(w-20)/2,y,c.groups[i].slice(0,22))
   rect(x,y+10,w-20,h-41,'white','#9cabb9')
   b.forEach((v,j)=>{const height=(h-42)*v/max;rect(x+j*(w-20)/10,y+h-31-height,(w-20)/10-1,height,color)})
   text(x+10,y+h-14,short(ranges[0][0]),11);text(x+w-30,y+h-14,short(ranges[0][1]),11)
  })
  text(410,474,names[0]+' · Frequency scale 0–'+max)
 }else{
  const N=26,grid=seq(N+1).map(i=>seq(N+1).map(j=>{
   let top=0,bottom=0
   for(let k=0;k<norm[0].length;k++){
    const w=1/Math.max(1e-10,(norm[1][k]-i/N)**2+(norm[2][k]-j/N)**2)
    top+=w*norm[0][k];bottom+=w
   }
   return top/bottom
  }))
  const shade=v=>'hsl('+(216-185*v)+',64%,'+(88-44*v)+'%)'
  if(style==='contour'){
   for(let i=0;i<N;i++)for(let j=0;j<N;j++){
    const v=(grid[i][j]+grid[i+1][j]+grid[i][j+1]+grid[i+1][j+1])/4
    rect(120+i*17,60+(N-1-j)*14,17.2,14.2,shade(Math.floor(v*8)/8))
   }
   norm[1].forEach((v,i)=>{svg+='<circle cx="'+(120+v*442)+'" cy="'+(424-364*norm[2][i])+'" r="2.8" stroke="white" fill="#283546"/>'})
   text(340,472,names[1]);text(120,444,short(ranges[1][0]));text(562,444,short(ranges[1][1]))
   text(80,65,short(ranges[2][1]));text(80,424,short(ranges[2][0]))
   svg+='<text transform="translate(43 242) rotate(-90)">'+esc(names[2].slice(0,32))+'</text>'
  }else{
   const project=(i,j)=>[340+(i-j)*10,237+4*(i+j)-188*grid[i][j]].join(',')
   for(let i=0;i<N;i++)for(let j=0;j<N;j++)svg+='<polygon points="'+[project(i,j),project(i+1,j),project(i+1,j+1),project(i,j+1)].join(' ')+'" fill="'+shade(grid[i][j])+'" stroke="#36566e" stroke-width=".55"/>'
   text(196,405,names[1]+' → '+short(ranges[1][1]));text(475,405,names[2]+' → '+short(ranges[2][1]))
  }
  text(694,95,names[0].slice(0,22),15)
  seq(8).forEach(i=>{rect(625,128+32*i,26,32,shade((7-i)/8));text(704,136+32*i,short(ranges[0][0]+(8-i)*(ranges[0][1]-ranges[0][0])/8))})
  text(704,392,short(ranges[0][0]))
  text(410,502,'Inverse-distance interpolation · Sparse regions require confirmation')
 }
 return svg+'</svg>'
}
