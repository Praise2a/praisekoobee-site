"""Refresh only editorial header markup. Keep individual app shells and page styles."""
from pathlib import Path
import re
DIR=Path(__file__).resolve().parent
HEADER=(DIR/'editorial-header.html').read_text()
def sync(text):
    if 'id="dd-hub"' not in text:return text
    text,count=re.subn(r'<nav class="nav"[^>]*aria-label="Main".*?(?=<!-- pk-nav:end -->)',lambda _:HEADER,text,flags=re.S)
    assert count==1
    return re.sub(r'"/nav\.(css|js)(?:\?[^"]*)?"',r'"/nav.\1?v=transformation-r1"',text)
if __name__=='__main__':
    site=DIR.parent/'praisekoobee-github-pages'
    for p in site.rglob('*.html'):
        if re.match(r'(reliabilityworks/|lean-games/[^/]+/)',p.relative_to(site).as_posix()):continue
        old=p.read_text()
        new=sync(old)
        if new!=old:p.write_text(new)
