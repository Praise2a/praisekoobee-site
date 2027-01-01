"""Usage: python tests/model_menu.py https://praisekoobee.com/lean-games/statistical-engineering-lab/"""
import sys
import numpy as np
from scipy.optimize import root
from scipy.special import expit
from playwright.sync_api import sync_playwright
with sync_playwright() as w:
    b=w.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
    p=b.new_page(ignore_https_errors=True,viewport=dict(width=390,height=844))
    p.goto(sys.argv[1],wait_until='domcontentloaded')
    p.click('#pathOpen')
    assert p.locator('.pathUse').count()==236
    assert all('undefined' not in s for s in p.locator('.pathUse').all_text_contents())
    p.click('#mtOpen')
    assert p.locator('.mt-entry:disabled').count()==29
    assert p.locator('.mt-when').count()==233
    models=p.evaluate("""async()=>{const {example,fit}=await import('./follow.mjs');return ['reg','glm','binary','poisson','mixed','stability'].map(k=>{
     const a=example(k).map(r=>r.length>2?r.slice(0,-1):r)
     return [k,a,fit(k,a).b]})}""")
    for k,rows,actual in models:
        a=np.array(rows)
        if k=='mixed':
            expected=[a[:,0].mean(),np.diff(a).mean()]
        else:
            y=a[:,-1]
            X=np.c_[np.ones(len(a)),a[:,0]]
            if k!='stability':X=np.c_[X,a[:,1],a[:,0]*a[:,1]]
            if k=='glm':X=np.c_[X,a[:,2]]
            if k in ['binary','poisson']:
                link=expit if k=='binary' else np.exp
                solution=root(lambda v:X.T@(y-link(X@v)),np.zeros(X.shape[1]))
                assert solution.success
                expected=solution.x
            else:expected=np.linalg.lstsq(X,y,rcond=None)[0]
        np.testing.assert_allclose(actual,expected,rtol=1e-6,atol=1e-8)
    print('Verified all six model fits, 236 learning path tips and 29 initial prerequisites')
