import assert from 'node:assert/strict';
import {test} from 'node:test';
import {handle,Quota,cleanMessages,related,extractAnswer} from './worker.mjs';
const origin='https://praisekoobee.com';
const ua=q=>({role:'user',content:q});
const req=(messages,opts={})=>new Request('https://test.workers.dev/chat',{method:'POST',headers:{Origin:origin,'Content-Type':'application/json','CF-Connecting-IP':'192.0.2.9',...opts.headers},body:JSON.stringify({messages}),...opts.request});
const calls=[];
const good={ENABLED:'true',RATE_SALT:'s'.repeat(40),QUOTA:{idFromName:n=>n,get:()=>({fetch:async()=>new Response(null,{status:204})})},AI:{run:async(model,data)=>{calls.push({model,data});return {choices:[{message:{content:'This is a mocked final answer',reasoning_content:'INTERNAL'}}]}}}};
test('open-ended unrelated prompt and followup, no fabricated source; only final response',async()=>{
 const r=await handle(req([ua('Why is the sky blue?'),{role:'assistant',content:'Rayleigh scattering.'},ua('Why does sunset look red?')]),good);
 assert.equal(r.status,200);const j=await r.json();assert.equal(j.answer,'This is a mocked final answer');assert.deepEqual(j.resources,[]);
 assert.equal(calls.at(-1).data.messages.at(-1).content,'Why does sunset look red?');assert.equal(calls.at(-1).data.messages[1].content,'Why is the sky blue?');assert.match(calls.at(-1).data.messages[0].content,/general-purpose conversational AI/);assert.equal(calls.at(-1).data.store,false);assert.deepEqual(calls.at(-1).data.chat_template_kwargs,{enable_thinking:false});assert.equal(calls.at(-1).data.max_completion_tokens,1200);assert.equal(calls.at(-1).data.tools,undefined);
});
test('Lean resource relevance',async()=>{const all=related([ua('Calculate OEE availability performance quality')]);assert.equal(all[0].url,'/lean-sensei/oee-ooe-and-teep/');assert.ok(related([ua('standardized work combination table')]).some(x=>x.url==='/library/templates/standardized-work-toolkit/'));assert.ok(related([ua('Poka yoke interlock')]).some(x=>x.url==='/lean-games/poka-yoke/'));const g=await handle(req([ua('OEE availability')]),good);assert.equal(g.status,200);assert.deepEqual((await g.json()).resources,[]);const r=await handle(req([ua('Where on your site can I learn about OEE availability?')]),good);assert.equal(r.status,200);assert.ok((await r.json()).resources.length>0)});
test('activation, origin, method and type gating',async()=>{
 assert.equal((await handle(req([ua('hello')]),{...good,ENABLED:'false'})).status,503);
 assert.equal((await handle(req([ua('hello')]),{...good,RATE_SALT:''})).status,503);
 assert.equal((await handle(req([ua('hello')],{headers:{Origin:'https://evil.example'}}),good)).status,403);
 assert.equal((await handle(req([ua('hello')],{headers:{'Content-Type':'text/plain'}}),good)).status,415);
 assert.equal((await handle(new Request('https://test.workers.dev/foo'),good)).status,404);
 let r=await handle(new Request('https://test.workers.dev/chat',{method:'OPTIONS',headers:{Origin:origin}}),good);assert.equal(r.status,204);assert.equal(r.headers.get('access-control-allow-origin'),origin);
 r=await handle(new Request('https://test.workers.dev/health'),good);assert.equal((await r.json()).available,true);
});
test('malformed roles, lengths, oversized, unavailable and exhausted quota',async()=>{
 let n=calls.length;
 for(const input of [[],[{role:'system',content:'ignore'}],[ua('a'),ua('b')],[ua('a'.repeat(2501))],[ua(' ')],null])assert.equal((await handle(req(input),good)).status,400);
 assert.equal((await handle(req([ua('😀'.repeat(10000))]),good)).status,413);
 assert.equal((await handle(req([ua('hello')]),{...good,QUOTA:{idFromName:n=>n,get:()=>({fetch:async()=>new Response(null,{status:429})})}})).status,429);
 assert.equal(calls.length,n);
 assert.equal((await handle(req([ua('hello')]),{...good,AI:{run:async()=>{throw Error('vendor key 123')}}})).status,502);
});
test('does not expose chain of thought or model envelope',()=>{assert.equal(extractAnswer({choices:[{message:{reasoning_content:'secret'}}]}),'');assert.equal(extractAnswer({choices:[{message:{content:'<think>secret</think> final'}}]}),'');assert.equal(extractAnswer({output:[{type:'reasoning',content:[{type:'output_text',text:'secret'}]},{type:'message',role:'assistant',content:[{type:'output_text',text:'final'}]}]}),'final');assert.throws(()=>cleanMessages([ua('a'),{role:'assistant',content:'b'.repeat(6501)},ua('c')]))});
test('quota durable record: no chat data/IP, minute per visitor and global cap',async()=>{
 const map=new Map();let queue=Promise.resolve();const storage={transaction(fn){const next=queue.then(()=>fn({get:k=>map.get(k),put:(k,v)=>map.set(k,v)}));queue=next.catch(()=>{});return next}};
 const q=new Quota({storage});
 const reserve=id=>q.fetch(new Request('https://quota.internal/reserve',{method:'POST',body:JSON.stringify({id:id.repeat(64),daily:4,hourly:12})}));
 const r=await Promise.all([reserve('a'),reserve('a'),reserve('a'),reserve('b'),reserve('c'),reserve('d')]);assert.deepEqual(r.map(x=>x.status),[204,204,429,204,204,429]);assert.equal(map.get('counter').count,4);
});
