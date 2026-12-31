/* Lean Sensei catalog: reads only the existing browser-native course saves.
   All course gates and assessment/capstone behavior remain native. */
import {leanShape,at} from '/dashboard/model.mjs';
const own=(o,k)=>Object.hasOwn(o,k)?o[k]:undefined;
const cards=[...document.querySelectorAll('.pk-training-card[data-course-id]')];
function unavailable(card){
 card.querySelector('[data-lean-progress]').textContent='Progress unavailable; open the course to check your saved work.';
}
try {
 const response=await fetch('/dashboard/curriculum.json',{cache:'no-cache'});
 if(!response.ok) throw Error('Curriculum unavailable');
 const data=await response.json();
 if(data.schemaVersion!==1||!Array.isArray(data.lean)) throw Error('Unsupported curriculum');
 for(const card of cards){
  const course=data.lean.find(c=>c.id===card.dataset.courseId);
  try {
   if(!course||!course.lessons.length) throw Error('Course unavailable');
   const raw=localStorage.getItem(course.key);
   if(raw&&raw.length>2000000) throw Error('Large saved record');
   const value=raw===null?{lessons:{},levels:{},capstone:null,activities:{},practice:{},mastery:{}}:JSON.parse(raw);
   if(raw!==null&&!leanShape(value)) throw Error('Unrecognized save');
   const done=course.lessons.filter(l=>at(own(value.lessons,l.id))).length;
   const passed=Array.from({length:course.levels},(_,i)=>i+1).filter(i=>own(value.levels,String(i))?.passed===true);
   const cap=!!value.capstone?.passed;
   const started=done>0||Object.keys(value.levels).length>0||Object.keys(value.activities).length>0||Object.keys(value.practice).length>0||!!value.capstone;
   const display=card.querySelector('[data-lean-progress]');
   display.textContent=done+' of '+course.lessons.length+' lessons completed · '+passed.length+' of '+course.levels+' assessments passed'+(cap?' · Capstone passed':'');
   const meter=card.querySelector('[data-lean-meter]');
   meter.max=course.lessons.length;meter.value=done;meter.hidden=false;
   const label=card.querySelector('[data-lean-go]'),go=label.closest('a');
   // Use the native course landing page for all resume actions; it owns access
   // to gated levels, assessments and saved work. Never bypass a native gate.
   const state=done===course.lessons.length&&passed.length===course.levels&&cap?'Review course':started?'Resume course':'Start course';
   label.textContent=state;
   go.setAttribute('aria-label',state+': '+card.querySelector('h3').textContent.trim());
  } catch { unavailable(card); }
 }
} catch { cards.forEach(unavailable); }
