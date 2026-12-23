"""5S Audit Workbook (xlsx), one-page form layout, 0 to 5 scale. Usage: python3 -I make_5s.py <out.xlsx>  (run from library-src)"""
import sys,os
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from questions import AUDIT,SCALE
from openpyxl import Workbook
from openpyxl.styles import Font, PatternFill, Alignment, Border, Side
from openpyxl.worksheet.datavalidation import DataValidation
from openpyxl.formatting.rule import FormulaRule
from openpyxl.chart import RadarChart, LineChart, Reference

NAVY='1F2A36'; PALE='F4EFE6'; INPUT='FFF8DC'
thin=Side(style='thin',color='8F897E'); box=Border(left=thin,right=thin,top=thin,bottom=thin)
H=Font(name='Calibri',bold=True,color='FFFFFF',size=10); HF=PatternFill('solid',fgColor=NAVY)
IN=PatternFill('solid',fgColor=INPUT); PF=PatternFill('solid',fgColor=PALE)
wrap=Alignment(wrap_text=True,vertical='center'); ctr=Alignment(horizontal='center',vertical='center',wrap_text=True)
def hdr(ws,row,vals,col=1):
    for i,v in enumerate(vals):
        c=ws.cell(row=row,column=col+i,value=v); c.font=H; c.fill=HF; c.alignment=ctr; c.border=box
def title(ws,text,sub):
    ws['A1']=text; ws['A1'].font=Font(name='Calibri',bold=True,size=16,color=NAVY)
    ws['A2']=sub; ws['A2'].font=Font(italic=True,color='6B665E')
def fit(ws,land=True):
    ws.page_setup.orientation='landscape' if land else 'portrait'; ws.page_setup.fitToWidth=1; ws.page_setup.fitToHeight=0; ws.sheet_properties.pageSetUpPr.fitToPage=True

