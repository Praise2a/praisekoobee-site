/* Preselect an appropriate advisory area only after a visitor chooses an
   explicit service link or opens a supported ?area= URL. Never submit,
   store, or transmit data outside the existing contact workflow. */
(function(){
 'use strict';
 const form=document.getElementById('enquireform'), area=document.getElementById('eq-area');
 if(!form||!area)return;
 if(document.getElementById('contact-form'))document.querySelectorAll('a[data-contact]').forEach(a=>a.href='#contact-form');
 const bySlug=new Map([
  ['strategy-planning','Strategy Planning'],['strategy-deployment','Strategy Deployment'],
  ['strategy-execution','Strategy Execution'],['operational-performance','Operational Performance'],
  ['continuous-improvement','Continuous Improvement'],['performance-measurement','Performance Measurement'],
  ['maintenance-reliability','Maintenance and Reliability'],['training-capability-development','Training and Capability Development'],
  ['general-inquiry','General Enquiry'],
  ['Learning and Professional Development','Training and Capability Development'],
  ['Strategy and Operational Excellence','Strategy Execution'],
  ['Advisory Services','General Enquiry']
 ]);
 function select(value){
  const normalized=bySlug.get(value)||value;
  if(!normalized||![...area.options].some(o=>o.value===normalized))return false;
  area.value=normalized;area.dispatchEvent(new Event('change',{bubbles:true}));return true;
 }
 const requested=new URLSearchParams(location.search).get('area');
 if(requested)select(requested);
 document.addEventListener('click',function(e){
  const link=e.target.closest('a[data-inquiry-area]');
  if(!link)return;
  const dest=new URL(link.href,location.href);
  if(dest.origin===location.origin&&dest.pathname.replace(/index\.html$/,'')===location.pathname.replace(/index\.html$/,''))select(link.dataset.inquiryArea);
 });
})();
