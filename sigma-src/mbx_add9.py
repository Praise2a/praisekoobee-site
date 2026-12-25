"""Master Black Belt workbook tabs for the batch M9 lessons (ymb9): strategy tools, TOC, queues, leadership style, revenue and margin, training alignment.
Inputs are typed; every result is a live formula with its stored value."""
from mbx import *
import ymb9 as A

def plan(x):
    H = x.H
    s = x.sheet('Strategy tools', 'PESTLE, five forces, Ansoff, excellence scoring and process redesign', {'A:A': 36, 'B:B': 56, 'C:F': 16})
    n = len(A.PEST); f = grid(x, s, 2, 0, ['PESTLE factor', 'Issue', 'Impact (1 to 5)', 'Type'], [[a, b, c, d] for a, b, c, d in A.PEST]); l = f + n - 1
    thr = [r for r in A.PEST if r[3] == 'Threat']; opp = [r for r in A.PEST if r[3] == 'Opportunity']
    kv(x, s, 3 + n + 1, 0, [('Threats', F('=COUNTIF(D%d:D%d,"Threat")' % (f, l), len(thr), 'b')), ('Opportunities', F('=COUNTIF(D%d:D%d,"Opportunity")' % (f, l), len(opp), 'b')),
        ('Average impact of the threats', F('=AVERAGEIF(D%d:D%d,"Threat",C%d:C%d)' % (f, l, f, l), sum(r[2] for r in thr) / len(thr), 'n2')), ('Average impact of the opportunities', F('=AVERAGEIF(D%d:D%d,"Opportunity",C%d:C%d)' % (f, l, f, l), sum(r[2] for r in opp) / len(opp), 'n2'))])
    f2 = grid(x, s, 17, 0, ['Force', 'Strength (1 to 5)'], [[a, b] for a, b in A.FORCES]); l2 = f2 + len(A.FORCES) - 1
    kv(x, s, 18 + len(A.FORCES) + 1, 0, [('Average strength', F('=AVERAGE(B%d:B%d)' % (f2, l2), A.FAV, 'n2')), ('Strongest force', F('=INDEX(A%d:A%d,MATCH(MAX(B%d:B%d),B%d:B%d,0))' % (f2, l2, f2, l2, f2, l2), max(A.FORCES, key=lambda r: r[1])[0], 'b'))])
    rows = [[a, b, c, d, e, F('=D%d*E%d*5-C%d' % ((31 + 2 + i,) * 3), d * e * 5 - c, 'n4')] for i, (a, b, c, d, e) in enumerate(A.ANS)]
    f3 = grid(x, s, 31, 0, ['Strategy', 'Move', 'Investment ($ million)', 'Chance of success', 'Margin ($ million a year)', 'Expected net over five years ($ million)'], rows); l3 = f3 + len(rows) - 1
    s.write(l3 + 1, 0, 'Best strategy', H); s.write_formula(l3 + 1, 1, '=INDEX(A%d:A%d,MATCH(MAX(F%d:F%d),F%d:F%d,0))' % (f3, l3, f3, l3, f3, l3), x.B, A.BEST[0])
    rows = [[a, b, c, F('=B%d*C%d' % (46 + 2 + i, 46 + 2 + i), b * c, 'n2')] for i, (a, b, c) in enumerate(A.EXC)]
    f4 = grid(x, s, 46, 0, ['Criterion', 'Score (1 to 5)', 'Weight (1 to 5)', 'Score times weight'], rows); l4 = f4 + len(rows) - 1
    s.write(l4 + 1, 0, 'Weighted score', H); s.write_formula(l4 + 1, 1, '=SUM(D%d:D%d)/SUM(C%d:C%d)' % (f4, l4, f4, l4), x.N2, A.EXC_W)
    b0 = 58; bb, ba = A.BPR_B, A.BPR_A
    s.write(b0, 0, 'Process redesign', H)
    rows = [['Steps', bb['steps'], ba['steps']], ['Hand-offs', bb['hand'], ba['hand']], ['Lead time (days)', bb['lead'], ba['lead']], ['Touch time (days)', bb['touch'], ba['touch']],
            ['Value-added share (%)', F('=100*B%d/B%d' % (b0 + 6, b0 + 5), A.VA_B, 'n2'), F('=100*C%d/C%d' % (b0 + 6, b0 + 5), A.VA_A, 'n2')]]
    grid(x, s, b0 + 1, 0, ['Measure', 'Before', 'After'], rows)
    s.write(b0 + 8, 0, 'Lead time cut (%)', H); s.write_formula(b0 + 8, 1, '=100*(1-C%d/B%d)' % (b0 + 5, b0 + 5), x.N2, 100 * (1 - ba['lead'] / bb['lead']))
    # TOC and 8D
    s = x.sheet('TOC and 8D', 'Constraint, throughput and the eight steps', {'A:A': 40, 'B:B': 28, 'C:D': 18})
    cap = A.ST; f = grid(x, s, 2, 0, ['Station', 'What it does', 'Capacity (rolls an hour)', 'After lifting the constraint'], [[a, b, c, F('=IF(C%d=MIN($C$4:$C$8),$B$10,C%d)' % (4 + i, 4 + i), A.ELEV.get(a, c), 'b')] for i, (a, b, c) in enumerate(cap)])
    kv(x, s, 9, 0, [('Capacity given to the constraint', 100), ('Throughput now', F('=MIN(C4:C8)', A.TH0, 'b')), ('Constraint now', F('=INDEX(A4:A8,MATCH(B11,C4:C8,0))', A.BN, 'b')), ('Throughput after', F('=MIN(D4:D8)', A.TH1, 'b')), ('Constraint after', F('=INDEX(A4:A8,MATCH(B13,D4:D8,0))', A.BN1, 'b')), ('Gain (rolls an hour)', F('=B13-B11', A.TH1 - A.TH0, 'b'))])
    grid(x, s, 17, 0, ['Step', 'What the team does'], [[a, b] for a, b in A.EIGHTD])
    def ch(k):
        k.col_chart(k.ws('Strategy tools'), 'H3', 'Impact of each PESTLE factor', 'Strategy tools', '$A$4:$A$%d' % (3 + n), '$C$4:$C$%d' % (3 + n), name='Impact', yt='Impact', size=(520, 280), yfmt='0', ymin=0)
        k.col_chart(k.ws('Strategy tools'), 'H18', 'Strength of the five forces', 'Strategy tools', '$A$%d:$A$%d' % (f2, l2), '$B$%d:$B$%d' % (f2, l2), name='Strength', yt='Strength', size=(520, 280), yfmt='0', ymin=0)
        k.col_chart(k.ws('Strategy tools'), 'H32', 'Expected net by Ansoff move ($ million)', 'Strategy tools', '$A$%d:$A$%d' % (f3, l3), '$F$%d:$F$%d' % (f3, l3), name='Net', yt='$ million', size=(520, 280), yfmt='0.0')
        k.multi_chart(k.ws('TOC and 8D'), 'F3', 'Station capacity before and after', 'TOC and 8D', '$A$4:$A$8', [('Before', '$C$4:$C$8', GREY), ('After', '$D$4:$D$8', GOLD)], yt='Rolls an hour', size=(520, 300), yfmt='0', ymin=0)
    cov('plan', 'strategic-planning-tools-pestle-five-forces-ansoff', 'pdca-theory-of-constraints-8d-and-process-management')
    return ch

