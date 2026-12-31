// Offline SpreadsheetML workbook; user strings are inline strings, never formulas.
import {zip} from '../../../reliabilityworks/report-export.mjs?v=rw7';
const X='<?xml version="1.0" encoding="UTF-8" standalone="yes"?>',NS='http://schemas.openxmlformats.org/spreadsheetml/2006/main',REL='http://schemas.openxmlformats.org/officeDocument/2006/relationships';
const esc=s=>String(s??'').replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g,'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&apos;'}[c]));
const col=i=>{let s='';for(i++;i>0;i=Math.floor((i-1)/26))s=String.fromCharCode(65+(i-1)%26)+s;return s};
function worksheet(rows){
 const width=Math.max(1,...rows.map(r=>r.length)),cols=Array.from({length:width},(_,i)=>'<col min="'+(i+1)+'" max="'+(i+1)+'" width="'+(i===0?28:Math.min(52,Math.max(14,...rows.map(r=>Math.min(52,String(r[i]??'').length+3)))))+'" customWidth="1"/>').join('');
 const rd=rows.map((r,i)=>'<row r="'+(i+1)+'">'+r.map((v,j)=>{
  const a=' r="'+col(j)+(i+1)+'" s="'+(i===0?1:0)+'"';
  return typeof v==='number'&&Number.isFinite(v)?'<c'+a+'><v>'+v+'</v></c>':'<c'+a+' t="inlineStr"><is><t xml:space="preserve">'+esc(v)+'</t></is></c>';
 }).join('')+'</row>').join('');
 return X+'<worksheet xmlns="'+NS+'"><sheetViews><sheetView workbookViewId="0"/></sheetViews><cols>'+cols+'</cols><sheetData>'+rd+'</sheetData><pageMargins left="0.3" right="0.3" top="0.5" bottom="0.5" header="0.2" footer="0.2"/><pageSetup orientation="landscape" fitToWidth="1"/></worksheet>';
}
export function workbook(sheets){
 const files={};const styles=X+'<styleSheet xmlns="'+NS+'"><fonts count="2"><font><sz val="11"/><name val="Calibri"/></font><font><b/><color rgb="FFFFFFFF"/><sz val="11"/><name val="Calibri"/></font></fonts><fills count="3"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill><fill><patternFill patternType="solid"><fgColor rgb="FF14394D"/><bgColor indexed="64"/></patternFill></fill></fills><borders count="1"><border/></borders><cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs><cellXfs count="2"><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/><xf numFmtId="0" fontId="1" fillId="2" borderId="0" xfId="0" applyFill="1" applyFont="1"/></cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>';
 const rels=items=>X+'<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">'+items.map(([id,t,p])=>'<Relationship Id="'+id+'" Type="'+REL+'/'+t+'" Target="'+p+'"/>').join('')+'</Relationships>';
 files['[Content_Types].xml']=X+'<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>'+sheets.map((_,i)=>'<Override PartName="/xl/worksheets/sheet'+(i+1)+'.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>').join('')+'</Types>';
 files['_rels/.rels']=rels([['rId1','officeDocument','xl/workbook.xml']]);
 files['xl/workbook.xml']=X+'<workbook xmlns="'+NS+'" xmlns:r="'+REL+'"><sheets>'+sheets.map(([n],i)=>'<sheet name="'+esc(n.slice(0,31))+'" sheetId="'+(i+1)+'" r:id="rId'+(i+1)+'"/>').join('')+'</sheets></workbook>';
 files['xl/_rels/workbook.xml.rels']=rels([...sheets.map((_,i)=>['rId'+(i+1),'worksheet','worksheets/sheet'+(i+1)+'.xml']),['rId'+(sheets.length+1),'styles','styles.xml']]);
 files['xl/styles.xml']=styles;sheets.forEach(([,r],i)=>files['xl/worksheets/sheet'+(i+1)+'.xml']=worksheet(r));
 return zip(files);
}
