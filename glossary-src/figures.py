# Original illustrations for glossary entries. Generated to app/ld-fig.js. Numbers shown are illustrative only.
import json
def R(x,y,w,h,c='s',rx=3): return f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="{rx}" class="f-{c}"/>'
def L(x1,y1,x2,y2,c='s',d=''): return f'<line x1="{x1}" y1="{y1}" x2="{x2}" y2="{y2}" class="f-{c}"'+(f' stroke-dasharray="{d}"' if d else '')+'/>'
def C(x,y,r,c='s'): return f'<circle cx="{x}" cy="{y}" r="{r}" class="f-{c}"/>'
def T(x,y,s,c='t',a='middle'): return f'<text x="{x}" y="{y}" text-anchor="{a}" class="f-{c}">{s}</text>'
def P(d,c='s'): return f'<path d="{d}" class="f-{c}"/>'
def AR(x1,y1,x2,y2,c='a'): return L(x1,y1,x2,y2,c)+P(arrowhead(x1,y1,x2,y2),'fa')
import math
def arrowhead(x1,y1,x2,y2,s=7):
    a=math.atan2(y2-y1,x2-x1);p=lambda t:(round(x2-s*math.cos(a+t),1),round(y2-s*math.sin(a+t),1))
    (ax,ay),(bx,by)=p(0.45),p(-0.45);return f'M{x2},{y2}L{ax},{ay}L{bx},{by}Z'
F={}
def fig(i,cap,body): F[i]={'cap':cap,'svg':'<svg viewBox="0 0 400 250" role="img" aria-label="'+cap.replace('"','')+'">'+''.join(body)+'</svg>'}
# obeya
b=[R(20,20,360,200,'s',6)]
for k,x in enumerate([34,148,262]):
    b+=[R(x,32,104,70,'p')]
    for r in range(3):
        for q in range(5):
            b+=[R(x+8+q*18,40+r*20,13,13,'fa' if (k*7+r*5+q)%6==0 else 'm',2)]
b+=[R(120,140,160,36,'p',18)]
for x in [140,170,200,230,260]: b+=[C(x,196,8,'s')]
b+=[T(200,162,'Team table','m'),T(200,236,'Plan, measures, open issues and actions on the walls','m')]
fig('obeya','Obeya: a team table in front of walls that show the plan, measures and open issues. Illustration.',b)
# kanban
b=[R(14,90,100,70,'p'),T(64,122,'Supplying','t'),T(64,138,'process','t'),R(286,90,100,70,'p'),T(336,122,'Customer','t'),T(336,138,'process','t'),R(150,100,100,50,'s'),T(200,122,'Supermarket','t'),T(200,138,'(set quantity)','m'),
 AR(114,115,150,115,'a'),T(132,106,'parts','m'),AR(250,115,286,115,'a'),T(268,106,'parts','m'),
 P('M336,90 C336,30 64,30 64,90','a'),P(arrowhead(336,60,64,60) if False else 'M64,90L58,80L70,80Z','fa'),T(200,34,'kanban card goes back: make or move what was used','t'),
 R(188,196,24,16,'fa',2),T(200,232,'Card = part, quantity, source, destination','m')]
fig('kanban','Kanban: a card travels back when parts are used and authorises replacement of the same quantity. Illustration.',b)
# andon
b=[R(60,20,44,150,'p'),C(82,50,14,'m'),C(82,95,14,'m'),C(82,140,14,'fa'),R(70,170,24,40,'s'),T(82,232,'Light tower','m'),R(150,40,230,120,'p'),T(265,62,'Andon board','t')]
for i in range(6):
    x=164+i*35;b+=[R(x,80,28,28,'fa' if i==3 else 'm',3),T(x+14,99,str(i+1),'t')]
b+=[T(265,140,'Station 4 has called for help','t'),T(265,200,'Response: leader comes, helps, decides whether to stop','m')]
fig('andon','Andon: a light and board show which station has called for help. Illustration.',b)
# U cell
b=[P('M70,40 L330,40 L330,200 L70,200','s'),]
for i,(x,y) in enumerate([(100,55),(180,55),(260,55),(300,110),(260,170),(180,170),(100,170)]):
    b+=[R(x-22,y-14,44,28,'p'),T(x,y+4,str(i+1),'t')]
b+=[R(60,100,26,40,'m',2),T(73,124,'in','t'),R(150,100,26,40,'m',2) if False else '',
 P('M120,122 C170,122 250,122 285,122','a'),P('M70,70 L70,170','a') if False else '',
 AR(100,110,100,80,'a'),L(100,110,100,110,'a'),T(200,118,'Operator walks the U','t'),T(200,236,'Start and finish are next to each other, so one person can work the whole cell','m')]
