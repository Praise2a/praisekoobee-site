"""Run with python tests/training_reference.py http://localhost:8599/lean-games/statistical-engineering-lab/"""
import sys,itertools
import numpy as np
from scipy.stats import norm,chi2,theilslopes
from scipy.signal import lfilter
from playwright.sync_api import sync_playwright
with sync_playwright() as w:
    b=w.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
    p=b.new_page(ignore_https_errors=True)
    p.goto(sys.argv[1],wait_until='domcontentloaded')
    p.wait_for_selector('.tracks:not([inert])')
    p.evaluate("async()=>window.calc=(await import('./training-model.mjs')).calculate")
    tested=set()
    def calc(k,data,*args):
        tested.add(k)
        return p.evaluate('a=>window.calc(...a)',[k,np.asarray(data).tolist(),list(args)])
    def check(k,data,params,expected):
        out=calc(k,data,*params)['stats']
        np.testing.assert_allclose(list(out.values())[:len(expected)],expected,rtol=2e-6,atol=1e-8,err_msg=k)
    v=np.random.default_rng(317).normal(5,.2,(48,3))
    x,y,z=v.T
    X=x[:,None]
    check('items',v,[],[1.5*(1-v.var(axis=0).sum()/v.sum(axis=1).var())])
    check('avg',X,[],[1176,np.median((x[:,None]+x)[np.triu_indices(48)]/2)])
    check('delta',v[:,:2],[],[2304,np.median(x[:,None]-y)])
    check('slope',v[:,:2],[],[1128,theilslopes(y,x).slope])
    check('runs',X,[5],[1+sum(np.diff(x>5))])
    check('box',X,[0],[np.log(x).mean(),np.log(x).std(ddof=1)])
    A=np.column_stack((np.ones(46),x[1:-1],np.diff(x)[:-1]))
    coef,rss,*_=np.linalg.lstsq(A,np.diff(x)[1:],rcond=None)
    check('adf',X,[],[coef[1]/np.sqrt(rss[0]/43*np.linalg.inv(A.T@A)[1,1])])
    for key in ['table','variability']:
        check(key,np.c_[np.arange(48)%3,x],[],[3,x.reshape(-1,3).std(0,ddof=1).max()])
    h=norm.ppf(.975)*np.sqrt(47*(1+1/48)/chi2.ppf(.05,47))*x.std(ddof=1)
    check('normal',X,[.95,.95],[x.mean()-h,x.mean()+h])
    from scipy.stats import beta
    check('free',X,[.95],[min(x),max(x),beta.sf(.95,47,2)])
    check('size',[],[.95,.95],[93])
    for i in range(1,5):
        se=.1*np.sqrt((2 if i==2 else 1)/30)
        m=.06-norm.ppf(.95)*se
        check('eq'+str(i),[],[30,.1,.06,.01],[norm.cdf(m,.01,se)-norm.cdf(-m,.01,se)])
    for i in [1,2]:
        wid=norm.ppf(.975)*np.sqrt((.2 if i==1 else .55)/200)
        scale=np.sqrt((.35 if i==1 else .55)/200)
        check('rate'+str(i),[],[200,.2,.35],[norm.cdf(-wid,.15,scale)+norm.sf(wid,.15,scale)])
    for i,(levels,runs) in enumerate([(2,16),(2,24),(3,18)],1):
        mu=.12/(.1*np.sqrt(2*levels/runs))
        check('design'+str(i),[],[2,3,2,.1,.12],[norm.sf(norm.ppf(.975),mu)+norm.cdf(norm.ppf(.025),mu),runs])
    for key in ['multi','logmulti','auto','np']:
        def index(t):
            if key=='logmulti' or key=='auto' and abs(np.mean(((np.log(t)-np.log(t).mean())/np.log(t).std())**3))<abs(np.mean(((t-t.mean())/t.std())**3)):
                t=np.log(t);l,u=np.log([4.8,5.2])
            else:l,u=4.8,5.2
            m=t.mean();s=t.std(ddof=1)
            lo,mid,hi=np.quantile(t,[.00135,.5,.99865]) if key=='np' else [m-3*s,m,m+3*s]
            return min((mid-l)/(mid-lo),(u-mid)/(hi-mid))
        data=v if 'multi' in key else X
        check(key,data,[4.8,5.2],[min(map(index,data.T))])
    plan=calc('agreement',[],12,3,2,27)['detail']
    assert sorted((r[0],r[2],r[4]) for r in plan)==list(itertools.product(range(1,13),range(1,4),range(1,3)))
    def predict(series,p,d,q,num):
        data=np.diff(series,n=d);center=data.mean();t=data-center
        def fit(a,b):
            err=lfilter([1],[1,b],t[1:]-a*t[:-1])
            return err@err,a,b,err[-1]
        _,a,b,e=min(fit(i/20,j/20) for i in range(-19*p,19*p+1) for j in range(-19*q,19*q+1))
        out=center+(a*t[-1]+b*e)*a**np.arange(num)
        return series[-1]+np.cumsum(out) if d else out
    def error(order):return np.sqrt(np.mean((predict(x[:-5],*order,5)-x[-5:])**2))
    for k,o in [('arima',(1,0,1)),('best',min(itertools.product([0,1],repeat=3),key=error))]:
        model=calc(k,X,*(([5]) if k=='best' else [*o,5]))
        np.testing.assert_allclose(model['series'][-5:],predict(x,*o,5))
        np.testing.assert_allclose(model['stats']['Holdout RMSE'],error(o))
    print(len(tested),'procedures checked')
