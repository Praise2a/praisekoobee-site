from playwright.sync_api import sync_playwright
import sys
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
 p=b.new_page(ignore_https_errors=True)
 p.on('pageerror',lambda e: print('ERR',str(e)[:160],flush=True))
 import json,csv
 from pathlib import Path
 def instrument(route):
  res=route.fetch()
  route.fulfill(response=res,body=res.text()+"""\nwindow.verify=()=>({s:studies[k],l:lessons[k],n:rows.length,c:columns})""")
 p.route('**/app.js*',instrument)
 p.goto(sys.argv[1])
 p.wait_for_selector('.tracks:not([inert]) ~ #analysisArea[aria-busy="false"]:not([inert]) #steps button:not([disabled])')
 result=p.evaluate("""async()=>{
 const $=id=>document.getElementById(id),labs=[],tasks=[]
 for(let i=0;i<$('method').options.length;i++){
  $('method').value=i;$('method').onchange()
  const {s,l,n,c}=verify()
  const section=j=>{$('steps').children[j].click();return $('brief').textContent}
  const math=section(2).includes('Conditions and limits')&&!!$('brief').querySelector('math')
  const guide=section(4)&&!!$('brief').querySelector('a[href^="https://support.minitab.com"]')
  const roles=section(3)
  const end=section(9)
  const checks=[s.problem,s.aim,s.impact,n&&c.length&&s.sample,roles&&$('response').options.length,math,l[3],guide,$('result').textContent,$('result').querySelector('table'),$('plot').querySelector('svg'),s.read,s.act,l[6]&&end.includes('Common mistake'),end.includes('Independent practice'),l[4]&&l[5]&&l[6]&&l[7]&&l[5]!==l[6]&&$('options').children.length>=2,!$('actions').hidden]
  labs.push(checks.map(Boolean))
 }
 $('fieldOpen').click()
 for(const f of [...$('family').options]){
  $('family').value=f.value;$('family').onchange()
  for(const opt of [...$('exercise').options]){
   $('exercise').value=opt.value;$('exercise').onchange()
   const field=$('fieldwork'),rel=$('related').nextElementSibling
   const task=field.textContent.includes('Independent practice')
   tasks[+opt.value]=[task,field.querySelector('h2'),task,field.querySelector('a[download]'),task,task,task,field.querySelector('a[href^="https://support.minitab.com"]'),rel.querySelector('input,select,button,textarea'),rel.querySelector('table'),rel.querySelector('svg'),field.querySelector('[data-note]'),field.querySelector('[data-note]'),$('explain'),task,$('choices').children.length===2,$('reportEntry')].map(Boolean)
  }
 }
 return [labs,tasks]
 }""")
 lab_data,tasks=result
 exec(Path('audit.py').read_text().split('report=f')[0])
 names=Path('SCOPE.md').read_text().split('## 7.')[-1].splitlines()[2:]
 out=csv.writer(open(sys.argv[2],'w'))
 out.writerow(['Family','Topic','Study IDs','Activity ID',*names])
 assert len(names)==17 and len(tasks)==127 and len(lab_data)==189
 issues=[]
 for i,t in enumerate(topics):
  ids=[j for j,v in enumerate(legacy) if v==i]+[j+len(legacy) for j,r in enumerate(modules) if [r[0],r[2]]==t[:2]]
  field=next((j for j,v in enumerate(desktop) if v[:2]==t[:2]),None)
  checks=[all(lab_data[j][k] for j in ids) for k in range(17)] if ids else tasks[field]
  status=['Present' if v else 'Review' for v in checks]
  if not ids:
   for j in [0,1,2,3,4,5,6,11,12,13,14]:
    if checks[j]:status[j]='Guided task'
   for j in [9,10]:
    if not checks[j]:status[j]='No default table' if j==9 else 'No default figure'
  if not all(checks):issues.append(i);print(i,t[:2],[j+1 for j,v in enumerate(status) if v=='Review'])
  out.writerow([*t[:2],str(ids),field,*status])
 assert not issues,issues
