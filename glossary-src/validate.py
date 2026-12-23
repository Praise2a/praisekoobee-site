#!/usr/bin/env python3 -I
import sys,os,re,json
sys.dont_write_bytecode=True
HERE=os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0,HERE)
import importlib.util
src=open(HERE+'/build.py').read().replace('\nmain()\n','\n')
ns={'__file__':HERE+'/build.py','__name__':'b'}; sys.argv=['x','/nonexistent']
exec(compile(src,'build.py','exec'),ns)
cons=ns['parse_all'](); cat=ns['catalog'](); REFS=ns['REFS']
COURSES={'waste','vsm','5s','std','pull','kaizen','oee','lb','jidoka','jishuken'}; GAMES={'floor','opf','smed','andon','vsmg','5sg'}
ids={c['id'] for c in cons}; errs=[]; warn=[]
nums={}
for c in cons:
    for n in c['nums']: nums.setdefault(n,[]).append(c['id'])
for n,cc,nm in cat:
    if len(nums.get(n,[]))!=1: errs.append('catalog %d (%s): mapped %s'%(n,nm,nums.get(n)))
for n in nums:
    if n<1 or n>348: errs.append('bad num %d'%n)
MIN={'short':50,'detail':120,'purpose':50,'how':50,'when':30,'example':80,'benefits':40,'limits':40}
for c in cons:
    i=c['id']
    if c['cls'] not in ns['CLASSES']: errs.append(i+': class '+c['cls'])
    if not 1<=c['cat']<=16: errs.append(i+': cat')
    SYS=bool(c.get('org'))
    if c['cat']==16 and not SYS: errs.append(i+': cat 16 needs org')
    if SYS:
        for k in ['short','detail','org','hist','philo','tps','benefits','limits','verified','ref']+[k for k in ns['SYSKEYS'] if k not in ('solve','innov','std','deploy')]:
            if not c.get(k,'').strip(): errs.append(i+': missing '+k)
        if c['nums'] and c['cat']==16: errs.append(i+': system entries carry no catalog number')
        continue
    for k in (['short','detail','purpose','ref'] if c['cls']=='Historical Term' else ns['req']):
        if not c.get(k,'').strip(): errs.append(i+': missing '+k)
    for k,m in MIN.items():
        if len(c.get(k,''))<m: warn.append('%s: thin %s (%d)'%(i,k,len(c.get(k,''))))
    if len(c.get('apply','').split(';'))<3: warn.append(i+': few apply steps')
    if len(c.get('mistakes','').split(';'))<2: warn.append(i+': few mistakes')
    for r in c.get('rel','').split():
        if r not in ids: errs.append('%s: rel %s unknown'%(i,r))
    for r in c.get('learn','').split():
        if r not in COURSES: errs.append(i+': course '+r)
    for r in c.get('play','').split():
        if r not in GAMES: errs.append(i+': game '+r)
    for r in c.get('ref','').split():
        if not (r.startswith('lex:') or r in REFS): errs.append(i+': ref '+r)
    if bool(c.get('formula'))!=bool(c.get('worked')): errs.append(i+': formula/worked pair')
    if re.search(r'TODO|TBD|placeholder|lorem',json.dumps(c),re.I): errs.append(i+': placeholder text')
print('concepts',len(cons),'catalog mapped',sum(1 for n in nums),'errors',len(errs),'thin warnings',len(warn))
for e in errs[:80]: print('ERR',e)
if '-w' in sys.argv or True:
    for w in warn[:int(os.environ.get('W','60'))]: print('WARN',w)
