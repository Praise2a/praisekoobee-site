/* On a phone, keep the first four frameworks in the initial view. Both
   groups stay in the document and the second is one native disclosure away.
   Deep links into Supporting Frameworks always open the group. */
(function(){
 'use strict';
 const group=document.querySelector('.pk-fw-support-details');if(!group)return;
 const openHash=()=>{const id=location.hash.slice(1);const target=id&&document.getElementById(id);if(target&&group.contains(target))group.open=true;};
 if(matchMedia('(max-width:700px)').matches&&!location.hash)group.open=false;
 openHash();window.addEventListener('hashchange',openHash);
})();
