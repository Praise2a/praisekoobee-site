"""Builds the 5S Audit Workbook (xlsx). Usage: python3 -I make_workbook.py <out.xlsx>
Questions and the 0-4 scale match the 25-question audit tool in Lean Sensei 03 (5S and Visual Management)."""
import sys
from openpyxl import Workbook
from openpyxl.styles import Font, PatternFill, Alignment, Border, Side, Protection
from openpyxl.worksheet.datavalidation import DataValidation
from openpyxl.formatting.rule import CellIsRule, FormulaRule
from openpyxl.chart import BarChart, LineChart, Reference
from openpyxl.utils import get_column_letter

AUDIT=[
 ['Sort',['Only items needed for the work are in the area. (Evidence: walk the area, look for unneeded items, count red tags.)','Unneeded items have been identified using a red-tag process with a holding area.','Rarely used items are stored outside the immediate work area.','Disposal decisions follow the approved procedure and are recorded, with the owner\'s approval.','Supplies and materials in the area are limited to a stated maximum.']],
 ['Set in Order',['Every tool, material and container has a defined location.','Locations are near the point of use in proportion to how often the item is used.','Items are labelled and locations are marked so that a missing item is obvious.','Walkways, exits and safety equipment are clear and marked.','Heavy, sharp and flammable items are stored as the safety rules require.']],
 ['Shine',['Equipment and the area are clean to the written standard.','Operators clean the equipment and use cleaning to look for abnormalities.','Leaks, damage, loose parts and contamination are reported and followed up.','Sources of dirt are being traced and removed, not only cleaned.','Cleaning materials and tools are kept ready where they are used.']],
 ['Standardize',['A written or visual 5S standard exists for the area and is posted.','The standard says what normal looks like: photos, drawings or limits.','Cleaning and inspection routines have an owner, a frequency and a checklist.','Visual controls follow a common site standard for colours and signs.','The standard has a revision date and an owner, and was updated after a change.']],
 ['Sustain',['Audits are done on schedule by trained people.','Audit findings have an owner and a target date, and are tracked to closure.','Leaders walk the area on a routine and ask about standards.','Operators take part in setting and improving the standards.','Scores and trends are visible, and low scores lead to action rather than blame.']],
]
LEVELS=['0  No evidence of implementation','1  Major deficiencies','2  Partial implementation','3  Mostly implemented','4  Fully implemented and sustained']

NAVY='1F2A36'; GOLD='C9A961'; PALE='F4EFE6'; INPUT='FFF8DC'; GREY='D9D5CC'
thin=Side(style='thin',color='B8B2A7'); box=Border(left=thin,right=thin,top=thin,bottom=thin)
H=Font(name='Calibri',bold=True,color='FFFFFF',size=11); HF=PatternFill('solid',fgColor=NAVY)
IN=PatternFill('solid',fgColor=INPUT); PF=PatternFill('solid',fgColor=PALE)
wrap=Alignment(wrap_text=True,vertical='top'); ctr=Alignment(horizontal='center',vertical='center',wrap_text=True)
def hdr(ws,row,vals,col=1):
    for i,v in enumerate(vals):
        c=ws.cell(row=row,column=col+i,value=v); c.font=H; c.fill=HF; c.alignment=ctr; c.border=box
def title(ws,text,sub):
    ws['A1']=text; ws['A1'].font=Font(name='Calibri',bold=True,size=16,color=NAVY)
    ws['A2']=sub; ws['A2'].font=Font(italic=True,color='6B665E')

