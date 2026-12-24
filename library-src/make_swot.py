"""SWOT Analysis template (xlsx). One printable page plus a sheet of guiding questions. Structure follows the SWOT workbook Praise supplied
(Internal Factors: Strengths and Weaknesses; External Factors: Opportunities and Threats). All wording here is generic and written for this site.
Usage: python3 -I make_swot.py <out.xlsx>"""
import sys
from openpyxl import Workbook
from openpyxl.styles import Font, PatternFill, Alignment, Border, Side
from openpyxl.worksheet.datavalidation import DataValidation
from openpyxl.formatting.rule import CellIsRule

NAVY='1F3864'; GREY='444444'
th=Side(style='thin',color='BFBFBF'); box=Border(left=th,right=th,top=th,bottom=th)
def F(sz=10,b=False,c='000000',i=False): return Font(name='Arial',size=sz,bold=b,color=c,italic=i)
def fill(c): return PatternFill('solid',fgColor=c)
CEN=Alignment(horizontal='center',vertical='center',wrap_text=True); LEF=Alignment(horizontal='left',vertical='center',wrap_text=True)
Q=[('Strengths (+)','2E7D32','E8F3E9','What we do well'),('Weaknesses (\u2212)','B3261E','FBEAE8','Where we fall short'),
   ('Opportunities (+)','1565C0','E6EFFA','What we could use'),('Threats (\u2212)','B26A00','FCF1DF','What could hurt us')]
ROWS=10

wb=Workbook(); ws=wb.active; ws.title='SWOT'; ws.sheet_view.showGridLines=False
for col,w in {'A':2,'B':4,'C':50,'D':11,'E':2,'F':4,'G':50,'H':11}.items(): ws.column_dimensions[col].width=w
ws.merge_cells('B1:H1'); ws['B1']='SWOT Analysis'; ws['B1'].font=F(14,True,'FFFFFF'); ws['B1'].fill=fill(NAVY); ws['B1'].alignment=LEF; ws.row_dimensions[1].height=26
ws.merge_cells('B2:H2'); ws['B2']=('Name the scope first: one site, one process, one product or one decision. List up to ten items in each box, one idea per line, in plain words. '
  'Rate each item High, Medium or Low priority, then turn the top items into actions at the bottom. The Guiding Questions sheet has prompts for each box.')
ws['B2'].font=F(9,False,GREY); ws['B2'].alignment=LEF; ws.row_dimensions[2].height=38
# fields laid out in C and G with labels in row above style: use label cells in col B is too narrow, so put label inside cell prefix
for r,(l1,l2) in {4:('Scope or area:','Date:'),5:('Facilitator:','Participants:')}.items():
    ws['B%d'%r]=None
    ws.merge_cells('B%d:C%d'%(r,r)); ws['B%d'%r]=l1; ws['B%d'%r].font=F(10,True); ws['B%d'%r].alignment=LEF
    ws.merge_cells('F%d:H%d'%(r,r)); ws['F%d'%r]=l2; ws['F%d'%r].font=F(10,True); ws['F%d'%r].alignment=LEF
for r in (4,5):
    for col in 'BCFGH': ws['%s%d'%(col,r)].fill=fill('F5F8FF'); ws['%s%d'%(col,r)].border=box
ws.row_dimensions[3].height=6; ws.row_dimensions[6].height=6

def band(r,text):
    ws.merge_cells('B%d:H%d'%(r,r)); c=ws['B%d'%r]; c.value=text; c.font=F(11,True,'FFFFFF'); c.fill=fill(NAVY); c.alignment=LEF; ws.row_dimensions[r].height=21
