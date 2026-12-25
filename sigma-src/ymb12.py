"""Master Black Belt gap lessons, batch M12 (Domain VI: qualitative analysis, response surface and other designs, data management and predictive methods, DFSS concepts). Original wording; invented Prairie Works data; every number is computed here."""
from ymbq import *
from scipy import optimize as _opt
from collections import Counter
import itertools
LESSONS = []
R12 = np.random.default_rng(1212)

# ===== VI.B qualitative analysis: affinity diagram and force field analysis
CMT = [('Handover notes are incomplete', 'Information'), ('Nobody knows who owns the changeover checklist', 'Ownership'), ('Spare parts are in three locations', 'Materials'), ('Shift leads give different instructions', 'Ownership'), ('Tooling is returned dirty', 'Materials'), ('The schedule changes after the meeting', 'Information'), ('No time to prepare the next product', 'Time'), ('Checklist is on paper and often lost', 'Information'), ('Crew is pulled to cover absences', 'Time'), ('Parts are not labelled', 'Materials'), ('Supervisor approves each step', 'Ownership'), ('Operators learn the sequence by watching', 'Training'), ('Changes are not logged', 'Information'), ('New starters get one day of training', 'Training'), ('Tools are borrowed and not returned', 'Materials'), ('Meetings run past the changeover start', 'Time'), ('Two crews do the same task differently', 'Ownership'), ('Labels differ between lines', 'Materials'), ('The checklist has not been updated in years', 'Information'), ('Nobody checks the first part against the standard', 'Training')]
TH = Counter(t for _c, t in CMT); NC_ = len(CMT); TOPT = TH.most_common(1)[0]; CUMT = TH.most_common(2); TOP2 = 100 * sum(c for _t, c in CUMT) / NC_
FORCE_D = [('Customers complain about delays', 4), ('Saves 40 minutes per changeover', 5), ('Operators ask for a clear method', 3)]
FORCE_R = [('Short staffing this quarter', 4), ('Previous attempt failed', 3), ('Supervisors fear a loss of control', 2), ('Tooling is not ready', 2)]
FD, FR = sum(w for _n, w in FORCE_D), sum(w for _n, w in FORCE_R); NETF = FD - FR
L = (h('A case from the plant: twenty comments, one picture') + p('A team collected %d comments about changeovers on cards %s. An <b>affinity diagram</b> groups cards by meaning, without pre-set categories: read each, place it next to the ones that feel alike, then name the group.' % (NC_, TIT))
    + tbl('Comments by group', ['Group', 'Comments', 'Share'], [(t, c, '%.0f%%' % (100 * c / NC_)) for t, c in TH.most_common()])
    + p('The largest group is <b>%s</b> (%d of %d comments); the top two groups account for <b>%.0f%%</b>. Counting comments is a guide to emphasis, not to cost: a single comment about safety could outweigh ten about labels, so check the groups with the people who wrote them.' % (TOPT[0].lower(), TOPT[1], NC_, TOP2))
    + h('Force field analysis') + p('To decide whether to act, list the forces driving the change and those resisting it, and weight each from 1 to 5.')
    + tbl('Driving forces', ['Force', 'Weight'], FORCE_D) + tbl('Restraining forces', ['Force', 'Weight'], FORCE_R)
    + p('Driving total is %d and restraining %d, a net of <b>%+d</b>. The net is not the decision: the most useful step is to reduce the heaviest restraining forces (here, short staffing and the failed earlier attempt) or to strengthen a driver. Qualitative tools produce a shared picture and a list of what to test; follow them with data.' % (FD, FR, NETF))
    + PRAC('Run the affinity session silently, name the groups afterwards, and test the biggest group with data before acting.'))
