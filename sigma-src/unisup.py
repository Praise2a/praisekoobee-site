"""Turn Unicode superscript and subscript characters in page text into real <sup>/<sub> so they render at a readable size
(the characters fall back to tiny glyphs in some fonts). Tags, attributes, SVG, script and style are left alone."""
import re
SUP = dict(zip('⁰¹²³⁴⁵⁶⁷⁸⁹⁺⁻⁼⁽⁾ⁿⁱᵏᵖ', '0123456789+-=()nikp'))
SUB = dict(zip('₀₁₂₃₄₅₆₇₈₉₊₋₌₍₎ₐₑₒₓₕₖₗₘₙₚₛₜ', '0123456789+-=()aeoxhklmnpst'))
RX = re.compile('[' + ''.join(SUP) + ']+|[' + ''.join(SUB) + ']+')
def _rep(m):
    s = m.group(0)
    if s[0] in SUP: return '<sup>' + ''.join(SUP[c] for c in s).replace('-', '&minus;') + '</sup>'
    return '<sub>' + ''.join(SUB[c] for c in s).replace('-', '&minus;') + '</sub>'
def convert(html):
    out = []; skip = 0
    for tok in re.split(r'(<[^>]+>)', html):
        if tok.startswith('<'):
            low = tok.lower()
            if re.match(r'<(svg|script|style|title|textarea)\b', low): skip += 1
            elif re.match(r'</(svg|script|style|title|textarea)>', low): skip = max(0, skip - 1)
            out.append(tok)
        else:
            out.append(tok if skip else RX.sub(_rep, tok))
    return ''.join(out)
