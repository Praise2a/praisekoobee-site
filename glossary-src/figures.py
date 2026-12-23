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
b+=[T(265,140,'Station 4 has called for help','t'),T(265,200,'Leader comes, helps, decides on a stop','m')]
fig('andon','Andon: a light and board show which station has called for help. Illustration.',b)
# U cell
b=[P('M70,40 L330,40 L330,200 L70,200','s'),]
for i,(x,y) in enumerate([(100,55),(180,55),(260,55),(300,110),(260,170),(180,170),(100,170)]):
    b+=[R(x-22,y-14,44,28,'p'),T(x,y+4,str(i+1),'t')]
b+=[R(58,96,30,44,'m',2),T(73,122,'Op','t'),L(100,92,240,92,'a'),L(240,92,240,132,'a'),AR(240,132,110,132,'a'),T(175,116,'Operator walks the U','t'),T(200,236,'Start and finish are next to each other, so one person can work the whole cell','m')]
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
for i,(n,v,c) in enumerate(rows): b+=[R(30,40+i*46,v*3.3,26,c,2),T(34,31+i*46,n,'t','start'),T(30+v*3.3+6,58+i*46,str(v)+'%','t','start')]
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
b+=['<polyline points="60,64 300,160 60,160 300,64 180,110 60,64 300,64 60,156" class="f-a"/>',P(arrowhead(300,64,60,156),'fa')]
for x,y,n in [(60,50,'A'),(300,50,'B'),(60,170,'C'),(300,170,'D'),(180,110,'E')]: b+=[R(x-18,y-14,36,28,'p'),T(x,y+4,n,'t')]
b+=[T(200,238,'Route of one product: long, crossing and doubling back','m')]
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
    y=60+k*34;b+=[R(145,y,110,22,'p'),T(200,y+15,w,'t'),AR(200,y-12 if k else 46,200,y,'a')]
b+=[AR(255,207,296,207,'a'),T(340,211,'Root cause','t')]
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
b=[R(20,70,70,50,'p'),T(55,100,'Upstream','t'),R(130,70,90,50,'fa'),T(175,92,'Pacemaker','t'),T(175,108,'process','t'),R(260,70,70,50,'p'),T(295,100,'Shipping','t'),AR(90,95,130,95),AR(220,95,260,95),AR(175,38,175,70,'a'),T(175,28,'Schedule goes only here','m'),T(200,175,'The one point where the schedule is set; others follow by flow or pull','t')]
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
b=[T(60,40,'Walk','t','end'),T(60,70,'Load','t','end'),T(60,100,'Machine','t','end'),T(60,130,'Unload','t','end'),T(60,160,'Walk back','t','end'),R(70,28,40,18,'p'),R(110,58,30,18,'p'),R(140,88,150,18,'fa'),R(290,118,30,18,'p'),R(320,148,40,18,'p'),T(200,200,'Operator works while the machine runs on its own','t'),T(200,226,'Takt time must cover the longest path','m')]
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
b=[R(150,15,100,36,'p'),T(200,38,'Item in area','t'),AR(200,51,200,75),R(150,75,100,36,'p'),T(200,98,'Needed now?','t'),L(150,93,60,93,'a'),AR(60,93,60,140,'a'),T(105,85,'No','m'),R(10,140,100,40,'fa'),T(60,165,'Red tag','t'),AR(250,93,300,93),T(275,85,'Yes','m'),R(300,75,90,36,'p'),T(345,98,'Keep, mark','t'),T(200,222,'Tagged items are moved to a holding area for decision','m')]
fig('red-tagging','Red tagging: items not needed now are tagged, moved and then decided on. Illustration.',b)
b=[R(20,20,360,200,'s',4),L(60,40,60,200,'m'),L(340,40,340,200,'m'),R(130,60,140,100,'p'),T(200,115,'Equipment','t'),L(130,60,270,60,'fa'),L(130,160,270,160,'fa'),T(200,200,'Lines mark where things belong and where to walk','m')]
fig('floor-marking','Floor marking: lines show where equipment, material and walkways belong. Illustration.',b)
b=[C(140,100,60,'s'),C(260,100,60,'s'),C(200,160,60,'s'),T(118,96,'Muda','t'),T(118,112,'waste','m'),T(282,96,'Mura','t'),T(282,112,'unevenness','m'),T(200,176,'Muri','t'),T(200,192,'overburden','m'),T(200,235,'Three ideas that overlap: remove one and you often expose another','m')]
fig('muda-mura-muri','Muda, mura and muri: waste, unevenness and overburden. Illustration.',b)
b=[R(20,70,360,40,'s',4),R(20,70,36,40,'fa'),R(142,70,26,40,'fa'),R(300,70,30,40,'fa'),T(200,140,'Value-creating time: 36 + 26 + 30 = 92 s of a 480 s lead time','t'),T(200,170,'PCE = 92 / 480 = 19 percent (illustrative numbers)','t'),T(200,226,'Process cycle efficiency: share of lead time that is value-creating','m')]
fig('pce','Process cycle efficiency: value-creating time as a share of lead time. Illustrative numbers.',b)
b=[R(20,100,360,30,'s',3),L(60,100,60,40,'a'),L(130,100,130,40,'a'),L(200,100,200,40,'a'),L(270,100,270,40,'a'),L(340,100,340,40,'a'),L(60,40,340,40,'a'),T(200,28,'Pull cord along the line','t'),T(200,170,'Operator pulls the cord or presses a button','t'),T(200,190,'Line stops at the end of the work cycle if the problem cannot be fixed','t'),T(200,232,'Fixed-position stop','m')]
fig('fixed-position-stop-system','Fixed-position stop system: a cord or button lets an operator stop the line at the end of the cycle. Illustration.',b)
F['cellular-manufacturing']=F['u-cells']


