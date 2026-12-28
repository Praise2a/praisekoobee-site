#!/usr/bin/env python3
"""Editable source for praise-koobee-executive-profile.pdf (rebuilt 2026-12-27 with function-first framework names).
Usage: python3 -I build_executive_profile.py OUTPUT.pdf   (needs reportlab and the Liberation fonts)
Text is a copy of the 2026-12-25 PDF. Changes on 2026-12-27: page 2 framework names (old name in small brackets), 'eight',
one SCALE line; page 1 career paragraph now starts with heavy manufacturing (Praise's choice). Sizes and positions measured from the old PDF."""
import sys
from reportlab.pdfgen import canvas
from reportlab.lib.colors import HexColor
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.platypus import Paragraph
from reportlab.lib.styles import ParagraphStyle
F = '/usr/share/fonts/truetype/liberation/'
for n, f in [('Serif','LiberationSans-Bold'),('SerifI','LiberationSans-Italic'),('Sans','LiberationSans-Regular'),('SansB','LiberationSans-Bold')]:
    pdfmetrics.registerFont(TTFont(n, F+f+'.ttf'))
INK=HexColor('#0c2433'); PAPER=HexColor('#f0f4f7'); GOLD=HexColor('#89ede0'); BRONZE=HexColor('#08736a'); RULE=HexColor('#1cb9aa'); FRULE=HexColor('#d0dee7'); BAND=HexColor('#ffffff'); TEXT=HexColor('#18344b'); MUTE=HexColor('#526c7c'); CREAM=HexColor('#f7fcff'); NAVY=HexColor('#18344b')
W,H=612,792; L=45; CW=523
out=sys.argv[1] if len(sys.argv)>1 else 'praise-koobee-executive-profile.pdf'
c=canvas.Canvas(out,pagesize=(W,H)); c.setTitle('Praise Koobee | Executive Profile'); c.setAuthor('Praise Koobee')
def Y(t): return H-t                                  # y measured from the top of the page
def para(txt,x,base,w,size,lead,font='Sans',color=TEXT):
    """Draws a paragraph whose first baseline is `base` pt from the top; returns (height, last baseline)."""
    p=Paragraph(txt,ParagraphStyle('p',fontName=font,fontSize=size,leading=lead,textColor=color)); _,h=p.wrap(w,2000)
    asc=pdfmetrics.getAscent(font)*size/1000.0
    p.drawOn(c,x,Y(base)-(h-asc)+1.5); n=round(h/lead); return h, base+(n-1)*lead
def spaced(txt,x,base,font,size,cs,color,right=None):
    t=c.beginText(x,Y(base)); t.setFont(font,size); t.setFillColor(color); t.setCharSpace(cs); t.textOut(txt); t.setCharSpace(0); c.drawText(t)
def rule(top,x1=L,x2=L+CW,col=RULE,w=1.3): c.setStrokeColor(col); c.setLineWidth(w); c.line(x1,Y(top),x2,Y(top))
def footer(n):
    c.setFillColor(INK); c.rect(0,0,W,H-728,stroke=0,fill=1); c.setFillColor(RULE); c.rect(0,H-731,W,3,stroke=0,fill=1)
    c.setFont('SansB',10); c.setFillColor(GOLD); c.drawString(L,Y(756),'praisekoobee.com'); c.drawString(198,Y(756),'brief@praisekoobee.com')
    c.setFillColor(CREAM); c.drawRightString(L+CW-9,Y(756),'%02d / 02'%n)
    c.linkURL('https://praisekoobee.com/',(L,Y(760),135,Y(748))); c.linkURL('mailto:brief@praisekoobee.com',(198,Y(760),335,Y(748)))
def head(h,label):
    c.setFillColor(PAPER); c.rect(0,0,W,H,stroke=0,fill=1)
    c.setFillColor(INK); c.rect(0,H-h,W,h,stroke=0,fill=1)
    c.setFillColor(RULE); c.rect(0,H-h-3,W,3,stroke=0,fill=1)
    c.setFillColor(GOLD); c.setFont('SansB',26); c.drawString(44,Y(43.5),'PK')
    spaced(label,94,Y(0)-0 and 38.5,'SansB',8.3,2.8,CREAM) if False else spaced(label,96,38.5,'SansB',8.3,2.8,CREAM)
    c.setFillColor(GOLD); c.setFont('SansB',10); c.drawRightString(547,Y(38.5),'REGINA, CANADA')
def small(txt,x,base): spaced(txt,x,base,'SansB',9.6,0.4,BRONZE)
# ---------------- page 1
head(171,'EXECUTIVE PROFILE')
c.setFillColor(CREAM); c.setFont('Serif',44); c.drawString(43,Y(106),'Praise Koobee')
nw=c.stringWidth('Praise Koobee','Serif',44)+43
c.setFillColor(GOLD); c.setFont('SansB',12); x=nw+22
for t in ['P.Eng.','PMP','Prosci CCP']:
    c.drawString(x,Y(103),t); x+=c.stringWidth(t,'SansB',12)+14
