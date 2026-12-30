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
