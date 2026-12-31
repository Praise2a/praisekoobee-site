#!/usr/bin/env python3
"""Regenerate unified search from published metadata, curriculum definitions and catalog.
No learner data, network calls or application execution. Run from repository root.
Requires Python lxml and Node.js (the site's code-generation toolchain).
"""
from pathlib import Path
from lxml import html
from urllib.parse import urlsplit, unquote
import subprocess,json,re,collections,gzip
ROOT=Path(__file__).resolve().parents[1]
P=ROOT/'praisekoobee-github-pages'
S=ROOT/'scripts'
out=P/'search/search-index.json'
data=json.loads(subprocess.check_output(['node',str(S/'search-source-data.cjs'),str(P)],text=True))
hx=html.fromstring((P/'learning-hub/index.html').read_bytes())
original=json.loads(hx.xpath('//*[@id="hx-data"]')[0].text)
catalog=json.loads((P/'simulators/catalog.json').read_text())['entries']
ss=json.loads((P/'six-sigma-sensei/ss-data.js').read_text().strip().removeprefix('window.SSDATA=').rstrip(';'))
records={}
def text(x):
 if x is None:return ''
 if not isinstance(x,str):return ''
 try:return ' '.join(html.fragment_fromstring(x,create_parent=True).text_content().split())
 except Exception:return ' '.join(x.split())
def unique(xs):
 return list(dict.fromkeys(x for x in (text(i) for i in xs) if x))
def add(url,title,desc,kind,group,meta='',keywords=(),related=(),extra=(),replace=False):
 u=urlsplit(url)
 if u.scheme or u.netloc or not u.path.startswith('/'):raise ValueError(url)
 p=P/unquote(u.path).lstrip('/')
 f=p/'index.html' if p.is_dir() else p
 if not f.is_file():raise ValueError('Broken path '+url)
 if u.path.endswith('/index.html'):url=u.path[:-10]+('#'+u.fragment if u.fragment else '')
 old=records.get(url)
 if old and not replace:
  old['k']=unique(old.get('k',[])+list(keywords)+([title] if title!=old['n'] else []))
  old['r']=unique(old.get('r',[])+list(related))
  old['g']=unique(old['g']+[group]+list(extra))
  if not old['d']:old['d']=text(desc)
  return
 if old:
  keywords=list(keywords)+old.get('k',[])+([old['n']] if old['n']!=title else [])
  related=list(related)+old.get('r',[])
  extra=list(extra)+old['g']
 records[url]={'u':url,'n':text(title),'d':text(desc)[:600],'t':kind,'g':unique([group]+list(extra))}
 for field,val in [('m',text(meta)),('k',unique(keywords)),('r',unique(related))]:
  if val:records[url][field]=val
GROUP={'Course':'Courses','Article':'Articles & case studies','Game':'Simulations','Lab':'Simulations','Method':'Frameworks','Template':'Templates','Reference':'Reference','Case study':'Articles & case studies','Toolkit':'Reference','Self-assessment':'Assessments'}
for r in original:
 add(r['u'],r['n'],r.get('d',''),r['t'],GROUP[r['t']],meta=' · '.join(filter(None,[r.get('l'),r.get('m')])))
# Exact source metadata for content pages not already represented. Exclude redirect-only and lesson routes.
for f in sorted(P.rglob('*.html')):
 if f.name not in ('index.html','help.html'):continue
 url='/'+f.relative_to(P).as_posix()
 if f.name=='index.html':url=url[:-10]
 if url in records or url=='/search/':continue
 d=html.fromstring(f.read_bytes())
 if d.xpath('//meta[translate(@http-equiv,"REFSH","refsh")="refresh"]') or d.xpath('//meta[@name="robots" and contains(@content,"noindex")]'):continue
 title=(d.xpath('string(//title)') or '').replace(' | Praise Koobee','').strip()
 if not title:continue
 desc=d.xpath('string(//meta[@name="description"]/@content)')
 # Help guide titles are generally clear; derive from app if help uses generic title.
 if f.name=='help.html' or url.startswith('/simulators/guides/'):
  app=records.get(url.removesuffix('help.html'))
  if app and 'help' not in title.lower():title=app['n']+' — Help Guide'
  kind='Help guide';group='Help guides'
 elif url.startswith('/six-sigma-sensei/') and url.count('/')>=6:continue
 elif re.search(r'/(practice|project|assessment|start-here|manual|facilitator-guide|reference)/$',url) and url.startswith('/six-sigma-sensei/'):
  kind='Course resource';group='Assessments' if re.search('/practice/|/project/',url) else 'Courses'
 elif url.startswith('/six-sigma-sensei/'):kind='Course';group='Courses'
 elif url.startswith('/leadership-case-studies/') or url.startswith('/learning-hub/articles/'):kind='Case study' if 'case-studies' in url else 'Article';group='Articles & case studies'
 elif url.startswith('/frameworks/'):kind='Framework';group='Frameworks'
 elif url.startswith('/library/templates/'):kind='Template';group='Templates'
 elif url.startswith('/lean-sensei/'):kind='Course';group='Courses'
 elif url.startswith('/learning-hub/case-studies/'):kind='Case study';group='Articles & case studies'
 elif url.startswith('/consulting/'):kind='Toolkit';group='Reference'
 elif url.startswith('/library/'):kind='Reference';group='Reference'
 elif url.startswith('/assessment/'):kind='Assessment';group='Assessments'
 elif url.startswith('/lean-games/') or url.startswith('/reliabilityworks/') or url=='/simulators/':kind='Simulation';group='Simulations'
 else:kind='Site page';group='Site pages'
 add(url,title,desc,kind,group)
