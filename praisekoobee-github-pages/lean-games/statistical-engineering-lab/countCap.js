import {attributes} from './attributes.js?v=count20'
import {esc} from './plot.js?v=count20'

export function countCap(k,rows,y,x){
 const bin=k===45,a=attributes(bin?30:33,rows,y,x,[1])
 const sum=xs=>xs.reduce((v,w)=>v+w,0)
 const d=sum(a.counts),n=sum(a.sizes),p=a.mean
 const low=bin?jStat.beta.inv(.025,d,n-d+1):jStat.chisquare.inv(.025,2*d)/(2*n)
 const high=bin?jStat.beta.inv(.975,d+1,n-d):jStat.chisquare.inv(.975,2*d+2)/(2*n)
 const ci=[p,low,high],z=q=>-jStat.normal.inv(q,0,1)
 const stats=bin?[['% Defective',...ci.map(q=>100*q)],['PPM Defective',...ci.map(q=>1e6*q)],['Process Z',z(p),z(high),z(low)]]:[['Mean DPU',...ci]]
 const html='<h3>Summary Statistics</h3><div class="scroll"><table><thead><tr><th>Statistic</th><th>Estimate</th><th>Lower 95% CI</th><th>Upper 95% CI</th></tr></thead><tbody>'+
 stats.map(([name,...vs],i)=>'<tr><th>'+name+'</th>'+vs.map(v=>'<td>'+v.toFixed(bin?[2,0,4][i]:4)+'</td>').join('')+'</tr>').join('')+
 '</tbody></table></div><p>'+a.note+'</p><p>Exact 95% confidence intervals describe uncertainty in the pooled rate. The red control limits describe expected variation between samples. A stable process can still miss the target of zero.</p>'
 return {...a,bin,low,high,html,summary:rows.length+' samples · '+d+(bin?' defective out of ':' defects over ')+n+(bin?' inspected':' units of exposure')}
}

