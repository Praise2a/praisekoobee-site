"""Full FMEA worksheet: the HTML table used in lessons and the Excel template/tab builder. Leaf module (imports nothing from the courses).
Row keys: step, mode, effect, s, cause, o, prev, det, d, action, owner, date, taken, s2, o2, d2 (the last four blank until an action is done)."""
import xlpost  # installs the column width fixes
from html import escape as E

COLS = ['Process step', 'Failure mode', 'Effect', 'S', 'Cause', 'O', 'Current controls', 'D', 'RPN', 'Recommended action', 'Owner', 'Target date', 'Action taken', 'S', 'O', 'D', 'RPN']
SCALES = [(1, 'No effect the customer would notice', 'Failure is unlikely: once in years', 'Almost certain to be caught before it leaves'),
          (3, 'Slight annoyance; fixed on the spot', 'Rare: a few times a year', 'High chance a control catches it'),
          (5, 'Customer notices; rework or a concession', 'Occasional: monthly', 'Moderate: caught by a check that sometimes misses'),
          (7, 'Customer complaint, scrap or a line stop', 'Frequent: weekly', 'Low: relies on inspection of the result'),
          (9, 'Safety, legal or contract breach, with warning', 'Very frequent: daily', 'Very low: no control that looks for it'),
          (10, 'Safety or legal breach without warning', 'Almost certain: every shift', 'No control; cannot be detected')]

def rpn(r): return r['s'] * r['o'] * r['d']
def rpn2(r): return r['s2'] * r['o2'] * r['d2'] if r.get('s2') else None

def html(caption, rows, simulated=''):
    """Wide worksheet table with grouped headers. rows: list of dicts."""
    h = '<div class="ss-fmea" role="region" aria-label="%s" tabindex="0"><table><caption>%s</caption><thead>' % (E(caption), E(caption + (' ' + simulated if simulated else '')))
    h += '<tr><th colspan="9" scope="colgroup">What could go wrong today</th><th colspan="4" scope="colgroup">What we will do</th><th colspan="4" scope="colgroup">After the action</th></tr><tr>'
    h += ''.join('<th scope="col">%s</th>' % E(c) for c in COLS) + '</tr></thead><tbody>'
    for r in rows:
        a = rpn2(r)
        cells = [r['step'], r['mode'], r['effect'], r['s'], r['cause'], r['o'], r['prev'] + ('; ' + r['det'] if r.get('det') else ''), r['d'], '<b>%d</b>' % rpn(r), r['action'], r['owner'], r['date'], r.get('taken') or 'Not started',
                 r.get('s2') or '', r.get('o2') or '', r.get('d2') or '', '<b>%d</b>' % a if a else '']
        h += '<tr>' + ''.join(('<th scope="row">%s</th>' if i == 1 else '<td>%s</td>') % (c if str(c).startswith('<b>') else E(str(c))) for i, c in enumerate(cells)) + '</tr>'
    return h + '</tbody></table></div>'

def _fmts(wb):
    f = lambda **k: wb.add_format(dict({'font_name': 'Calibri', 'font_size': 10, 'valign': 'top', 'text_wrap': True, 'border': 1, 'border_color': '#BDB6A8'}, **k))
    return dict(t=wb.add_format({'bold': True, 'font_size': 15, 'font_name': 'Calibri'}), n=wb.add_format({'italic': True, 'font_size': 10, 'font_name': 'Calibri', 'font_color': '#555555'}),
                g1=f(bold=True, bg_color='#E8DCC0', align='center'), g2=f(bold=True, bg_color='#D9E4D4', align='center'), g3=f(bold=True, bg_color='#D6DFEA', align='center'),
                h=f(bold=True, bg_color='#2B2722', font_color='#F4EEDF', align='center'), tx=f(), inp=f(bg_color='#FFF4CC'), num=f(bg_color='#FFF4CC', align='center'), c=f(align='center'), rp=f(bold=True, align='center', bg_color='#F1EDE3'), ctr=f(align='center'))

def sheet(wb, name, rows, title, note, blank_rows=0, F=None):
    """Write a full FMEA worksheet into wb (xlsxwriter). Saved RPN values are stored beside the formulas. Returns the worksheet and the last data row (1-based)."""
    F = F or _fmts(wb); ws = wb.add_worksheet(name); ws.set_landscape(); ws.set_paper(9); ws.fit_to_pages(1, 1); ws.hide_gridlines(2)
    widths = [15, 20, 22, 4.5, 22, 4.5, 26, 4.5, 6.5, 26, 12, 11, 18, 4.5, 4.5, 4.5, 6.5]
    for i, w in enumerate(widths): ws.set_column(i, i, w)
    ws.write('A1', title, F['t']); ws.merge_range('A2:Q2', note, F['n']); ws.set_row(1, 30)
    ws.merge_range('A4:I4', 'What could go wrong today', F['g1']); ws.merge_range('J4:M4', 'What we will do', F['g2']); ws.merge_range('N4:Q4', 'After the action', F['g3'])
    for i, c in enumerate(COLS): ws.write(4, i, c, F['h'])
    ws.set_row(4, 30); r0 = 5; n = len(rows) + blank_rows
    for k in range(n):
        r = rows[k] if k < len(rows) else None; x = r0 + k; X = x + 1
        vals = [r['step'], r['mode'], r['effect'], r['s'], r['cause'], r['o'], (r['prev'] + ('; ' + r['det'] if r.get('det') else '')), r['d']] if r else [''] * 8
        for i, v in enumerate(vals): ws.write(x, i, v, F['num'] if i in (3, 5, 7) else F['inp'])
        ws.write_formula(x, 8, '=IF(COUNT(D%d,F%d,H%d)=3,D%d*F%d*H%d,"")' % ((X,) * 6), F['rp'], rpn(r) if r else '')
        rest = [r['action'], r['owner'], r['date'], r.get('taken') or ''] if r else [''] * 4
        for i, v in enumerate(rest): ws.write(x, 9 + i, v, F['inp'])
        for i, key in enumerate(('s2', 'o2', 'd2')): ws.write(x, 13 + i, (r.get(key) or '') if r else '', F['num'])
        a = rpn2(r) if r else None
        ws.write_formula(x, 16, '=IF(COUNT(N%d,O%d,P%d)=3,N%d*O%d*P%d,"")' % ((X,) * 6), F['rp'], a if a else '')
        ws.set_row(x, 44 if r else 30)
    return ws, r0 + n, F

