"""Render every original glossary term and verify mapped contextual URLs in isolation."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import json,os,http.server,threading,functools
root=Path(__file__).resolve().parents[2]/'praisekoobee-github-pages';site=Path(os.environ.get('R7_SITE',str(root)))
raw=(site/'library/glossary/ld/ld-index.js').read_text().split('Object.assign(',1)[1]
d,_=json.JSONDecoder().raw_decode(raw);terms=d['c'];links=json.loads((site/'library/resource-links-data.json').read_text())['terms'];assert len(terms)==353
class Quiet(http.server.SimpleHTTPRequestHandler):
 def log_message(self,*a):pass
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Quiet,directory=str(site)));threading.Thread(target=srv.serve_forever,daemon=True).start();base='http://127.0.0.1:'+str(srv.server_port)
with sync_playwright() as w:
 b=w.chromium.launch(executable_path=os.environ['BROWSER'],args=['--no-sandbox']);p=b.new_page(viewport={'width':1440,'height':900});errors=[];p.on('pageerror',lambda e:errors.append(str(e)))
 p.goto(base+'/library/glossary/#/term/'+terms[0]['id'],wait_until='domcontentloaded');p.wait_for_selector('.gl-term h1')
 rows=p.evaluate('''async items=>{
  let out=[];
  const wait=async fn=>{for(let i=0;i<250;i++){if(fn())return;await new Promise(r=>setTimeout(r,12));}throw Error("timeout "+location.hash)};
  for(const t of items){
   location.hash="#/term/"+t.id;
   await wait(()=>document.querySelector(".gl-term h1")?.textContent.trim()===t.title);
   await wait(()=>{const a=[...document.querySelectorAll(".gl-term a[href]")].map(e=>e.href);return t.links.every(h=>a.includes(new URL(h,location.origin).href))});
   out.push({id:t.id,heading:document.querySelector(".gl-term h1").textContent.trim(),mapped_links:t.links.length,pass:true});
  }
  return out;
 }''',[{'id':t['id'],'title':t['n'],'links':[x[0] for x in links.get(t['id'],[])]} for t in terms])
 for old,new in d['redir'].items():
  p.evaluate('id=>location.hash="#/term/"+id',old)
  p.wait_for_function('id=>location.hash==="#/term/"+id',arg=new)
  expected=next(t['n'] for t in terms if t['id']==new)
  p.wait_for_function('title=>document.querySelector(".gl-term h1")?.textContent.trim()===title',arg=expected)
 assert not errors,errors
 b.close()
out=Path(os.environ.get('R7_EVIDENCE',str(root.parent/'docs/transformation-20261231')));out.mkdir(exist_ok=True)
(out/'learner-glossary-r7.json').write_text(json.dumps({'all_terms':rows,'redirects':d['redir'],'mapped_term_count':sum(r['mapped_links']>0 for r in rows),'page_errors':errors},indent=2))
print(len(rows),'original glossary term renders;',sum(r['mapped_links']>0 for r in rows),'mapped terms;',len(d['redir']),'legacy redirects passed.')
