#!/usr/bin/env python3
"""Reproducible source-faithful Google Fonts migration.
Source CSS and files are downloaded separately from the original site's exact
Google Fonts API URLs using a modern Chromium UA. No glyph/weight edits.
Usage: --download-dir with CSS, original WOFF2 files, and official OFL docs.
"""
from pathlib import Path
import argparse,hashlib,re,shutil,csv,json
ROOT=Path(__file__).resolve().parents[2];SITE=ROOT/'praisekoobee-github-pages'
p=argparse.ArgumentParser();p.add_argument('--download-dir',type=Path,required=True);args=p.parse_args();SRC=args.download_dir
FONTS=SITE/'fonts';DEST=FONTS/'editorial';DEST.mkdir(exist_ok=True)
common='https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,300;0,400;0,500;1,300;1,400&family=IBM+Plex+Sans:wght@400;500;600&display=swap'
cert=common.replace('&display=swap','&family=Great+Vibes&display=swap')
source_css={'editorial-fonts.css':SRC/'common.css','editorial-fonts-certificate.css':SRC/'certificate.css'}
assets={};rows=[]
for name,path in source_css.items():
 original=path.read_text()
 faces=re.findall(r'@font-face\s*\{[^}]+\}',original)
 assert len(faces)==(43 if name=='editorial-fonts.css' else 49)
 def local(match):
  url=match[1];filename=url.rsplit('/',1)[1];file=SRC/filename
  data=file.read_bytes();assert data[:4]==b'wOF2',filename
  (DEST/filename).write_bytes(data)
  assets[url]={'local':'/fonts/editorial/'+filename,'bytes':len(data),'sha256':hashlib.sha256(data).hexdigest()}
  return 'url(/fonts/editorial/'+filename+')'
 converted=re.sub(r'url\((https://fonts\.gstatic\.com/[^)]+)\)',local,original)
 assert 'https://fonts.gstatic.com/' not in converted
 (FONTS/name).write_text('/* Original Google Fonts API face CSS, WOFF2 paths localized; all original weights, styles and unicode ranges retained. See editorial/*-OFL.txt. */\n'+converted)
for family in ['cormorantgaramond','ibmplexsans','greatvibes']:
 license=(SRC/(family+'-OFL.txt')).read_text()
 assert 'SIL OPEN FONT LICENSE' in license.upper()
 (DEST/(family+'-OFL.txt')).write_text(license)
assert len(assets)==22
preconnect=[b'<link rel="preconnect" href="https://fonts.googleapis.com">',b'<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>']
for path in sorted(SITE.rglob('*.html')):
 rel=path.relative_to(SITE).as_posix()
 if rel.startswith('lean-games/takt-time-challenge/'):continue
 before=path.read_bytes()
 source=cert if cert.encode() in before else common if common.encode() in before else None
 if source is None:continue
 asset='editorial-fonts-certificate.css' if source==cert else 'editorial-fonts.css'
 # Preserve everything except the original exact stylesheet URL and
 # two obsolete connection hints. Excludes protected/frozen Takt.
 revised=before.replace(source.encode(),('/fonts/'+asset+'?v=r7').encode())
 for tag in preconnect:revised=revised.replace(tag,b'')
 assert before.split(b'</head>',1)[1]==revised.split(b'</head>',1)[1],rel
 assert source.encode() not in revised
 path.write_bytes(revised)
 rows.append([rel,source,asset,hashlib.sha256(before).hexdigest(),hashlib.sha256(revised).hexdigest()])
out=ROOT/'docs/transformation-20261231'
with (out/'editorial-fonts-r7-pages.csv').open('w',newline='') as f:
 w=csv.writer(f,lineterminator='\n');w.writerow(['path','existing source font CSS','new local stylesheet','immediately pre-transform SHA256','post-transform SHA256']);w.writerows(rows)
(out/'editorial-fonts-r7-assets.json').write_text(json.dumps({'source_css':{'common':common,'certificate':cert},'assets':assets,'total_woff2_bytes':sum(x['bytes'] for x in assets.values()),'faces':{'common':43,'certificate':49},'excluded_frozen':'lean-games/takt-time-challenge/'},indent=2)+'\n')
print(len(rows),'HTML exact head-only substitutions;',len(assets),'unique WOFF2 files,',sum(x['bytes'] for x in assets.values()),'bytes.')
