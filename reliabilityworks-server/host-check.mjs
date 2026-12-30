// Non-authenticated operator preflight after hosting/DNS/TLS setup; no secrets or student data.
const input=process.argv[2]
if(!input)throw Error('Usage: node host-check.mjs https://authorized-host/reliabilityworks/')
const u=new URL(input)
if(u.protocol!=='https:'||u.username||u.password||u.pathname!=='/reliabilityworks/'||u.search||u.hash)throw Error('Supply the exact authorized HTTPS classroom base URL.')
const get=async(path)=>{const r=await fetch(new URL(path,u),{redirect:'error',signal:AbortSignal.timeout(12000),cache:'no-store'});if(!r.ok)throw Error(path+' returned HTTP '+r.status);return r}
const health=await (await get('api/health')).json()
if(health.service!=='ReliabilityWorks Classroom'||health.version!==1||typeof health.setupRequired!=='boolean')throw Error('Wrong or incompatible service at this origin.')
const index=await (await get('./')).text();if(!index.includes('ReliabilityWorks')||!index.includes('app.mjs'))throw Error('Simulator entry point did not match.')
const unauth=await fetch(new URL('api/me',u),{redirect:'error',signal:AbortSignal.timeout(12000)})
if(unauth.status!==401)throw Error('Unauthenticated account request must be rejected.')
console.log('HTTPS classroom service and matching simulator entry verified. Account endpoint rejects unauthenticated access. Initial setup required: '+health.setupRequired)
