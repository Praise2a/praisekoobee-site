"""Pugh Matrix template (xlsx): weighted project prioritisation. Style and structure follow the scoring workbook Praise supplied
(Scoring sheet with a weight row, 1-5 scores, weighted score and rank; Rubric sheet; Detailed Definitions sheet).
All wording, criteria definitions and example text here are generic and written for this site. Usage: python3 -I make_pugh.py <out.xlsx>"""
import sys
from openpyxl import Workbook
from openpyxl.styles import Font, PatternFill, Alignment, Border, Side
from openpyxl.comments import Comment
from openpyxl.worksheet.datavalidation import DataValidation
from openpyxl.formatting.rule import FormulaRule

NAVY='1F3864'; ORG='E87722'; BAND1='D9E1F2'; BAND2='F5F8FF'; GREY='444444'
th=Side(style='thin',color='BFBFBF'); box=Border(left=th,right=th,top=th,bottom=th)
def F(sz=10,b=False,c='000000'): return Font(name='Arial',size=sz,bold=b,color=c)
def fill(c): return PatternFill('solid',fgColor=c)
CEN=Alignment(horizontal='center',vertical='center',wrap_text=True); LEF=Alignment(horizontal='left',vertical='center',wrap_text=True)
TOP=Alignment(horizontal='left',vertical='top',wrap_text=True)

