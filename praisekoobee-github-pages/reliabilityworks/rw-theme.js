// Use the same theme preference as the Praise Koobee site, before the first paint.
(function(){
 'use strict';
 const root=document.documentElement,key='pk-theme';
 function current(){return root.getAttribute('data-rw-theme')==='dark'?'dark':'light'}
 function apply(theme){
  if(theme==='light')root.setAttribute('data-theme','light');else root.removeAttribute('data-theme');
  root.setAttribute('data-rw-theme',theme);
  const meta=document.querySelector('meta[name="theme-color"]');
  if(meta)meta.content=theme==='light'?'#f5f8fa':'#161513';
  const b=document.getElementById('rwThemeToggle');
  if(b){b.setAttribute('aria-pressed',String(theme==='light'));b.setAttribute('aria-label',theme==='light'?'Switch to dark background':'Switch to light background');b.textContent=theme==='light'?'Dark background':'Light background'}
  try{window.dispatchEvent(new Event('pk-themechange'))}catch(_){}
 }
 let theme='light'; // light is the starting look; a saved choice (the toggle or the site) wins
 try{
  const requested=new URLSearchParams(location.search).get('theme'),saved=localStorage.getItem(key);
  theme=requested==='light'||requested==='dark'?requested:saved==='dark'?'dark':'light';
  if(requested==='light'||requested==='dark')localStorage.setItem(key,theme)
 }catch(_){}
 apply(theme);
 function ready(){
  const b=document.getElementById('rwThemeToggle');
  if(b)b.addEventListener('click',()=>{const next=current()==='light'?'dark':'light';try{localStorage.setItem(key,next);const clean=new URL(location.href);if(clean.searchParams.has('theme')){clean.searchParams.delete('theme');history.replaceState(history.state,'',clean.href)}}catch(_){}apply(next)});
  // Stay aligned if the site theme changes in another tab.
  window.addEventListener('storage',e=>{if(e.key===key)apply(e.newValue==='light'?'light':'dark')});
  apply(current());
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',ready,{once:true});else ready();
})();
