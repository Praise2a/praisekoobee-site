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

# --- batch 2 ---
b=[R(20,60,70,50,'p'),T(55,90,'Load','t'),R(120,60,70,50,'p'),T(155,90,'Machine','t'),R(220,60,70,50,'p'),T(255,90,'Check','t'),R(320,60,60,50,'p'),T(350,90,'Next','t'),AR(90,85,120,85),AR(190,85,220,85),AR(290,85,320,85),
 C(255,140,9,'fa'),T(255,144,'!','t'),AR(255,150,255,172,'a'),R(150,172,210,34,'p'),T(255,194,'Machine stops itself and calls for help','t'),T(200,236,'Stop on abnormality, so no defect travels on','m')]
fig('jidoka','Jidoka: the process stops itself when it detects an abnormality. Illustration.',b)
b=[R(20,70,110,70,'p'),T(75,100,'Part','t'),T(75,120,'wrong way','m'),R(170,60,60,90,'s'),R(170,60,60,38,'p'),T(200,84,'Pin','t'),AR(130,105,168,105,'a'),L(262,40,262,170,'a','4 3'),R(262,70,118,70,'p'),T(321,100,'Fixture only','t'),T(321,120,'accepts one way','t'),T(200,215,'The design makes the mistake impossible or obvious','m')]
fig('poka-yoke','Poka-yoke: a fixture feature that stops a part going in the wrong way. Illustration.',b)
b=[R(20,15,360,220,'s',4)]
for k,(x,y,w,h,n) in enumerate([(30,25,170,40,'1 Background'),(30,70,170,50,'2 Current condition'),(30,125,170,50,'3 Goal'),(30,180,170,45,'4 Root cause'),(205,25,165,70,'5 Countermeasures'),(205,100,165,60,'6 Check results'),(205,165,165,60,'7 Follow-up')]):
    b+=[R(x,y,w,h,'p'),T(x+w/2,y+h/2+4,n,'t')]
fig('a3-problem-solving','An A3 sheet: problem on the left, plan and follow-up on the right. Illustration.',b)
b=[R(145,12,110,34,'fa'),T(200,34,'Problem','t')]
for k,w in enumerate(['Why 1','Why 2','Why 3','Why 4','Why 5']):
    y=60+k*32;b+=[R(145,y,110,26,'p'),T(200,y+18,w,'t'),AR(200,y-14 if k else 46,200,y,'a')]
b+=[T(340,222,'Root cause','a'),AR(300,216,255,205,'a')]
fig('five-whys','5 Whys: asking why repeatedly until a cause you can act on appears. Illustration.',b)
b=[R(15,50,100,60,'p'),T(65,76,'Process A','t'),R(150,50,100,60,'p'),T(200,76,'Process B','t'),R(285,50,100,60,'p'),T(335,76,'Process C','t'),AR(115,80,150,80),AR(250,80,285,80),T(200,140,'Each step makes only what the next one needs, when it needs it','t'),L(65,160,335,160,'m'),T(200,190,'Little stock between steps, steady flow','m')]
fig('jit','Just-in-time: each step supplies only what the next step needs, when it needs it. Illustration.',b)
b=[R(20,40,360,150,'s',4)]
for k,(n,w) in enumerate([('1 Load',60),('2 Drill',90),('3 Clamp',50),('4 Check',70)]):
    y=52+k*32;b+=[R(130,y,w,22,'fa' if k==1 else 'p'),T(100,y+16,n,'t','end'),T(140+w,y+16,'s','m','start')]
b+=[T(200,222,'Same order, same times, same way, every cycle','m')]
fig('standardized-work','Standardized work: the best known sequence and timing, written down. Illustration.',b)
b=[]
for k,(n,h) in enumerate([('A',60),('B',80),('C',150),('D',70)]):
    x=40+k*85;b+=[R(x,200-h,60,h,'fa' if n=='C' else 'p'),T(x+30,218,n,'t')]
