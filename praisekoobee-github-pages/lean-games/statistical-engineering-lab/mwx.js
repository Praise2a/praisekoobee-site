// Read an uploaded Minitab MWX worksheet locally. No data is transmitted.
export async function readMWX(file){
 const buffer=await file.arrayBuffer(),v=new DataView(buffer),raw=new Uint8Array(buffer),decode=new TextDecoder()
 if(buffer.byteLength<22)throw Error('Invalid MWX file.')
 let end=-1
 for(let i=buffer.byteLength-22;i>=Math.max(0,buffer.byteLength-65557);i--)if(v.getUint32(i,true)===0x06054b50){end=i;break}
 if(end<0)throw Error('This file is not a supported MWX archive.')
 const count=v.getUint16(end+10,true),offset=v.getUint32(end+16,true)
 let pos=offset,entry=null
 for(let i=0;i<count;i++){
  if(pos+46>raw.length||v.getUint32(pos,true)!==0x02014b50)throw Error('Invalid MWX directory.')
  const nameLength=v.getUint16(pos+28,true),extra=v.getUint16(pos+30,true),comment=v.getUint16(pos+32,true),name=decode.decode(raw.slice(pos+46,pos+46+nameLength))
  if(/^\/?sheets\/0\/sheet\.json$/i.test(name)){
   entry={method:v.getUint16(pos+10,true),flags:v.getUint16(pos+8,true),compressed:v.getUint32(pos+20,true),size:v.getUint32(pos+24,true),local:v.getUint32(pos+42,true)}
   break
  }
  pos+=46+nameLength+extra+comment
 }
 if(!entry||entry.flags&1||entry.size>8_000_000)throw Error('The first worksheet is missing, encrypted, or too large.')
 const p=entry.local
 if(p+30>raw.length||v.getUint32(p,true)!==0x04034b50)throw Error('Invalid worksheet entry.')
 const start=p+30+v.getUint16(p+26,true)+v.getUint16(p+28,true)
 if(start+entry.compressed>raw.length)throw Error('Truncated worksheet entry.')
 const bytes=raw.slice(start,start+entry.compressed)
 let payload
 if(entry.method===0)payload=bytes
 else if(entry.method===8){
  const reader=new Blob([bytes]).stream().pipeThrough(new DecompressionStream('deflate-raw')).getReader()
  const chunks=[];let size=0
  while(true){const {done,value}=await reader.read();if(done)break;size+=value.length;if(size>8_000_000||size>entry.size){await reader.cancel();throw Error('Worksheet exceeds the declared size.')}chunks.push(value)}
  payload=new Uint8Array(size);let o=0;for(const chunk of chunks){payload.set(chunk,o);o+=chunk.length}
 }else throw Error('Unsupported MWX compression.')
 if(payload.length!==entry.size)throw Error('Malformed MWX worksheet.')
 const json=JSON.parse(decode.decode(payload))
 const cols=json?.Data?.Columns?.map((col,i)=>{
  const b=col.WorksheetVarBody,d=b?.VarData?.VarDataBody,values=d?.HasNumericData?d.NumericData:d?.HasTextData?d.TextData:null
  if(!Array.isArray(values)||!values.length)return null
  return {name:String(b.Name||'C'+(i+1)),values}
 }).filter(Boolean)
 if(!cols?.length)throw Error('No supported numeric or text columns found in the first MWX worksheet.')
 const n=Math.max(...cols.map(c=>c.values.length))
 if(n>2000||cols.length>30)throw Error('Use a worksheet up to 2,000 rows and 30 columns.')
 const headers=cols.map(c=>c.name)
 if(new Set(headers).size!==headers.length)throw Error('Use unique column headings in the MWX worksheet.')
 return [headers,...Array.from({length:n},(_,i)=>cols.map(c=>c.values[i]??''))]
}
