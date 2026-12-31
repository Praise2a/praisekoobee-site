#!/usr/bin/env python3
"""Independent calculations using the released fictional data and worked values.
This is selected-case arithmetic/statistical evidence, NOT full method/accreditation verification.
"""
from pathlib import Path
import csv,json,itertools,math,re
from lxml import html
import numpy as np
from scipy import stats
from openpyxl import load_workbook
R=Path(__file__).resolve().parents[2];P=R/'praisekoobee-github-pages';SS=P/'six-sigma-sensei';D=SS/'practice-data';O=R/'docs/platform-audit'
audit=list(csv.DictReader((O/'six-sigma-lesson-audit.csv').open()));by={r['lesson_id']:r for r in audit}
checks=[]
def add(id,label,actual,expected,tol,source):
 actual=float(actual);expected=float(expected)
 checks.append({'lesson_id':id,'check':label,'recomputed':actual,'published_or_reference':expected,'tolerance':tol,'status':'PASS' if abs(actual-expected)<=tol else 'REVIEW','source':source})
def arr(file,head=True):return np.loadtxt(D/file,delimiter=',',skiprows=int(head))
def doc(id):return html.fromstring((P/by[id]['route'].strip('/')/'index.html').read_bytes())
def tab(node):return [[' '.join(c.text_content().split()) for c in r.xpath('./th|./td')] for r in node.xpath('.//tr')]
def tables(id,which='p-learn'):return [tab(t) for t in doc(id).xpath('//*[@id="'+which+'"]//table')]
# Raw data imports: sample statistics, then independent simple OLS regression.
id='yellow.iii-a.centre-and-spread';a=arr('mill-speed-by-product.csv');src='Mill speed workbook 14 values per product'
for j,exp in enumerate((41.6,31.1)):add(id,'product '+str(j+1)+' mean',a[:,j].mean(),exp,.051,src)
for j,exp in enumerate((1.5,3.3)):add(id,'product '+str(j+1)+' sample SD',a[:,j].std(ddof=1),exp,.051,src)
add(id,'pooled mean',a.mean(),36.4,.051,src);add(id,'pooled sample SD',a.std(ddof=1),5.9,.051,src)
for id,file,slope,intercept,r2,stol,itol in [
 ('yellow.iv-f.correlation-and-regression','yellow-speed-rejects.csv',.102,-2.10,.53,.0005,.005),
 ('green.iv-a.correlation-and-regression','green-speed-rejects.csv',.061,-2.91,.66,.0005,.005),
 ('black.vi-a.relationships-between-variables','black-speed-thickness.csv',.0109,2.087,.94,.00005,.0005)]:
 a=arr(file);st=stats.linregress(a[:,1],a[:,0])
 add(id,'OLS slope',st.slope,slope,stol,file);add(id,'OLS intercept',st.intercept,intercept,itol,file);add(id,'coefficient of determination',st.rvalue**2,r2,.005,file)
 if 'green' in id:add(id,'prediction at 90 m/min',st.intercept+st.slope*90,2.55,.005,file+'; note unrounded calculation')
 if 'black' in id:
  x,y=a[:,1],a[:,0];n=len(x);pred=st.intercept+st.slope*75;res=y-(st.intercept+st.slope*x);s=np.sqrt(np.sum(res**2)/(n-2));leverage=1/n+(75-x.mean())**2/np.sum((x-x.mean())**2);t=stats.t.ppf(.975,n-2)
  add(id,'prediction at speed 75',pred,2.904,.001,file)
  add(id,'95% mean interval half width',t*s*np.sqrt(leverage),.0197,.0002,file)
  add(id,'95% individual prediction interval half width',t*s*np.sqrt(1+leverage),.1057,.0002,file)