b+=[L(20,200,380,200,'s'),T(335,50,'Slowest step','a'),AR(300,55,262,100,'a'),T(200,24,'The line cannot run faster than step C','t')]
fig('bottleneck-analysis','Bottleneck analysis: the slowest step sets the pace of the whole line. Illustration.',b)
b=[R(150,70,100,110,'s',4),R(152,120,96,58,'p',2),AR(60,95,150,95),T(60,85,'In','m'),AR(250,165,340,165),T(340,155,'Out','m'),T(200,50,'Work in process','t'),T(200,160,'WIP = rate x time','t'),T(200,225,'More WIP at the same output means a longer lead time','m')]
fig('littles-law','Little\'s law: work in process equals throughput times lead time. Illustration.',b)
b=[R(30,30,340,160,'s',4),R(60,60,60,40,'p'),R(160,60,60,40,'p'),R(260,60,60,40,'p'),R(60,130,60,40,'p'),R(160,130,60,40,'p'),R(260,130,60,40,'p'),P('M50,50 L200,115 L330,60 L330,150 L200,150 L90,150','a'),C(200,115,8,'fa'),T(200,222,'Go to the place, watch the work, ask why','m')]
fig('gemba-walks','A gemba walk: going to where the work happens to see and ask. Illustration.',b)
b=[R(20,20,360,200,'s',6),T(80,45,'Area','t'),T(160,45,'Mon','t'),T(220,45,'Tue','t'),T(280,45,'Wed','t'),T(340,45,'Thu','t')]
for r,n in enumerate(['Press','Weld','Pack','Store']):
    y=65+r*38;b+=[T(80,y+18,n,'t')]
    for c in range(4): b+=[R(135+c*60,y,50,28,'fa' if (r+c)%3==0 else 'p',3)]
b+=[T(200,238,'Highlighted cards mark a check that failed or is due','m')]
fig('kamishibai','Kamishibai board: audit cards by area and day. Illustration.',b)
b=[R(20,70,360,40,'s',4),R(20,70,120,40,'fa'),T(80,95,'Cycle time','t'),T(255,95,'Next item starts after this','m'),L(20,130,380,130,'m'),T(200,160,'Time from start of one unit to the start of the next','t'),T(200,226,'Cycle time compares with takt time to see if you keep up','m')]
fig('cycle-time','Cycle time: how long one unit takes at a step. Illustration.',b)
b=[R(20,70,360,40,'s',4)]
x=20
for w,c in [(14,'fa'),(70,'p'),(16,'fa'),(90,'p'),(12,'fa'),(110,'p'),(18,'fa')]:
    b+=[R(x,70,w,40,c,0)];x+=w
b+=[T(200,140,'Gold: work being done. Dark: waiting.','t'),AR(20,170,380,170,'a'),T(200,195,'Lead time: order in, product out','t'),T(200,226,'Most of lead time is usually waiting','m')]
fig('lead-time','Lead time: the whole elapsed time, most of it waiting. Illustration.',b)


# --- batch 3 ---
def row(y,n,lab,x0=20,w=44,g=10,hl=None):
    o=[]
    for k in range(n): o+=[R(x0+k*(w+g),y,w,34,'fa' if hl and k in hl else 'p'),T(x0+k*(w+g)+w/2,y+21,lab[k] if isinstance(lab,list) else lab,'t')]
    return o
b=[R(20,30,90,60,'p'),T(65,64,'Make big lot','t'),AR(110,60,150,60),R(150,30,100,60,'s'),T(200,56,'Stock','t'),T(200,74,'waiting','m'),AR(250,60,290,60),R(290,30,90,60,'p'),T(335,64,'Next step','t'),T(200,130,'Schedule says make it; the next step may not need it yet','t'),L(20,150,380,150,'m'),T(200,185,'Push: work is released by plan, not by use','m')]
fig('push-production','Push production: work is released by the plan, whether or not the next step needs it. Illustration.',b)
b=[R(20,40,90,60,'p'),T(65,74,'Supplier step','t'),AR(110,60,290,60),T(200,52,'material moves only when asked','m'),R(290,40,90,60,'p'),T(335,74,'Customer step','t'),P('M335,100 C335,150 65,150 65,100','a'),P('M65,100L59,111L71,111Z','fa'),T(200,168,'Signal: use triggers the next making','t'),T(200,215,'Pull: the customer step sends the signal back','m')]
fig('pull-production','Pull production: use at the downstream step triggers making upstream. Illustration.',b)
b=[R(20,40,80,50,'p'),T(60,70,'Process 1','t'),R(160,40,80,50,'p'),T(200,70,'Process 2','t'),R(300,40,80,50,'p'),T(340,70,'Process 3','t')]
for k in range(5): b+=[R(104+k*10,100,8,14,'s',1),R(244+k*10,100,8,14,'s',1)]
b+=[T(200,150,'Large lots move together, then queue before the next step','t'),T(200,200,'Parts wait far longer than they are worked on','m')]
fig('batch-and-queue','Batch-and-queue: large lots move together and wait in queues between steps. Illustration.',b)
b=[]
names=['Breakdowns','Setup and adjust','Idling and stops','Reduced speed','Process defects','Startup yield']
for k,n in enumerate(names):
    y=22+k*34;w=[120,90,70,55,45,30][k];b+=[T(150,y+14,n,'t','end'),R(160,y,w,22,'fa' if k<3 else 'p'),]
