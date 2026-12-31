"""Independent structural and arithmetic audit of every published metric example."""
from pathlib import Path
import ast,math,operator,json,csv,subprocess
ROOT=Path(__file__).resolve().parents[2];AUDIT=ROOT/'docs/platform-audit';SITE=ROOT/'praisekoobee-github-pages'
def read_source():
 node="""global.window=global;require('./praisekoobee-github-pages/library/industry-metrics/km/km-data.js');process.stdout.write(JSON.stringify(KM.k));"""
 return json.loads(subprocess.check_output(['node','-e',node],cwd=ROOT))
def calculate(text,env):
 binary={ast.Add:operator.add,ast.Sub:operator.sub,ast.Mult:operator.mul,ast.Div:operator.truediv,ast.Pow:operator.pow};functions={'min':min,'max':max,'sqrt':math.sqrt,'abs':abs,'ln':math.log,'exp':math.exp}
 def ev(n):
  if isinstance(n,ast.Expression):return ev(n.body)
  if isinstance(n,ast.Constant) and isinstance(n.value,(int,float)):return n.value
  if isinstance(n,ast.Name):return env[n.id]
  if isinstance(n,ast.UnaryOp) and isinstance(n.op,ast.USub):return -ev(n.operand)
  if isinstance(n,ast.BinOp):return binary[type(n.op)](ev(n.left),ev(n.right))
  if isinstance(n,ast.Call) and isinstance(n.func,ast.Name):return functions[n.func.id](*(ev(a) for a in n.args))
  raise ValueError(ast.dump(n))
 return ev(ast.parse(text.replace('^','**'),mode='eval'))
def audit():
 ks=read_source();ids={k['id'] for k in ks};resource=json.loads((SITE/'library/resource-links-data.json').read_text())
 assert len(ks)==638==len(ids)
 out=[];expected={}
 for k in ks:
  i=k['id'];missing=[field for field in ['id','n','def','simple','f','unit','int','mis','rel','why'] if not k.get(field)]
  if not k.get('v') and not k.get('req'):missing.append('required inputs')
  if k.get('x') and not k.get('ex'):missing.append('calculator example')
  if not k.get('x') and not k.get('wex'):missing.append('noncalculator example')
  if not k.get('x') and not k.get('nocalc'):missing.append('noncalculator reason')
  if any(r not in ids for r in k.get('rel',[])):missing.append('unresolved related metric')
  if missing:raise AssertionError((i,missing))
  ev=None;status='Not applicable: '+k.get('nocalc','')
  if k.get('x'):
   env={}
   for v in k['v']:
    n=float(v['e'].replace(',',''));a,b=v['rg'].split('-')
    assert (not a or n>=float(a)) and (not b or n<=float(b)),(i,v)
    env[v['id']]=n
   for step in k.get('st',[]):env[step['id']]=calculate(step['x'],env)
   ev=calculate(k['x'],env);assert math.isfinite(ev),(i,ev)
   # Browser formatter dp = specified dp or 1 for '%' or based on magnitude.
   dp=int(k['dp']) if k.get('dp') is not None else 1 if k['unit']=='%' else 1 if abs(ev)>=100 else 2
   expected[i]={'value':ev,'dp':dp,'unit':k['unit']}
   status='Finite independent AST evaluation of supplied illustrative inputs'
  out.append([i,k['n'],k.get('ab','— (no acronym published)'), 'PASS',k['unit'],k['f'], '; '.join(v['l']+' ('+v['u']+')' for v in k.get('v',[])) or '; '.join(k.get('req',[])), 'Present', 'Present', 'Present', '; '.join(k['rel']), 'Calculator' if k.get('x') else 'Worked example, no calculator',ev if ev is not None else '',status,len(resource['metrics'].get(i,[])), 'Additional contextual links matched' if i in resource['metrics'] else 'No additional concept-specific link asserted; existing related metrics preserved'])
 with (AUDIT/'resource-metric-register.csv').open('w',newline='') as f:
  w=csv.writer(f,lineterminator='\n');w.writerow(['id','name','published_acronym','structural_audit','unit','formula_or_method','required_inputs','worked_example','interpretation','limitations_or_mistakes','related_metric_ids','calculation_type','independent_default','arithmetic_status','new_contextual_links','context_status']);w.writerows(out)
 # Representative formulas independently reconstructed from definitions (not just same encoded expression).
 direct={'oee':612*30/(420*60)*100,'ooe':612*30/(480*60)*100,'teep':72.8*(120/168),'equipment-availability':(720-46)/720*100,'performance-rate':2.4*9000/(400*60)*100,'quality-rate':612/640*100,'first-pass-yield':926/1000*100,'rolled-throughput-yield':.98*.95*.97*.92*100,'mtbf':1640/4,'mttr':13.6/4,'inherent-availability':410/(410+3.5)*100,'operational-availability':260/(260+9)*100,'process-capability-cp':(7.4-6.7)/(6*.09),'process-capability-cpk':min((7.4-7.18)/(3*.09),(7.18-6.7)/(3*.09)),'dpmo':57/(2000*12)*1e6,'defect-rate':42/3000*100,'inventory-turnover':126e6/18e6,'takt-time':25200/630,'cycle-time':25200/655,'throughput':2880/24,'on-time-delivery':1722/1880*100,'5s-audit-score':78/100*100,'npv':sum(420000/(1.09)**t for t in range(1,6))-800000,'payback-period':800000/420000,'roi':(1250000-800000)/800000*100,'wip':9000/5,'ltifr':3*1e6/2450000,'trir':11*200000/2450000,'trifr':11*1e6/2450000}
 rows=[]
 for id,n in direct.items():
  assert math.isclose(expected[id]['value'],n,rel_tol=1e-10,abs_tol=1e-10),(id,expected[id]['value'],n)
  rows.append([id,expected[id]['value'],n,'PASS'])
 with (AUDIT/'resource-metric-reference-tests.csv').open('w',newline='') as f:
  w=csv.writer(f,lineterminator='\n');w.writerow(['metric','decoded_formula','definition_reconstruction','status']);w.writerows(rows)
 (Path('/tmp')/'resource-metric-expectations.json').write_text(json.dumps(expected))
 print(len(ks),'structurally complete metrics;',len(expected),'calculated default examples;',len(ks)-len(expected),'intentionally noncalculating examples;',len(direct),'independent definition-based calculations pass')
 return expected
if __name__=='__main__':audit()