# Xbar/R, p-chart calculations independently from the published workbook.
id='green.vi-a.build-and-read-a-control-chart';a=arr('green-carton-subgroups.csv',False);m=a[:20].mean();rb=np.ptp(a[:20],axis=1).mean();lcl=m-.577*rb;ucl=m+.577*rb
for label,v,e,tol in [('grand mean',m,499.84,.006),('mean range',rb,4.32,.006),('Xbar LCL',lcl,497.35,.006),('Xbar UCL',ucl,502.33,.006),('R UCL',2.114*rb,9.12,.006)]:add(id,label,v,e,tol,'first 20 of 25 raw subgroups, n=5')
add(id,'out-of-baseline-limit subgroups',sum((a.mean(1)<lcl)|(a.mean(1)>ucl)),3,0,'fixed 20-row baseline')
id='green.vi-a.charts-for-counts-and-proportions';a=arr('green-carton-p-chart.csv',False);pb=a[:,0].sum()/a[:,1].sum();pp=a[:,0]/a[:,1];u=pb+3*np.sqrt(pb*(1-pb)/a[:,1])
add(id,'pooled p-bar',pb,.054,.0005,'20 raw workbook count pairs');add(id,'day14 reject proportion',pp[13],.099,.0005,'45 of 455');add(id,'out-of-limit high day (one-based)',int(np.flatnonzero(pp>u)[0]+1),14,0,'variable denominators')
# Crossed R&R variance components, independently from raw workbook readings.
id='green.iii-e.can-the-gauge-be-trusted';a=np.array([float(x[3]) for x in csv.reader((D/'green-gage-crossed.csv').open())]).reshape(10,3,2);p,o,r=a.shape;cell=a.mean(2);pm=a.mean((1,2));om=a.mean((0,2));gm=a.mean()
mse=np.sum((a-cell[:,:,None])**2)/(p*o*(r-1));msi=r*np.sum((cell-pm[:,None]-om[None,:]+gm)**2)/((p-1)*(o-1));msp=o*r*np.sum((pm-gm)**2)/(p-1);mso=p*r*np.sum((om-gm)**2)/(o-1)
rep=max(0,(mso-msi)/(p*r))+max(0,(msi-mse)/r);part=max(0,(msp-msi)/(o*r));g=mse+rep
for label,v,e,tol in [('repeatability variance',mse,.0193,.00006),('reproducibility variance',rep,.0197,.00006),('total gage variance',g,.0390,.00006),('part to part variance',part,1.0659,.00006),('gage % study variation',100*np.sqrt(g/(g+part)),18.8,.051)]:add(id,label,v,e,tol,'balanced crossed 10 parts × 3 appraisers × 2 trials')
# Two-way ANOVA replicated published HTML data.
id='black.vii.interaction';a=arr('black-entry-method-shift.csv');cells=np.array([[a[(a[:,1]==x)&(a[:,2]==y),0] for y in (-1,1)] for x in (-1,1)]);m=cells.mean(2);gm=cells.mean();n=cells.shape[2]
mse=np.sum((cells-m[:,:,None])**2)/(4*(n-1));fA=2*n*np.sum((m.mean(1)-gm)**2)/mse;fB=2*n*np.sum((m.mean(0)-gm)**2)/mse;fi=n*np.sum((m-m.mean(0)[None,:]-m.mean(1)[:,None]+gm)**2)/mse
for label,v,e in [('entry method F',fA,36.91),('shift F',fB,119.59),('interaction F',fi,13.29)]:add(id,label,v,e,.006,'24 balanced pilot runs from displayed table')
add(id,'interaction p',stats.f.sf(fi,1,20),.0016,.00006,'F(1,20)')
# Additional calculations from checked source examples, not expected output from engine.
id='yellow.i-c.who-does-what';add(id,'team cost',sum((3,12,6,1,.5))*12*65,17550,.001,'Step 1 role-hours evidence');add(id,'overtime value',13*12*8*38*1.5,71136,.001,'13 Saturdays; 12 people; 8h, $38, 1.5x')
id='yellow.i-d.teams-and-how-they-develop';add(id,'meeting cost',8*1.5*65,780,0,'8 people, 1.5h, $65');add(id,'4 wasted meetings',4*8*1.5*65,3120,0,'4 meetings')
id='yellow.i-d.deciding-together';add(id,'top idea vote share',100*7/32,21.9,.051,'7 of 32 votes')
id='yellow.ii-a.choosing-projects-and-people';weights=np.array([.35,.25,.2,.1,.1]);scores=[([9,8,8,9,8],8.45),([7,8,7,8,9],7.55),([8,6,4,5,6],6.20),([6,5,9,9,7],6.75),([5,4,2,3,4],3.85),([3,3,3,5,4],3.30)]
for i,(s,e) in enumerate(scores):add(id,'weighted project '+str(i+1),np.dot(s,weights),e,.001,'Lesson candidate scoring matrix')
id='yellow.ii-b.the-project-charter';add(id,'late percentage',100*18/120,15,0,'baseline 18 of 120');add(id,'relative late reduction',(18-6)/18*100,66.7,.051,'goal 6 of 120')
id='green.ii-d.choose-the-planning-tool';weights=[.4,.25,.2,.15]
for i,(score,e) in enumerate([([5,4,5,4],4.6),([5,1,1,3],2.9),([2,3,5,4],3.15),([3,4,4,5],3.75)]):add(id,'weighted option '+str(i+1),np.dot(weights,score),e,.001,'Lesson option criteria')
id='green.ii-f.decide-together';vote=np.array([[1,3,2,4,5],[2,1,3,5,4],[1,2,4,3,5],[3,1,2,4,5],[1,4,2,3,5],[2,1,3,4,5]])
for i,e in enumerate([10,12,16,23,29]):add(id,'rank total '+str(i+1),vote[:,i].sum(),e,0,'Lesson ranked vote table')
id='black.iv-a.segmentation-sipoc-ctq-trees-smart-goals-and-charter-reviews';add(id,'on-time gain points',95-88,7,0,'88 to 95%');add(id,'late rate reduction',(12-5)/12*100,58,.5,'12 to 5%')
id='black.vii-b.kaizen-blitz-and-smed';add(id,'annual capacity value',45/60*520*900,351000,0,'45 min × 520 × $900/hour; gross capacity value')
id='black.vii-b.pull-kanban-levelling-and-cells-sized-and-balanced';add(id,'takt',27000/540,50,0,'27k seconds / 540');add(id,'pitch',50*12,600,0,'50 seconds x 12');add(id,'Little law WIP',90*1.6,144,0,'90/h x 1.6h');add(id,'balance efficiency',182/(4*60)*100,76,.5,'182 seconds over 4 x 60s')
id='master.i-f.risk-and-regulation-in-the-pipeline';cost=[220,180,300,150,260];benefit=[600,400,900,330,700];chance=[.8,.9,.5,.7,.85];plans=[]
for mask in itertools.product((0,1),repeat=5):
 c=sum(x*y for x,y in zip(cost,mask));v=sum((b*q-k)*y for b,q,k,y in zip(benefit,chance,cost,mask))
 if c<=640:plans.append((v,c,mask))