CRIT=[ # name, short, weight, rationale, [score5..score1 short], measures, [score5..score1 long]
 ('NPV / Payback','NPV / Payback',20,'Financial return. How fast the money comes back is the main financial gate.',
  ['< 2 yrs','2-3 yrs','3-4 yrs','4-5 yrs','> 5 yrs'],
  'How quickly the investment is recovered through cost savings, avoided costs or extra margin. Use the full cost: purchase, installation, commissioning, training and lost production during the work.',
  ['Payback under 2 years. The money is back within 24 months and the financial risk is low.',
   'Payback of 2 to 3 years. A strong case that most well-justified projects should reach.',
   'Payback of 3 to 4 years. Acceptable, but it needs other criteria to carry it.',
   'Payback of 4 to 5 years. A weak financial case that needs a strong non-financial reason.',
   'Payback over 5 years. Hard to justify on money alone.']),
 ('Operational Risk Reduction','Operational Risk Reduction',20,'The risk of doing nothing. It matters most for aging assets and spares.',
  ['Critical, no workaround','Major, severe consequence','Moderate, workaround exists','Minor, infrequent','Negligible'],
  'How serious the risk is today if the project is not approved. Score the size of the existing problem, not how well the project fixes it. This runs the opposite way to Project Execution Risk.',
  ['A failure stops the whole operation, there is no workaround and recovery is slow and expensive.',
   'A well-documented risk with severe consequences when it happens, even if failure is not imminent.',
   'A real but manageable risk. Failures happen, downtime is hours not days and a workaround exists.',
   'A low risk. Failures are rare, the consequences are small and the operation absorbs them.',
   'The project does not change the risk profile in any meaningful way.']),
 ('Throughput Improvement (Speed, Cycle Time)','Throughput Improvement',10,'Output rate. It must be backed by data against a current baseline.',
  ['> 10%','7-10%','4-7%','1-4%','< 1%'],
  'The measured gain in output per hour or per shift, or the cut in cycle time, that the project causes. Always compare against a documented baseline.',
  ['More than 10% more output. Backed by analysis, trial data or a proven benchmark.',
   '7 to 10% more output, supported by credible analysis.',
   '4 to 7% more output. A real contribution to capacity but not a step change.',
   '1 to 4% more output. A modest gain that is not the main purpose of the project.',
   'Less than 1%. If the project restores lost output rather than adding any, score it here.']),
 ('Availability Improvement','Availability Improvement',10,'Uptime. Not the same as throughput: it measures how often the process runs.',
  ['> 10% uptime gain','5-10%','2-5%','1-2%','< 1%'],
  'The expected cut in unplanned downtime hours that the project causes. Base it on failure history and repair times.',
  ['More than 10% more uptime. The asset has serious unplanned downtime and the project goes straight at the cause.',
   '5 to 10% more uptime, backed by failure and repair data.',
   '2 to 5% more uptime. A real downtime driver is addressed but the annual effect is moderate.',
   '1 to 2% more uptime. A positive effect that is not the main availability driver.',
   'Less than 1%. Owning equipment is not a reason to score availability points.']),
 ('EHS & Regulatory Impact','EHS & Regulatory Impact',15,'People safety and compliance.',
  ['Eliminates fatality risk','Major risk reduction','Moderate','Minor','Negligible'],
  'How far the project lowers risk to people, lowers environmental liability or closes a compliance gap. Safety and regulatory points need evidence like any other criterion.',
  ['Removes a credible risk of death or permanent serious injury. Keep 5 for real life-safety cases.',
   'Greatly lowers the chance or severity of a serious incident, or closes a compliance gap with real penalties.',
   'A meaningful improvement that does not address an imminent life-safety risk or a critical gap.',
   'A small real benefit, such as less exposure to a minor hazard.',
   'No meaningful EHS effect. Do not add points to lift a project that stands on money.']),
 ('Quality Improvement','Quality Improvement',10,'Internal yield: rejects, scrap and rework.',
  ['> 25%','15-25%','10-15%','5-10%','< 5%'],
  'The measured gain in yield from fewer internal failures: rejects, scrap, rework and quality holds. Customer escapes belong under Customer Impact.',
  ['Removes a known cause of internal yield loss. A large gain, expected to last.',
   '15 to 25% better yield or lower reject rate, from a significant cause, backed by process data.',
   '10 to 15% better. A moderate gain from less variation on a measured quality parameter.',
   '5 to 10% better. A modest benefit that sits behind the project\'s main aim.',
   'Less than 5%. Do not give quality points as a courtesy.']),
 ('Customer Impact','Customer Impact',10,'Deliveries, escapes and claims seen by the customer.',
  ['Very high','High','Medium','Low','Very low'],
  'The effect on the external customer, on two sides: product quality (what the customer receives) and delivery (whether the order arrives complete and on time). Score the highest severity on either side.',
  ['Very high. Product that could fail in service, or an order the customer cannot do without cannot be filled.',
   'High. A significant claim risk without a safety concern, a short shipment on a non-critical order, or delivery more than 30 days late.',
   'Medium. A moderate claim that annoys most customers, or an order delivered in full but 15 to 30 days late.',
   'Low. A flaw that costs the customer some efficiency or is noticed by the average customer, or delivery under 15 days late.',
   'Very low. A change that does not affect what the customer experiences, with no delivery effect.']),
 ('Project Execution Risk','Project Execution Risk',5,'Delivery confidence. Low risk of delivery earns a high score.',
  ['Very low, easy to deliver','Low','Moderate','High','Very high, complex'],
  'How confidently the project can be delivered on time and budget without disturbing production. This runs the opposite way to Operational Risk Reduction: 5 means the project is easy and safe to deliver.',
  ['Simple to deliver. Stable scope, qualified suppliers, no long outage and low disruption to production.',
   'Manageable with normal project discipline. Some complexity, but nothing that threatens cost or schedule.',
   'Real challenges that need active management, such as a tight outage window, a new supplier or interfaces to other systems.',
   'Significant delivery risk that needs contingency, a risk register and close senior oversight.',
   'Very likely to overrun on cost or schedule, or to disrupt production. Scope may be unclear or unstable.']),
]
N=len(CRIT)  # 8 criteria in columns C..J
COLS='CDEFGHIJ'
RANKS=5