LESSONS.append(Q(('VI', 'B'), 'qualitative-analysis-affinity-and-force-field', 'Qualitative analysis: affinity diagrams and force field analysis', 'Analyze',
    'Group comments with an affinity diagram, count them, and weigh driving and restraining forces for a change.',
    'Twenty comments and no agreement',
    'The changeover team had plenty of opinions and no shared view. The Master Black Belt must turn them into groups and a decision.',
    'Group comments, count shares, and net the forces.', L,
    ('A second setting: a hospital', 'A ward groups nurse comments about handover into information, time and ownership, then weighs forces for a new handover form; short staffing is the restraining force to fix first.'), 'Qualitative tools give shape; data give size.',
    tbl('Summary %s' % TIT, ['Quantity', 'Value'], [('Largest group', TOPT[0]), ('Top two share', '%.0f%%' % TOP2), ('Net force', '%+d' % NETF)]),
    [('n_c', 'Comments in the largest group', TOPT[1], 0.1, 'Count the cards.'), ('n_t', 'Share of comments in the top two groups (percent)', round(TOP2), 1, 'Add and divide.'), ('n_d', 'Total driving force', FD, 0.1, 'Add the weights.'), ('n_n', 'Net force (driving minus restraining)', NETF, 0.1, 'Subtract.')],
    'th %s fd %d fr %d net %d.' % (dict(TH), FD, FR, NETF),
    ('A single safety comment sits in a group of ten about labels. How do you treat it?', ['Count it as one.', 'Treat it separately and check it with the author, since the cost is not proportional to the count.', 'Remove it.'], 1, ['Risk is not count.', 'Right.', 'No.']),
    ('Write four or five sentences recommending the next step from the diagram and the forces.', '<p>\u201cThe comments fall into five groups, led by %s with %d of %d; the top two groups hold %.0f%% of the comments. The force field nets %+d, driven by the 40-minute saving and the customer complaints, and held back mainly by short staffing and the memory of the failed earlier attempt. I propose to arrange cover for the crew on one line, test the checklist there, and review in four weeks.\u201d</p>' % (TOPT[0].lower(), TOPT[1], NC_, TOP2, NETF), ['Uses the group counts', 'Names the forces that matter', 'Proposes a test']),
    dict(kind='table', caption='Affinity groups and forces.', cols=['Group or force', 'Count or weight'], rows=6, req=3),
    [('An affinity diagram groups:', 'Items by similarity of meaning', 'Items by size', 'Items by date'), ('A force field analysis weighs:', 'Driving and restraining forces', 'Costs and benefits only', 'Supplier scores'), ('Counting comments tells you:', 'Emphasis, not cost', 'Exact cost', 'Nothing')],
    'Run an affinity session on a problem your team debates.', 'Which decision did your team make from a list of opinions that was never grouped?',
    [('Affinity diagram', 'A grouping of ideas by similarity, with group names.'), ('Force field analysis', 'A weighing of forces for and against a change.'), ('Driving force', 'A factor pushing a change forward.'), ('Restraining force', 'A factor holding a change back.')],
    [('Collect cards.', 'One idea per card.'), ('Group silently.', 'Then name the groups.'), ('Count and review.', 'Check with authors.'), ('Weigh the forces.', 'Driving and restraining.'), ('Choose the first test.', 'Reduce the heaviest restraint.')],
    ('Drivers: 5, 4, 2. Restraints: 4, 4, 3. What is the net force and what do you do?', '<p>Drivers 11, restraints 11: net 0. Reduce the biggest restraints (4 and 4) or strengthen a driver before proceeding.</p>'),
    ('analytics', 'the comment cards, groups and force field.')))

