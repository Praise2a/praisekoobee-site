import {families,groups} from './missions.js'
export const $=s=>document.getElementById(s)
export const html=(id,content)=>$(id).innerHTML=content
export const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))
export const fmt=(v,n=3)=>Number.isFinite(v)?String(+v.toFixed(n)):'—'
export const cash=n=>'$'+n.toLocaleString('en-CA')
export function time(n){return Math.floor(n/60)+'h '+(n%60? n%60+'m':'')}
const paths={
 next:'M4 12h16m-6-6 6 6-6 6', close:'M6 6l12 12M6 18 18 6', sound:'M3 9h4l5-5v16l-5-5H3zM16 8q4 4 0 8m3-11q7 7 0 14',mute:'M3 9h4l5-5v16l-5-5H3zM16 10l5 5m0-5-5 5',
 plant:'M2 21V4h4l1 9 7-5v5l8-5v13zM6 17h2m3 0h2m3 0h2',
 budget:'M3 6h17v14H3V6l14-3v3M21 11h-6v4h6z',
 clock:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M12 6v6l4 2',
 box:'M12 2l10 5v10l-10 5-10-5V7zM2 7l10 5 10-5M12 12v10M7 4.5l10 5',
 grid:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
 book:'M12 5Q6 2 2 4v15q6-2 10 1 4-3 10-1V4q-5-2-10 1v15',
 compass:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M16 8l-2 6-6 2 2-6z',
 expand:'M3 9V3h6m6 0h6v6M3 15v6h6m6 0h6v-6',
 sheet:'M5 2h10l4 4v16H5zM9 10h6m-6 4h6m-6 4h4',
 reset:'M3 11a9 9 0 1 1 2 7M3 5v6h6',
 play:'M6 3l14 9L6 21z',tick:'M4 12l5 5L20 6',download:'M3 15v6h18v-6M12 3v13m-5-5 5 5 5-5'
}
export const icon=name=>'<svg class="ic" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><path d="'+paths[name]+'"/></svg>'
export const btn=(cmd,label,cls='',attrs='')=>'<button type="button" data-act="'+esc(cmd)+'" class="'+cls+'" '+attrs+'>'+label+'</button>'
export const main=(a,label,disabled=false)=>btn(a,label+' '+icon('next'),'main',disabled?'disabled':'')
export const options=(arr,current)=>arr.map(o=>{let [v,t]=Array.isArray(o)?o:[o,o];return '<option value="'+esc(v)+'" '+(String(v)===String(current)?'selected':'')+'>'+esc(t)+'</option>'}).join('')
export const select=(id,label,arr,current,inline=false)=>{const el='<select data-key="'+id+'" aria-label="'+esc(label)+'">'+options(arr,current)+'</select>';return inline?el:'<label class="field">'+esc(label)+el+'</label>'}
export const check=(key,text,on)=>'<label class="check"><input data-key="'+key+'" type="checkbox" '+(on?'checked':'')+'>'+text+'</label>'
export const table=(heads,body)=>'<div class="scroll" tabindex="0"><table class="sheet"><thead><tr>'+heads.map(h=>'<th>'+h+'</th>').join('')+'</tr></thead><tbody>'+body.map(r=>'<tr>'+r.map(c=>'<td>'+c+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>'
export const call=s=>'<div class="callout">'+s+'</div>'
export const kicker=s=>'<div class="kicker">'+s+'</div>'
export function dialog(title,content){
 html('drawer',btn('close',icon('close'),'close','aria-label="Close"')+'<h2 id="dialogTitle">'+esc(title)+'</h2>'+content)
 if(!$('drawer').open)$('drawer').showModal()
 $('drawer').scrollTop=0
}
let timer
export function tell(text){clearTimeout(timer);$('toast').textContent=text;timer=setTimeout(()=>$('toast').textContent='',4600)}
export function saveFile(filename,rows){
 const q=v=>'"'+String(v??'').replaceAll('"','""')+'"'
 const data=rows.map(r=>r.map(q).join(',')).join('\r\n')
 const a=document.createElement('a');a.download=filename+'.csv';a.href=URL.createObjectURL(new Blob(['\ufeff',data],{type:'text/csv;charset=utf-8'}));a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)
}
export const cameras={overview:'Mill overview',plant:'Whole plant',coil:'Coil storage',uncoiler:'Uncoiler',forming:'Forming stands',welder:'HF welder',squeeze:'Squeeze rolls',annealer:'Seam annealer',cooling:'Cooling bed',saw:'Cut-off saw',lathe:'Threading lathe',coating:'Coating station',bench:'Blending bench',inspection:'Inspection gauge',lab:'Test lab'}
export const guide=[
 ['Before booking','Pick a measurable response and target. Use a reference part to check bias and repeatability. A drifting gauge can manufacture a trend. List fixed conditions, controls and nuisance variables. Clear safe limits with the plant team.'],
 ['Before the first run','Book stock and time. Issue the randomized sheet, code samples by run, brief each crew, verify the lot and test the riskiest permitted combination. Mixing lots without blocks can hide a real effect.'],
 ['At each reset','Confirm guarding and lockout status. Match the sheet, wait for steady production and discard startup pieces. Stop on alarms. Sample three pieces, measure, then log the actual settings, operator, time and any exceptions. A repeat measurement is not a new run.'],
 ['At handover','Reconcile all missing samples. Check residuals and aliases before choosing settings. Confirm independently, then update standard work, the control chart and the reaction plan. Hold release if results miss the target.']
]
export function advisor(){
 dialog('Design Advisor',kicker('Level 0 · Planning desk')+'<p>Describe the process and the decision you need to make.</p><div class="grid">'+
 select('adK','Factors',Array.from({length:15},(_,i)=>i+1),8)+select('adType','Factor type',['Continuous','Categorical or mixed','Mixture'])+
 select('adHard','Hard to change?',['No','Yes'])+select('adGoal','Study goal',['Screen','Study interactions','Optimize','Blend','Robust to noise'])+
 select('adCurve','Suspect curvature?',['No','Yes'])+select('adLim','Restrictions',['None','Limited trials','Avoid all extremes','Component bounds','Track a signal'])+'</div>'+main('recommend','Recommend design')+'<div id="recommendation"></div>')
}
export function recommend(available){
 const val=k=>$('drawer').querySelector('[data-key="ad'+k+'"]').value
 const n=+val('K'),type=val('Type'),goal=val('Goal'),lim=val('Lim')
 let id,reason
 if(type==='Mixture'||goal==='Blend'){
 id=lim==='Component bounds'?'4C':lim==='Limited trials'?'4B':'4A'; reason='Proportions must sum to one. '+(id==='4C'?'Use vertices of the feasible region.':id==='4B'?'Compare pure components, equal pairs and the centroid.':'Use a regular grid on the simplex.')
 }else if(val('Hard')==='Yes'){id='2C';reason='Group hard settings into independent resets and randomize easy changes within each reset. Use separate errors.'}
 else if(goal==='Robust to noise'){id=lim==='Track a signal'?'5B':'5A';reason='Cross control settings with realistic noise conditions and compare signal-to-noise ratios.'}
 else if(type.startsWith('Cat')){id='2D';reason='Compare all levels explicitly. Check the run count before crossing many categories.'}
 else if(goal==='Optimize'){id=lim==='Avoid all extremes'&&n>=3?'3B':'3A';reason=id==='3A'?'Add axial points to a factorial to estimate squares. Check safe axial limits.':'Explore curvature without simultaneous extremes.'}
 else if(goal==='Screen'&&n>3){id=val('Curve')==='Yes'?'1B':'1A';reason=id==='1B'?'Three levels reveal curvature. Restrict the second-order model.':'Rank main effects efficiently. Check partial aliasing with interactions.'}
 else {id=n>=4&&(lim==='Limited trials'||n>5)?'2B':'2A';reason=id==='2A'?'All combinations separate the interactions. Add center runs for continuous controls.':'Choose a fraction with enough resolution for the target interactions. Review its alias table.'}
 if(n===1){html('recommendation',call('Use replicated levels of the single variable. A multi-factor design requires more factors.'));return}
 html('recommendation',call('<b>'+groups[id[0]]+' · '+families[id]+'</b><p>'+reason+'</p>'+(n>6&&['3','2'].includes(id[0])?'Consider screening first. ':'')+'The example mission uses its own factor count and limits.')+(available.some(m=>m.id===id)?btn('load:'+id,'Open mission '+id):''))
}
