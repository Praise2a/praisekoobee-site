/* Follow the viewport until the reader chooses a disclosure state. */
(function(){
 'use strict';
 const group=document.querySelector('.pk-fw-support-details');
 if(!group)return;
 const narrow=matchMedia('(max-width:700px)');
 let chosen=false;
 function sync(){
   let target=null;
   try{target=document.getElementById(decodeURIComponent(location.hash.slice(1)))}catch{}
   if(target && group.contains(target)){
     group.open=true;
   }else if(!chosen && !group.contains(document.activeElement)){
     group.open=!narrow.matches;
   }
 }
 group.querySelector('summary').addEventListener('click',()=>{chosen=true});
 narrow.addEventListener('change',sync);
 window.addEventListener('hashchange',sync);
 sync();
})();
