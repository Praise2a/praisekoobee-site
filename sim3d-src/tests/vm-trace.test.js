const fs=require('fs'); global.window=global; global.self=global;
const dir=process.argv[2]+'/lean-sensei/value-stream-mapping/ls/';
['ls-core.js','vm-calc.js','vm-model.js','vm-data.js','vm-des.js'].forEach(f=>{ try{ (0,eval)(fs.readFileSync(dir+f,'utf8')); }catch(e){ console.log('load',f,e.message); }});
const JD=global.JD, D=JD.vmData, S=JD.vmDes; let n=0,bad=0;
for (const k of D.KEYS) for (const st of ['current','future']) for (const mode of ['auto','push','pull']) for (const bd of [true,false]) {
  const m=D.get(k,st), set={mode:mode,breakdowns:bd,days:12,warmDays:2}; const a=S.run(m,set), b=S.run(m,Object.assign({trace:true},set)); n++;
  if (!a.ok){ if(b.ok) bad++; continue; }
  const tr=b.trace; delete b.trace; delete b.settings.trace; delete a.settings.trace; if (JSON.stringify(a)!==JSON.stringify(b)) { bad++; console.log('MISMATCH',k,st,mode,bd); }
  if (!tr.rows.length||tr.rows[0].q.length!==a.inv.length+1) { bad++; console.log('shape',k,st,tr.rows[0].q.length,a.inv.length); }
}
console.log(n+' runs, '+bad+' problems');
