"""Apply the consistent public inquiry category set while preserving delivery code."""
from pathlib import Path
import re
ROOT=Path(__file__).resolve().parents[2]
P=ROOT/'praisekoobee-github-pages'
options='''<option value="">Select an area</option><optgroup label="Advisory and operations"><option>Strategy Planning</option><option>Strategy Deployment</option><option>Strategy Execution</option><option>Operational Performance</option><option>Continuous Improvement</option><option>Performance Measurement</option><option>Maintenance and Reliability</option><option>Training and Capability Development</option><option>General Enquiry</option></optgroup><optgroup label="Other enquiries"><option>Leadership Opportunities</option><option>Advisory Services</option><option>Strategy and Operational Excellence</option><option>The Koobee Method</option><option>Learning and Professional Development</option><option>Speaking and Collaboration</option></optgroup>'''
def change(path):
 p=P/path;s=p.read_text()
 old=s
 s,n=re.subn(r'(<select id="eq-area" name="area">).*?(</select>)',lambda m:m[1]+options+m[2],s,count=1,flags=re.S)
 assert n==1,path
 s=s.replace('<label for="eq-org">Organization</label>','<label for="eq-org">Organization <span class="opt">(optional)</span></label>')
 s=s.replace('<label for="eq-detail">Message</label>','<label for="eq-detail">Describe your challenge</label>')
 for id in ['eq-name','eq-email','eq-detail']:
  pattern=r'(<(?:input|textarea)\b[^>]*\bid="'+id+r'"[^>]*)(>)'
  def require(m):
   return (m[1] if re.search(r'\brequired\b',m[1]) else m[1]+' required')+m[2]
  s,n=re.subn(pattern,require,s,count=1);assert n==1,(path,id)
 # Pages with original simple validation retain the same service and first email check;
 # make the missing-name case consistent with the existing accessible Advisory form.
 if path!='advisory/index.html' and "var name = document.getElementById('eq-name').value.trim();" not in s:
  s=s.replace("var email = document.getElementById('eq-email').value.trim();","var email = document.getElementById('eq-email').value.trim();\n      var name = document.getElementById('eq-name').value.trim();",1)
  s=s.replace("      if (detail.length < 10) {","      if (name.length < 2) {\n        msg.textContent = 'Please enter your name.';\n        document.getElementById('eq-name').focus();\n        return;\n      }\n      if (detail.length < 10) {",1)
 if 'inquiry.css' not in s:s=s.replace('</head>','<link rel="stylesheet" href="/inquiry.css?v=transform2">\n</head>',1)
 if 'inquiry-preselect.js' not in s:
  s=s.replace('</body>','<script defer src="/inquiry-preselect.js?v=transform2"></script>\n</body>',1)
 if s!=old:p.write_text(s)
if __name__=='__main__':
 import sys
 for path in sys.argv[1:] or ['index.html','contact/index.html','advisory/index.html']:change(path)
