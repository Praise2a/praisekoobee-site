"""Opt-in regression against official Minitab example worksheets and displayed chart results.
Run: python tests/published-spc-examples.py [directory containing downloaded MWX files].
The sample worksheets are downloaded from Minitab Support if missing; no third-party datasets are redistributed.
"""
import json
import pathlib
import subprocess
import sys
import tempfile
import urllib.request
import zipfile
names = ['DetergentpH','CamshaftLength','CanWeight','UnansweredCalls','DefectiveLightBulbs','WallpaperDefects','TranscriptionErrors']
root = pathlib.Path(__file__).resolve().parent
with tempfile.TemporaryDirectory() as temp:
    folder = pathlib.Path(sys.argv[1]) if len(sys.argv)>1 else pathlib.Path(temp)
    examples={}
    for name in names:
        p=folder/(name+'.MWX')
        if not p.exists():
            url='https://support.minitab.com/en-us/minitab/media/generated-content/datasets/'+name+'.MWX'
            p.write_bytes(urllib.request.urlopen(url,timeout=30).read())
        with zipfile.ZipFile(p) as z:
            raw=json.loads(z.read('/sheets/0/sheet.json'))['Data']['Columns']
            examples[name]={x['WorksheetVarBody']['Name']:x['WorksheetVarBody']['VarData']['VarDataBody']['NumericData'] for x in raw}
    subprocess.run(['node',str(root/'published-spc-examples.mjs')],input=json.dumps(examples),text=True,check=True)