# --- batch 4 ---
b=[R(20,60,70,50,'p'),T(55,90,'Step','t'),R(120,60,70,50,'p'),T(155,90,'Step','t'),R(220,60,70,50,'p'),T(255,90,'Step','t'),AR(90,85,120,85),AR(190,85,220,85),P('M290,85 L330,85','a'),C(255,40,10,'fa'),T(255,44,'!','t'),AR(255,128,255,150,'a'),R(120,150,270,36,'p'),T(255,173,'Sensor or switch stops the whole line','t'),T(200,226,'Stops at the first problem so defects are not passed on','m')]
fig('automatic-line-stop','Automatic line stop: a sensor or switch stops the line when it detects a problem. Illustration.',b)
b=[R(20,60,60,50,'p'),T(50,90,'A','t'),R(110,60,60,50,'p'),T(140,90,'B','t'),R(200,60,60,50,'p'),T(230,90,'C','t'),R(290,60,60,50,'p'),T(320,90,'D','t'),AR(80,85,110,85),AR(170,85,200,85),AR(260,85,290,85),T(200,150,'One piece at a time, no stops between steps','t'),T(200,226,'Compare batch-and-queue: parts wait between every step','m')]
fig('continuous-flow','Continuous flow: parts move one at a time with no waiting between steps. Illustration.',b)
F['heijunka']=F['heijunka-box']
b=[R(20,30,50,40,'p'),T(45,55,'Op 1','t'),R(20,100,50,40,'p'),T(45,125,'Op 2','t'),R(20,170,50,40,'p'),T(45,195,'Op 3','t'),R(110,90,70,70,'s',35),T(145,130,'Op','t'),R(110,30,0,0,'p')]
b=[R(40,70,70,50,'p'),T(75,100,'Machine 1','t'),R(150,70,70,50,'p'),T(185,100,'Machine 2','t'),R(260,70,70,50,'p'),T(295,100,'Machine 3','t'),P('M75,150 L185,150 L295,150','a'),C(75,150,8,'fa'),C(185,150,8,'p'),C(295,150,8,'p'),T(200,185,'One operator walks a loop and tends several machines','t'),T(200,226,'Works when machines run automatically after loading','m')]
fig('multimachine-handling','Multimachine handling: one operator tends several machines of the same kind. Illustration.',b)
b=[R(40,70,70,50,'p'),T(75,92,'Cut','t'),R(150,70,70,50,'p'),T(185,92,'Drill','t'),R(260,70,70,50,'p'),T(295,92,'Weld','t'),AR(110,95,150,95),AR(220,95,260,95),P('M75,150 L295,150','a'),C(185,150,8,'fa'),T(200,185,'One operator moves along the sequence of different steps','t'),T(200,226,'Different machines, in process order','m')]
fig('multiprocess-handling','Multiprocess handling: one operator works several different steps in process order. Illustration.',b)
b=[R(20,20,360,200,'s',4),R(40,40,100,60,'p'),T(90,75,'Press','t'),R(160,40,100,60,'p'),T(210,75,'Weld','t'),R(280,40,80,60,'p'),T(320,75,'Paint','t'),R(40,130,100,60,'p'),T(90,165,'Press','t'),R(160,130,100,60,'p'),T(210,165,'Weld','t'),R(280,130,80,60,'p'),T(320,165,'Paint','t'),T(200,235,'Process village: like machines grouped by type, so parts travel between groups','m')]
fig('process-village','Process village: machines grouped by type, so product travels between groups. Illustration.',b)
b=[R(20,60,110,60,'p'),T(75,95,'Supplying line','t'),R(270,60,110,60,'p'),T(325,95,'Using line','t'),AR(130,80,270,80),T(200,72,'full containers','m'),AR(270,105,130,105),T(200,122,'empty containers','m'),R(160,150,80,34,'fa'),T(200,172,'Hook / lift','t'),T(200,226,'Tsurube: containers raised and lowered between two levels, like a well bucket','m')]
fig('tsurube-system','Tsurube system: containers move between two levels in a loop, like a well bucket. Illustration.',b)
b=[T(200,22,'Product family matrix','t')]
steps=['Cut','Weld','Paint','Test','Pack']
for j,s in enumerate(steps): b+=[T(110+j*52,48,s,'m')]
for i,pn in enumerate(['A','B','C','D']):
    y=62+i*36;b+=[T(70,y+20,pn,'t','end')]
    for j in range(5):
        on=(j!=2 or i<2) and (j!=3 or i!=3)
        b+=[R(84+j*52,y,44,28,'fa' if on else 'p',2)]
