"""Footer redesign and site icon strings shared by apply_lab_theme.py and apply_lab_shell.py."""
import re
CTA = '<p class="ft-cta"><a class="ft-btn" href="/#contact" data-contact>Get in Touch</a><a href="mailto:brief@praisekoobee.com">brief@praisekoobee.com</a><a href="https://www.linkedin.com/in/praisekoobee/" rel="me noopener" target="_blank">LinkedIn</a></p>'
ICON = '<link rel="icon" type="image/svg+xml" href="/favicon.svg"><link rel="icon" type="image/x-icon" href="/favicon.ico" sizes="16x16 32x32 48x48"><link rel="icon" type="image/png" sizes="48x48" href="/favicon-48x48.png"><link rel="icon" type="image/png" sizes="192x192" href="/favicon-192x192.png"><link rel="apple-touch-icon" href="/apple-touch-icon.png">'
BAND = '<div class="ft-band"><div class="ft-band-t"><p class="ft-band-h">Discuss Your Operational Challenge</p><p class="ft-band-p">I work against a defined problem with a measurable exit.</p></div><div class="ft-band-a"><a class="ft-btn" href="/#contact" data-contact>Get in Touch</a></div></div>'
BOT = '<div class="fbot"><span>&copy; 2026 Praise Koobee</span><span class="fb-links"><a href="mailto:brief@praisekoobee.com">brief@praisekoobee.com</a><a href="https://www.linkedin.com/in/praisekoobee/" rel="me noopener" target="_blank">LinkedIn</a></span></div>'
def new_footer(s):
    """Footer redesign: closing band with the invitation, an even link grid, slim bottom bar. Duplicate links (Contact, LinkedIn, second Get in Touch) are dropped from the columns; each stays reachable from the band or the bottom bar."""
    if 'class="ft-band"' in s or '<footer>' not in s or 'class="ft-brand"' not in s: return s
    s = re.sub(r'<p class="ft-cta">.*?</p>', '', s, count=1, flags=re.S)
    a, b = s.split('<footer>', 1)
    f, c = b.split('</footer>', 1)
    f = f.replace('<div class="ft">', BAND + '<div class="ft">', 1)
    f = re.sub(r'<li><a href="/#contact" data-contact>(?:Get in Touch|Contact)</a></li>', '', f)
    f = re.sub(r'<li><a href="https://www\.linkedin\.com/in/praisekoobee/"[^>]*>LinkedIn</a></li>', '', f)
    f = re.sub(r'<div class="fbot">.*?</div>', BOT, f, count=1, flags=re.S)
    return a + '<footer>' + f + '</footer>' + c