wb=Workbook()
# ---------------- Scoring ----------------
ws=wb.active; ws.title='Scoring'; ws.sheet_view.showGridLines=False
for col,w in {'A':3,'B':22,'C':13,'D':14,'E':15,'F':13,'G':14,'H':13,'I':13,'J':13,'K':14,'L':10}.items(): ws.column_dimensions[col].width=w
ws.merge_cells('B1:L1'); ws['B1']='Pugh Matrix \u2014 Project Prioritisation'; ws['B1'].font=F(14,True,'FFFFFF'); ws['B1'].fill=fill(NAVY); ws['B1'].alignment=LEF
ws.merge_cells('B2:L2'); ws['B2']='Score each project 1\u20135 per criterion (see the Rubric sheet). Change the weights in the orange row if your team agrees different ones. Weighted Score and Rank update automatically.'
ws['B2'].font=F(9,False,GREY); ws['B2'].alignment=LEF
ws['B4']='Relative Importance \u2192'; ws['B4'].font=F(10,True); ws['B4'].alignment=LEF
for i,c in enumerate(CRIT):
    cell=ws[COLS[i]+'4']; cell.value=c[2]; cell.font=F(10,True,'FFFFFF'); cell.fill=fill(ORG); cell.alignment=CEN; cell.border=box
ws['K4']='=SUM(C4:J4)'; ws['K4'].font=F(10,True,'FFFFFF'); ws['K4'].fill=fill(ORG); ws['K4'].alignment=CEN; ws['K4'].border=box
ws['L4']='=IF(K4=100,"OK","Not 100")'; ws['L4'].font=F(9,True,GREY); ws['L4'].alignment=CEN
heads=['Project']+[c[0] for c in CRIT]+['Weighted Score','Rank']
for i,h in enumerate(heads):
    cell=ws.cell(row=5,column=2+i,value=h); cell.font=F(10,True,'FFFFFF'); cell.fill=fill(NAVY); cell.alignment=CEN; cell.border=box
ws['D5'].comment=Comment('Score 5 = the project removes a critical operational risk. A higher score means a bigger risk removed.','Template')
ws['J5'].comment=Comment('Score 5 = VERY LOW execution risk (easy and safe to deliver). This is the opposite direction to Operational Risk Reduction.','Template')
R0,R1=6,15
for r in range(R0,R1+1):
    ws.row_dimensions[r].height=33
    ws.cell(row=r,column=2,value='Project %d'%(r-R0+1)).alignment=LEF; ws.cell(row=r,column=2).font=F(10); ws.cell(row=r,column=2).border=box
    for i in range(N):
        c=ws[COLS[i]+str(r)]; c.alignment=CEN; c.font=F(10); c.border=box
    ws['K%d'%r]='=IF(COUNT(C%d:J%d)=0,"",SUMPRODUCT(C%d:J%d,$C$4:$J$4))'%(r,r,r,r)
    ws['L%d'%r]='=IF(K%d="","",RANK(K%d,$K$%d:$K$%d))'%(r,r,R0,R1)
    for col in 'KL':
        c=ws['%s%d'%(col,r)]; c.font=F(10,True); c.alignment=CEN; c.border=box
