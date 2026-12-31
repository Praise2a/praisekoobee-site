import http from 'node:http'
import path from 'node:path'
import fs from 'node:fs'
import {fileURLToPath} from 'node:url'
import {randomBytes,scryptSync,timingSafeEqual,createHash} from 'node:crypto'
import {DatabaseSync} from 'node:sqlite'
import {STATIC_ROOT,privatePath} from './private-path.mjs'
import {validateCampaign} from '../praisekoobee-github-pages/reliabilityworks/management-ui.mjs'
import {scorecard} from '../praisekoobee-github-pages/reliabilityworks/management.mjs'
import {kpi} from '../praisekoobee-github-pages/reliabilityworks/engine.mjs'
import {enterpriseKPIs} from '../praisekoobee-github-pages/reliabilityworks/enterprise.mjs'
const root=STATIC_ROOT
const token=()=>randomBytes(32).toString('hex'), digest=v=>createHash('sha256').update(v).digest('hex'), now=()=>Date.now()
const fail=(status,message)=>Object.assign(Error(message),{status})
const validText=(v,max=100)=>typeof v==='string'&&v.trim().length>0&&v.trim().length<=max
const clean=v=>v.trim()
const finite=(v,min,max)=>Number.isFinite(v)&&v>=min&&v<=max
const json=v=>JSON.stringify(v)
const passwordHash=(p,salt)=>scryptSync(p,salt,64).toString('hex')
const mime={'.html':'text/html; charset=utf-8','.mjs':'text/javascript; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.png':'image/png','.jpg':'image/jpeg','.jpeg':'image/jpeg','.webp':'image/webp','.svg':'image/svg+xml','.woff2':'font/woff2','.mp3':'audio/mpeg','.json':'application/json','.ico':'image/x-icon'}
const MAX=24*1024*1024
function campaign(v){
 let valid=false;try{valid=validateCampaign(v)}catch{}
 if(!valid)throw fail(400,'Invalid ReliabilityWorks campaign.')
 // Records are client generated, not a secure exam transcript.
 return v
}
function readBody(req){
 return new Promise((resolve,reject)=>{let chunks=[],size=0,over=false;req.on('data',x=>{size+=x.length;if(size>MAX){over=true;chunks=[]}else if(!over)chunks.push(x)});req.on('end',()=>{if(over)return reject(fail(413,'Campaign exceeds the 24 MB sync limit.'));try{const parsed=JSON.parse(Buffer.concat(chunks).toString()||'{}');if(!parsed||typeof parsed!=='object'||Array.isArray(parsed))return reject(fail(400,'JSON request must be an object.'));resolve(parsed)}catch{reject(fail(400,'Invalid JSON.'))}});req.on('error',reject)})
}
export function createService({dbPath=':memory:',setupKey='',secureCookie=true}={}){
 if(dbPath!==':memory:')dbPath=privatePath(dbPath)
 const db=new DatabaseSync(dbPath);if(dbPath!==':memory:'&&process.platform!=='win32')fs.chmodSync(dbPath,0o600);db.exec('PRAGMA foreign_keys=ON; PRAGMA journal_mode=WAL; PRAGMA busy_timeout=5000')
 db.exec(`
 CREATE TABLE IF NOT EXISTS users(id INTEGER PRIMARY KEY, username TEXT UNIQUE NOT NULL, name TEXT NOT NULL, role TEXT CHECK(role IN ('instructor','student')), salt TEXT NOT NULL, hash TEXT NOT NULL);
 CREATE TABLE IF NOT EXISTS sessions(hash TEXT PRIMARY KEY,user INTEGER REFERENCES users(id),expires INTEGER NOT NULL);
 CREATE TABLE IF NOT EXISTS classes(id INTEGER PRIMARY KEY,owner INTEGER REFERENCES users(id),name TEXT NOT NULL,invite TEXT UNIQUE NOT NULL,created INTEGER NOT NULL);
 CREATE TABLE IF NOT EXISTS members(class INTEGER REFERENCES classes(id),student INTEGER REFERENCES users(id),PRIMARY KEY(class,student));
 CREATE TABLE IF NOT EXISTS assignments(id INTEGER PRIMARY KEY,class INTEGER REFERENCES classes(id),title TEXT NOT NULL,deadline INTEGER NOT NULL,mode TEXT NOT NULL,scenario TEXT NOT NULL,seed INTEGER NOT NULL,start_hour INTEGER NOT NULL,exam INTEGER NOT NULL,created INTEGER NOT NULL);
 CREATE TABLE IF NOT EXISTS progress(assignment INTEGER REFERENCES assignments(id),student INTEGER REFERENCES users(id),revision INTEGER NOT NULL,hour INTEGER NOT NULL,snapshot TEXT NOT NULL,score REAL,grade TEXT,coverage REAL,updated INTEGER NOT NULL,submitted INTEGER,review TEXT,reviewed INTEGER,PRIMARY KEY(assignment,student));
 CREATE TABLE IF NOT EXISTS events(id INTEGER PRIMARY KEY,assignment INTEGER REFERENCES assignments(id),student INTEGER REFERENCES users(id),kind TEXT NOT NULL,asset INTEGER NOT NULL,created INTEGER NOT NULL);
 CREATE TABLE IF NOT EXISTS cloud_campaigns(id INTEGER PRIMARY KEY,owner INTEGER REFERENCES users(id),name TEXT NOT NULL,revision INTEGER NOT NULL,hour INTEGER NOT NULL,seed INTEGER NOT NULL,snapshot TEXT NOT NULL,updated INTEGER NOT NULL);
 CREATE TABLE IF NOT EXISTS instructor_invites(hash TEXT PRIMARY KEY, creator INTEGER REFERENCES users(id),expires INTEGER NOT NULL,used INTEGER);
 CREATE TABLE IF NOT EXISTS audit(id INTEGER PRIMARY KEY,actor INTEGER REFERENCES users(id),action TEXT NOT NULL,detail TEXT NOT NULL,created INTEGER NOT NULL);
 `)
 const q=(sql,...args)=>db.prepare(sql).get(...args), all=(sql,...args)=>db.prepare(sql).all(...args), run=(sql,...args)=>db.prepare(sql).run(...args)
 const audit=(u,a,d)=>run('INSERT INTO audit(actor,action,detail,created) VALUES(?,?,?,?)',u,a,json(d),now())
 const userFor=req=>{const s=(req.headers.cookie||'').match(/(?:^|;\s*)rw_session=([a-f0-9]{64})(?:;|$)/)?.[1];return s?q('SELECT u.id,u.username,u.name,u.role FROM users u JOIN sessions s ON s.user=u.id WHERE s.hash=? AND s.expires>?',digest(s),now()):null}
 const cookie=(v,max=86400)=>'rw_session='+v+'; Path=/; HttpOnly; SameSite=Strict; Max-Age='+max+(secureCookie?'; Secure':'')
 const instructor=(u,c)=>{if(u.role!=='instructor'||!q('SELECT id FROM classes WHERE id=? AND owner=?',c,u.id))throw fail(403,'Instructor access denied.')}
 const member=(u,c)=>{if(u.role!=='student'||!q('SELECT student FROM members WHERE class=? AND student=?',c,u.id))throw fail(403,'Class enrollment required.')}
 const assignment=id=>{const x=q('SELECT * FROM assignments WHERE id=?',id);if(!x)throw fail(404,'Assignment not found.');return x}
 const accessible=(u,a)=>u.role==='instructor'?instructor(u,a.class):member(u,a.class)
 const authFailures=new Map()
 // A classroom behind a private reverse proxy may share one socket address.
 // Successful sign-ins must not exhaust the class's failure budget. Keep both
 // principal-level and broad address-level limits for failed attempts; the
 // authorized HTTPS edge must additionally limit total request throughput.
 function authenticate(req,b,work){
  const addr=req.socket.remoteAddress||'unknown',identity=typeof b.username==='string'?b.username.toLowerCase().slice(0,64):'',t=now()
  const keys=[[JSON.stringify([addr,identity]),10],[JSON.stringify([addr]),60]]
  for(const [key,max] of keys){const row=authFailures.get(key);if(row&&row.until>t&&row.n>=max)throw fail(429,'Too many unsuccessful sign-in attempts. Try again in a minute.')}
  try{const result=work();authFailures.delete(keys[0][0]);return result}catch(e){
   if(e.status>=400&&e.status<500){
    for(const [key] of keys){const old=authFailures.get(key),row=old&&old.until>t?old:{n:0,until:t+60000};row.n++;authFailures.set(key,row)}
    if(authFailures.size>5000)for(const [key,row] of authFailures)if(row.until<=t)authFailures.delete(key)
   }
   throw e
  }
 }
 function addUser(b,role){
  if(!validText(b.username,64)||!validText(b.name,100)||typeof b.password!=='string'||b.password.length<12||b.password.length>256||!/^[a-zA-Z0-9_.-]+$/.test(b.username))throw fail(400,'Provide a username, display name, and password of 12–256 characters.')
  const username=b.username.toLowerCase();if(q('SELECT id FROM users WHERE username=?',username))throw fail(409,'Username unavailable.')
  const salt=randomBytes(16).toString('hex'),r=run('INSERT INTO users(username,name,role,salt,hash) VALUES(?,?,?,?,?)',username,clean(b.name),role,salt,passwordHash(b.password,salt));return Number(r.lastInsertRowid)
 }
 function signIn(id,res){run('DELETE FROM sessions WHERE expires<?',now());const raw=token();run('INSERT INTO sessions(hash,user,expires) VALUES(?,?,?)',digest(raw),id,now()+86400000);res.setHeader('Set-Cookie',cookie(raw));return q('SELECT id,username,name,role FROM users WHERE id=?',id)}
 function sameOrigin(req){const origin=req.headers.origin;if(!origin)return;let parsed;try{parsed=new URL(origin)}catch{throw fail(403,'Origin rejected.')}if(parsed.host!==req.headers.host||!(secureCookie?parsed.protocol==='https:':['https:','http:'].includes(parsed.protocol)))throw fail(403,'Cross-origin request denied.')}
 const response=(res,status,payload)=>{res.writeHead(status,{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff'});res.end(json(payload))}
 function snapshot(a,u){return q('SELECT revision,hour,score,grade,coverage,updated,submitted,review,reviewed FROM progress WHERE assignment=? AND student=?',a,u)||null}
 function summary(a,u){const student=q('SELECT name,username FROM users WHERE id=?',u);return {student:u,...student,...snapshot(a,u)}}
 async function api(req,res,url){
  const route=url.pathname.slice('/reliabilityworks/api/'.length),method=req.method
  if(method!=='GET'&&method!=='POST')throw fail(405,'Method not allowed.')
  if(method==='POST'){sameOrigin(req);if(!/^application\/json(?:\s*;|$)/i.test(req.headers['content-type']||''))throw fail(415,'Classroom requests require application/json.')}
  const b=method==='POST'?await readBody(req):{},u=userFor(req)
  if(route==='health'&&method==='GET')return {service:'ReliabilityWorks Classroom',version:1,setupRequired:!q("SELECT id FROM users WHERE role='instructor'")}
  if(route==='setup'&&method==='POST'){
   return authenticate(req,b,()=>{if(q("SELECT id FROM users WHERE role='instructor'")||!setupKey||typeof b.setupKey!=='string'||!timingSafeEqual(Buffer.from(digest(setupKey)),Buffer.from(digest(b.setupKey))))throw fail(403,'Setup not available or key invalid.')
   const id=addUser(b,'instructor');audit(id,'instructor-setup',{});return signIn(id,res)})
  }
  if(route==='register-instructor'&&method==='POST'){
   return authenticate(req,b,()=>{const hash=digest(String(b.invite||'')),inv=q('SELECT * FROM instructor_invites WHERE hash=? AND used IS NULL AND expires>?',hash,now());if(!inv)throw fail(403,'Invalid or expired instructor invitation.')
   db.exec('BEGIN');try{const id=addUser(b,'instructor');run('UPDATE instructor_invites SET used=? WHERE hash=?',now(),hash);audit(inv.creator,'instructor-invitation-redeemed',{instructor:id});db.exec('COMMIT');return signIn(id,res)}catch(e){db.exec('ROLLBACK');throw e}})
  }
  if(route==='register'&&method==='POST'){
   return authenticate(req,b,()=>{const c=q('SELECT id FROM classes WHERE invite=?',String(b.invite||''));if(!c)throw fail(403,'Invalid classroom invitation.')
   db.exec('BEGIN');try{const id=addUser(b,'student');run('INSERT INTO members(class,student) VALUES(?,?)',c.id,id);audit(id,'student-enrollment',{class:c.id});db.exec('COMMIT');return signIn(id,res)}catch(e){db.exec('ROLLBACK');throw e}})
  }
  if(route==='login'&&method==='POST'){
   return authenticate(req,b,()=>{const row=q('SELECT * FROM users WHERE username=?',String(b.username||'').toLowerCase()),p=typeof b.password==='string'&&b.password.length<=256?b.password:'';
   const hashed=passwordHash(p,row?.salt||'dummy-salt');if(!row||!timingSafeEqual(Buffer.from(hashed),Buffer.from(row.hash)))throw fail(401,'Invalid username or password.')
   return signIn(row.id,res)})
  }
  if(!u)throw fail(401,'Sign in to the classroom.')
  if(route==='me'&&method==='GET')return u
  if(route==='logout'&&method==='POST'){const match=(req.headers.cookie||'').match(/rw_session=([a-f0-9]{64})/);if(match)run('DELETE FROM sessions WHERE hash=?',digest(match[1]));res.setHeader('Set-Cookie',cookie('',0));return {ok:true}}
  if(route==='invite-instructor'&&method==='POST'){
   if(u.role!=='instructor')throw fail(403,'Instructor access required.');const raw=token();run('INSERT INTO instructor_invites(hash,creator,expires) VALUES(?,?,?)',digest(raw),u.id,now()+86400000);audit(u.id,'instructor-invitation-created',{});return {invite:raw,expires:now()+86400000}
  }
  if(route==='rotate-invite'&&method==='POST'){
   instructor(u,Number(b.class));const raw=token();run('UPDATE classes SET invite=? WHERE id=?',raw,Number(b.class));audit(u.id,'class-invitation-rotated',{class:Number(b.class)});return {invite:raw}
  }
  if(route==='cloud-campaigns'&&method==='GET')return all('SELECT id,name,revision,hour,seed,updated FROM cloud_campaigns WHERE owner=? ORDER BY updated DESC',u.id)
  if(route==='cloud-campaign'&&method==='GET'){
   const p=q('SELECT * FROM cloud_campaigns WHERE id=? AND owner=?',Number(url.searchParams.get('id')),u.id);if(!p)throw fail(404,'Private campaign not found.');return {...p,snapshot:JSON.parse(p.snapshot)}
  }
  if(route==='cloud-campaign'&&method==='POST'){
   const s=campaign(b.scenario);if(s.classroomOnline)throw fail(400,'Assigned campaigns use the classroom submission workflow.')
   if(b.id==null){if(!validText(b.name))throw fail(400,'Enter a private campaign name.');const r=run('INSERT INTO cloud_campaigns(owner,name,revision,hour,seed,snapshot,updated) VALUES(?,?,1,?,?,?,?)',u.id,clean(b.name),s.h,s.initial,json(s),now());return {id:Number(r.lastInsertRowid),revision:1,name:clean(b.name)}}
   const p=q('SELECT * FROM cloud_campaigns WHERE id=? AND owner=?',Number(b.id),u.id);if(!p)throw fail(404,'Private campaign not found.')
   if(b.revision!==p.revision)throw fail(409,'Another device saved this private campaign. Open the central copy before syncing.')
   if(s.initial!==p.seed||s.h<p.hour)throw fail(400,'Campaign identity or clock does not match. Save as a new campaign instead.')
   run('UPDATE cloud_campaigns SET revision=?,hour=?,snapshot=?,updated=? WHERE id=? AND owner=?',p.revision+1,s.h,json(s),now(),p.id,u.id);return {id:p.id,revision:p.revision+1,name:p.name}
  }
  if(route==='classes'&&method==='GET')return u.role==='instructor'?all('SELECT * FROM classes WHERE owner=? ORDER BY id',u.id):all('SELECT c.id,c.name,c.created FROM classes c JOIN members m ON m.class=c.id WHERE m.student=?',u.id)
  if(route==='class'&&method==='POST'){
   if(u.role!=='instructor')throw fail(403,'Instructor access required.');if(!validText(b.name))throw fail(400,'Enter a classroom name.')
   const r=run('INSERT INTO classes(owner,name,invite,created) VALUES(?,?,?,?)',u.id,clean(b.name),token(),now());audit(u.id,'class-created',{class:Number(r.lastInsertRowid)});return {id:Number(r.lastInsertRowid)}
  }
  if(route==='join'&&method==='POST'){if(u.role!=='student')throw fail(403,'Student access required.');const c=q('SELECT id FROM classes WHERE invite=?',String(b.invite||''));if(!c)throw fail(403,'Invalid invitation.');run('INSERT OR IGNORE INTO members(class,student) VALUES(?,?)',c.id,u.id);audit(u.id,'class-joined',{class:c.id});return {id:c.id}}
  if(route==='assignments'&&method==='GET'){
   const c=Number(url.searchParams.get('class'));u.role==='instructor'?instructor(u,c):member(u,c);
   return all('SELECT id,class,title,deadline,mode,seed,start_hour,exam,created FROM assignments WHERE class=? ORDER BY id DESC',c).map(a=>({...a,progress:u.role==='student'?snapshot(a.id,u.id):all('SELECT student FROM members WHERE class=?',c).map(x=>summary(a.id,x.student))}))
  }
  if(route==='assignment'&&method==='POST'){
   const c=Number(b.class);instructor(u,c);const s=campaign(b.scenario),deadline=Number(b.deadline)
   if(!validText(b.title)||!finite(deadline,now(),now()+365*86400000)||!['academy','equipment','planner','open','challenge','career'].includes(b.mode))throw fail(400,'Provide valid assignment title, mode and future deadline.')
   const r=run('INSERT INTO assignments(class,title,deadline,mode,scenario,seed,start_hour,exam,created) VALUES(?,?,?,?,?,?,?,?,?)',c,clean(b.title),deadline,b.mode,json(s),s.initial,s.h,b.exam===true?1:0,now());audit(u.id,'assignment-published',{assignment:Number(r.lastInsertRowid)});return {id:Number(r.lastInsertRowid)}
  }
  if(route==='scenario'&&method==='GET'){
   const a=assignment(Number(url.searchParams.get('assignment')));accessible(u,a)
   const p=u.role==='student'?q('SELECT * FROM progress WHERE assignment=? AND student=?',a.id,u.id):null
   return {id:a.id,title:a.title,mode:a.mode,deadline:a.deadline,exam:!!a.exam,revision:p?.revision||0,submitted:p?.submitted||null,scenario:JSON.parse(p?.snapshot??a.scenario)}
  }
  if(route==='sync'&&method==='POST'){
   const a=assignment(Number(b.assignment));member(u,a.class);const s=campaign(b.scenario),p=q('SELECT * FROM progress WHERE assignment=? AND student=?',a.id,u.id),version=p?.revision||0
   if(b.revision!==version)throw fail(409,'Another device saved this assignment. Reload the central copy before updating.')
   if(p?.submitted)throw fail(409,'Assignment already submitted.');if(now()>a.deadline)throw fail(409,'Assignment deadline passed.')
   if(s.initial!==a.seed||s.h<(p?.hour??a.start_hour))throw fail(400,'Campaign seed or clock does not match assigned scenario.')
   // Server computes the score from uploaded records, never trusts a supplied grade.
   const card=scorecard(s,kpi(s),enterpriseKPIs(s)),submitted=b.submit===true?now():null
   run('INSERT INTO progress(assignment,student,revision,hour,snapshot,score,grade,coverage,updated,submitted) VALUES(?,?,?,?,?,?,?,?,?,?) ON CONFLICT(assignment,student) DO UPDATE SET revision=excluded.revision,hour=excluded.hour,snapshot=excluded.snapshot,score=excluded.score,grade=excluded.grade,coverage=excluded.coverage,updated=excluded.updated,submitted=excluded.submitted',a.id,u.id,version+1,s.h,json(s),card.score,card.grade,card.coverage,now(),submitted)
   if(submitted)audit(u.id,'assignment-submitted',{assignment:a.id,revision:version+1})
   return {revision:version+1,score:card.score,grade:card.grade,coverage:card.coverage,submitted}
  }
  if(route==='event'&&method==='POST'){
   const a=assignment(Number(b.assignment));instructor(u,a.class);const student=b.student==null?null:Number(b.student)
   if(student!=null&&!q('SELECT student FROM members WHERE class=? AND student=?',a.class,student))throw fail(400,'Student not in class.')
   if(!['fault','shortage'].includes(b.kind)||!Number.isInteger(b.asset)||b.asset<0||b.asset>=JSON.parse(a.scenario).assets.length)throw fail(400,'Invalid simulated event or equipment.')
   const r=run('INSERT INTO events(assignment,student,kind,asset,created) VALUES(?,?,?,?,?)',a.id,student,b.kind,b.asset,now());audit(u.id,'event-injected',{assignment:a.id,event:Number(r.lastInsertRowid),student});return {id:Number(r.lastInsertRowid)}
  }
  if(route==='events'&&method==='GET'){
   const a=assignment(Number(url.searchParams.get('assignment')));member(u,a.class);return all('SELECT id,kind,asset,created FROM events WHERE assignment=? AND (student IS NULL OR student=?) ORDER BY id',a.id,u.id)
  }
  if(route==='student-report'&&method==='GET'){
   const a=assignment(Number(url.searchParams.get('assignment'))),student=Number(url.searchParams.get('student'));instructor(u,a.class)
   const p=q('SELECT * FROM progress WHERE assignment=? AND student=?',a.id,student);if(!p)throw fail(404,'No monitored campaign yet.');return {...p,snapshot:JSON.parse(p.snapshot),student:summary(a.id,student)}
  }
  if(route==='review'&&method==='POST'){
   const a=assignment(Number(b.assignment));instructor(u,a.class);if(!validText(b.review,2000))throw fail(400,'Enter feedback.');const p=q('SELECT submitted FROM progress WHERE assignment=? AND student=?',a.id,Number(b.student));if(!p?.submitted)throw fail(409,'Review a submitted assignment first.')
   run('UPDATE progress SET review=?,reviewed=? WHERE assignment=? AND student=?',clean(b.review),now(),a.id,Number(b.student));audit(u.id,'assignment-reviewed',{assignment:a.id,student:Number(b.student)});return {ok:true}
  }
  throw fail(404,'Unknown classroom operation.')
 }
 const server=http.createServer(async(req,res)=>{try{
  const url=new URL(req.url,'http://localhost')
  if(url.pathname.startsWith('/reliabilityworks/api/'))return response(res,200,await api(req,res,url))
  if(!['GET','HEAD'].includes(req.method))return response(res,405,{error:'Method not allowed.'})
  if(url.pathname==='/')return res.writeHead(302,{Location:'/reliabilityworks/'}).end()
  // The compact standalone container does not copy the rest of the learning
  // site. Return to the owner's existing public Engineering Lab, not a 404.
  if(url.pathname==='/learning-hub/engineering-lab/'&&!fs.existsSync(path.join(root,'learning-hub/engineering-lab/index.html')))return res.writeHead(302,{Location:'https://praisekoobee.com/learning-hub/engineering-lab/'}).end()
  let name=decodeURIComponent(url.pathname);if(name.endsWith('/'))name+='index.html'
  const filename=path.resolve(root,'.'+name)
  if(!filename.startsWith(root+path.sep)||!fs.existsSync(filename)||!fs.statSync(filename).isFile()||!fs.realpathSync(filename).startsWith(root+path.sep))return response(res,404,{error:'Not found.'})
  res.writeHead(200,{'Content-Type':mime[path.extname(filename)]||'application/octet-stream','Content-Length':fs.statSync(filename).size,'X-Content-Type-Options':'nosniff','Referrer-Policy':'same-origin','Cache-Control':'no-cache'})
  if(req.method==='HEAD')return res.end();fs.createReadStream(filename).pipe(res)
 }catch(e){if(!e.status)console.error('Classroom request failed:',e.message);if(!res.headersSent)response(res,e.status||500,{error:e.status?e.message:'Classroom operation failed.'});else res.end()}})
 server.on('close',()=>db.close());return server
}
if(process.argv[1]&&path.resolve(process.argv[1])===fileURLToPath(import.meta.url)){
 const port=Number(process.env.PORT||8787),dir=privatePath(process.env.RW_DATA_DIR||path.join(path.dirname(fileURLToPath(import.meta.url)),'rw-private-data'))
 fs.mkdirSync(dir,{recursive:true,mode:0o700})
 if(process.platform!=='win32'&&(fs.statSync(dir).mode&0o077)!==0)throw Error('RW_DATA_DIR must be owner-only (mode 0700) on this host.')
 const secure=process.env.RW_LOCAL_HTTP!=='1'
 const setup=process.env.RW_SETUP_KEY||(secure?'':randomBytes(24).toString('hex'))
 if(secure&&setup.length<32)throw Error('Production requires a strong RW_SETUP_KEY supplied through the authorized host secret manager (32+ characters).')
 if(!secure&&process.env.RW_BIND&&process.env.RW_BIND!=='127.0.0.1')throw Error('Insecure local mode is loopback only.')
 const server=createService({dbPath:path.join(dir,'classroom.sqlite'),setupKey:setup,secureCookie:secure})
 server.listen(port,process.env.RW_BIND||'127.0.0.1',()=>{console.log('ReliabilityWorks Classroom listening on port '+port);if(!secure)console.log('Local-only instructor setup key (first account only): '+setup);else console.log('Production instructor setup key supplied privately through host configuration; not logged.')})
}
