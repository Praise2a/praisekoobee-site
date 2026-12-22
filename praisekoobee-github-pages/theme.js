(function(){
  var KEY='pk-theme',root=document.documentElement;
  function get(){try{return localStorage.getItem(KEY)}catch(e){return null}}
  function cur(){return root.getAttribute('data-theme')==='light'?'light':'dark'}
  function apply(t){
    if(t==='light')root.setAttribute('data-theme','light');else root.removeAttribute('data-theme');
    var m=document.querySelector('meta[name="theme-color"]');if(m)m.setAttribute('content',t==='light'?'#F2EDE6':'#131110');
    var btns=document.querySelectorAll('.themetoggle');
    for(var i=0;i<btns.length;i++){btns[i].setAttribute('aria-pressed',t==='light'?'true':'false');
      btns[i].setAttribute('aria-label',t==='light'?'Switch to dark background':'Switch to light background');
      var s=btns[i].querySelector('.tl');if(s)s.textContent=t==='light'?'Dark background':'Light background';}
    try{window.dispatchEvent(new Event('pk-themechange'))}catch(e){}
  }
  var ICON='<svg class="moon" viewBox="0 0 24 24" aria-hidden="true"><path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z"/></svg><svg class="sun" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>';
  function mk(label){var b=document.createElement('button');b.type='button';b.className='themetoggle';b.innerHTML=ICON+(label?'<span class="tl"></span>':'');
    b.addEventListener('click',function(){var n=cur()==='light'?'dark':'light';try{localStorage.setItem(KEY,n)}catch(e){}apply(n)});return b}
  function init(){
    var nt=document.getElementById('navtoggle');
    if(nt&&nt.parentNode)nt.parentNode.insertBefore(mk(false),nt);
    var inner=document.querySelector('#menu .inner');if(inner)inner.appendChild(mk(true));
    apply(cur());
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();
