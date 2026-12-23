"""Adds Templates and Q&A to the Library dropdown (desktop and mobile) on every page that has it. Idempotent. Usage: python3 -I patch_menu.py <site root>"""
import sys,glob
root=sys.argv[1]; n=0
D0='<a class="ch" href="/library/glossary/">Glossary</a>'
D1=D0+'<a class="ch" href="/library/templates/">Templates</a><a class="ch" href="/library/qa/">Q&amp;A</a>'
M0='<a href="/library/glossary/">Glossary</a></div>'
M1='<a href="/library/glossary/">Glossary</a><a href="/library/templates/">Templates</a><a href="/library/qa/">Q&amp;A</a></div>'
for f in glob.glob(root+'/**/index.html',recursive=True):
    t=open(f,encoding='utf8').read()
    if 'has-lib' not in t or '/library/templates/"' in t: continue
    if t.count(D0)!=1 or t.count(M0)!=1: print('skip',f); continue
    open(f,'w',encoding='utf8').write(t.replace(D0,D1).replace(M0,M1)); n+=1
print('patched',n)
