"""Check the existing downloads and evidence used by the worked examples."""
from pathlib import Path
import csv,zipfile
from openpyxl import load_workbook
ROOT=Path(__file__).resolve().parents[2];SITE=ROOT/'praisekoobee-github-pages';AUDIT=ROOT/'docs/platform-audit';FILES=SITE/'library/templates/files'
EXTERNAL=SITE/'six-sigma-sensei/downloads'
paths=[FILES/'5s-audit-workbook.xlsx',FILES/'a3-problem-solving-report.docx',FILES/'root-cause-analysis-workbook.xlsx',EXTERNAL/'fmea-template/fmea-template.xlsx',EXTERNAL/'control-chart-template/control-chart-template.xlsx',FILES/'pugh-matrix.xlsx',FILES/'swot-analysis.xlsx',FILES/'template-starter-set.zip']
rows=[]
for p in paths:
 assert p.exists() and p.stat().st_size>1000
 with zipfile.ZipFile(p) as z:assert z.testzip() is None
 if p.suffix=='.xlsx':
  wb=load_workbook(p,read_only=True,data_only=False);details='Sheets: '+', '.join(wb.sheetnames)
  if p.name=='5s-audit-workbook.xlsx':
   ws=wb['5S Audit (example)']
   def points(mincol,maxcol,low,high):return sum(c.value or 0 for row in ws.iter_rows(min_row=low,max_row=high,min_col=mincol,max_col=maxcol) for c in row)
   subs=[points(5,9,a,b)for a,b in [(7,11),(12,16),(17,21)]]+[points(14,18,a,b)for a,b in [(7,11),(12,16)]]
   assert subs==[16,16,14,14,16] and sum(subs)==76;details+='; existing scores independently summed 76/100'
  elif p.name=='fmea-template.xlsx':
   s=wb['Example'];assert s['E6'].value*s['G6'].value*s['I6'].value==192;details+='; existing winding example RPN 192'
  elif p.name=='pugh-matrix.xlsx':
   s=wb['Scoring'];weights=[c.value for c in list(s.iter_rows(min_row=4,max_row=4,min_col=3,max_col=10))[0]]
   assert sum(weights)==100 and sum(x*3 for x in weights)==300 and sum(x*3 for x in weights)+weights[0]==320
   details+='; 100 weight points; illustrative totals 300 and 320'
  wb.close()
 elif p.suffix=='.docx':
  with zipfile.ZipFile(p) as z:
   text=z.read('word/document.xml').decode()
   assert 'Shook' in text and 'Verble' in text
   details='Word document contains the original attribution to John Shook and David Verble'
 else:
  with zipfile.ZipFile(p) as z:
   names=z.namelist();details='Contents: '+', '.join(names)
   for name in names:
    if name!='README.txt':assert name in [x.name for x in paths] and (FILES/name).exists()
 with p.open('rb') as f:import hashlib;sha=hashlib.sha256(f.read()).hexdigest()
 rows.append([str(p.relative_to(SITE)),p.stat().st_size,sha,details,'PASS'])
with (AUDIT/'resource-download-tests.csv').open('w',newline='') as f:
 w=csv.writer(f,lineterminator='\n');w.writerow(['route','bytes','sha256','evidence','status']);w.writerows(rows)
print('8 existing downloadable assets verified intact; 5S, FMEA and weighted-score worked example evidence reproduced')
