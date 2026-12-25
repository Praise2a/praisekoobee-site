import {missions,weld,letter,actual,families} from './missions.js'
import {strength,energy,weldTruth} from './processes.js'
import {btn,main,check,select,cash,call,kicker,saveFile} from './ui.js'
export const finalKey='6F'
families[finalKey]='Plan a sequence'
missions.push({id:finalKey,title:'Forty trials to ship'})
const all=weld.slice(0,8)
const complete=(x,keep)=>all.map((f,i)=>keep.includes(i)?x[keep.indexOf(i)]:0)
export function scenario(c){
 const {stage,keep}=c,base=missions.find(m=>m.id===stage)
 const initial=stage==='1A',tight=stage==='2A'
 const expand=x=>initial?x:complete(x,keep)
 return {...base,final:true,title:'Forty trials to ship',area:'ERW mill',
 brief:'A $310,000 order is waiting on a qualified weld procedure. The last lot barely cleared strength inspection. Eight settings are suspected, and the energy ceiling is firm.',
 ask:'“You own two shifts and forty trial slots. Bring me a verified setting before the truck leaves.”',
 objective:initial?'Narrow eight suspects before optimizing strength and energy':tight?'Measure the interactions of the three retained factors':'Minimize energy while protecting weld strength',
 factors:initial?all:keep.map(i=>all[i]),
 budget:7200,cost:180,hours:16,material:2000,per:50,stock:'m',minutes:24,sd:1.5,
 response:'Tensile strength',unit:'MPa',goal:'≥ 525',reference:530,response2:'Specific energy',unit2:'kJ/m',goal2:'≤ 530 kJ/m',
 active:initial?'ABCD':keep.map((f,i)=>f<4?letter(i):'').join('')||'—',
 model:x=>strength(expand(x))+1.6*expand(x)[3],model2:x=>energy(expand(x)),sd2:2,
 truth:weldTruth+' + 1.6D',
 extraTruth:'In the original eight-factor order A is power, B is speed, C is force and D is angle. The approved lot is held constant. Energy = 60 × power / speed + error (σ 2).',
 alternative:'Screen 12 runs, test 8 corners, add 6 axial points and 6 centers, then confirm in 3 runs. That route reuses compatible corners and leaves 5 slots for disruptions. Direct optimization costs less if prior evidence identifies the right controls.',
 question:'When can the earlier corner runs be reused?',
 choices:['Same factors, levels, lot and measurement method','Whenever the sample count matches','Whenever energy prices stay fixed']}
}
export function planner(c,balance){
 const screening=c.stage==='1A'
 const options=screening?[['2A','Factorial → axial extension · 23 trials'],['3A','Central composite · 23 trials'],['3B','Box–Behnken · 18 trials']]:[['3A','Reuse the corners · add 12 trials + 3 confirmations']]
 return kicker('Final challenge · '+cash(balance*180)+' remaining')+'<p>Choose your next study. The counts include three independent confirmations. Remaining capacity is '+balance+' trials.</p>'+
 (screening?'<h3>Take three factors forward</h3><p>The others return to their midpoint. The original eight controls keep their plant names. The new experiment labels its three columns A, B and C.</p><div class="grid">'+all.map((f,i)=>check('keep'+i,letter(i)+' · '+f.name,c.keep.includes(i))).join('')+'</div>':call('The original eight corners carry forward under the same lot and test method. Do not run them again.'))+
 select('route','Next window',options,c.route||options[0][0])+main('nextWindow','Reserve this study')
}
export function opening(){
 return call('Start with a 12-run screen or commit three settings from engineering judgment. A three-factor factorial can seed the next response surface. Every window shares the same budget.')+
 '<div class="buttons">'+btn('lesson','Screen eight factors','main')+btn('planWindow','Choose three now')+'</div>'
}
export function historyCSV(s){
 const c=s.campaign
 const windows=[...c.history,{stage:c.stage,keep:c.keep,log:s.log,carried:c.carried}]
 const rows=[['Window','Study','Status','Run','Standard','Time','Operator',...all.map(f=>'Plan '+f.name+' '+f.unit),...all.map(f=>f.name+' '+f.unit),'Piece 1','Piece 2','Piece 3','Strength MPa','Energy kJ/m','Events','Notes']]
 for(const [i,w] of windows.entries()){
 const expand=x=>w.stage==='1A'?x:complete(x,w.keep)
 const val=x=>expand(x).map((z,j)=>actual(all[j],z))
 const final=i===windows.length-1
 const pending=final?s.plan.slice(s.rows.length).map((r,j)=>({...r,order:s.rows.length+j+1,pending:true})):[]
 for(const r of [...w.log.slice(w.carried||0),...pending,...(final?s.confirm.map((r,j)=>({...r,order:j+1,test:true})):[])]){
 rows.push([i+1,families[w.stage],r.test?'Confirmation':r.pending?'Planned':r.reason?'Excluded':'Accepted',r.order,r.std,r.time,r.operator,...val(r.planned||r.x),...(r.y==null?all.map(()=>''):val(r.x)),...(r.samples||['','','']),r.y,r.y2,r.reason,r.note?"'"+r.note:''])
 }
 }
 saveFile('Northline-final',rows)
}
export function campaignTest(engine,surface){
 const factorial=engine.design('2A',{centers:0}),ccd=surface.design('3A',{centers:6})
 const withReuse=12+factorial.length+ccd.length-8+3
 const ok=factorial.every(r=>ccd.some(t=>r.x.every((x,i)=>x===t.x[i])))
 return {name:'Final · sequential reuse',pass:ok&&withReuse===35,detail:'Twelve screening runs plus eight compatible corners, twelve added points and three confirmations.'}
}
