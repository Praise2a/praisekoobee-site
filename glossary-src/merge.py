import re,glob,json,sys,os
HERE=os.path.dirname(os.path.abspath(__file__))
merges=json.loads(sys.argv[1])  # {src: dst}
red=json.load(open(HERE+'/redirects.json')) if os.path.exists(HERE+'/redirects.json') else {}
files=sorted(glob.glob(HERE+'/content/*.txt'))+sorted(glob.glob(HERE+'/enrich/*.txt'))
def blocks(path):
    L=open(path,encoding='utf8').read().split('\n');B=[];cur=None
    for l in L:
        if l.startswith('## ') or l.startswith('+ '):
            cur=[l];B.append(cur)
        elif cur is None: B.append([l])
        else: cur.append(l)
    return B
def bid(b):
    h=b[0]
    if h.startswith('## '): return h[3:].split('|')[0].strip()
    if h.startswith('+ '): return h[2:].strip()
def fields(b):
    d={}
    for l in b[1:]:
        m=re.match(r'^([a-z]+):\s?(.*)$',l)
        if m: d[m.group(1)]=m.group(2)
    return d
# gather full concept data (merged view) for src and dst
allb={}
for f in files:
    for b in blocks(f):
        i=bid(b)
        if i: allb.setdefault(i,[]).append((f,b))
def merged(i):
    d={};hdr=None
    for f,b in allb[i]:
        if b[0].startswith('## '): hdr=[x.strip() for x in b[0][3:].split('|')]
        d.update(fields(b))
    return hdr,d
upd={}
for s,t in merges.items():
    sh,sd=merged(s);th,td=merged(t)
    nums=sorted(set(int(x) for x in sh[2].split(','))|set(int(x) for x in th[2].split(',')))
    th[2]=','.join(map(str,nums))
    sec=set(x for x in (th[5].split(',')+sh[5].split(',')) if x and x!='-')-{th[3]}
    upd.setdefault(t,{'hdr':th,'alt':td.get('alt','')})
    u=upd[t];u['hdr'][2]=th[2]
    alts=[a.strip() for a in u['alt'].split(';') if a.strip()]+[sh[1]]+[a.strip() for a in sd.get('alt','').split(';') if a.strip()]
    u['alt']='; '.join(dict.fromkeys(alts))
    # fold unique text: add src short into dst detail if distinct
    extra=sd.get('detail','')
    u.setdefault('fold',[]).append((sh[1],extra,sd.get('example','')))
    red[s]=t
# rewrite files
for f in files:
    B=blocks(f);out=[];ch=False
    for b in B:
        i=bid(b)
        if i in merges:
            ch=True;continue
        if i in upd and b[0].startswith('## '):
            u=upd[i];b[0]='## '+' | '.join(u['hdr']);ch=True
            a=False
            for k,l in enumerate(b):
                if l.startswith('alt:'): b[k]='alt: '+u['alt'];a=True
            if not a: b.insert(1,'alt: '+u['alt'])
            for k,l in enumerate(b):
                if l.startswith('note:'):b[k]=l
        out.extend(b)
    if ch: open(f,'w',encoding='utf8').write('\n'.join(out))
# fold text into dst: append note about the merge
for f in files:
    s=open(f,encoding='utf8').read()
    for t,u in upd.items():
        if '## '+t+' |' in s:
            names=', '.join(n for n,_,_ in u['fold'])
            s=re.sub(r'(## '+re.escape(t)+r' \|[^\n]*\n(?:(?!## )[^\n]*\n)*?)(?=## |\Z)',lambda m:m.group(1).rstrip('\n')+'\nnote: Also listed as '+names+' in the original catalog; merged here because it is the same concept.\n\n' if 'note: Also listed' not in m.group(1) else m.group(1),s,count=1)
    open(f,'w',encoding='utf8').write(s)
# rewrite rel references
for f in glob.glob(HERE+'/content/*.txt')+glob.glob(HERE+'/enrich/*.txt'):
    L=open(f,encoding='utf8').read().split('\n');cur=None
    for k,l in enumerate(L):
        if l.startswith('## '):cur=l[3:].split('|')[0].strip()
        elif l.startswith('+ '):cur=l[2:].strip()
        elif l.startswith('rel:'):
            r=[merges.get(x,x) for x in l[4:].split()]
            r=[x for x in dict.fromkeys(r) if x!=cur]
            L[k]='rel: '+' '.join(r)
    open(f,'w',encoding='utf8').write('\n'.join(L))
json.dump(red,open(HERE+'/redirects.json','w'),indent=0)
print('merged',merges)
