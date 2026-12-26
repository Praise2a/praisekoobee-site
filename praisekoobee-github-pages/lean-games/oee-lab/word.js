import {Document,Packer,Paragraph,TextRun,Table,TableRow,TableCell,Footer,PageNumber} from './word-lib.js'

export async function downloadGuide(guide,study){
 const navy='143757',teal='076D68'
 const run=(text,opts={})=>new TextRun({text,font:'Calibri',size:22,color:navy,...opts})
 const paragraph=(children,opts={})=>new Paragraph({children,spacing:{after:125,line:285},...opts})
 const blocks=[
  paragraph([run('ENGINEERING LAB     /     ERW PIPE MILL',{bold:true,color:teal})]),
  paragraph([run('Shift review and delay classification',{size:36,bold:true})]),
  paragraph([run(study,{size:24,color:teal,bold:true})])
 ]
 for(const el of guide.querySelectorAll('h4,h5,p:not(.wordStatus),li,table')){
  if(el.tagName==='TABLE'){
   const count=el.rows[0].cells.length
   const widths=count===7?[1950,1000,1200,1200,1100,1100,1850]:
    el.matches('.delayMatrix')?[4300,1700,1700,1700]:[1250,3100,1350,3700]
   blocks.push(new Table({width:{size:9400,type:'dxa'},columnWidths:widths,layout:'fixed',
    margins:{top:80,bottom:80,left:90,right:90},
    rows:Array.from(el.rows,(row,i)=>new TableRow({tableHeader:i===0,cantSplit:true,
     children:Array.from(row.cells,(cell,j)=>new TableCell({width:{size:widths[j],type:'dxa'},shading:{fill:i?(i%2?'EDF5F7':'FFFFFF'):navy},
      children:[paragraph([run(cell.innerHTML.replaceAll('<br>',' ').replaceAll('\n',' '),{size:19,bold:i===0,color:i?navy:'FFFFFF'})],{spacing:{after:0}})]}))}))}))
  }else if(el.matches('h4,h5')){
   blocks.push(paragraph([run(el.textContent,{bold:true,size:el.matches('h4')?28:24,color:el.matches('h4')?navy:teal})],{keepNext:true,spacing:{before:220,after:110},pageBreakBefore:/^(Build the three|How to handle a mixed-volume)/.test(el.textContent)}))
  }else{
   const parts=Array.from(el.childNodes,n=>run(n.textContent,{bold:n.nodeName==='STRONG'}))
   if(el.matches('li'))parts.unshift(run('•  ',{bold:true,color:teal}))
   blocks.push(paragraph(parts,{widowControl:true}))
  }
 }
 const doc=new Document({title:'Pipe mill | Shift review',sections:[{
  properties:{page:{margin:{left:1150,right:1150,top:1080,bottom:1080}}},
  footers:{default:new Footer({children:[paragraph([run('PIPE MILL     /     OEE  ·  OOE  ·  TEEP                         ',{size:18,color:teal}),new TextRun({children:[PageNumber.CURRENT]})])]})},
  children:blocks
 }]})
 const url=URL.createObjectURL(await Packer.toBlob(doc))
 const a=document.createElement('a')
 a.href=url
 a.download='Pipe-Mill-Shift-Review.docx'
 a.click()
 setTimeout(()=>URL.revokeObjectURL(url),60000)
}
