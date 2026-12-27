// Deterministic regression suite. Reference values independently calculated with SciPy 1.17
// (tests, survival functions, least-squares and likelihood optimization) and standard formulas
// (known-sigma Z, proportion scores, adjusted Anderson–Darling and distribution AIC).
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm')
const ctx=vm.createContext({console,Math,Array,Number,Map,Error})
for(const file of ['jstat.min.js','engine.js'])vm.runInContext(fs.readFileSync(path.join(__dirname,'..',file),'utf8'),ctx)
function solve(id,rows,a=.05,h=0,sigma=1){
 ctx.args=[id,rows,a,h,sigma];return JSON.parse(vm.runInContext('JSON.stringify(solve(...args))',ctx))
}
const near=(v,r,eps=1e-7)=>assert.ok(Math.abs(v-r)<=eps*Math.max(1,Math.abs(r)),v+' differs from '+r)
const column=(...a)=>a[0].map((v,i)=>a.map(col=>col[i]))
const x=[12,10,9,13,15,14,8,11,16,14,10,12,11,13,14],y=[10,8,10,12,10,11,10,13,12,10,12,12,13,9,8],z=[8,7,7,9,10,12,13,8,8,12,9,9,11,10,8]
const v=[1,0,0,1,0,0,0,0,0,1,0,0,0,1,0],w=[0,1,0,0,0,0,0,1,0,0,1,0,1,1,0],t=x.map((_,i)=>i)
const b=Array.from({length:16},(_,i)=>[-1,-1,1,1][i%4]),c=b.map((_,i)=>[-1,1,-1,1][i%4])
const r=b.map((f,i)=>5+1.2*f-.7*c[i]+.3*f*c[i]+[-.4,.1,.2,.5,0,0,-.3,-.2,.5,-.3,.1,-.4,-.1,.4,0,.1][i])
const cases=[
 ['one',column(x),'t',1.91264943157424,.0764720349375703,11],
 ['pair',column(x,y),'t',2.0107111744871857,.06402446705834666],
 ['welch',column(x,y),'t',2.016736693462065,.05446055510283884],
 ['known',column(x),'Z',1.755752450280695,.07913068667101154,11,2.5],
 ['oneP',column(v),'Z',-.28171808490950545,.7781596861761658,.3],
 ['twoP',column(v,w),'Z',-.3984095364447978,.6903283294641935],
 ['variance',column(x),'χ²',18.433333333333337,.37550230409034674,2],
 ['ratio',column(x,y),'F',1.975,.2152848275678903],
 ['anova',column(x,y,z),'F',7.336929460580919,.0018501060303288204],
 ['levene',column(x,y,z),'F',.8253968253968259,.4450410447393299],
 ['mw',column(x,y),'U',156.5,.06451161545073916],
 ['signed',column(x,y),'W+',81.5,.06595584858673646],
 ['kw',column(x,y,z),'H',10.760291512501407,.004607150360088271],
 ['friedman',column(x,y,z),'Q',9.749999999999993,.007635094218859995],
 ['pearson',column(x,y),'t',-.022907561894198063,.9820718949062032],
 ['spearman',column(x,y),'t',-.18054803115781665,.8595065668246014],
 ['linear',column(x,t),'F',.6346671633956006,.43995587032377],
 ['multiple',column(x,t,y),'F',.300590408847418,.7457959416856539],
 ['poly',column(x,t),'F',.3186054606103237,.7331284470722584],
 ['twoWay',column(r,b,c),'F',99.04724409448818,9.863882358803987e-9],
 ['logit',column(v,t,y),'LR χ²',.49481325483918326,.7808231248772646],
]
for(const [id,rows,key,stat,p,h=0,sigma=1] of cases){const a=solve(id,rows,.05,h,sigma);near(a.stats[key],stat);near(a.p,p)}
const summary=solve('desc',column(x))
near(summary.stats.Estimate,12.133333333333333);near(summary.stats.Lower,10.862447932851023);near(summary.stats.Upper,13.404218733815643)
const normal=solve('normal',column(x))
near(normal.stats['Adjusted A²'],.21031132785075085);near(normal.p,.8603513114557189)
const distribution=solve('fit',column(x))
assert.deepEqual(distribution.tables[1][1].map(r=>r[0]),['Normal','Lognormal','Exponential'])
for(const [i,aic] of [70.45422769430809,71.18754493071135,106.87869457923755].entries())near(distribution.tables[1][1][i][3],aic)
for(const [id,rows,coefs] of [
 ['linear',column(x,t),[11.358333333333341,.11071428571428601]],
 ['multiple',column(x,t,y),[11.857433636923478,.11295498006676796,-.04826110913039224]],
 ['poly',column(x,t),[11.105882352941183,.22723012281835545,-.008322559793147832]],
 ['twoWay',column(r,b,c),[5.0125,1.1875,-.6875,.2875]],
 ['logit',column(v,t,y),[1.6144867929192956,-.04471655837601427,-.22059935472853323]],
])solve(id,rows).tables.at(-1)[1].forEach((row,i)=>near(row[1],coefs[i]))
// Regression/ANOVA/Levene with no fitted between-group variation is a valid F=0, p=1.
for(const [id,rows] of [
 ['anova',[[1,2,3],[2,3,2],[3,1,1],[2,2,2]]],
 ['levene',[[1,2],[2,3],[3,4],[4,5]]],
 ['linear',[[1,0],[2,1],[2,2],[1,3]]],
]){const a=solve(id,rows);assert.equal(a.stats.F,0);assert.equal(a.p,1)}
assert.throws(()=>solve('linear',[[.1,0],[.2,1],[.3,2],[.4,3],[.5,4],[.6,5]]),/exact fit/)
assert.throws(()=>solve('pair',[[1,1],[2,2],[3,3],[4,4]]),/zero standard error/)
assert.throws(()=>solve('anova',[[1,2],[1,2],[1,2],[1,2]]),/Within-group error variance/)
assert.throws(()=>solve('twoP',[[0,0],[0,0],[0,0],[0,0]]),/pooled proportion/)
assert.throws(()=>solve('desc',[]),/complete numeric rows/)
assert.throws(()=>solve('desc',[[1],[2],[NaN],[4]]),/complete numeric rows/)
console.log('24 methods matched independent references; zero-effect F tests and invalid-input/zero-variance guards passed.')
