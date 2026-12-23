"""A3 Problem-Solving Report template (xlsx), one landscape sheet set for A3 paper. Usage: python3 -I make_a3.py <out.xlsx>
Sections follow the site glossary entry for A3 problem-solving: background, current condition, goal, root cause analysis,
countermeasures, implementation plan, follow-up."""
import sys
from openpyxl import Workbook
from openpyxl.styles import Font, PatternFill, Alignment, Border, Side
from openpyxl.worksheet.datavalidation import DataValidation
from openpyxl.formatting.rule import FormulaRule
from openpyxl.chart import BarChart, LineChart, Reference

NAVY='1F2A36'; INPUT='FFF8DC'; PALE='F4EFE6'; MUT='6B665E'
thin=Side(style='thin',color='8F897E'); box=Border(left=thin,right=thin,top=thin,bottom=thin)
H=Font(name='Calibri',bold=True,color='FFFFFF',size=10); HF=PatternFill('solid',fgColor=NAVY); IN=PatternFill('solid',fgColor=INPUT)
ctr=Alignment(horizontal='center',vertical='center',wrap_text=True); top=Alignment(wrap_text=True,vertical='top'); mid=Alignment(wrap_text=True,vertical='center')

wb=Workbook()
r=wb.active; r.title='Read Me'
r['A1']='A3 Problem-Solving Report'; r['A1'].font=Font(bold=True,size=16,color=NAVY)
r['A2']='Template from praisekoobee.com. Blank and ready to use. Pale yellow cells are for you to fill in.'; r['A2'].font=Font(italic=True,color=MUT)
lines=[
('What it is','A one-sheet problem-solving report in the A3 style: background, current condition, goal, root cause analysis, countermeasures, implementation plan and follow-up, read from top left to bottom right. It follows the PDCA logic: the left side is mostly Plan, the right side carries Plan, Do, Check and Act.'),
('Sheets','A3 Report: the sheet itself, set up to print on one landscape A3 page (it also prints on A4 or Letter at a smaller scale).\nPareto: a small helper that turns counts of problem causes or defect types into a bar chart with a cumulative percentage for the current-condition section.'),
('How to use it','1. Go and see the problem where it happens, and talk to the people who do the work, before you write anything.\n2. Fill in the sections in order. The goal and the root cause both depend on facts you collected, not on opinions.\n3. Take the draft to your mentor or coach and expect questions. Write them in the notes box at the bottom, and revise the sheet.\n4. Do not move to countermeasures until the root cause has been checked (the verification box in section 4).\n5. Come back to section 7 after the countermeasures have run long enough to see the result.'),
('Keep it short','The sheet is a tool for a conversation, not a form to complete at a desk. If a box does not fit what you have to say, that usually means the problem is not yet narrow enough. Cut the problem down first.'),
('Pareto sheet','Enter causes or defect types and their counts, then sort the rows from largest to smallest (Data, Sort). The bar chart and the cumulative percentage column update themselves. Paste the chart into section 2 of the report. Look for the few causes that together account for most of the count.'),
('Limits','The seven-section layout is the common one, and teams vary it. Change the headings if your site uses another version, but keep the logic: facts, then goal, then cause, then action, then check. The sheets are not locked. The tables have room for 3 to 6 rows each, so add rows by copying the last row, if you need them, only after you have checked the whole sheet still prints on one page.'),
]
r.column_dimensions['A'].width=22; r.column_dimensions['B'].width=110
for i,(k,v) in enumerate(lines):
    row=4+i; r.cell(row=row,column=1,value=k).font=Font(bold=True,color=NAVY); r.cell(row=row,column=1).alignment=Alignment(vertical='top')
    c=r.cell(row=row,column=2,value=v); c.alignment=top; r.row_dimensions[row].height=max(32,15.5*(v.count('\n')+1+len(v)//100))
r.page_setup.orientation='landscape'; r.page_setup.fitToWidth=1; r.page_setup.fitToHeight=0; r.sheet_properties.pageSetUpPr.fitToPage=True

a=wb.create_sheet('A3 Report')
for col,w in zip('ABCDEFGHIJKLM',[6,32,20,20,20,24,2,6,34,24,24,20,20]): a.column_dimensions[col].width=w
a['A1']='A3 Problem-Solving Report'; a['A1'].font=Font(bold=True,size=22,color=NAVY); a.merge_cells('A1:M1'); a['A1'].alignment=Alignment(horizontal='center')
def label(r0,c0,c1,t,r1=None):
    r1=r1 or r0; a.merge_cells(start_row=r0,start_column=c0,end_row=r1,end_column=c1); c=a.cell(row=r0,column=c0,value=t); c.font=Font(bold=True); c.alignment=mid
    for rr in range(r0,r1+1):
        for cc in range(c0,c1+1): a.cell(row=rr,column=cc).border=box
def inp(r0,c0,c1,r1=None,fmt=None,al=None):
    r1=r1 or r0; a.merge_cells(start_row=r0,start_column=c0,end_row=r1,end_column=c1)
    for rr in range(r0,r1+1):
        for cc in range(c0,c1+1): a.cell(row=rr,column=cc).border=box; a.cell(row=rr,column=cc).fill=IN
    c=a.cell(row=r0,column=c0); c.alignment=al or top
    if fmt: c.number_format=fmt
    return c
def band(r0,c0,c1,t):
    a.merge_cells(start_row=r0,start_column=c0,end_row=r0,end_column=c1); c=a.cell(row=r0,column=c0,value=t); c.font=Font(bold=True,color='FFFFFF',size=12); c.fill=HF; c.alignment=Alignment(vertical='center',indent=1); a.row_dimensions[r0].height=22
    for cc in range(c0,c1+1): a.cell(row=r0,column=cc).fill=HF
def prompt(r0,c0,c1,t):
    a.merge_cells(start_row=r0,start_column=c0,end_row=r0,end_column=c1); c=a.cell(row=r0,column=c0,value=t); c.font=Font(italic=True,size=9,color=MUT); c.alignment=mid; a.row_dimensions[r0].height=26
def thead(r0,spans):
    for (c0,c1,t) in spans:
        if c1>c0: a.merge_cells(start_row=r0,start_column=c0,end_row=r0,end_column=c1)
        c=a.cell(row=r0,column=c0,value=t); c.font=H; c.alignment=ctr
        for cc in range(c0,c1+1): a.cell(row=r0,column=cc).fill=HF; a.cell(row=r0,column=cc).border=box
    a.row_dimensions[r0].height=28
def trows(r0,n,spans,fmts=None):
    for i in range(n):
        for k,(c0,c1) in enumerate(spans):
            inp(r0+i,c0,c1,al=mid if (c1-c0)==0 else top,fmt=(fmts or {}).get(k))
        a.row_dimensions[r0+i].height=24
# header fields
label(3,1,2,'Problem / theme'); inp(3,3,6,al=mid); label(3,8,9,'Owner'); inp(3,10,13,al=mid)
label(4,1,2,'Date'); inp(4,3,4,fmt='yyyy-mm-dd',al=mid); label(4,5,5,'Status'); inp(4,6,6,al=mid); label(4,8,9,'Mentor'); inp(4,10,13,al=mid)
dv=DataValidation(type='list',formula1='"Draft,With mentor,Agreed,Following up,Closed"',allow_blank=True); dv.add('F4'); a.add_data_validation(dv)
# ---- left
band(6,1,6,'1   Background'); prompt(7,1,6,'Why does this problem matter, and to whom? Tie it to a business need: safety, quality, cost, delivery or people.'); inp(8,1,6,12)
band(14,1,6,'2   Current condition'); prompt(15,1,6,'What is happening now? Facts and data from the gemba: where, when, how often, how big. No causes and no solutions yet.')
thead(16,[(1,2,'Measure'),(3,3,'Unit'),(4,4,'Baseline'),(5,5,'Period'),(6,6,'Source')]); trows(17,4,[(1,2),(3,3),(4,4),(5,5),(6,6)])
a.merge_cells('A21:F27'); a['A21']='Chart, photo, sketch or process map of the current condition (paste here, or use the Pareto sheet)'; a['A21'].font=Font(italic=True,size=9,color=MUT); a['A21'].alignment=Alignment(horizontal='center',vertical='center',wrap_text=True)
for rr in range(21,28):
    for cc in range(1,7): a.cell(row=rr,column=cc).border=box; a.cell(row=rr,column=cc).fill=IN
band(29,1,6,'3   Goal'); prompt(30,1,6,'What result do you want, how much, and by when? State it in the same measure as the current condition.')
thead(31,[(1,2,'Measure'),(3,3,'Now'),(4,4,'Target'),(5,5,'By when'),(6,6,'Gap')]); trows(32,3,[(1,2),(3,3),(4,4),(5,5),(6,6)],{3:'yyyy-mm-dd'})
for i in range(3):
    rr=32+i; a.cell(row=rr,column=6).value=f'=IF(AND(ISNUMBER(C{rr}),ISNUMBER(D{rr})),D{rr}-C{rr},"")'; a.cell(row=rr,column=6).fill=PatternFill('solid',fgColor=PALE)
label(35,1,6,'Goal statement (one sentence)'); inp(36,1,6,37)
# ---- right
band(6,8,13,'4   Root cause analysis'); prompt(7,8,13,'Ask why until you reach a cause you can act on. Each answer needs evidence you have seen, not a guess.')
thead(8,[(8,8,'#'),(9,11,'Why? Answer'),(12,13,'Evidence (what you saw or measured)')])
for i in range(5):
    rr=9+i; c=a.cell(row=rr,column=8,value=i+1); c.alignment=ctr; c.border=box
    inp(rr,9,11,al=mid); inp(rr,12,13,al=mid); a.row_dimensions[rr].height=26
label(14,8,9,'Root cause',15); inp(14,10,13,15); label(16,8,9,'How was it verified?',17); inp(16,10,13,17)
band(19,8,13,'5   Countermeasures'); prompt(20,8,13,'What will remove the root cause? Each countermeasure should point to a cause above, with an expected effect you can measure.')
thead(21,[(8,8,'#'),(9,10,'Countermeasure'),(11,11,'Cause addressed'),(12,12,'Expected effect'),(13,13,'Owner')])
trows(22,5,[(9,10),(11,11),(12,12),(13,13)])
for i in range(5): c=a.cell(row=22+i,column=8,value=i+1); c.alignment=ctr; c.border=box
band(28,8,13,'6   Implementation plan')
thead(29,[(8,8,'#'),(9,10,'Action'),(11,11,'Owner'),(12,12,'Due date'),(13,13,'Status')])
trows(30,6,[(9,10),(11,11),(12,12),(13,13)],{2:'yyyy-mm-dd'})
for i in range(6): c=a.cell(row=30+i,column=8,value=i+1); c.alignment=ctr; c.border=box
dv2=DataValidation(type='list',formula1='"Not started,In progress,Done,Late"',allow_blank=True); dv2.add('M30:M35'); a.add_data_validation(dv2)
dv3=DataValidation(type='date',operator='greaterThan',formula1='36526',allow_blank=True,showErrorMessage=True,error='Enter a date, for example 2027-01-31.'); dv3.add('L30:L35'); dv3.add('C4'); dv3.add('E32:E34'); a.add_data_validation(dv3)
a.conditional_formatting.add('L30:L35',FormulaRule(formula=['AND(ISNUMBER($L30),$L30<TODAY(),$M30<>"Done")'],font=Font(bold=True,color='B3261E')))
band(37,8,13,'7   Follow-up'); 
thead(38,[(8,9,'Measure'),(10,10,'Goal'),(11,11,'Actual'),(12,12,'Date'),(13,13,'Goal met?')])
trows(39,3,[(8,9),(10,10),(11,11),(12,12),(13,13)],{3:'yyyy-mm-dd'})
dv4=DataValidation(type='list',formula1='"Yes,Partly,No"',allow_blank=True); dv4.add('M39:M41'); a.add_data_validation(dv4)
label(42,8,13,'What we learned, what we standardized, and what comes next'); inp(43,8,13,46)
# bottom, full width
band(48,1,13,"Mentor's questions and notes"); inp(49,1,13,53)
for rr in list(range(8,13))+[36,37,43,44,45,46]+list(range(49,54)): 
    if a.row_dimensions[rr].height is None: a.row_dimensions[rr].height=20
a.print_area='A1:M53'
a.page_setup.orientation='landscape'; a.page_setup.paperSize=8; a.page_setup.fitToWidth=1; a.page_setup.fitToHeight=1; a.sheet_properties.pageSetUpPr.fitToPage=True
a.page_margins.left=a.page_margins.right=0.4; a.page_margins.top=a.page_margins.bottom=0.4; a.print_options.horizontalCentered=True

# Pareto helper
p=wb.create_sheet('Pareto'); p['A1']='Pareto helper'; p['A1'].font=Font(bold=True,size=16,color=NAVY)
p['A2']='Enter causes or defect types and counts, then sort rows 5 to 14 from largest to smallest (Data, Sort). Cumulative % is worked out for you.'; p['A2'].font=Font(italic=True,color=MUT)
for i,t in enumerate(['Cause or defect type','Count','Cumulative %']):
    c=p.cell(row=4,column=1+i,value=t); c.font=H; c.fill=HF; c.alignment=ctr; c.border=box
for i in range(10):
    rr=5+i; p.cell(row=rr,column=1).fill=IN; p.cell(row=rr,column=2).fill=IN
    p.cell(row=rr,column=3,value=f'=IF(OR(B{rr}="",SUM($B$5:$B$14)=0),"",SUM($B$5:B{rr})/SUM($B$5:$B$14))').number_format='0%'
    for c in range(1,4): p.cell(row=rr,column=c).border=box
p['A15']='Total'; p['B15']='=SUM(B5:B14)'; p['A15'].font=Font(bold=True); p['B15'].font=Font(bold=True)
p.column_dimensions['A'].width=34; p.column_dimensions['B'].width=10; p.column_dimensions['C'].width=14
bc=BarChart(); bc.type='col'; bc.title='Count by cause (sorted largest first)'; bc.style=10; bc.height=8.5; bc.width=18; bc.legend=None
bc.add_data(Reference(p,min_col=2,min_row=4,max_row=14),titles_from_data=True); bc.set_categories(Reference(p,min_col=1,min_row=5,max_row=14))
bc.y_axis.title='Count'; bc.y_axis.delete=False; bc.x_axis.delete=False
p.add_chart(bc,'E4')
wb.active=1
wb.properties.title='A3 Problem-Solving Report'; wb.properties.creator='Praise Koobee'
wb.save(sys.argv[1])
