import sys
from playwright.sync_api import sync_playwright
with sync_playwright() as w:
 b=w.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox','--disable-gpu'])
 p=b.new_page(ignore_https_errors=True)
 errors=[]
 p.on('pageerror',lambda e:errors.append(str(e)))
 p.goto(sys.argv[1],wait_until='domcontentloaded')
 p.wait_for_selector('#scenario')
 for scenario in range(10):
  print(scenario+1,p.evaluate("""sc=>{
    const check=(ok,msg)=>{if(!ok)throw Error(msg+' chart '+plan)}
    const result=[]
    for(let j=0;j<3;j++){
      $('plan').selectedIndex=j
      $('scenario').selectedIndex=sc
      reset()
      tab=6
      for(let k=0;k<20;k++)step()
      const prod=rows.slice(base)
      result.push([prod.filter(r=>r.rules.length).length,prod.filter(r=>r.spreadRules.length).length])
      check(prod.every(r=>Number.isFinite(r.m)&&Number.isFinite(r.v)),'missing')
      for(tab=0;tab<=6;tab++){
        for(let k=0;k<(tab===3?6:1);k++){
          kind=k;view()
          check(!/NaN|Infinity|undefined/.test($('view').innerHTML),'bad output tab '+tab)
        }
      }
      tab=0
      $('hold').click()
      $('cause').selectedIndex=sc>=4?sc+2:sc+1
      $('diagnose').click()
      check(checked,'diagnosis')
      if(sc===3){$('release').click();continue}
      $('fix').click()
      check(repaired&&!held,'repair')
      for(let i=0;i<6;i++)step()
      check(profile(27)[1]===.035,'spread')
      tab=1;view()
      check($('scopeInfo').textContent.includes('S1–S26'),'full shift')
      $('scope').value='after';$('scope').onchange({target:$('scope')})
      check($('scopeInfo').textContent.includes('S21–S26'),'recovery')
      const summary=$('scopeInfo').textContent
      tab=5;view()
      check($('scopeInfo').textContent===summary,'sixpack')
    }
    return result
  }""",scenario),flush=True)
 assert not errors,errors
 b.close()