def quad(r0,qi,colL):  # colL: 'B' or 'F'
    name,dark,pale,sub=Q[qi]
    cols=['B','C','D'] if colL=='B' else ['F','G','H']
    ws.merge_cells('%s%d:%s%d'%(cols[0],r0,cols[2],r0)); h=ws['%s%d'%(cols[0],r0)]; h.value=name; h.font=F(11,True,'FFFFFF'); h.fill=fill(dark); h.alignment=LEF
    for c in cols: ws['%s%d'%(c,r0)].fill=fill(dark)
    for c,t in zip(cols,['#',sub,'Priority']):
        x=ws['%s%d'%(c,r0+1)]; x.value=t; x.font=F(9,True,dark); x.fill=fill(pale); x.alignment=CEN if t!=sub else LEF; x.border=box
    for i in range(ROWS):
        r=r0+2+i; ws.row_dimensions[r].height=24
        n=ws['%s%d'%(cols[0],r)]; n.value=i+1; n.font=F(9,False,GREY); n.alignment=CEN; n.border=box
        t=ws['%s%d'%(cols[1],r)]; t.font=F(10); t.alignment=LEF; t.border=box
        p=ws['%s%d'%(cols[2],r)]; p.font=F(10); p.alignment=CEN; p.border=box
    rr=r0+2+ROWS
    ws['%s%d'%(cols[1],rr)]='High priority items'; ws['%s%d'%(cols[1],rr)].font=F(9,False,GREY); ws['%s%d'%(cols[1],rr)].alignment=Alignment(horizontal='right',vertical='center')
    k=ws['%s%d'%(cols[2],rr)]; k.value='=COUNTIF(%s%d:%s%d,"High")'%(cols[2],r0+2,cols[2],r0+1+ROWS); k.font=F(10,True,dark); k.alignment=CEN
    return cols[2]
dv=DataValidation(type='list',formula1='"High,Medium,Low"',allow_blank=True,showErrorMessage=True,error='Choose High, Medium or Low.'); ws.add_data_validation(dv)
# internal block
band(7,'INTERNAL FACTORS  \u2014  inside our control')
for qi,colL in ((0,'B'),(1,'F')): 
    quad(8,qi,colL)
r_int_end=8+2+ROWS
ws.row_dimensions[r_int_end+1].height=8
EXT=r_int_end+2
band(EXT,'EXTERNAL FACTORS  \u2014  outside our control')
for qi,colL in ((2,'B'),(3,'F')): quad(EXT+1,qi,colL)
ext_end=EXT+1+2+ROWS
for r0 in (8,EXT+1):
    for colL in ('D','H'):
        dv.add('%s%d:%s%d'%(colL,r0+2,colL,r0+1+ROWS))
        ws.conditional_formatting.add('%s%d:%s%d'%(colL,r0+2,colL,r0+1+ROWS),CellIsRule(operator='equal',formula=['"High"'],font=Font(name='Arial',bold=True,color='9C0006'),fill=fill('FFE5E5')))
ws.row_dimensions[ext_end+1].height=8
A0=ext_end+2
band(A0,'FROM ANALYSIS TO ACTION  \u2014  the top three actions')
for c,t in (('B','#'),('C','Action'),('F','Owner and due date')):
    pass
ws.merge_cells('B%d:D%d'%(A0+1,A0+1)); ws.merge_cells('F%d:H%d'%(A0+1,A0+1))
ws['B%d'%(A0+1)]='Action (build on a strength, fix a weakness, take an opportunity or guard against a threat)'; ws['F%d'%(A0+1)]='Owner and due date'
for c in ('B','F'): ws['%s%d'%(c,A0+1)].font=F(9,True,NAVY); ws['%s%d'%(c,A0+1)].fill=fill('D9E1F2'); ws['%s%d'%(c,A0+1)].alignment=LEF
for i in range(3):
    r=A0+2+i; ws.row_dimensions[r].height=26
    ws.merge_cells('B%d:D%d'%(r,r)); ws.merge_cells('F%d:H%d'%(r,r))
    for c in 'BCDFGH': ws['%s%d'%(c,r)].border=box; ws['%s%d'%(c,r)].font=F(10); ws['%s%d'%(c,r)].alignment=LEF
LAST=A0+4
ws.merge_cells('B%d:H%d'%(LAST+1,LAST+1)); ws['B%d'%(LAST+1)]='A SWOT lists views, not facts. Back each item with evidence where you can, and keep a box short enough that the group can see what matters most.'
ws['B%d'%(LAST+1)].font=F(8,False,GREY); ws['B%d'%(LAST+1)].alignment=LEF; ws.row_dimensions[LAST+1].height=22
ws.page_setup.orientation='portrait'; ws.page_setup.fitToWidth=1; ws.page_setup.fitToHeight=1; ws.sheet_properties.pageSetUpPr.fitToPage=True
ws.print_area='B1:H%d'%(LAST+1); ws.page_margins.left=ws.page_margins.right=.4; ws.page_margins.top=ws.page_margins.bottom=.4