# ===== VI.C response surface and other designs
CC = [(-1, -1), (1, -1), (-1, 1), (1, 1), (-1.414, 0), (1.414, 0), (0, -1.414), (0, 1.414), (0, 0), (0, 0), (0, 0), (0, 0), (0, 0)]
def yield_(x1, x2): return 80 + 4.0 * x1 + 2.5 * x2 - 3.0 * x1 ** 2 - 2.0 * x2 ** 2 + 1.2 * x1 * x2
YR = np.array([yield_(a, b) + R12.normal(0, 0.5) for a, b in CC])
Xr = np.array([[1, a, b, a * a, b * b, a * b] for a, b in CC]); BR, *_ = np.linalg.lstsq(Xr, YR, rcond=None)
H = np.array([[2 * BR[3], BR[5]], [BR[5], 2 * BR[4]]]); XS = np.linalg.solve(-H, [BR[1], BR[2]]); YS_ = float(BR[0] + 0.5 * (BR[1] * XS[0] + BR[2] * XS[1])); EIG = np.linalg.eigvalsh(H)
NATURE = 'maximum' if (EIG < 0).all() else ('minimum' if (EIG > 0).all() else 'saddle')
RES_R = YR - Xr @ BR; DF_R = len(YR) - 6; S_R = float(np.sqrt((RES_R ** 2).sum() / DF_R)); CP = YR[8:]; PURE = float(CP.var(ddof=1)); R2_R = 1 - float((RES_R ** 2).sum() / ((YR - YR.mean()) ** 2).sum())
T1, T2 = 60.0 + 10.0 * XS[0], 5.0 + 1.0 * XS[1]
CAND = {'Full factorial, 5 factors': 2 ** 5, 'Half fraction (resolution V), 5 factors': 2 ** 4, 'Central composite, 2 factors': 13, 'Box-Behnken, 3 factors': 15, 'Latin square, 4 levels': 16, 'Balanced incomplete block (7 treatments, blocks of 3)': 21}
TG_T, TG_D, TG_C = 50.0, 2.0, 20.0; TG_K = TG_C / TG_D ** 2
TG = {'Process A (on target, wide)': (50.0, 1.0), 'Process B (off target, narrow)': (50.8, 0.5)}
TGL = {n: TG_K * (sd ** 2 + (m - TG_T) ** 2) for n, (m, sd) in TG.items()}; TGSN = {n: 10 * float(np.log10(m ** 2 / sd ** 2)) for n, (m, sd) in TG.items()}
TG_ADJ = TG_K * 0.5 ** 2
LSQ = [[(i + j) % 4 for j in range(4)] for i in range(4)]; LSQ_OK = all(sorted(r) == [0, 1, 2, 3] for r in LSQ) and all(sorted(c) == [0, 1, 2, 3] for c in zip(*LSQ))
BIBD = [(1, 2, 4), (2, 3, 5), (3, 4, 6), (4, 5, 7), (5, 6, 1), (6, 7, 2), (7, 1, 3)]
PAIRS = Counter(frozenset(p_) for b_ in BIBD for p_ in itertools.combinations(b_, 2)); LAMB = set(PAIRS.values()); REP = Counter(x for b_ in BIBD for x in b_)
L = (h('A case from the plant: the best setting is somewhere between the runs') + p('Two factors, temperature and time, affect yield. Earlier two-level experiments showed curvature, so a <b>response surface</b> design adds axial points and centre points to fit a second-order model: a central composite design in coded units (-1.414 to +1.414) of %d runs, five of them at the centre %s.' % (len(CC), TIT))
    + tbl('Fitted model: yield = b0 + b1 x1 + b2 x2 + b11 x1^2 + b22 x2^2 + b12 x1 x2', ['Term', 'Coefficient'], [(n, '%.2f' % b) for n, b in zip(['Constant', 'x1 (temperature)', 'x2 (time)', 'x1 squared', 'x2 squared', 'x1 x2'], BR)])
    + p('Both squared terms are negative and the Hessian is negative definite (eigenvalues %.2f and %.2f), so the surface has a <b>%s</b> at coded x1 = %.2f, x2 = %.2f: temperature of %.1f degrees and %.1f hours, with a predicted yield of <b>%.1f</b>. R-squared is %.3f, the residual standard deviation %.2f, and the five centre points give a pure-error standard deviation of %.2f, a basis for a lack-of-fit check. Confirm with two runs at the optimum before trusting it.' % (EIG[0], EIG[1], NATURE, XS[0], XS[1], T1, T2, YS_, R2_R, S_R, np.sqrt(PURE)))
    + h('When to use the other designs') + tbl('Choosing among designs', ['Design', 'Use when', 'Runs for the example'], [(k, u, v) for (k, v), u in zip(CAND.items(), ['Few factors, interactions matter', 'Many factors, high-order interactions unlikely', 'Two or three continuous factors, optimum wanted', 'Three factors, no corner runs wanted (safety, cost)', 'Two blocking factors, each at four levels, no interaction', 'Blocks smaller than the number of treatments'])])
    + tbl('More structures to recognize', ['Design', 'What it is for'], [('Mixture experiment', 'The factors are proportions that sum to 1 (a blend); the model has no constant term'), ('Evolutionary operation (EVOP)', 'Small planned changes made during normal production, run cycle after cycle to learn without scrap'), ('Split-plot', 'A hard-to-change factor (oven temperature) is applied to a whole plot and an easy factor (recipe) within it; two error terms'), ('Taguchi design', 'Orthogonal arrays that include a noise factor, to find settings that are robust to it'), ('Computer-generated (D-optimal)', 'Irregular regions or constraints, the software picks runs that give the most information'), ('Definitive screening', 'Many factors in few runs, with some curvature detection')])
    + h('Three of these designs worked through') + p('<b>Taguchi\u2019s loss function.</b> Quality is a loss that grows with the square of the distance from target: L = k (y - T)^2. If scrapping a part costs $%d at a tolerance of plus or minus %.0f, k = %.0f. The expected loss per part is k times (variance plus the squared offset from target). Process A is on target with standard deviation 1.0; process B is 0.8 off target with standard deviation 0.5.' % (TG_C, TG_D, TG_K))
    + tbl('Expected loss and signal-to-noise ratio (nominal is best, 10 log10 of mean squared over variance)', ['Process', 'Mean', 'Std. dev.', 'Expected loss per part ($)', 'S/N (dB)'], [(n, '%.1f' % m, '%.1f' % sd, '%.2f' % TGL[n], '%.1f' % TGSN[n]) for n, (m, sd) in TG.items()])
    + p('Process B has the higher signal-to-noise ratio and already the lower loss ($%.2f against $%.2f), but most of its loss is the offset, which is the cheap part to remove. Taguchi\u2019s two-step rule: first choose the factor settings that maximize the signal-to-noise ratio (a robust process), then use an adjustment factor to move the mean to target. After centring, process B costs <b>$%.2f</b> per part, a quarter of process A\u2019s loss, and the noise factors (such as ambient temperature) stay in the experiment as an outer array so robustness is tested, not assumed.' % (TGL['Process B (off target, narrow)'], TGL['Process A (on target, wide)'], TG_ADJ))
    + p('<b>A Latin square</b> blocks two nuisance factors (say operator and day) with four treatments: each treatment appears once in every row and column. The cyclic square %s has this property: %s, using 16 runs where a full crossing needs 64. <b>A balanced incomplete block design</b> is used when a block cannot hold every treatment: seven treatments in seven blocks of three, %s. Every treatment is replicated %s times, and every pair of treatments appears together in exactly <b>%s</b> block (%s), so comparisons are equally precise: that is the balance.' % (LSQ, 'verified' if LSQ_OK else 'not valid', ', '.join('{%s}' % ','.join(map(str, b_)) for b_ in BIBD), sorted(set(REP.values()))[0], sorted(LAMB)[0], 'checked over all 21 pairs' if len(PAIRS) == 21 else 'check failed'))
    + p('A <b>factor relationship diagram</b> sketches which factors are hard to change, which are fixed in a block, and which can be randomized, and decides between a fully randomized, a blocked and a split-plot design. Draw it before choosing the runs.')
    + PRAC('Say which factors are hard to change before choosing a design, and confirm any predicted optimum with runs at that point.'))
