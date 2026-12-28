"""Independent numerical checks for core teaching methods. Run with Python, SciPy and Node."""
import json, subprocess, tempfile, shutil
from pathlib import Path
import numpy as np
from scipy import stats, special

root=Path(__file__).resolve().parents[1]
a=np.array([2.,4.,5.,6.,8.,10.,11.,12.])
b=np.array([3.,4.,5.,8.,10.,10.,14.,16.])
c=np.array([1.,2.,3.,5.,6.,6.,7.,8.])
rows=[[str(v),g] for g,z in zip("ABC",[a,b,c]) for v in z]
with tempfile.TemporaryDirectory() as tmp:
    p=Path(tmp)
    for f in root.glob("*.js"): shutil.copy(f,p)
    (p/"package.json").write_text('{"type":"module"}')
    (p/"fixture.json").write_text(json.dumps(dict(rows=rows,a=a.tolist(),b=b.tolist())))
    (p/"audit.mjs").write_text("""
import fs from 'node:fs';import vm from 'node:vm';
globalThis.window=globalThis;vm.runInThisContext(fs.readFileSync('vendor.js','utf8'));
const {analyze}=await import('./methods.js'),{rates}=await import('./rates.js'),
{control}=await import('./control.js'),{attributes}=await import('./attributes.js'),
{capability}=await import('./capability.js'),{plan}=await import('./power.js'),{design}=await import('./design.js');
const {advanced}=await import('./advanced.js'),{life}=await import('./lifeLab.js'),{roc}=await import('./predictive.js'),{jointChart}=await import('./multivariateSPC.js'),{quality}=await import('./qualityLab.js');
const {generate,estimate}=await import('./experiments.js'),{msa}=await import('./msa.js');
const {rows,a,b}=JSON.parse(fs.readFileSync('fixture.json'));
const as=a.map(v=>[String(v)]),pairs=a.map((v,i)=>[String(v),String(b[i])]);
const test=(k,r,x,target,s={})=>analyze(k,r,0,x,target,95,s);
const zero=test(0,[['1','A'],['3','A'],['1','B'],['3','B']],1,0);
const out={zero:zero.tables[0][2][0].slice(-2),anova:test(0,rows,1,0).tables[0][2][0].slice(-2),
 desc:test(1,as,0,0).all, t:test(6,as,0,5).comparison,
 welch:test(10,rows,1,0,{first:'A',second:'B'}).comparison, paired:test(11,pairs,1,0).comparison,
 z:test(12,as,0,5,{sigma:3}).comparison, normal:test(9,as,0,0).normal,
 variances:test(17,rows,1,0).tests, oneVar:test(15,as,0,3).tests,
 twoVar:test(16,rows,1,1,{first:'A',second:'B'}).tests,
 oneRate:rates(13,[[12,125]],.05,95),twoRate:rates(14,[[12,125],[3,90]],0,95),
 imr:control(27,as,0,1), xbar:control(28,as,0,2), xs:control(29,as,0,4),
 p:attributes(30,[['3','100'],['8','200'],['7','150']],0,1,[1]),
 u:attributes(33,[['3','100'],['8','200'],['7','150']],0,1,[1]),
 cap:capability(as,0,1,0,7,15), zPower:plan('p',50,.7,0,2,.05,18).actual,
 tPower:plan('p',50,.7,0,2,.05,19).actual,
 pairPower:plan('p',50,.7,0,2,.05,20).actual,
 varPower:design('p',25,1.3,0,1,.05,24,2,'upper').actual,
 fPower:design('p',25,1.3,0,1,.05,25,2,'upper').actual,
 aPower:design('p',25,1.3,0,1,.05,26,3,'upper').actual};
const fit=advanced(36,as,0,1,0,0,15,'Normal','auto');out.fits=fit.models.map(f=>[f.name,f.a,f.b,f.aic]);
let lifeStats;life('growth',[2,5,12,20],[],[],25,()=>{},a=>lifeStats=a);out.growth=lifeStats;
try{life('growth',[20],[],[],20,()=>{},()=>{});out.growthError=false}catch(e){out.growthError=/no finite estimate/.test(e.message)}
out.auc=roc([0,1,0,1,1],[.1,.7,.7,.9,.4]).area;
const Y=[2,4,3,5,1,4,2,1,6,3,5,4],X=[1,3,4,6,7,4,2,8,3,2,8,7],Z=Y.map((_,i)=>String(Math.floor(i/3)));
out.joint={};for (const k of ['hotelling','genVar','mewma'])out.joint[k]=jointChart(k,Y,X,Z,'Y','X','ID',10,()=>{}).chart.y;
let planTable;quality('precisionN',[3],[.8],[],[],0,(name,_,r)=>{if(name==='Results')planTable=r},95);out.precisionN=planTable;
out.doe={};for(const type of ['full','half','block','center','split','pb','screen','general','fold','ccd','box','lattice','centroid','vertices']){
 const runs=generate(type,2,42),m=estimate(type,runs);out.doe[type]={runs,names:m.names,b:m.b,sse:m.sse,df:m.df};
}
out.type1=msa(40,as,0,0,0,7,30);
const grr=[];
for(const part of [0,1,2])for(const op of [0,1])for(const e of [-.2,.2])grr.push([String(3*part+.5*op+e),String(part),String(op)]);
out.grr=msa(39,grr,0,1,2,0,30);
console.log(JSON.stringify(out));
""")
    out=json.loads(subprocess.check_output(["node","audit.mjs"],cwd=p))
