"""24 report templates × all six browser exports, using an actual seeded campaign."""
import csv, json, os, pathlib, subprocess, sys, tempfile, zipfile
from docx import Document
from pptx import Presentation
from openpyxl import load_workbook
from pypdf import PdfReader
from PIL import Image
from playwright.sync_api import sync_playwright
root=pathlib.Path(__file__).resolve().parents[1]
code="""import {create,step,kpi,request,action,inspect,buy,fault} from './engine.mjs';import {enterpriseKPIs,expense} from './enterprise.mjs';import {reports,generateReport} from './reporting.mjs';import {ensureManagement} from './management.mjs';const s=create();ensureManagement(s);const o=request(s,3);for(const [tech,permit] of [[0,false],[0,true],[0,false]]){const e=action(s,o,tech,0,permit);if(e)throw Error(e)}while(o.state!==4)step(s);if(action(s,o,0,0,true))throw Error('close');buy(s,0,5,true);for(;s.h<48;)step(s);inspect(s,s.assets[3]);expense(s,2,275,'Period test service');fault(s,s.assets[3]);console.log(JSON.stringify({state:s,reports:reports.map((title,kind)=>generateReport(s,{kind,from:0,to:48,assetId:3,engine:kpi(s),enterprise:enterpriseKPIs(s)}))}));"""
data=json.loads(subprocess.check_output(['node','--input-type=module','-e',code],cwd=root))
assert len(data['reports'])==24
with sync_playwright() as w, tempfile.TemporaryDirectory() as tmp:
 b=w.chromium.launch(executable_path=os.environ['BROWSER'],args=['--no-sandbox','--disable-dev-shm-usage','--disable-webgl'])
 p=b.new_page(viewport={'width':1440,'height':900},accept_downloads=True);errors=[];p.on('pageerror',lambda e:errors.append(str(e)))
 p.set_default_timeout(10000);p.goto(sys.argv[1]);p.wait_for_selector('#strip button')
 p.evaluate("(s)=>localStorage.setItem('rw.campaign.1',JSON.stringify(s))",data['state']);p.reload();p.wait_for_selector('#strip button')
 p.locator('nav button[data-v="Reports"]').click()
 for k,r in enumerate(data['reports']):
  if k:
   p.reload();p.wait_for_selector('#strip button');p.locator('nav button[data-v="Reports"]').click()
  p.select_option('#mgReportKind',str(k));p.fill('#mgReportFrom','0');p.fill('#mgReportTo','48');p.select_option('#mgReportAsset','3');p.locator('[data-a="mgReport"]').evaluate('el=>el.click()')
  assert r['title'] in p.locator('.mg-report').inner_text()
  for fmt in ['DOCX','XLSX','PPTX','PDF','CSV','PNG']:
   print('Export',k,fmt,flush=True);
   with p.expect_download(timeout=10000) as download:p.locator('[data-a="mgReportExport"][data-v="'+fmt+'"]').evaluate('el=>el.click()')
   f=pathlib.Path(tmp)/(f'{k:02}.{fmt.lower()}');download.value.save_as(f);assert f.stat().st_size>80
   if fmt=='DOCX':
    d=Document(f);assert d.paragraphs[0].text==r['title'];assert len(d.inline_shapes)==int(bool(r['series']))
   elif fmt=='XLSX':
    x=load_workbook(f);assert x.worksheets[0]['A3'].value==r['title'];assert len(x.worksheets[0]._images)==int(bool(r['series']))
   elif fmt=='PPTX':
    q=Presentation(f);assert r['title'] in q.slides[0].shapes[0].text;assert any(s.shape_type==13 for sl in q.slides for s in sl.shapes)==bool(r['series'])
   elif fmt=='PDF':
    pdf=PdfReader(f);assert r['title'] in ''.join(x.extract_text() for x in pdf.pages)
   elif fmt=='CSV':
    rows=list(csv.reader(f.open(encoding='utf-8-sig')));assert rows[0]==[r['title']];assert all(any(row and row[0]==sec['title'] for row in rows) for sec in r['sections'])
   else:
    im=Image.open(f);assert im.size==(1280,720);im.verify()
  print(k+1,r['title'],'6 formats passed',flush=True)
 assert not errors,errors
 b.close()
print('PASS 24 reports × 6 native browser exports (144 downloads), actual 48-hour data.')
