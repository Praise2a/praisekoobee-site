import assert from 'node:assert/strict'
import {createService} from './server.mjs'
import {create,step} from '../praisekoobee-github-pages/reliabilityworks/engine.mjs'
import {ensureManagement} from '../praisekoobee-github-pages/reliabilityworks/management.mjs'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
const dir=fs.mkdtempSync(path.join(os.tmpdir(),'rw-class-')),dbPath=path.join(dir,'test.sqlite'),setupKey='test-only-random-key'
let server,base
async function start(){server=createService({dbPath,setupKey,secureCookie:false});await new Promise(r=>server.listen(0,'127.0.0.1',r));base='http://127.0.0.1:'+server.address().port+'/reliabilityworks/api/'}
const client=()=>({cookie:'',async req(route,data,status=200,origin){const r=await fetch(base+route,{method:data===undefined?'GET':'POST',headers:{'Content-Type':'application/json',Cookie:this.cookie,...(origin?{Origin:origin}:{})},...(data===undefined?{}:{body:JSON.stringify(data)})});const j=await r.json();assert.equal(r.status,status,JSON.stringify(j));if(r.headers.get('set-cookie'))this.cookie=r.headers.get('set-cookie').split(';')[0];return j}})
try{
 await start()
 const teacher=client(),student=client(),other=client(),guest=client(),teacher2=client()
 const pass='Long test password 123'
 assert((await guest.req('health')).setupRequired)
 await guest.req('classes',undefined,401)
 await guest.req('setup',{setupKey:'wrong',username:'wrong',name:'Wrong',password:pass},403)
 const t=await teacher.req('setup',{setupKey,username:'teacher',name:'Teacher',password:pass});assert.equal(t.role,'instructor')
 await guest.req('setup',{setupKey,username:'other',name:'Other',password:pass},403)
 const c=await teacher.req('class',{name:'Reliability workshop'}),[cls]=await teacher.req('classes')
 await guest.req('register',{invite:'invalid',username:'guest',name:'Guest',password:pass},403)
 const s=await student.req('register',{invite:cls.invite,username:'student',name:'Student',password:pass});assert.equal(s.role,'student')
 await student.req('class',{name:'No'},403)
 const invite=await teacher.req('invite-instructor',{})
 const t2=await teacher2.req('register-instructor',{invite:invite.invite,username:'teacher2',name:'Teacher Two',password:pass})
 assert.equal(t2.role,'instructor');await guest.req('register-instructor',{invite:invite.invite,username:'replay',name:'Replay',password:pass},403)
 const c2=await teacher2.req('class',{name:'Private other class'}),[otherClass]=await teacher2.req('classes')
 await other.req('register',{invite:otherClass.invite,username:'otherstudent',name:'Other student',password:pass})
 const state=create('2026-01-05',247);ensureManagement(state)
 const priv=await teacher.req('cloud-campaign',{name:'Private plant',scenario:state});assert.equal(priv.revision,1)
 await student.req('cloud-campaign?id='+priv.id,undefined,404)
 await student.req('cloud-campaign',{id:priv.id,revision:1,scenario:state},404)
 const priv2=await teacher.req('cloud-campaign',{id:priv.id,revision:1,scenario:state});assert.equal(priv2.revision,2)
 await teacher.req('cloud-campaign',{id:priv.id,revision:1,scenario:state},409)
 assert.equal((await teacher.req('cloud-campaigns')).length,1)
 const a=await teacher.req('assignment',{class:c.id,title:'Maintenance assessment',deadline:Date.now()+86400000,mode:'open',exam:true,scenario:state})
 await teacher2.req('assignments?class='+c.id,undefined,403);await other.req('scenario?assignment='+a.id,undefined,403)
 await student.req('event',{assignment:a.id,kind:'fault',asset:3},403);await teacher.req('event',{assignment:a.id,kind:'fault',asset:3,student:999},400)
 await teacher.req('event',{assignment:a.id,kind:'fault',asset:3})
 assert.equal((await student.req('events?assignment='+a.id)).length,1)
 assert.equal((await student.req('scenario?assignment='+a.id)).scenario.initial,247)
 const wrong=structuredClone(state);wrong.initial=999
 await student.req('sync',{assignment:a.id,revision:0,scenario:wrong},400)
 step(state)
 const r=await student.req('sync',{assignment:a.id,revision:0,scenario:state,score:100})
 assert.equal(r.revision,1);assert.notEqual(r.score,100)
 await student.req('sync',{assignment:a.id,revision:0,scenario:state},409)
 const copy=await student.req('scenario?assignment='+a.id);assert.equal(copy.revision,1);assert.equal(copy.scenario.h,1)
 await teacher.req('review',{assignment:a.id,student:s.id,review:'Premature'},409)
 const submitted=await student.req('sync',{assignment:a.id,revision:1,scenario:state,submit:true});assert(submitted.submitted)
 await student.req('sync',{assignment:a.id,revision:2,scenario:state},409)
 await student.req('student-report?assignment='+a.id+'&student='+s.id,undefined,403)
 await teacher.req('review',{assignment:a.id,student:s.id,review:'Verified training evidence'})
 const report=await teacher.req('student-report?assignment='+a.id+'&student='+s.id);assert.equal(report.review,'Verified training evidence');assert.equal(report.snapshot.h,1)
 await teacher.req('class',{name:'CSRF attempt'},403,'https://evil.example')
 await teacher.req('rotate-invite',{class:c.id});await guest.req('register',{invite:cls.invite,username:'newstudent',name:'New student',password:pass},403)
 await new Promise(r=>server.close(r));await start()
 const login=await teacher.req('login',{username:'teacher',password:pass});assert.equal(login.id,t.id)
 assert.equal((await teacher.req('assignments?class='+c.id))[0].progress[0].review,'Verified training evidence')
 await teacher.req('logout',{});await teacher.req('classes',undefined,401)
 console.log('PASS: authentication, enrollment, instructor invitations, class isolation, assignment/scenario, event targeting, score, concurrency protection, one submission, review, report, CSRF, invitation rotation, durable database.')
}finally{if(server?.listening)await new Promise(r=>server.close(r));fs.rmSync(dir,{recursive:true,force:true})}