LESSONS.append(Q(('VI', 'C'), 'response-surface-and-other-design-structures', 'Response surface designs and when to use other designs', 'Apply',
    'Fit a second-order model from a central composite design, find the stationary point, and choose among mixture, EVOP, split-plot, Taguchi, D-optimal and screening designs.',
    'The optimum between the corners',
    'Two-level runs showed curvature, so the best setting must lie inside the box. The Master Black Belt must find it and say what other designs would be for.',
    'Fit a response surface, locate and classify the stationary point, compare run counts, and map situations to designs.', L,
    ('A second setting: a hospital', 'A pharmacy blends a solution from three components; a mixture design shows the best blend at 52, 30 and 18 percent, and an EVOP programme refines it during normal production.'), 'The design follows the problem.',
    tbl('Response surface results %s' % TIT, ['Quantity', 'Value'], [('Stationary point (coded)', '%.2f, %.2f' % (XS[0], XS[1])), ('Predicted yield', '%.1f' % YS_), ('Nature', NATURE), ('Residual sd', '%.2f' % S_R)]),
    [('n_tl', 'Expected loss per part of process B after centring ($, two decimals)', round(TG_ADJ, 2), 0.02, 'k times the variance, k = 5.'), ('n_x1', 'Coded x1 at the optimum (two decimals)', round(float(XS[0]), 2), 0.05, 'Solve the gradient to zero.'), ('n_x2', 'Coded x2 at the optimum (two decimals)', round(float(XS[1]), 2), 0.05, 'Same.'), ('n_y', 'Predicted yield at the optimum (one decimal)', round(YS_, 1), 0.3, 'Fitted model at the point.'), ('n_n', 'Runs in the central composite design', len(CC), 0.1, 'Count.')],
    'br %s xs %s ys %.3f eig %s nature %s s %.3f pure %.3f r2 %.4f.' % (BR.round(4).tolist(), XS.round(4).tolist(), YS_, EIG.round(3).tolist(), NATURE, S_R, np.sqrt(PURE), R2_R),
    ('Temperature takes a day to change, but recipes change quickly. Which design?', ['Fully randomized factorial.', 'Split-plot: temperature on whole plots, recipe within them.', 'A mixture design.'], 1, ['Too many temperature changes.', 'Right.', 'Not a blend.']),
    ('Write four or five sentences about the predicted optimum.', '<p>\u201cThe fitted surface has a %s at %.1f degrees and %.1f hours, predicting a yield of %.1f. R-squared is %.2f and the centre points show a pure-error standard deviation of %.2f. I recommend two confirmation runs at that point, and a small EVOP programme afterwards to track the optimum as raw material changes.\u201d</p>' % (NATURE, T1, T2, YS_, R2_R, np.sqrt(PURE)), ['States the optimum and its nature', 'Quotes the fit', 'Plans confirmation']),
    dict(kind='table', caption='Design selection for your own problem.', cols=['Situation', 'Design', 'Runs'], rows=5, req=3),
    [('A mixture experiment is used when:', 'The factors are proportions that sum to one', 'Factors are temperatures', 'Nothing is measured'), ('A split-plot has:', 'Two error terms for hard and easy factors', 'No error', 'One level'), ('Centre points give:', 'A pure-error estimate and a curvature check', 'Nothing', 'The mean only')],
    'Choose a design for one of your hard-to-change factors and draw its factor relationship diagram.', 'Which of your experiments ignored a factor that is hard to change?',
    [('Central composite design', 'A design with factorial, axial and centre points for a second-order model.'), ('Stationary point', 'The point where the fitted surface is flat.'), ('Split-plot', 'A design with whole-plot and subplot factors.'), ('EVOP', 'Evolutionary operation: small changes made in normal production.')],
    [('Draw the factor relationship diagram.', 'Hard and easy factors.'), ('Choose the design.', 'Fit to the question.'), ('Run and fit the model.', 'Second order if curved.'), ('Find and classify the optimum.', 'Eigenvalues.'), ('Confirm.', 'Runs at the optimum.')],
    ('A fitted surface has a positive Hessian eigenvalue and a negative one. What is the stationary point?', '<p>A saddle: the response rises in one direction and falls in the other, so it is neither a maximum nor a minimum; use a ridge analysis or a constrained optimum.</p>'),
    ('analytics', 'the central composite data, the fit and the design-selection table.')))

