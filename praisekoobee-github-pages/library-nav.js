/* Library menu: caret opens the dropdown for touch and keyboard; hover is handled by the site CSS. */
(function(){
  var li=document.querySelector('.nav li.has-lib'); if(!li) return;
  var caret=li.querySelector('.caret');
  function set(o){ li.classList.toggle('open',o); caret.setAttribute('aria-expanded',String(o)); }
  caret.addEventListener('click',function(e){ e.stopPropagation(); set(!li.classList.contains('open')); });
  document.addEventListener('click',function(e){ if(!li.contains(e.target)) set(false); });
  document.addEventListener('keydown',function(e){ if(e.key==='Escape'&&li.classList.contains('open')){ set(false); caret.focus(); } });
})();