b+=[T(200,232,'Shapes of the six big losses; sizes are illustrative','m')]
fig('six-big-losses','The six big equipment losses as bars. Sizes are illustrative.',b)
b=[L(20,120,380,120,'s')]
for x,w in [(30,110),(170,40),(250,90)]: b+=[R(x,100,w,40,'p')]
b+=[T(85,124,'Running','t'),T(190,124,'Down','t'),T(295,124,'Running','t'),P('M30,90 L140,90','a'),T(85,78,'Time to failure','m'),P('M170,160 L210,160','a'),T(190,180,'Time to repair','m'),T(200,225,'MTBF averages the running spans; MTTR averages the repairs','m')]
fig('mtbf','MTBF and MTTR: average running time between failures and average repair time. Illustration.',b)
F['mttr']=F['mtbf']
b=[R(40,60,150,110,'p'),R(55,80,50,70,'s'),R(125,80,50,70,'fa'),T(80,115,'Bin 1','t'),T(150,115,'Bin 2','t'),AR(200,115,260,115),R(260,80,110,70,'p'),T(315,112,'Use','t'),T(315,130,'Bin 1 first','t'),T(200,200,'When bin 1 is empty, send it back to be refilled','t'),T(200,226,'Bin 2 covers the supply time','m')]
fig('two-bin-kanban','Two-bin kanban: when the first bin empties, send it back for refill while using the second. Illustration.',b)
b=[R(20,70,50,50,'p'),T(45,100,'In','t'),R(100,70,200,50,'s'),T(200,100,'Fixed number of cards in the loop','t'),R(330,70,50,50,'p'),T(355,100,'Out','t'),AR(70,95,100,95),AR(300,95,330,95),P('M355,120 C355,175 45,175 45,120','a'),P('M45,120L39,131L51,131Z','fa'),T(200,200,'A job enters only when a finished one leaves','t'),T(200,226,'Total work in process stays constant','m')]
fig('conwip','CONWIP: a fixed number of cards limits total work in process in a loop. Illustration.',b)
b=[R(150,20,100,40,'p'),T(200,45,'Plant','t'),C(60,150,18,'p'),C(340,150,18,'p'),C(200,210,18,'p'),P('M185,60 L68,134','a'),P('M68,166 L185,204','a'),P('M215,204 L332,166','a'),P('M332,134 L215,60','a'),T(60,155,'A','t'),T(340,155,'B','t'),T(200,215,'C','t'),T(200,120,'Fixed route, fixed time','t'),T(200,138,'every cycle','m')]
fig('milk-runs','A milk run: one vehicle follows a fixed route and schedule to collect or deliver from several points. Illustration.',b)
b=[R(20,40,70,36,'p'),R(20,90,70,36,'p'),R(20,140,70,36,'p'),T(55,63,'Supplier 1','t'),T(55,113,'Supplier 2','t'),T(55,163,'Supplier 3','t'),R(160,70,90,100,'s',6),T(205,115,'Cross-dock','t'),T(205,133,'no storage','m'),R(310,60,70,36,'p'),R(310,120,70,36,'p'),T(345,83,'Customer 1','t'),T(345,143,'Customer 2','t'),AR(90,58,160,95),AR(90,108,160,115),AR(90,158,160,140),AR(250,100,310,80),AR(250,140,310,138),T(200,215,'Goods move from receiving to shipping with little or no storage','m')]
fig('cross-docking','Cross-docking: inbound goods go straight to outbound loads with little storage. Illustration.',b)
b=[R(20,40,360,150,'s',4),R(50,60,90,50,'p'),T(95,90,'Line','t'),R(160,60,70,50,'fa'),T(195,90,'Parts','t'),R(250,60,100,50,'p'),T(300,90,'Operator','t'),AR(195,110,195,140,'a'),T(195,158,'Within arm\'s reach at the place of use','t'),T(200,226,'Less walking, less handling, less searching','m')]
fig('point-of-use-storage','Point-of-use storage: material stored where it is used. Illustration.',b)
b=[]
for k in range(5): b+=[R(30+k*70,70,54,40,'p'),T(57+k*70,94,'T%d'%(k+1),'t')]
b+=[L(30,130,380,130,'m'),T(200,160,'Release work and collect finished product at a fixed interval','t'),T(200,226,'Each box is one release interval (the pitch)','m')]
fig('paced-withdrawal','Paced withdrawal: work released and finished product collected at a fixed, frequent interval. Illustration.',b)
b=[R(20,70,70,50,'p'),T(55,100,'Upstream','t'),R(130,70,90,50,'fa'),T(175,92,'Pacemaker','t'),T(175,108,'process','t'),R(260,70,70,50,'p'),T(295,100,'Shipping','t'),AR(90,95,130,95),AR(220,95,260,95),P('M60,60 C60,30 175,30 175,70','a'),T(120,25,'Schedule goes only here','m'),T(200,175,'The one point where the schedule is set; others follow by flow or pull','t')]
fig('pacemaker-process','Pacemaker process: the single point in the stream where production is scheduled. Illustration.',b)
b=[]
seq='ABACABAC'
for k,ch in enumerate(seq): b+=[R(22+k*45,80,40,40,'fa' if ch=='A' else 'p'),T(42+k*45,106,ch,'t')]
b+=[T(200,150,'Models mixed in a repeating sequence instead of long runs of one model','t'),T(200,226,'Demand A:B:C = 4:2:2 in this example','m')]
fig('mixed-model-scheduling','Mixed-model scheduling: a repeating sequence of models instead of long single-model runs. Illustration.',b)
b=[C(200,115,70,'s'),T(200,112,'Every part','t'),T(200,130,'every interval','t')]
for k,n in enumerate(['A','B','C','D']):
    x=200+70*[0,1,0,-1][k];y=115+70*[-1,0,1,0][k];b+=[C(x,y,16,'fa' if k==0 else 'p'),T(x,y+4,n,'t')]
