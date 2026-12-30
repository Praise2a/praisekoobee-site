// minute-resolution operational decisions and event scheduling over the hour-resolution physics engine.
export const pauseOptions=[['equipment','Major equipment failure'],['safety','New safety incident / violation'],['finance','New spending approval'],['maintenance','Work ready for verification / new inspection due'],['stock','New critical spare shortage'],['shutdown','Shutdown disruption / handback review'],['business','Business or utility event'],['scheduled','Scheduled operational action']]
const labels=Object.fromEntries(pauseOptions)
const esc=x=>String(x??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';')
export function clockControl(s){return s.clockControl??={enabled:Object.fromEntries(pauseOptions.map(([k])=>[k,true])),frequency:1,lastPause:-1e9,events:[],completed:[],reports:[]}}
export const minutes=s=>60*s.h+(s.minute||0)
export function configureClock(s,enabled,frequency){
 if(!Number.isInteger(frequency)||frequency<1||frequency>1440)return 'Choose a pause spacing of 1–1440 minutes.'
 const c=clockControl(s);for(const [key] of pauseOptions)c.enabled[key]=!!enabled[key];c.frequency=frequency;return ''
}
export function scheduleMinuteEvent(s,{at,kind,asset=0,value=0,note=''}){
 if(!Number.isInteger(at)||at<minutes(s)||at>minutes(s)+525600||!['inspect','fault','shortage','load','review'].includes(kind)||!Number.isInteger(asset)||asset<0||asset>=s.assets.length||kind==='load'&&(!Number.isFinite(value)||value<60||value>100))return 'Choose a valid asset, event and future minute (up to a year). Load is 60–100%.'
 const c=clockControl(s);if(c.events.filter(e=>!e.closed).length>=250)return 'Complete or remove pending actions before scheduling more.'
 c.events.push({id:Math.max(0,...c.events.map(e=>e.id))+1,at,kind,asset,value,note:String(note).trim().slice(0,100).replace(/[<>]/g,''),closed:false});c.events.sort((a,b)=>a.at-b.at||a.id-b.id);return ''
}
export function nextMinute(s){return clockControl(s).events.find(e=>!e.closed)?.at??Infinity}
export function snapshotPause(s){
 const e=s.enterprise||{},r=s.rwRisk||{},sh=r.shutdown,stock=s.stock.map((q,i)=>q<=0&&s.orders.some(o=>o.part===i&&o.state<5&&!o.reserved))
 return {fail:s.fail,incidents:r.incidents?.length||0,approvals:s.management?.approvals?.filter(a=>a.status==='Pending').length||0,maintenance:s.orders.filter(o=>o.state===4).length,inspection:s.assets.filter(a=>a.dueAt!=null).length,stock,shutdown:JSON.stringify([sh?.pending??null,sh?.ready??false,sh?.recommissioned??false]),business:e.events?.length||0,utility:e.utilities?.reduce?.((n,x)=>n+(x.fail||0),0)||0}
}
export function pauseReason(s,before,legacy=false){
 const c=clockControl(s),a=snapshotPause(s)
 const signals={equipment:a.fail>before.fail,safety:a.incidents>before.incidents,finance:a.approvals>before.approvals,maintenance:a.maintenance>before.maintenance||a.inspection>before.inspection,stock:a.stock.some((x,i)=>x&&!before.stock[i]),shutdown:a.shutdown!==before.shutdown,business:a.business>before.business||a.utility>before.utility}
 // Legacy engine alert covers due inspection/enterprise events not captured by a new counter.
 if(legacy&&!Object.values(signals).some(Boolean))signals.maintenance=true
 const key=Object.keys(signals).find(k=>signals[k]&&c.enabled[k])
 return key?triggerPause(s,key):''
}
function triggerPause(s,key){const c=clockControl(s);if(!s.pause||!c.enabled[key]||(key!=='safety'&&minutes(s)-c.lastPause<c.frequency))return '';c.lastPause=minutes(s);c.lastReason=labels[key];return labels[key]}
export function executeMinuteEvents(s,tools){
 const c=clockControl(s),due=c.events.filter(e=>!e.closed&&e.at<=minutes(s))
 for(const e of due){
  const a=s.assets[e.asset];let result=''
  switch(e.kind){
   case 'inspect':tools.inspect(s,a);result='Condition reading recorded';break
   case 'fault':tools.fault(s,a);result='Training failure injected';break
   case 'shortage':{const p=a.wear.indexOf(Math.max(...a.wear));s.stock[p]=0;result='Training shortage injected';break}
   case 'load':s.load=e.value;result='Operating load set to '+e.value+'%';break
   case 'review':result='Scheduled review checkpoint';break
  }
  e.closed=true;e.completedAt=minutes(s);e.result=result
  tools.log(s,'Minute '+(s.minute||0)+' · '+result+(e.note?' · '+e.note:''))
  c.completed.push({id:e.id,at:e.completedAt,result})
 }
 if(c.completed.length>1000)c.completed.splice(0,c.completed.length-1000)
 return due.length?triggerPause(s,'scheduled'):''
}
export function dailySnapshot(s,reason='Daily close'){
 const c=clockControl(s),from=reason==='Daily close'?Math.max(0,s.h-24):Math.max(0,c.lastRunStart??0),to=s.h
 const x={from,to,minute:s.minute||0,reason,reportAt:minutes(s),good:s.good,fail:s.fail,spend:s.cost.reduce((a,b)=>a+b,0),open:s.orders.filter(o=>o.state<5).length,verified:s.orders.filter(o=>o.closed>=from&&o.closed<=to&&o.state===5).length}
 const last=c.reports.at(-1);if(last?.reportAt===x.reportAt&&last.reason===x.reason)return last
 c.reports.push(x);return x
}
export function clockPanel(s){
 const c=clockControl(s),rt=c.events.filter(e=>!e.closed)
 return '<article><h3>Clock and automatic interruption settings</h3><p>Minute-timed operational events affect the shared campaign; production, wear and stochastic failures are integrated at hourly boundaries. Choose which new conditions pause the clock.</p><div class="row">'+pauseOptions.map(([k,v])=>'<label><input type="checkbox" id="rwPause'+k+'" '+(c.enabled[k]?'checked':'')+'>'+esc(v)+'</label>').join('')+'</div><label>Minimum spacing (minutes, safety excepted) <input type="number" id="rwPauseFrequency" value="'+c.frequency+'" min="1" max="1440"></label> <button data-a="mgClockConfig">Save interruption settings</button><p>Last pause: '+esc(c.lastReason||'None')+'</p></article>'+
 '<article><h3>Minute-level operations schedule</h3><p>Schedule condition rounds, controlled scenario failures, spares shortage, changed production load or a management review. These are training events, not equipment controls.</p><label>Hours from now <input type="number" id="rwClockHour" value="0" min="0" max="8760"></label><label>Additional minutes <input type="number" id="rwClockMinute" value="15" min="0" max="59"></label><label>Action <select id="rwClockKind">'+[['inspect','Condition reading'],['fault','Simulated failure'],['shortage','Simulated spare shortage'],['load','Change load'],['review','Review checkpoint']].map(([k,v])=>'<option value="'+k+'">'+v+'</option>').join('')+'</select></label><label>Asset <select id="rwClockAsset">'+s.assets.map((a,i)=>'<option value="'+i+'">'+esc(a.master?.name||'Asset '+(i+1))+'</option>').join('')+'</select></label><label>Load % (load action only) <input type="number" id="rwClockLoad" value="90" min="60" max="100"></label><label>Action note <input id="rwClockNote" maxlength="100"></label><button data-a="mgClockSchedule">Schedule operational event</button><div class="scroll"><table><thead><tr><th>Time H:min</th><th>Action</th><th>Equipment</th><th>Status</th></tr></thead><tbody>'+rt.map(e=>'<tr><td>'+Math.floor(e.at/60)+':'+String(e.at%60).padStart(2,'0')+'</td><td>'+esc(e.kind)+'</td><td>'+esc(s.assets[e.asset]?.master?.name||'Asset '+(e.asset+1))+'</td><td><button data-a="mgClockCancel" data-v="'+e.id+'">Remove pending event</button></td></tr>').join('')+'</tbody></table></div><p>'+c.completed.length+' completed minute actions recorded.</p></article>'
}
export function reportArchivePanel(s){
 const c=clockControl(s);return '<article><h3>Automatic report register</h3><p>Daily snapshots are recorded when each simulated day closes. Pausing or finishing a run captures its final summary. Open an actual dated report using the recorded interval.</p><div class="scroll"><table><thead><tr><th>Reason</th><th>Clock</th><th>Cumulative output</th><th>Spend</th><th>Open WOs</th><th>Report</th></tr></thead><tbody>'+c.reports.slice(-50).reverse().map((r,i)=>'<tr><td>'+esc(r.reason)+'</td><td>H'+r.to+':'+String(r.minute).padStart(2,'0')+'</td><td>'+Math.round(r.good).toLocaleString()+'</td><td>$'+Math.round(r.spend).toLocaleString()+'</td><td>'+r.open+'</td><td><button data-a="mgClockReport" data-v="'+(c.reports.length-1-i)+'">Open period</button></td></tr>').join('')+'</tbody></table></div></article>'
}
