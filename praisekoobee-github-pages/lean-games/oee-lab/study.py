"""Run python study.py [output directory] with Matplotlib. Pipe mill training data only."""
from pathlib import Path
import sys,math,csv
import matplotlib
matplotlib.use('Agg')
import matplotlib.pyplot as plt
from matplotlib.backends.backend_pdf import PdfPages
out=Path(sys.argv[1] if len(sys.argv)>1 else '.')
out.mkdir(exist_ok=True,parents=True)
def save(name,cols,rows):
 with (out/name).open('w',newline='',encoding='utf-8-sig') as f:
  w=csv.writer(f);w.writerow(cols);w.writerows(rows)
# Weekly TPM example. Each pipe is 12 m long. Ideal speed is 20 m/min.
rate=100
cal,ops,planned,fail,setup,minor=168,144,16,6,6,3
ppt=ops-planned
run=ppt-fail-setup
made=math.floor((run-minor)*rate*.90)
startup=4*6
reject=6*math.floor((made//6-4)*.03)
net=made/rate
good=(made-startup-reject)/rate
times=[cal,ops,ppt,run,net,good]
assert times==[168,144,128,116,101.7,98.46]
days=[[d,24,24,planned/6,1,1,.5,run/6,made//6,4,reject//6,1641] for d in 'Mon Tue Wed Thu Fri Sat'.split()]+[['Sun',24]+[0]*10]
save('Pipe-week.csv','Day,Calendar h,Operations h,Planned stops h,Welder fault h,Roll change h,Minor stop h,Operating h,Made,Startup scrap,Running rejects,Good'.split(','),days)
loss=[('Welder faults',fail),('Roll changes',setup),('Minor stops',minor),('Speed loss',run-minor-net),('Running rejects',reject/rate),('Start-up scrap',startup/rate)]
planned=[('Planned stops',16)]
metrics=['OEE','OOE','TEEP'];sets=[loss,loss+planned,loss+planned+[('Off schedule',24)]]
paretos=[]
for metric,den,items in zip(metrics,[ppt,ops,cal],sets):
 assert math.isclose(sum(v for k,v in items),den-good)
 assert math.isclose(run/ppt*net/run*good/net*ppt/den,good/den)
 total=0
 for k,v in sorted(items,key=lambda p:-p[1]):
  total+=v
  paretos.append([metric,k,round(v,5),round(rate*v),100*v/(den-good),100*total/(den-good)])
save('Pipe-Paretos.csv',['Metric','Loss','Hours','Equivalent tubes','Share %','Cumulative %'],paretos)
mix=[['A · Standard',60,240,52,1,2,11232,216],['B · Structural',89,180,32,1,2,5040,90],
     ['C · API line pipe',114,120,22,2,1,2280,120],['D · Heavy wall',168,90,10,2,1,720,45]]
prod=[]
for label,width,rate,h,s,b,made,bad in mix:
 p=h+s+b;g=(made-bad)/rate
 prod.append([label,width,rate,h,s,b,made,bad,made/rate,g,p,p*ops/ppt,p*cal/ppt,100*g/p,100*g/p*ppt/ops,100*g/p*ppt/cal,100*g/ppt,100*g/cal])
assert sum(a[10] for a in prod)==ppt
save('Finishing-mix.csv','Product,OD mm,Ideal tubes/h,Run h,Setup h,Failure h,Tubes,Rejected tubes,Net h,Good h,PPT h,Allocated ops h,Allocated calendar h,OEE %,OOE %,TEEP %,OEE pp,TEEP pp'.split(','),prod)
print(times, [100*good/d for d in [ppt,ops,cal]],sum(r[9] for r in prod))
navy='#142f45';blue='#1765a0';teal='#047b70';rust='#b64b21';gold='#e6a432'
palette=[navy,'#335674',blue,'#3c8aba','#49a49a',teal]
plt.rcParams.update({'text.color':navy,'axes.labelcolor':navy,'xtick.color':navy,'ytick.color':navy,'font.size':11,'axes.spines.top':False,'axes.spines.right':False,'axes.spines.left':False,'axes.spines.bottom':False})
pdf=PdfPages(out/'Pipe-mill-charts.pdf')
def page(title,sub):
 fig=plt.figure(figsize=(13.5,7.4))
 fig.text(.05,.94,title,fontsize=21,weight='bold')
 fig.text(.05,.888,sub,fontsize=12)
 return fig
def finish(fig,name,note):
 fig.text(.05,.045,note,fontsize=10)
 pdf.savefig(fig);fig.savefig(out/(name+'.png'),dpi=190);plt.close(fig)
fig=page('01    From 168 calendar hours to 98.46 good hours','ERW pipe mill    /    12 m tubes    /    100 tubes per ideal hour    /    9,846 first-pass tubes')
ax=fig.add_axes([.205,.155,.52,.675])
for i,(v,k) in enumerate(zip(times,['Calendar','Operations','Planned production','Operating','Net operating','Fully productive'])):
 ax.barh(i,v,color=palette[i],height=.62)
 ax.text(v-3,i,f'{v:g} h   ·   {v/cal:.1%}',ha='right',va='center',color="white",weight='bold')
 if i:
  d=times[i-1]-v
  ax.barh(i,d,left=v,color=gold,height=.62)
  ax.plot([v+d]*2,[i-1+.31,i-.31],color='#9caebb',ls=':')
  ax.text(174,i,f'−{d:g} h  ({d/cal:.1%})   '+['Off schedule','Planned stops','Availability','Performance','Quality'][i-1],va='center',clip_on=False)
 if i<3:
  ax.text(3,i,['TEEP','OOE','OEE'][i]+'  [base]',color="white",weight='bold',va='center')
ax.set_yticks(range(6),['Calendar','Operations','Planned production','Operating','Net operating','Fully productive']);ax.invert_yaxis();ax.set_xlim(0,170);ax.set_xticks([0,24,48,72,96,120,144,168]);ax.tick_params(length=0,pad=8)
finish(fig,'Time-waterfall','All percentages use the 168-hour calendar. Gold shows the hours removed at each step. Performance and quality use ideal-rate equivalent hours.')
fig=page('02    Effectiveness and the six production losses','One week at the pipe mill    /    Same first-pass output, three time bases')
a,b=fig.subplots(1,2,gridspec_kw={'width_ratios':[1,1.4]});fig.subplots_adjust(left=.07,right=.94,bottom=.19,top=.75,wspace=.55)
a.set_title('Effectiveness (%)',loc='left',pad=18);a.set_ylim(0,100)
for i,d in enumerate([ppt,ops,cal]):
 a.bar(i,100*good/d,color=[teal,blue,navy][i],width=.62);a.text(i,100*good/d+2,f'{100*good/d:.2f}%',ha='center',weight='bold')
a.set_xticks(range(3),metrics)
b.set_title('Capacity lost (equivalent tubes)',loc='left',pad=18)
for i,v in enumerate([600,600,300,1130,300,24]):
 b.barh(i,v,color=[blue,blue,rust,rust,teal,teal][i],height=.56);b.text(v+45,i,f'{v:,}',va='center')
b.set_yticks(range(6),['Breakdowns','Setup','Minor stops','Reduced speed','Running rejects','Start-up scrap']);b.invert_yaxis();b.set_xlim(0,1350)
finish(fig,'Six-losses','Blue = availability     •     Orange = performance     •     Green = quality. The 16 planned and 24 off-schedule hours sit outside the six production losses.')
fig=page('03    Which products consume finishing capacity?','Mixed-volume pipe mill    /    Each setup is assigned to the incoming product    /    Contributions sum to the weekly line result')
a,b=fig.subplots(1,2);fig.subplots_adjust(left=.155,right=.95,bottom=.21,top=.73,wspace=.26)
for j,(k,c) in enumerate(zip(['Operating','Setup','Breakdown'],[blue,gold,rust])):
 a.barh(range(4),[r[3+j] for r in prod],left=[sum(r[3:3+j]) for r in prod],color=c,label=k,height=.47)
for i,r in enumerate(prod):
 a.text(r[10]+.7,i,f'{r[3]:g} + {r[4]:g} + {r[5]:g}',va='center',fontsize=10)
a.set_xlim(0,72);a.set_yticks(range(4),[r[0] for r in prod]);a.invert_yaxis();a.set_xlabel('Hours of planned production')
for j,(k,c) in enumerate(zip(['OEE','TEEP'],[teal,navy])):
 ys=[i+(j-.5)*.32 for i in range(4)]
 b.barh(ys,[r[16+j] for r in prod],height=.27,color=c,label=k)
 for y,r in zip(ys,prod):b.text(r[16+j]+.4,y,f'{r[16+j]:.2f}',va='center',fontsize=10)
b.set_yticks(range(4),list('ABCD'));b.invert_yaxis();b.set_xlim(0,43);b.set_xlabel('Contribution to line result (percentage points)')
for ax in (a,b):ax.legend(loc='lower left',bbox_to_anchor=(0,1.02),frameon=False,ncol=3,fontsize=10)
finish(fig,'Finishing-mix','Operating time totals 116 h. Six hours of setup and six of breakdowns bring the line to 128 planned hours. The four pipe orders form a separate training week.')
for key in metrics:
 rows=[r for r in paretos if r[0]==key];total=sum(r[2] for r in rows)
 fig=page(key+'    |    Pareto of pipe mill losses',f'{total:.2f} lost hours    /    {sum(r[3] for r in rows):,.0f} equivalent tubes    /    Cumulative share of losses')
 ax=fig.add_axes([.08,.24,.84,.55]);ax2=ax.twinx();ax.set_ylim(0,total);ax2.set_ylim(0,100)
 ax.bar(range(len(rows)),[r[2] for r in rows],color=blue,width=.82)
 ax2.plot(range(len(rows)),[r[-1] for r in rows],color=rust,marker='o',lw=2.5)
 ax2.axhline(80,ls='--',color='#b89c7a')
 for i,r in enumerate(rows):
  ax.text(i,r[2]+total*(.045 if i==0 else .016),f'{r[2]:g} h\n{r[3]:,} tubes',ha='center',color=blue,weight='bold')
  ax2.text(i,r[-1]+4 if i else r[-1]+19,f'{r[-1]:.1f}%',ha='center',color=rust)
 ax.set_ylabel('Lost hours');ax2.set_ylabel('Cumulative %');ax.set_xticks(range(len(rows)),[r[1].replace(' / ','/').replace(' ','\n') for r in rows],fontsize=10)
 finish(fig,key+'-Pareto','The dashed line marks 80% of losses. Equivalent tubes show capacity at ideal rate, not additional saleable orders.')
fig=page('04    Good output by pipe size','Mixed orders    /    First-pass tubes ranked by volume    /    Hours earned at each product’s own ideal rate')
a=fig.add_axes([.09,.20,.82,.58]);b=a.twinx()
qty=[r[6]-r[7] for r in prod];tot=sum(qty)
a.set_ylim(0,tot);b.set_ylim(0,100)
a.bar(range(4),qty,color=teal,width=.72)
cum=[100*sum(qty[:i+1])/tot for i in range(4)]
b.plot(range(4),cum,color=rust,marker='o',lw=2.5)
for i,r in enumerate(prod):
 a.text(i,qty[i]*.5 if i<3 else qty[i]+tot*.04,f'{qty[i]:,}',color="white" if i<3 else teal,weight='bold',ha='center',va='center')
 b.text(i,cum[i]+4,f'{cum[i]:.1f}%',ha='center',color=rust)
a.set_xticks(range(4),[f'{r[0]}\n{r[1]} mm · {r[9]:g} h' for r in prod]);a.set_ylabel('Good tubes');b.set_ylabel('Cumulative %')
finish(fig,'Good-volume','Good tubes are counted once at first pass. This chart ranks output, separate from the three loss Paretos.')
pdf.close()
