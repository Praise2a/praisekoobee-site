import {esc} from './ui.js'
export function download(name,blob){
 const a=document.createElement('a')
 a.href=URL.createObjectURL(blob);a.download=name;a.click()
 setTimeout(()=>URL.revokeObjectURL(a.href),30000)
}
// Small uncompressed ZIP of Open XML parts. Inline strings are never evaluated as formulas.
function archive(files){
 const bytes=s=>new TextEncoder().encode(s)
 const word=n=>[n&255,(n>>>8)&255],long=n=>[...word(n),...word(n>>>16)]
 let offset=0,count=0
 const local=[],central=[]
 for(const [name,xml] of Object.entries(files)){
   const path=bytes(name),buf=bytes(xml)
   let crc=-1
   for(const b of buf){crc^=b;for(let k=0;k<8;k++)crc=(crc>>>1)^((crc&1)?0xedb88320:0)}
   const meta=[20,0,0,0,0,0,0,0,33,0,...long(~crc),...long(buf.length),...long(buf.length),...word(path.length),0,0]
   const header=Uint8Array.from([80,75,3,4,...meta,...path])
   central.push(Uint8Array.from([80,75,1,2,20,0,...meta,...Array(10).fill(0),...long(offset),...path]))
   local.push(header,buf);offset+=header.length+buf.length;count++
 }
 const end=Uint8Array.from([80,75,5,6,0,0,0,0,...word(count),...word(count),...long(central.reduce((n,b)=>n+b.length,0)),...long(offset),0,0])
 return new Blob([...local,...central,end],{type:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'})
}
export function workbook(sheets){
 const ns='http://schemas.openxmlformats.org/',rel=ns+'officeDocument/2006/relationships',main=ns+'spreadsheetml/2006/main'
 const mime='application/vnd.openxmlformats-officedocument.spreadsheetml.'
 const relationships=body=>'<Relationships xmlns="'+ns+'package/2006/relationships">'+body+'</Relationships>'
 const files={'_rels/.rels':relationships('<Relationship Id="rId1" Type="'+rel+'/officeDocument" Target="xl/workbook.xml"/>')}
 let links='',tabs='',types=''
 Object.entries(sheets).forEach(([title,rows],j)=>{
   const n=j+1,name='worksheets/sheet'+n+'.xml'
   links+='<Relationship Id="rId'+n+'" Type="'+rel+'/worksheet" Target="'+name+'"/>'
   tabs+='<sheet name="'+esc(title)+'" sheetId="'+n+'" r:id="rId'+n+'"/>'
   types+='<Override PartName="/xl/'+name+'" ContentType="'+mime+'worksheet+xml"/>'
   files['xl/'+name]='<worksheet xmlns="'+main+'"><sheetViews><sheetView workbookViewId="0"><pane ySplit="1" topLeftCell="A2" state="frozen"/></sheetView></sheetViews><cols><col min="1" max="32" width="22" customWidth="1"/></cols><sheetData>'+
     rows.map((row,i)=>'<row r="'+(i+1)+'">'+row.map(v=>Number.isFinite(v)?'<c><v>'+v+'</v></c>':'<c t="inlineStr"><is><t>'+esc(v)+'</t></is></c>').join('')+'</row>').join('')+'</sheetData></worksheet>'
 })
 files['xl/workbook.xml']='<workbook xmlns="'+main+'" xmlns:r="'+rel+'"><sheets>'+tabs+'</sheets></workbook>'
 files['xl/_rels/workbook.xml.rels']=relationships(links)
 files['[Content_Types].xml']='<Types xmlns="'+ns+'package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="'+mime+'sheet.main+xml"/>'+types+'</Types>'
 return archive(files)
}
export async function graphImage(svg,title,copy){
 const clone=svg.cloneNode(true)
 const originals=[svg,...svg.querySelectorAll('*')]
 ;[clone,...clone.querySelectorAll('*')].forEach((el,i)=>{
   const css=getComputedStyle(originals[i])
   for(const key of ['color','fill','stroke','stroke-width','font-family','font-size','font-weight','text-anchor','opacity','stroke-dasharray'])el.style.setProperty(key,css.getPropertyValue(key))
 })
 const {width,height}=svg.viewBox.baseVal
 clone.setAttribute('width',width);clone.setAttribute('height',height)
 const img=new Image()
 img.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(new XMLSerializer().serializeToString(clone))
 await img.decode()
 const c=document.createElement('canvas'),g=c.getContext('2d')
 const k=1800/width;c.width=1800;c.height=height*k+150
 g.fillStyle='#fff';g.fillRect(0,0,c.width,c.height)
 g.fillStyle='#123453';g.font='bold 34px sans-serif';g.fillText(title,30,52,1740)
 g.drawImage(img,0,82,1800,height*k)
 g.font='25px sans-serif';g.fillText('Praise Koobee   /   DOE Lab     •     Simulated study',30,c.height-24)
 const blob=await new Promise(resolve=>c.toBlob(resolve))
 if(copy)try{await navigator.clipboard.write([new ClipboardItem({'image/png':blob})]);return 'Chart copied'}catch{}
 download('DOE-chart.png',blob);return copy?'Clipboard unavailable. PNG saved.':'PNG saved'
}