b+=[T(200,232,'EPEI: how often each product is made, in time units, as a cycle','m')]
fig('epei','EPEI: how often every product is made, as a repeating cycle. Illustration.',b)
b=[T(60,40,'Walk','t','end'),T(60,70,'Load','t','end'),T(60,100,'Machine run','t','end'),T(60,130,'Unload','t','end'),T(60,160,'Walk back','t','end'),R(70,28,40,18,'p'),R(110,58,30,18,'p'),R(140,88,150,18,'fa'),R(290,118,30,18,'p'),R(320,148,40,18,'p'),T(200,200,'Operator works while the machine runs on its own','t'),T(200,226,'Takt time must cover the longest path','m')]
fig('combination-table','Combination table: operator and machine times laid out against time. Illustration.',b)
b=[T(200,28,'Tier 3: plant','t'),R(110,38,180,36,'p'),T(200,60,'Weekly','t'),T(200,100,'Tier 2: area','t'),R(70,110,260,36,'p'),T(200,132,'Daily','t'),T(200,172,'Tier 1: team','t'),R(30,182,340,36,'p'),T(200,204,'Every shift','t'),AR(380,200,380,50,'a'),T(335,16,'Escalate','m')]
fig('tier-meetings','Tier meetings: short meetings at each level, with problems escalated up. Illustration.',b)
b=[R(20,20,360,200,'s',4),L(40,120,370,120,'m','4 3'),P('M40,150 L90,110 L140,130 L190,90 L240,120 L290,80 L340,100','a'),T(40,235,'Time','m','start'),T(30,16,'Value','m','start'),T(200,38,'Plot over time, look for trend and runs around the mean','t')]
fig('run-charts','Run chart: results plotted over time around the average. Illustration.',b)
b=[L(30,200,380,200,'s')]
for k,h in enumerate([20,45,80,120,95,60,30,12]): b+=[R(40+k*42,200-h,36,h,'fa' if h==120 else 'p',1)]
b+=[T(200,36,'Histogram: how often each range of values occurs','t'),T(200,226,'The shape shows spread and centering','m')]
fig('histograms','Histogram: how often each range of values occurs. Illustration.',b)
b=[L(50,30,50,200,'s'),L(50,200,370,200,'s')]
import random
random.seed(3)
for k in range(18):
    x=70+k*16;y=190-k*8+random.randint(-18,18);b+=[C(x,y,4,'fa')]
