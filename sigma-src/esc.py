"""HTML escape that keeps entities already written in the source (&minus; &times; &beta; and so on) instead of showing them as text."""
import re
_AMP = re.compile(r'&(?!(?:[a-zA-Z][a-zA-Z0-9]*|#[0-9]+|#x[0-9a-fA-F]+);)')
def escape(s, quote=True):
    s = _AMP.sub('&amp;', str(s)).replace('<', '&lt;').replace('>', '&gt;')
    if quote: s = s.replace('"', '&quot;').replace("'", '&#x27;')
    return s
