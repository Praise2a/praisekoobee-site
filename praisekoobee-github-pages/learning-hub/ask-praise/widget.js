(function(){
 'use strict';
 const base='/learning-hub/ask-praise/';
 const hostEl=document.querySelector('[data-lean-coach]');
 const standalone=!!hostEl;
 const path=location.pathname;
 // Never change the frozen Takt Time experience or interrupt examinations.
 if(!standalone&&(/^\/lean-games\/takt-time-challenge(?:\/|$)/.test(path)||/(?:\/assessment\/|\/practice-exam\/|\/certificate\/)/.test(path)))return;
 if(window.__pkLeanCoach)return;window.__pkLeanCoach=true;
 const el=(tag,cl,text)=>{const x=document.createElement(tag);if(cl)x.className=cl;if(text!==undefined)x.textContent=text;return x;};
 const createButton=(cl,text)=>{const x=el('button',cl,text);x.type='button';return x;};
 const route=base;
 const options={
  '/':['Which case study covers KPI reporting?', 'How does the Koobee Method work?', 'Which simulator should I try?'],
  '/simulators/':['Which simulator teaches downtime reduction?', 'How can I practice process control?'],
  '/learning-hub/engineering-lab/':['Should I start with MSA or SPC?', 'Which lab teaches experimental design?'],
  '/advisory/':['How do I prioritize improvement projects?', 'How can I sustain gains after handover?']
 }[path] || ['Explain a difficult concept','Help me write a professional email','Help me solve a workplace problem','Which simulator can I use to understand process variation?'];
 // Verified local destinations. Keep the worker's existing published resource
 // paths as an exact allowlist and add the roadmap's source-checked links.
 // The general-purpose model and its messages are not altered by this panel.
 const resourceTitles=Object.freeze({"/lean-sensei/eight-wastes-and-flow/":"The eight wastes and flow, trained and simulated","/lean-sensei/5s-visual-management/":"5S and visual management, assessed, redesigned and sustained","/lean-sensei/standard-work/":"Standard work, measured, documented and improved","/library/templates/standardized-work-toolkit/":"Standardized Work Toolkit","/lean-sensei/line-balancing/":"Line balancing, trained and simulated","/lean-sensei/oee-ooe-and-teep/":"OEE, OOE and TEEP, trained and simulated","/lean-sensei/value-stream-mapping/":"Value stream mapping, drawn, calculated and simulated","/lean-sensei/pull-kanban-and-heijunka/":"Pull, kanban and heijunka, sized, levelled and simulated","/lean-sensei/kaizen-and-sustainment/":"Kaizen events and sustainment, designed, counted and kept","/lean-sensei/jidoka/":"Jidoka, trained and simulated","/lean-sensei/jishuken/":"Jishuken, learning to see, test and teach","/lean-sensei/theory-of-constraints/":"Theory of Constraints, managing the system by its constraint","/lean-sensei/total-productive-maintenance/":"Total Productive Maintenance, equipment that runs when it is needed","/six-sigma-sensei/":"Six Sigma Training Online | Six Sigma Sensei","/lean-games/statistical-engineering-lab/":"Applied Statistics & Analytics Lab","/lean-games/poka-yoke/":"Poka-Yoke: Prevent the Mistake","/lean-games/plant-manager/":"Plant Manager Simulator","/reliabilityworks/":"ReliabilityWorks","/learning-hub/engineering-lab/":"Engineering Lab","/simulators/":"Industrial Simulation Center","/simulators/guides/":"Simulator Help Guides","/library/templates/":"Free Lean Manufacturing Templates | Audit, A3, RCA, Pugh","/library/glossary/":"Lean Glossary","/library/industry-metrics/":"Industry Metrics","/lean-games/spc-lab/":"SPC & Process Capability Lab","/lean-games/spc-lab/help.html":"SPC & Process Capability Lab Helper Guide","/six-sigma-sensei/yellow-belt/":"Six Sigma Yellow Belt","/six-sigma-sensei/yellow-belt/six-sigma-fundamentals/six-sigma-foundations-and-principles/variation-and-the-customer/":"Variation and the customer — Yellow Belt lesson","/learning-hub/#pathways":"Learning pathways","/frameworks/dift-index/":"DIFT Downtime Index","/frameworks/dift-index/#technical-workbench":"DIFT interactive technical workbench","/lean-games/msa-lab/":"Measurement System Analysis Lab","/lean-games/msa-lab/help.html":"Measurement System Analysis Lab Helper Guide","/six-sigma-sensei/yellow-belt/measure-phase/measurement-system-analysis/can-you-trust-the-gauge/":"Can you trust the gauge? — Yellow Belt lesson","/learning-hub/articles/why-strategy-execution-fails/":"Why Strategy Execution Fails Despite Good Planning","/frameworks/g-framework/":"Dual-Funnel Stage-Gate System (G-Framework)","/leadership-case-studies/strategy-deployment/":"Standardizing KPI reporting across eight mills — case study","/lean-sensei/total-productive-maintenance/#/sim":"TPM equipment reliability simulator","/simulators/guides/total-productive-maintenance/":"TPM simulator Helper Guide","/lean-games/reliability-lab/":"Reliability Engineering Lab","/search/":"Search PraiseKoobee.com resources"});
 const explicitSite=/praisekoobee(?:\.com)?|(?:this|your) (?:web)?site|(?:resources|courses|labs|simulators|templates|training) (?:on|from) the (?:web)?site|your (?:courses?|labs?|simulators?|templates?|training|resources?)|learning hub|on-site resources/i;
  function validResource(r){
   if(!r||typeof r.url!=='string'||!Object.prototype.hasOwnProperty.call(resourceTitles,r.url))return false;
   try{return new URL(r.url,location.origin).origin===location.origin;}catch{return false;}
  }
 function siteResources(question,offered){
   const q=String(question||'').toLowerCase().replace(/[–—]/g,'-');
   const discovery=/\b(?:which|where|find|show|recommend|start|begin|learn|study|practice|practise|train|training|simulat(?:or|ion)|course|lab|framework|apply|application|tool|guide|resource)\b/;
   let paths=[];
   if(/\b(?:process variation|process variability|variation in (?:a |the )?process|spc|statistical process control)\b/.test(q)&&discovery.test(q))
     paths=['/lean-games/spc-lab/','/lean-games/spc-lab/help.html','/lean-games/statistical-engineering-lab/','/six-sigma-sensei/yellow-belt/six-sigma-fundamentals/six-sigma-foundations-and-principles/variation-and-the-customer/'];
   else if(/\bsix[ -]?sigma\b/.test(q)&&/\b(?:start|begin|first|new|beginner|learn|training|courses?|pathway|where)\b/.test(q))
     paths=['/six-sigma-sensei/','/six-sigma-sensei/yellow-belt/','/learning-hub/#pathways'];
   else if(/\b(?:downtime|equipment stops?|equipment failures?)\b/.test(q)&&/\b(?:prioriti[sz](?:e|ing|ation)|rank|framework|dift)\b/.test(q))
     paths=['/frameworks/dift-index/','/frameworks/dift-index/#technical-workbench'];
   else if(/\b(?:measurement systems? analysis|msa|gage r\s*&\s*r|gauge r\s*&\s*r)\b/.test(q)&&(discovery.test(q)||/\b(?:how|conduct|perform)\b/.test(q)))
     paths=['/lean-games/msa-lab/','/lean-games/msa-lab/help.html','/six-sigma-sensei/yellow-belt/measure-phase/measurement-system-analysis/can-you-trust-the-gauge/'];
   else if(/\bstrateg(?:y|ic) planning\b/.test(q)&&/\b(?:strategy )?deployment\b/.test(q))
     paths=['/learning-hub/articles/why-strategy-execution-fails/','/frameworks/g-framework/','/leadership-case-studies/strategy-deployment/'];
   else if(/\b(?:preventive|preventative|planned) maintenance\b/.test(q)&&/\b(?:apply|application|practise|practice|learn|simulator|lab|where|how)\b/.test(q))
     paths=['/lean-sensei/total-productive-maintenance/#/sim','/simulators/guides/total-productive-maintenance/','/lean-games/reliability-lab/','/reliabilityworks/'];
   else if(explicitSite.test(q)){
     // Only explicit site discovery may use pre-existing known worker links.
     paths=Array.isArray(offered)?offered.filter(validResource).map(r=>r.url):[];
     if(!paths.length)paths=['/search/'];
   }
   return [...new Set(paths)].slice(0,4).map(url=>({url,title:resourceTitles[url]}));
 }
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
        if(id==='dd-hub')a.append(el('b',null,'Ask Praise'));else a.append('Ask Praise');
        a.append(el('small',null,'Open-ended conversational learning coach'));anchor.after(a);
      }
    }
    document.querySelectorAll('[data-lean-coach-feature]').forEach(x=>x.hidden=false);
  }
  if(!document.querySelector('link[data-lean-coach-style]')){
   const style=el('link');style.rel='stylesheet';style.href=route+'coach.css?v=transform-r6';style.dataset.leanCoachStyle='1';document.head.append(style);
  }
  const wrap=el('div','pk-coach'+(standalone?' pk-coach-standalone':''));wrap.dataset.leanCoachRoot='1';
  const panel=el('section','pk-coach-panel');panel.id='pk-coach-panel';panel.setAttribute('aria-label','Ask Praise AI chat');panel.hidden=!standalone;
  const launcher=createButton('pk-coach-launch');const launcherIcon=el('span','pk-coach-launch-icon','✦');launcherIcon.setAttribute('aria-hidden','true');launcher.append(launcherIcon,el('span','pk-coach-launch-label','Ask Praise'));launcher.setAttribute('aria-label','Ask Praise');launcher.title='Ask Praise';launcher.setAttribute('aria-expanded','false');launcher.setAttribute('aria-controls',panel.id);
  const top=el('div','pk-coach-top');const titleBlock=el('div');titleBlock.append(el('div','pk-coach-eyebrow','PRAISE KOOBEE · AI ASSISTANT'),el('strong','pk-coach-title','Ask Praise'));
  const state=el('span','pk-coach-state',ready?'AI assistant · not Praise personally':'Activation pending');titleBlock.append(state);top.append(titleBlock);
  const controls=el('div','pk-coach-controls');const clear=createButton('pk-coach-quiet','New chat');clear.title='Clear this conversation';controls.append(clear);
  const close=createButton('pk-coach-close','×');close.setAttribute('aria-label','Close chat');if(!standalone)controls.append(close);top.append(controls);
  const log=el('div','pk-coach-log');log.setAttribute('role','log');log.setAttribute('aria-live','polite');log.setAttribute('aria-relevant','additions text');
  const intro=el('div','pk-coach-intro');intro.append(el('div','pk-coach-mark','✦'),el('strong',null,'What would you like to explore?'),el('p',null,'Ask anything — everyday questions, ideas, writing, learning, problem-solving, engineering or Lean. Follow up naturally.'));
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
  function addMessage(m){
   const bubble=el('article','pk-coach-msg pk-coach-'+m.role);bubble.append(el('span','pk-coach-speaker',m.role==='user'?'You':'Ask Praise AI'));
   const body=el('div','pk-coach-body');formatText(m.content,body);bubble.append(body);
   if(m.role==='assistant'&&Array.isArray(m.resources)){
    const refs=m.resources.filter(validResource).slice(0,4);if(refs.length){const links=el('div','pk-coach-links');links.append(el('strong',null,'Related resources on this site'),el('span','pk-coach-link-note','Optional learning links, selected separately from the AI answer.'));for(const r of refs){const a=el('a',null,resourceTitles[r.url]);a.href=r.url;a.target='_blank';a.rel='noopener';links.append(a)}bubble.append(links)}
   }
   if(m.role==='assistant'){const copy=createButton('pk-coach-copy','Copy answer');copy.addEventListener('click',async()=>{try{await navigator.clipboard.writeText(m.content);copy.textContent='Copied';}catch{copy.textContent='Copy unavailable';}});bubble.append(copy)}
   log.append(bubble);
  }
  function render(){log.replaceChildren();if(!ready)log.append(el('div','pk-coach-notice','AI hosting has not been activated. This interface is a preview, and no questions are sent.'));if(!messages.length)log.append(intro);else messages.forEach(addMessage);log.scrollTop=messages.length?log.scrollHeight:0;}
  function update(){send.disabled=!ready||busy;input.disabled=!ready||busy;clear.disabled=busy;panel.setAttribute('aria-busy',String(busy));}
  // Use the stationary wrapper as the reference so moving the button cannot
  // cause repeated collisions. Leave the chat panel in its normal position.
  const areas = standalone ? [] : document.querySelectorAll('.pk-fwrap,.sim-filter-query,.sim-filter-actions,.lab-mode,.eng-controls input,.eng-controls select,.demo-strip');
  function positionLauncher(){
    if (!areas.length || launcher.hidden) return;
    const anchor = wrap.getBoundingClientRect();
    let shift = 0;
    const boxes = Array.from(areas, area=>area.getBoundingClientRect())
      .filter(box=>box.width && box.right+8>anchor.left && box.left<anchor.right+8)
      .sort((a,b)=>b.bottom-a.bottom);
    for(const box of boxes){
      if(box.bottom+8>anchor.top+shift && box.top-8<anchor.bottom+shift){
        const above = box.top-anchor.bottom-10;
        if(anchor.top+above>72) shift=above;
      }
    }
    launcher.style.transform = shift ? 'translateY('+shift+'px)' : '';
  }
  if (areas.length) {
    let pending = false;
    function schedule(){
      if (pending) return;
      pending = true;
      requestAnimationFrame(()=>{pending=false;positionLauncher();});
    }
    window.addEventListener('scroll',schedule,{passive:true});
    window.addEventListener('resize',schedule);
    if ('ResizeObserver' in window) {
      const observer = new ResizeObserver(schedule);
      areas.forEach(area=>observer.observe(area));
      observer.observe(document.body);
    }
    schedule();
  }
  function show(){panel.hidden=false;launcher.hidden=true;launcher.setAttribute('aria-expanded','true');if(ready)input.focus();else close.focus();}
  function hide(){panel.hidden=true;launcher.hidden=false;positionLauncher();launcher.setAttribute('aria-expanded','false');launcher.focus();}
  if(!standalone){launcher.addEventListener('click',show);close.addEventListener('click',hide);document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!panel.hidden&&wrap.contains(document.activeElement)){e.stopPropagation();hide();}});}
  clear.addEventListener('click',()=>{if(busy)return;messages=[];input.value='';lastRequest=null;save();status.textContent='New chat started.';render();if(ready)input.focus();});
  function error(msg){status.replaceChildren(el('span',null,msg));}
  const errors={rate_limit:'The chat has reached its usage limit. Please try again later.',unavailable:'The AI service is not available right now. Please try later.',model_unavailable:'The AI model could not complete this answer. Please retry.',invalid_messages:'This conversation is too long. Start a new chat and try again.',too_large:'Your message is too large. Please shorten it.'};
  function context(q){
   const all=[...messages.filter(m=>m.role==='user'||m.role==='assistant'),{role:'user',content:q}];
   while(all.length>11||all.reduce((n,m)=>n+m.content.length,0)>12000){all.splice(0,2);}
   return all.map(({role,content})=>({role,content}));
  }
  async function submit(q){
   if(busy||!ready||!api||!q.trim()||q.length>2500)return;
   const sent=context(q);lastRequest=q;messages.push({role:'user',content:q});input.value='';busy=true;render();update();status.textContent='Ask Praise is preparing your answer…';
   controller=new AbortController();const timeout=setTimeout(()=>controller.abort(),55000);
   try{
    const r=await fetch(api+'/chat',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({messages:sent}),signal:controller.signal,credentials:'omit',cache:'no-store'});
    let b;try{b=await r.json()}catch{throw Error('unavailable')}
    if(!r.ok||typeof b.answer!=='string'||!b.answer.trim())throw Error(b.error||'unavailable');
    messages.push({role:'assistant',content:b.answer.slice(0,6500),resources:siteResources(q,b.resources)});messages=messages.slice(-12);save();status.textContent='';lastRequest=null;
   }catch(e){
    messages.pop();input.value=lastRequest||q;error(errors[e.message]||'Unable to connect to the AI service. Check your connection and try again.');
   }finally{clearTimeout(timeout);busy=false;render();update();if(!panel.hidden)input.focus();}
  }
  footer.addEventListener('submit',e=>{e.preventDefault();submit(input.value.trim());});
  input.addEventListener('keydown',e=>{if(e.key==='Enter'&&!e.shiftKey&&!e.isComposing){e.preventDefault();footer.requestSubmit();}});
  // Fullscreen/expanded simulator controls have priority. Do not insert into main content flow.
  function fullscreen(){
   if(standalone)return;
   const active=/^\/lean-games\/[^/]+(?:\/|$)/.test(path)||/^\/reliabilityworks(?:\/|$)/.test(path)||document.fullscreenElement||document.webkitFullscreenElement||/(?:^#\/)(?:sim|exam|assessment|quiz)(?:\/|$)/i.test(location.hash);
   wrap.hidden=!!active;
   if(active&&!panel.hidden){panel.hidden=true;launcher.hidden=false;positionLauncher();launcher.setAttribute('aria-expanded','false');}
  }
  document.addEventListener('fullscreenchange',fullscreen);document.addEventListener('webkitfullscreenchange',fullscreen);window.addEventListener('hashchange',fullscreen);
  render();update();fullscreen();
 }
 // Load only once, with an honest preview if unconfigured or offline.
 if(!standalone&&window.__pkLeanCoachConfig)attach(window.__pkLeanCoachConfig);
 else fetch(route+'host.json?v=1',{cache:'no-store',credentials:'same-origin'}).then(r=>r.ok?r.json():null).then(attach).catch(()=>attach(null));
})();
