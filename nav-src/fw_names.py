"""Function-first names for the Koobee Method frameworks (trial, 2026-12-27).
One place to change a name, sub-label or one-liner. Used by build_nav, build_pages, build_seo, build_method_extras and apply_function_names.
slug -> dict(name, sub, line, tag, tier, legacy)
 name   : function-first name shown first
 sub    : sub-label that keeps the legacy name visible ('' when the name already carries it)
 line   : one-liner for cards (checked against the framework's own page)
 tag    : short function tag for the menu and compact cards
 tier   : 'core' or 'support'
 legacy : the name used inside the detailed page body
"""
NAMES = {
 'g-framework': dict(name='Dual-Funnel Stage-Gate System', sub='G-Framework \u00b7 applies the Asymmetric Funnel', legacy='The G-Framework', tier='core',
   tag='Portfolio governance: gates G0 to G5, WIP limit at G3',
   line='Governs improvement and capital portfolios with a hard WIP limit at execution: new initiatives are pulled only when active work finishes, and nothing enters G1 without a business case tied to a strategic objective.'),
 'dift-index': dict(name='DIFT Downtime Index', sub='', legacy='DIFT Index', tier='core',
   tag='Downtime prioritization',
   line='Prioritizes unscheduled downtime by scoring duration, impact, frequency and trend, so limited engineering and maintenance effort goes to the costliest breakdowns, not just the loudest ones.'),
 'profit': dict(name='One-Page Gate Case', sub='powered by PROFIT', legacy='PROFIT', tier='core',
   tag='Business cases for gate and capital reviews',
   line='Standardizes capital and CI gate reviews into a single decision-first page: the problem, then the recommendation, then the options, financial impact, implementation and threats.'),
 'post-at-lab': dict(name='Actionable KPI Architecture', sub='POST AT LAB', legacy='POST AT LAB', tier='core',
   tag='KPI design',
   line='Tests every plant metric against nine checks, so each KPI has an owner, a target and a decision it triggers, instead of lagging reports nobody trusts.'),
 'petrol': dict(name='G2 Readiness Filter', sub='PETROL', legacy='PETROL', tier='support',
   tag='Feasibility check at G2',
   line='Screens out initiatives that are technically sound but operationally unworkable before they sit in the backlog as ready to pull, protecting scarce execution slots.'),
 'higher-sid': dict(name='Connected-Plant Maturity Model', sub='H.I.G.H.E.R. S.I.D.', legacy='H.I.G.H.E.R. S.I.D.', tier='support',
   tag='Systems thinking across departments',
   line='A systems-thinking framework of three phases and nine elements that shows how departments depend on each other, so leaders fix cross-department problems instead of optimizing isolated scorecards.'),
 '4d-approach': dict(name='4D Capital Revalidation Protocol', sub='4D Approach', legacy='The 4D Approach', tier='support',
   tag='Capital program requirements',
   line='Revalidates a requirements set fixed years earlier with the people who will use the facility, across four gates (Discover, Design, Decide, Deliver), before equipment is procured and installed.'),
 'scale': dict(name='SCALE', sub='', legacy='SCALE', tier='support',
   tag='Yield targets by product mix',
   line='Five stages, Screen, Calibrate, Agree, Launch and Evaluate, for setting yield targets by product mix, each ending in a gate. It sets and applies targets; it is not an improvement framework.'),
}
CORE_ORDER = ['g-framework', 'dift-index', 'profit', 'post-at-lab']
SUPPORT_ORDER = ['petrol', 'higher-sid', '4d-approach', 'scale']
def url(slug): return '/frameworks/%s/' % slug
def full(slug):
    n = NAMES[slug]; return n['name'] + (' (%s)' % n['sub'] if n['sub'] else '')