ws.row_dimensions[1].height=25.5; ws.row_dimensions[2].height=27; ws.row_dimensions[4].height=25.5; ws.row_dimensions[5].height=66
dv=DataValidation(type='whole',operator='between',formula1='1',formula2='5',allow_blank=True,showErrorMessage=True,errorTitle='Score',error='Enter a whole number from 1 to 5.')
ws.add_data_validation(dv); dv.add('C%d:J%d'%(R0,R1))
dw=DataValidation(type='decimal',operator='between',formula1='0',formula2='100',allow_blank=False,showErrorMessage=True,error='Enter a weight from 0 to 100.')
ws.add_data_validation(dw); dw.add('C4:J4')
ws.conditional_formatting.add('L%d:L%d'%(R0,R1),FormulaRule(formula=['L%d=1'%R0],fill=fill('C6EFCE'),font=Font(name='Arial',bold=True,color='006100')))
ws.conditional_formatting.add('L4',FormulaRule(formula=['$K$4<>100'],fill=fill('FFC7CE'),font=Font(name='Arial',bold=True,color='9C0006')))
ws.conditional_formatting.add('C%d:J%d'%(R0,R1),FormulaRule(formula=['C%d=1'%R0],fill=fill('FDE9E7')))
ws.conditional_formatting.add('C%d:J%d'%(R0,R1),FormulaRule(formula=['C%d=5'%R0],fill=fill('E6F4EA')))
ws.merge_cells('B17:L17'); ws['B17']='Weighted Score = sum of (criterion score \u00d7 weight). With weights that total 100 and all eight criteria scored it runs from 100 to 500. Higher means higher priority. Projects with the same score share a rank. A project with an empty score is still ranked, so complete every score before reading the rank. A score is a judgement: write the evidence for it somewhere the next reviewer can find it.'
ws['B17'].font=F(8,False,GREY); ws['B17'].alignment=LEF; ws.row_dimensions[17].height=33
ws.page_setup.orientation='landscape'; ws.page_setup.fitToWidth=1; ws.page_setup.fitToHeight=1; ws.sheet_properties.pageSetUpPr.fitToPage=True; ws.print_area='B1:L17'
ws.freeze_panes='C6'

# ---------------- Rubric ----------------
rb=wb.create_sheet('Rubric'); rb.sheet_view.showGridLines=False
for col,w in {'A':2,'B':38,'C':22,'D':22,'E':22,'F':22,'G':22}.items(): rb.column_dimensions[col].width=w
rb.merge_cells('B1:G1'); rb['B1']='Pugh Matrix \u2014 Scoring Rubric'; rb['B1'].font=F(14,True,'FFFFFF'); rb['B1'].fill=fill(NAVY); rb['B1'].alignment=LEF; rb.row_dimensions[1].height=27.75
rb.merge_cells('B2:G2'); rb['B2']='Score each criterion 1\u20135 using the thresholds below. Support every score with data or a documented source. Percentage gains are measured against a documented current baseline.'
rb['B2'].font=F(9,False,GREY); rb['B2'].alignment=LEF; rb.row_dimensions[2].height=27.75
for i,h in enumerate(['Criteria','Score 5','Score 4','Score 3','Score 2','Score 1']):
    c=rb.cell(row=3,column=2+i,value=h); c.font=F(9,True,'FFFFFF'); c.fill=fill(NAVY if i==0 else ORG); c.alignment=CEN; c.border=box
rb.row_dimensions[3].height=19.5
for k,c in enumerate(CRIT):
    r=4+k; rb.row_dimensions[r].height=40
    cells=[c[1]]+c[4]
    for i,v in enumerate(cells):
        x=rb.cell(row=r,column=2+i,value=v); x.font=F(9,i==0); x.alignment=LEF if i==0 else CEN; x.border=box
        x.fill=fill(BAND1 if k%2==0 else BAND2)
rb.merge_cells('B12:G12'); rb['B12']=('IMPORTANT: Operational Risk Reduction and Project Execution Risk run in opposite directions by design. Operational Risk Reduction scores 5 when the risk that exists today is critical. '
  'Project Execution Risk scores 5 when the project itself is easy and safe to deliver. Quality Improvement scores internal yield losses only; what the customer receives is scored under Customer Impact.')
rb['B12'].font=F(9,True,'C00000'); rb['B12'].alignment=LEF; rb.row_dimensions[12].height=54.75
rb.merge_cells('B14:G14'); rb['B14']='Criterion Weights'; rb['B14'].font=F(10,True,'FFFFFF'); rb['B14'].fill=fill(NAVY); rb['B14'].alignment=LEF; rb.row_dimensions[14].height=19.5
for i,h in enumerate(['Criterion','Weight','Rationale']):
    c=rb.cell(row=15,column=2+i,value=h); c.font=F(9,True,'FFFFFF'); c.fill=fill(ORG); c.alignment=CEN if i<2 else LEF; c.border=box