fig('u-cells','U-shaped cell: machines in process order around the operator, who ends the cycle where it began. Illustration.',b)
# shadow board
b=[R(60,20,280,200,'p',6)]
shapes=[(90,50,16,70),(125,50,16,70),(160,60,40,24),(160,96,40,24),(220,50,30,70),(270,50,30,70)]
for i,(x,y,w,h) in enumerate(shapes): b+=[R(x,y,w,h,'a' if i==3 else 's',4)]
b+=[R(90,150,210,50,'s',4),T(195,180,'Wrench set','m'),T(180,134,'empty outline = tool missing','m'),T(200,240,'Each tool has an outline, so a missing tool is seen at once','m')]
fig('shadow-boards','Shadow board: a marked outline for every tool makes a missing tool visible. Illustration.',b)
# 5S
names=[('Sort','seiri'),('Set in order','seiton'),('Shine','seiso'),('Standardize','seiketsu'),('Sustain','shitsuke')]
b=[]
for i,(e,j) in enumerate(names):
    x=12+i*76;b+=[R(x,70,68,80,'p'),T(x+34,100,str(i+1),'a'),T(x+34,124,e,'t'),T(x+34,140,j,'m')]
b+=[P('M30,170 L370,170','a'),T(200,196,'Steps repeat: the standard is the base for the next round','m')]
fig('5s','The five steps of 5S with their Japanese names in romaji. Illustration.',b)
# takt
b=[L(40,200,380,200),L(40,30,40,200)]
vals=[38,46,52,41,57,34]
for i,v in enumerate(vals):
    x=60+i*52;h=v*2.6;b+=[R(x,200-h,38,h,'a' if v>50 else 'm',2),T(x+19,216,'Step '+str(i+1),'m')]
y=200-50*2.6;b+=[L(40,y,380,y,'a','6 4'),T(372,y-6,'takt time','t','end'),T(210,24,'Cycle time of each step against takt (illustrative)','m')]
fig('takt-time','Takt time shown as a line; steps above it cannot keep up with customer demand. Illustration.',b)
# yamazumi
b=[L(40,200,380,200),L(40,30,40,200)]
st=[[20,18,12],[24,20,6],[16,22,14],[26,10,12]]
for i,s in enumerate(st):
    x=70+i*76;y=200
    for k,h in enumerate(s):
        hh=h*3;y-=hh;b+=[R(x,y,44,hh,['a','m','s'][k] ,1)]
    b+=[T(x+22,216,'Op '+str(i+1),'m')]
ty=200-55*3;b+=[L(40,ty,380,ty,'a','6 4'),T(372,ty-6,'takt','t','end'),T(210,24,'Work content of each operator, stacked (illustrative)','m')]
fig('yamazumi','Yamazumi chart: each operator is a stack of work elements, compared with takt. Illustration.',b)
# fifo
b=[]
for i in range(5): b+=[R(80+i*52,100,44,40,'a' if i<3 else 'p',3)]
b+=[AR(30,120,76,120,'a'),AR(344,120,390,120,'a'),T(52,100,'in','t'),T(372,100,'out','t'),T(200,90,'First in, first out. Maximum 5 positions','m'),T(200,176,'When the lane is full the supplier stops','t'),T(200,200,'Parts leave in the order they entered','m')]
fig('fifo-lanes','FIFO lane: a fixed number of positions between two processes, taken in order. Illustration.',b)
# pareto
b=[L(40,200,380,200),L(40,30,40,200)]
v=[90,55,30,18,12,8];tot=sum(v);cum=0;pts=[]
for i,x in enumerate(v):
    xx=56+i*54;h=x*1.7;b+=[R(xx,200-h,40,h,'a' if i<2 else 'm',2)];cum+=x;pts.append((xx+20,200-cum/tot*165))
b+=['<polyline points="'+' '.join(f'{x},{y}' for x,y in pts)+'" class="f-a"/>']+[C(x,y,3,'fa') for x,y in pts]+[T(210,22,'Causes sorted largest first, with the running total','m')]
fig('pareto','Pareto chart: causes ranked by size with a cumulative line. Illustration.',b)
# fishbone
b=[L(30,125,320,125,'s'),R(322,105,70,40,'p'),T(357,129,'Effect','t')]
for i,(x,l) in enumerate([(100,'Method'),(190,'Machine'),(280,'Material')]):
    b+=[L(x,50,x+36,125),T(x,42,l,'t'),L(x,200,x+36,125),T(x,216,['Manpower','Measurement','Environment'][i],'t')]
    for k in (70,95): b+=[L(x+(k-50)*0.48-10,k,x+(k-50)*0.48+6,k,'m')]