b+=[T(200,225,'Products that share most steps form a family and a value stream','m')]
fig('product-family','Product family matrix: products grouped by the steps they share. Illustration.',b)
F['product-family-matrix']=F['product-family']
b=[]
for k in range(6): b+=[R(25+k*58,60,50,40,'fa' if k==2 else 'p'),T(50+k*58,85,'P%d'%(k+1),'t')]
b+=[L(25,120,375,120,'m'),T(200,148,'Pitch = takt time x pack-out quantity','t'),T(200,172,'Example: 60 s takt x 20 pieces = 20 minutes per pitch','t'),T(200,226,'One pitch is one release of work; the interval is steady','m')]
fig('pitch','Pitch: takt time multiplied by the pack-out quantity, a steady release interval. Illustrative numbers.',b)
b=[L(50,30,50,200,'s'),L(50,200,370,200,'s'),P('M70,50 C120,150 220,185 360,195','a'),P('M70,100 C130,150 240,160 360,170','s'),T(210,222,'Design variable','m'),T(22,44,'Cost','m','start'),T(210,12,'Trade-off curves: knowledge captured as how performance changes','t')]
fig('trade-off-curves','Trade-off curves: how one design measure changes as another is varied. Illustration.',b)
b=[R(30,30,340,40,'p'),T(200,55,'Operator: clean, check, lubricate (daily)','t'),R(30,85,340,40,'p'),T(200,110,'Maintenance: planned service on a schedule','t'),R(30,140,340,40,'p'),T(200,165,'Engineering: fix repeat causes','t'),T(200,215,'Planned work prevents failures instead of reacting to them','m')]
fig('planned-maintenance','Planned maintenance: daily operator care, scheduled service and engineering fixes. Illustration.',b)
b=[R(20,40,160,150,'p'),T(100,30,'Before','m'),R(220,40,160,150,'p'),T(300,30,'After','m'),AR(180,115,220,115),R(35,60,60,30,'s'),R(110,80,60,30,'s'),R(50,130,60,30,'s'),R(235,60,60,30,'s'),R(305,60,60,30,'s'),R(270,110,60,30,'s'),T(200,226,'Small, steady changes to how work is done, made by the people doing it','m')]
fig('kaizen','Kaizen: small steady changes made by the people who do the work, before and after. Illustration.',b)
b=[P('M20,110 L200,20 L380,110Z','a'),T(200,102,'Goal: best quality, lowest cost, shortest lead time','t'),R(40,125,150,60,'p'),T(115,160,'Just-in-time','t'),R(210,125,150,60,'p'),T(285,160,'Jidoka','t'),R(40,190,320,34,'p'),T(200,212,'Stability, standardized work, heijunka, kaizen','t')]
fig('toyota-production-system','The usual house drawing of TPS: goal on top, two pillars, foundation below. Original drawing.',b)
b=[]
for k,n in enumerate(['Value','Stream','Flow','Pull','Perfection']):
    x=14+k*77;b+=[R(x,80,62,50,'fa' if k==4 else 'p'),T(x+31,110,n,'t')]
    if k: b+=[AR(x-13,105,x,105)]
b+=[T(200,170,'Five principles of lean thinking','t'),T(200,226,'Define value, map the stream, create flow, let the customer pull, repeat','m')]
fig('lean-thinking','The five principles of lean thinking in sequence. Illustration.',b)
b=[R(20,20,360,200,'s',4),R(40,40,100,70,'p'),T(90,70,'Status board','t'),T(90,90,'plan / actual','m'),R(160,40,100,70,'p'),T(210,70,'Shadow board','t'),T(210,90,'tool outlines','m'),R(280,40,80,70,'p'),T(320,70,'Andon','t'),L(40,150,360,150,'fa'),T(200,180,'Anyone can see normal and abnormal at a glance','t'),T(200,236,'Information placed at the work, not in a file','m')]
fig('visual-management','Visual management: status, tools and alerts shown where the work happens. Illustration.',b)
b=[L(50,30,50,200,'s'),L(50,200,370,200,'s'),P('M60,190 L360,60','a'),P('M60,190 C120,140 250,120 360,80','s'),T(210,222,'Capacity added','m'),T(40,30,'Cost','m','end'),T(300,50,'Linear: cost rises with capacity','t')]
fig('capital-linearity','Capital linearity: equipment cost rising in step with capacity, not in large jumps. Illustration.',b)
b=[L(50,30,50,200,'s'),L(50,200,370,200,'s'),P('M60,190 L360,60','a'),T(210,222,'Output','m'),T(40,30,'Labor','m','end'),T(220,40,'Labor scales in small steps with output','t')]
fig('labor-linearity','Labor linearity: staffing that rises smoothly with volume. Illustration.',b)
b=[R(40,60,320,90,'s',4),R(120,75,160,60,'p'),T(200,110,'Large shared machine','t'),T(200,190,'Monument: serves many products, so it forces batching and long travel','t'),T(200,226,'Prefer smaller machines that fit the flow','m')]
fig('monument-equipment','Monument: a large shared machine that forces batching and travel. Illustration.',b)
b=[R(20,30,100,70,'s',4),R(150,30,100,70,'s',4),R(280,30,100,70,'s',4),R(20,130,100,70,'s',4),T(70,70,'Island 1','t'),T(200,70,'Island 2','t'),T(330,70,'Island 3','t'),T(70,170,'Island 4','t'),T(260,170,'Flow stops at each island','t'),T(260,190,'and stock piles up between','t')]
fig('isolated-islands','Isolated islands: separate cells with stock piling up between them. Illustration.',b)
b=[L(30,200,380,200,'s')]
for k,(h,n) in enumerate([(30,'Customer'),(55,'Retailer'),(90,'Wholesaler'),(140,'Factory')]):
    b+=[R(50+k*85,200-h,60,h,'fa' if k==3 else 'p'),T(80+k*85,218,n,'m')]