# ===== VI.D enterprise data management and predictive methods
NR_ = 500
CUST = np.arange(1, NR_ + 1); CUST[R12.choice(NR_, 10, replace=False)] = R12.integers(1, 50, 10); AMT = R12.normal(100, 20, NR_); AMT[R12.random(NR_) < 0.04] = np.nan
AGE = R12.normal(40, 10, NR_); AGE[R12.random(NR_) < 0.015] = -1
DATEOK = R12.random(NR_) > 0.03; LAG = np.where(R12.random(NR_) < 0.08, R12.integers(5, 12, NR_), R12.integers(0, 2, NR_))
COMP = 100 * float(1 - np.isnan(AMT).mean()); UNIQ = 100 * len(set(CUST.tolist())) / NR_; VALID = 100 * float(((AGE >= 18) & (AGE <= 100)).mean()); TIME_ = 100 * float((LAG <= 2).mean()); CONF = 100 * float(DATEOK.mean())
DQ = [('Completeness (amount present)', COMP), ('Uniqueness (distinct order ids)', UNIQ), ('Validity (age between 18 and 100)', VALID), ('Timeliness (loaded within 2 days)', TIME_), ('Conformity (date format valid)', CONF)]
NT_ = 400; A = R12.normal(0, 1, NT_); B = R12.normal(0, 1, NT_); C = R12.normal(0, 1, NT_)
YT = ((0.9 * A + 0.5 * B + 0.8 * (B > 0) * C + R12.normal(0, 0.5, NT_)) > 0.4).astype(int)
def gini(y): p_ = y.mean() if len(y) else 0; return 2 * p_ * (1 - p_)
def best_split(X, y):
    best = (None, None, 1e9)
    for j in range(X.shape[1]):
        for th in np.percentile(X[:, j], range(10, 91, 10)):
            l, r = y[X[:, j] <= th], y[X[:, j] > th]
            if len(l) < 10 or len(r) < 10: continue
            g = (len(l) * gini(l) + len(r) * gini(r)) / len(y)
            if g < best[2]: best = (j, float(th), g)
    return best
def grow(X, y, depth):
    if depth == 0 or len(y) < 25 or y.min() == y.max(): return int(y.mean() >= 0.5)
    j, th, _g = best_split(X, y)
    if j is None: return int(y.mean() >= 0.5)
    m = X[:, j] <= th; return (j, th, grow(X[m], y[m], depth - 1), grow(X[~m], y[~m], depth - 1))
def predict(t, x):
    while isinstance(t, tuple): t = t[2] if x[t[0]] <= t[1] else t[3]
    return t
XT = np.column_stack([A, B, C]); TRN_ = np.arange(NT_) < 280; TST_ = ~TRN_
SPL = best_split(XT[TRN_], YT[TRN_]); G0 = gini(YT[TRN_]); GAIN = G0 - SPL[2]; NAMES = ['A', 'B', 'C']
TREE = grow(XT[TRN_], YT[TRN_], 2); ACC1 = float(np.mean([predict(TREE, x) == y for x, y in zip(XT[TST_], YT[TST_])]))
VOTES = np.zeros(TST_.sum()); NTREE = 51
for k in range(NTREE):
    idx = R12.choice(np.where(TRN_)[0], TRN_.sum(), replace=True); cols = np.sort(R12.choice(3, 2, replace=False))
    t = grow(XT[idx][:, cols], YT[idx], 2); VOTES += np.array([predict(t, x[cols]) for x in XT[TST_]])
