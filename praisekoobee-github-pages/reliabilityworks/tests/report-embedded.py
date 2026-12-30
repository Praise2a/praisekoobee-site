import subprocess,tempfile,pathlib
from docx import Document
from pptx import Presentation
from openpyxl import load_workbook
from pypdf import PdfReader
from PIL import Image
root=pathlib.Path(__file__).resolve().parents[1]
with tempfile.TemporaryDirectory() as tmp:
 code="""import {create,step,kpi} from './engine.mjs';import {enterpriseKPIs} from './enterprise.mjs';import {generateReport} from './reporting.mjs';import {docx,xlsx,pptx,pdf} from './report-export.mjs';import {chartPNG} from './report-chart.mjs';import fs from 'node:fs';const s=create();for(let i=0;i<48;i++)step(s);const r=generateReport(s,{kind:23,from:0,to:48,engine:kpi(s),enterprise:enterpriseKPIs(s)});if(!r.series.length)throw Error('missing observations');for(const [ext,fn] of Object.entries({docx,xlsx,pptx,pdf,png:chartPNG}))fs.writeFileSync(process.argv[1]+'/report.'+ext,fn(r));"""
 subprocess.run(['node','--input-type=module','-e',code,tmp],cwd=root,check=True)
 f=lambda ext:str(pathlib.Path(tmp)/('report.'+ext))
 assert len(Document(f('docx')).inline_shapes)==1
 x=load_workbook(f('xlsx'));assert len(x.worksheets[0]._images)==1 and any('Trend data' in n for n in x.sheetnames)
 assert any(s.shape_type==13 for sl in Presentation(f('pptx')).slides for s in sl.shapes)
 assert 'Recorded trend' in PdfReader(f('pdf')).pages[0].extract_text()
 Image.open(f('png')).verify()
print('PASS: actual 48-hour campaign reports contain embedded DOCX/XLSX/PPTX graphics and vector PDF trend.')
