// Long campaign persistence. Small saves retain their original JSON format.
// Large histories use browser IndexedDB with a small version pointer; an archived
// revision becomes current only after its complete data transaction succeeds.
export const archiveFormat='erw-idb-v1',archiveThreshold=1000000
const dbName='erw-campaign-archive',storeName='revisions'
export const parseStored=raw=>raw==null?null:JSON.parse(raw)
export const isArchive=v=>v?.format===archiveFormat
export const revisionOf=raw=>{const v=parseStored(raw);return v?.revision??0}
const token=()=>globalThis.crypto?.randomUUID?.()||Date.now().toString(36)+'-'+Math.random().toString(36).slice(2)
function database(){
 return new Promise((resolve,reject)=>{
  if(!globalThis.indexedDB){reject(Error('Browser archive storage is unavailable.'));return}
  const req=indexedDB.open(dbName,1)
  req.onupgradeneeded=()=>{if(!req.result.objectStoreNames.contains(storeName))req.result.createObjectStore(storeName)}
  req.onsuccess=()=>resolve(req.result);req.onerror=()=>reject(req.error||Error('Cannot open campaign archive.'));req.onblocked=()=>reject(Error('Campaign archive is blocked by another tab.'))
 })
}
// IndexedDB implementations impose a per-value size ceiling. Keep each revision
// a single transaction, but split long top-level plant registers into bounded
// segments. The localStorage lease and legacy single-value records stay valid.
export const segmentFormat='erw-segments-v1',segmentSize=64
const chunked=v=>v?.format===segmentFormat
function segmentArchive(key,value){
 const base={...value,mills:value.mills.map(m=>({...m}))},segments=[],writes=[]
 for(const [plant,m] of value.mills.entries()){
  for(const [field,list] of Object.entries(m)){
   if(!Array.isArray(list)||list.length<=segmentSize)continue
   const keys=[]
   for(let at=0;at<list.length;at+=segmentSize){const k=key+':segment:'+plant+':'+field+':'+at;keys.push(k);writes.push([k,list.slice(at,at+segmentSize)])}
   base.mills[plant][field]=[]
   segments.push({plant,field,count:list.length,keys})
  }
 }
 return {header:{format:segmentFormat,base,segments},writes}
}
async function archiveGet(key){
 const db=await database()
 try{return await new Promise((resolve,reject)=>{
  const tx=db.transaction(storeName,'readonly'),store=tx.objectStore(storeName),req=store.get(key);let value,problem=null
  const fail=message=>{problem=Error(message);try{tx.abort()}catch{}}
  req.onsuccess=()=>{
   const root=req.result
   if(!chunked(root)){value=root;return}
   if(!root.base||!Array.isArray(root.base.mills)||!Array.isArray(root.segments)){fail('Campaign segment manifest is invalid.');return}
   value=root.base
   for(const s of root.segments){
    if(![0,1].includes(s.plant)||!Array.isArray(value.mills[s.plant]?.[s.field])||!Number.isInteger(s.count)||s.count<0||!Array.isArray(s.keys)||s.keys.length!==Math.ceil(s.count/segmentSize)||s.keys.some(k=>typeof k!=='string'||!k.startsWith(key+':segment:'))){fail('Campaign segment manifest is invalid.');return}
    const loaded=new Array(s.keys.length),field=value.mills[s.plant][s.field]
    let pending=s.keys.length
    s.keys.forEach((k,i)=>{const read=store.get(k);read.onsuccess=()=>{
     const list=read.result,expected=Math.min(segmentSize,s.count-i*segmentSize)
     if(!Array.isArray(list)||list.length!==expected){fail('A campaign history segment is missing or incomplete.');return}
     loaded[i]=list;pending--
     if(!pending){for(const part of loaded)field.push(...part);if(field.length!==s.count)fail('Campaign history count does not reconcile.')}
    }})
   }
  }
  tx.oncomplete=()=>problem?reject(problem):resolve(value);tx.onerror=tx.onabort=()=>reject(problem||tx.error||Error('Cannot read campaign archive.'))
 })}finally{db.close()}
}
async function archivePut(key,value){
 const db=await database()
 try{await new Promise((resolve,reject)=>{
  const tx=db.transaction(storeName,'readwrite'),store=tx.objectStore(storeName)
  tx.oncomplete=()=>resolve();tx.onerror=tx.onabort=()=>reject(tx.error||Error('Cannot save campaign archive.'))
  try{const {header,writes}=segmentArchive(key,value);store.put(header,key);for(const [k,list] of writes)store.put(list,k)}
  catch(e){try{tx.abort()}catch{}reject(e)}
 })}finally{db.close()}
}
async function archiveDelete(key){
 if(!key)return
 const db=await database()
 try{await new Promise((resolve,reject)=>{
  const tx=db.transaction(storeName,'readwrite'),store=tx.objectStore(storeName),req=store.get(key)
  req.onsuccess=()=>{const root=req.result;if(chunked(root)&&Array.isArray(root.segments))for(const s of root.segments)for(const k of s.keys||[])if(typeof k==='string'&&k.startsWith(key+':segment:'))store.delete(k);store.delete(key)}
  tx.oncomplete=()=>resolve();tx.onerror=tx.onabort=()=>reject(tx.error)
 })}finally{db.close()}
}
export async function readCampaign(storage,key){
 const stored=parseStored(storage.getItem(key))
 if(!isArchive(stored)){if(stored!==null&&(!Array.isArray(stored.mills)||stored.mills.length!==2||!Number.isInteger(stored.index)))throw Error('Invalid campaign save.');return stored}
 if(typeof stored.archiveKey!=='string'||!Number.isInteger(stored.revision))throw Error('Invalid archive pointer.')
 const c=await archiveGet(stored.archiveKey)
 if(!c||c.revision!==stored.revision||c.uid!==stored.uid||c.index!==stored.index)throw Error('Current archived campaign could not be verified.')
 return c
}
export async function readPreviousCampaign(storage,key){
 const stored=parseStored(storage.getItem(key));if(!isArchive(stored)||!stored.previous)return null
 const value=await archiveGet(stored.previous)
 return value?.uid===stored.uid?value:null
}
export async function writeArchive(storage,key,snapshot,expectedRevision){
 const original=storage.getItem(key),previous=parseStored(original)
 if((previous?.revision??0)!==expectedRevision)throw Error('Another tab has newer campaign progress.')
 if(snapshot.revision!==expectedRevision+1||!snapshot.uid)throw Error('Invalid archive revision.')
 const archiveKey=snapshot.uid+':'+snapshot.revision+':'+token()
 await archivePut(archiveKey,snapshot)
 // The existing localStorage entry remains authoritative until this pointer update.
 // If the tab lost its revision lease, do not replace the newer entry.
 if(storage.getItem(key)!==original){archiveDelete(archiveKey).catch(()=>{});throw Error('Another tab has newer campaign progress.')}
 const pointer={format:archiveFormat,uid:snapshot.uid,index:snapshot.index,revision:snapshot.revision,archiveKey,previous:isArchive(previous)?previous.archiveKey:null,...(isArchive(previous)&&previous.restoreBackup?{restoreBackup:previous.restoreBackup}:{})}
 try{storage.setItem(key,JSON.stringify(pointer))}catch(e){archiveDelete(archiveKey).catch(()=>{});throw e}
 if(isArchive(previous)&&previous.previous)archiveDelete(previous.previous).catch(()=>{})
 return pointer
}

