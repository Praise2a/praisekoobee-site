import {chartPNG,seriesInfo} from './report-chart.mjs?v=rw7'
// Minimal offline Office Open XML packages; uncompressed ZIP keeps compatibility and no CDN dependencies.
const enc=new TextEncoder()
const xml=s=>String(s??'').replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g,'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&apos;'}[c]))
const header='<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
const ns='http://schemas.openxmlformats.org'
const u16=(v,o,n)=>v.setUint16(o,n,true),u32=(v,o,n)=>v.setUint32(o,n>>>0,true)
const crcTable=Array.from({length:256},(_,i)=>{for(let j=0;j<8;j++)i=(i&1?0xedb88320:0)^(i>>>1);return i>>>0})
const crc=b=>{let x=0xffffffff;for(const k of b)x=crcTable[(x^k)&255]^(x>>>8);return (x^0xffffffff)>>>0}
export function zip(files){
 let offset=0,centralSize=0;const local=[],central=[]
 for(const [name,value]of Object.entries(files)){
  const n=enc.encode(name),data=typeof value==='string'?enc.encode(value):value,h=new Uint8Array(30+n.length),v=new DataView(h.buffer),sum=crc(data)
  u32(v,0,0x04034b50);u16(v,4,20);u16(v,6,0x800);u32(v,14,sum);u32(v,18,data.length);u32(v,22,data.length);u16(v,26,n.length);h.set(n,30)
  const c=new Uint8Array(46+n.length),d=new DataView(c.buffer);u32(d,0,0x02014b50);u16(d,4,20);u16(d,6,20);u16(d,8,0x800);u32(d,16,sum);u32(d,20,data.length);u32(d,24,data.length);u16(d,28,n.length);u32(d,42,offset);c.set(n,46)
  local.push(h,data);central.push(c);offset+=h.length+data.length;centralSize+=c.length
 }
 const e=new Uint8Array(22),d=new DataView(e.buffer);u32(d,0,0x06054b50);u16(d,8,central.length);u16(d,10,central.length);u32(d,12,centralSize);u32(d,16,offset)
 const output=new Uint8Array(offset+centralSize+22);let at=0
 for(const x of [...local,...central,e]){output.set(x,at);at+=x.length}return output
}
const contentTypes=overrides=>header+'<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Default Extension="png" ContentType="image/png"/>'+overrides.map(([p,t])=>'<Override PartName="/'+p+'" ContentType="'+t+'"/>').join('')+'</Types>'
const rels=rows=>header+'<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">'+rows.map(([id,type,target])=>'<Relationship Id="'+id+'" Type="'+ns+'/officeDocument/2006/relationships/'+type+'" Target="'+target+'"/>').join('')+'</Relationships>'
const w=(t,style='')=>'<w:p>'+(style?'<w:pPr><w:pStyle w:val="'+style+'"/></w:pPr>':'')+'<w:r><w:t xml:space="preserve">'+xml(t)+'</w:t></w:r></w:p>'
const tableWord=rows=>'<w:tbl><w:tblPr><w:tblW w:w="0" w:type="auto"/><w:tblBorders>'+['top','left','bottom','right','insideH','insideV'].map(x=>'<w:'+x+' w:val="single" w:sz="4" w:color="CBD5DC"/>').join('')+'</w:tblBorders></w:tblPr>'+rows.map((row,i)=>'<w:tr><w:trPr><w:cantSplit/>'+(i===0?'<w:tblHeader/>':'')+'</w:trPr>'+row.map(x=>'<w:tc><w:tcPr>'+(i===0?'<w:shd w:fill="DCEDEB"/>':'')+'</w:tcPr>'+w(x)+'</w:tc>').join('')+'</w:tr>').join('')+'</w:tbl>'
export function docx(report){
 const chart=chartPNG(report),info=seriesInfo(report),drawing=chart?w(info.caption)+('<w:p><w:r><w:drawing><wp:inline xmlns:wp="http://schemas.openxmlformats.org/drawingml/2006/wordprocessingDrawing"><wp:extent cx="5486400" cy="2143125"/><wp:docPr id="1" name="Recorded trend"/><a:graphic xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main"><a:graphicData uri="http://schemas.openxmlformats.org/drawingml/2006/picture"><pic:pic xmlns:pic="http://schemas.openxmlformats.org/drawingml/2006/picture"><pic:nvPicPr><pic:cNvPr id="1" name="Trend.png"/><pic:cNvPicPr/></pic:nvPicPr><pic:blipFill><a:blip xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" r:embed="rId2"/><a:stretch><a:fillRect/></a:stretch></pic:blipFill><pic:spPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="5486400" cy="2143125"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></pic:spPr></pic:pic></a:graphicData></a:graphic></wp:inline></w:drawing></w:r></w:p>'):''
 const wide=report.sections.some(s=>s.head.length>=8),page=wide?'<w:pgSz w:w="15840" w:h="12240" w:orient="landscape"/>':'<w:pgSz w:w="12240" w:h="15840"/>';const body=w(report.title,'Title')+w(report.subtitle)+drawing+report.sections.map(s=>w(s.title,'Heading1')+(s.note?w(s.note):'')+(s.rows?.length?tableWord([s.head,...s.rows]):'')).join('')+w('Training simulation. Results are not physical equipment or safety certification.')
 return zip({...(chart?{'word/media/trend.png':chart}:{}),'[Content_Types].xml':contentTypes([['word/document.xml','application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml'],['word/styles.xml','application/vnd.openxmlformats-officedocument.wordprocessingml.styles+xml']]),'_rels/.rels':rels([['rId1','officeDocument','word/document.xml']]),'word/document.xml':header+'<w:document xmlns:w="'+ns+'/wordprocessingml/2006/main"><w:body>'+body+'<w:sectPr>'+page+'<w:pgMar w:top="720" w:right="720" w:bottom="720" w:left="720" w:header="360" w:footer="360" w:gutter="0"/></w:sectPr></w:body></w:document>','word/_rels/document.xml.rels':rels([['rId1','styles','styles.xml'],...(chart?[['rId2','image','media/trend.png']]:[])]),'word/styles.xml':header+'<w:styles xmlns:w="'+ns+'/wordprocessingml/2006/main"><w:style w:type="paragraph" w:styleId="Title"><w:name w:val="Title"/><w:rPr><w:b/><w:sz w:val="36"/><w:color w:val="123D49"/></w:rPr></w:style><w:style w:type="paragraph" w:styleId="Heading1"><w:name w:val="heading 1"/><w:rPr><w:b/><w:sz w:val="28"/><w:color w:val="006B64"/></w:rPr></w:style></w:styles>'})
}
const colName=n=>{let out='';for(n++;n;n=Math.floor((n-1)/26))out=String.fromCharCode(65+(n-1)%26)+out;return out}
export function xlsx(report){
 const sheets=[],files={},chart=chartPNG(report),info=seriesInfo(report)
 const sections=[{title:'Summary',head:['Report','Period'],rows:[[report.title,report.subtitle],...(info?[[info.caption]]:[])]},...report.sections,...(info?[{title:'Trend data',head:['Time',info.label],rows:info.series}]:[])]
 sections.forEach((s,i)=>{
  const name=s.title.replace(/[\\/\[\]:*?]/g,' ').slice(0,26)+' '+(i+1),path='xl/worksheets/sheet'+(i+1)+'.xml'
  sheets.push({name,path})
  const rows=[[s.title],...(s.note?[[s.note]]:[]),s.head||[],...(s.rows||[])],headerIndex=s.note?2:1,cols=Math.max(1,...rows.map(r=>r.length)),widths=Array.from({length:cols},(_,j)=>Math.max(14,Math.min(55,Math.max(0,...rows.slice(headerIndex).map(r=>String(r[j]??'').length))+2)))
  files[path]=header+'<worksheet xmlns="'+ns+'/spreadsheetml/2006/main"><sheetPr><pageSetUpPr fitToPage="1"/></sheetPr><sheetViews><sheetView workbookViewId="0"><pane ySplit="'+(headerIndex+1)+'" topLeftCell="A'+(headerIndex+2)+'" activePane="bottomLeft" state="frozen"/></sheetView></sheetViews><cols>'+widths.map((v,j)=>'<col min="'+(j+1)+'" max="'+(j+1)+'" width="'+v+'" customWidth="1"/>').join('')+'</cols><sheetData>'+rows.map((r,k)=>'<row r="'+(k+1)+'" ht="'+Math.min(300,Math.max(19,...r.map((v,j)=>Math.ceil(String(v??'').length/Math.max(8,widths[j]-2))*16)))+'" customHeight="1">'+r.map((v,j)=>typeof v==='number'&&Number.isFinite(v)?'<c r="'+colName(j)+(k+1)+'" s="'+(k===0?1:k===headerIndex?2:3)+'"><v>'+v+'</v></c>':'<c r="'+colName(j)+(k+1)+'" s="'+(k===0?1:k===headerIndex?2:3)+'" t="inlineStr"><is><t xml:space="preserve">'+xml(v)+'</t></is></c>').join('')+'</row>').join('')+'</sheetData><pageMargins left="0.25" right="0.25" top="0.5" bottom="0.5" header="0.2" footer="0.2"/><pageSetup orientation="landscape" fitToWidth="1" fitToHeight="0" paperSize="1"/>'+(i===0&&chart?'<drawing xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" r:id="rId1"/>':'')+'</worksheet>' 
 })
 if(chart){
  files['xl/media/trend.png']=chart
  files['xl/worksheets/_rels/sheet1.xml.rels']=rels([['rId1','drawing','../drawings/drawing1.xml']])
  files['xl/drawings/_rels/drawing1.xml.rels']=rels([['rId1','image','../media/trend.png']])
  files['xl/drawings/drawing1.xml']=header+'<xdr:wsDr xmlns:xdr="http://schemas.openxmlformats.org/drawingml/2006/spreadsheetDrawing" xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><xdr:oneCellAnchor><xdr:from><xdr:col>0</xdr:col><xdr:colOff>0</xdr:colOff><xdr:row>6</xdr:row><xdr:rowOff>0</xdr:rowOff></xdr:from><xdr:ext cx="6096000" cy="2381250"/><xdr:pic><xdr:nvPicPr><xdr:cNvPr id="1" name="Recorded trend"/><xdr:cNvPicPr/></xdr:nvPicPr><xdr:blipFill><a:blip r:embed="rId1"/><a:stretch><a:fillRect/></a:stretch></xdr:blipFill><xdr:spPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="6096000" cy="2381250"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></xdr:spPr></xdr:pic><xdr:clientData/></xdr:oneCellAnchor></xdr:wsDr>'
 }
 files['[Content_Types].xml']=contentTypes([...(chart?[['xl/drawings/drawing1.xml','application/vnd.openxmlformats-officedocument.drawing+xml']]:[]),['xl/styles.xml','application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml'],['xl/workbook.xml' ,'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml'],...sheets.map(s=>[s.path,'application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml'])])
 files['_rels/.rels']=rels([['rId1','officeDocument','xl/workbook.xml']]);files['xl/_rels/workbook.xml.rels']=rels([...sheets.map((s,i)=>['rId'+(i+1),'worksheet',s.path.slice(3)]),['rId'+(sheets.length+1),'styles','styles.xml']]);files['xl/styles.xml']=header+'<styleSheet xmlns="'+ns+'/spreadsheetml/2006/main"><fonts count="3"><font><sz val="11"/><name val="Arial"/></font><font><b/><sz val="14"/><color rgb="FF123D49"/><name val="Arial"/></font><font><b/><sz val="11"/><color rgb="FFFFFFFF"/><name val="Arial"/></font></fonts><fills count="3"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill><fill><patternFill patternType="solid"><fgColor rgb="FF006B64"/><bgColor indexed="64"/></patternFill></fill></fills><borders count="1"><border><left/><right/><top/><bottom/><diagonal/></border></borders><cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs><cellXfs count="4"><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/><xf numFmtId="0" fontId="1" fillId="0" borderId="0" xfId="0" applyAlignment="1"><alignment wrapText="1" vertical="top"/></xf><xf numFmtId="0" fontId="2" fillId="2" borderId="0" xfId="0" applyAlignment="1"><alignment wrapText="1" vertical="center"/></xf><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0" applyAlignment="1"><alignment wrapText="1" vertical="top"/></xf></cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>'
 files['xl/workbook.xml']=header+'<workbook xmlns="'+ns+'/spreadsheetml/2006/main" xmlns:r="'+ns+'/officeDocument/2006/relationships"><sheets>'+sheets.map((s,i)=>'<sheet name="'+xml(s.name)+'" sheetId="'+(i+1)+'" r:id="rId'+(i+1)+'"/>').join('')+'</sheets></workbook>'
 return zip(files)
}
const aNS=ns+'/drawingml/2006/main',pNS=ns+'/presentationml/2006/main',rNS=ns+'/officeDocument/2006/relationships'
const spTree='<p:nvGrpSpPr><p:cNvPr id="1" name=""/><p:cNvGrpSpPr/><p:nvPr/></p:nvGrpSpPr><p:grpSpPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="0" cy="0"/><a:chOff x="0" y="0"/><a:chExt cx="0" cy="0"/></a:xfrm></p:grpSpPr>'
function textShape(id,x,y,w,h,lines,size,color){
 return '<p:sp><p:nvSpPr><p:cNvPr id="'+id+'" name="Report text '+id+'"/><p:cNvSpPr txBox="1"/><p:nvPr/></p:nvSpPr><p:spPr><a:xfrm><a:off x="'+x+'" y="'+y+'"/><a:ext cx="'+w+'" cy="'+h+'"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom><a:noFill/></p:spPr><p:txBody><a:bodyPr wrap="square"/><a:lstStyle/>'+lines.map(t=>'<a:p><a:r><a:rPr lang="en-US" sz="'+size+'"><a:solidFill><a:srgbClr val="'+color+'"/></a:solidFill></a:rPr><a:t>'+xml(t)+'</a:t></a:r></a:p>').join('')+'</p:txBody></p:sp>'
}
function slide(title,lines,footer,chart=false){
 const picture=chart?'<p:pic><p:nvPicPr><p:cNvPr id="8" name="Recorded trend"/><p:cNvPicPr/><p:nvPr/></p:nvPicPr><p:blipFill><a:blip r:embed="rId2"/><a:stretch><a:fillRect/></a:stretch></p:blipFill><p:spPr><a:xfrm><a:off x="1100000" y="2400000"/><a:ext cx="9600000" cy="3750000"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></p:spPr></p:pic>':'' 
 return header+'<p:sld xmlns:a="'+aNS+'" xmlns:r="'+rNS+'" xmlns:p="'+pNS+'"><p:cSld><p:bg><p:bgPr><a:solidFill><a:srgbClr val="F2F6F8"/></a:solidFill><a:effectLst/></p:bgPr></p:bg><p:spTree>'+spTree+textShape(2,450000,300000,11200000,900000,[title],3000,'123D49')+textShape(3,450000,1450000,11200000,4800000,lines,1800,'183343')+picture+textShape(4,450000,6400000,11200000,420000,[footer],1000,'527283')+'</p:spTree></p:cSld><p:clrMapOvr><a:masterClrMapping/></p:clrMapOvr></p:sld>'
}
export function pptx(report){
 const chart=chartPNG(report),info=seriesInfo(report),decks=[{title:report.title,lines:[report.subtitle,'ReliabilityWorks · Maintenance management','Management decision support · simulated results']}]
 if(chart)decks.push({title:'Recorded trend',lines:[info.caption],chart:true})
 for(const s of report.sections){
  const rowLines=r=>String(r).match(/.{1,96}(?:\s|$)|.{1,96}/g)||[''];const lines=[...(s.note?rowLines(s.note):[]),...(s.head?.length?rowLines(s.head.join('  |  ')):[]),...(s.rows||[]).flatMap(r=>rowLines(r.join('  |  ')))]
  if(!lines.length)lines.push('No recorded evidence in this period.')
  for(let k=0;k<lines.length;k+=6)decks.push({title:s.title+(k?' (continued)':''),lines:lines.slice(k,k+6)})
 }
 const files={},overrides=[['ppt/presentation.xml','application/vnd.openxmlformats-officedocument.presentationml.presentation.main+xml'],['ppt/slideMasters/slideMaster1.xml','application/vnd.openxmlformats-officedocument.presentationml.slideMaster+xml'],['ppt/slideLayouts/slideLayout1.xml','application/vnd.openxmlformats-officedocument.presentationml.slideLayout+xml'],['ppt/theme/theme1.xml','application/vnd.openxmlformats-officedocument.theme+xml']]
 decks.forEach((d,i)=>{const n=i+1,path='ppt/slides/slide'+n+'.xml';files[path]=slide(d.title,d.lines,'ReliabilityWorks · '+n+' / '+decks.length,d.chart);files['ppt/slides/_rels/slide'+n+'.xml.rels']=rels([['rId1','slideLayout','../slideLayouts/slideLayout1.xml'],...(d.chart?[['rId2','image','../media/trend.png']]:[])]);overrides.push([path,'application/vnd.openxmlformats-officedocument.presentationml.slide+xml'])})
 if(chart)files['ppt/media/trend.png']=chart;files['[Content_Types].xml']=contentTypes(overrides);files['_rels/.rels']=rels([['rId1','officeDocument','ppt/presentation.xml']])
 files['ppt/_rels/presentation.xml.rels']=rels([['rId1','slideMaster','slideMasters/slideMaster1.xml'],...decks.map((_,i)=>['rId'+(i+2),'slide','slides/slide'+(i+1)+'.xml'])])
 files['ppt/presentation.xml']=header+'<p:presentation xmlns:a="'+aNS+'" xmlns:r="'+rNS+'" xmlns:p="'+pNS+'"><p:sldMasterIdLst><p:sldMasterId id="2147483648" r:id="rId1"/></p:sldMasterIdLst><p:sldIdLst>'+decks.map((_,i)=>'<p:sldId id="'+(256+i)+'" r:id="rId'+(i+2)+'"/>').join('')+'</p:sldIdLst><p:sldSz cx="12192000" cy="6858000" type="screen16x9"/><p:notesSz cx="6858000" cy="9144000"/></p:presentation>'
 const cmap='<p:clrMap accent1="accent1" accent2="accent2" accent3="accent3" accent4="accent4" accent5="accent5" accent6="accent6" bg1="lt1" bg2="lt2" folHlink="folHlink" hlink="hlink" tx1="dk1" tx2="dk2"/>'
 files['ppt/slideMasters/slideMaster1.xml']=header+'<p:sldMaster xmlns:a="'+aNS+'" xmlns:r="'+rNS+'" xmlns:p="'+pNS+'"><p:cSld><p:spTree>'+spTree+'</p:spTree></p:cSld>'+cmap+'<p:sldLayoutIdLst><p:sldLayoutId id="2147483649" r:id="rId1"/></p:sldLayoutIdLst><p:txStyles><p:titleStyle/><p:bodyStyle/><p:otherStyle/></p:txStyles></p:sldMaster>'
 files['ppt/slideMasters/_rels/slideMaster1.xml.rels']=rels([['rId1','slideLayout','../slideLayouts/slideLayout1.xml'],['rId2','theme','../theme/theme1.xml']])
 files['ppt/slideLayouts/slideLayout1.xml']=header+'<p:sldLayout xmlns:a="'+aNS+'" xmlns:r="'+rNS+'" xmlns:p="'+pNS+'" type="blank" preserve="1"><p:cSld name="Blank"><p:spTree>'+spTree+'</p:spTree></p:cSld><p:clrMapOvr><a:masterClrMapping/></p:clrMapOvr></p:sldLayout>'
 files['ppt/slideLayouts/_rels/slideLayout1.xml.rels']=rels([['rId1','slideMaster','../slideMasters/slideMaster1.xml']])
 const colors={dk1:'123D49',lt1:'FFFFFF',dk2:'183343',lt2:'F2F6F8',accent1:'006B64',accent2:'1976A0',accent3:'E89330',accent4:'7A8895',accent5:'AA5030',accent6:'57876E',hlink:'006B64',folHlink:'587B88'}
 files['ppt/theme/theme1.xml']=header+'<a:theme xmlns:a="'+aNS+'" name="ReliabilityWorks"><a:themeElements><a:clrScheme name="Industrial">'+Object.entries(colors).map(([k,v])=>'<a:'+k+'><a:srgbClr val="'+v+'"/></a:'+k+'>').join('')+'</a:clrScheme><a:fontScheme name="Industrial"><a:majorFont><a:latin typeface="Arial"/><a:ea typeface=""/><a:cs typeface=""/></a:majorFont><a:minorFont><a:latin typeface="Arial"/><a:ea typeface=""/><a:cs typeface=""/></a:minorFont></a:fontScheme><a:fmtScheme name="Simple"><a:fillStyleLst>'+Array(3).fill('<a:solidFill><a:schemeClr val="phClr"/></a:solidFill>').join('')+'</a:fillStyleLst><a:lnStyleLst>'+Array(3).fill('<a:ln w="9525"><a:solidFill><a:schemeClr val="phClr"/></a:solidFill><a:prstDash val="solid"/></a:ln>').join('')+'</a:lnStyleLst><a:effectStyleLst>'+Array(3).fill('<a:effectStyle><a:effectLst/></a:effectStyle>').join('')+'</a:effectStyleLst><a:bgFillStyleLst>'+Array(3).fill('<a:solidFill><a:schemeClr val="phClr"/></a:solidFill>').join('')+'</a:bgFillStyleLst></a:fmtScheme></a:themeElements></a:theme>'
 return zip(files)
}
export function csv(report){
 const cell=x=>{let v=String(x??'');if(typeof x==='string'&&/^[\s]*[=+@-]/.test(v))v="'"+v;return '"'+v.replaceAll('"','""')+'"'}
 return '\ufeff'+[[report.title],[report.subtitle],...report.sections.flatMap(s=>[[s.title],...(s.note?[[s.note]]:[]),s.head||[],...(s.rows||[]),[]]),...(report.series.length?[['Recorded trend'],['Time',report.seriesLabel],...report.series]:[])].map(r=>r.map(cell).join(',')).join('\r\n')
}
// A readable vector PDF using standard built-in typefaces. No external renderer.
const ascii=t=>String(t??'').normalize('NFKD').replace(/[^\x20-\x7e]/g,c=>({'–':'-','—':'-','≥':'>=','≤':'<=','×':'x','·':'|','’':"'",'“':'"','”':'"'}[c]||'?'))
const literal=t=>ascii(t).replace(/[\\()]/g,'\\$&')
const wrap=(t,n=96)=>{const words=ascii(t).split(/\s+/),lines=[];let l='';for(let w of words){while(w.length>n){if(l){lines.push(l);l=''}lines.push(w.slice(0,n));w=w.slice(n)}if(l&&l.length+w.length+1>n){lines.push(l);l=w}else l+=(l?' ':'')+w}if(l)lines.push(l);return lines.length?lines:['']}
export function pdf(report){
 const content=[{text:report.title,size:18,bold:true},{text:report.subtitle,size:10},{text:'',size:10}]
 for(const s of report.sections){content.push({text:s.title,size:14,bold:true});if(s.note)wrap(s.note).forEach(text=>content.push({text,size:10}));for(const row of [s.head||[],...(s.rows||[])])wrap(row.join(' | ')).forEach(text=>content.push({text,size:10}));content.push({text:'',size:10})}
 const pages=[];let commands=[],y=738
 const newPage=()=>{if(commands.length){pages.push(commands.join('\n'));commands=[]}y=738}
 const info=seriesInfo(report)
 if(info){commands.push('BT /F2 14 Tf 0.08 0.18 0.25 rg 42 738 Td (Recorded trend) Tj ET');wrap(info.caption,84).forEach((line,i)=>commands.push('BT /F1 10 Tf 42 '+(714-i*14)+' Td ('+literal(line)+') Tj ET'))
  const x=i=>50+510*i/Math.max(1,info.series.length-1),v=n=>450+190*(n-info.min)/(info.max-info.min)
  commands.push('0.82 0.88 0.90 RG 0.6 w');for(let i=0;i<=4;i++)commands.push('50 '+(450+i*47.5)+' m 560 '+(450+i*47.5)+' l S')
  commands.push('0.1 0.3 0.35 RG 1 w 50 640 m 50 450 l 560 450 l S','0 0.44 0.42 RG 2 w '+info.series.map((r,i)=>x(i).toFixed(2)+' '+v(r[1]).toFixed(2)+(i?' l':' m')).join(' ')+' S')
  if(info.series.length===1)commands.push('0 0.44 0.42 rg '+x(0)+' '+v(info.series[0][1])+' 4 4 re f')
  newPage()
 }
 for(const l of content){if(y<48)newPage();commands.push('BT /'+(l.bold?'F2':'F1')+' '+l.size+' Tf 0.08 0.18 0.25 rg 42 '+y+' Td ('+literal(l.text)+') Tj ET');y-=l.size+(l.bold?8:5)}
 newPage();if(!pages.length)pages.push('')
 const obj=['<< /Type /Catalog /Pages 2 0 R >>','<< /Type /Pages /Count '+pages.length+' /Kids ['+pages.map((_,i)=>(5+2*i)+' 0 R').join(' ')+'] >>','<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>','<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>']
 pages.forEach((c,i)=>{obj.push('<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Resources << /Font << /F1 3 0 R /F2 4 0 R >> >> /Contents '+(6+2*i)+' 0 R >>');const foot='\nBT /F1 9 Tf 42 24 Td (ReliabilityWorks | Page '+(i+1)+' of '+pages.length+') Tj ET';const stream=c+foot;obj.push('<< /Length '+enc.encode(stream).length+' >>\nstream\n'+stream+'\nendstream')})
 let result='%PDF-1.4\n',offset=[0];for(let i=0;i<obj.length;i++){offset.push(result.length);result+=(i+1)+' 0 obj\n'+obj[i]+'\nendobj\n'}const start=result.length;result+='xref\n0 '+offset.length+'\n0000000000 65535 f \n'+offset.slice(1).map(n=>String(n).padStart(10,'0')+' 00000 n \n').join('')+'trailer\n<< /Size '+offset.length+' /Root 1 0 R >>\nstartxref\n'+start+'\n%%EOF\n';return enc.encode(result)
}