# ---------------- Guiding Questions ----------------
g=wb.create_sheet('Guiding Questions'); g.sheet_view.showGridLines=False
for col,w in {'A':2,'B':70,'C':70}.items(): g.column_dimensions[col].width=w
g.merge_cells('B1:C1'); g['B1']='SWOT Analysis \u2014 Guiding Questions'; g['B1'].font=F(14,True,'FFFFFF'); g['B1'].fill=fill(NAVY); g['B1'].alignment=LEF; g.row_dimensions[1].height=26
g.merge_cells('B2:C2'); g['B2']='Use these to start the conversation, not to fill every line. Drop the ones that do not fit your scope and add your own.'; g['B2'].font=F(9,False,GREY); g['B2'].alignment=LEF; g.row_dimensions[2].height=20
BLOCKS=[
 (0,'Internal capabilities, resources or results that help us do well.',['What do we do better than most of the people we compete with or are compared with?','Which of our processes run reliably, with little rework?','What results have we sustained, not just achieved once?','What skills, experience or knowledge do we have that are hard to replace?','Which equipment, systems or data give us an edge?','What do customers or colleagues say we do well?','Which routines or standards does everyone actually follow?','What relationships or partnerships do we rely on?']),
 (1,'Internal gaps, limits or habits that hold us back.',['Where do delays, rework or waiting build up?','Which problems keep coming back after we have fixed them?','What skills or capacity do we lack for the work ahead?','Which tools, systems or equipment are old or poorly used?','Where does information get lost between people or teams?','What depends on one person or one piece of knowledge?','Where do we depart from our own standards?','What stops us changing quickly when we need to?']),
 (2,'External trends, changes or openings we could use.',['Which customer needs are changing, and could we serve them better?','What new technology or method could we adopt?','Which rules, incentives or funding could work in our favour?','Are there suppliers, partners or sites we could work with more closely?','Is there demand in a market, segment or region we do not serve?','Which competitor weaknesses could we respond to?','What trends in skills, labour or sustainability could set us apart?','What would we do if a constraint outside our control eased?']),
 (3,'External risks or changes that could hurt performance or standing.',['Which supplier, input or route are we most dependent on?','Who is gaining on us, and on what?','Which regulations or standards could change and raise our cost?','Which customers or contracts could we lose, and what would it take?','What economic or market conditions could cut demand or margin?','What shortages of people or skills could affect delivery?','What could disrupt us that is outside our control, such as weather, outages or security incidents?','What incident or delay could damage our reputation?']),
]
r=4
for pair in ((0,1),(2,3)):
    for k,qi in enumerate(pair):
        name,dark,pale,_=Q[qi]; col='BC'[k]
        c=g['%s%d'%(col,r)]; c.value=name; c.font=F(12,True,'FFFFFF'); c.fill=fill(dark); c.alignment=LEF
        d=g['%s%d'%(col,r+1)]; d.value=[b for b in BLOCKS if b[0]==qi][0][1]; d.font=F(9,False,GREY,True); d.fill=fill(pale); d.alignment=LEF
        for i,qt in enumerate([b for b in BLOCKS if b[0]==qi][0][2]):
            x=g['%s%d'%(col,r+2+i)]; x.value=qt; x.font=F(10); x.alignment=LEF; x.border=box
            g.row_dimensions[r+2+i].height=30
    g.row_dimensions[r].height=22; g.row_dimensions[r+1].height=24
    r+=2+8+1
g.page_setup.orientation='landscape'; g.page_setup.fitToWidth=1; g.page_setup.fitToHeight=0; g.sheet_properties.pageSetUpPr.fitToPage=True
wb.properties.creator='Praise Koobee'; wb.properties.lastModifiedBy='Praise Koobee'; wb.properties.title='SWOT Analysis'
wb.save(sys.argv[1])