# Searchable knowledge-library classifications link directly to the filtered directory.
# They are category navigation records, not invented standalone articles.
knowledge_categories={
 'executive-leadership':'Executive leadership', 'strategy-execution':'Strategy execution',
 'operational-excellence':'Operational excellence', 'lean-manufacturing':'Lean manufacturing',
 'quality-engineering':'Quality engineering', 'reliability-engineering':'Reliability engineering',
 'performance-management':'Performance management', 'professional-case-studies':'Professional case studies',
}
for slug,name in knowledge_categories.items():
 add('/learning-hub/articles/?category='+slug,name+' — Knowledge Library',
     'Browse existing published insights and related professional resources in '+name.lower()+'.',
     'Knowledge category','Articles & case studies',keywords=[name,'Knowledge Library','Insights'])
# Professional objective paths have stable, distinct anchors and open their native disclosures.
objective_names=['Operational Excellence Foundations','Lean Practitioner','Six Sigma Practitioner',
 'Quality Engineering','Statistical Engineering','Maintenance and Reliability','Manufacturing Leadership',
 'Supply Chain Management','Strategy Execution']
for i,name in enumerate(objective_names,1):
 anchor='objective-'+str(i)
 assert hx.xpath('//*[@id=$anchor]',anchor=anchor), 'Missing professional pathway: '+anchor
 add('/learning-hub/#'+anchor,name+' — Learning pathway',
     'Follow the professional objective pathway using existing training, simulations and reference material.',
     'Learning pathway','Courses',keywords=[name,'Learning Hub','Professional development'])
# Current application names/learning objectives take priority over older Hub labels.
toolmap={}
for a in catalog:
 url=a['url'];title=a['title']
 terms=a.get('tags',[])+a.get('categories',[])+a.get('learningObjectives',[])
 if a['id']=='plant-manager':
  # Exact OEE reference in plant-manager/help.html, not speculative feature.
  terms+=['OEE','Overall Equipment Effectiveness','review prime output, rejects, downtime and OEE']
 desc=a['description']
 guide=a.get('guide') or {}
 level='Suggested level: '+a['difficultyRecommended'] if a.get('difficultyRecommended') else ''
 help_meta=''
 native=guide.get('native') or guide
 if native.get('kind') in ('in-app','dialog'):
  help_meta='In-app help: '+native['control']
  terms+=['Help Guide','Helper Guide','Field guide',native['control']]
 add(url,title,desc,a['type'],'Simulations',meta=' · '.join(filter(None,[level,help_meta])),keywords=terms,extra=['Help guides'] if help_meta else [],replace=True)
 if guide.get('kind')=='page' and guide.get('url') in records:
  g=records[guide['url']]
  g['k']=unique(g.get('k',[])+[title,'Helper Guide','Simulator instructions']+a.get('tags',[])+a.get('categories',[]))
 # Reverse link terms are related, not primary title/subject.
 relterms=unique([title]+a.get('tags',[]))
 for k in ('relatedCourses','relatedTemplates','relatedArticles','relatedSimulations'):
  for u in a.get(k,[]):
   if isinstance(u,str) and u in records:records[u]['r']=unique(records[u].get('r',[])+relterms)
 for l in a.get('lessonTools',[]):
  widgets={w['id']:w['title'] for w in a.get('widgetDefinitions',[]) if w.get('title')}
  names=unique([w.get('widgetTitle') or w.get('title') or widgets.get(w.get('id')) or (('Practical activity '+str(w.get('id'))) if w['type']=='act' else (w['type'].replace('sim','Simulation')+' '+str(w.get('id')) if w.get('id') is not None else ('Simulation' if w['type']=='sim' else w['type']))) for w in l.get('interactive',[])])
  toolmap[l['url']]=names
