// A read-only spoken interpretation of the saved shift handover.
const shifts=['day','evening','night']
const guide=[
 ['Production','How much good product have we made, and are any assets down?','Confirm production priorities and coordinate any outage with maintenance.',1,'Production representative speaking.','What should we protect in the next shift, and how will you coordinate any lost output?','I will compare the planned production schedule with actual output and finished stock. If availability changes, I will update the priority with maintenance before committing a delivery.'],
 ['Mechanical','Mechanical team, what is the open mechanical workload?','Check job scope, parts and technician capacity before committing a repair.',2,'Mechanical representative speaking.','What would you need before releasing a mechanical repair to the schedule?','I would verify the work scope, identify the equipment and failure symptoms, confirm the spares and tools, and check qualified crew availability. I will flag any incomplete preparation to planning.'],
 ['Electrical','Electrical team, how many jobs are open?','Confirm isolation and a qualified resource before any intervention.',3,'Electrical representative speaking.','How will you make sure the electrical job is ready for the crew?','I will review the fault information and the work order, confirm the qualified electrical resource and check required permits and isolation. I will report readiness rather than assume the work can begin.'],
 ['Reliability','Reliability, report breakdowns and observed time between failures.','Review recurring failures and the condition evidence before choosing a strategy.',4,'Reliability representative speaking.','What evidence do you need to decide whether we should change our maintenance strategy?','I will review failure history, time in service and available condition readings. I will separate repeat failures from one-off events and bring evidence to the next strategy review.'],
 ['Maintenance planning','Planning, what is the backlog and utility workload?','Check priorities, materials and capacity, and agree the next schedule.',5,'Maintenance planning representative speaking.','How do you turn this backlog into a realistic schedule for the next shift?','I will rank the work by safety, criticality and due date, then check skills, parts, labor hours and equipment access. I will highlight any resource conflicts or overdue jobs before the next schedule is frozen.'],
 ['Warehouse','Stores, are any parts below minimum or have we had stockouts?','Check critical spares and lead times against the planned work.',6,'Warehouse representative speaking.','How will stores protect the critical jobs against spare-part shortages?','I will compare physical availability and reserved stock with work-order demand. For parts below minimum, I will review replenishment lead time and tell purchasing and planning which jobs could be affected.'],
 ['Safety','Safety, is any planned work waiting for authorization?','No work proceeds without the required authorizations and verification.',7,'Safety representative speaking.','What must be checked before we authorize any work, and what happens if a requirement is missing?','The required hazard review, permits, isolation and competent personnel must be verified for each job. Any missing authorization means the work stays on hold and is escalated. A meeting discussion alone is not a permit.'],
 ['Finance','Finance, how much maintenance funding remains?','Check spending against authority and protect critical maintenance funding.',8,'Finance representative speaking.','How will you evaluate our spending priorities without compromising critical reliability work?','I will compare actual maintenance spending with the approved budget and review the estimated cost of proposed jobs. I will flag spending beyond the approval limit, and keep safety-critical obligations visible in the decision.'],
 ['Human resources','Human resources, what staffing is available for this shift?','Verify skills, coverage and fatigue limits before assigning work.',9,'Human resources representative speaking.','How will you ensure the next shift has the right people rather than just enough people?','I will check the skills and qualifications needed by the work plan, actual shift coverage, absence and fatigue limits. If a qualified replacement is not available, I will raise the gap before the schedule is committed.'],
 ['Procurement','Procurement, how many inbound shipments are outstanding?','Confirm promised delivery dates and flag risks to critical jobs.',10,'Procurement representative speaking.','What will you do if a critical inbound shipment threatens a planned job?','I will check the purchase order, promised date and supplier status, and coordinate with stores and planning. I will flag a delivery risk and evaluate approved alternatives rather than promise an unconfirmed arrival.'],
]
export function meetingChair(s,row){
 const shift=Number.isInteger(row.shift)?row.shift:Math.floor(row.h/8)%3
 const supervisor=s.enterprise?.support?.find(t=>t.role==='Supervisor'&&t.shift===shift&&t.status!=='Resigned')
 const name=supervisor?.name?.split(' — ')[0]?.trim()
 return {label:name?name+' · Maintenance supervisor':'Acting maintenance supervisor · '+(shifts[shift]||'assigned')+' shift',role:'Maintenance supervisor (shift chair)',name:name||null}
}
const spokenReports={
 Production:[/^([\d,.]+) good tonnes; (\d+) failed assets; ([\d,.]+) finished tonnes$/,['We have recorded','good tonnes, with','failed assets, and','finished tonnes.']],
 Mechanical:[/^(\d+) open mechanical jobs$/,['There are','open mechanical jobs.']],
 Electrical:[/^(\d+) open electrical jobs$/,['There are','open electrical jobs.']],
 Reliability:[/^(\d+) breakdowns; ([\d,.]+) operating h\/incident$/,['We have recorded','breakdowns. Mean observed time between failures is','operating hours per incident.']],
 'Maintenance planning':[/^(\d+) open work orders; ([\d,.]+) estimated labor h; (\d+) utility requests$/,['We have','open work orders,','estimated labor hours, and','utility requests.']],
 Warehouse:[/^(\d+) parts below minimum; (\d+) stockout incidents$/,['There are','parts below minimum, with','stockout incidents.']],
 Safety:[/^(\d+) planned work awaiting authorization$/,['There are','planned jobs awaiting authorization.']],
 Finance:[/^\$(-?[\d,.]+) maintenance funds remaining$/,['Maintenance funds remaining are','dollars.']],
 'Human resources':[/^(\d+) available employees\/contractors; (\d+) support roles$/,['We have','available employees and contractors, and','support roles.']],
 Procurement:[/^(\d+) inbound shipments$/,['We have','inbound shipments.']],
}
export function reportParts(department,report){
 if(department==='Reliability'){
  const m=String(report).match(/^(\d+) breakdowns; MTBF not observed$/)
  if(m)return ['We have recorded',{number:m[1]},'breakdowns. Mean time between failures has not yet been observed.']
 }
 const [pattern,phrases]=spokenReports[department]||[],m=pattern&&String(report).match(pattern)
 if(!m)return ['The departmental report is displayed on screen. Please verify the recorded figures.']
 return phrases.flatMap((p,i)=>i<m.length-1?[p,{number:m[i+1]}]:[p])
}
const literal=p=>typeof p==='string'?p:String(p.number).replace(/,/g,'')
const make=(speaker,role,voice,parts,department=null,source='')=>({speaker,role,voice,parts,department,text:parts.map(literal).join(' '),source})
export function buildMeetingDialogue(s,row,department=null){
 const chair=meetingChair(s,row),chairLine=(parts,d=null)=>make(chair.label,chair.role,0,parts,d)
 const selected=department==null?row.data:row.data.filter(([d])=>d===department)
 const introduction=chair.name==='Jordan'?'Good shift, everyone. This is Jordan, your maintenance supervisor and shift chair.':chair.name?'Good shift, everyone. I am the assigned maintenance supervisor chairing this meeting.':'Good shift, everyone. I am the acting maintenance supervisor chairing this meeting.'
 const out=[chairLine([introduction,...(department==null?['This is the '+(shifts[row.shift]||'scheduled')+' shift handover.','The recorded campaign hour is',{number:row.h},'hours.','We will go around the table. Each department will give its report, and I will ask for a practical follow-up. Let us agree priorities and carry the outstanding actions forward.']:['Let us review this departmental briefing.'])])]
 for(const [dept,report] of selected){
  const g=guide.find(x=>x[0]===dept);if(!g)continue
  const [,question,response,voice,identity,followQuestion,followAnswer]=g
  const parts=reportParts(dept,report),rep=(p,source='')=>make(dept+' representative',dept+' department',voice,p,dept,source)
  out.push(chairLine([question],dept),rep([identity,...parts],String(report)))
  const decision=row.reviews?.[dept]?.decision,counts=parts.filter(x=>typeof x==='object').map(x=>Number(x.number.replace(/,/g,'')))
  const follow=({
   Production:counts[1]>0?'Equipment is down. Let us coordinate the recovery priority with production.':'No failed assets are reported.',
   Mechanical:counts[0]>0?'There is mechanical work to prioritize.':'No open mechanical work is reported.',
   Electrical:counts[0]>0?'There is electrical work to prioritize.':'No open electrical work is reported.',
   Reliability:counts[0]>0?'We need to investigate the recorded breakdowns.':'No breakdowns are recorded.',
   'Maintenance planning':counts[0]>0||counts[2]>0?'We need a coordinated work plan.':'No open work orders or utility requests are reported.',
   Warehouse:counts[0]>0||counts[1]>0?'Stores has an exception requiring review.':'No minimum-stock or stockout exceptions are reported.',
   Safety:counts[0]>0?'Authorization is outstanding. Do not start those jobs.':'No planned jobs are reported awaiting authorization.',
   Finance:counts[0]<0?'We have a funding deficit to escalate.':'Confirm the remaining funding against the plan.',
   'Human resources':counts[0]===0?'No available employees are reported. Escalate coverage.':'Confirm that reported personnel match work requirements.',
   Procurement:counts[0]>0?'Follow up on the outstanding shipments.':'There are no reported inbound shipments.'
  })[dept]
  out.push(chairLine([counts.length?follow:'We need to verify this report before making a decision.',followQuestion],dept),rep([followAnswer]),chairLine([response,decision==='Escalate'?'An escalation has already been recorded. Check the assigned owner and due hour.':decision==='Reviewed'?'This department has a recorded review.':'Please record the review or raise a follow-up action.'],dept))
 }
 const reviewed=Object.keys(row.reviews||{}).length,actions=row.actions?.length||0
 out.push(chairLine(department!=null?['Thank you. Return to the departmental review when ready.']:['Thank you, everyone. Let me summarize the handover. Safety and production continuity come first; then we coordinate maintenance work, people, inventory, suppliers and funding.',{number:reviewed},'departments have recorded decisions.',{number:actions},actions===30?'or more actions were open at handover.':'actions were open at handover.',row.closed!=null?'The meeting is already closed. Review the recorded handover.':'Review outstanding actions, confirm owners and deadlines, then close the meeting.','This spoken briefing does not authorize work or record a decision.']))
 return {chair,turns:out,meetingHour:row.h,shift:row.shift}
}
export const numberWords=['zero','one','two','three','four','five','six','seven','eight','nine','ten','eleven','twelve','thirteen','fourteen','fifteen','sixteen','seventeen','eighteen','nineteen','twenty','thirty','forty','fifty','sixty','seventy','eighty','ninety','hundred','thousand','million','billion','trillion','point','minus']
export function numberParts(value){
 const raw=String(value).replace(/,/g,'');if(!/^-?\d+(\.\d+)?$/.test(raw))return []
 const negative=raw.startsWith('-'),[integer,dec]=raw.replace(/^-/,'').split('.'),n=Number(integer)
 if(!Number.isSafeInteger(n))return [...(negative?['minus']:[]),...integer.split('').map(i=>numberWords[Number(i)]),...(dec?['point',...dec.split('').map(i=>numberWords[Number(i)])]:[])]
 function words(x){if(x<20)return [numberWords[x]];if(x<100)return [numberWords[18+Math.floor(x/10)],...(x%10?words(x%10):[])];if(x<1000)return [...words(Math.floor(x/100)),'hundred',...(x%100?words(x%100):[])];for(const [factor,name] of [[1e12,'trillion'],[1e9,'billion'],[1e6,'million'],[1e3,'thousand']])if(x>=factor)return [...words(Math.floor(x/factor)),name,...(x%factor?words(x%factor):[])];return []}
 return [...(negative?['minus']:[]),...words(n),...(dec?['point',...dec.split('').map(i=>numberWords[Number(i)])]:[])]
}
export const clipParts=parts=>parts.flatMap(p=>typeof p==='string'?[p]:numberParts(p.number))
export function recordingPhrases(){
 const banks=Array.from({length:11},()=>new Set(numberWords))
 const support=[{name:'Jordan — Maintenance supervisor',role:'Supervisor',shift:0}]
 const demo=guide.map(([d])=>[d,({Production:'425 good tonnes; 2 failed assets; 400 finished tonnes',Mechanical:'2 open mechanical jobs',Electrical:'3 open electrical jobs',Reliability:'4 breakdowns; 23.5 operating h/incident','Maintenance planning':'5 open work orders; 44.5 estimated labor h; 2 utility requests',Warehouse:'3 parts below minimum; 2 stockout incidents',Safety:'4 planned work awaiting authorization',Finance:'$1,500,000 maintenance funds remaining','Human resources':'31 available employees/contractors; 4 support roles',Procurement:'6 inbound shipments'})[d]])
 const clear=guide.map(([d])=>[d,({Production:'425 good tonnes; 0 failed assets; 400 finished tonnes',Mechanical:'0 open mechanical jobs',Electrical:'0 open electrical jobs',Reliability:'0 breakdowns; MTBF not observed','Maintenance planning':'0 open work orders; 0 estimated labor h; 0 utility requests',Warehouse:'0 parts below minimum; 0 stockout incidents',Safety:'0 planned work awaiting authorization',Finance:'$-100 maintenance funds remaining','Human resources':'0 available employees/contractors; 4 support roles',Procurement:'0 inbound shipments'})[d]])
 for(const roster of [support,[{name:'Other supervisor',role:'Supervisor',shift:0}],[]])for(const data of [demo,clear,guide.map(([d])=>[d,'legacy report'])])for(const shift of [0,1,2,3])for(const decision of ['', 'Reviewed','Escalate'])for(const closed of [null,8])for(const count of [0,30]){
  const row={h:0,shift,data,reviews:decision?Object.fromEntries(demo.map(([d])=>[d,{decision}])):{},closed,actions:Array(count).fill({})}
  for(const dept of [null,'Production'])for(const t of buildMeetingDialogue({enterprise:{support:roster}},row,dept).turns)for(const p of clipParts(t.parts))banks[t.voice].add(p)
 }
 for(const t of [reportParts('Reliability','0 breakdowns; MTBF not observed'),reportParts('Reliability','unexpected')])for(const p of clipParts(t))banks[4].add(p)
 for(const bank of banks)bank.add('The departmental report is displayed on screen. Please verify the recorded figures.')
 return banks.map(b=>[...b])
}
