// Exact archived training readings; preserve older rows in compact little-endian blocks.
// Legacy nine-column and current thirteen-column readings are retained without extrapolation.
const scale=[1,10,100,1,1,10,100,100,10,1,100,1000,10]
const textBytes=bytes=>{let str='';for(let i=0;i<bytes.length;i+=512)str+=String.fromCharCode(...bytes.subarray(i,i+512));return btoa(str)}
const bytesText=str=>Uint8Array.from(atob(str),c=>c.charCodeAt(0))
function pack(rows){
 if(!rows.length)return null
 const length=rows[0].length,size=4+2*(length-1)
 if(rows.some(r=>r.length!==length||!Number.isInteger(r[0])||r[0]<0||r[0]>4294967295||r.slice(1).some((x,j)=>!Number.isFinite(x)||!scale[j+1]||Math.abs(x*scale[j+1]-Math.round(x*scale[j+1]))>1e-5||Math.abs(Math.round(x*scale[j+1]))>32767)))return {raw:rows}
 const bytes=new Uint8Array(size*rows.length),view=new DataView(bytes.buffer)
 rows.forEach((r,i)=>{view.setUint32(i*size,r[0],true);r.slice(1).forEach((x,j)=>view.setInt16(i*size+4+2*j,Math.round(x*scale[j+1]),true))})
 return {n:rows.length,length,b64:textBytes(bytes)}
}
function unpack(block){
 if(block.raw)return block.raw
 if(!block?.b64||![9,13].includes(block.length)||!Number.isInteger(block.n)||block.n<1||block.n>32)throw Error('Invalid archived observation block')
 const bytes=bytesText(block.b64),size=4+2*(block.length-1),v=new DataView(bytes.buffer)
 if(bytes.length!==size*block.n)throw Error('Invalid archived observation size')
 return Array.from({length:block.n},(_,i)=>[v.getUint32(i*size,true),...Array.from({length:block.length-1},(_,j)=>v.getInt16(i*size+4+2*j,true)/scale[j+1])])
}
export function archiveReading(a,r){
 const h=a.readingArchive??={v:1,chunks:[],pending:[],count:0}
 if(h.pending.length&&h.pending[0].length!==r.length){h.chunks.push(pack(h.pending));h.pending=[]}
 h.pending.push(r);h.count++
 if(h.pending.length>=32){h.chunks.push(pack(h.pending));h.pending=[]}
}
export function allReadings(a,from=0,to=Infinity){
 const h=a.readingArchive,rows=[]
 if(h?.v===1){for(const block of h.chunks||[])rows.push(...unpack(block));rows.push(...(h.pending||[]))}
 rows.push(...(a.readings||[]))
 return rows.filter(r=>r[0]>=from&&r[0]<=to)
}
export function archiveEvents(s){
 if(s.events.length<=800)return
 const a=s.eventArchive??=[]
 while(s.events.length>800)a.push(s.events.pop())
}
export function allEvents(s,from=0,to=Infinity){return [...s.events,...(s.eventArchive||[]).slice().reverse()].filter(e=>e[0]>=from&&e[0]<=to)}