b+=[T(200,26,'Small change in customer demand grows as it moves upstream','t')]
fig('demand-amplification','Demand amplification: small changes at the customer become large swings upstream. Illustration.',b)
b=[R(20,70,80,50,'p'),T(60,100,'Supplier','t'),R(160,70,80,50,'s'),T(200,90,'Fill-up','t'),T(200,106,'point','t'),R(300,70,80,50,'p'),T(340,100,'User','t'),AR(100,95,160,95),AR(240,95,300,95),T(200,160,'Refilled in fixed amounts at set times','t'),T(200,226,'Fill-up system: a set stock level is topped up on a schedule','m')]
fig('fill-up-system','Fill-up system: a set stock level is topped up in fixed amounts on a schedule. Illustration.',b)
b=[R(20,60,70,50,'p'),T(55,90,'Step 1','t'),R(110,60,70,50,'p'),T(145,90,'Step 2','t'),R(200,60,70,50,'p'),T(235,90,'Step 3','t'),R(290,60,70,50,'p'),T(325,90,'Step 4','t'),T(200,150,'Product flows through steps placed in process order','t'),T(200,226,'Single product or family, short distances, little stock','m')]
fig('flow-production','Flow production: steps placed in process order so product moves with little waiting. Illustration.',b)
b=[R(20,70,100,60,'p'),T(70,105,'Process A','t'),R(280,70,100,60,'p'),T(330,105,'Process B','t'),AR(120,100,280,100),R(165,140,70,30,'fa'),T(200,160,'Limit','t'),T(200,215,'A-B control: A stops when the buffer between A and B is full','t')]
fig('a-b-control','A-B control: the upstream process stops when the buffer to the downstream process is full. Illustration.',b)
b=[L(30,200,380,200,'s')]
for k,h in enumerate([130,60,30,20,12,8,5,3]): b+=[R(40+k*42,200-h,36,h,'fa' if k<2 else 'p',1)]
b+=[T(200,30,'A items: few products, most volume. B: middle. C: many, low volume.','t'),T(200,226,'Decide which items to hold stock for and how','m')]
fig('abc-analysis','ABC analysis: products ranked by volume, a few carry most of the demand. Illustration.',b)
b=[L(40,30,40,200,'s'),L(40,200,370,200,'s'),P('M50,60 L110,160 L110,60 L180,160 L180,60 L250,160 L250,60 L320,160','a'),L(40,170,370,170,'m','4 3'),T(300,186,'Safety stock level','m'),T(210,222,'Time','m'),T(200,22,'Normal use never touches the safety stock','t')]
fig('safety-stock','Safety stock: a reserve that normal use does not touch. Illustration.',b)
F['buffer-stock']=F['safety-stock']
b=[L(40,30,40,200,'s'),L(40,200,370,200,'s'),P('M50,60 L130,190','a'),P('M130,190 L130,60 L210,190','a'),L(40,150,370,150,'m','4 3'),T(300,142,'Reorder point','m'),T(210,222,'Time','m'),T(200,22,'Order when stock reaches the reorder point','t')]
fig('reorder-point','Reorder point: stock level at which a replenishment order is placed. Illustration.',b)
b=[R(30,40,70,70,'p'),T(65,80,'100','t'),R(130,40,70,70,'p'),T(165,80,'95','t'),R(230,40,70,70,'p'),T(265,80,'90','t'),R(330,40,50,70,'fa'),T(355,80,'81','t'),AR(100,75,130,75),AR(200,75,230,75),AR(300,75,330,75),T(200,150,'First-pass yield per step: 95%, 95%, 90%','t'),T(200,172,'Rolled yield = 0.95 x 0.95 x 0.90 = 81% (illustrative)','t'),T(200,226,'Each step\'s losses multiply along the process','m')]
fig('fpy','First-pass yield and rolled yield: good-first-time output falls at each step. Illustrative numbers.',b)
b=[R(20,20,360,200,'s',4),L(130,30,130,210,'m'),L(250,30,250,210,'m'),T(75,40,'Sales','t'),T(190,40,'Planning','t'),T(315,40,'Plant','t'),R(40,60,70,30,'p'),R(150,100,70,30,'p'),R(270,140,70,30,'p'),AR(110,75,150,115),AR(220,115,270,155),T(200,236,'Swimlane: who does each step, and the handoffs between them','m')]
fig('swimlane-diagrams','Swimlane diagram: steps arranged by who performs them, showing handoffs. Illustration.',b)
b=[R(10,70,60,40,'p'),T(40,95,'Start','t'),P('M150,70 L200,90 L150,110 L100,90Z','s'),T(150,94,'OK?','t'),R(230,70,60,40,'p'),T(260,95,'Step','t'),R(318,70,62,40,'p'),T(349,95,'End','t'),AR(70,90,100,90),AR(200,90,230,90),AR(290,90,318,90),AR(150,110,150,150),R(110,150,80,34,'p'),T(150,172,'Rework','t'),T(200,226,'Common symbols: boxes for steps, diamonds for decisions, arrows for flow','m')]
fig('process-mapping','Process map: boxes for steps, diamonds for decisions and arrows for flow. Illustration.',b)
b=[R(20,70,360,40,'s',4),R(20,70,70,40,'fa'),R(150,70,50,40,'fa'),R(290,70,40,40,'fa'),T(200,140,'Gold: steps the customer would pay for','t'),T(200,162,'Dark: everything else, such as waiting and handling','t'),T(200,226,'Value-added analysis separates the two for every step','m')]
fig('value-added-analysis','Value-added analysis: marking the time that creates value versus everything else. Illustration.',b)
b=[R(20,40,160,150,'p'),T(100,100,'Working 62','t'),T(100,125,'Waiting 24','t'),T(100,150,'Walking 14','t'),T(100,30,'Observations (%)','m'),L(200,115,230,115,'a'),R(240,40,140,150,'p'),T(310,70,'Many random','t'),T(310,90,'spot checks','t'),T(310,110,'give the share','t'),T(310,130,'of time by activity','t'),T(200,226,'Work sampling: random spot observations estimate how time is split','m')]
fig('work-sampling','Work sampling: random spot observations estimate how time is divided between activities. Illustrative numbers.',b)
b=[C(70,110,40,'s'),L(70,110,70,80,'a'),L(70,110,92,124,'a'),T(70,170,'Stopwatch','m'),R(150,40,230,150,'p'),T(265,62,'Element','m'),T(265,92,'1: 12 s, 13 s, 12 s','t'),T(265,117,'2: 21 s, 20 s, 22 s','t'),T(265,142,'3: 14 s, 15 s, 14 s','t'),T(265,172,'Use repeatable times','m'),T(200,226,'Time each element over several cycles and agree the repeatable time','m')]
fig('time-studies','Time study: timing each work element over several cycles. Illustrative numbers.',b)
b=[R(20,30,360,40,'p'),T(40,55,'Part','t','start'),T(150,55,'Location','t','start'),T(260,55,'Container','t','start'),T(340,55,'Qty','t','start')]
for r in range(3): b+=[R(20,80+r*40,360,32,'s'),T(40,101+r*40,'P-%d'%(100+r),'m','start'),T(150,101+r*40,'Line %d'%(r+1),'m','start'),T(260,101+r*40,'Bin %s'%'ABC'[r],'m','start'),T(340,101+r*40,str(20+r*10),'m','start')]
b+=[T(200,226,'Plan for every part: one row per part with source, route and quantity','m')]
fig('pfep','Plan for every part: one row per part with source, location and container. Illustration.',b)
b=[R(20,50,100,60,'p'),T(70,85,'Step 1','t'),R(150,50,100,60,'p'),T(200,85,'Step 2','t'),R(280,50,100,60,'p'),T(330,85,'Step 3','t'),R(120,60,24,20,'fa'),R(250,60,24,20,'fa'),T(200,150,'Minimum work in process kept between steps so the standard work works','t'),T(200,226,'Standard WIP: the least stock the operator needs to follow the sequence','m')]
fig('standard-wip','Standard work in process: the least stock needed between steps to run the standard sequence. Illustration.',b)
b=[T(60,40,'Operator','t','end'),R(70,28,60,18,'p'),R(130,28,70,18,'fa'),R(200,28,60,18,'p'),T(60,80,'Machine','t','end'),R(100,68,100,18,'p'),R(200,68,0,0,'p'),R(150,68,0,0,'p'),T(200,150,'Operator and machine bars show who is working or waiting','t'),T(200,226,'Waiting shows up as gaps','m')]
b+=[R(70,68,30,18,'s'),R(270,68,60,18,'fa')]
fig('operator-machine-charts','Operator-machine chart: parallel bars show who is working and who waits. Illustration.',b)
b=[L(40,30,40,200,'s'),L(40,200,370,200,'s'),T(210,222,'Inventory turns = Annual cost of goods sold / Average inventory','m')]
b+=[R(60,100,60,100,'p'),T(90,90,'Stock','m'),R(180,140,60,60,'fa'),T(210,130,'Stock','m'),T(90,220,'Before: 4 turns','t'),T(210,220,'After: 8 turns','t')]
b=[b[0],b[1]]+[R(60,100,60,100,'p'),T(90,90,'Stock','m'),R(200,150,60,50,'fa'),T(230,140,'Stock','m'),T(90,218,'4 turns','t'),T(230,218,'8 turns','t'),AR(130,150,190,175,'a'),T(200,26,'Same sales on half the stock doubles the turns (illustrative)','t')]
fig('inventory-turnover','Inventory turnover: the same sales on half the stock doubles the turns. Illustrative numbers.',b)