// The current revision before an explicit import is retained separately from
// rolling autosave revisions; autosaves never delete this recovery copy.
export async function readRestoreBackup(storage,key){
 const stored=parseStored(storage.getItem(key)),ref=stored?.restoreBackup
 if(!isArchive(stored)||!ref)return null
 const value=await archiveGet(ref.key)
 if(!value||value.uid!==ref.uid||value.index!==ref.index||value.revision!==ref.revision)throw Error('Pre-restore recovery copy could not be verified.')
 return value
}
export async function restoreArchive(storage,key,candidate,expectedRaw){
 const original=storage.getItem(key)
 if(original!==expectedRaw)throw Error('Another tab changed the campaign. Reopen before restoring.')
 const previous=parseStored(original)
 const existing=await readCampaign(storage,key)
 const revision=(previous?.revision??0)+1
 // A restored instance gets a fresh identity, so recommendations from old
 // open engineering lab tabs cannot silently attach to the imported campaign.
 const snapshot={...candidate,uid:token(),revision}
 const archiveKey=snapshot.uid+':'+revision+':'+token()
 let rescue=null,createdRescue=false
 try{
  if(existing){
   const rescueKey=isArchive(previous)?previous.archiveKey:'pre-restore:'+token()
   if(!isArchive(previous)){await archivePut(rescueKey,existing);createdRescue=true}
   rescue={key:rescueKey,uid:existing.uid,index:existing.index,revision:existing.revision}
  }
  await archivePut(archiveKey,snapshot)
  if(storage.getItem(key)!==original)throw Error('Another tab changed the campaign. Reopen before restoring.')
  const pointer={format:archiveFormat,uid:snapshot.uid,index:snapshot.index,revision,archiveKey,previous:null,restoreBackup:rescue}
  storage.setItem(key,JSON.stringify(pointer))
 }catch(e){
  archiveDelete(archiveKey).catch(()=>{})
  if(createdRescue)archiveDelete(rescue?.key).catch(()=>{})
  throw e
 }
 // Cleanup is best effort only after the new pointer is committed.
 if(isArchive(previous)){
  for(const old of [previous.previous,previous.restoreBackup?.key])if(old&&old!==rescue?.key)archiveDelete(old).catch(()=>{})
 }
 return snapshot
}