# Catalog relations with no specific template available still retain source-evidenced A3.
# All four belt curricula with exact lesson IDs, levels and sources. No exam-bank questions indexed.
for b in ss['belts']:
 for d in b['domains']:
  for s in d['sections']:
   for l in s['lessons']:
    add(l['url'],l['title'],l.get('summary',''),'Six Sigma lesson','Lessons',meta=f"{b['name']} · {l.get('level','')} · {l.get('minutes','')} min",keywords=[b['name'],d['name'],s['title']],replace=True)
for c in data['courses']:
 slug=c['slug'];base='/lean-sensei/'+slug+'/';course=records[base]['n']
 for lev in c['levels']:
  for l in lev['lessons']:
   url=base+'#/lesson/'+str(l['id'])
   tools=toolmap.get(url,[])
   names=tools+[x.get('title') or x.get('kind') or x.get('id') or x['type'] for x in l.get('tools',[]) if not isinstance(x.get('id'),(int,float))]
   names=unique([x for x in names if isinstance(x,str)])
   gate='Level 1 · open' if lev['level']=='1' else 'Level '+lev['level']+' · existing course progression applies'
   desc=text(l.get('opening'))[:330] or f"Lesson {l['id']} in {course}."
   if tools: desc=(desc+' Interactive practice: '+', '.join(tools))[:600]
   add(url,l['title'],desc,'Lean Sensei lesson','Lessons',meta=gate+' · '+course,keywords=[course,lev['title']]+l.get('headings',[])+names,extra=['Simulations'] if names else [])
for c in data['glossary']:
 add('/library/glossary/#/term/'+c['id'],c['n'],c['short'],'Glossary term','Reference',keywords=c.get('alt',[])+[c.get('jp','')])
for k in data['metrics']:
 title=k['n']+(' ('+k['ab']+')' if k.get('ab') and k['ab'].lower() not in k['n'].lower() else '')
 desc=(k.get('d') or '')+(' Formula: '+k['f'] if k.get('f') else '')
 add('/library/industry-metrics/#/kpi/'+k['id'],title,desc,'Industry metric','Reference',keywords=[k.get('ab',''),k.get('f','')])
# Retain a curated synonym map of established names/acronyms; each expanded phrase is published in the source dictionary/course.
aliases={
'oee':['overall equipment effectiveness'],'ooe':['overall operations effectiveness','overall operational effectiveness'],'teep':['total effective equipment performance'],
'spc':['statistical process control'],'msa':['measurement system analysis'],'dmaic':['define measure analyze improve control','define measure analyse improve control'],
'doe':['design of experiments','designed experiments'],'tpm':['total productive maintenance'],'fmea':['failure mode and effects analysis'],'rca':['root cause analysis'],
'smed':['single minute exchange of die'],'vsm':['value stream mapping','value stream map'],'toc':['theory of constraints'],'qfd':['quality function deployment'],
'mtbf':['mean time between failures'],'mttr':['mean time to repair'],'r&r':['repeatability and reproducibility','gage r&r','gauge r&r'],
'dfss':['design for six sigma'],'hoshin kanri':['strategy deployment','policy deployment'],'wip':['work in process','work in progress'],
'kanban':['pull signal'],'poka yoke':['mistake proofing','error proofing'],'xbar':['x bar','x-bar'],'gage':['gauge']
}
payload={'v':1,'aliases':aliases,'entries':sorted(records.values(),key=lambda x:(x['t'],x['n'].casefold(),x['u']))}
out.parent.mkdir(exist_ok=True);out.write_text(json.dumps(payload,ensure_ascii=False,separators=(',',':'))+'\n')
# Static hosting may not apply transport compression. The pair is generated together.
(out.parent/(out.name+'.gz')).write_bytes(gzip.compress(out.read_bytes(),compresslevel=9,mtime=0))
assert len(data['glossary'])==353 and len(data['metrics'])==638
assert sum(e['t']=='Six Sigma lesson' for e in records.values())==188
assert sum(e['t']=='Lean Sensei lesson' for e in records.values())==595
print('Unique routes',len(records),'bytes',out.stat().st_size,'types',collections.Counter(e['t'] for e in records.values()))
