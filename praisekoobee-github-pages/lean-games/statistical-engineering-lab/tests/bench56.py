"""Run after capture56.py. Independently check selected quantities, not entire outputs."""
import json,sys,csv
import numpy as np
from scipy import stats as st,special as sp,optimize as opt
from collections import Counter
D=json.load(open(sys.argv[1]))
out=csv.writer(open(sys.argv[2],'w'));out.writerow(['Study index','Study','Check','Numbers','Max absolute error','Status'])
bad=[]
def check(label,u,v,tol=1e-6):
 a,b=np.asarray(u,float),np.asarray(v,float)
 err=np.max(abs(a-b))
 ok=a.shape==b.shape and np.isfinite(err) and np.allclose(a,b,atol=tol,rtol=tol)
 out.writerow([i,d["name"],label,a.size,err,'PASS' if ok else 'FAIL'])
 if not ok:print(i,label,a.flatten()[:2],b.flatten()[:2]);bad.append(i)
def run():
 r=np.array(d['rows']);m=d['model'];t=m.get('tables',[])
 col=lambda j:r[:,j].astype(float)
 y,x=d['y'],d['x'];g=r[:,x]
 a=col(y) if i not in (44,69,70,74,77,185,75,76,78,93,166,167,173,186,187) else r[:,y]
 groups=[a[g==j] for j in sorted(set(g))]
 n=len(a);avg=np.mean;sd=lambda z:np.std(z,ddof=1)
 if t:B=t[0][2];b=B[0]
 if i==0:return check('ANOVA F and P',b[-2:],st.f_oneway(*groups))
 if i in (3,4):return check('Group means',[h[2] for h in B],list(map(avg,groups)))
 if i in (1,2,12):return check('Mean and SD',b[2:4],[avg(a),sd(a)])
 if i in (5,7):return check('Slope',b[2],st.linregress(col(x),a).slope)
 if i==6:return check('One sample t',b[4],st.ttest_1samp(a,d['target']).statistic)
 if i in (8,9,37,188):return check('Anderson Darling',m['before']['ad'] if i==37 else b[2 if i==188 else 1],st.anderson(a).statistic)
 if i==10:return check('Group means',[h[2] for h in B[:2]],list(map(avg,groups[:2])))
 if i==11:return check('Mean difference',b[2],avg(a-col(x)))
 if i in (13,14):return check('Proportion contrast',m['estimate'],sum((-1)**j*s['x']/s['n'] for j,s in enumerate(m['samples'])))
 if i==15:return check('Sample SD',m['estimate'],sd(a))
 if i==16:return check('SD ratio',m['estimate'],sd(groups[0])/sd(groups[1]))
 if i==17:return check('Bartlett',m['tests'][1][2:],st.bartlett(*groups))
 if 18<=i<=26:
  N,h,s=m['n'],m['d'],m['s'];z=st.norm.ppf(.975);f=N-1
  if i<22:
   if i==20:f*=2
   k=h/s*np.sqrt(N/(2 if i==20 else 1))
   l=z if i==18 else st.t.ppf(.975,f)
   law=st.norm(k) if i==18 else st.nct(f,k)
  elif i<24:
   p=(s+h)/2 if i==23 else s
   l=z*np.sqrt((i-21)*p*(1-p)/N);law=st.norm(s-h,np.sqrt((h*(1-h)+(i==23)*s*(1-s))/N))
  elif i<26:
   law=st.chi2(f) if i==24 else st.f(f,f)
   return check('Power',m['actual'],law.cdf(law.ppf(.025)/h**2)+law.sf(law.ppf(.975)/h**2))
  else:return check('Power',m['actual'],st.ncf.sf(st.f.ppf(.95,2,3*f),2,3*f,N*(h/s)**2/2))
  return check('Power',m['actual'],law.cdf(-l)+law.sf(l))
 if i in (27,28,29,42):
  q=m.get('chart',m);return check('Chart points',q['panels'][0]['values'],a.reshape(-1,q.get('n',1)).mean(1))
 if i in (30,31,32,33,45,46,47,48):
  sizes=np.ones(n) if i==32 else col(x)
  rate=sum(a)/sum(sizes);z=(a-rate*sizes)/np.sqrt(rate*sizes*(1-rate if i in (30,31,45,47) else 1))
  return check('Sigma Z',m['sigmaZ'],avg(abs(np.diff(z)))/1.128) if i>=47 else check('Pooled rate',m['mean'],rate)
 if i in (34,38):return check('Pp',m['overall']['spread'],(m['u']-m['l'])/(6*sd(a)))
 if i in (35,36):return check('Fitted location',m['f']['a'] if i==35 else m['models'][0]['a'],avg(np.log(a) if i==35 else a))
 if i in (39,43):
  cells=[a[(g==p)&(r[:,2]==o)] for p,o in set(zip(g,r[:,2]))]
  return check('Repeatability variance',m['sources'][1][1],avg([sd(v)**2 for v in cells]))
 if i==40:return check('Bias',m['bias'],avg(a)-m['ref'])
 if i==41:return check('Bias slope',m['slope'],st.linregress(col(2),a-col(2)).slope)
 if i==44:return check('Agreement with standard',m['standard']['count'],sum(all(a[g==j]==r[g==j,3]) for j in set(g)))
 if i==49:return check('Ranks',[h[-1] for h in B],st.rankdata(a))
 if i==50:return check('Sort',[h[y] for h in B],np.sort(a))
 if i==51:return check('Stack',[h[-1] for h in B],np.r_[a,col(x)])
 if i==52:return check('Unstack',B,np.array(groups).T)
 if i==53:return check('Transpose',b[1:],a)
 if i==54:return check('Subset',[h[y] for h in B],a[a<5])
 if i in (55,56,57,59,133,134):
  v={55:a<5,56:(a-avg(a))/sd(a),133:a,134:(a<4.9)|(a>5.1)}.get(i)
  if i==57:v=(a+col(x))/2
  if i==59:v=a-col(x)
  return check('Calculated column',[h[-1] for h in B],v)
 if i in (58,66):return check('Mean and SD',b[1:3],[avg(a),sd(a)])
 if i in (60,61,62):
  law=st.norm(avg(a),sd(a));return check('Normal distribution',b[2 if i==62 else 3],[law.pdf(5),law.cdf(5),law.ppf(.95)][i-60])
 if i in (63,65):return check('Minimum',b[0],min(a))
 if i==64:return check('Stem frequencies',[len(h[1].split()) for h in B],[sum(np.floor(np.floor(a*100+.5)/10)==float(h[0])) for h in B])
 if i in (67,71,81,82,84,90,91,92,146,151):return check('Group means',[h[2] for h in B],list(map(avg,groups)))
 if i==68:return check('First last mean',b[1:],[a[0],a[-1],avg(a)])
 if i in (69,70,74,77,93):return check('Frequencies',[h[1] for h in B],[sum(r[:,d['columns'].index(t[0][1][0])]==h[0]) for h in B])
 if i==72:return check('Covariance',b[2],np.cov(a,col(x))[0,1])
 if i==73:return check('Grubbs statistic',b[2],max(abs(a-avg(a)))/sd(a))
 if i in (75,76,78):return check('Contingency table',[h[1:-1] for h in B[:2]],[[sum((g==v)&(a==u)) for u in t[0][1][1:-1]] for v in sorted(set(g))])
 if i==79:return check('Sign test',b[-1],st.binomtest(sum(a<5),sum(a!=5)).pvalue)
 if i==80:return check('Positive ranks',b[1],sum(st.rankdata(abs(a-5))[a>5]))
 if i==83:return check('Above median',b[1],sum(groups[0]>np.median(a)))
 if i in (85,86,87,88,89):return check('Difference or mean',b[0],avg(a)-5 if i==85 else avg(a-col(x)) if i==87 else avg(a) if i==88 else avg(groups[0])-avg(groups[1]))
 if i==94:return check('Median',b[0],np.median(a))
 if i in (95,96,97):return check('MR sigma',b[1],avg(abs(np.diff(a)))/1.128)
 if i in (98,99):return check('Lag or difference',[h[-1] for h in B[1:]],a[:-1] if i==98 else np.diff(a))
 if i in (100,101,102):
  v=col(x) if i==102 else a
  return check('Lag coefficient',dict(B)[0 if i==102 else 1],np.dot((a-avg(a))[:n if i==102 else n-1],(v-avg(v))[0 if i==102 else 1:])/((n-1)*sd(a)*sd(v)))
 if i in (103,153):
  z=st.linregress(np.arange(1,n+1),a) if i==103 else st.linregress(a[:-1],a[1:])
  return check('Trend or AR coefficients',b[:2],[z.intercept,z.slope])
 if i==104:return check('Moving average',b[1],avg(a[-3:]))
 if i in (105,106,108):
  errors=[float(h[1])-h[2] for h in t[-1][2] if h[2]!=None]
  return check('Forecast MAD and MSD',b[2:4],[avg(np.abs(errors)),avg(np.square(errors))])
 if i==107:return check('Seasonal sum',sum(b),0)
 if i in (109,110,111):
  X=np.column_stack([np.ones(n)]+[col(d['columns'].index(h[0])) for h in B[1:]])
  return check('OLS coefficients',[h[1] for h in B],np.linalg.lstsq(X,a,rcond=None)[0])
 if i in (112,115,119):
  rho=st.pearsonr(a,col(x)).statistic
  return check('Correlation derived statistic',b[1],{112:1+abs(rho),115:rho,119:rho*rho*100}[i])
 if i==113:
  ids=np.array(t[1][2])[:,1];return check('Cluster centroid',[h[2] for h in B],[avg(st.zscore(col(x),ddof=1)[ids==h[0]]) for h in B])
 if i==114:return check('Poisson rate',b[2],sum(a)/sum(col(x)))
 if i in (116,117):return check('Contrast',b[1],avg(groups[0])-avg(groups[1]))
 if i in (118,130):return check('Cell mean',b[1],avg(a[(r[:,2]=='A')&(r[:,5]=='East')]))
 if i in (120,121):
  eta=b[1]+B[1][1]*col(x)
  fit=sp.expit(eta) if i==120 else np.exp(eta)*col(11)
  return check('GLM mean score equation',avg(fit),avg(a))
 if i==122:return check('Operating characteristic',B[-1][1],st.binom.cdf(1,50,.1))
 if i in (123,124,125):return check('Failure and censor counts',b[:2],[sum(col(x)),n-sum(col(x))])
 if i in (126,127):
  state=int(d['target']);v=[]
  for j in a:
   state=(1664525*state+1013904223)%2**32;v.append(st.norm.ppf((state+.5)/2**32))
  return check('Seeded normal values',[h[2] for h in B],v if i==127 else avg(a)+sd(a)*np.array(v))
 if i==128:return check('Cross product',b[1],a@a)
 if i==129:return check('Bubble size range',b[1:],[min(col(9)),max(col(9))])
 if i in (131,132):return check('Group sums',[h[2] for h in B],list(map(sum,groups)))
 if i==135:return check('Nonmissing',b[1],sum(a!=''))
 if 136<=i<=141:
  pred=t[-1][2];act=a[[int(h[0])-1 for h in pred]];v=np.array([h[2] for h in pred])
  if i in (137,139,140):return check('RMSE',t[1][2][0][1],np.sqrt(avg((act-v)**2)))
  return check('Confusion counts',[h[1:] for h in t[1][2]],[[sum((act==j)&((v>=.5)==u)) for u in [0,1]] for j in [0,1]])
 if i==142:return check('Event probability',b[1],(n-2)/(n-1+sum(np.diff(a))))
 if i==143:return check('Weibull quantiles',t[1][2][0],st.weibull_min.ppf([.00135,.5,.99865],b[1],scale=b[2]),1e-4)
 if i==144:return check('Stage mean',b[2],avg(a[:30]))
 if i==145:return check('Runs',b[1],1+sum(np.diff(a>np.median(a))))
 if i in (147,148,149,150):return check('Range and mean',b[1:],[min(a),avg(a),max(a)])
 if i==152:return check('Producer and consumer risks',b[3:],[st.binom.sf(b[1],b[0],.01),st.binom.cdf(b[1],b[0],.06)])
 if i==154:
  def mean(mask):return avg(a[mask])
  P,O=r[:,0],r[:,1]
  ss=sum((mean((P==p)&(O==o))-mean(P==p)-mean(O==o)+avg(a))**2 for p,o in zip(P,O))
  return check('Interaction SS',b[2],ss)
 if i==155:
  h=np.asarray(t[-1][2],float);v=st.linregress(h[:,1],st.norm.ppf(h[:,3]))
  return check('Gage bias',b[0],d['target']+v.intercept/v.slope)
 if i==158:return check('Process mean',t[2][2][0][3],avg(a))
 if i in (156,157):return check('Roll means',[h[1] for h in t[-1][2]],a.reshape(-1,3).mean(1))
 if i in (159,160,162):
  c=next(z[2] for z in t if z[0]=='Cell means')
  return check('Cell means',[h[-1] for h in c],[avg(a[(g==h[0])&(r[:,2]==h[1])]) for h in c])
 if i==161:
  X=np.column_stack([np.ones(n),g=='B',col(3)])
  return check('Covariate coefficient',t[1][2][0][0],np.linalg.lstsq(X,a,rcond=None)[0][2])
 if i==163:return check('Mean vectors',[h[2] for h in t[-1][2]],list(map(avg,groups)))
 if i==164:return check('First step R squared',float(b[-1][:-1]),100*np.corrcoef(a,col(x))[0,1]**2,.005)
 if i==165:
  fit=lambda x,c,k:c*(1-np.exp(-k*x))
  coef=opt.curve_fit(fit,col(x),a,p0=[25,.3])[0]
  return check('Nonlinear SSE',float(t[-1][2][0][1]),sum((a-fit(col(x),*coef))**2))
 if i in (166,167):return check('Category counts',[h[2] for h in B[:3]],[sum(a==h[1]) for h in B[:3]])
 if i in (168,169,170):
  v=np.column_stack([a,col(x)]);return check('Pooled covariance',[h[1:] for h in B],avg([np.cov(v[r[:,2]==j].T) for j in set(r[:,2])],axis=0))
 if i==171:return check('Sequence mean',b[2],avg(a[r[:,2]=='AB']))
 if i==172:return check('Achieved margin',[h[3] for h in t[1][2]],[st.t.ppf(.975,h[2]-1)*h[0]/np.sqrt(h[2]) for h in t[1][2]])
 if i==173:
  assert Counter(map(tuple,r))==Counter((h[1],h[0],h[2]) for h in B)
  return check('Qualitative cause mapping only',len(B),n)
 if i==174:return check('Minimum sample mean',b[-1],b[2]+float(b[5])*b[3])
 if i==175:return check('Exponential median',t[1][2][0][1],np.log(2)*t[1][2][0][0])
 if i==176:return check('Lognormal B10',[h[6] for h in B],[st.lognorm.ppf(.1,h[2],scale=np.exp(h[1])) for h in B])
 if i==177:return check('Exponential mean life',[h[1] for h in B[:-1]],[sum(a[col(2)==h[0]])/sum(col(1)[col(2)==h[0]]) for h in B[:-1]])
 if i==178:return check('Claim rate',b[3],sum(col(1))/sum(col(2)))
 if i==179:return check('Power law shape',b[0],n/sum(np.log(b[2]/a)))
 if i==180:return check('Test duration',[float(h[-1]) for h in B],[h[1]*(-np.log(.05)/h[4])**(1/h[0]) for h in B],.0005)
 if i==181:return check('Cox events',b[0],sum(col(1)))
 Z=st.zscore(r[:,:3].astype(float),ddof=1)
 if i==182:return check('Communalities',[h[3] for h in B],[sum(np.square(h[1:3])) for h in B])
 if i==183:
  from scipy.spatial.distance import pdist
  return check('First linkage',b[3],min(pdist(Z)))
 if i==184:return check('First linkage',b[3],(1-max(np.corrcoef(Z.T)[np.triu_indices(3,1)]))/2)
 if i==185:return check('Confusion matrix',[h[1:] for h in B],[[sum(h[3]==v[0] and h[2]==j for h in t[-1][2]) for j in t[0][1][1:]] for v in B])
 if i in (186,187):
  A=np.column_stack([r[:,j]==v for j in ([3,4,5] if i==187 else [3]) for v in sorted(set(r[:,j]))]).astype(float)
  if i==186:A=A.T@np.column_stack([g==v for v in sorted(set(g))])
  P=A/A.sum();E=np.outer(P.sum(1),P.sum(0))
  return check('First inertia',b[1],np.linalg.svd((P-E)/np.sqrt(E),compute_uv=False)[0]**2)
 raise ValueError('missing check')
for i,d in enumerate(D):
 try:run()
 except Exception as e:print(i,str(e)[:58]);bad.append(i)
assert len(D)==189 and not bad,bad
