(function(){
  var b=document.getElementById('diag-check'); if(!b) return;
  b.addEventListener('click',function(){
    var qs=[].slice.call(document.querySelectorAll('.ss-diag fieldset')), miss=[], ans=0;
    qs.forEach(function(q,i){
      var c=q.querySelector('input:checked'); if(!c){return;} ans++;
      if(c.value!==q.getAttribute('data-key')) miss.push(q);
    });
    var out=document.getElementById('diag-out'); out.textContent='';
    var p=document.createElement('p');
    if(ans<qs.length){p.textContent='Answer all '+qs.length+' questions first. You have answered '+ans+'.'; out.appendChild(p); return;}
    p.textContent=(qs.length-miss.length)+' of '+qs.length+' correct. Nothing is saved.'; out.appendChild(p);
    if(miss.length){var u=document.createElement('ul'); miss.forEach(function(q){var li=document.createElement('li'),a=document.createElement('a'); a.href=q.getAttribute('data-href'); a.textContent='Revisit: '+q.getAttribute('data-topic'); li.appendChild(a); u.appendChild(li);}); out.appendChild(u);}
    else{var m=document.createElement('p'); m.textContent='You have what the course expects. Start with the first lesson.'; out.appendChild(m);}
  });
})();