def near(x,y,tol=2e-6):
    np.testing.assert_allclose(x,y,atol=tol,rtol=tol)
near(out["zero"],[0,1])
near(out["anova"],stats.f_oneway(a,b,c))
near([out["desc"]["m"],out["desc"]["s"]],[a.mean(),a.std(ddof=1)])
def result(key,t):
    near([out[key]["t"],out[key]["pv"]],[t.statistic,t.pvalue])
result("t",stats.ttest_1samp(a,5))
result("welch",stats.ttest_ind(a,b,equal_var=False))
result("paired",stats.ttest_rel(a,b))
z=(a.mean()-5)/(3/np.sqrt(len(a)))
near([out["z"]["t"],out["z"]["pv"]],[z,2*stats.norm.sf(abs(z))])
x=np.sort((a-a.mean())/a.std(ddof=1))
ad=-len(a)-np.sum((2*np.arange(1,len(a)+1)-1)*(special.log_ndtr(x)+special.log_ndtr(-x[::-1])))/len(a)
near(out["normal"]["ad"],ad)
assert 0<=out["normal"]["pv"]<=1
near(out["variances"][0][2:],stats.levene(a,b,c,center="median"))
near(out["variances"][1][2:],stats.bartlett(a,b,c))
chi=(len(a)-1)*a.var(ddof=1)/9
near(out["oneVar"][0][2:],[chi,2*min(stats.chi2.cdf(chi,7),stats.chi2.sf(chi,7))])
f=a.var(ddof=1)/b.var(ddof=1)
near(out["twoVar"][0][2:],[f,2*min(stats.f.cdf(f,7,7),stats.f.sf(f,7,7))])
near([out["oneRate"][k] for k in ("low","high")],list(stats.binomtest(12,125).proportion_ci(method="wilson")))
near(out["twoRate"]["exact"],stats.fisher_exact([[12,113],[3,87]]).pvalue)
sigma=np.abs(np.diff(a)).mean()/1.128379
near(out["imr"]["sigma"],sigma)
near(out["xbar"]["sigma"],np.ptp(a.reshape(-1,2),axis=1).mean()/1.128379)
c4=np.sqrt(2/3)*np.exp(special.gammaln(2)-special.gammaln(1.5))
near(out["xs"]["sigma"],a.reshape(-1,4).std(axis=1,ddof=1).mean()/c4)
p0=18/450
near(out["p"]["panel"]["hi"],p0+3*np.sqrt(p0*(1-p0)/np.array([100,200,150])))
near(out["u"]["panel"]["hi"],p0+3*np.sqrt(p0/np.array([100,200,150])))
near(out["cap"]["within"]["pk"],min(a.mean(),15-a.mean())/(3*sigma))
near(out["cap"]["overall"]["pk"],min(a.mean(),15-a.mean())/(3*a.std(ddof=1)))
z=stats.norm.ppf(.975); shift=.7/2*np.sqrt(50)
near(out["zPower"],stats.norm.cdf(-z-shift)+stats.norm.sf(z-shift))
for key,df,delta in [('tPower',49,shift),('pairPower',98,shift/np.sqrt(2))]:
    t=stats.t.ppf(.975,df)
    near(out[key],stats.nct.cdf(-t,df,delta)+stats.nct.sf(t,df,delta),2e-5)
