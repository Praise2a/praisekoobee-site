import sys,glob,os,re
root=sys.argv[1];undo='--undo' in sys.argv
LINK='<link rel="stylesheet" href="/sharp.css?v=b1">'
ex=('lean-games/','plant-manager','statistical-engineering-lab','learning-hub/engineering-lab/','nav-src','node_modules','/lab')
keep=('lean-games/index.html','lean-games/help.html')
n=0
for f in glob.glob(root+'/**/*.html',recursive=True):
    r=os.path.relpath(f,root)
    if any(x in r for x in ex) and r not in keep: continue
    if r.startswith('lean-games/') and r not in keep: continue
    s=open(f,errors='surrogateescape').read()
    t=s.replace(LINK,'')
    if not undo:
        if '/nav.css' in t:
            t=re.sub(r'(<link rel="stylesheet" href="/nav\.css[^"]*">)',r'\1'+LINK,t,count=1)
        elif '</head>' in t: t=t.replace('</head>',LINK+'</head>',1)
    if t!=s: open(f,'w',errors='surrogateescape').write(t);n+=1
print(n)
