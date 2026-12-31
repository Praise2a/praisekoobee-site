(function(){
 'use strict';
 const base='/learning-hub/ask-lean-sensei/';
 const hostEl=document.querySelector('[data-lean-coach]');
 const standalone=!!hostEl;
 const path=location.pathname;
 // Never change the frozen Takt Time experience or interrupt examinations.
 if(!standalone&&(/^\/lean-games\/takt-time-challenge(?:\/|$)/.test(path)||/(?:\/assessment\/|\/practice-exam\/|\/certificate\/)/.test(path)))return;
 if(window.__pkLeanCoach)return;window.__pkLeanCoach=true;
 const el=(tag,cl,text)=>{const x=document.createElement(tag);if(cl)x.className=cl;if(text!==undefined)x.textContent=text;return x;};
 const createButton=(cl,text)=>{const x=el('button',cl,text);x.type='button';return x;};
 const route=base;
 const options=['Explain OEE with an example','How can I reduce changeover time?','Help me solve a workplace problem','Teach me something new'];
 const key='pk.leanCoach.session.v1';
 let messages=[],busy=false,api=null,ready=false,lastRequest=null,controller=null;
 function load(){try{const x=JSON.parse(sessionStorage.getItem(key)||'[]');if(Array.isArray(x)&&x.length<=12&&x.every((m,i)=>m&&m.role===(i%2?'assistant':'user')&&typeof m.content==='string'&&m.content.length<=6500))messages=x.slice(0,12);}catch{}}
 function save(){try{sessionStorage.setItem(key,JSON.stringify(messages.slice(-12)));}catch{}}
 load();
 function attach(config){
  // The production URL must be HTTPS and provisioned by the site owner. No arbitrary query overrides.
  if(config?.status==='active'&&typeof config.url==='string'){
   try{const u=new URL(config.url);if(u.protocol==='https:'&&!u.username&&!u.password&&!u.search&&!u.hash){api=u.href.replace(/\/$/,'');ready=true;}}catch{}
  }
  // Do not advertise a broken public floating chat before the service is activated.
  if(!standalone&&!ready)return;
  if(ready){
    for(const id of ['dd-hub','m-hub']){
      const menu=document.getElementById(id),anchor=menu?.querySelector('a[href="/lean-sensei/"]');
      if(anchor&&!menu.querySelector('a[href="'+route+'"]')){
        const a=el('a');a.href=route;
        if(id==='dd-hub')a.append(el('b',null,'Ask Lean Sensei AI'));else a.append('Ask Lean Sensei AI');
        a.append(el('small',null,'Open-ended conversational learning coach'));anchor.after(a);
      }
    }
    document.querySelectorAll('[data-lean-coach-feature]').forEach(x=>x.hidden=false);
  }
  if(!document.querySelector('link[data-lean-coach-style]')){
   const style=el('link');style.rel='stylesheet';style.href=route+'coach.css?v=1';style.dataset.leanCoachStyle='1';document.head.append(style);
  }
  const wrap=el('div','pk-coach'+(standalone?' pk-coach-standalone':''));wrap.dataset.leanCoachRoot='1';
  const panel=el('section','pk-coach-panel');panel.id='pk-coach-panel';panel.setAttribute('aria-label','Lean Sensei AI chat');panel.hidden=!standalone;
  const launcher=createButton('pk-coach-launch','✦  Ask Lean Sensei');launcher.setAttribute('aria-expanded','false');launcher.setAttribute('aria-controls',panel.id);
  const top=el('div','pk-coach-top');const titleBlock=el('div');titleBlock.append(el('div','pk-coach-eyebrow','PRAISE KOOBEE · AI COACH'),el('strong','pk-coach-title','Ask Lean Sensei'));
  const state=el('span','pk-coach-state',ready?'AI conversation':'Activation pending');titleBlock.append(state);top.append(titleBlock);
  const controls=el('div','pk-coach-controls');const clear=createButton('pk-coach-quiet','New chat');clear.title='Clear this conversation';controls.append(clear);
  const close=createButton('pk-coach-close','×');close.setAttribute('aria-label','Close chat');if(!standalone)controls.append(close);top.append(controls);
  const log=el('div','pk-coach-log');log.setAttribute('role','log');log.setAttribute('aria-live','polite');log.setAttribute('aria-relevant','additions text');
  const intro=el('div','pk-coach-intro');intro.append(el('div','pk-coach-mark','✦'),el('strong',null,'What would you like to explore?'),el('p',null,'Ask anything. Get practical help with Lean, Six Sigma, engineering, leadership or other topics, and follow up naturally.'));
  const chips=el('div','pk-coach-chips');for(const q of options){const c=createButton('pk-coach-chip',q);c.disabled=!ready;c.addEventListener('click',()=>{input.value=q;input.focus();});chips.append(c)}intro.append(chips);
  const status=el('div','pk-coach-status');status.setAttribute('role','status');
  const footer=el('form','pk-coach-form');const field=el('label','pk-coach-sr','Your message');field.htmlFor='pk-coach-input';
  const input=el('textarea','pk-coach-input');input.id=field.htmlFor;input.rows=2;input.maxLength=2500;input.placeholder=ready?'Ask a question…':'AI service is not active yet';input.disabled=!ready;
  const send=createButton('pk-coach-send','Send ↗');send.type='submit';send.disabled=!ready;
  const composer=el('div','pk-coach-composer');composer.append(field,input,send);
  const privacy=el('p','pk-coach-disclaimer','AI can make mistakes. Do not share personal, confidential or proprietary information. Messages are sent to the AI service when you submit.');
  const detail=el('a','pk-coach-detail','Help & privacy');detail.href=route+'#help';privacy.append(' ',detail);
  footer.append(composer,privacy);
  if(!ready){const note=el('div','pk-coach-notice','The chat interface is ready. AI hosting has not yet been activated; no messages can be sent.');log.append(note);}
  panel.append(top,log,status,footer);
  if(!standalone)wrap.append(launcher);wrap.append(panel);(hostEl||document.body).append(wrap);
  function formatText(content,container){
   // Text nodes only. Model content cannot inject HTML or executable links.
   for(const para of content.split(/\n{2,}/)){const p=el('p');p.textContent=para;container.append(p)}
  }
  function validResource(r){
   if(!r||typeof r.title!=='string'||typeof r.url!=='string'||!r.url.startsWith('/')||r.url.startsWith('//')||r.url.includes('\\'))return false;
   try{return new URL(r.url,location.origin).origin===location.origin;}catch{return false;}
  }
  function addMessage(m){
   const bubble=el('article','pk-coach-msg pk-coach-'+m.role);bubble.append(el('span','pk-coach-speaker',m.role==='user'?'You':'Lean Sensei AI'));
   const body=el('div','pk-coach-body');formatText(m.content,body);bubble.append(body);
   if(m.role==='assistant'&&Array.isArray(m.resources)){
    const refs=m.resources.filter(validResource).slice(0,4);if(refs.length){const links=el('div','pk-coach-links');links.append(el('strong',null,'Related resources on this site'));for(const r of refs){const a=el('a',null,r.title);a.href=r.url;a.target='_blank';a.rel='noopener';links.append(a)}bubble.append(links)}
   }
   if(m.role==='assistant'){const copy=createButton('pk-coach-copy','Copy answer');copy.addEventListener('click',async()=>{try{await navigator.clipboard.writeText(m.content);copy.textContent='Copied';}catch{copy.textContent='Copy unavailable';}});bubble.append(copy)}
   log.append(bubble);
  }
  function render(){log.replaceChildren();if(!ready)log.append(el('div','pk-coach-notice','AI hosting has not been activated. This interface is a preview, and no questions are sent.'));if(!messages.length)log.append(intro);else messages.forEach(addMessage);log.scrollTop=messages.length?log.scrollHeight:0;}
  function update(){send.disabled=!ready||busy;input.disabled=!ready||busy;clear.disabled=busy;panel.setAttribute('aria-busy',String(busy));}
  function show(){panel.hidden=false;launcher.hidden=true;launcher.setAttribute('aria-expanded','true');if(ready)input.focus();else close.focus();}
  function hide(){panel.hidden=true;launcher.hidden=false;launcher.setAttribute('aria-expanded','false');launcher.focus();}
  if(!standalone){launcher.addEventListener('click',show);close.addEventListener('click',hide);document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!panel.hidden&&wrap.contains(document.activeElement)){e.stopPropagation();hide();}});}
  clear.addEventListener('click',()=>{if(messages.length&&!confirm('Start a new chat? This clears the current conversation in this tab.'))return;messages=[];input.value='';lastRequest=null;save();status.replaceChildren();render();if(ready)input.focus();});
  function error(msg){status.replaceChildren(el('span',null,msg));}
  const errors={rate_limit:'The chat has reached its usage limit. Please try again later.',unavailable:'The AI service is not available right now. Please try later.',model_unavailable:'The AI model could not complete this answer. Please retry.',invalid_messages:'This conversation is too long. Start a new chat and try again.',too_large:'Your message is too large. Please shorten it.'};
  function context(q){
   const all=[...messages.filter(m=>m.role==='user'||m.role==='assistant'),{role:'user',content:q}];
   while(all.length>11||all.reduce((n,m)=>n+m.content.length,0)>12000){all.splice(0,2);}
   return all.map(({role,content})=>({role,content}));
  }
  async function submit(q){
   if(busy||!ready||!api||!q.trim()||q.length>2500)return;
   const sent=context(q);lastRequest=q;messages.push({role:'user',content:q});input.value='';busy=true;render();update();status.textContent='Lean Sensei is preparing your answer…';
   controller=new AbortController();const timeout=setTimeout(()=>controller.abort(),55000);
   try{
    const r=await fetch(api+'/chat',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({messages:sent}),signal:controller.signal,credentials:'omit',cache:'no-store'});
    let b;try{b=await r.json()}catch{throw Error('unavailable')}
    if(!r.ok||typeof b.answer!=='string'||!b.answer.trim())throw Error(b.error||'unavailable');
    messages.push({role:'assistant',content:b.answer.slice(0,6500),resources:Array.isArray(b.resources)?b.resources.filter(validResource).slice(0,4):[]});messages=messages.slice(-12);save();status.textContent='';lastRequest=null;
   }catch(e){
    messages.pop();input.value=lastRequest||q;error(errors[e.message]||'Unable to connect to the AI service. Check your connection and try again.');
   }finally{clearTimeout(timeout);busy=false;render();update();if(!panel.hidden)input.focus();}
  }
  footer.addEventListener('submit',e=>{e.preventDefault();submit(input.value.trim());});
  input.addEventListener('keydown',e=>{if(e.key==='Enter'&&!e.shiftKey&&!e.isComposing){e.preventDefault();footer.requestSubmit();}});
  // Fullscreen/expanded simulator controls have priority. Do not insert into main content flow.
  function fullscreen(){
   if(standalone)return;
   const active=document.fullscreenElement||document.webkitFullscreenElement||/(?:^#\/)(?:sim|exam|assessment|quiz)(?:\/|$)/i.test(location.hash);
   wrap.hidden=!!active;
   if(active&&!panel.hidden){panel.hidden=true;launcher.hidden=false;launcher.setAttribute('aria-expanded','false');}
  }
  document.addEventListener('fullscreenchange',fullscreen);document.addEventListener('webkitfullscreenchange',fullscreen);window.addEventListener('hashchange',fullscreen);
  render();update();fullscreen();
 }
 // Load only once, with an honest preview if unconfigured or offline.
 if(!standalone&&window.__pkLeanCoachConfig)attach(window.__pkLeanCoachConfig);
 else fetch(route+'host.json?v=1',{cache:'no-store',credentials:'same-origin'}).then(r=>r.ok?r.json():null).then(attach).catch(()=>attach(null));
})();