def deploy(x):
    H = x.H
    s = x.sheet('Queues', 'Time in the system as the load grows', {'A:A': 34, 'B:E': 18})
    kv(x, s, 2, 0, [('Service rate (tasks a month)', A.MU)])
    rows = [[l, F('=A%d/$B$3' % (6 + i), A.RHO[i], 'n2'), F('=1/($B$3-A%d)' % (6 + i), A.W[i], 'n2'), F('=C%d-1/$B$3' % (6 + i), A.WQ[i], 'n2'), F('=A%d*D%d' % (6 + i, 6 + i), A.LQ[i], 'n2')] for i, l in enumerate(A.LAM)]
    grid(x, s, 4, 0, ['Arrivals a month', 'Utilization', 'Months in the system', 'Months in the queue', 'Tasks in the queue'], rows)
    kv(x, s, 10, 0, [('Time in system, heaviest load against lightest', F('=C9/C6', A.DEMAND_UP, 'n2'))])
    s = x.sheet('Leadership', 'Readiness of each project leader and the style to use', {'A:A': 24, 'B:C': 18, 'D:D': 18})
    st = lambda r: '=IF(AND(B%d<=2,C%d<=2),"Directing",IF(B%d<=2,"Coaching",IF(C%d<=2,"Supporting","Delegating")))' % ((r,) * 4)
    grid(x, s, 2, 0, ['Leader', 'Competence (1 to 4)', 'Commitment (1 to 4)', 'Style'], [[n, a, b, F(st(4 + i), A.STY[i], 'b')] for i, (n, a, b) in enumerate(A.LDR)])
    grid(x, s, 12, 0, ['Style', 'Leaders'], [[nm, F('=COUNTIF($D$4:$D$11,A%d)' % (14 + i), A.SC[nm], 'b')] for i, nm in enumerate(['Directing', 'Coaching', 'Supporting', 'Delegating'])])
    s = x.sheet('Revenue', 'Revenue, margin, share and the cost of waiting', {'A:A': 44, 'B:D': 16})
    grid(x, s, 2, 0, ['Measure', 'Last year', 'This year', 'Change'], [
        ['Revenue ($ million)', A.REV0, A.REV1, F('=100*(C4/B4-1)', A.GROW, 'n2')], ['Cost of goods sold ($ million)', A.COGS0, A.COGS1, F('=C5-B5', A.COGS1 - A.COGS0, 'n2')],
        ['Gross profit ($ million)', F('=B4-B5', A.GP0, 'n2'), F('=C4-C5', A.GP1, 'n2'), F('=C6-B6', A.GP1 - A.GP0, 'n2')], ['Gross margin (%)', F('=100*B6/B4', A.GM0, 'n2'), F('=100*C6/C4', A.GM1, 'n2'), F('=C7-B7', A.GM1 - A.GM0, 'n2')],
        ['Market ($ million)', A.MKT0, A.MKT1, F('=100*(C8/B8-1)', 100 * (A.MKT1 / A.MKT0 - 1), 'n2')], ['Market share (%)', F('=100*B4/B8', A.SH0, 'n2'), F('=100*C4/C8', A.SH1, 'n2'), F('=C9-B9', A.SH1 - A.SH0, 'n2')]])
    kv(x, s, 10, 0, [('Savings from the portfolio ($ million a year)', A.SAV), ('Gross margin with the savings (%)', F('=100*(C6+B11)/C4', A.GM_AFTER, 'n2')), ('Margin recovered (points)', F('=B12-C7', A.GM_AFTER - A.GM1, 'n2')), ('Months of delay', A.DELAY), ('Opportunity cost of the delay ($ million)', F('=B11*B14/12', A.OPP, 'n2'))])
    grid(x, s, 17, 0, ['View', 'Gross margin (%)'], [['Last year', F('=B7', A.GM0, 'n2')], ['This year', F('=C7', A.GM1, 'n2')], ['With the savings', F('=B12', A.GM_AFTER, 'n2')]])
    def ch(k):
        k.col_chart(k.ws('Queues'), 'G3', 'Months in the system by arrival rate', 'Queues', '$A$6:$A$9', '$C$6:$C$9', name='Months', yt='Months', size=(480, 280), yfmt='0.0', ymin=0)
        k.col_chart(k.ws('Leadership'), 'G3', 'Leaders by style', 'Leadership', '$A$14:$A$17', '$B$14:$B$17', name='Leaders', yt='Leaders', size=(440, 280), yfmt='0', ymin=0)
        k.col_chart(k.ws('Revenue'), 'F3', 'Gross margin: last year, this year, with the savings (%)', 'Revenue', '$A$19:$A$21', '$B$19:$B$21', name='Margin', yt='%', size=(480, 280), yfmt='0.0', ymin=0)
    cov('deploy', 'systems-thinking-queues-and-unintended-consequences', 'situational-leadership-and-intervention-styles', 'revenue-growth-margin-market-share-and-opportunity-cost')
    return ch