ACC_E = float(((VOTES >= NTREE / 2).astype(int) == YT[TST_]).mean()); BASE = max(YT[TST_].mean(), 1 - YT[TST_].mean())
L = (h('A case from the company: can we trust the data, and what can it predict?') + p('Data management comes before models. An enterprise needs governance (who owns each field and decides its definition), architecture (where data live and how they move), life-cycle management (retention and deletion), quality checks, metadata (what each field means), master data (one agreed record of a customer or a part), privacy and security. Here, quality dimensions are scored on 500 order records %s.' % TIT)
    + tbl('Data quality scores', ['Dimension', 'Score'], [(n, '%.1f%%' % v) for n, v in DQ])
    + p('The weakest dimension is %s (%.1f%%). Fix at source: a required field, a lookup instead of free text, a load that checks the timestamp. A score is only useful with an owner and a target.' % (min(DQ, key=lambda r: r[1])[0].split(' (')[0].lower(), min(v for _n, v in DQ)))
    + h('Predictive methods you need to recognize') + tbl('When to use each', ['Method', 'What it does', 'Use when', 'Watch for'], [('Decision tree', 'Splits the data by the question that best separates outcomes', 'Rules must be explained to operators', 'Instability: small data changes give different trees'), ('Random forest, boosted trees', 'Many trees combined by vote or by correction', 'Accuracy matters more than a simple rule', 'Harder to explain; needs held-out data'), ('Neural network', 'Layers of weighted sums with nonlinear steps', 'Very many inputs, large data, images or sound', 'Needs much data; hard to explain'), ('Partial least squares', 'Finds a few components that predict the response from many correlated inputs', 'More inputs than runs, or collinear spectra', 'Choose the number of components by validation'), ('Text analytics', 'Turns words into counts or topics', 'Comments, maintenance notes, complaints', 'Spelling, jargon, context'), ('Image or pattern recognition', 'Learns to classify pictures or signals', 'Visual inspection, vibration signatures', 'Needs labelled examples; lighting and camera changes')])
    + p('A small worked example of the first two. A tree is grown on 280 records with three inputs. The best first split is on <b>%s</b> at %.2f, lowering the Gini impurity from %.3f to %.3f (a gain of %.3f). A two-level tree grown on all 280 records is right %.1f%% of the time on 120 held-out records; always guessing the common class gives %.1f%%. A forest of %d two-level trees, each grown on a random resample with two of the three inputs and voting together, is right <b>%.1f%%</b>. %s' % (NAMES[SPL[0]], SPL[1], G0, SPL[2], GAIN, 100 * ACC1, 100 * BASE, NTREE, 100 * ACC_E, 'The forest wins by averaging many different weak models, at the price of the readable rule.' if ACC_E > ACC1 else 'Here the forest does not beat the single tree: more complexity is not automatically better, and the readable tree is the sensible choice.'))
    + PRAC('Score data quality before modelling, start with a tree that people can read, and move to a forest only if the held-out gain justifies the lost clarity.'))
LESSONS.append(Q(('VI', 'D'), 'data-management-elements-and-predictive-methods', 'Enterprise data management and predictive methods', 'Understand',
    'Name the elements of enterprise data management, score data quality, and choose among decision trees, forests, neural networks, PLS, text and image methods.',
    'The model that learned the data entry habits',
    'A model predicted late orders well until someone showed that it was keying on a field entered after the fact. The Master Black Belt must set the data rules and choose the method.',
    'Score quality dimensions, grow a tree, and compare a forest on held-out data.', L,
    ('A second setting: a hospital', 'A hospital builds a master patient index, scores completeness and timeliness of each feed, and uses a small tree to flag readmission risk that nurses can read, with a forest as a benchmark.'), 'Governance first, then the simplest model that works.',
    tbl('Quality and model results %s' % TIT, ['Measure', 'Value'], [('Completeness', '%.1f%%' % COMP), ('Validity', '%.1f%%' % VALID), ('Two-level tree accuracy', '%.1f%%' % (100 * ACC1)), ('Forest accuracy', '%.1f%%' % (100 * ACC_E))]),
    [('n_c', 'Completeness score (percent, one decimal)', round(COMP, 1), 0.2, 'Records with an amount over all records.'), ('n_v', 'Validity score (percent, one decimal)', round(VALID, 1), 0.2, 'Ages from 18 to 100.'), ('n_g', 'Gini gain of the best first split (three decimals)', round(GAIN, 3), 0.005, 'Impurity before minus after.'), ('n_f', 'Forest accuracy on the held-out set (percent, one decimal)', round(100 * ACC_E, 1), 1.5, 'Majority vote of 51 two-level trees.')],
    'dq %s split %s gini %.4f %.4f acc %.4f ens %.4f base %.4f.' % ([round(v, 2) for _n, v in DQ], SPL, G0, SPL[2], ACC1, ACC_E, BASE),
    ('The forest beats the tree by one point but no one can explain it. What do you do?', ['Deploy the forest.', 'Weigh the one-point gain against the cost of not being able to explain decisions; keep the tree unless the gain matters.', 'Remove both.'], 1, ['Maybe not worth it.', 'Right.', 'No.']),
    ('Write four or five sentences recommending a method.', '<p>\u201cData quality is weakest on %s, so I will fix that at source first. A two-level tree already reaches %.0f%% on held-out data, and a forest of %d trees reaches %.0f%% against %.0f%% for always guessing the common class. I recommend the readable tree for operations, with the forest kept as a benchmark and reviewed quarterly.\u201d</p>' % (min(DQ, key=lambda r: r[1])[0].split(' (')[0].lower(), 100 * ACC1, NTREE, 100 * ACC_E, 100 * BASE), ['Starts with data quality', 'Compares to the baseline', 'Recommends with a review']),
    dict(kind='table', caption='Data quality scorecard.', cols=['Dimension', 'Score', 'Owner', 'Target'], rows=5, req=3),
    [('Master data means:', 'One agreed record of a customer or part', 'A big database', 'A backup'), ('Partial least squares is useful when:', 'There are many correlated inputs and few runs', 'There is one input', 'There is no response'), ('A forest improves a tree by:', 'Combining many trees', 'Removing data', 'Using one split')],
    'Score one of your data feeds on completeness, uniqueness, validity, timeliness and conformity.', 'Which model of yours predicts from a field entered after the outcome is known?',
    [('Data governance', 'Who owns data, defines it and decides its use.'), ('Master data', 'The single agreed record of a core entity.'), ('Gini impurity', 'A measure of how mixed the classes are at a node.'), ('Random forest', 'A combination of many trees trained on resampled data.')],
    [('Name the owner of each field.', 'Governance.'), ('Score quality.', 'Five dimensions.'), ('Fix at source.', 'Rules and lookups.'), ('Start with a readable model.', 'Tree.'), ('Compare on held-out data.', 'Baseline and forest.')],
    ('A node has 40 of 100 records in class 1. What is its Gini impurity?', '<p>2 x 0.4 x 0.6 = 0.48.</p>'),
    ('analytics', 'the data quality scorecard and the tree and forest example.')))