# --- batch 5 ---
def bars(vals,y0=200,x0=40,w=40,g=14,hl=()):
    o=[]
    for k,v in enumerate(vals): o+=[R(x0+k*(w+g),y0-v,w,v,'fa' if k in hl else 'p',1)]
    return o+[L(30,y0,380,y0,'s')]
b=bars([100,40,100,40,100,40],hl=(0,2,4))+[T(130,30,'Uneven: big swings week to week','t'),R(0,0,0,0,'p')]
b=[T(110,12,'Before: uneven','t'),T(300,12,'After: levelled','t')]+[R(20+k*30,120-h,24,h,'fa' if h>60 else 'p',1) for k,h in enumerate([90,30,100,25,95,30])]+[R(215+k*30,120-60,24,60,'p',1) for k in range(6)]+[L(15,120,380,120,'s'),T(200,160,'Same total load, spread evenly across the periods','t'),T(200,226,'Level loading: smooth the mix and volume released to the line','m')]
fig('level-loading','Level loading: the same total work spread evenly across periods. Illustration.',b)
b=[R(20,20,360,60,'p'),T(200,56,'TEEP: all calendar time (24 hours x 365 days)','t'),R(20,90,260,60,'p'),T(150,126,'OOE: scheduled operating time','t'),R(20,160,160,60,'fa'),T(100,196,'OEE: fully productive time','t')]
fig('teep','TEEP, OOE and OEE as nested time: calendar time, scheduled time and fully productive time. Illustration.',b)
F['ooe']=F['teep']
b=[T(20,40,'Sequential','m','start'),R(20,50,70,24,'p'),R(95,50,70,24,'p'),R(170,50,70,24,'p'),R(245,50,70,24,'p'),T(20,120,'Concurrent','m','start'),R(20,130,120,24,'fa'),R(60,160,140,24,'p'),R(100,190,150,24,'p'),T(330,200,'Shorter total time','t'),T(200,236,'Overlapping design, tooling and planning cuts the schedule','m')]
fig('concurrent-engineering','Concurrent engineering: overlapping development work instead of finishing each stage first. Illustration.',b)
b=[P('M20,40 L380,100 L380,140 L20,200Z','s'),L(20,70,380,110,'a'),L(20,100,380,115,'a'),L(20,130,380,125,'a'),L(20,160,380,120,'a'),T(70,222,'Many options early','t'),T(330,222,'One chosen late','t'),T(200,24,'Keep several design options open, narrow as knowledge grows','m')]
fig('set-based-concurrent-engineering','Set-based concurrent engineering: several design options kept open and narrowed as knowledge grows. Illustration.',b)
b=[R(20,70,100,60,'p'),T(70,105,'Market price','t'),T(140,105,'-','t'),R(160,70,80,60,'p'),T(200,105,'Profit','t'),T(260,105,'=','t'),R(280,70,100,60,'fa'),T(330,105,'Target cost','t'),T(200,175,'Design to the cost the market allows, not cost-plus','t'),T(200,226,'Illustrative: price less required profit leaves the cost target','m')]
fig('target-costing','Target costing: market price less required profit gives the cost the design must meet. Illustration.',b)
b=[R(20,70,60,50,'p'),T(50,100,'Material','t'),R(110,70,60,50,'p'),T(140,100,'Step A','t'),R(200,70,70,50,'fa'),T(235,92,'Constraint','t'),T(235,108,'(drum)','t'),R(300,70,70,50,'p'),T(335,100,'Ship','t'),AR(80,95,110,95),AR(170,95,200,95),AR(270,95,300,95),R(165,140,70,26,'s'),T(200,158,'Buffer','m'),P('M50,70 C50,30 235,30 235,70','a'),P(arrowhead(50,50,50,70),'fa'),T(140,26,'Rope: release only what the drum can take','m'),T(200,226,'Drum sets the pace, buffer protects it, rope limits release','m')]
fig('drum-buffer-rope','Drum-buffer-rope: the constraint sets the pace, a buffer protects it and a rope limits material release. Illustration.',b)
b=[]
for k,n in enumerate(['1 Identify','2 Exploit','3 Subordinate','4 Elevate','5 Repeat']):
    y=24+k*40;b+=[R(110,y,180,30,'fa' if k==0 else 'p'),T(200,y+20,n,'t')]