wb=Workbook()
# ---- Read Me
r=wb.active; r.title='Read Me'
title(r,'5S Audit Workbook','Template from praisekoobee.com. Blank, ready to use. Cells with a pale yellow fill are for you to fill in.')
lines=[
('What it is','A 25-question audit of one work area: five questions for each of Sort, Set in Order, Shine, Standardize and Sustain. Each question is scored 0 to 4 on the evidence you see in the area. It matches the 5S audit tool in the Lean Sensei course "5S and Visual Management" (praisekoobee.com/lean-sensei/5s-visual-management/), so you can practise there first.'),
('Sheets','Audit: enter the area, auditor, date and one score per question.\nSummary: scores by pillar and overall, the weakest pillar, a completeness check and a chart. Nothing to type here.\nActions: log every finding with an owner, a target date and a status.\nHistory: paste one result row per audit to see the trend.'),
('How to score','Score what you can see or verify, not what people tell you. Use the level text in column G as the guide:\n0 No evidence of implementation\n1 Major deficiencies\n2 Partial implementation\n3 Mostly implemented\n4 Fully implemented and sustained\nWrite the evidence (what you saw, where) in column F. A score with no evidence is an opinion.'),
('Not applicable','If a question truly does not apply to the area, choose Yes in column E and write the reason in column F. The question is then left out of both the points and the maximum. An N/A without a reason is flagged on the Summary sheet.'),
('How the score is worked out','Pillar score = points earned / (4 x number of applicable questions in the pillar). Overall score = total points / (4 x total applicable questions). Unanswered questions are not counted until you answer them, and the Summary shows how many are still open.'),
('Findings','Any question scored 2 or lower is highlighted on the Audit sheet. Put each one on the Actions sheet with an action, an owner and a target date. The Actions sheet flags overdue items.'),
('History','After each audit, copy the "Row to paste into History" on the Summary sheet and use Paste Special, Values only, into the next empty row of the History sheet.'),
('Limits','The pass level and the 0 to 4 wording are working conventions, not a standard. Agree with your site what score counts as acceptable before the first audit and keep the same auditors or calibrate them against each other: two people scoring the same area often differ by a full point on the Sustain questions. Scores describe the evidence you recorded; they do not show compliance with any standard or regulation.'),
('Edit freely','The sheets are not locked. Add rows to Actions and History by copying the last row. If you add or delete questions on the Audit sheet, update the ranges on the Summary sheet.'),
]
r.column_dimensions['A'].width=26; r.column_dimensions['B'].width=110
for i,(k,v) in enumerate(lines):
    row=4+i; a=r.cell(row=row,column=1,value=k); a.font=Font(bold=True,color=NAVY); a.alignment=wrap
    b=r.cell(row=row,column=2,value=v); b.alignment=wrap
    r.row_dimensions[row].height=max(32,16*(v.count('\n')+1+len(v)//105))

# ---- Audit
a=wb.create_sheet('Audit'); title(a,'5S Audit','Score each question 0 to 4 on the evidence you see. Pale yellow cells are yours to fill in.')
for i,(lab,ref) in enumerate([('Area audited','B4'),('Auditor','B5'),('Audit date','B6')]):
    a.cell(row=4+i,column=1,value=lab).font=Font(bold=True)
    c=a[ref]; c.fill=IN; c.border=box
a.merge_cells('B4:D4'); a.merge_cells('B5:D5'); a.merge_cells('B6:D6')
a['B6'].number_format='yyyy-mm-dd'
for c in ('B4','B5','B6'): a[c].border=box
HR=8
hdr(a,HR,['Q','Pillar','Question','Score (0 to 4)','Not applicable?','Evidence seen, or reason if N/A','Level'])
row=HR+1; first=row
for ci,(pil,qs) in enumerate(AUDIT):
    for qi,q in enumerate(qs):
        n=ci*5+qi+1
        a.cell(row=row,column=1,value=n).alignment=ctr
        a.cell(row=row,column=2,value=pil).alignment=Alignment(vertical='top')
        a.cell(row=row,column=3,value=q).alignment=wrap
        for col in (4,5,6): a.cell(row=row,column=col).fill=IN
        a.cell(row=row,column=4).alignment=ctr; a.cell(row=row,column=5).alignment=ctr; a.cell(row=row,column=6).alignment=wrap
        a.cell(row=row,column=7,value=f'=IF(E{row}="Yes","Not applicable",IF(D{row}="","",INDEX({{"0  No evidence of implementation","1  Major deficiencies","2  Partial implementation","3  Mostly implemented","4  Fully implemented and sustained"}},D{row}+1)))').alignment=wrap
        for col in range(1,8): a.cell(row=row,column=col).border=box
        a.row_dimensions[row].height=48
        row+=1
last=row-1
for col,w in zip('ABCDEFG',[5,14,62,12,14,48,32]): a.column_dimensions[col].width=w
dv=DataValidation(type='whole',operator='between',formula1='0',formula2='4',allow_blank=True,showErrorMessage=True,errorTitle='Score',error='Enter a whole number from 0 to 4.')
dv.add(f'D{first}:D{last}'); a.add_data_validation(dv)
dn=DataValidation(type='list',formula1='"Yes"',allow_blank=True,showErrorMessage=True,errorTitle='Not applicable',error='Choose Yes, or leave blank.')
dn.add(f'E{first}:E{last}'); a.add_data_validation(dn)
dd=DataValidation(type='date',operator='greaterThan',formula1='36526',allow_blank=True,showErrorMessage=True,error='Enter a date.')
dd.add('B6'); a.add_data_validation(dd)
red=PatternFill('solid',bgColor='F8D0C8',fgColor='F8D0C8'); grn=PatternFill('solid',bgColor='D6EBD0',fgColor='D6EBD0'); gry=PatternFill('solid',bgColor=GREY,fgColor=GREY)
a.conditional_formatting.add(f'D{first}:D{last}',FormulaRule(formula=[f'AND($E{first}<>"Yes",ISNUMBER($D{first}),$D{first}<=2)'],fill=red))
a.conditional_formatting.add(f'D{first}:D{last}',FormulaRule(formula=[f'AND($E{first}<>"Yes",ISNUMBER($D{first}),$D{first}>=3)'],fill=grn))
a.conditional_formatting.add(f'A{first}:G{last}',FormulaRule(formula=[f'$E{first}="Yes"'],fill=gry))
a.freeze_panes=f'A{HR+1}'
a.page_setup.orientation='landscape'; a.page_setup.fitToWidth=1; a.page_setup.fitToHeight=0; a.sheet_properties.pageSetUpPr.fitToPage=True
a.print_title_rows=f'{HR}:{HR}'

# ---- Summary
s=wb.create_sheet('Summary'); title(s,'Summary','Calculated from the Audit sheet. Nothing to type here.')
rng=lambda col: f"Audit!${col}${first}:${col}${last}"
hdr(s,4,['Pillar','Points earned','Applicable maximum','Score','Questions scored 2 or lower'])
for i,(pil,_) in enumerate(AUDIT):
    r_=5+i
    s.cell(row=r_,column=1,value=pil)
    s.cell(row=r_,column=2,value=f'=SUMIFS({rng("D")},{rng("B")},$A{r_},{rng("E")},"<>Yes")')
    s.cell(row=r_,column=3,value=f'=4*COUNTIFS({rng("B")},$A{r_},{rng("E")},"<>Yes",{rng("D")},">=0")')
    s.cell(row=r_,column=4,value=f'=IF(C{r_}=0,"n/a",B{r_}/C{r_})'); s.cell(row=r_,column=4).number_format='0.0%'
    s.cell(row=r_,column=5,value=f'=COUNTIFS({rng("B")},$A{r_},{rng("E")},"<>Yes",{rng("D")},"<=2",{rng("D")},">=0")')
    for c in range(1,6): s.cell(row=r_,column=c).border=box
s.cell(row=10,column=1,value='Overall').font=Font(bold=True)
s['B10']='=SUM(B5:B9)'; s['C10']='=SUM(C5:C9)'; s['D10']='=IF(C10=0,"n/a",B10/C10)'; s['E10']='=SUM(E5:E9)'; s['D10'].number_format='0.0%'
for c in range(1,6): s.cell(row=10,column=c).border=box; s.cell(row=10,column=c).font=Font(bold=True); s.cell(row=10,column=c).fill=PF
s['A12']='Weakest pillar'; s['B12']='=IF(COUNT(D5:D9)=0,"",INDEX(A5:A9,MATCH(MIN(D5:D9),D5:D9,0)))'
s['A13']='Strongest pillar'; s['B13']='=IF(COUNT(D5:D9)=0,"",INDEX(A5:A9,MATCH(MAX(D5:D9),D5:D9,0)))'
s['A15']='Completeness check'; s['A15'].font=Font(bold=True,color=NAVY)
s['A16']='Questions not yet answered'; s['B16']=f'=COUNTIFS({rng("E")},"<>Yes",{rng("D")},"")'
s['A17']='N/A questions with no reason written'; s['B17']=f'=COUNTIFS({rng("E")},"Yes",{rng("F")},"")'
s['A18']='Status'; s['B18']='=IF(B16+B17=0,"Complete","Incomplete: finish the Audit sheet before you rely on these scores")'
s['A18'].font=Font(bold=True); s['B18'].font=Font(bold=True)
s.conditional_formatting.add('B18',FormulaRule(formula=['$B$16+$B$17>0'],font=Font(bold=True,color='B3261E')))
s['A20']='Row to paste into History (Paste Special, Values only)'; s['A20'].font=Font(bold=True,color=NAVY)
hdr(s,21,['Date','Area','Auditor','Sort','Set in Order','Shine','Standardize','Sustain','Overall'])
s['A22']='=IF(Audit!B6="","",Audit!B6)'; s['A22'].number_format='yyyy-mm-dd'
s['B22']='=Audit!B4'; s['C22']='=Audit!B5'
for i in range(5): s.cell(row=22,column=4+i,value=f'=D{5+i}')
s['I22']='=D10'
for c in range(4,10): s.cell(row=22,column=c).number_format='0.0%'
for c in range(1,10): s.cell(row=22,column=c).border=box
s.column_dimensions['A'].width=38
for col,w in zip('BCDEFGHI',[18,20,12,24,12,12,12,12]): s.column_dimensions[col].width=w
ch=BarChart(); ch.type='col'; ch.title='Score by pillar'; ch.style=10; ch.legend=None
ch.add_data(Reference(s,min_col=4,min_row=4,max_row=9),titles_from_data=True); ch.set_categories(Reference(s,min_col=1,min_row=5,max_row=9))
ch.y_axis.scaling.min=0; ch.y_axis.scaling.max=1; ch.y_axis.number_format='0%'; ch.y_axis.title='Score'; ch.height=7.5; ch.width=16
ch.y_axis.delete=False; ch.x_axis.delete=False
s.add_chart(ch,'G3')
s.page_setup.orientation='landscape'

# ---- Actions
x=wb.create_sheet('Actions'); title(x,'Findings and corrective actions','One row per finding. Every action needs an owner and a target date.')
hdr(x,4,['#','Audit date','Question no.','Finding (what you saw)','Corrective action','Owner','Target date','Status','Date closed','Flag'])
for i in range(40):
    r_=5+i; x.cell(row=r_,column=1,value=i+1).alignment=ctr
    for c in range(2,10): x.cell(row=r_,column=c).fill=IN
    x.cell(row=r_,column=10,value=f'=IF(AND(H{r_}<>"Closed",G{r_}<>"",ISNUMBER(G{r_}),G{r_}<TODAY()),"Overdue",IF(AND(E{r_}<>"",OR(F{r_}="",G{r_}="")),"Needs owner and date",""))')
    for c in range(1,11): x.cell(row=r_,column=c).border=box; 
    for c in (4,5): x.cell(row=r_,column=c).alignment=wrap
    for c in (2,7,9): x.cell(row=r_,column=c).number_format='yyyy-mm-dd'
dv1=DataValidation(type='list',formula1='"Open,In progress,Closed"',allow_blank=True); dv1.add('H5:H44'); x.add_data_validation(dv1)
dv2=DataValidation(type='whole',operator='between',formula1='1',formula2='25',allow_blank=True,showErrorMessage=True,error='Enter a question number from 1 to 25.'); dv2.add('C5:C44'); x.add_data_validation(dv2)
dv3=DataValidation(type='date',operator='greaterThan',formula1='36526',allow_blank=True,showErrorMessage=True,error='Enter a date, for example 2027-01-31.'); dv3.add('B5:B44'); dv3.add('G5:G44'); dv3.add('I5:I44'); x.add_data_validation(dv3)
x.conditional_formatting.add('J5:J44',FormulaRule(formula=['$J5="Overdue"'],font=Font(bold=True,color='B3261E')))
for col,w in zip('ABCDEFGHIJ',[5,12,10,40,40,16,13,13,13,20]): x.column_dimensions[col].width=w
x['L4']='Open findings'; x['M4']='=COUNTIFS(E5:E44,"<>",H5:H44,"<>Closed")'
x['L5']='Overdue'; x['M5']='=COUNTIF(J5:J44,"Overdue")'
x['L6']='Closed'; x['M6']='=COUNTIF(H5:H44,"Closed")'
for c in ('L4','L5','L6'): x[c].font=Font(bold=True)
x.column_dimensions['L'].width=16
x.freeze_panes='A5'; x.page_setup.orientation='landscape'; x.page_setup.fitToWidth=1; x.page_setup.fitToHeight=0; x.sheet_properties.pageSetUpPr.fitToPage=True

# ---- History
y=wb.create_sheet('History'); title(y,'Audit history','Paste one result row per audit from the Summary sheet (Paste Special, Values only), oldest first.')
hdr(y,4,['Date','Area','Auditor','Sort','Set in Order','Shine','Standardize','Sustain','Overall'])
for i in range(30):
    r_=5+i
    for c in range(1,10):
        cell=y.cell(row=r_,column=c); cell.fill=IN; cell.border=box
        if c>=4: cell.number_format='0.0%'
    y.cell(row=r_,column=1).number_format='yyyy-mm-dd'
for col,w in zip('ABCDEFGHI',[12,22,18,10,13,10,13,10,10]): y.column_dimensions[col].width=w
lc=LineChart(); lc.title='Score trend'; lc.style=12; lc.height=8; lc.width=18
lc.add_data(Reference(y,min_col=4,max_col=9,min_row=4,max_row=34),titles_from_data=True); lc.set_categories(Reference(y,min_col=1,min_row=5,max_row=34))
lc.y_axis.scaling.min=0; lc.y_axis.scaling.max=1; lc.y_axis.number_format='0%'; lc.y_axis.delete=False; lc.x_axis.delete=False; lc.x_axis.number_format='yyyy-mm-dd'
y.add_chart(lc,'K4')
y.freeze_panes='A5'

for w in (r,s,y):
    w.page_setup.orientation='landscape'; w.page_setup.fitToWidth=1; w.page_setup.fitToHeight=0; w.sheet_properties.pageSetUpPr.fitToPage=True
wb.active=1
wb.properties.title='5S Audit Workbook'; wb.properties.creator='Praise Koobee'
wb.save(sys.argv[1])
