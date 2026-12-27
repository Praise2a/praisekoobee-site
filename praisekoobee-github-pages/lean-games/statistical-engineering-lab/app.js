import {analyze,lessons,fmt} from './methods.js'
import {esc,plot} from './plot.js'
const $=id=>document.getElementById(id),dialog=document.querySelector('dialog')
let columns,rows,model,topics=[],example,done=new Set(),k=0
try{done=new Set(JSON.parse(localStorage.getItem('sel.progress')||'[]'))}catch{}
const score=()=>$('score').textContent=done.size+' / '+lessons.length
score()
$('method').innerHTML=lessons.map(([s],i)=>'<option value="'+i+'">'+s+'</option>').join('')
function load(data,name){
 const [header,...body]=data.map(r=>r.map(c=>c instanceof Date?c.toISOString():String(c??'').trim()))
 if(!header?.length||header.some(c=>!c)||new Set(header).size!==header.length||!body.length)throw Error('Provide unique column headings and data rows.')
 if(body.length>2000||header.length>30||body.some(r=>r.length!==header.length))throw Error('Use a rectangular worksheet up to 2,000 rows and 30 columns.')
 columns=header;rows=body
 $('filename').textContent=name
 for(const id of ['response','factor'])$(id).innerHTML=columns.map((c,i)=>'<option value="'+i+'">'+esc(c)+'</option>').join('')
 $('response').value=columns.length-1
 $('factor').value=Math.max(0,columns.length-2)
 $('method').value=columns.length<2?1:0
 sheet();method()
}
function sheet(){
 $('size').textContent=rows.length+' rows × '+columns.length
 $('sheet').innerHTML='<table><thead><tr><th>#</th>'+columns.map(c=>'<th>'+esc(c)+'</th>').join('')+'</tr></thead><tbody>'+rows.map((r,i)=>'<tr><td>'+(i+1)+'</td>'+r.map((v,j)=>'<td><input aria-label="Row '+(i+1)+' '+esc(columns[j])+'" data-row="'+i+'" data-col="'+j+'" value="'+esc(v)+'"></td>').join('')+'</tr>').join('')+'</tbody></table>'
}
function invalidate(reason='Data or settings changed. Run analysis to update the report.'){
 model=null;$('msg').textContent=reason;$('result').textContent='';$('plot').textContent='';$('counts').textContent='';$('heading').textContent='';$('actions').hidden=$('settings').hidden=true
}
$('sheet').oninput=e=>{const d=e.target.dataset;rows[d.row][d.col]=e.target.value;invalidate()}
$('add').onclick=()=>{if(rows.length>=2000)return;rows.push(columns.map(()=>''));sheet();invalidate();$('sheet').querySelector('tr:last-child td input').focus()}
function method(){
 k=Number($('method').value)
 $('custom').value=''
 $('by').hidden=![0,3,4,5,7].includes(k)
 $('xlabel').textContent=[5,7].includes(k)?'Predictor (X)':'Factor'
 if([5,7].includes(k)&&!rows.every(r=>Number.isFinite(+r[$('factor').value])))$('factor').value=0
 $('param').hidden=k!==6;$('confidence').hidden=![0,6].includes(k)
 const [title,path,steps,concept,q,right,wrong,why]=lessons[k]
 $('lesson').innerHTML='<span class="tag">Guided practice · '+(k+1)+' of '+lessons.length+'</span><h3>'+title+' in Minitab</h3><strong>'+path+'</strong><p>'+steps+'</p><p>'+concept+'</p><h3>Knowledge check</h3><p>'+q+'</p><div id="options"></div><p role="status" id="feedback"></p>'
 const answers=[right,wrong]
 if(k%2===0)answers.reverse()
 for(const answer of answers){
  const b=document.createElement('button');b.textContent=answer
  b.onclick=()=>{
   if(answer===right){done.add(k);score();try{localStorage.setItem('sel.progress',JSON.stringify([...done]))}catch{}}
   $('feedback').textContent=(answer===right?'Correct. ':'Try again. ')+why
  }
  $('options').append(b)
 }
 run()
}
function draw(){
 if(!model)return
 const y=columns[$('response').value],x=columns[$('factor').value]
 $('plot').innerHTML=plot(model,$('custom').value||([1,6].includes(k)?'Histogram':k===0?'Individual value plot':lessons[k][0])+' of '+y,y,x,$('color').value)
}
function run(){
 invalidate('')
 const y=+$('response').value,x=+$('factor').value
 try{
  model=analyze(k,rows,y,x,$('target').valueAsNumber,+$('level').value)
  $('heading').textContent=lessons[k][0]+' · '+columns[y]+($('by').hidden?'':' by '+columns[x])
  $('counts').textContent=model.all.n+' observations · '+(rows.length-model.all.n)+' omitted'+($('confidence').hidden?'':' · '+$('level').value+'% confidence')
  $('result').innerHTML=model.tables.map(([title,h,body])=>'<h3>'+title+'</h3><div class="scroll"><table><tr>'+h.map(c=>'<th>'+esc(c)+'</th>').join('')+'</tr>'+body.map(r=>'<tr>'+r.map(v=>'<td>'+(typeof v==='number'?fmt(v):esc(v))+'</td>').join('')+'</tr>').join('')+'</table></div>').join('')+(model.note?'<p class="note">'+model.note+'</p>':'')
  $('actions').hidden=false;draw()
 }catch(e){invalidate(e.message)}
}
$('run').onclick=run;$('method').onchange=method
for(const id of ['response','factor','target','level'])$(id).onchange=()=>{$('custom').value='';run()}
$('target').oninput=()=>invalidate()
for(const id of ['teach','stats'])$(id).onclick=()=>{
 $('lesson').hidden=id==='stats'
 for(const b of ['teach','stats'])$(b).setAttribute('aria-pressed',b===id)
}
$('edit').onclick=()=>{$('settings').hidden=!$('settings').hidden}
$('plot').ondblclick=$('edit').onclick
$('custom').oninput=$('color').oninput=draw
function download(name,text,type){
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([text],{type}));a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000)
}
$('svg').onclick=()=>download('chart.svg',$('plot').innerHTML,'image/svg+xml')
$('download').onclick=()=>download('worksheet.csv',Papa.unparse([columns,...rows],{escapeFormulae:/^\s*(?:[=+@]|-(?![\d.]))/}),'text/csv')
$('restore').onclick=()=>{if(confirm('Replace this worksheet with the pipe mill example?'))load(example,'Pipe mill · Wall thickness')}
$('importBtn').onclick=()=>$('file').click()
$('file').onchange=async e=>{
 const file=e.target.files[0];if(!file)return
 try{
  if(file.size>2000000)throw Error('Choose a file under 2 MB.')
  let data
  if(/\.xlsx$/i.test(file.name))data=await excel(file)
  else{
   const parsed=Papa.parse(await file.text(),{skipEmptyLines:'greedy',delimitersToGuess:[',',';','\t']})
   if(parsed.errors.some(e=>e.code!=='UndetectableDelimiter'))throw Error('Check CSV quotes and delimiters.')
   data=parsed.data
  }
  if(confirm('Replace the current worksheet? Excel imports use the first sheet.'))load(data,file.name)
 }catch(err){$('msg').textContent='Import failed. '+err.message}
 e.target.value=''
}
function list(){
 const q=$('search').value.toLowerCase()
 $('progress').textContent=done.size+' of '+lessons.length+' knowledge checks passed · Saved in this browser'
 $('list').innerHTML='<h3>Available lessons</h3>'
 lessons.forEach(([name,path],i)=>{
  if(!(name+path).toLowerCase().includes(q))return
  const b=document.createElement('button');b.textContent=(done.has(i)?'✓ ':'')+name
  b.onclick=()=>{dialog.close();$('method').value=i;$('teach').click();method();$('method').focus()}
  $('list').append(b)
 })
 const groups=new Map()
 for(const [family,item] of topics){
  if(lessons.some(([name])=>name===item)||!(family+item).toLowerCase().includes(q))continue
  if(!groups.has(family))groups.set(family,[])
  groups.get(family).push(item)
 }
 if(groups.size)$('list').insertAdjacentHTML('beforeend','<h3>Planned topics</h3>'+[...groups].map(([family,items])=>'<p><b>'+esc(family)+'</b><br>'+esc(items.join(' · '))+'</p>').join(''))
}
$('catalog').onclick=()=>{list();dialog.showModal()}
$('search').oninput=list
try{
 example=Papa.parse(await (await fetch('Pipe-Shifts.csv')).text(),{skipEmptyLines:true}).data
 load(example,'Pipe mill · Wall thickness')
 topics=await (await fetch('topics.json')).json()
}catch(e){$('msg').textContent=e.message}
