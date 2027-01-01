#!/usr/bin/env python3
"""Resize original portrait only; preserve original bytes and metadata."""
from pathlib import Path
from PIL import Image
import hashlib,csv
ROOT=Path(__file__).resolve().parents[2];SITE=ROOT/'praisekoobee-github-pages'
src=SITE/'img/praise-koobee-portrait-3.jpg';original=src.read_bytes()
im=Image.open(src);rows=[['original',src.name,im.width,im.height,len(original),hashlib.sha256(original).hexdigest()]]
for w in [240,480]:
 h=round(im.height*w/im.width)
 out=src.with_name(f'praise-koobee-portrait-3-{w}.jpg')
 resized=im.resize((w,h),Image.Resampling.LANCZOS)
 resized.save(out,'JPEG',quality=88,optimize=True,progressive=True,**({'icc_profile':im.info['icc_profile']} if 'icc_profile' in im.info else {}))
 data=out.read_bytes();rows.append(['resize-only derivative',out.name,w,h,len(data),hashlib.sha256(data).hexdigest()])
 assert src.read_bytes()==original
with (ROOT/'docs/transformation-20261231/portrait-assets-r7.csv').open('w',newline='') as f:
 w=csv.writer(f,lineterminator='\n');w.writerow(['role','file','width','height','bytes','sha256']);w.writerows(rows)
print(rows)
