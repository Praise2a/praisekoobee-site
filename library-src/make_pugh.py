"""Pugh Matrix template (xlsx). Layout and criteria follow the 'A5 - Pugh Analysis' tab supplied by Praise (seven criteria, weights 1 to 5,
datum, concepts A to D, symbols S + - ++ --). Scoring added here: S=0, +=+1, -=-1, ++=+2, --=-2, times the weight. Usage: python3 -I make_pugh.py <out.xlsx>"""
import sys
from openpyxl import Workbook
from openpyxl.styles import Font, PatternFill, Alignment, Border, Side
from openpyxl.worksheet.datavalidation import DataValidation
from openpyxl.formatting.rule import FormulaRule
from openpyxl.chart import BarChart, Reference

NAVY='1F2A36'; INPUT='FFF8DC'; PALE='F4EFE6'; MUT='6B665E'
thin=Side(style='thin',color='8F897E'); box=Border(left=thin,right=thin,top=thin,bottom=thin)
H=Font(name='Calibri',bold=True,color='FFFFFF',size=11); HF=PatternFill('solid',fgColor=NAVY); IN=PatternFill('solid',fgColor=INPUT); PF=PatternFill('solid',fgColor=PALE)
ctr=Alignment(horizontal='center',vertical='center',wrap_text=True); wrap=Alignment(wrap_text=True,vertical='center'); top=Alignment(wrap_text=True,vertical='top')
CRIT=['Cost to Implement','Ease of Implementation','Impact on Quality','Impact on Safety','Sustainability / Control','Speed to Benefit','Risk Level']

