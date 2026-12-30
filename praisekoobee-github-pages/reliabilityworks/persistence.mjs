// Local storage compatibility and larger campaign fallback. No cloud account or server is implied.
const ACTIVE='rw.campaign.1',MARKER='rw.campaign.idb.2'
const open=()=>new Promise((resolve,reject)=>{
 const r=indexedDB.open('rw.active.campaign.2',1);r.onupgradeneeded=()=>r.result.createObjectStore('active');r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error)
})
async function transact(mode,fn){
 const d=await open()
 try{return await new Promise((resolve,reject)=>{let result;const t=d.transaction('active',mode),r=fn(t.objectStore('active'));r.onsuccess=()=>result=r.result;r.onerror=()=>reject(r.error);t.oncomplete=()=>resolve(result);t.onerror=()=>reject(t.error);t.onabort=()=>reject(t.error||Error('Database transaction failed.'))})}finally{d.close()}
}
let pending=null,writing=false,recovery=null,blocked=false
export async function restoreActive(validate){
 let raw=localStorage.getItem(ACTIVE)
 try{
  if(localStorage.getItem(MARKER)==='1'){
   const last=await transact('readonly',o=>o.get('campaign'))
   if(typeof last==='string')raw=last
  }
 }catch{/* fall back to the legacy browser save */}
 if(!raw)return null
 try{const parsed=JSON.parse(raw);if(!validate(parsed))throw Error('Invalid saved schema');return parsed}catch{recovery=raw;blocked=true;return null}
}
export const recoveryBackup=()=>recovery
export function confirmNew(){blocked=false}
export function saveActive(raw,onMessage){
 if(blocked){onMessage?.('The existing save could not be read; it is preserved. Download the recovery backup from Campaigns before starting a new campaign.');return}
 try{
  if(raw.length<3500000&&!writing&&!pending){
   localStorage.setItem(ACTIVE,raw);localStorage.removeItem(MARKER);return
  }
 }catch{/* Quota exceeded: keep the existing copy and use IndexedDB. */}
 pending=raw
 if(writing)return
 writing=true
 ;(async()=>{
  try{
   while(pending!=null){const next=pending;pending=null;await transact('readwrite',o=>o.put(next,'campaign'));try{localStorage.setItem(MARKER,'1')}catch{/* Retain previous browser save. */}}
  }catch(e){onMessage?.('Local database save failed. Download a JSON backup from Campaigns.')}
  finally{writing=false}
 })()
}
