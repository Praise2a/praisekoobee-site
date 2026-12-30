// Each replication uses a distinct stream so candidate intervals see the same failure window.
export function detectionStudy(options){
 const {pf,spread,sensitivity,falseAlarm,lead,check,repair,failure,seed,intervals}=options
 if(![pf,spread,sensitivity,falseAlarm,lead,check,repair,failure].every(Number.isFinite)||pf<1||pf>2000||spread<0||spread>90||lead<0||lead>2000||[sensitivity,falseAlarm].some(p=>p<0||p>100)||[check,repair,failure].some(n=>n<0||n>1e6)||intervals.length>15||!intervals.length||!intervals.every(v=>Number.isInteger(v)&&v>=1&&v<=2000))throw RangeError('Choose 1–15 whole intervals and a P–F time of 1–2,000 h, 0–90% variation, probabilities of 0–100%, and nonnegative costs up to $1M.')
 return [...new Set(intervals)].sort((a,b)=>a-b).map(every=>{
  let detected=0,timely=0,alarms=0,checks=0,margin=0
  const runs=500
  for(let i=0;i<runs;i++){
   let state=(seed+Math.imul(i+1,0x9e3779b1))>>>0
   const rnd=()=>((state=(1664525*state+1013904223)>>>0)+.5)/4294967296
   const onset=168,span=pf*(1+(2*rnd()-1)*spread/100),end=onset+span
   for(let h=rnd()*every;h<end;h+=every){
    checks++
    if(h<onset){if(rnd()<falseAlarm/100)alarms++;continue}
    if(rnd()>=sensitivity/100)continue
    detected++;margin+=end-h
    if(end-h>=lead)timely++
    break
   }
  }
  return {every,runs,detected,timely,missed:runs-detected,late:detected-timely,alarms,checks,margin:detected?margin/detected:null,cost:((checks+alarms)*check+timely*repair+(runs-timely)*failure)/runs}
 })
}

// Multi-instrument inspections use separately scheduled visits on the same synthetic episode.
// Conditional detections are independent given the failure window; costs include false-alarm reviews.
export function combinedDetectionStudy({pf,spread,lead,repair,failure,seed,methods,runs=500}){
 if(![pf,spread,lead,repair,failure,seed,runs].every(Number.isFinite)||!(pf>0&&pf<=2000&&spread>=0&&spread<=90&&lead>=0&&repair>=0&&failure>=0&&Number.isInteger(runs)&&runs>=100&&runs<=2000)||!methods.length||methods.length>4||methods.some(m=>![m.interval,m.sensitivity,m.falseAlarm,m.check].every(Number.isFinite)||!Number.isInteger(m.interval)||m.interval<1||m.interval>2000||m.sensitivity<0||m.sensitivity>100||m.falseAlarm<0||m.falseAlarm>100||m.check<0))throw Error('Check combined detection settings.')
 let detected=0,timely=0,late=0,alarms=0,checks=0,cost=0,margin=0,visits=methods.map(()=>0)
 for(let i=0;i<runs;i++){let u=(seed+Math.imul(i+1,0x9e3779b1))>>>0,random=()=>((u=(Math.imul(1664525,u)+1013904223)>>>0)+.5)/4294967296,onset=168,last=onset+pf*(1+(2*random()-1)*spread/100),agenda=methods.map(m=>random()*m.interval),found=false
  for(let j=0;j<20000;j++){let k=agenda.reduce((a,b,j)=>b<agenda[a]?j:a,0),at=agenda[k],m=methods[k];if(at>=last)break;agenda[k]+=m.interval;checks++;visits[k]++;cost+=m.check
   if(at<onset){if(random()<m.falseAlarm/100){alarms++;cost+=m.check}continue}
   if(random()<m.sensitivity/100){detected++;margin+=last-at;found=true;if(last-at>=lead){timely++;cost+=repair}else{late++;cost+=failure}break}
  }
  if(!found)cost+=failure
 }
 return {runs,detected,timely,late,missed:runs-detected,alarms,checks,cost:cost/runs,margin:detected?margin/detected:null,visits}
}