export function countPlot(a,title,color){
 const {bin,sizes,counts,panel,mean,low,high}=a
 const scale=bin?100:1,values=panel.values.map(v=>v*scale),index=values.map((_,i)=>i+1)
 let d=0,n=0
 const running=counts.map((c,i)=>{d+=c;n+=sizes[i];return scale*d/n})
 let svg='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 880 536" role="img" aria-label="'+esc(title)+'"><rect width="100%" height="100%" fill="white"/><g font-family="Arial" font-size="12" fill="#243447" text-anchor="middle">'
 function text(x,y,t,size=12,anchor='middle'){svg+='<text x="'+x+'" y="'+y+'" text-anchor="'+anchor+'" font-size="'+size+'">'+esc(String(t))+'</text>'}
 text(440,25,title.slice(0,83),18)
 const rate=bin?'% Defective':'DPU'
 // Minitab labels unequal-size limits using the last subgroup.
 function controlPanel(){
  const left=82,right=448,top=67,bottom=220,n=index.length
  const peak=Math.max(...panel.values,...panel.hi)
  const unit=10**Math.floor(Math.log10(peak/5))
  const step=[1,2,2.5,5,10].map(v=>v*unit).find(v=>v>=peak/5)||10*unit
  const decimals=Math.max(0,Math.ceil(-Math.log10(step))+(String(step/unit).startsWith('2.5')?1:0))
  const base=Math.max(0,Math.floor(Math.min(...panel.lo,...panel.values)/step)*step)
  const ticks=Math.ceil((peak-base)/step)
  const X=i=>left+(i+.5)*(right-left)/n
  const Y=v=>bottom-7-(bottom-top-17)*(v-base)/(ticks*step)
  const format=v=>v.toFixed(Math.min(12,Math.max(4,decimals+1)))
  text((left+right)/2,54,bin?'P Chart':'U Chart',15)
  svg+='<rect x="'+left+'" y="'+top+'" width="'+(right-left)+'" height="'+(bottom-top)+'" fill="white" stroke="#777"/>'
  svg+='<text transform="translate(17 144) rotate(-90)">'+(bin?'Proportion':'Defects per Unit')+'</text>'
  for(let j=0;j<=ticks;j++){
   const v=base+j*step,y=Y(v)
   svg+='<path d="M'+(left-4)+' '+y+'H'+right+'" stroke="#e3e3e3"/>'
   text(left-7,y+4,v.toFixed(Math.min(10,decimals)),12,'end')
  }
  const stride=Math.ceil(n/15)
  for(let i=0;i<n;i+=stride){
   svg+='<path d="M'+X(i)+' '+bottom+'v4" stroke="#777"/>'
   text(X(i),bottom+17,i+1)
  }
  text((left+right)/2,254,'Sample')
  if(new Set(sizes).size>1)svg+='<text x="28" y="275" text-anchor="start" font-style="italic">Tests performed with unequal sample sizes.</text>'
  const labels=[panel.hi[n-1],mean,panel.lo[n-1]].map(Y)
  labels[1]=Math.max(top+16,Math.min(bottom-16,labels[1]))
  labels[0]=Math.min(labels[0],labels[1]-16)
  labels[2]=Math.max(labels[2],labels[1]+16)
  ;[panel.hi,panel.center,panel.lo].forEach((arr,j)=>{
   let path='M'+left+' '+Y(arr[0])
   arr.forEach((v,i)=>{path+='V'+Y(v)+'H'+(left+(i+1)*(right-left)/n)})
   svg+='<path d="'+path+'" stroke="'+(j===1?'#258443':'#b31520')+'" fill="none" stroke-width="1.5"/>'
   text(right+6,labels[j]+4,['UCL',bin?'P̄':'Ū','LCL'][j]+'='+(arr[n-1]===0?'0':format(arr[n-1])),12,'start')
  })
  svg+='<polyline points="'+panel.values.map((v,i)=>X(i)+','+Y(v)).join(' ')+'" fill="none" stroke="'+color+'" stroke-width="1.4"/>'
  panel.values.forEach((v,i)=>{
   const x=X(i),y=Y(v),flag=panel.hits[i+1]
   const tip='<title>Sample '+(i+1)+' · '+format(v)+' · LCL '+format(panel.lo[i])+' · UCL '+format(panel.hi[i])+'</title>'
   if(flag){
    svg+='<rect x="'+(x-4)+'" y="'+(y-4)+'" width="8" height="8" fill="#c31522">'+tip+'</rect>'
    svg+='<text x="'+x+'" y="'+(y<top+19?y+17:y-8)+'" fill="#c31522">1</text>'
   }else svg+='<circle cx="'+x+'" cy="'+y+'" r="3.6" fill="'+color+'">'+tip+'</circle>'
  })
 }
 function panelPlot(left,top,w,name,xs,ys,axis,kind){
  const h=145,hist=kind===4
  let min=Math.min(...xs),max=Math.max(...xs)
  if(hist&&min===max){min*=.5;max*=1.5}
  const bins=10,step=(max-min||1)/bins,freq=Array(bins).fill(0)
  if(hist)xs.forEach(v=>freq[Math.min(bins-1,Math.floor((v-min)/step))]++)
  const ceiling=hist?Math.max(...freq):1.08*Math.max(...ys,high*scale)
  const X=x=>left+4+(w-8)*(max===min?.5:(x-min)/(max-min)),Y=y=>top+h-h*y/ceiling
  const fmt=v=>Number(v.toPrecision(3))
  text(left+w/2,top-10,name,15)
  svg+='<rect x="'+left+'" y="'+top+'" width="'+w+'" height="'+h+'" fill="#fff" stroke="#8293a3"/>'
  for(let i=0;i<=4;i++){
   const y=ceiling*i/4
   if(!hist||Number.isInteger(y)){
    text(left-6,Y(y)+4,fmt(y),11,'end')
    if(i&&i<4)svg+='<path d="M'+left+' '+Y(y)+'h'+w+'" stroke="#dce4eb"/>'
   }
   if((max!==min||i===2)&&((kind!==3)||xs.length>=5||i===0||i===4)){
    const v=min+(max-min)*i/4
    const tick=kind===3?Math.round(v):v
    text(X(tick),top+h+16,fmt(tick),11)
   }
  }
  text(left+w/2,top+h+35,axis)
  if(hist){
   freq.forEach((f,i)=>{svg+='<rect x="'+(left+w*i/bins)+'" y="'+Y(f)+'" width="'+w/bins+'" height="'+(top+h-Y(f))+'" stroke="white" fill="'+color+'" fill-opacity=".7"/>'})
   return
  }
  function line(data,stroke,dash=''){
   svg+='<polyline points="'+data.map((v,i)=>X(xs[i])+','+Y(v)).join(' ')+'" fill="none" stroke="'+stroke+'" stroke-width="1.4" stroke-dasharray="'+dash+'"/>'
  }
  if(kind===3){for(const q of [low,high])line(xs.map(()=>q*scale),'#697887','5 4')}
  if(kind===2&&max===min)svg+='<path d="M'+left+' '+Y(mean*scale)+'h'+w+'" stroke="#248253"/>'
  if(kind!==3)line(xs.map(()=>mean*scale),'#248253')
  if(kind!==2)line(ys,color)
  ys.forEach((v,i)=>{
   svg+='<circle cx="'+X(xs[i])+'" cy="'+Y(v)+'" r="3" fill="'+color+'"><title>Sample '+(i+1)+' · '+fmt(v)+'</title></circle>'
  })
 }
 controlPanel()
 panelPlot(603,66,245,bin?'Rate of Defectives (%)':'Defect Rate',sizes,values,'Sample Size',2)
 panelPlot(65,301,455,'Cumulative '+rate,index,running,'Sample',3)
 panelPlot(603,301,245,'Histogram · Frequency',values,values,rate,4)
 text(440,516,'Mean '+rate+' = '+(scale*mean).toFixed(bin?2:4)+'     |     Dashed lines show the 95% confidence interval     |     Target = 0',13)
 return svg+'</g></svg>'
}
