// Direct study links open the new disclosure. Existing guide chapters and application data are untouched.
(() => {
 const brief=document.getElementById('study-brief'),detail=brief?.querySelector('details');
 if(!brief||!detail)return;
 const openTarget=()=>{if(location.hash==='#study-brief'||location.hash==='#study-brief-title'){detail.open=true;requestAnimationFrame(()=>brief.scrollIntoView({block:'start'}))}};
 window.addEventListener('hashchange',openTarget);openTarget();
 let wasOpen=false;
 window.addEventListener('beforeprint',()=>{wasOpen=detail.open;detail.open=true});
 window.addEventListener('afterprint',()=>{detail.open=wasOpen});
})();
