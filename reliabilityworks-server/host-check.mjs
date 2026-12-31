// Non-authenticated operator preflight after authorized host/DNS/TLS setup.
// No secrets or student data; this proves service and static entry availability,
// not instructor/student end-to-end production acceptance.
const input=process.argv[2]
if(!input)throw Error('Usage: node host-check.mjs https://authorized-host/reliabilityworks/')
const u=new URL(input)
if(u.protocol!=='https:'||u.username||u.password||u.pathname!=='/reliabilityworks/'||u.search||u.hash)throw Error('Supply the exact authorized HTTPS classroom base URL.')
const get=async(path,options={})=>{const target=new URL(path,u);if(target.origin!==u.origin)throw Error('Classroom preflight assets must remain same-origin.');const r=await fetch(target,{redirect:'error',signal:AbortSignal.timeout(12000),cache:'no-store',...options});if(!r.ok)throw Error(path+' returned HTTP '+r.status);return r}
const cached=r=>!/\bno-store\b/i.test(r.headers.get('cache-control')||'')
const healthResp=await get('api/health')
if(cached(healthResp)||!healthResp.headers.get('content-type')?.includes('application/json'))throw Error('Classroom health must be uncached JSON.')
const health=await healthResp.json()
if(health.service!=='ReliabilityWorks Classroom'||health.version!==1||typeof health.setupRequired!=='boolean')throw Error('Wrong or incompatible service at this origin.')
const index=await (await get('./')).text()
if(!index.includes('ReliabilityWorks')||!index.includes('app.mjs'))throw Error('Simulator entry point did not match.')
// Verify real referenced assets rather than treating HTML alone as a working application.
const references=[...index.matchAll(/<(?:link|script)\b[^>]*(?:href|src)="([^"]+)"[^>]*>/gi)].map(m=>m[1]).filter(v=>/\.(?:mjs|js|css)(?:\?|$)/.test(v))
if(!references.some(v=>/^app\.mjs(?:\?|$)/.test(v)))throw Error('Missing simulator module reference.')
for(const asset of new Set([...references,'/fonts/inter-latin-variable.woff2','/fonts/inter-latin-italic-variable.woff2'])){
 const response=await get(asset)
 const type=response.headers.get('content-type')||''
 if(/\.css(?:\?|$)/.test(asset)&&!type.includes('text/css'))throw Error('Incorrect stylesheet MIME: '+asset)
 if(/\.(?:mjs|js)(?:\?|$)/.test(asset)&&!type.includes('javascript'))throw Error('Incorrect module MIME: '+asset)
 if(/\.woff2$/.test(asset)&&!type.includes('font/woff2'))throw Error('Incorrect font MIME: '+asset)
 if(!(await response.arrayBuffer()).byteLength)throw Error('Empty simulator asset: '+asset)
}
for(const route of ['api/me','api/classes','api/cloud-campaigns']){
 const response=await fetch(new URL(route,u),{redirect:'error',signal:AbortSignal.timeout(12000),cache:'no-store'})
 if(response.status!==401||cached(response)||!response.headers.get('content-type')?.includes('application/json'))throw Error(route+' must reject unauthenticated access with uncached JSON.')
}
console.log('HTTPS classroom service, simulator entry and required static assets verified. Account/class/private-campaign endpoints reject unauthenticated access. Initial setup required: '+health.setupRequired)