wb=Workbook()
# ---------------- Read Me
r=wb.active; r.title='Read Me'
title(r,'5S Audit Workbook','Template from praisekoobee.com. Blank and ready to use. Pale yellow cells are for you to fill in.')
lines=[
('What it is','A one-page 5S audit of a single work area: five check items for each of Sort, Set in Order, Shine, Standardize and Sustain, each scored 0 to 5 on what you can see. The sheet prints on one landscape page and can be filled in on screen or by hand.'),
('Sheets','5S Audit: the form. Fill in the area, dates and scores; the category table, totals and radar chart work themselves out.\nActions: a log for findings with an owner, a target date and a status.\nHistory: one row per audit, with a trend chart.'),
('The 0 to 5 scale','0 Nothing in place\n1 Started in places\n2 Partly done\n3 Done, not yet routine\n4 Done and routine, checked by the area team\n5 Done, routine, and checked by someone outside the team, with evidence\nThis scale is a working convention, not a standard. Note that the 5S audit tool in the Lean Sensei course uses 0 to 4: do not compare scores between the two.'),
('Scoring','Score what you can see, and write down where you saw it in the Evidence column. A score with no evidence is an opinion. Leave a question blank only if it truly does not apply, and say why in the Evidence column. Blank questions are left out of the averages, and the form shows how many of the 25 are scored.'),
('How the numbers work','Each block: subtotal = sum of its scores; average = subtotal / number of scored questions. Category table: score = block average (0 to 5). Total points = sum of all scores. 5S score = total points / (5 x number of scored questions), as a percentage. Previous score: type in the last audit\'s block averages and 5S score; % change is worked out for you.'),
('Findings','Scores of 2 or lower turn red. Log each one on the Actions sheet with an action, an owner and a target date. Overdue items are flagged.'),
('History','After each audit, copy the "Row for History" next to the form (columns M to U) and use Paste Special, Values only, into the next empty row of the History sheet.'),
('Limits','The scale wording and the red threshold are my working choices. Agree with your site what score is acceptable before the first audit, and audit one area together before auditors score separately: two people looking at the same area often differ by a point. Scores describe the evidence you recorded; they do not show compliance with any standard or regulation.'),
('Edit freely','Sheets are not locked. If you change the number of questions, update the ranges in the formulas.'),
]
r.column_dimensions['A'].width=24; r.column_dimensions['B'].width=110
for i,(k,v) in enumerate(lines):
    row=4+i; a=r.cell(row=row,column=1,value=k); a.font=Font(bold=True,color=NAVY); a.alignment=Alignment(wrap_text=True,vertical='top')
    b=r.cell(row=row,column=2,value=v); b.alignment=Alignment(wrap_text=True,vertical='top')
    r.row_dimensions[row].height=max(32,15.5*(v.count('\n')+1+len(v)//100))
fit(r)

# ---------------- 5S Audit (one page)
a=wb.create_sheet('5S Audit')
for col,wd in zip('ABCDEFGHIJK',[4,15,40,7,17,2,4,15,40,7,17]): a.column_dimensions[col].width=wd
a['A1']='5S Audit'; a['A1'].font=Font(name='Calibri',bold=True,size=20,color=NAVY); a.merge_cells('A1:K1'); a['A1'].alignment=Alignment(horizontal='center')
def field(lbl,r0,c0,c1,vcol0,vcol1):
    a.cell(row=r0,column=c0,value=lbl).font=Font(bold=True); a.merge_cells(start_row=r0,start_column=c0,end_row=r0,end_column=c1)
    a.merge_cells(start_row=r0,start_column=vcol0,end_row=r0,end_column=vcol1)
    for c in range(c0,vcol1+1): a.cell(row=r0,column=c).border=box
    a.cell(row=r0,column=vcol0).fill=IN
field('Area',3,1,2,3,3); field('Manager',4,1,2,3,3); field('Audit date',3,7,8,9,9); field('Auditor',4,7,8,9,9)
a['I3'].number_format='yyyy-mm-dd'
a['J3']='Scored'; a['J3'].font=Font(bold=True); a['J3'].alignment=ctr
a['K3']='=COUNT(D18:D24,D27:D33,D36:D42,J18:J24,J27:J33)&" of 25"'
a['K3'].alignment=ctr; a['J3'].border=box; a['K3'].border=box
a['J4']='Status'; a['J4'].font=Font(bold=True); a['J4'].alignment=ctr; a['J4'].border=box
a['K4']='=IF(COUNT(D18:D24,D27:D33,D36:D42,J18:J24,J27:J33)=25,"Complete","Incomplete")'; a['K4'].alignment=ctr; a['K4'].border=box
a['A5']='Scale (0 to 5): '+';  '.join(SCALE); a['A5'].font=Font(size=8,italic=True,color='6B665E'); a['A5'].alignment=Alignment(wrap_text=True,vertical='center'); a.merge_cells('A5:K5'); a.row_dimensions[5].height=24

# block positions: (pillar index, first header row, side)
POS={0:(15,'L'),1:(24,'L'),2:(33,'L'),3:(15,'R'),4:(24,'R')}
# hmm: left blocks Sort, Set in Order, Shine; right blocks Standardize, Sustain; grand total right bottom
SC={}   # pillar -> (subtotal cell, average cell, first score row, last score row, score col)
def block(pi,hr,side):
    pil,qs=AUDIT[pi]; c0=1 if side=='L' else 7
    col=lambda o: c0+o
    for o,t in enumerate([f'{pi+1}S',  'Check item','Question','Score','Evidence / note']):
        c=a.cell(row=hr,column=col(o),value=t if o else f'{pi+1}S  {pil}'); c.font=H; c.fill=HF; c.alignment=ctr; c.border=box
    a.cell(row=hr,column=col(0),value=f'{pi+1}S')
    a.cell(row=hr,column=col(1),value='Check item'); a.cell(row=hr,column=col(2),value=f'{pil.upper()}: question')
    for k,(lab,q) in enumerate(qs):
        r_=hr+1+k; n=pi*5+k+1
        a.cell(row=r_,column=col(0),value=n).alignment=ctr
        a.cell(row=r_,column=col(1),value=lab).alignment=wrap
        a.cell(row=r_,column=col(2),value=q).alignment=wrap
        sc=a.cell(row=r_,column=col(3)); sc.fill=IN; sc.alignment=ctr; sc.font=Font(bold=True,size=12)
        ev=a.cell(row=r_,column=col(4)); ev.fill=IN; ev.alignment=wrap; ev.font=Font(size=9)
        for o in range(5): a.cell(row=r_,column=col(o)).border=box
        a.row_dimensions[r_].height=31
    f=hr+1; l=hr+5; sr=hr+6; ar=hr+7
    sl=a.cell(row=sr,column=col(2),value='Subtotal'); sl.alignment=Alignment(horizontal='right'); sl.font=Font(bold=True)
    al=a.cell(row=ar,column=col(2),value=f'{pil} average'); al.alignment=Alignment(horizontal='right'); al.font=Font(bold=True)
    L=lambda o,r_: a.cell(row=r_,column=col(o)).coordinate
    a.cell(row=sr,column=col(3),value=f'=SUM({L(3,f)}:{L(3,l)})')
    a.cell(row=ar,column=col(3),value=f'=IF(COUNT({L(3,f)}:{L(3,l)})=0,"",SUM({L(3,f)}:{L(3,l)})/COUNT({L(3,f)}:{L(3,l)}))'); a.cell(row=ar,column=col(3)).number_format='0.0'
    for r_ in (sr,ar):
        a.cell(row=r_,column=col(3)).alignment=ctr; a.cell(row=r_,column=col(3)).font=Font(bold=True); a.cell(row=r_,column=col(3)).fill=PF
        for o in range(5): a.cell(row=r_,column=col(o)).border=box
    SC[pi]=(L(3,sr),L(3,ar),f,l,col(3))
for pi,(hr,side) in POS.items(): block(pi,hr,side)
# fix: score cells for left blocks rows: Sort 16-20, SetInOrder 25-29, Shine 34-38 ; right: Standardize 16-20, Sustain 25-29
# completeness formula must match
a['K3']='=COUNT(D16:D20,D25:D29,D34:D38,J16:J20,J25:J29)&" of 25"'
a['K4']='=IF(COUNT(D16:D20,D25:D29,D34:D38,J16:J20,J25:J29)=25,"Complete","Incomplete")'
a.conditional_formatting.add('K4',FormulaRule(formula=['$K$4="Incomplete"'],font=Font(bold=True,color='B3261E')))
red=PatternFill('solid',bgColor='F8D0C8',fgColor='F8D0C8'); grn=PatternFill('solid',bgColor='D6EBD0',fgColor='D6EBD0')
dv=DataValidation(type='whole',operator='between',formula1='0',formula2='5',allow_blank=True,showErrorMessage=True,errorTitle='Score',error='Enter a whole number from 0 to 5, or leave blank if not applicable.')
for pi,(sub,avg,f,l,cc) in SC.items():
    colL=a.cell(row=f,column=cc).column_letter; rng=f'{colL}{f}:{colL}{l}'; dv.add(rng)
    a.conditional_formatting.add(rng,FormulaRule(formula=[f'AND(ISNUMBER({colL}{f}),{colL}{f}<=2)'],fill=red))
    a.conditional_formatting.add(rng,FormulaRule(formula=[f'AND(ISNUMBER({colL}{f}),{colL}{f}>=4)'],fill=grn))
a.add_data_validation(dv)
dd=DataValidation(type='date',operator='greaterThan',formula1='36526',allow_blank=True,showErrorMessage=True,error='Enter a date.'); dd.add('I3'); a.add_data_validation(dd)

# category table rows 7-13 (cols A:E), radar G7:K13
hdr(a,7,['Category','','Score (average, 0 to 5)','Previous score','% change']); a.merge_cells('A7:B7')
a.row_dimensions[7].height=30
for i,(pil,_) in enumerate(AUDIT):
    r_=8+i; a.cell(row=r_,column=1,value=pil); a.merge_cells(start_row=r_,start_column=1,end_row=r_,end_column=2)
    a.cell(row=r_,column=3,value=f'={SC[i][1]}'); a.cell(row=r_,column=3).number_format='0.0'
    a.cell(row=r_,column=4).fill=IN; a.cell(row=r_,column=4).number_format='0.0'
    a.cell(row=r_,column=5,value=f'=IF(OR(C{r_}="",D{r_}="",D{r_}=0),"",(C{r_}-D{r_})/D{r_})'); a.cell(row=r_,column=5).number_format='0%'
    a.row_dimensions[r_].height=21
    for c in range(1,6): a.cell(row=r_,column=c).border=box
    for c in (3,4,5): a.cell(row=r_,column=c).alignment=ctr
SUBS='+'.join(SC[i][0] for i in range(5))
a['A13']='Total points'; a.merge_cells('A13:B13'); a['C13']=f'={SUBS}'
a['A14']='5S score (%)'; a.merge_cells('A14:B14')
CNT='COUNT(D16:D20,D25:D29,D34:D38,J16:J20,J25:J29)'
a['C14']=f'=IF({CNT}=0,"",C13/(5*{CNT}))'; a['C14'].number_format='0.0%'
a['D14'].fill=IN; a['D14'].number_format='0.0%'
a['E14']='=IF(OR(C14="",D14=""),"",(C14-D14)*100)'; a['E14'].number_format='+0.0" pts";-0.0" pts"'
for r_ in (13,14):
    a.row_dimensions[r_].height=21
    for c in range(1,6):
        a.cell(row=r_,column=c).border=box; a.cell(row=r_,column=c).font=Font(bold=True); a.cell(row=r_,column=c).fill=PF if c!=4 or r_==13 else IN
        a.cell(row=r_,column=c).alignment=ctr if c>2 else Alignment(vertical='center')
a['D13'].fill=PF
a['A12'].border=box
# grand total block (right bottom) rows 33-37
a['G33']='Grand total score'; a.merge_cells('G33:I33'); a['J33']='=C13'
a['G34']='Grand average'; a.merge_cells('G34:I34'); a['J34']=f'=IF({CNT}=0,"",C13/{CNT})'; a['J34'].number_format='0.0'
a['G35']='5S score'; a.merge_cells('G35:I35'); a['J35']='=C14'; a['J35'].number_format='0.0%'
for r_ in (33,34,35):
    for c in range(7,11): a.cell(row=r_,column=c).border=box; a.cell(row=r_,column=c).font=Font(bold=True)
    a.cell(row=r_,column=7).alignment=Alignment(horizontal='right'); a.cell(row=r_,column=10).alignment=ctr; a.cell(row=r_,column=10).fill=PF
a['G37']='Radar chart and Grand average use only scored questions. Blank questions are treated as not applicable.'; a['G37'].font=Font(size=8,italic=True,color='6B665E'); a['G37'].alignment=Alignment(wrap_text=True,vertical='top'); a.merge_cells('G37:K38')

# helper: chart data and History row, outside the print area (M:U)
a['M6']='Chart data (do not edit)'; a['M6'].font=Font(italic=True,color='8F897E')
for i,(pil,_) in enumerate(AUDIT):
    a.cell(row=7+i,column=13,value=pil); a.cell(row=7+i,column=14,value=f'=IF(C{8+i}="",0,C{8+i})')
a['M13']='Row for History (Paste Special, Values only)'; a['M13'].font=Font(bold=True,color=NAVY)
hdr(a,14,['Date','Area','Auditor','Sort','Set in Order','Shine','Standardize','Sustain','5S score'],col=13)
a['M15']='=IF(I3="","",I3)'; a['M15'].number_format='yyyy-mm-dd'; a['N15']='=C3'; a['O15']='=I4'
for i in range(5): a.cell(row=15,column=16+i,value=f'=C{8+i}').number_format='0.0'
a['U15']='=C14'; a['U15'].number_format='0.0%'
for c in range(13,22): a.column_dimensions[a.cell(row=1,column=c).column_letter].width=13
rc=RadarChart(); rc.type='filled'; rc.title=None; rc.style=26; rc.legend=None
rc.add_data(Reference(a,min_col=14,min_row=7,max_row=11),titles_from_data=False); rc.set_categories(Reference(a,min_col=13,min_row=7,max_row=11))
rc.y_axis.scaling.min=0; rc.y_axis.scaling.max=5; rc.y_axis.majorUnit=1; rc.y_axis.delete=False; rc.x_axis.delete=False
rc.height=6.3; rc.width=15
a.add_chart(rc,'G6')
a.print_area='A1:K40'
a.page_setup.orientation='landscape'; a.page_setup.fitToWidth=1; a.page_setup.fitToHeight=1; a.sheet_properties.pageSetUpPr.fitToPage=True
a.page_margins.left=a.page_margins.right=0.4; a.page_margins.top=a.page_margins.bottom=0.4
a.print_options.horizontalCentered=True

# ---------------- Actions
x=wb.create_sheet('Actions'); title(x,'Findings and corrective actions','One row per finding. Every action needs an owner and a target date.')
hdr(x,4,['#','Audit date','Question no. (1 to 25)','Finding (what you saw)','Corrective action','Owner','Target date','Status','Date closed','Flag'])
for i in range(40):
    r_=5+i; x.cell(row=r_,column=1,value=i+1).alignment=ctr
    for c in range(2,10): x.cell(row=r_,column=c).fill=IN
    x.cell(row=r_,column=10,value=f'=IF(AND(H{r_}<>"Closed",ISNUMBER(G{r_}),G{r_}<TODAY()),"Overdue",IF(AND(E{r_}<>"",OR(F{r_}="",G{r_}="")),"Needs owner and date",""))')
    for c in range(1,11): x.cell(row=r_,column=c).border=box
    for c in (4,5): x.cell(row=r_,column=c).alignment=Alignment(wrap_text=True,vertical='top')
    for c in (2,7,9): x.cell(row=r_,column=c).number_format='yyyy-mm-dd'
d1=DataValidation(type='list',formula1='"Open,In progress,Closed"',allow_blank=True); d1.add('H5:H44'); x.add_data_validation(d1)
d2=DataValidation(type='whole',operator='between',formula1='1',formula2='25',allow_blank=True,showErrorMessage=True,error='Enter a question number from 1 to 25.'); d2.add('C5:C44'); x.add_data_validation(d2)
d3=DataValidation(type='date',operator='greaterThan',formula1='36526',allow_blank=True,showErrorMessage=True,error='Enter a date, for example 2027-01-31.'); [d3.add(c) for c in ('B5:B44','G5:G44','I5:I44')]; x.add_data_validation(d3)
x.conditional_formatting.add('J5:J44',FormulaRule(formula=['$J5="Overdue"'],font=Font(bold=True,color='B3261E')))
for col,w in zip('ABCDEFGHIJ',[5,12,12,40,40,16,13,13,13,20]): x.column_dimensions[col].width=w
for i,(lab,f) in enumerate([('Open findings','=COUNTIFS(E5:E44,"<>",H5:H44,"<>Closed")'),('Overdue','=COUNTIF(J5:J44,"Overdue")'),('Closed','=COUNTIF(H5:H44,"Closed")')]):
    x.cell(row=4+i,column=12,value=lab).font=Font(bold=True); x.cell(row=4+i,column=13,value=f)
x.column_dimensions['L'].width=16; x.freeze_panes='A5'; fit(x)

# ---------------- History
y=wb.create_sheet('History'); title(y,'Audit history','Paste one row per audit from the 5S Audit sheet (Paste Special, Values only), oldest first. Scores are averages from 0 to 5.')
hdr(y,4,['Date','Area','Auditor','Sort','Set in Order','Shine','Standardize','Sustain','5S score'])
for i in range(30):
    r_=5+i
    for c in range(1,10):
        cell=y.cell(row=r_,column=c); cell.fill=IN; cell.border=box
        if 4<=c<=8: cell.number_format='0.0'
        if c==9: cell.number_format='0.0%'
    y.cell(row=r_,column=1).number_format='yyyy-mm-dd'
for col,w in zip('ABCDEFGHI',[12,22,18,10,13,10,13,10,10]): y.column_dimensions[col].width=w
lc=LineChart(); lc.title='Category scores over time (0 to 5)'; lc.style=12; lc.height=8; lc.width=18
lc.add_data(Reference(y,min_col=4,max_col=8,min_row=4,max_row=34),titles_from_data=True); lc.set_categories(Reference(y,min_col=1,min_row=5,max_row=34))
lc.y_axis.scaling.min=0; lc.y_axis.scaling.max=5; lc.y_axis.delete=False; lc.x_axis.delete=False; lc.x_axis.number_format='yyyy-mm-dd'
y.add_chart(lc,'K4'); y.freeze_panes='A5'; fit(y)
wb.active=1
wb.properties.title='5S Audit Workbook'; wb.properties.creator='Praise Koobee'
wb.save(sys.argv[1])