def rpn_chart(wb, ws, name, first_row, last_row, anchor):
    ch = wb.add_chart({'type': 'column'}); q = lambda c: "='%s'!$%s$%d:$%s$%d" % (name, c, first_row, c, last_row)
    ch.add_series({'name': 'RPN today', 'categories': q('B'), 'values': q('I'), 'fill': {'color': '#3A3530'}, 'data_labels': {'value': True}})
    ch.add_series({'name': 'RPN after', 'categories': q('B'), 'values': q('Q'), 'fill': {'color': '#C9A66B'}, 'data_labels': {'value': True}})
    ch.set_title({'name': 'Risk priority number by failure mode, today and after the action', 'name_font': {'size': 11}}); ch.set_y_axis({'name': 'RPN', 'min': 0, 'major_gridlines': {'visible': True, 'line': {'color': '#D9D9D9', 'width': 0.5}}})
    ch.set_x_axis({'num_font': {'size': 9}}); ch.set_legend({'position': 'bottom'}); ch.set_size({'width': 900, 'height': 330}); ws.insert_chart(anchor, ch)

def scales_sheet(wb, F):
    ws = wb.add_worksheet('Scales'); ws.set_landscape(); ws.set_paper(9); ws.fit_to_pages(1, 1); ws.hide_gridlines(2)
    ws.set_column(0, 0, 9); ws.set_column(1, 3, 44)
    ws.write('A1', 'Rating scales: agree your own before you score', F['t']); ws.merge_range('A2:D2', 'These are examples written for this template. Replace the wording with scales your team agrees for your product and process, and score everything on the same scale. 10 is always the worst.', F['n']); ws.set_row(1, 30)
    for i, c in enumerate(['Score', 'Severity (S): how bad is the effect', 'Occurrence (O): how often does the cause happen', 'Detection (D): how likely we miss it']): ws.write(3, i, c, F['h'])
    for k, row in enumerate(SCALES):
        for i, v in enumerate(row): ws.write(4 + k, i, v, F['ctr'] if i == 0 else F['tx'])
        ws.set_row(4 + k, 32)
    ws.merge_range(11, 0, 11, 3, 'RPN = S x O x D. Read every row with a severity of 9 or 10 first, whatever its RPN. Rescore after an action is complete and record the date it was done.', F['n'])
    return ws

def steps_sheet(wb, F, extra=()):
    ws = wb.add_worksheet('How to use'); ws.set_paper(9); ws.fit_to_pages(1, 1); ws.hide_gridlines(2); ws.set_column(0, 0, 5); ws.set_column(1, 1, 100)
    ws.write('A1', 'How to use the FMEA template', F['t'])
    for i, t in enumerate(['List each step of the process (a process FMEA) or each function (a design FMEA), one row per failure mode.', 'Write the effect on the customer or the next step, then the cause. One cause per row; add a row for a second cause.', 'Score S, O and D from 1 to 10 using the Scales tab. The RPN calculates when all three are filled in.', 'Record current controls: what prevents the cause, and what would detect the failure.', 'Read severity 9 and 10 first, then sort by RPN. Choose actions for the top items; name an owner and a date.', 'When an action is done, write what was done, then rescore S, O and D. The new RPN calculates.', 'Keep the sheet alive: review it when the process, the product or a complaint changes.'] + list(extra)):
        ws.write(2 + i, 0, i + 1, F['ctr']); ws.write(2 + i, 1, t, F['tx']); ws.set_row(2 + i, 30)
    return ws

def write_template(path, example_rows, title='FMEA template (blank, then an example)', example_name='Example'):
    import xlsxwriter
    wb = xlsxwriter.Workbook(path, {'use_future_functions': True}); F = _fmts(wb)
    steps_sheet(wb, F)
    sheet(wb, 'FMEA', [], 'Process FMEA: your process', 'Fill the yellow cells. RPN = S x O x D calculates when S, O and D are all entered. Rows are formatted for 14 failure modes; copy a row down for more.', blank_rows=14, F=F)
    ws, last, _ = sheet(wb, example_name, example_rows, 'Process FMEA: worked example (simulated data)', 'A filled example from a coating and slitting line. Change any score and the RPN updates; the chart below follows the table.', F=F)
    rpn_chart(wb, ws, example_name, 6, last, 'A%d' % (last + 3)); scales_sheet(wb, F)
    wb.close(); import xlpost; xlpost.harden(wb.filename)