b+=[T(200,236,'The five focusing steps of the theory of constraints','m')]
fig('toc','Theory of constraints: the five focusing steps. Illustration.',b)
b=[C(110,110,60,'s'),T(110,100,'PDCA','t'),T(110,120,'improve','m'),C(290,110,60,'s'),T(290,100,'SDCA','t'),T(290,120,'hold the gain','m'),T(200,200,'Standardize, then improve, then standardize again','t'),T(200,226,'SDCA keeps the standard; PDCA raises it','m')]
fig('sdca','SDCA and PDCA: standardize and hold the gain, then improve and raise the standard. Illustration.',b)
F['pdsa']=F['pdca']
b=[]
for k,n in enumerate(['Understand direction','Grasp current condition','Set next target condition','Experiment toward it']):
    y=22+k*50;b+=[R(100,y,200,38,'fa' if k==3 else 'p'),T(200,y+24,n,'t')]
    if k: b+=[AR(200,y-12,200,y,'a')]
b+=[AR(310,190,310,40,'a'),T(335,120,'Repeat','m')]
fig('toyota-kata','The four steps of the improvement kata routine. Illustration.',b)
b=[R(20,90,70,50,'fa'),T(55,120,'Area 1','t'),R(150,40,70,40,'p'),R(150,100,70,40,'p'),R(150,160,70,40,'p'),R(280,40,70,40,'p'),R(280,100,70,40,'p'),R(280,160,70,40,'p'),AR(90,110,150,60),AR(90,115,150,120),AR(90,120,150,180),AR(220,60,280,60),AR(220,120,280,120),AR(220,180,280,180),T(200,226,'Yokoten: a good practice is copied across to other areas','m')]
fig('yokoten','Yokoten: a proven practice is deployed across to other areas. Illustration.',b)
b=[C(200,100,34,'fa'),T(200,105,'True north','t')]
for k,(x,y,n) in enumerate([(200,25,'Safety'),(330,100,'Quality'),(200,185,'Delivery'),(70,100,'Cost')]): b+=[R(x-40,y-14,80,28,'p'),T(x,y+4,n,'t'),AR(200+(x-200)*0.36,100+(y-100)*0.36,x-(x-200)*0.25,y-(y-100)*0.25,'a')]
b+=[T(200,238,'A long-term direction that guides goals; the four aims are an example','m')]
fig('true-north','True north: a long-term direction that guides goals; the aims shown are an example. Illustration.',b)
b=[T(100,24,'End-of-line inspection','t'),R(20,40,50,34,'p'),R(80,40,50,34,'p'),R(140,40,50,34,'p'),R(200,40,50,34,'fa'),T(225,62,'Check','t'),T(45,62,'Make','t'),T(105,62,'Make','t'),T(165,62,'Make','t'),T(200,120,'Defect found late: many bad parts already made','m'),T(100,150,'Source inspection','t'),R(20,166,50,34,'p'),R(80,166,50,34,'fa'),R(140,166,50,34,'p'),R(200,166,50,34,'p'),T(105,188,'Check','t'),T(200,228,'Check where the defect is made so the cause is fixed at once','m')]
fig('source-inspection','Source inspection: checking at the step that makes the defect, not at the end. Illustration.',b)
b=[R(20,50,100,60,'p'),T(70,85,'Supplying','t'),R(280,50,100,60,'p'),T(330,85,'Using','t'),AR(120,70,280,70),T(200,62,'parts','m'),P('M330,110 C330,170 70,170 70,110','a'),P('M70,110L64,121L76,121Z','fa'),T(200,188,'Card tells the supplier what to make','t'),T(200,226,'Production kanban: authorizes making; withdrawal kanban: authorizes moving','m')]
fig('production-kanban','Production kanban: a card that authorizes the upstream process to make a quantity. Illustration.',b)
b=[R(20,50,100,60,'p'),T(70,85,'Store','t'),R(280,50,100,60,'p'),T(330,85,'Using process','t'),AR(120,80,280,80),T(200,72,'parts moved','m'),P('M330,110 C330,170 70,170 70,110','a'),P('M70,110L64,121L76,121Z','fa'),T(200,188,'Card authorizes taking parts from the store','t'),T(200,226,'Moves only what was used','m')]
fig('withdrawal-kanban','Withdrawal kanban: a card that authorizes moving parts from the store to the user. Illustration.',b)
b=[T(60,28,'Time','m','start'),T(110,28,'Plan','m'),T(170,28,'Actual','m'),T(230,28,'Gap','m'),T(300,28,'Reason','m')]
for r in range(5):
    y=40+r*34;b+=[T(60,y+20,'%02d:00'%(6+r),'t','start'),T(110,y+20,'20','t'),T(170,y+20,'20' if r!=2 else '14','t'),T(230,y+20,'0' if r!=2 else '-6','fa' if False else 't'),T(300,y+20,'' if r!=2 else 'Missing part','m'),L(50,y+30,380,y+30,'m')]