v,c,mask=max(plans);add(id,'best feasible expected value, $k',v,676,.001,'enumerated all 32 subsets under $640k');assert mask==(1,0,0,1,1);add(id,'best cost, $k',c,630,0,'A,D,E')
id='master.ii-a.systems-thinking-culture-and-maturity';gaps=np.array([4.5,4.2,3.8,4,4.1])-np.array([3,2.6,2.1,2.4,2.8]);add(id,'max leadership-frontline gap',gaps.max(),1.7,.001,'five dimension scores')
id='master.ii-d.commitment-gaps-and-change-models';add(id,'total gap',sum([5-4,4-2,5-3,3-1,4-3,4-4]),8,0,'six stakeholders')
id='master.ii-d.deployment-structure-and-belt-ratios';add(id,'Black belts',4200/100,42,0,'ratio');add(id,'Green belts',4200/40,105,0,'ratio');add(id,'Master Black belts',math.ceil(42/15),3,0,'ratio, round up')
id='master.ii-f.revenue-growth-margin-market-share-and-opportunity-cost';add(id,'revenue growth',100*(91.5/84-1),8.9,.051,'source revenue');add(id,'market share',91.5/640*100,14.3,.051,'source market');add(id,'gross margin w savings',(91.5-65+.7)/91.5*100,29.7,.051,'source COGS');add(id,'six-month opportunity cost in millions',.7*6/12,.35,.001,'annual savings');add(id,'break-even volume loss',(1-30/35)*100,14.3,.051,'unit gross profit 30 -> 35')
id='master.iii-b.overlap-and-prioritization';add(id,'Jaccard overlap',2/3*100,66.7,.051,'intersection two, union three');add(id,'duplicated design saving',600*.35*85,17850,0,'600h, 35%, $85/h')
id='master.iii-b.supply-and-demand-for-belt-hours';d=[380,520,610,560,430,360];back=0;seq=[]
for x in d:back=max(0,back+x-480);seq.append(back)
add(id,'annual-window utilization',sum(d)/(6*480)*100,99.3,.051,'six-month table');add(id,'April max backlog',max(seq),250,0,'cumulative backlog with floor zero');add(id,'June backlog',seq[-1],80,0,'carryover')
id='master.iii-c.hard-soft-dollars-and-activity-costing';add(id,'hard-dollar share',(120000+60000)/300000*100,60,0,'hard, soft and avoidance categories')
id='master.iv-b.build-the-training-plan';w=load_workbook(next((SS/'master-black-belt').rglob('master-training-workbook.xlsx')),read_only=True,data_only=False)['Plan'];class_size=w['B3'].value;rate=w['B4'].value;days=cost=persondays=0
for i in range(8,13):
 ppl,d,seat=[w.cell(i,j).value for j in (2,3,4)];td=math.ceil(ppl/class_size)*d;days+=td;cost+=td*rate+ppl*seat;persondays+=ppl*d