def training(x):
    s = x.sheet('Alignment', 'Which modules serve the goals and avoid overlap', {'A:A': 34, 'B:C': 22, 'D:F': 16})
    grid(x, s, 2, 0, ['Goal', 'Weight'], [[g, w] for g, w in A.GOALS.items()])
    ix = lambda c, r: 'INDEX($B$4:$B$7,MATCH(%s%d,$A$4:$A$7,0))' % (c, r)
    rows = [[m, g1, g2, rel, ov, F('=%s*D%d+%s*D%d/2-2*E%d' % (ix('B', 11 + i), 11 + i, ix('C', 11 + i), 11 + i, 11 + i), sc, 'n2')] for i, (m, g1, g2, rel, ov, sc) in enumerate(A.SCORE)]
    grid(x, s, 9, 0, ['Module', 'Main goal', 'Second goal', 'Relevance (1 to 3)', 'Overlap (0 to 3)', 'Score'], rows)
    kv(x, s, 17, 0, [('Top module', F('=INDEX(A11:A16,MATCH(MAX(F11:F16),F11:F16,0))', A.TOP[0], 'b')), ('Lowest module', F('=INDEX(A11:A16,MATCH(MIN(F11:F16),F11:F16,0))', A.BOT[0], 'b')), ('Modules with heavy overlap (3)', F('=COUNTIF(E11:E16,">=3")', len(A.DUP), 'b'))])
    def ch(k): k.col_chart(k.ws('Alignment'), 'H3', 'Alignment score by module', 'Alignment', '$A$11:$A$16', '$F$11:$F$16', name='Score', yt='Score', size=(520, 300), yfmt='0', ymin=0)
    cov('training', 'align-training-with-strategy-and-existing-tools')
    return ch
