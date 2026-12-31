// Loopback-only synthetic TLS proxy for production-style cookie/Origin tests.
// It never contacts an external host. Certificate/key/data exist in a temp
// directory owned by the acceptance runner, not source control.
import http from 'node:http'
import https from 'node:https'
import fs from 'node:fs'
import path from 'node:path'
import {createService} from './server.mjs'
const vars=['RW_TEST_DATA_DIR','RW_TEST_CERT','RW_TEST_KEY','RW_TEST_PORT','RW_TEST_SETUP_KEY']
if(!vars.every(k=>process.env[k]))throw Error('Use the synthetic local acceptance runner.')
const {RW_TEST_DATA_DIR:dir,RW_TEST_CERT:cert,RW_TEST_KEY:key,RW_TEST_PORT:port,RW_TEST_SETUP_KEY:setupKey}=process.env
const backend=createService({dbPath:path.join(dir,'classroom.sqlite'),setupKey,secureCookie:true})
await new Promise(r=>backend.listen(0,'127.0.0.1',r))
const proxy=https.createServer({cert:fs.readFileSync(cert),key:fs.readFileSync(key)},(req,res)=>{
 const inner=http.request({hostname:'127.0.0.1',port:backend.address().port,method:req.method,path:req.url,headers:{...req.headers,'X-Forwarded-Proto':'https'}},response=>{
  res.writeHead(response.statusCode,response.headers);response.pipe(res)
 })
 inner.on('error',()=>{if(!res.headersSent)res.writeHead(502);res.end()});req.pipe(inner)
})
await new Promise(r=>proxy.listen(Number(port),'127.0.0.1',r))
let closing=false
function close(){if(closing)return;closing=true;proxy.closeAllConnections();backend.closeAllConnections();proxy.close(()=>backend.close(()=>process.exit(0)))}
process.on('SIGTERM',close);process.on('SIGINT',close)
