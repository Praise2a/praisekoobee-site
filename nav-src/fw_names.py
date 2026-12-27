"""Function-first names for the Koobee Method frameworks (Gemini's brief, approved by Praise 2026-12-27).
One place to change a name, sub-label or one-liner. Used by build_nav, build_pages, build_seo, build_method_extras and apply_function_names.
slug -> dict(name, sub, line, tag, tier, legacy)
 name   : function-first name shown first
 sub    : sub-label that keeps the legacy name visible ('' when the name already carries it)
 line   : one-liner for cards (Gemini's wording, exactly; SCALE's is our own)
 tag    : short function tag for the menu and compact cards
 tier   : 'core' or 'support'
 legacy : the name used inside the detailed page body
"""
NAMES = {
 'g-framework': dict(name='Dual-Funnel Stage-Gate System', sub='G-Framework', legacy='The G-Framework', tier='core', tag='Portfolio governance: gates G0 to G5, WIP limit at G3', line='Governs multi-site project portfolios with a hard WIP limit at execution—pulling new initiatives only when active work finishes and tying every gate to a strategic target.'),
 'dift-index': dict(name='DIFT Downtime Index', sub='', legacy='DIFT Index', tier='core', tag='Downtime prioritization', line='Prioritizes maintenance and reliability losses by scoring duration, impact, frequency, and trend—so capital targets the costliest breakdowns, not just the loudest ones.'),
 'profit': dict(name='One-Page Gate Case', sub='powered by PROFIT', legacy='PROFIT', tier='core', tag='Business cases for gate and capital reviews', line='Standardizes capital and CI gate reviews into a single decision-first page that pairs the recommendation with multi-criteria plant impact, options, financials, and threats.'),
 'post-at-lab': dict(name='Actionable KPI Architecture', sub='POST AT LAB', legacy='POST AT LAB', tier='core', tag='KPI design', line='Designs plant-floor metrics that trigger specific shift-level decisions rather than lagging reports nobody trusts.'),
 'petrol': dict(name='G2 Readiness Filter', sub='formerly PETROL', legacy='PETROL', tier='support', tag='Feasibility check at G2', line='Screens technically sound but operationally unworkable initiatives before they enter the backlog, protecting scarce engineering and maintenance execution slots.'),
 'higher-sid': dict(name='Connected-Plant Maturity Model', sub='H.I.G.H.E.R. S.I.D.', legacy='H.I.G.H.E.R. S.I.D.', tier='support', tag='Systems thinking across departments', line='Maps site-wide operational dependencies and maturity levels so leaders fix cross-department bottlenecks instead of optimizing isolated scorecards.'),
 '4d-approach': dict(name='4D Capital Revalidation Protocol', sub='4D Approach', legacy='The 4D Approach', tier='support', tag='Capital program requirements', line='Revalidates legacy specifications with the operators who will run the asset across four gates—Discover, Design, Decide, Deliver—before major capital is locked in.'),
 'scale': dict(name='SCALE', sub='', legacy='SCALE', tier='support', tag='Yield targets by product mix', line='Five stages, Screen, Calibrate, Agree, Launch and Evaluate, for setting yield targets by product mix, each ending in a gate. It sets and applies targets; it is not an improvement framework.'),
}
CORE_ORDER = ['g-framework', 'dift-index', 'profit', 'post-at-lab']
SUPPORT_ORDER = ['petrol', 'higher-sid', '4d-approach', 'scale']
CORE_TITLE = 'Core Operating Systems'
SUPPORT_TITLE = 'Supporting Gate Instruments'
def url(slug): return '/frameworks/%s/' % slug
def full(slug):
    n = NAMES[slug]; return n['name'] + (' (%s)' % n['sub'] if n['sub'] else '')
