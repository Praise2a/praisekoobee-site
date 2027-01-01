from playwright.sync_api import sync_playwright
import sys
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
 p=b.new_page(ignore_https_errors=True)
 p.on('pageerror',lambda e: print('ERR',str(e)[:160],flush=True))
 p.goto(sys.argv[1] if len(sys.argv)>1 else 'http://localhost:8079/')
 p.wait_for_selector('.tracks:not([inert]) ~ #analysisArea[aria-busy="false"]:not([inert]) #steps button:not([disabled])',timeout=8000)
 print(p.locator('#method option').count(),flush=True)
 import numpy as np,csv
 from scipy.cluster.hierarchy import linkage
 rows=list(csv.reader(open('Pipe-Patterns.csv')))[1:]
 t=p.evaluate("""async rows=>{const w=await import('./workshop.js?v=checks56');return w.lessonsPlus.slice(133,139).map(a=>w.workshop(a,rows,a.file[1],a.cols).tables)}""",rows)
 v=np.array(rows)[:,:3].astype(float)
 r=np.corrcoef(v.T)
 eq=np.testing.assert_allclose
 eq(np.linalg.eigvalsh(r)[::-1][:2],[row[1] for row in t[0][1][2]])
 eq(linkage((v-v.mean(0))/v.std(0,ddof=1),'complete')[:,2],[row[3] for row in t[1][0][2]])
 eq(linkage(v.T,'average',metric='correlation')[:,2]/2,[row[3] for row in t[2][0][2]])
 X=v[:,:2];g=np.array(rows)[:,3];groups=np.unique(g)
 mu=np.array([X[g==j].mean(0) for j in groups]);res=X-np.array([mu[list(groups).index(j)] for j in g])
 inv=np.linalg.inv(res.T@res/(len(X)-len(groups)))
 pred=[groups[np.argmin([(u-m)@inv@(u-m) for m in mu])] for u in X]
 assert pred==[row[-1] for row in t[3][2][2]]
 def ind(i):
  w=np.array(rows)[:,i]
  return (w[:,None]==np.unique(w)).astype(float)
 for i,m in [(4,ind(3).T@ind(5)),(5,np.c_[ind(3),ind(4),ind(5)])]:
  P=m/m.sum();E=np.outer(P.sum(1),P.sum(0))
  vals=np.linalg.svd((P-E)/np.sqrt(E),compute_uv=False)**2
  eq(vals[vals>1e-10],[r[1] for r in t[i][0][2]])
 print('Six multivariate comparisons passed')