add(id,'training direct cost',cost,176100,0,'Plan workbook rates and per-group seat fees');add(id,'trainer days',days,75,0,'rounded-up class count');add(id,'person-days away',persondays,1112,0,'people × class days');add(id,'trainer spare days',2*38*5*.5-days,115,0,'two half-time trainers 38 weeks')
id='master.v-a.scope-resource-and-review-with-champions';add(id,'available pool',3*1000*.5*.75,1125,0,'three Black Belts half-year 75%');add(id,'selected project hours',450+380,830,0,'ranking and cap 500h');add(id,'remaining hours',1125-830,295,0,'1125-830')
id='master.v-b.coach-non-belt-participants';add(id,'qualified Green Belts',60*.15,9,.001,'60 non-belt trainees × 15%');add(id,'cost per new Green Belt',66000/(60*.15),7333,1,'programme cost 66000')
id='master.v-a.coach-executives-and-champions';add(id,'Fisher exact p-value',stats.fisher_exact([[11,3],[4,10]]).pvalue,.0213,.0001,'published 2x2 counts')
id='master.vi-b.logistic-regression-binary-ordinal-and-nominal';add(id,'delay odds ratio',math.exp(.51),1.66,.006,'published rounded coefficient');add(id,'premium odds ratio',math.exp(-1.10),.33,.006,'published rounded coefficient');add(id,'cost at 0.5 cutoff',15*4+3,63,0,'false negatives x4 + false positive');add(id,'cost at 0.2 cutoff',7*4+26,54,0,'false negatives x4 + false positive')
with (O/'six-sigma-numerical-checks.csv').open('w',newline='') as f:
 wr=csv.DictWriter(f,fieldnames=list(checks[0]),lineterminator='\n');wr.writeheader();wr.writerows(checks)
print(len(checks),'independent calculations; review flags:',[(c['lesson_id'],c['check'],c['recomputed'],c['published_or_reference']) for c in checks if c['status']!='PASS'])
