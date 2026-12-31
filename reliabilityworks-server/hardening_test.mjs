// Synthetic, local-only regression: private storage, malformed and oversized
// input, secure cookies, shared-proxy classrooms and durable backup/recovery.
import assert from 'node:assert/strict'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import {spawnSync} from 'node:child_process'
import {createService} from './server.mjs'
import {privatePath,STATIC_ROOT} from './private-path.mjs'
import {create} from '../praisekoobee-github-pages/reliabilityworks/engine.mjs'
import {ensureManagement} from '../praisekoobee-github-pages/reliabilityworks/management.mjs'
const dir=fs.mkdtempSync(path.join(os.tmpdir(),'rw-private-test-')),dbPath=path.join(dir,'class.sqlite'),backupPath=path.join(dir,'backup.sqlite')
let server,base
const pass='Synthetic-only test password 123',setupKey='Synthetic-only setup secret for secure mode'
async function start(file=dbPath,secureCookie=true){server=createService({dbPath:file,setupKey,secureCookie});await new Promise(r=>server.listen(0,'127.0.0.1',r));base='http://127.0.0.1:'+server.address().port+'/reliabilityworks/api/'}
async function stop(){if(server?.listening)await new Promise(r=>server.close(r))}
const client=()=>({cookie:'',async call(route,data,status=200,headers={}){
 const r=await fetch(base+route,{method:data===undefined?'GET':'POST',headers:{'Content-Type':'application/json',Cookie:this.cookie,...headers},...(data===undefined?{}:{body:typeof data==='string'?data:JSON.stringify(data)})})
 const j=await r.json();assert.equal(r.status,status,JSON.stringify(j));if(r.headers.get('set-cookie'))this.cookie=r.headers.get('set-cookie').split(';')[0];return {body:j,setCookie:r.headers.get('set-cookie')}
}})
try{
 const forbidden=path.join(STATIC_ROOT,'__never_create_synthetic_private.sqlite')
 assert(!fs.existsSync(forbidden))
 assert.throws(()=>createService({dbPath:forbidden}),/outside the public static site/)
 assert(!fs.existsSync(forbidden))
 assert.throws(()=>privatePath(path.join(STATIC_ROOT,'future','classroom.sqlite')),/outside the public static site/)
 const alias=path.join(dir,'alias');fs.symlinkSync(STATIC_ROOT,alias,'dir')
 assert.throws(()=>privatePath(path.join(alias,'secret.sqlite')),/outside the public static site/)
 assert.throws(()=>privatePath(alias),/outside the public static site/)
 console.log('PASS: served-root DB/directory rejection before any file is created, including symlink descendants.')
 await start()
 const owner=client(),guest=client()
 await guest.call('setup','null',400)
 await guest.call('setup','[]',400)
 await guest.call('setup','{not JSON',400)
 await guest.call('setup',{},415,{'Content-Type':'text/plain'})
 await guest.call('setup',{},403,{Origin:'https://not-the-classroom.example'})
 const setup=await owner.call('setup',{setupKey,username:'teacher',name:'Synthetic instructor',password:pass})
 assert.equal(setup.body.role,'instructor')
 assert.match(setup.setCookie,/; HttpOnly; SameSite=Strict; Max-Age=86400; Secure$/)
 assert.equal((fs.statSync(dbPath).mode&0o777),0o600)
 await owner.call('class',{name:'Rejected insecure production-origin request'},403,{Origin:new URL(base).origin})
 console.log('PASS: JSON objects only, malformed/invalid content type returns 400/415, HTTPS origin boundary, Secure+HttpOnly+SameSite session, owner-only database.')
 // Every client shares one loopback address (as behind a private reverse proxy).
 const cls=(await owner.call('class',{name:'Synthetic cohort'})).body
 const invite=(await owner.call('classes')).body[0].invite
 const ids=[]
 for(let i=0;i<25;i++){
  const c=client(),username='learner_'+i
  const reg=(await c.call('register',{invite,username,name:'Synthetic learner '+i,password:pass})).body
  ids.push(reg.id)
  assert.equal((await c.call('login',{username,password:pass})).body.id,reg.id)
 }
 for(let i=0;i<10;i++)await guest.call('login',{username:'failed_identity',password:'not valid'},401)
 await guest.call('login',{username:'failed_identity',password:'not valid'},429)
 const independent=client()
 assert.equal((await independent.call('login',{username:'learner_0',password:pass})).body.id,ids[0])
 console.log('PASS: 25 learners register and sign in behind one shared socket address; repeated failed identity still receives 429, other learner unaffected.')
 // Exercise server-level broad address limit on unsuccessful authentications.
 for(let i=0;i<50;i++)await guest.call('login',{username:'failed_different_'+i,password:'not valid'},401)
 await guest.call('login',{username:'new_failed_identity',password:'not valid'},429)
 console.log('PASS: broad 60 failed-authentication attempts per socket address / minute enforced.')
 const state=create('2026-01-05',247);ensureManagement(state)
 await owner.call('assignment',{class:cls.id,title:'Invalid synthetic campaign',deadline:Date.now()+50000,mode:'open',scenario:{...state,orders:[null]}},400)
 // Verify only the limited payload is used; no action survives rejected sync.
 const oversized=JSON.stringify({name:'x'.repeat(24*1024*1024)})
 await owner.call('class',oversized,413)
 assert.equal((await owner.call('classes')).body.length,1)
 const assignment=(await owner.call('assignment',{class:cls.id,title:'Synthetic backup exercise',deadline:Date.now()+86400000,mode:'open',scenario:state})).body
 const student=client()
 // Existing valid session from independently signed-in learner remains available.
 student.cookie=independent.cookie
 const sub=(await student.call('sync',{assignment:assignment.id,revision:0,scenario:state,submit:true})).body
 assert(sub.submitted)
 await owner.call('review',{assignment:assignment.id,student:ids[0],review:'Synthetic backup review'})
 console.log('PASS: malformed campaign gives 400; >24 MiB payload gives 413; invalid requests did not mutate class state.')
 // Online SQLite backup while the source is running; destination private.
 const result=spawnSync(process.execPath,[new URL('./backup.mjs',import.meta.url).pathname,dbPath,backupPath],{encoding:'utf8'})
 assert.equal(result.status,0,result.stderr);assert.match(result.stdout,/verified/)
 assert.equal(fs.statSync(backupPath).mode&0o777,0o600)
 const publicBackup=spawnSync(process.execPath,[new URL('./backup.mjs',import.meta.url).pathname,dbPath,path.join(STATIC_ROOT,'__never_create_public_backup.sqlite')],{encoding:'utf8'})
 assert.notEqual(publicBackup.status,0);assert(!fs.existsSync(path.join(STATIC_ROOT,'__never_create_public_backup.sqlite')))
 await stop()
 // Reopen the verified backup as a recovery database. Hashed sessions, class
 // membership, assessment lock and instructor review must survive restoration.
 await start(backupPath)
 assert.equal((await owner.call('me')).body.role,'instructor')
 const restored=(await owner.call('student-report?assignment='+assignment.id+'&student='+ids[0])).body
 assert.equal(restored.review,'Synthetic backup review')
 assert(restored.submitted)
 await student.call('sync',{assignment:assignment.id,revision:1,scenario:state},409)
 console.log('PASS: online private SQLite backup integrity verified, public backup rejected, restored data preserves session, review and final submission lock.')
}finally{await stop();fs.rmSync(dir,{recursive:true,force:true})}