# ===== VI.E concept generation: TRIZ, morphology box, axiomatic design
MORPH = [('Feed', ['Gravity', 'Vibratory', 'Screw']), ('Positioning', ['Mechanical stop', 'Vision', 'Magnetic']), ('Sealing', ['Heat', 'Ultrasonic', 'Adhesive']), ('Inspection', ['Manual', 'Camera', 'Weight check'])]
NCOMB = int(np.prod([len(o) for _n, o in MORPH])); BAD = [('Gravity', 'Magnetic'), ('Screw', 'Adhesive'), ('Vision', 'Manual')]
import itertools
COMBOS = list(itertools.product(*[o for _n, o in MORPH]))
def ok(c): return not any(a in c and b in c for a, b in BAD)
NOK = sum(1 for c in COMBOS if ok(c))
SCORES = {'Gravity': 3, 'Vibratory': 4, 'Screw': 3, 'Mechanical stop': 3, 'Vision': 5, 'Magnetic': 2, 'Heat': 4, 'Ultrasonic': 5, 'Adhesive': 2, 'Manual': 1, 'Camera': 5, 'Weight check': 3}
BESTC = max((c for c in COMBOS if ok(c)), key=lambda c: sum(SCORES[x] for x in c)); BESTS = sum(SCORES[x] for x in BESTC)
FRS = ['FR1 Seal strength', 'FR2 Cycle time', 'FR3 Scrap']; DPS = ['DP1 Sealing energy', 'DP2 Conveyor speed', 'DP3 Camera threshold']
DM = np.array([[1, 0, 0], [0, 1, 0], [0, 1, 1]]); DM2 = np.array([[1, 1, 0], [0, 1, 1], [1, 0, 1]])
def kind(M):
    off = M.copy(); np.fill_diagonal(off, 0)
    if not off.any(): return 'uncoupled'
    if (np.triu(M, 1) == 0).all() or (np.tril(M, -1) == 0).all(): return 'decoupled'
    return 'coupled'
K1, K2 = kind(DM), kind(DM2)
TRIZ = [('Strength of the part', 'Weight of the part', 'Segmentation, local quality, composite materials'), ('Speed', 'Precision', 'Prior action, dynamics, feedback'), ('Productivity', 'Waste', 'Preliminary action, the other way round, cushion in advance')]
L = (h('A case from the plant: a new sealing station, and a hundred ideas') + p('The Define phase of a design project ends with a customer-ranked list of requirements. The next step is to generate many concepts, then choose. Three tools help.')
    + h('Morphology box') + p('List the functions of the machine and the ways to do each. A concept is one choice from each row.')
    + tbl('Morphology box', ['Function', 'Options'], [(n, ', '.join(o)) for n, o in MORPH])
    + p('There are 3 x 3 x 3 x 3 = <b>%d</b> combinations. Three incompatibilities (%s) remove some, leaving <b>%d</b>. Scoring each option from 1 to 5 against the requirements and adding gives the best feasible concept: <b>%s</b>, with a score of %d. The point is not the score: it is that a team that sees 81 combinations stops arguing about the first idea.' % (NCOMB, '; '.join('%s with %s' % b for b in BAD), NOK, ', '.join(BESTC).lower(), BESTS))
    + h('TRIZ') + p('TRIZ starts from the observation that inventive solutions repeat a small set of principles. When improving one parameter worsens another (a technical contradiction), look up the principles used before:')
    + tbl('Technical contradictions and the principles that resolved them (examples)', ['Improve', 'Without worsening', 'Principles to try'], TRIZ)
    + h('Axiomatic design') + p('Axiomatic design maps functional requirements (FR) to design parameters (DP) with a design matrix. The independence axiom says each FR should be satisfied by one DP, so the best matrix is diagonal (uncoupled).')
    + tbl('Design matrices (1 = the DP affects the FR)', ['', 'DP1', 'DP2', 'DP3'], [(FRS[i],) + tuple(int(x) for x in DM[i]) for i in range(3)])
    + p('The first matrix is <b>%s</b>: it can be tuned in the order DP1, DP2, DP3 without iteration. A second candidate, with ones on the off-diagonal in a loop, is <b>%s</b>: every parameter change disturbs another requirement, and tuning never converges.' % (K1, K2))
    + PRAC('Generate the concepts before choosing, resolve contradictions with known principles, and prefer designs whose matrix is diagonal or triangular.'))