c.setFillColor(HexColor('#1cb9aa')); c.setFont('Sans',20); c.drawString(45,Y(143),'Strategy execution and operational excellence')
para('Praise Koobee is a professional engineer and operational excellence leader who builds the management systems that connect executive priorities to decisions on the plant floor.',L,205.5,505,16.5,20.3,font='SansB',color=NAVY)
para('He created the Koobee Method and built a public Learning Hub where managers, engineers and frontline teams can practise the decisions he has faced in manufacturing, from choosing which work to fund to deciding when a performance gap warrants action.',L,275,CW,11.6,16.7)
rule(348); small('ENTERPRISE LEADERSHIP',L-1,376)
b=402
for t in ['At a Canadian steel and tubular manufacturer, Praise led strategy execution and continuous improvement across eight mills in Western Canada. He designed and rolled out a common business system for operations employing more than 1,000 people.',
 'He built and led a team of five, worked with operations managers and superintendents to set performance targets, and presented results to executive leadership weekly. Each review ended with a decision, an owner and a date for follow-up.',
 'Finance reported more than $20 million in realized savings from the improvement portfolio under his leadership.']:
    h,last=para(t,L,b,CW,11.6,16.7); b=last+16.7+6.2
rule(562); small('A CAREER IN OPERATIONS',L-1,590)
h,last=para('In heavy manufacturing, Praise’s responsibilities grew from leading improvement work with unionized crews to directing strategy execution across two provinces.',L,614,CW,11.6,16.7)
para('His test for a leadership decision is practical. What will the people running the next shift do differently because of it?',L,last+23,CW,13,15.5,font='SerifI',color=BRONZE)
footer(1); c.showPage()
# ---------------- page 2
head(65,'PRAISE KOOBEE')
c.setFillColor(INK); c.setFont('Serif',36); c.drawString(42,Y(112),'The Koobee Method')
h,last=para('Praise developed eight original frameworks from recurring decisions in industrial operations. Together they give leaders a way to select priorities, test feasibility and follow work through to completion.',L,140.7,505,14.5,18,font='SansB',color=NAVY)
def br(s): return ' <font size="8.6" color="#526c7c">(%s)</font>'%s
rows=[('Set priorities','The DIFT Downtime Index'+br('DIFT Index')+' helps teams rank downtime losses. The Actionable KPI Architecture'+br('POST AT LAB')+' examines whether leaders can trust the scorecard behind a decision.'),
 ('Commit resources','The One-Page Gate Case'+br('PROFIT')+' makes the business case explicit. The G2 Readiness Filter'+br('formerly PETROL')+' tests whether the operation has the capacity and conditions to deliver it.'),
 ('Lead execution','The Connected-Plant Maturity Model'+br('H.I.G.H.E.R. S.I.D.')+' aligns departments around plant performance. The Dual-Funnel Stage-Gate System'+br('G-Framework')+' limits competing work, and the 4D Capital Revalidation Protocol'+br('4D Approach')+' checks requirements with the people who will use them.'),
 ('Set targets','SCALE: five stages, Screen, Calibrate, Agree, Launch and Evaluate, for setting yield targets by product mix, each ending in a gate.')]
top=199
for lab,txt in rows:
    rule(top)
    c.setFont('SansB',11); c.setFillColor(BRONZE); c.drawString(L,Y(top+16),lab)
    h,last=para(txt,185,top+16,383,10.5,13.6)
    top=top+max(52,h+14)
rule_end=top
c.setFont('SansB',10); c.setFillColor(BRONZE); eb=top+18; c.drawString(L+1,Y(eb),'Explore the eight frameworks  ›'); c.linkURL('https://praisekoobee.com/frameworks/',(L,Y(eb+4),210,Y(eb-9)))
hb=eb+44
c.setFillColor(INK); c.setFont('Serif',24); c.drawString(44,Y(hb),'Teaching operational judgement')
h,last=para('Praise hired and coached engineers and developed a 20-day Black Belt curriculum and a 30-day masterclass in statistical process control and Lean analytics. He brings that teaching experience to the public courses, simulations and templates he built for the Learning Hub.',L,hb+26,CW,10.8,14.8)
h,last=para('Lean Sensei lets learners test decisions about flow, standard work and equipment care. Six Sigma Sensei offers Yellow, Green, Black and Master Black Belt learning paths. His articles and leadership case studies examine how executives choose priorities, interpret evidence and develop people.',L,last+14.8+5,CW,10.8,14.8)
lb=last+32
c.setFont('SansB',10); c.setFillColor(BRONZE)
for x,t,u in [(45,'Lean Sensei  ›','lean-sensei/'),(146,'Six Sigma Sensei  ›','six-sigma-sensei/'),(272,'Articles  ›','learning-hub/articles/'),(346,'Leadership case studies  ›','leadership-case-studies/')]:
    c.drawString(x,Y(lb),t); c.linkURL('https://praisekoobee.com/'+u,(x,Y(lb+4),x+c.stringWidth(t,'SansB',10),Y(lb-9)))
bt=lb+12; bh=78
c.setFillColor(BAND); c.rect(0,Y(bt+bh),W,bh,stroke=0,fill=1)
spaced('EDUCATION AND CREDENTIALS',L,bt+20,'SansB',9.5,0.3,BRONZE)
y=bt+38
for s in ['B.A.Sc., Petroleum Systems Engineering, University of Regina • Professional Engineer (APEGS)','Project Management Professional • Prosci Certified Change Practitioner','ASQ Certified Six Sigma Black Belt, Quality Engineer and Manager of Quality/Organizational Excellence']:
    c.setFont('Sans',10.4); c.setFillColor(TEXT); c.drawString(L,Y(y),s); y+=15.5
print('rows end',rule_end,'links',lb,'band',bt,bt+bh, file=sys.stderr)
footer(2); c.save()