wb=Workbook(); r=wb.active; r.title='Read Me'
r['A1']='Pugh Matrix'; r['A1'].font=Font(bold=True,size=16,color=NAVY)
r['A2']='Template from praisekoobee.com. Blank and ready to use. Pale yellow cells are for you to fill in.'; r['A2'].font=Font(italic=True,color=MUT)
lines=[
('What it is','A concept selection matrix. You compare solution alternatives (Concepts A to D) against one baseline, the datum, on weighted criteria. For each concept and criterion you only say whether it is the same as, better than or worse than the datum. It is a screening tool: it helps a team narrow a list and see where the options differ, not decide on its own.'),
('Steps','1. On the Pugh Matrix sheet, name the datum and the concepts. The datum is usually the current way of working or the best-known alternative.\n2. Check the criteria. The seven given are a starting set; rename or replace them to fit the decision.\n3. Set a weight from 1 (least important) to 5 (most important) for each criterion. Do this before scoring, and agree it as a team.\n4. For each concept, compare it with the datum one criterion at a time and pick a symbol from the list.\n5. Read the totals, then look at where the concepts differ before reading the ranking.'),
('Symbols and scoring','S = same as the datum: 0\n+ = better: +1\n- = worse: -1\n++ = much better: +2\n-- = much worse: -2\nConcept score = sum of (weight x symbol value) over all criteria. The values for ++ and -- are a convention chosen for this template, because the symbols have no fixed numbers; if your team uses another scale, change the formulas in the Score row.\nPick symbols from the drop-down list. Typing + or - on its own can be read by Excel as a formula start.'),
('Read the direction carefully','Judge every criterion so that + always means better for the project. For Cost to Implement, + means cheaper. For Risk Level, + means lower risk. Mixing directions is the commonest error with this tool.'),
('Reading the result','Score: the weighted total. Count of + / - / S: how many criteria are better, worse or the same, which shows whether a high score comes from many small gains or one big one. Unweighted score: the same sum with every weight set to 1; if the ranking changes, the weights are deciding the result and deserve a second look. Leading concept: the highest weighted score, and it says so when two or more tie.'),
('Limits','Scores are judgement. A different team may weight and score differently, so write the reason for each symbol in the Notes column. A concept can win on points and still fail on one criterion that matters (safety, for example): look at the - and -- cells, not only the total. A common next step is to take the leader, improve it using the best features of the others, and run the matrix again.'),
]
r.column_dimensions['A'].width=26; r.column_dimensions['B'].width=110
for i,(k,v) in enumerate(lines):
    row=4+i; r.cell(row=row,column=1,value=k).font=Font(bold=True,color=NAVY); r.cell(row=row,column=1).alignment=Alignment(vertical='top',wrap_text=True)
    c=r.cell(row=row,column=2,value=v); c.alignment=top; r.row_dimensions[row].height=max(32,15.5*(v.count('\n')+1+len(v)//100))
r.page_setup.orientation='landscape'; r.page_setup.fitToWidth=1; r.page_setup.fitToHeight=0; r.sheet_properties.pageSetUpPr.fitToPage=True

a=wb.create_sheet('Pugh Matrix')
a['A1']='Pugh Analysis (Concept Selection Matrix)'; a['A1'].font=Font(bold=True,size=18,color=NAVY); a.merge_cells('A1:H1')
a['A2']='Compares solution alternatives against a baseline (the datum) using weighted criteria. + always means better for the project.'; a['A2'].font=Font(italic=True,color=MUT); a.merge_cells('A2:H2')
for col,w in zip('ABCDEFGH',[42,10,14,15,15,15,15,40]): a.column_dimensions[col].width=w
def lab(c,t): a[c]=t; a[c].font=Font(bold=True)
lab('A3','Project:'); lab('D3','Date:'); lab('F3','Prepared by:'); lab('A4','Version:')
a.merge_cells('B3:C3'); a.merge_cells('B4:C4')
for c in ('B3','C3','E3','G3','B4','C4'): a[c].fill=IN; a[c].border=box
a.merge_cells('G3:H3'); a['H3'].fill=IN; a['H3'].border=box
a['E3'].number_format='yyyy-mm-dd'; a['D3'].alignment=Alignment(horizontal='right'); a['F3'].alignment=Alignment(horizontal='right')
a['A5']='Symbols:  S = same as the datum (0)    + = better (+1)    - = worse (-1)    ++ = much better (+2)    -- = much worse (-2)'; a['A5'].font=Font(size=10,color=MUT); a.merge_cells('A5:H5')
hdr=['Selection criteria','Weight\n(1 to 5)','Datum\n(baseline)','Concept A','Concept B','Concept C','Concept D','Notes and reasons']
for i,t in enumerate(hdr):
    c=a.cell(row=6,column=1+i,value=t); c.font=H; c.fill=HF; c.alignment=ctr; c.border=box
a.row_dimensions[6].height=34
# editable names row (7): datum and concepts get names; row 6 headers stay as labels
a['A7']='Name each option (optional)'; a['A7'].font=Font(italic=True,color=MUT)
for c in 'CDEFG': a[f'{c}7'].fill=IN; a[f'{c}7'].border=box; a[f'{c}7'].alignment=ctr
a['H7']='Type short names here, for example "Current method", "Option 1".'; a['H7'].font=Font(italic=True,size=9,color=MUT); a['H7'].alignment=wrap
R0=8; RN=R0+len(CRIT)-1
for i,cname in enumerate(CRIT):
    rr=R0+i; a.cell(row=rr,column=1,value=cname).alignment=wrap
    a.cell(row=rr,column=2,value=3); a.cell(row=rr,column=3,value='Datum')
    for c in range(4,8): a.cell(row=rr,column=c,value='S')
    for c in range(1,9): a.cell(row=rr,column=c).border=box
    for c in (1,2,4,5,6,7,8): a.cell(row=rr,column=c).fill=IN
    a.cell(row=rr,column=1).fill=IN
    for c in (2,3,4,5,6,7): a.cell(row=rr,column=c).alignment=ctr
    a.cell(row=rr,column=8).alignment=wrap
    a.row_dimensions[rr].height=26
dvw=DataValidation(type='whole',operator='between',formula1='1',formula2='5',allow_blank=True,showErrorMessage=True,errorTitle='Weight',error='Enter a whole number from 1 to 5.'); dvw.add(f'B{R0}:B{RN}'); a.add_data_validation(dvw)
dvs=DataValidation(type='list',formula1='"S,+,-,++,--"',allow_blank=True,showErrorMessage=True,errorTitle='Symbol',error='Pick S, +, -, ++ or -- from the list.'); dvs.add(f'D{R0}:G{RN}'); a.add_data_validation(dvs)
green=PatternFill('solid',bgColor='D6EBD0',fgColor='D6EBD0'); red=PatternFill('solid',bgColor='F8D0C8',fgColor='F8D0C8')
a.conditional_formatting.add(f'D{R0}:G{RN}',FormulaRule(formula=[f'OR(D{R0}="+",D{R0}="++")'],fill=green))
a.conditional_formatting.add(f'D{R0}:G{RN}',FormulaRule(formula=[f'OR(D{R0}="-",D{R0}="--")'],fill=red))
def val(col): return f'({col}{R0}:{col}{RN}="+")*1+({col}{R0}:{col}{RN}="++")*2-({col}{R0}:{col}{RN}="-")*1-({col}{R0}:{col}{RN}="--")*2'
rows=[('SCORE (weighted: weight x symbol value, summed)',lambda c:f'=SUMPRODUCT($B${R0}:$B${RN},{val(c)})','0'),
      ('Criteria better than datum (+ or ++)',lambda c:f'=COUNTIF({c}{R0}:{c}{RN},"+")+COUNTIF({c}{R0}:{c}{RN},"++")','0'),
      ('Criteria worse than datum (- or --)',lambda c:f'=COUNTIF({c}{R0}:{c}{RN},"-")+COUNTIF({c}{R0}:{c}{RN},"--")','0'),
      ('Criteria the same (S)',lambda c:f'=COUNTIF({c}{R0}:{c}{RN},"S")','0'),
      ('Unweighted score (every weight = 1)',lambda c:f'=SUMPRODUCT({val(c)})','0'),
      ('Score as % of the best possible',lambda c:f'=IF(SUM($B${R0}:$B${RN})=0,"",{c}{RN+1}/(2*SUM($B${R0}:$B${RN})))','0%'),
      ('Rank by weighted score (1 = highest)',lambda c:f'=RANK({c}{RN+1},$D${RN+1}:$G${RN+1},0)','0')]
for k,(t,f,fmt) in enumerate(rows):
    rr=RN+1+k; a.cell(row=rr,column=1,value=t).font=Font(bold=(k==0)); a.cell(row=rr,column=1).alignment=wrap
    a.cell(row=rr,column=3,value='Baseline' if k==0 else ('0' if False else None)); 
    for c in 'DEFG':
        cell=a[f'{c}{rr}']; cell.value=f(c); cell.number_format=fmt; cell.alignment=ctr; cell.font=Font(bold=(k==0),size=12 if k==0 else 11)
    for c in range(1,9): a.cell(row=rr,column=c).border=box; a.cell(row=rr,column=c).fill=PF
    a.row_dimensions[rr].height=24
a[f'C{RN+1}']='0 (datum)'; a[f'C{RN+1}'].alignment=ctr
SR=RN+1; 
lr=RN+len(rows)+2
a.cell(row=lr,column=1,value='Leading concept').font=Font(bold=True,size=12)
a.cell(row=lr,column=2,value=f'=IF(COUNT(D{SR}:G{SR})=0,"",IF(MAX(D{SR}:G{SR})<=0,"No concept scores above the datum yet",IF(COUNTIF(D{SR}:G{SR},MAX(D{SR}:G{SR}))>1,"Tie: "&COUNTIF(D{SR}:G{SR},MAX(D{SR}:G{SR}))&" concepts share the highest score",INDEX($D$6:$G$6,MATCH(MAX(D{SR}:G{SR}),D{SR}:G{SR},0))&IF(INDEX($D$7:$G$7,MATCH(MAX(D{SR}:G{SR}),D{SR}:G{SR},0))<>""," ("&INDEX($D$7:$G$7,MATCH(MAX(D{SR}:G{SR}),D{SR}:G{SR},0))&")",""))))')
a.merge_cells(start_row=lr,start_column=2,end_row=lr,end_column=8); a.cell(row=lr,column=2).font=Font(bold=True,size=12)
a.cell(row=lr+1,column=1,value='Check').font=Font(bold=True)
a.cell(row=lr+1,column=2,value=f'=IF(COUNT(B{R0}:B{RN})<ROWS(B{R0}:B{RN}),"Every criterion needs a weight from 1 to 5. ","")&IF(COUNTIF(D{R0}:G{RN},"-")+COUNTIF(D{R0}:G{RN},"--")>0,"Look at the - and -- cells: a concept can lead on points and still fail on one criterion that matters. ","")&IF(COUNT(D{SR}:G{SR})=0,"",IF(MATCH(MAX(D{SR+4}:G{SR+4}),D{SR+4}:G{SR+4},0)<>MATCH(MAX(D{SR}:G{SR}),D{SR}:G{SR},0),"The weights change the ranking: the unweighted leader is not the weighted leader.",""))')
a.merge_cells(start_row=lr+1,start_column=2,end_row=lr+1,end_column=8); a.cell(row=lr+1,column=2).alignment=wrap; a.row_dimensions[lr+1].height=34
ch=BarChart(); ch.type='col'; ch.title='Weighted score by concept (datum = 0)'; ch.style=10; ch.legend=None; ch.height=7; ch.width=16
ch.add_data(Reference(a,min_col=4,max_col=7,min_row=SR,max_row=SR),from_rows=True,titles_from_data=False); ch.set_categories(Reference(a,min_col=4,max_col=7,min_row=6,max_row=6))
ch.y_axis.delete=False; ch.x_axis.delete=False
ch.x_axis.tickLblPos='low'
a.add_chart(ch,f'A{lr+4}')
a.print_area=f'A1:H{lr+18}'
a.page_setup.orientation='landscape'; a.page_setup.fitToWidth=1; a.page_setup.fitToHeight=1; a.sheet_properties.pageSetUpPr.fitToPage=True
a.page_margins.left=a.page_margins.right=0.4; a.page_margins.top=a.page_margins.bottom=0.4
wb.active=1
wb.properties.title='Pugh Matrix'; wb.properties.creator='Praise Koobee'
wb.save(sys.argv[1])
