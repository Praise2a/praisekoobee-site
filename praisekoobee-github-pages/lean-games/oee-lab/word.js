import {ImageRun,Document,Packer,Paragraph,TextRun,Table,TableRow,TableCell,Footer,PageNumber} from './word-lib.js'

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

export async function downloadKpis(s){
 const navy='153B57',teal='08766E'
 const text=(v,size=21,color=navy,bold=false)=>new TextRun({text:String(v),size,color,bold,font:'Calibri'})
 const para=(v,size=21,breakPage=false)=>new Paragraph({children:[text(v,size,navy,size>21)],pageBreakBefore:breakPage,spacing:{after:115,before:65}})
 function grid(rows){
  return new Table({width:{size:100,type:'pct'},margins:{top:60,bottom:60,left:70,right:70},
   rows:rows.map((row,i)=>new TableRow({cantSplit:true,tableHeader:i===0,children:row.map(val=>new TableCell({
    shading:{fill:i?i%2?'EAF3F6':'FFFFFF':navy},children:[new Paragraph({children:[text(val,18,i?navy:'FFFFFF',!i)]})]
   }))}))})
 }
 const f=v=>v.toLocaleString('en-US',{maximumFractionDigits:2})
 function plot(data,max,color,pareto=false){
  if(!data.length)return para('No values recorded for this period.')
  const canvas=document.createElement('canvas')
  canvas.width=1240;canvas.height=data.length*48+78
  const c=canvas.getContext('2d')
  c.fillStyle='white';c.fillRect(0,0,canvas.width,canvas.height)
  const x=270,w=690,scale=w/(max||1)
  c.font='22px Arial'
  for(let i=0;i<=4;i++){
   c.fillStyle='#dce6ec';c.fillRect(x+w*i/4,12,2,48*data.length)
   c.fillStyle='#345269';c.textAlign='center';c.fillText(f(max*i/4),x+w*i/4,canvas.height-24,154)
  }
  data.forEach(([name,v,l],i)=>{
   const y=22+48*i
   c.fillStyle='#153B57';c.textAlign='left';c.fillText(name,5,y+22,254)
   c.fillStyle=color;c.fillRect(x,y,v*scale,27)
   if(!pareto){c.fillStyle='#e6a432';c.fillRect(x+v*scale,y,l*scale,27)}
   c.fillStyle='#153B57';c.fillText(f(v)+(pareto?'  ·  '+f(l)+'%':'  /  '+f(l)),985,y+22,247)
  })
  if(pareto){
   c.beginPath();c.strokeStyle='#b74313';c.lineWidth=4
   data.forEach((r,i)=>c.lineTo(x+w*r[2]/100,35+i*48));c.stroke()
   data.forEach((r,i)=>{c.fillStyle='#b74313';c.beginPath();c.arc(x+w*r[2]/100,35+i*48,7,0,Math.PI*2);c.fill()})
   c.fillStyle='#b74313';c.textAlign='center';c.fillText('100%',x+w,canvas.height-2)
  }
  return new Paragraph({children:[new ImageRun({type:'png',data:Uint8Array.from(atob(canvas.toDataURL().split(',')[1]),v=>v.charCodeAt(0)),transformation:{width:591,height:Math.round(canvas.height*591/1240)}})]})
 }
 const blocks=[para('Pipe mill · '+s.title,30),para(s.scenario+'  |  Simulated production  |  '+s.kg+' kg per tube'),para(s.summary),
  grid([['Measure','Selected period','Same dates · baseline','Change (pp)'],...s.kpis]),
  para('Daily results',25),grid(s.daily),para('Production record',25),grid(s.log),
  para('A dash means the rate is undefined. Period rates use totals. Changes are in percentage points (pp).'),
  para('Daily OEE factors',30,true),para(s.title),grid(s.factors),para('Daily delay and quality log',25),grid(s.events),para('Speed is the running rate as a percentage of ideal. Performance also includes minor stops and whole-tube rounding.'),para('Capacity by stage',30,true),para(s.title),para('Values show remaining capacity / loss at this step. Gold marks the loss.'),
  para('Hours',24),plot(s.stages.map(r=>r.slice(0,3)),s.stages[0][1],'#16669b'),
  para('Metric tons',24),plot(s.stages.map(r=>[r[0],r[3],r[4]]),s.stages[0][3],'#08766e'),
  para('Capacity uses the ideal production rate. Only quality loss represents rejected pipe.')]
 for(const [i,chart] of s.charts.entries()){
  const data=chart.rows.map(r=>[r[0],chart.good?r[2]:r[1],r[4]])
  if(i%2===0)blocks.push(para('Pareto charts · '+s.title,25,true),para('Bars show quantities. The orange line and dots show cumulative share from 0% to 100%.'))
  blocks.push(para(chart.name+(chart.good?' · tubes':' · lost hours'),23),plot(data,data.reduce((a,r)=>a+r[1],0),chart.good?'#08766e':'#16669b',true))
 }
 const doc=new Document({title:s.title,sections:[{properties:{page:{margin:{left:1000,right:1000,top:880,bottom:880}}},footers:{default:new Footer({children:[new Paragraph({children:[text(s.title+'     /     ',17,teal),new TextRun({children:[PageNumber.CURRENT]})]})]})},children:blocks}]})
 const a=document.createElement('a')
 a.href=URL.createObjectURL(await Packer.toBlob(doc));a.download='Mill-KPI-'+s.title.replace(/[^a-z0-9-]+/gi,'-')+'.docx'
 a.click();setTimeout(()=>URL.revokeObjectURL(a.href),60000)
}