b+=[T(200,225,'Hour-by-hour board: plan, actual and reason for each hour','m')]
fig('hour-by-hour','Hour-by-hour board: planned and actual output each hour, with the reason for any gap. Illustrative numbers.',b)
b=[R(20,40,100,50,'p'),T(70,70,'Red','t'),R(150,40,100,50,'p'),T(200,70,'Yellow','t'),R(280,40,100,50,'p'),T(330,70,'Green','t'),T(70,110,'Stop','m'),T(200,110,'Check','m'),T(330,110,'OK','m'),T(200,170,'Use a few colors with one fixed meaning each','t'),T(200,226,'Meanings must be written, posted and the same everywhere','m')]
fig('color-coding','Color coding: a small set of colors, each with one posted meaning. Illustration.',b)
b=[R(20,20,360,200,'s',4),L(200,20,200,220,'m'),L(20,70,380,70,'m'),T(110,48,'IS','t'),T(290,48,'IS NOT','t'),T(30,110,'What','m','start'),T(30,150,'Where','m','start'),T(30,190,'When','m','start'),T(115,120,'Weld 2','t'),T(295,120,'Weld 1','t'),T(115,160,'Left side','t'),T(295,160,'Right side','t'),T(115,200,'Night shift','t'),T(295,200,'Day shift','t')]
fig('is-is-not','Is / is not analysis: comparing where a problem occurs with where it could but does not. Illustrative.',b)
b=[R(20,20,110,90,'p'),R(150,20,110,90,'p'),R(280,20,100,90,'p'),T(75,70,'Group A','t'),T(205,70,'Group B','t'),T(330,70,'Group C','t')]
for k in range(5): b+=[R(30+(k%3)*30,120+(k//3)*30,26,22,'fa',2)]
b+=[T(250,160,'Sort many ideas or facts into groups by affinity','t'),T(200,226,'Then name each group and decide what to act on','m')]
fig('affinity-diagram','Affinity diagram: many items sorted into named groups. Illustration.',b)
b=[]
for k,n in enumerate(['Initial clean','Eliminate sources','Standards','General inspection','Autonomous inspection']):
    y=20+k*40;b+=[R(40+k*28,y,200,30,'fa' if k==0 else 'p'),T(140+k*28,y+20,n,'t')]
b+=[T(200,232,'Operators take on care of their equipment step by step','m')]
fig('autonomous-maintenance','Autonomous maintenance: operators take on care of their equipment step by step. Example sequence.',b)
b=[R(30,40,340,34,'s',3),R(30,40,300,34,'fa',3),T(200,62,'Delivered on time: 300 of 340 orders','t'),T(200,120,'On-time delivery = Orders on time / Orders due x 100','t'),T(200,146,'300 / 340 = 88 percent (illustrative)','t'),T(200,226,'Count against the promised date, not the plant\'s schedule','m')]
fig('on-time-delivery','On-time delivery: orders shipped on the promised date as a share of orders due. Illustrative numbers.',b)
b=[R(30,40,340,34,'s',3),R(30,40,255,34,'fa',3),T(200,62,'Used 255 of 340 min','t'),T(200,120,'Utilization = Time used / Time available x 100','t'),T(200,146,'255 / 340 = 75 percent (illustrative)','t'),T(200,226,'High utilization is not the goal if it builds unneeded stock','m')]
fig('capacity-utilization','Capacity utilization: time used as a share of time available. Illustrative numbers.',b)
b=[R(20,20,360,200,'s',4),R(150,60,100,100,'p'),T(200,115,'Strategy','t'),R(150,20,100,40,'p'),T(200,45,'Targets','m'),R(250,60,40,100,'p'),R(110,60,40,100,'p'),R(150,160,100,40,'p'),T(200,185,'Actions','m'),T(130,115,'Metrics','m'),T(270,115,'Owners','m'),T(200,238,'X-matrix: strategy, targets, actions and owners on one page','m')]
fig('x-matrix','X-matrix: strategy, targets, actions and owners on one page. Illustration.',b)
b=[R(20,40,70,50,'p'),T(55,70,'Load','t'),R(100,40,70,50,'p'),T(135,70,'Machine','t'),R(180,40,70,50,'p'),T(215,70,'Unload','t'),R(260,40,70,50,'p'),T(295,70,'Next','t'),AR(90,65,100,65),AR(170,65,180,65),AR(250,65,260,65),T(200,130,'The operator loads each machine and walks on','t'),T(200,150,'Machines finish and unload themselves','t'),T(200,226,'Load, load: parts move with little handling','m')]
fig('chaku-chaku','Chaku-chaku: the operator loads each machine and walks on while machines finish and eject parts. Illustration.',b)
b=[R(40,40,100,36,'p'),T(90,63,'Full tote','t'),AR(140,62,285,160,'a'),R(250,160,110,40,'p'),T(305,185,'Lower level','t'),T(200,225,'Karakuri: simple mechanisms using gravity or springs, with no power','m')]
fig('karakuri','Karakuri: a simple mechanism, here gravity, moves material without power. Illustration.',b)
b=[R(20,20,360,200,'s',4),P('M100,90 L200,40 L300,90Z','p'),T(200,78,'Relationships','m'),R(100,90,200,110,'p'),T(200,128,'Customer needs','t'),T(200,150,'rated against','m'),T(200,172,'design features','t'),T(200,238,'House of quality: needs on one side, design features on the other','m')]
fig('qfd','Quality function deployment: customer needs matched against design features in a house layout. Illustration.',b)
b=[R(20,20,360,200,'s',4),T(70,45,'Task','t'),T(160,45,'R','t'),T(210,45,'A','t'),T(260,45,'C','t'),T(310,45,'I','t')]
for r,(n,a) in enumerate([('Plan',['A','','','C']),('Build',['','A','R','']),('Review',['C','','A','I'])]):
    y=65+r*45;b+=[T(70,y+18,n,'t')]+[T(160+k*50,y+18,v,'fa' if False else 't') for k,v in enumerate(a)]
b+=[T(200,236,'R responsible, A accountable, C consulted, I informed; one A per task','m')]
fig('raci','RACI chart: who is responsible, accountable, consulted and informed for each task. Illustration.',b)
b=[R(20,70,360,40,'s',4),R(20,70,200,40,'p'),R(220,70,110,40,'fa'),R(330,70,50,40,'p'),T(120,95,'Running','t'),T(275,95,'Stopped','t'),T(355,95,'Idle','t'),T(200,150,'Downtime: any time the equipment is not producing when it should be','t'),T(200,226,'Planned (changeovers, meetings) and unplanned (breakdowns, shortages)','m')]
fig('downtime','Downtime: time lost to planned and unplanned stoppages. Illustration.',b)

# line balancing alias to yamazumi
F['line-balancing']={'cap':'Balanced work content below takt. Illustration.','svg':F['yamazumi']['svg']}

# layered process audit
b=[R(14,54,150,40,'p'),T(89,71,'Layer 1: supervisor','t'),T(89,86,'daily','a'),R(14,100,150,40,'p'),T(89,117,'Layer 2: engineer','t'),T(89,132,'weekly','a'),R(14,146,150,40,'p'),T(89,163,'Layer 3: plant leader','t'),T(89,178,'monthly','a'),
 R(242,76,144,88,'s',5),T(314,100,'One process','t'),T(314,118,'Short yes/no','m'),T(314,132,'checks while','m'),T(314,146,'work is running','m'),
 AR(164,74,242,100,'a'),AR(164,120,242,120,'a'),AR(164,166,242,140,'a'),
 T(200,34,'Same process, three layers, three frequencies','t'),R(40,204,320,30,'p'),T(200,223,'Failed check: contain, fix, raise action, review at tier meeting','m')]
fig('layered-process-audit','Layered process audit: several levels of management audit the same process on different frequencies. The frequencies shown are an example. Illustration.',b)
# 30-60-90 follow-up audits
b=[L(30,120,370,120,'s')]
for x,n in [(60,'Event ends'),(150,'30 days'),(240,'60 days'),(330,'90 days')]:
    b+=[C(x,120,9,'fa' if x>60 else 's'),T(x,150,n,'t')]
b+=[R(120,56,60,36,'p'),T(150,78,'Check','m'),R(210,56,60,36,'p'),T(240,78,'Check','m'),R(300,56,60,36,'p'),T(330,78,'Check','m'),
 AR(150,92,150,110,'a'),AR(240,92,240,110,'a'),AR(330,92,330,110,'a'),
 T(200,190,'At each date: is the standard in use, what does the measure say, what slipped?','m'),T(200,210,'Then hand the standard to the regular audits','m'),T(200,30,'Follow-up audits after an improvement','t')]
fig('kaizen-sustainability-audits','Follow-up audits at 30, 60 and 90 days after an improvement. Illustration.',b)
js='(function(){var F='+json.dumps(F)+';window.LD=window.LD||{};LD.fig=F;if(LD.onfig)LD.onfig();})();'
open('/mnt/project-files/glossary/app/ld-fig.js','w',encoding='utf8').write(js)
print(len(F),sorted(F))
