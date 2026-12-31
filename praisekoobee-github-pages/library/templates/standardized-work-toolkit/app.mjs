import {STORAGE,META_FIELDS,blankRow,blank,example,normalize} from './model.mjs';
import * as capacity from './capacity.mjs';
import * as combination from './combination.mjs';
import * as chart from './chart.mjs';
import * as instruction from './instruction.mjs';
import {workbook} from './export.mjs';
const forms=[['capacity','1','Process Capacity Sheet','Measure machine capability',capacity],['combination','2','Combination Table','Balance work against takt',combination],['chart','3','Standardized Work Chart','Map sequence and standard WIP',chart],['instruction','4','Work Instruction & TWI','Document and teach the method',instruction]];
const $=id=>document.getElementById(id), escape=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let state=example('machining'),active='capacity',changed=false,storageOK=true;
try{const raw=localStorage.getItem(STORAGE);if(raw){state=normalize(JSON.parse(raw));changed=true}}catch{storageOK=false}
const route=()=>{let k=location.hash.slice(1);return forms.some(f=>f[0]===k)?k:'capacity'};
active=route();
function message(text){$('sw-status').textContent=text}
function save(){try{localStorage.setItem(STORAGE,JSON.stringify(state));storageOK=true;message('Saved on this browser · '+state.rows.length+' work element'+(state.rows.length===1?'':'s'))}catch{storageOK=false;message('Browser storage unavailable or full. Export a project backup to keep your edits.')}changed=true}
let pointerActive=false,pending=false,timer=0;
function flush(){if(!pending||pointerActive)return;pending=false;clearTimeout(timer);render()}
function schedule(){pending=true;clearTimeout(timer);if(!pointerActive)timer=setTimeout(flush,0)}
document.addEventListener('pointerdown',()=>{pointerActive=true},true);
for(const evt of ['pointerup','pointercancel'])document.addEventListener(evt,()=>{pointerActive=false;timer=setTimeout(flush,0)},true);
function update(fn){fn(state);state=normalize(state);save();schedule()}
function addRow(){if(state.rows.length>=80){message('Maximum 80 work elements.');return}update(s=>s.rows.push(blankRow(s.rows.length)))}
function removeRow(id){const row=state.rows.find(x=>x.id===id);if(!row)return;if((row.name||row.keypoints.length||row.photo)&&!confirm('Remove this work element from all four forms?'))return;update(s=>{s.rows=s.rows.filter(x=>x.id!==id)})}
const ctx={get state(){return state},update,escape,addRow,removeRow};
function meta(){
 $('sw-meta').innerHTML=META_FIELDS.map(([key,label])=>{
  const numeric=['shiftMinutes','demand','partsPerUnit','wip'].includes(key),type=numeric?'number':key==='date'?'date':'text';
  return '<label class="sw-field"><span>'+escape(label)+'</span><input data-meta="'+key+'" type="'+type+'" '+(numeric?'min="'+(key==='partsPerUnit'?'1':'0')+'" step="'+(key==='shiftMinutes'?'any':'1')+'"':'maxlength="250"')+' value="'+escape(state.meta[key])+'"></label>';
 }).join('');
 $('sw-meta').querySelectorAll('[data-meta]').forEach(el=>el.addEventListener('change',()=>{const k=el.dataset.meta;update(s=>{s.meta[k]=el.type==='number'?Number(el.value):el.value})}));
 const takt=state.meta.demand>0?state.meta.shiftMinutes*60/state.meta.demand:null;
 $('sw-takt').textContent=takt>0?takt.toFixed(2)+' s / finished unit':'Enter demand and net time';
}
function render(){
 active=route();const selected=forms.find(f=>f[0]===active);
 $('sw-tabs').querySelectorAll('a').forEach(el=>{el.toggleAttribute('aria-current',el.hash==='#'+active);if(el.hash==='#'+active)el.setAttribute('aria-current','page')});
 $('sw-active-title').textContent=selected[2];
 $('sw-example').value=state.example;
 meta();selected[4].render($('sw-form'),ctx);
 $('sw-form').dataset.active=active;
}
function download(data,name,type){const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([data],{type}));a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),4000)}
function metadata(){return [['Field','Value'],...META_FIELDS.map(([key,label])=>[label,state.meta[key]]),['Takt (s per finished unit)',state.meta.demand>0?state.meta.shiftMinutes*60/state.meta.demand:'Not set'],['Status','Editable working example, not an approved procedure'],['Export','Live results snapshot; edit/calculate in web toolkit. Photos included in printable work instructions only.']]}
function exportExcel(all){const selected=all?forms:forms.filter(f=>f[0]===active);const sheets=[['Project',metadata()],...selected.map(f=>[f[2],f[4].sheet(state)])];download(workbook(sheets),all?'Standardized-Work-Toolkit.xlsx':'Standardized-Work-'+active+'.xlsx','application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');message('Excel workbook downloaded.')}
function selectExample(which){if(changed&&!confirm('Replace the current project with this example? Download a backup first to keep your edits.')){$('sw-example').value=state.example;return}state=which==='blank'?blank():example(which);save();render()}
$('sw-example').addEventListener('change',e=>selectExample(e.target.value));
$('sw-reset').addEventListener('click',()=>selectExample(state.example));
$('sw-export').addEventListener('click',()=>exportExcel(false));
$('sw-export-all').addEventListener('click',()=>exportExcel(true));
$('sw-print').addEventListener('click',()=>{document.querySelectorAll('#sw-form input,#sw-form textarea,#sw-meta input').forEach(e=>{e.setAttribute('value',e.value);if(e.tagName==='TEXTAREA')e.textContent=e.value});window.print()});
$('sw-backup').addEventListener('click',()=>download(JSON.stringify(state,null,2),'standardized-work-project.json','application/json'));
$('sw-import').addEventListener('change',async e=>{const f=e.target.files[0];e.target.value='';if(!f)return;if(f.size>24*1024*1024){message('Backup exceeds the 24 MB import limit.');return}try{const next=normalize(JSON.parse(await f.text()));if(changed&&!confirm('Replace the current project with this backup?'))return;state=next;save();render()}catch(err){message('Unable to import: '+err.message)}});
$('sw-up').addEventListener('click',()=>{let idx=Number($('sw-order').value);if(idx>0){update(s=>{[s.rows[idx-1],s.rows[idx]]=[s.rows[idx],s.rows[idx-1]]});setTimeout(()=>$('sw-order').value=String(idx-1),10)}});
$('sw-down').addEventListener('click',()=>{let idx=Number($('sw-order').value);if(idx<state.rows.length-1){update(s=>{[s.rows[idx+1],s.rows[idx]]=[s.rows[idx],s.rows[idx+1]]});setTimeout(()=>$('sw-order').value=String(idx+1),10)}});
function order(){const sel=$('sw-order'),old=Number(sel.value)||0;sel.innerHTML=state.rows.map((r,i)=>'<option value="'+i+'">'+(i+1)+'. '+escape(r.name||'Unnamed step')+'</option>').join('');sel.value=String(Math.min(old,state.rows.length-1))}
const originalRender=render;render=function(){const old=document.activeElement,inside=old&&($('sw-meta').contains(old)||$('sw-form').contains(old)),area=inside?( $('sw-meta').contains(old)?$('sw-meta'):$('sw-form')):null,selector='input,textarea,select,button,[tabindex="0"]',idx=area?[...area.querySelectorAll(selector)].indexOf(old):-1,label=old?.getAttribute('aria-label'),id=old?.id;originalRender();order();if(idx>=0){const next=(id?document.getElementById(id):null)||area.querySelectorAll(selector)[idx];if(next&&(!label||next.getAttribute('aria-label')===label))next.focus({preventScroll:true})}};
window.addEventListener('hashchange',render);
render();if(!storageOK)message('Storage unavailable; download a project backup to save your edits.');else message(changed?'Restored your local project.':'Training example loaded · edit any form to begin.');