rb.merge_cells('D15:G15')
for k,c in enumerate(CRIT):
    r=16+k; rb.row_dimensions[r].height=30
    a=rb.cell(row=r,column=2,value=c[0]); a.font=F(9); a.alignment=LEF; a.border=box
    w=rb.cell(row=r,column=3,value='=Scoring!%s4/100'%COLS[k]); w.number_format='0%'; w.font=F(9,True); w.alignment=CEN; w.border=box
    d=rb.cell(row=r,column=4,value=c[3]); d.font=F(9,False,GREY); d.alignment=LEF; rb.merge_cells(start_row=r,start_column=4,end_row=r,end_column=7)
rb.cell(row=24,column=2,value='TOTAL').font=F(9,True); t=rb.cell(row=24,column=3,value='=Scoring!K4/100'); t.number_format='0%'; t.font=F(9,True); t.alignment=CEN
rb['D24']='=IF(Scoring!K4=100,"","Weights on the Scoring sheet do not add up to 100.")'; rb['D24'].font=F(9,True,'C00000')
rb.page_setup.orientation='landscape'; rb.page_setup.fitToWidth=1; rb.page_setup.fitToHeight=0; rb.sheet_properties.pageSetUpPr.fitToPage=True

# ---------------- Detailed Definitions ----------------
dd=wb.create_sheet('Detailed Definitions'); dd.sheet_view.showGridLines=False
for col,w in {'A':2,'B':32,'C':10,'D':30,'E':100}.items(): dd.column_dimensions[col].width=w
dd.merge_cells('B1:E1'); dd['B1']='Pugh Matrix \u2014 Detailed Definitions'; dd['B1'].font=F(14,True,'FFFFFF'); dd['B1'].fill=fill(NAVY); dd['B1'].alignment=LEF; dd.row_dimensions[1].height=27.75
dd.merge_cells('B2:E2'); dd['B2']='Use this sheet in scoring sessions. Score from documented evidence, not intention or general importance. A percentage gain only counts against a documented baseline.'
dd['B2'].font=F(9,False,GREY); dd['B2'].alignment=LEF; dd.row_dimensions[2].height=27.75
r=4
for c in CRIT:
    dd.merge_cells(start_row=r,start_column=2,end_row=r,end_column=5); x=dd.cell(row=r,column=2,value=c[0].upper()); x.font=F(10,True,'FFFFFF'); x.fill=fill(NAVY); x.alignment=LEF; dd.row_dimensions[r].height=19.5; r+=1
    dd.merge_cells(start_row=r,start_column=2,end_row=r,end_column=5); x=dd.cell(row=r,column=2,value='WHAT THIS MEASURES:'); x.font=F(10,True,'FFFFFF'); x.fill=fill(ORG); x.alignment=LEF; r+=1
    dd.merge_cells(start_row=r,start_column=2,end_row=r,end_column=5); x=dd.cell(row=r,column=2,value=c[5]); x.font=F(10); x.alignment=TOP; dd.row_dimensions[r].height=45; r+=1
    for i,h in enumerate(['Score','Rating','Definition']):
        x=dd.cell(row=r,column=3+i,value=h); x.font=F(10,True,'FFFFFF'); x.fill=fill(ORG); x.alignment=CEN; x.border=box
    r+=1
    for j in range(5):
        sc=5-j
        for i,v in enumerate([sc,c[4][j],c[6][j]]):
            x=dd.cell(row=r,column=3+i,value=v); x.font=F(10,i<2); x.alignment=CEN if i<2 else LEF; x.border=box; x.fill=fill(BAND1 if j%2==0 else BAND2)
        dd.row_dimensions[r].height=32; r+=1
    r+=1
dd.page_setup.orientation='landscape'; dd.page_setup.fitToWidth=1; dd.page_setup.fitToHeight=0; dd.sheet_properties.pageSetUpPr.fitToPage=True

wb.properties.creator='Praise Koobee'; wb.properties.lastModifiedBy='Praise Koobee'; wb.properties.title='Pugh Matrix'
wb.save(sys.argv[1])