b+=[T(210,226,'Two measures plotted together: does one move with the other?','m'),T(210,20,'Scatter diagram','t')]
fig('scatter-diagrams','Scatter diagram: two measures plotted against each other to see a relationship. Illustration.',b)
b=[R(20,20,360,200,'s',4),T(110,45,'Defect type','t'),T(220,45,'Mon','t'),T(270,45,'Tue','t'),T(320,45,'Wed','t')]
for r,n in enumerate(['Scratch','Dent','Burr','Wrong size']):
    y=65+r*36;b+=[T(110,y+18,n,'t')]
    for c,cnt in enumerate([2,1,3] if r%2==0 else [1,3,0]): b+=[T(220+c*50,y+18,'|'*cnt if cnt else '-','t')]
b+=[T(200,238,'Tally marks recorded at the place and time of the event','m')]
fig('check-sheets','Check sheet: tally marks recorded at the place and time events occur. Illustration.',b)
b=[R(150,15,100,36,'p'),T(200,38,'Item in area','t'),AR(200,51,200,75),R(140,75,120,36,'p'),T(200,98,'Needed now?','t'),AR(130,93,60,93),T(95,85,'No','m'),R(10,140,100,40,'fa'),T(60,165,'Red tag','t'),AR(260,93,290,93),T(285,85,'Yes','m'),R(290,75,100,36,'p'),T(340,98,'Keep, mark','t'),T(200,222,'Tagged items are moved to a holding area for decision','m')]
fig('red-tagging','Red tagging: items not needed now are tagged, moved and then decided on. Illustration.',b)
b=[R(20,20,360,200,'s',4),L(60,40,60,200,'m'),L(340,40,340,200,'m'),R(130,60,140,100,'p'),T(200,115,'Equipment','t'),L(130,60,270,60,'fa'),L(130,160,270,160,'fa'),T(200,200,'Lines mark where things belong and where to walk','m')]
fig('floor-marking','Floor marking: lines show where equipment, material and walkways belong. Illustration.',b)
b=[C(140,100,60,'s'),C(260,100,60,'s'),C(200,160,60,'s'),T(112,85,'Muda: waste','t'),T(288,85,'Mura: unevenness','t'),T(200,190,'Muri: overburden','t'),T(200,235,'Three ideas that overlap: remove one and you often expose another','m')]
fig('muda-mura-muri','Muda, mura and muri: waste, unevenness and overburden. Illustration.',b)
b=[R(20,70,360,40,'s',4),R(20,70,36,40,'fa'),R(142,70,26,40,'fa'),R(300,70,30,40,'fa'),T(200,140,'Value-creating time: 36 + 26 + 30 = 92 s of a 480 s lead time','t'),T(200,170,'PCE = 92 / 480 = 19 percent (illustrative numbers)','t'),T(200,226,'Process cycle efficiency: share of lead time that is value-creating','m')]
fig('pce','Process cycle efficiency: value-creating time as a share of lead time. Illustrative numbers.',b)
b=[R(20,100,360,30,'s',3),L(60,100,60,40,'a'),L(130,100,130,40,'a'),L(200,100,200,40,'a'),L(270,100,270,40,'a'),L(340,100,340,40,'a'),L(60,40,340,40,'a'),T(200,28,'Pull cord along the line','t'),T(200,170,'Operator pulls the cord or presses a button','t'),T(200,190,'Line stops at the end of the work cycle if the problem cannot be fixed','t'),T(200,232,'Fixed-position stop','m')]
fig('fixed-position-stop-system','Fixed-position stop system: a cord or button lets an operator stop the line at the end of the cycle. Illustration.',b)
F['cellular-manufacturing']=F['u-cells']

# line balancing alias to yamazumi
F['line-balancing']={'cap':'Balanced work content below takt. Illustration.','svg':F['yamazumi']['svg']}
js='(function(){var F='+json.dumps(F)+';window.LD=window.LD||{};LD.fig=F;if(LD.onfig)LD.onfig();})();'
open('/mnt/project-files/glossary/app/ld-fig.js','w',encoding='utf8').write(js)
print(len(F),sorted(F))
