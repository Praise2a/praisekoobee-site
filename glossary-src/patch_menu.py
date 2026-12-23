import sys,re,glob,os
root=sys.argv[1]
CARET='<svg viewBox="0 0 10 10" fill="none" aria-hidden="true"><path d="M1.5 3.5 5 7l3.5-3.5" stroke="currentColor" stroke-width="1.2"/></svg>'
DESK=('      <li class="has-drop has-lib"><a class="link" href="/library/glossary/" data-also="library-glossary">Library</a>'
 '<button class="caret" type="button" aria-expanded="false" aria-controls="libdrop" aria-label="Show the Library menu">'+CARET+'</button>\n'
 '        <div class="drop" id="libdrop"><div class="dp"><a class="ch" href="/library/glossary/">Glossary</a></div></div>\n      </li>\n')
MOB=('    <div class="mrow"><a class="m" href="/library/glossary/">Library</a><button class="msubt" type="button" aria-expanded="false" aria-controls="mlibsub" aria-label="Show the Library menu">'+CARET+'</button></div>\n'
 '    <div class="msub" id="mlibsub" hidden><div class="mls" id="mlib"><a href="/library/glossary/">Glossary</a></div></div>\n')
n=0
for f in glob.glob(root+'/**/index.html',recursive=True):
    t=open(f,encoding='utf8').read()
    if 'id="svcdrop"' not in t or 'has-lib' in t: continue
    a='      <li><a class="link" href="/advisory/">Advisory</a></li>\n'
    b='    <a class="m" href="/advisory/">Advisory</a>\n'
    assert t.count(a)==1 and t.count(b)==1,f
    t=t.replace(a,DESK+a).replace(b,MOB+b)
    i=t.rindex('</body>'); t=t[:i]+'<script src="/library-nav.js"></script>'+t[i:]
    assert 'library-nav.js' in t,f
    open(f,'w',encoding='utf8').write(t); n+=1
print('patched',n)
