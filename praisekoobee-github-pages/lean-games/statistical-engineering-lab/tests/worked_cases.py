from playwright.sync_api import sync_playwright
import sys
w=sync_playwright().start()
b=w.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
p=b.new_page(ignore_https_errors=True)
p.on('pageerror',lambda e:print(e))
p.goto(sys.argv[1]+'lean-games/statistical-engineering-lab/')
p.wait_for_selector('.tracks:not([inert])')
p.click('#mtOpen')
p.set_viewport_size(dict(width=390,height=850))
result = p.evaluate("""()=>{
 const errors=[],samples=new Set(),all=[...document.querySelectorAll('button.caseLink')].map(b=>b.dataset.example)
 for(const i of all){
 const el=document.querySelector('[data-example="'+i+'"]'),name=el.getAttribute('aria-label')
 el.click()
 const m=mtBody.querySelector('.worked')
 const answer=mtBody.querySelector('.answer')
 if(m){
  samples.add(mtBody.querySelector('textarea').value)
  if(!answer)errors.push([name,mtBody.querySelector('[role=status]').textContent])
  else{
   const button=answer.querySelector('button[type=button]');button.click()
   const field=answer.querySelector('input');field.value=answer.querySelector('[role=status]').textContent.split(' · ')[1].split('. ')[0]
   answer.querySelector('form').requestSubmit()
   if(!answer.textContent.includes('Correct.'))errors.push([name,'bad answer'])
  }
 }else if(!document.querySelector('.mt-value'))errors.push([name,mtBody.querySelector('[role=alert]').textContent])
 if(mtDialog.scrollWidth>mtDialog.clientWidth+2)errors.push([name,'overflow'])
 mtBack.click()
 }
 return [errors,samples.size,all.length,document.querySelectorAll('.mt-entry:disabled').length]
}""")
assert result == [[],36,81,29], result
links = p.locator('a.caseLink').evaluate_all('els => els.map(e=>e.getAttribute("href"))')
assert len(links)==152
p.set_viewport_size(dict(width=1440,height=900))
root = p.url.split('?')[0]
for kind, selector in [('study', '#caseGuide:not([hidden])'), ('design','#designer .worked')]:
    link = next(url for url in links if url.startswith('?'+kind+'='))
    p.goto(root+link)
    p.wait_for_selector(selector, state='attached',timeout=10000)
    p.wait_for_selector('#plot svg' if kind=='study' else '#designResults svg',state='attached')
b.close()
w.stop()
print('Worked cases passed')
