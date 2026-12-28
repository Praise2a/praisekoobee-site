const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict')
const code=fs.readFileSync('exams.js','utf8')
const bank=vm.runInNewContext(code.slice(code.indexOf('function caseBank'),code.indexOf('function practical'))+';caseBank')
let n=0
for(let a=5;a<=14;a++)for(let b=20;b<=31;b++)for(let c=100;c<=129;c++){
 const s=Math.sqrt, exp=Math.exp
 const key=[
  100-100*a/c,c+1,b+10,60*c/a,b/(a+b+c)*100,4.9+.2*a/(a+b),b+2,250000*a/c,
  80/(3*a),100*(a+2)/(c+b),a/112.8,10*b/(6*a),100*b/c,Math.ceil(.9604*a*a),5+3*s(475/c),100*s(a/c),
  ((c+a+c+b+a+4)-(c+c+b))/2,s(b/(c-3)),(c/2)/(b/12),100*(c-b)/c,2**3*a+3,c+a+2-3,100-(a+b),exp(a*.05),
  100/exp(b*b/(c*c)),100*b/(a+b),100*c/a,Math.hypot(a,b)/s(3),100*b/(a+b),100*(74+b)/120,s(a/20*((b)/40)),c*Math.log(20)]
 for(let j=0;j<4;j++)bank(j,a,b,c).forEach(([prompt,v,why],k)=>{
  assert(why&&prompt&&Math.abs(v-key[j*8+k])<1e-8,prompt)
  if(j===3&&k===5){const x=Number(prompt.split(' and ')[1].split('. ')[0]);assert(x>=1.4-x&&x<=1.4)}
  n++
 })
}
assert.equal(n,115200);console.log(n,'case variants passed')
