// A count-only IDB probe. Never create a database or retrieve large state.
// IndexedDB.databases() enumeration is required; unsupported browsers keep
// archive compatibility in the existing app rather than guessing.
export async function countArchiveRecords(idb, database, store, timeout=2500){
  if(!idb||typeof idb.databases!=='function')return {status:'unsupported',count:null};
  let databases;
  try{databases=await Promise.race([idb.databases(),new Promise((_,reject)=>setTimeout(()=>reject(Error('timeout')),timeout))]);}
  catch{return {status:'unavailable',count:null}}
  if(!databases.some(x=>x.name===database))return {status:'not present',count:0};
  return new Promise(resolve=>{
    let db,finished=false;
    const done=result=>{if(finished)return;finished=true;clearTimeout(timer);try{db?.close()}catch{}resolve(result)};
    const timer=setTimeout(()=>done({status:'unavailable',count:null}),timeout);
    try{
      const request=idb.open(database); // No version bump.
      request.onupgradeneeded=()=>{try{request.transaction.abort()}catch{};done({status:'unavailable',count:null})}; // handles database deletion race, never create
      request.onerror=request.onblocked=()=>done({status:'unavailable',count:null});
      request.onsuccess=()=>{
        db=request.result;
        if(finished){db.close();return;}
        if(!db.objectStoreNames.contains(store)){done({status:'unavailable',count:null});return;}
        try{
          let count=null;
          const tx=db.transaction(store,'readonly'),q=tx.objectStore(store).count();
          q.onsuccess=()=>{count=q.result};
          q.onerror=tx.onerror=tx.onabort=()=>done({status:'unavailable',count:null});
          tx.oncomplete=()=>done({status:'counted',count});
        }catch{done({status:'unavailable',count:null})}
      }
    }catch{done({status:'unavailable',count:null})}
  });
}
export async function campaignCounts(idb){
  const [vault,active]=await Promise.all([
    countArchiveRecords(idb,'rw.campaign.vault.2','campaigns'),
    countArchiveRecords(idb,'rw.active.campaign.2','active')
  ]);
  // Plant Manager pointer already provides exact revision; store 'revisions'
  // contains chunks and prior recovery records, not a count of campaigns.
  return {vault,active};
}
