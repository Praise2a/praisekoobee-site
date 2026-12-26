"""Praise asked (2026-12-26) for the 'In practice: how this connects to Praise's method' section to come out of every belt lesson.
The section is a heading, one paragraph and a list or table, up to the next heading."""
import re
RX = re.compile(r'<h(\d)[^>]*>In practice: how this connects to Praise(?:\u2019|&rsquo;|&#8217;|\')s method</h\1>.*?(?=<h\d|</section>|\Z)', re.S)
def strip(v):
    if isinstance(v, str): return RX.sub('', v) if 'connects to Praise' in v else v
    if isinstance(v, list): return [strip(x) for x in v]
    if isinstance(v, tuple): return tuple(strip(x) for x in v)
    if isinstance(v, dict): return {k: strip(x) for k, x in v.items()}
    return v
def fix(lessons):
    for les in lessons:
        for k in list(les.keys()): les[k] = strip(les[k])
