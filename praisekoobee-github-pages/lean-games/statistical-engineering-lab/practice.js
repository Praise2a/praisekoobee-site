import {sequence} from './sequence56.js'
import {esc} from './plot.js?v=steps23'
export const practicalIds=[0,1,2,3,4,5,6,7,8,9,11,13,17,21,28,30,118,119,120,121,122]
const button=(id,label)=>'<button type="button" data-op="'+id+'">'+label+'</button>'
const input=(id,label,value,type='text')=>'<label>'+label+'<input data-op="'+id+'" type="'+type+'" value="'+esc(String(value))+'"></label>'
const select=(id,label,options)=>'<label>'+label+'<select data-op="'+id+'">'+options.map((s,i)=>'<option value="'+i+'">'+esc(s)+'</option>').join('')+'</select></label>'
const grid=(head,rows)=>'<div class="scroll"><table><thead><tr>'+head.map(v=>'<th>'+esc(String(v))+'</th>').join('')+'</tr></thead><tbody>'+rows.map(row=>'<tr>'+row.map(v=>'<td>'+esc(String(v))+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>'
const check=(ok,msg)=>{if(!ok)throw Error(msg)}
const avg=v=>v.reduce((a,b)=>a+b,0)/v.length
const number=v=>String(v).trim()!==''&&Number.isFinite(+v)
const unique=v=>[...new Set(v)]
function summary(v,d=4){
 return grid(['N','Mean','StDev','Minimum','Median','Maximum'],[[v.length,...[avg(v),jStat.stdev(v,true),Math.min(...v),jStat.median(v),Math.max(...v)].map(t=>t.toFixed(d))]])
}
export function practice(i,host,download,operations){
 if(!practicalIds.includes(i))return
 const el=document.createElement('section')
 el.id='practiceDesk'
 host.after(el)
 el.innerHTML='<h3>Interactive practice · Pipe mill</h3><div class="bar" data-op="tools"></div><div data-op="view"></div><div role="status" data-op="feedback"></div><p data-op="tip"></p>'
 const $=id=>el.querySelector('[data-op="'+id+'"]'),tools=$('tools'),view=$('view'),msg=$('feedback')
 const say=s=>msg.textContent=s
 const click=(id,fn)=>$(id).onclick=async()=>{try{say('');await fn()}catch(e){say(e.message)}}
 const tip=t=>$('tip').textContent=t
 const [headers,...data]=operations
 const source=data.map(r=>[r[0],r[2],r[3],r[4],r[6]])
 const head=['Sample','Shift','Wall_mm','Reference_mm','Decision'],wall=source.map(r=>+r[2])
 if(![21,28,30].includes(i))el.insertAdjacentHTML("beforeend",'<details><summary>Original worksheet · comparison before edits</summary><p>Compare the row count, mean and pattern with your output. This baseline always shows the original 60 samples.</p>'+summary(wall)+sequence(wall,"Sample","Original wall thickness (mm)")+"</details>")
 const exportCSV=(name,rows)=>download(name+'.csv',Papa.unparse(rows,{escapeFormulae:true}),'text/csv')
 const sheet=rows=>grid(head,rows)
 if([8,9,17].includes(i)){
  tools.innerHTML=button('csv','Export practice CSV')+'<label>Reopen a file<input type="file" data-op="file" accept=".csv,.tsv,.txt,.xlsx"></label>'+select('delimiter','Text delimiter',['Automatic','Comma','Semicolon','Tab'])+button('read','Check import')
  view.innerHTML=sheet(source.slice(0,4))
  click('csv',()=>exportCSV('inspection',[head,...source]))
  click('read',async()=>{
   const file=$('file').files[0]
   check(file&&file.size<2e6,'Choose a CSV, text or XLSX file under 2 MB.')
   let rows
   if(/\.xlsx$/i.test(file.name))rows=await excel(file)
   else{
    const a=Papa.parse(await file.text(),{delimiter:['',',',';','\t'][+$('delimiter').value],skipEmptyLines:'greedy'})
    check(!a.errors.length,'Check the delimiter, header and row lengths.')
    rows=a.data
   }
   const [h,...body]=rows
   check(h?.length&&body.length&&body.every(r=>r.length===h.length)&&h.length<=100,'Use a header and equal-width records with at most 100 columns.')
   view.innerHTML=grid(h,body.slice(0,6))+grid(['Column','Nonblank','Numeric'],h.map((v,j)=>[v,body.filter(r=>String(r[j]??'').trim()).length,body.filter(r=>number(r[j])).length]))
   const same=body.length===source.length&&head.every((v,j)=>h[j]===v&&body.every((r,l)=>String(r[j])===String(source[l][j])))
   say(body.length+' rows · '+h.length+' columns. '+(same?'All five practice columns match row by row.':'Compare header names, formatting and record order with the source.'))
  })
  tip(i===8?'Save the downloaded CSV as XLSX in Excel, then inspect the first worksheet here. Leading zeros may change during conversion.':'Reopen your export. Compare sample IDs, units, row count and numeric types before replacing the original.')
  return
 }
 if(i===11){
  tools.innerHTML=input('start','Stop begins','2026-02-14T23:48','datetime-local')+input('end','Production resumes','2026-02-15T00:27','datetime-local')+button('go','Calculate delay')
  click('go',()=>{
   const mins=($('end').valueAsNumber-$('start').valueAsNumber)/60000
   check(mins>=0,'Choose complete dates and an end time after the start.')
   view.innerHTML=grid(['Minutes','Hours'],[[mins,mins/60]])
  })
  tip('The example spans midnight and should produce 39 minutes. Use a common time zone. These wall-clock fields do not adjust for daylight saving changes.')
  return
 }
 if(i===13||i===122){
  tools.innerHTML=select('key','Incoming key',['Sample','Shift'])+select('field','Incoming value',['Decision','Reference_mm'])+select('error','Incoming extract',['Reversed','Duplicate ID','Missing ID'])+button('go',i===13?'Merge by key':'Validate and map')
  tools.insertAdjacentHTML('beforeend','<label>Optional inspection extract<input type="file" data-op="incoming" accept=".csv,.tsv,.txt"></label>'+button('sampleExtract','Download example extract'))
  click('sampleExtract',()=>exportCSV('incoming',[['Sample','Decision','Reference_mm'],...source.map(r=>[r[0],r[4],r[3]]).reverse()]))
  let revision=0
  tools.onchange=()=>{revision++;view.replaceChildren();say('Inputs changed. Validate again.')}
  click('go',async()=>{
   const version=++revision
   view.replaceChildren()
   const key=+$('key').value,v=+$('field').value?3:4
   const file=$('incoming').files[0]
   let incoming
   if(file){
    check(file.size<=2000000,'Select a text extract no larger than 2 MB.')
    const result=Papa.parse(await file.text(),{skipEmptyLines:'greedy'})
    if(version!==revision)return
    check(!result.errors.length,'Check the delimiter, quotation marks and row lengths.')
    const [columns,...records]=result.data
    check(columns&&unique(columns).length===columns.length&&columns.includes(head[key])&&columns.includes(head[v]),'Expected unique headers including '+head[key]+' and '+head[v]+'.')
    incoming=records.map(row=>[row[columns.indexOf(head[key])]?.trim(),row[columns.indexOf(head[v])]?.trim()])
    check(incoming.every(([id,value])=>id&&value&&(v!==3||number(value))),'Missing key, blank value or nonnumeric reference measurement.')
    check(incoming.every(([id])=>source.some(r=>r[key]===id)),'Unknown key. Reconcile unmatched source records before joining.')
   }else{
    incoming=source.map(r=>[r[key],r[v]]).reverse()
    if(+$('error').value===1)incoming.push(incoming[0])
    if(+$('error').value===2)incoming.pop()
   }
   view.innerHTML=grid([head[key],head[v]],incoming.slice(0,4))
   const join=new Map(incoming)
   check(join.size===incoming.length&&unique(source.map(r=>r[key])).length===source.length,'Duplicate keys. Use Sample and resolve duplicates before joining.')
   check(source.every(r=>join.has(r[key])),'Missing match. Quarantine unmatched records and reconcile counts.')
   const merged=source.map(r=>[r[0],r[1],r[2],join.get(r[key])])
   view.innerHTML=grid(['Sample','Shift','Wall_mm',head[v]],merged.slice(0,8))+button('save','Export joined table')
   click('save',()=>exportCSV('joined',[['Sample','Shift','Wall_mm',head[v]],...merged]))
   say(merged.length+' of '+source.length+' rows matched. Original sample order retained.')
  })
  tip('Use the built-in failure scenarios or choose your own read-only CSV extract. A file overrides the scenarios. Match Sample and Decision or Reference_mm by exact header name. Database connections and credentials stay outside this browser.')
  return
 }
 if(i===6||i===118){
  tools.innerHTML=select('type','Response',['Continuous','Pass / fail'])+select('design','Sampling plan',['One sample vs target','Two independent samples','Matched before and after'])+button('go','Choose a procedure')
  click('go',()=>{
   const test=[['1-Sample t','2-Sample t','Paired t'],['1 Proportion','2 Proportions','McNemar test']][+$('type').value][+$('design').value]
   view.innerHTML='<h3>'+test+'</h3><p>'+(['Check independent observations and unusually influential values.','Check independent groups and confirm the sampling unit.','Preserve pairs. Analyze differences or discordant pairs.'][+$('design').value])+'</p><p>'+(+$('type').value?'Define the event and denominator. Check whether exact inference is necessary.':'Check distribution shape for small samples. For paired data inspect differences.')+'</p>'
  })
  tip('Compare two shifts on independent tubes. Then compare two gages on the same tubes. Use the official help link above to verify the assumptions and available options.')
  return
 }
 if([119,120,121].includes(i)){
  tools.innerHTML='<label>Training script<textarea data-op="script" rows="4">DESCRIBE C3.\nDESCRIBE C4.</textarea></label>'+select('arg','Macro column',['Wall_mm','Reference_mm'])+button('go',i===121?'Run for selected column':'Run commands')+button('save','Export .MTB')+'<label>Reopen script<input data-op="load" type="file" accept=".mtb,.txt"></label>'
  tools.insertAdjacentHTML('beforeend',button('worksheet','Download five-column worksheet')+button('macro','Download local macro')+button('call','Download macro call')+'<details><summary>Run in Minitab desktop</summary><p>Open the five-column worksheet with headers. Verify C3 is Wall_mm and C4 is Reference_mm. The full operations file uses a different column order.</p><ol><li>To run an Exec directly, choose File → Run an Exec. Select inspect.MTB and run it once.</li><li>For a reusable local macro, save PIPESTAT.MAC in your configured macro folder. Use the call displayed below in the Command Line pane, or run the matching call.MTB once.</li><li>Compare N, Mean and StDev against the browser. Change the selected column and repeat. A different N can indicate missing measurements. Check data types, units and the source column before accepting the result.</li></ol><p><a href="https://support.minitab.com/en-us/minitab/macro-library/macro-help/macro-basics/" target="_blank" rel="noopener">Minitab macro basics ↗</a> · <a href="https://support.minitab.com/en-us/minitab/macro-library/macro-help/macro-specific-commands-and-syntax/" target="_blank" rel="noopener">Command syntax ↗</a></p><pre data-op="preview"></pre></details>')
  if(i===121)$('script').value='DESCRIBE $COLUMN.'
  const code=()=>$('script').value.replaceAll('$COLUMN',+$('arg').value?'C4':'C3')
  const macro=['MACRO','PIPESTAT readings','MCOLUMN readings','DESCRIBE readings.','ENDMACRO',''].join('\r\n')
  const call=()=>'%PIPESTAT C'+(3+Number($('arg').value))
  function resetScript(){
   $('preview').textContent=macro+'\n'+call()
   view.replaceChildren();say('')
  }
  $('arg').onchange=$('script').oninput=resetScript
  resetScript()
  $('load').onchange=async()=>{
   const f=$('load').files[0]
   if(f&&f.size<10000){$('script').value=await f.text();resetScript()}
   else say('Use a text script below 10 KB.')
  }
  function commands(){
   const lines=code().trim().split(/\r?\n/).filter(t=>t.trim())
   check(lines.length&&lines.length<=12&&lines.every(t=>/^(DESCRIBE C[34]\.|%PIPESTAT C[34]\.?)$/i.test(t.trim())),'Use only DESCRIBE C3., DESCRIBE C4. or a PIPESTAT call with C3 or C4. Use one command per line, up to 12 commands.')
   return lines.map(t=>t.trim().toUpperCase())
  }
  click('go',()=>{
   view.replaceChildren()
   view.innerHTML=commands().map(t=>{
    const j=Number(t.match(/C([34])\.?$/)[1])-1
    const v=source.map(r=>+r[j]),q=v.slice().sort((a,b)=>a-b)
    const quant=p=>{const pos=(v.length+1)*p-1,lo=Math.floor(pos);return q[lo]+(pos-lo)*(q[lo+1]-q[lo])}
    const sd=jStat.stdev(v,true)
    return '<h3>Descriptive Statistics · '+head[j]+'</h3>'+grid(['Variable','N','N*','Mean','SE Mean','StDev','Minimum','Q1','Median','Q3','Maximum'],[[head[j],v.length,0,...[avg(v),sd/Math.sqrt(v.length),sd,q[0],quant(.25),quant(.5),quant(.75),q.at(-1)].map(a=>a.toFixed(5))]])
   }).join('')
  })
  click('worksheet',()=>exportCSV('inspection',[head,...source]))
  click('save',()=>download('inspect.MTB',commands().join('\r\n')+'\r\n','text/plain'))
  click('macro',()=>download('PIPESTAT.MAC',macro,'text/plain'))
  click('call',()=>download('call.MTB',call()+'\r\n','text/plain'))
  tip('The browser recognizes the displayed descriptive commands only. Export .MTB saves the reviewed script. The local macro always describes the one column passed to it. $COLUMN is a training placeholder resolved before export.')

  return
 }
 const graph=[3,7,21,28,30].includes(i)
 if(graph){
  tools.innerHTML=select('style','Graph',['Individual values','Boxplot','Histogram'])+input('title','Title','Pipe wall by shift')+input('subtitle','Subtitle','Incoming inspection')+input('low','Y minimum',4.8,'number')+input('high','Y maximum',5.2,'number')+input('target','Reference (mm)',5,'number')+input('label','Annotation','Target')+button('go','Draw graph')+button('save','Save figure')+button('report','Download report')
  function draw(){
   const lo=$('low').valueAsNumber,hi=$('high').valueAsNumber,target=$('target').valueAsNumber
   check(hi>lo&&lo<=Math.min(...wall,target)&&hi>=Math.max(...wall,target),'Include all measurements and the reference in the scale range.')
   const kind=+$('style').value
   const Y=v=>340-250*(v-lo)/(hi-lo)
   const txt=(x,y,s,n=13)=>'<text x="'+x+'" y="'+y+'" font-size="'+n+'">'+esc(String(s))+'</text>'
   let svg='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 405" role="img" aria-label="Inspection plot" font-family="Arial" text-anchor="middle" fill="#20394a"><rect width="800" height="405" fill="white"/>'+txt(400,29,$('title').value.slice(0,55),20)+txt(400,54,$('subtitle').value.slice(0,80))+'<rect x="95" y="90" width="641" height="250" stroke="#91a4b2" fill="none"/>'
   if(kind===2){
    const bins=Array(12).fill(0)
    wall.forEach(v=>bins[Math.min(11,Math.floor((v-lo)*12/(hi-lo)))]++)
    bins.forEach((v,j)=>{const h=219*v/Math.max(...bins);svg+='<rect x="'+(96+53*j)+'" y="'+(340-h)+'" width="52" height="'+h+'" fill="#266caa"/>'+txt(122+j*53,333-h,v)})
    for(let j=0;j<=6;j++)svg+=txt(96+j*106,360,(lo+(hi-lo)*j/6).toFixed(3))
    svg+=txt(410,386,'Wall (mm)')+txt(47,205,'Count')+'<path stroke="#b32726" d="M'+(96+636*(target-lo)/(hi-lo))+' 90v250"/>'
   }else{
    for(let j=0;j<=5;j++)svg+=txt(63,344-50*j,(lo+(hi-lo)*j/5).toFixed(3))
    svg+='<text transform="translate(19 215) rotate(-90)">Wall (mm)</text>'+txt(412,389,'Shift')
    unique(source.map(r=>r[1])).forEach((s,j)=>{
     const xx=194+215*j,rows=source.filter(r=>r[1]===s)
     svg+=txt(xx,361,s)
     if(kind===0)rows.forEach((r,l)=>svg+='<circle r="4" fill="#1964a3" cx="'+(xx+((l*7)%19-9)*3)+'" cy="'+Y(+r[2])+'"><title>Sample '+esc(r[0])+' · '+esc(r[2])+' mm</title></circle>')
     else{
      const v=rows.map(r=>+r[2]).sort((a,b)=>a-b),m=Math.floor(v.length/2)
      const q1=jStat.median(v.slice(0,m)),q3=jStat.median(v.slice(-m)),fence=1.5*(q3-q1),inside=v.filter(t=>t>=q1-fence&&t<=q3+fence)
      svg+='<path stroke="#13528a" d="M'+xx+' '+Y(inside[0])+'V'+Y(inside.at(-1))+'"/><rect x="'+(xx-42)+'" y="'+Y(q3)+'" width="84" height="'+(Y(q1)-Y(q3))+'" stroke="#13528a" fill="#b5d6ef"/><path stroke="#13528a" d="M'+(xx-42)+' '+Y(jStat.median(v))+'h84"/>'
      v.filter(t=>!inside.includes(t)).forEach(t=>svg+='<circle cx="'+xx+'" cy="'+Y(t)+'" r="3"/>')
     }
    })
    svg+='<path stroke="#ae3025" stroke-dasharray="6 4" d="M95 '+Y(target)+'h641"/>'+txt(655,Y(target)-5,$('label').value.slice(0,20))
   }
   view.innerHTML=svg+'</svg>'+summary(wall)
  }
  click('go',draw);$('style').onchange=()=>$('go').click()
  click('save',()=>{draw();download('wall.svg',view.querySelector('svg').outerHTML,'image/svg+xml')})
  click('report',()=>{draw();download('wall-report.html','<!doctype html><meta charset="utf-8"><title>Wall inspection</title><h1>Wall inspection</h1><p>Pipe mill · Wall thickness in mm · '+new Date().toISOString().slice(0,10)+'</p>'+view.innerHTML,'text/html')})
  draw();tip('Switch graphs to navigate the same sample. Hover individual points to identify tubes. The scale controls describe the measurement axis, horizontal in the histogram.')
  return
 }
 tools.innerHTML=input('value','First wall reading (mm)',wall[0],'number')+select('places','Decimal places',['2','3','4','5'])+button('run','Run summary')+button('undo','Restore original')+button('project','Save project snapshot')+button('open','Reopen snapshot')+button('csv','Save worksheet')
 let history=[]
 function run(){
  const first=$('value').valueAsNumber
  check(Number.isFinite(first)&&first>0,'Enter a positive thickness.')
  const values=[first,...wall.slice(1)],digits=2+Number($('places').value)
  history.push([history.length+1,first,avg(values),digits])
  view.innerHTML='<h3>Output · Wall_mm</h3>'+summary(values,digits)+'<h3>History</h3>'+grid(['Run','First reading','Unrounded mean','Display decimals'],history)+'<h3>Worksheet preview</h3>'+sheet(source.slice(0,6).map((r,j)=>j?r:[r[0],r[1],first,...r.slice(3)]))
 }
 click('run',run);click('undo',()=>{$('value').value=wall[0];run()})
 click('project',()=>{run();localStorage.setItem('sel.workspace.v1',JSON.stringify({first:$('value').value,digits:$('places').value,history}));say('Saved values, display settings and run history on this browser.')})
 click('open',()=>{const v=JSON.parse(localStorage.getItem('sel.workspace.v1'));check(v,'Save a snapshot first.');$('value').value=v.first;$('places').value=v.digits;history=v.history;run()})
 click('csv',()=>{run();exportCSV('worksheet',[head,...source.map((r,j)=>j?r:[r[0],r[1],$('value').value,...r.slice(3)])])})
 run();tip('Change one measurement and run the summary again. Change decimal places separately. A worksheet contains data only. The local practice snapshot also retains settings and history.')
}