fig('fishbone','Fishbone diagram: possible causes sorted under branches that lead to one effect. Illustration.',b)
# pdca
b=[]
q=[('Plan',200,50),('Do',310,125),('Check',200,200),('Act',90,125)]
for n,x,y in q: b+=[R(x-48,y-22,96,44,'p'),T(x,y+5,n,'t')]
b+=[AR(250,50,310,100,'a'),AR(310,150,250,200,'a'),AR(150,200,90,150,'a'),AR(90,100,150,50,'a'),T(200,128,'repeat','m')]
fig('pdca','PDCA: plan, do, check and act, repeated. Illustration.',b)
# oee
b=[]
rows=[('Planned production time',100,'m'),('After stops (availability)',89,'m'),('After slow running (performance)',80,'m'),('Good output (quality)',76,'a')]
for i,(n,v,c) in enumerate(rows): b+=[R(30,40+i*46,v*3.3,30,c,2),T(34,32+i*46,n,'t','start'),T(30+v*3.3+6,60+i*46,str(v)+'%','t','start')]
b+=[T(200,238,'Illustrative figures: each loss takes a share of planned time','m')]
fig('oee','OEE: planned time reduced by stops, slow running and defects leaves the fully productive share. Illustration.',b)
# smed
b=[T(30,36,'Before','t','start'),R(30,44,340,26,'m',2),T(200,62,'machine stopped: internal and external work together','t'),T(30,110,'After','t','start'),R(30,118,150,26,'a',2),R(180,118,190,26,'p',2),T(105,136,'stopped (internal)','t'),T(275,136,'external work done while running','t'),AR(200,180,200,160,'a'),T(200,206,'Move preparation out of the stop, then shorten what remains','m')]
fig('smed','SMED: external work moved outside the stop so the machine is stopped for less time. Illustration.',b)
# heijunka box
b=[R(50,30,310,170,'p',4)]
for i,t in enumerate(['08:00','08:20','08:40','09:00']): b+=[T(110+i*74,50,t,'m')]
for r,n in enumerate(['A','B','C']):
    b+=[T(34,92+r*46,n,'t')]
    for i in range(4): b+=[R(80+i*74,74+r*46,58,34,'a' if (r==0 and i%2==0) or (r==1 and i==1) or (r==2 and i==3) else 'm',3)]
b+=[T(205,224,'Rows are products, columns are time slots. A card goes out each slot','m')]
fig('heijunka-box','Heijunka box: cards for each product are released in small, regular time slots. Illustration.',b)
# spaghetti
b=[R(30,30,340,190,'s',6)]
for x,y,n in [(60,50,'A'),(300,50,'B'),(60,170,'C'),(300,170,'D'),(180,110,'E')]: b+=[R(x-18,y-14,36,28,'p'),T(x,y+4,n,'t')]
b+=['<polyline points="60,64 300,160 60,160 300,64 180,110 60,64 300,64 60,156" class="f-a"/>',T(200,238,'Route of one product: long, crossing and doubling back','m')]
fig('spaghetti-diagrams','Spaghetti diagram: the path of a product or person drawn on the layout shows travel. Illustration.',b)
# one piece flow
b=[T(30,34,'Batch and queue','t','start')]
for i in range(3): b+=[R(30+i*118,44,60,36,'p'),T(60+i*118,66,'Step '+str(i+1),'t')]
for i in range(2):
    for k in range(4): b+=[R(98+i*118+(k%2)*10,44+(k//2)*0+ (k//2)*0,0,0,'m') if False else '']
b+=[R(92,52,18,20,'m',2),R(210,52,18,20,'m',2),T(200,100,'lots wait between steps','m'),T(30,134,'One-piece flow','t','start')]
for i in range(3): b+=[R(30+i*118,144,60,36,'p'),T(60+i*118,166,'Step '+str(i+1),'t')]
b+=[AR(90,162,148,162,'a'),AR(208,162,266,162,'a'),C(120,150,4,'fa'),C(238,150,4,'fa'),T(200,210,'one piece moves at a time, with little waiting','m')]
fig('one-piece-flow','One-piece flow compared with batch and queue. Illustration.',b)
# supermarket
b=[R(130,40,140,120,'p',4)]
for r in range(3):
    for q in range(4): b+=[R(140+q*32,50+r*36,26,28,'a' if (r,q) not in [(0,3),(1,3)] else 'm',2)]
b+=[AR(30,100,126,100,'a'),T(78,90,'refill','t'),AR(274,100,370,100,'a'),T(322,90,'withdraw','t'),T(200,184,'Each item has a place and a set maximum','t'),T(200,204,'Empty places are the signal to refill','t'),T(200,226,'Supplier replaces only what was taken','m')]
fig('supermarket','Supermarket: marked places with fixed quantities; empty places signal what to refill. Illustration.',b)
# eight wastes
names=['Transport','Inventory','Motion','Waiting','Overproduction','Overprocessing','Defects','Skills unused']
b=[]
for i,n in enumerate(names):
    x=14+(i%4)*94;y=40+(i//4)*80;b+=[R(x,y,86,56,'p'),T(x+43,y+24,str(i+1),'a'),T(x+43,y+44,n,'t')]
b+=[T(200,222,'Teaching list; TIMWOODS is a later mnemonic','m')]
fig('eight-wastes','The eight wastes as a checklist. Illustration.',b)
# line balancing alias to yamazumi
F['line-balancing']={'cap':'Balanced work content below takt. Illustration.','svg':F['yamazumi']['svg']}
js='(function(){var F='+json.dumps(F)+';window.LD=window.LD||{};LD.fig=F;if(LD.onfig)LD.onfig();})();'
open('/mnt/project-files/glossary/app/ld-fig.js','w',encoding='utf8').write(js)
print(len(F),sorted(F))
