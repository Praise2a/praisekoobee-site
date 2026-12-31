// Illustrative eight-hour shift. Changeover stays inside planned production time.
(()=>{
 const panel=document.getElementById('shift-preview');
 if(!panel)return;
 const range=panel.querySelector('input'), result=panel.querySelector('output');
 function update(){
  const minutes=range.valueAsNumber, running=480-minutes;
  const good=running*2*.95, extra=good-798;
  range.setAttribute('aria-valuetext',minutes+' minutes');
  panel.querySelector('[data-minutes]').textContent=minutes+' min';
  panel.querySelector('[data-runtime]').textContent=running+' min running';
  panel.style.setProperty('--run',running/480*100+'%');
  result.querySelector('[data-good]').textContent=good;
  result.querySelector('[data-oee]').textContent=(good/960*100).toFixed(1)+'%';
  result.querySelector('[data-gain]').textContent=extra===0?'Baseline shift':Math.abs(extra)+(extra>0?' more':' fewer')+' good tubes per shift';
 }
 range.addEventListener('input',update);
 panel.querySelector('button').addEventListener('click',()=>{range.value='60';update()});
 update();
 panel.hidden=false;
})();
