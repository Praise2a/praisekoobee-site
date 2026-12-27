// Read only the first worksheet's JSON from current MWX containers.
// Ignore cached models, macros, scripts, matrices and formulas. No extraction to disk.
export async function minitab(file){
 const buffer=await file.arrayBuffer(),view=new DataView(buffer)
 const invalid=()=>{throw Error('Unsupported or damaged MWX. Save numeric and text columns as CSV or Excel.')}
 const u16=i=>view.getUint16(i,true),u32=i=>view.getUint32(i,true)
 const decode=new TextDecoder('utf-8',{fatal:true})
 let end=buffer.byteLength-22
 while(end>=0&&end>=buffer.byteLength-65557&&u32(end)!==0x06054b50)end--
 if(end<0||u32(end)!==0x06054b50||u16(end+4)||u16(end+6))invalid()
 let entry=u32(end+16),data
 const max=8*1024*1024
 for(let i=0;i<u16(end+10);i++){
  if(entry+46>end||u32(entry)!==0x02014b50)invalid()
  const len=u16(entry+28),name=decode.decode(buffer.slice(entry+46,entry+46+len))
  if(name==='/sheets/0/sheet.json'||name==='sheets/0/sheet.json'){
   const pos=u32(entry+42),size=u32(entry+20),expanded=u32(entry+24),method=u16(entry+10)
   if(pos+30>entry||u32(pos)!==0x04034b50||u16(entry+8)&1||expanded>max||![0,8].includes(method))invalid()
   const start=pos+30+u16(pos+26)+u16(pos+28)
   if(start+size>entry)invalid()
   const blob=file.slice(start,start+size)
   const stream=method===8?blob.stream().pipeThrough(new DecompressionStream('deflate-raw')):blob.stream()
   const reader=stream.getReader(),bytes=new Uint8Array(expanded)
   let offset=0
   while(true){
    const {done,value}=await reader.read()
    if(done)break
    if(offset+value.length>expanded){await reader.cancel();invalid()}
    bytes.set(value,offset);offset+=value.length
   }
   if(offset!==expanded)invalid()
   let crc=-1
   for(const byte of bytes){
    crc^=byte
    for(let b=0;b<8;b++)crc=(crc>>>1)^((crc&1)?0xedb88320:0)
   }
   if((~crc>>>0)!==u32(entry+16))invalid()
   data=JSON.parse(decode.decode(bytes)).Data
   break
  }
  entry+=46+len+u16(entry+30)+u16(entry+32)
 }
 if(!Array.isArray(data?.Columns))invalid()
 const names=[],cols=[]
 data.Columns.forEach((col,i)=>{
  const body=col.WorksheetVarBody,values=body?.VarData?.VarDataBody
  if(!values?.CellCt)return
  const cells=values.NumericData??values.TextData
  if(!Array.isArray(cells)||cells.length!==values.CellCt||cells.some(v=>v!==null&&!['string','number'].includes(typeof v)))invalid()
  if(cells.length>2000||cols.length>=30)throw Error('Use a worksheet up to 2,000 rows and 30 populated columns.')
  const label=body.Name?.trim()||'C'+(i+1)
  names.push(label)
  cols.push(cells.map(v=>v==null||v===1.23456e30?'':v))
 })
 if(!cols.length)invalid()
 return [names,...Array.from({length:Math.max(...cols.map(c=>c.length))},(_,i)=>cols.map(c=>c[i]??''))]
}