for key,d in [('varPower',stats.chi2(24)),('fPower',stats.f(24,24))]:
    near(out[key],d.cdf(d.ppf(.025)/1.3**2)+d.sf(d.ppf(.975)/1.3**2))
near(out["aPower"],stats.ncf.sf(stats.f.ppf(.95,2,72),2,72,25*1.3**2/2),2e-5)
fits=out["fits"]
for name,params,dist in [("Normal",stats.norm.fit(a),stats.norm),("Lognormal",stats.lognorm.fit(a,floc=0),stats.lognorm),("Weibull",stats.weibull_min.fit(a,floc=0),stats.weibull_min)]:
    row=next(r for r in fits if r[0]==name)
    want=params if name=="Normal" else (np.log(params[2]),params[0]) if name=="Lognormal" else (params[0],params[2])
    near(row[1:3],want,3e-5)
    near(row[3],4-2*dist.logpdf(a,*params).sum(),3e-5)
beta=4/np.log(25/np.array([2,5,12,20])).sum()
near([out["growth"]["Shape"],out["growth"]["Scale"],out["growth"]["Rate at end"]],[beta,25/4**(1/beta),beta*4/25])
assert out["growthError"]
pos=[.7,.9,.4];neg=[.1,.7]
near(out["auc"],np.mean([float(p>n)+.5*float(p==n) for p in pos for n in neg]))
yx=np.column_stack(([2,4,3,5,1,4,2,1,6,3,5,4],[1,3,4,6,7,4,2,8,3,2,8,7])).reshape(4,3,2)
covs=np.array([np.cov(g,rowvar=False) for g in yx]);pooled=covs.mean(axis=0)
dev=yx.mean(axis=1)-yx.mean(axis=(0,1));inv=np.linalg.inv(pooled)
near(out["joint"]["hotelling"],3*np.einsum("ij,jk,ik->i",dev,inv,dev))
near(out["joint"]["genVar"],np.linalg.det(covs))
w=np.zeros(2);vals=[]
for i,v in enumerate(dev):
    w=.8*w+.2*v; vals.append(3*w@inv@w/(.2/1.8*(1-.8**(2*(i+1)))))
near(out["joint"]["mewma"],vals)
n=out["precisionN"][0][2]
margin=lambda n: stats.t.ppf(.975,n-1)*3/np.sqrt(n)
assert margin(n)<=.8<margin(n-1)
for name,m in out["doe"].items():
    data=[]
    for r in m["runs"]:
        v=r["x"];d={"Constant":1,"Block 2":int(r["block"]==2),"Center":int(not any(v))}
        d.update(dict(zip("ABCDEFG",v)))
        for term in ["AB","AC","BC","ABC"]:d[term]=np.prod([d[x] for x in term])
        d.update({x+"²":d[x]**2 for x in "ABC"})
        data.append([d[k] for k in m["names"]])
    mat=np.array(data);y=np.array([r["y"][0] for r in m["runs"]])
    coef,_,rank,_=np.linalg.lstsq(mat,y,rcond=None)
    near(m["b"],coef)
    near(m["sse"],np.sum((y-mat@coef)**2))
    assert m["df"]==len(y)-rank
type1=out["type1"];sd=a.std(ddof=1);bias=a.mean()-7
near([type1["cg"],type1["cgk"],type1["p"]],[.2*30/(6*sd),(.1*30-abs(bias))/(3*sd),stats.ttest_1samp(a,7).pvalue])
g=out["grr"]; components=dict(g["sources"])
# Balanced synthetic crossed study: SS interaction=0, SS repeatability=12*.04,
# pool interaction DF=2 and residual DF=6; operator MS=.75, part MS=36.
repeat=12*.04/8;operator=(.75-repeat)/6;piece=(36-repeat)/4
near([components["Repeatability"],components["Operator"],components["Part-to-Part"]],[repeat,operator,piece])
print("Core and advanced numerical checks passed against SciPy and formulas, including 14 DOE designs and independent MSA.")