LESSONS.append(Q(('VI', 'E'), 'concept-generation-triz-morphology-and-axiomatic-design', 'DFSS concept generation: morphology box, TRIZ and axiomatic design', 'Understand',
    'Generate concepts with a morphology box, resolve contradictions with TRIZ principles, and judge coupling with axiomatic design.',
    'The first idea that won',
    'A design team chose the first concept that was proposed and spent a year on rework. The Master Black Belt must show how to widen the set of concepts and test them.',
    'Count and score combinations, list principles for contradictions, and classify design matrices.', L,
    ('A second setting: a hospital', 'A hospital designs a medication cart; a morphology box of lock, drawer, scanner and display options gives 108 combinations, and an axiomatic check shows that the first design couples drawer size with scanner position.'), 'Many concepts, then a test of independence.',
    tbl('Concept results %s' % TIT, ['Quantity', 'Value'], [('Combinations', NCOMB), ('Feasible', NOK), ('Best score', BESTS), ('First matrix', K1)]),
    [('n_c', 'Combinations in the morphology box', NCOMB, 0.1, '3 x 3 x 3 x 3.'), ('n_f', 'Feasible combinations after the three exclusions', NOK, 0.1, 'Count those with no excluded pair.'), ('n_b', 'Highest feasible concept score', BESTS, 0.1, 'Sum the option scores.'), ('n_k', 'Number of nonzero off-diagonal entries in the second matrix', int((DM2 - np.diag(np.diag(DM2))).sum()), 0.1, 'Count the ones off the diagonal.')],
    'ncomb %d nok %d best %s %d k1 %s k2 %s.' % (NCOMB, NOK, BESTC, BESTS, K1, K2),
    ('Two requirements both depend on one parameter. What does axiomatic design suggest?', ['Accept it.', 'Add a parameter so each requirement has its own, or change the order of adjustment so the matrix is triangular.', 'Remove a requirement.'], 1, ['Coupled.', 'Right.', 'Not the customer\u2019s choice.']),
    ('Write four or five sentences recommending a concept and what to test first.', '<p>\u201cThe morphology box gives %d combinations and %d feasible ones. The best by score is %s, with %d points. The design matrix for this concept is %s, so we can tune in order without iteration. I propose a bench test of the ultrasonic seal and the camera inspection first, because both score high and have the most uncertainty.\u201d</p>' % (NCOMB, NOK, ', '.join(BESTC).lower(), BESTS, K1), ['Counts and scores options', 'Checks coupling', 'Chooses what to test']),
    dict(kind='table', caption='Concept scoring.', cols=['Function', 'Option', 'Score'], rows=4, req=3),
    [('A morphology box lists:', 'Functions and the ways to do each', 'Costs and dates', 'Teams and roles'), ('A decoupled design matrix is:', 'Triangular, so parameters can be set in order', 'Full', 'Empty'), ('A technical contradiction in TRIZ is:', 'Improving one parameter worsens another', 'A software fault', 'A supplier problem')],
    'Build a morphology box for a function in your next design.', 'Which concept did your last design team never write down?',
    [('Morphology box', 'A matrix of functions and options used to generate concepts.'), ('TRIZ', 'A set of inventive principles drawn from patent analysis.'), ('Axiomatic design', 'A design method based on independence of requirements.'), ('Design matrix', 'A map of which parameters affect which requirements.')],
    [('List functions.', 'What the product must do.'), ('List options.', 'Several per function.'), ('Combine and exclude.', 'Incompatible pairs.'), ('Resolve contradictions.', 'TRIZ principles.'), ('Check coupling.', 'Design matrix.')],
    ('A design has 4 functions with 3, 2, 5 and 2 options. How many combinations?', '<p>3 x 2 x 5 x 2 = 60.</p>'),
    ('analytics', 'the morphology box and the design matrix check.')))
