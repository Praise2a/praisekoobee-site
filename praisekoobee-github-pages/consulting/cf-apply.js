/* Consulting frameworks: working layer. Adds, to each framework article, a tool where one exists and a worksheet built from its steps.
   Everything is saved in this browser only (localStorage key cf.v1). Example numbers in tools are invented. */
(function(){
'use strict';
var KEY='cf.v1',DB={};
try{DB=JSON.parse(localStorage.getItem(KEY)||'{}')}catch(e){DB={}}
function save(){try{localStorage.setItem(KEY,JSON.stringify(DB))}catch(e){}}
function rec(id){return DB[id]||(DB[id]={})}
window.cfProgress=function(){return DB};
function h(tag,a){var e=document.createElement(tag),i=2,k;a=a||{};
  for(k in a){if(k==='text')e.textContent=a[k];else if(k==='html')e.innerHTML=a[k];else if(k.slice(0,2)==='on')e.addEventListener(k.slice(2),a[k]);else e.setAttribute(k,a[k])}
  for(;i<arguments.length;i++){var c=arguments[i];if(c==null)continue;e.appendChild(typeof c==='string'?document.createTextNode(c):c)}return e}
var NS='http://www.w3.org/2000/svg';
function s(tag,a,txt){var e=document.createElementNS(NS,tag),k;for(k in a)e.setAttribute(k,a[k]);if(txt!=null)e.textContent=txt;return e}
function svg(w,hh){var e=s('svg',{viewBox:'0 0 '+w+' '+hh,'class':'ch',role:'img'});return e}
function fmt(n,d){if(!isFinite(n))return '-';return n.toLocaleString('en-US',{minimumFractionDigits:d||0,maximumFractionDigits:d==null?0:d})}
function clamp(v,a,b){return Math.max(a,Math.min(b,v))}
function nv(x,d){var v=parseFloat(x);return isFinite(v)?v:(d||0)}
function out(items){var d=h('div',{'class':'cfa-out'});items.forEach(function(it){var c=h('div',{'class':it[2]||''});c.appendChild(h('b',{text:it[1]}));c.appendChild(h('span',{text:it[0]}));d.appendChild(c)});return d}
function verdict(txt,cls){return h('div',{'class':'cfa-verdict '+(cls||''),text:txt})}
function numIn(val,cb,o){o=o||{};var i=h('input',{type:'number',value:val,step:o.step||'any','aria-label':o.label||'value'});if(o.min!=null)i.min=o.min;if(o.max!=null)i.max=o.max;i.addEventListener('input',function(){cb(nv(i.value))});return i}
function txtIn(val,cb,label){var i=h('input',{type:'text',value:val,'aria-label':label||'text'});i.addEventListener('input',function(){cb(i.value)});return i}
function sel(opts,val,cb,label){var e=h('select',{'aria-label':label||'choice'});opts.forEach(function(o){var v=Array.isArray(o)?o[0]:o,t=Array.isArray(o)?o[1]:o,op=h('option',{value:v,text:t});if(String(v)===String(val))op.selected=true;e.appendChild(op)});e.addEventListener('change',function(){cb(e.value)});return e}
function field(label,ctl){return h('div',{},h('label',{text:label}),ctl)}
function sample(){return h('p',{'class':'hint',text:'The starting numbers are invented so you can see the tool working. Replace them with your own; they are saved in this browser only.'})}
var T={};

/* ---------- strategy ---------- */
T['fw-five-forces']={name:'Score the five forces',
init:function(){return {v:[4,4,2,5,3],why:['','','','','']}},
mount:function(b,st,upd){
  var names=['Rivalry among existing competitors','Threat of new entrants','Threat of substitutes','Bargaining power of buyers','Bargaining power of suppliers'],
      short=['Rivalry','New entrants','Substitutes','Buyers','Suppliers'];
  b.appendChild(h('p',{'class':'hint',text:'Rate each force from 1 (weak, little pressure on profit) to 5 (strong). Write one sentence on why; the reason matters more than the number.'}));
  var cols=h('div',{'class':'cols'}),left=h('div'),right=h('div'),chart=h('div'),res=h('div');
  names.forEach(function(n,i){var val=h('b',{text:st.v[i],style:'color:var(--accent);margin-left:8px'}),r=h('input',{type:'range',min:1,max:5,step:1,value:st.v[i],'aria-label':n});
    r.addEventListener('input',function(){st.v[i]=+r.value;val.textContent=r.value;upd();draw()});
    var w=h('input',{type:'text',value:st.why[i]||'',placeholder:'Why? One sentence of evidence','aria-label':'Reason: '+n});w.addEventListener('input',function(){st.why[i]=w.value;upd()});
    left.appendChild(h('div',{style:'margin:0 0 14px'},h('label',{text:n}),val,r,w))});
  function draw(){chart.innerHTML='';var S=svg(460,330),cx=230,cy=165,R=115,pts=[],i,a;
    for(var g=1;g<=5;g++){var p=[];for(i=0;i<5;i++){a=-Math.PI/2+i*2*Math.PI/5;p.push((cx+R*g/5*Math.cos(a)).toFixed(1)+','+(cy+R*g/5*Math.sin(a)).toFixed(1))}S.appendChild(s('polygon',{points:p.join(' '),'class':'gr'}))}
    for(i=0;i<5;i++){a=-Math.PI/2+i*2*Math.PI/5;S.appendChild(s('line',{x1:cx,y1:cy,x2:cx+R*Math.cos(a),y2:cy+R*Math.sin(a),'class':'ax'}));
      var r=R*st.v[i]/5;pts.push((cx+r*Math.cos(a)).toFixed(1)+','+(cy+r*Math.sin(a)).toFixed(1));
      var tx=cx+(R+22)*Math.cos(a),ty=cy+(R+16)*Math.sin(a);S.appendChild(s('text',{x:tx,y:ty+3,'text-anchor':Math.abs(Math.cos(a))<.2?'middle':(Math.cos(a)>0?'start':'end')},short[i]+' '+st.v[i]))}
    S.appendChild(s('polygon',{points:pts.join(' '),'class':'af'}));
    pts.forEach(function(p){var q=p.split(',');S.appendChild(s('circle',{cx:q[0],cy:q[1],r:4,'class':'ac'}))});
    chart.appendChild(S);
    var avg=st.v.reduce(function(a,c){return a+c},0)/5,mx=Math.max.apply(null,st.v),first=st.v.indexOf(mx);
    res.innerHTML='';
    res.appendChild(out([['Average force',fmt(avg,1)+' / 5',avg<=2.5?'good':avg<=3.5?'warn':'bad'],['Strongest force',names[first].replace('Threat of ','').replace('Bargaining power of ','').replace('Rivalry among existing competitors','Rivalry')+' ('+mx+')']]));
    res.appendChild(verdict(avg<=2.5?'Most forces are weak, so the industry structure leaves room for profit. Check whether your position can hold it.':avg<=3.5?'The forces are mixed. Where you compete, and which force you can reshape, will decide the margin.':'Several strong forces take most of the profit before you do anything. Look for a segment where the strongest force is weaker, or a move that reshapes it.',avg<=2.5?'good':avg<=3.5?'warn':'bad'))}
  right.appendChild(chart);right.appendChild(res);cols.appendChild(left);cols.appendChild(right);b.appendChild(cols);draw()}};

T['fw-vrio']={name:'Test your strengths with VRIO',
init:function(){return {r:[['Proprietary process know-how',1,1,1,1],['Strong regional brand',1,0,0,1],['Modern equipment, bought on the open market',1,0,0,1]]}},
mount:function(b,st,upd){
  b.appendChild(sample());
  var holder=h('div',{'class':'scroll'});b.appendChild(holder);
  var V=function(r){if(!r[1])return ['Competitive disadvantage','bad'];if(!r[2])return ['Competitive parity','warn'];if(!r[3])return ['Temporary advantage','warn'];if(!r[4])return ['Unused advantage: fix the organization','warn'];return ['Sustained advantage','good']};
  function draw(){holder.innerHTML='';var t=h('table'),tr=h('tr');['Resource or capability','Valuable','Rare','Hard to imitate','Organized to use it','Result',''].forEach(function(x){tr.appendChild(h('th',{text:x}))});t.appendChild(h('thead',{},tr));var tb=h('tbody');
    st.r.forEach(function(r,i){var row=h('tr'),cells=[h('td',{},txtIn(r[0],function(v){r[0]=v;upd()},'Resource'))],res=h('td');
      for(var k=1;k<=4;k++)(function(k){var c=h('input',{type:'checkbox','aria-label':['Valuable','Rare','Hard to imitate','Organized'][k-1]+': '+r[0]});c.checked=!!r[k];c.addEventListener('change',function(){r[k]=c.checked?1:0;upd();setRes()});cells.push(h('td',{style:'text-align:center'},c))})(k);
      function setRes(){var v=V(r);res.innerHTML='';res.appendChild(h('span',{'class':'pill '+v[1],text:v[0]}))}
      setRes();cells.push(res);cells.push(h('td',{},h('button',{'class':'x',type:'button','aria-label':'Remove row',text:'\u00d7',onclick:function(){st.r.splice(i,1);upd();draw()}})));cells.forEach(function(c){row.appendChild(c)});tb.appendChild(row)});
    t.appendChild(tb);holder.appendChild(t);
    holder.appendChild(h('button',{'class':'btn2',type:'button',text:'Add a strength',style:'margin-top:10px',onclick:function(){st.r.push(['New strength',1,0,0,1]);upd();draw()}}));
    holder.appendChild(h('p',{'class':'hint',text:'Read the ladder from left to right: it stops at the first question answered no. Invest in what passes all four; stop claiming advantage from the rest.'}))}
  draw()}};

/* ---------- growth ---------- */
T['fw-bcg-matrix']={name:'Plot your portfolio',
init:function(){return {t:10,r:[['Line pipe',120,1.4,4],['Premium connections',45,0.6,14],['Coil trading',80,0.5,3],['Rail products',60,1.8,12]]}},
mount:function(b,st,upd){
  b.appendChild(sample());
  var cols=h('div',{'class':'cols'}),left=h('div',{'class':'scroll'}),right=h('div'),chart=h('div');
  var q=function(r){var hi=r[3]>=st.t,sh=r[2]>=1;return sh?(hi?['Star','good']:['Cash cow','good']):(hi?['Question mark','warn']:['Dog','bad'])};
  function table(){left.innerHTML='';var t=h('table'),tr=h('tr');['Unit','Revenue','Relative share','Market growth %','Role',''].forEach(function(x){tr.appendChild(h('th',{text:x}))});t.appendChild(h('thead',{},tr));var tb=h('tbody');
    st.r.forEach(function(r,i){var role=h('td'),row=h('tr');function setR(){var v=q(r);role.innerHTML='';role.appendChild(h('span',{'class':'pill '+v[1],text:v[0]}))}setR();
      [h('td',{},txtIn(r[0],function(v){r[0]=v;upd();draw()},'Unit')),h('td',{},numIn(r[1],function(v){r[1]=v;upd();draw()},{min:0,label:'Revenue'})),h('td',{},numIn(r[2],function(v){r[2]=v;upd();draw();setR()},{min:0.05,step:0.1,label:'Relative share'})),h('td',{},numIn(r[3],function(v){r[3]=v;upd();draw();setR()},{label:'Growth percent'})),role,h('td',{},h('button',{'class':'x',type:'button','aria-label':'Remove row',text:'\u00d7',onclick:function(){st.r.splice(i,1);upd();table();draw()}}))].forEach(function(c){row.appendChild(c)});tb.appendChild(row)});
    t.appendChild(tb);left.appendChild(t);
    left.appendChild(h('div',{'class':'row'},field('Growth cut-off between high and low (%)',numIn(st.t,function(v){st.t=v;upd();draw();table()},{label:'Growth cut-off'})),h('button',{'class':'btn2',type:'button',text:'Add a unit',onclick:function(){st.r.push(['New unit',50,1,8]);upd();table();draw()}})));
    left.appendChild(h('p',{'class':'hint',text:'Relative share is your share divided by the largest competitor\u2019s. Above 1.0 you are the leader. Bubble size is revenue.'}))}
  function draw(){chart.innerHTML='';var W=420,H=340,L=46,Rr=14,Tp=14,Bt=42,S=svg(W,H),mxg=Math.max(20,Math.ceil(Math.max.apply(null,st.r.map(function(r){return r[3]}).concat([st.t*1.5]))/5)*5);
    var xs=function(v){var lg=Math.log10(clamp(v,.1,10));return L+(W-L-Rr)*(1-(lg+1)/2)},ys=function(g){return Tp+(H-Tp-Bt)*(1-clamp(g,0,mxg)/mxg)};
    S.appendChild(s('rect',{x:L,y:Tp,width:W-L-Rr,height:H-Tp-Bt,'class':'ax'}));
    S.appendChild(s('line',{x1:xs(1),y1:Tp,x2:xs(1),y2:H-Bt,'class':'gr'}));S.appendChild(s('line',{x1:L,y1:ys(st.t),x2:W-Rr,y2:ys(st.t),'class':'gr'}));
    [['Stars',L+6,Tp+14],['Question marks',W-Rr-6,Tp+14,'end'],['Cash cows',L+6,H-Bt-8],['Dogs',W-Rr-6,H-Bt-8,'end']].forEach(function(q){S.appendChild(s('text',{x:q[1],y:q[2],'class':'lb','text-anchor':q[3]||'start'},q[0]))});
    var mxr=Math.max.apply(null,st.r.map(function(r){return r[1]}).concat([1]));
    st.r.forEach(function(r){var c=q(r)[1],rad=7+22*Math.sqrt(r[1]/mxr);S.appendChild(s('circle',{cx:xs(r[2]),cy:ys(r[3]),r:rad,'class':c==='good'?'gd':c==='warn'?'wn':'bd','fill-opacity':.55}));S.appendChild(s('text',{x:xs(r[2]),y:ys(r[3])+rad+11,'text-anchor':'middle'},r[0]))});
    [10,1,.1].forEach(function(v){S.appendChild(s('text',{x:xs(v),y:H-Bt+16,'text-anchor':'middle','class':'lb'},String(v)))});
    S.appendChild(s('text',{x:(L+W-Rr)/2,y:H-8,'text-anchor':'middle'},'Relative market share (log scale, high on the left)'));
    var yt=s('text',{x:12,y:(H-Bt)/2,'text-anchor':'middle',transform:'rotate(-90 12 '+((H-Bt)/2)+')'},'Market growth, % a year');S.appendChild(yt);
    for(var g=0;g<=mxg;g+=mxg/4)S.appendChild(s('text',{x:L-6,y:ys(g)+3,'text-anchor':'end','class':'lb'},String(Math.round(g))));
    chart.appendChild(S)}
  right.appendChild(chart);cols.appendChild(left);cols.appendChild(right);b.appendChild(cols);table();draw()}};

/* ---------- problem solving ---------- */
T['fw-pre-mortem']={name:'Rank the reasons it could fail',
init:function(){return {r:[['Key supplier misses the delivery date',3,5,'Purchasing'],['Operators not trained before start-up',4,3,'Operations'],['Scope grows after the budget is set',4,4,'Sponsor'],['Data for the baseline is wrong',2,4,'Finance']]}},
mount:function(b,st,upd){
  b.appendChild(sample());
  var cols=h('div',{'class':'cols'}),left=h('div',{'class':'scroll'}),right=h('div'),chart=h('div'),lst=h('div');
  function table(){left.innerHTML='';var t=h('table'),tr=h('tr');['Reason it failed','Likelihood 1-5','Impact 1-5','Owner',''].forEach(function(x){tr.appendChild(h('th',{text:x}))});t.appendChild(h('thead',{},tr));var tb=h('tbody');
    st.r.forEach(function(r,i){var row=h('tr');[h('td',{},txtIn(r[0],function(v){r[0]=v;upd();draw()},'Reason')),h('td',{},sel([1,2,3,4,5],r[1],function(v){r[1]=+v;upd();draw()},'Likelihood')),h('td',{},sel([1,2,3,4,5],r[2],function(v){r[2]=+v;upd();draw()},'Impact')),h('td',{},txtIn(r[3],function(v){r[3]=v;upd();draw()},'Owner')),h('td',{},h('button',{'class':'x',type:'button','aria-label':'Remove',text:'\u00d7',onclick:function(){st.r.splice(i,1);upd();table();draw()}}))].forEach(function(c){row.appendChild(c)});tb.appendChild(row)});
    t.appendChild(tb);left.appendChild(t);left.appendChild(h('button',{'class':'btn2',type:'button',text:'Add a reason',style:'margin-top:10px',onclick:function(){st.r.push(['',3,3,'']);upd();table();draw()}}))}
  function draw(){chart.innerHTML='';var S=svg(300,300),o=34,c=52;
    for(var l=1;l<=5;l++)for(var im=1;im<=5;im++){var sc=l*im;S.appendChild(s('rect',{x:o+(l-1)*c,y:8+(5-im)*c,width:c,height:c,'class':sc>=15?'bd':sc>=8?'wn':'gd','fill-opacity':.2,stroke:'var(--line)'}))}
    var cnt={};st.r.forEach(function(r,i){var k=r[1]+'_'+r[2];cnt[k]=(cnt[k]||0);var n=cnt[k]++;S.appendChild(s('circle',{cx:o+(r[1]-1)*c+14+(n%3)*12,cy:8+(5-r[2])*c+14+Math.floor(n/3)*14,r:8,'class':'ac'}));S.appendChild(s('text',{x:o+(r[1]-1)*c+14+(n%3)*12,y:8+(5-r[2])*c+18+Math.floor(n/3)*14,'text-anchor':'middle',style:'fill:var(--cf-ink);font-weight:700;font-size:10px'},String(i+1)))});
    S.appendChild(s('text',{x:o+2.5*c,y:292,'text-anchor':'middle'},'Likelihood'));S.appendChild(s('text',{x:10,y:8+2.5*c,'text-anchor':'middle',transform:'rotate(-90 10 '+(8+2.5*c)+')'},'Impact'));
    chart.innerHTML='';chart.appendChild(S);lst.innerHTML='';
    var ord=st.r.map(function(r,i){return {r:r,i:i,sc:r[1]*r[2]}}).sort(function(a,b){return b.sc-a.sc});
    lst.appendChild(h('p',{'class':'hint',text:'Work on these first: highest likelihood times impact.'}));
    ord.slice(0,3).forEach(function(o2,k){lst.appendChild(h('div',{'class':'cfa-verdict '+(o2.sc>=15?'bad':o2.sc>=8?'warn':'good'),text:(k+1)+'. #'+(o2.i+1)+' '+(o2.r[0]||'(blank)')+' | score '+o2.sc+(o2.r[3]?' | owner: '+o2.r[3]:'')}))})}
  right.appendChild(chart);right.appendChild(lst);cols.appendChild(left);cols.appendChild(right);b.appendChild(cols);table();draw()}};

/* ---------- organization ---------- */
T['fw-raci']={name:'Check a RACI chart',
init:function(){return {roles:['Plant manager','Maintenance lead','Operations lead','Finance partner'],t:[['Approve the capital request','A','C','R','C'],['Write the work package','I','A','R',''],['Schedule the outage','C','R','A','I'],['Report the cost to budget','I','','C','R']]}},
mount:function(b,st,upd){
  b.appendChild(sample());var holder=h('div',{'class':'scroll'}),res=h('div');b.appendChild(holder);b.appendChild(res);var seq=['','R','A','C','I'];
  function check(){res.innerHTML='';var bad=0,load=st.roles.map(function(){return 0});
    st.t.forEach(function(t,i){var cs=t.slice(1),a=cs.filter(function(x){return x==='A'}).length,r=cs.filter(function(x){return x==='R'}).length;
      cs.forEach(function(x,k){if(x==='R'||x==='A')load[k]++});
      var m=[];if(a===0)m.push('no one is Accountable');if(a>1)m.push('more than one Accountable');if(r===0)m.push('no one does the work (R)');
      if(m.length){bad++;res.appendChild(verdict('Row '+(i+1)+', '+(t[0]||'untitled')+': '+m.join(', ')+'.','bad'))}});
    res.insertBefore(out([['Tasks with a problem',String(bad),bad?'bad':'good'],['Busiest role (R or A)',st.roles[load.indexOf(Math.max.apply(null,load))]+' ('+Math.max.apply(null,load)+')']]),res.firstChild);
    if(!bad)res.appendChild(verdict('Every task has exactly one Accountable role and at least one doer. Now check the load per role: the number above is the count of tasks a role does or owns.','good'))}
  function draw(){holder.innerHTML='';var t=h('table'),tr=h('tr');tr.appendChild(h('th',{text:'Task'}));
    st.roles.forEach(function(r,k){tr.appendChild(h('th',{},txtIn(r,function(v){st.roles[k]=v;upd()},'Role name')))});tr.appendChild(h('th'));t.appendChild(h('thead',{},tr));var tb=h('tbody');
    st.t.forEach(function(row,i){var r=h('tr');r.appendChild(h('td',{},txtIn(row[0],function(v){row[0]=v;upd();check()},'Task')));
      st.roles.forEach(function(_,k){var c=h('button',{'class':'cell',type:'button','data-v':row[k+1]||'','aria-label':'Role '+(k+1)+' for task '+(i+1)+': '+(row[k+1]||'none')+'. Click to change.',text:row[k+1]||'\u00b7'});
        c.addEventListener('click',function(){row[k+1]=seq[(seq.indexOf(row[k+1]||'')+1)%5];c.textContent=row[k+1]||'\u00b7';c.setAttribute('data-v',row[k+1]);upd();check()});r.appendChild(h('td',{style:'text-align:center'},c))});
      r.appendChild(h('td',{},h('button',{'class':'x',type:'button','aria-label':'Remove task',text:'\u00d7',onclick:function(){st.t.splice(i,1);upd();draw();check()}})));tb.appendChild(r)});
    t.appendChild(tb);holder.appendChild(t);
    holder.appendChild(h('button',{'class':'btn2',type:'button',text:'Add a task',style:'margin-top:10px',onclick:function(){st.t.push(['New task'].concat(st.roles.map(function(){return ''})));upd();draw();check()}}));
    holder.appendChild(h('p',{'class':'hint',text:'Click a cell to cycle R (Responsible, does the work), A (Accountable, owns the result), C (Consulted), I (Informed). One A per row.'}))}
  draw();check()}};

T['fw-spans-layers']={name:'See what span does to layers',
init:function(){return {n:600,s:6,m:[['Superintendent',9],['Shift supervisor',12],['Planner',2]]}},
mount:function(b,st,upd){
  b.appendChild(h('p',{'class':'hint',text:'Layers needed for a given front-line headcount and average span. The right span depends on the work, so use the table to see the cost of each choice, not to pick a number.'}));
  var cols=h('div',{'class':'cols'}),left=h('div'),right=h('div'),res=h('div');
  left.appendChild(h('div',{'class':'row'},field('People in the front line',numIn(st.n,function(v){st.n=Math.max(1,v);upd();calc()},{min:1,label:'Headcount'})),field('Average span of control',numIn(st.s,function(v){st.s=Math.max(2,v);upd();calc()},{min:2,label:'Span'}))));
  left.appendChild(res);
  right.appendChild(h('p',{'class':'hint',text:'Test your own managers: how many direct reports does each have?'}));
  var holder=h('div',{'class':'scroll'});right.appendChild(holder);
  function lay(n,sp){var layers=0,mg=0,c=n;while(c>1){c=Math.ceil(c/sp);mg+=c;layers++}return [layers,mg]}
  function calc(){res.innerHTML='';var r=lay(st.n,st.s);res.appendChild(out([['Management layers',String(r[0])],['Managers needed',fmt(r[1])]]));
    var t=h('table'),tr=h('tr');['Span','Layers','Managers'].forEach(function(x){tr.appendChild(h('th',{text:x}))});t.appendChild(tr);
    [4,6,8,10,12,15].forEach(function(sp){var q=lay(st.n,sp),row=h('tr',{style:sp===st.s?'color:var(--accent)':''});[sp,q[0],fmt(q[1])].forEach(function(x){row.appendChild(h('td',{'class':'num',text:String(x)}))});t.appendChild(row)});res.appendChild(t);
    var one=st.m.filter(function(m){return m[1]<=2}).length;
    tab()}
  function tab(){holder.innerHTML='';var t=h('table'),tr=h('tr');['Manager','Direct reports',''].forEach(function(x){tr.appendChild(h('th',{text:x}))});t.appendChild(tr);
    st.m.forEach(function(m,i){var row=h('tr'),flag=h('td');function f(){flag.innerHTML='';if(m[1]<=2)flag.appendChild(h('span',{'class':'pill warn',text:'check this layer'}))}f();
      [h('td',{},txtIn(m[0],function(v){m[0]=v;upd()},'Manager')),h('td',{},numIn(m[1],function(v){m[1]=v;upd();f()},{min:0,label:'Reports'})),flag].forEach(function(c){row.appendChild(c)});t.appendChild(row)});
    holder.appendChild(t);holder.appendChild(h('button',{'class':'btn2',type:'button',text:'Add a manager',style:'margin-top:10px',onclick:function(){st.m.push(['',5]);upd();tab()}}));
    holder.appendChild(h('p',{'class':'hint',text:'A manager with one or two reports often adds a layer without adding much. Roles that coach the front line are worth protecting.'}))}
  right.appendChild(holder);cols.appendChild(left);cols.appendChild(right);b.appendChild(cols);calc()}};

/* ---------- operations ---------- */
T['fw-tpm-oee']={name:'Calculate OEE and see the losses',
init:function(){return {p:480,d:47,c:0.5,t:800,rj:16}},
mount:function(b,st,upd){
  b.appendChild(sample());var cols=h('div',{'class':'cols'}),left=h('div'),right=h('div'),res=h('div'),ch=h('div');
  [['Planned production time (min)','p'],['Stop time, all causes (min)','d'],['Ideal cycle time (min per unit)','c'],['Total units made','t'],['Rejected units','rj']].forEach(function(f){left.appendChild(h('div',{style:'margin:0 0 10px'},field(f[0],numIn(st[f[1]],function(v){st[f[1]]=v;upd();calc()},{min:0,label:f[0]}))))});
  function calc(){var run=Math.max(0,st.p-st.d),A=st.p?run/st.p:0,P=run?clamp(st.c*st.t/run,0,10):0,Q=st.t?(st.t-st.rj)/st.t:0,O=A*P*Q;
    res.innerHTML='';res.appendChild(out([['Availability',fmt(A*100,1)+'%'],['Performance',fmt(P*100,1)+'%',P>1?'warn':''],['Quality',fmt(Q*100,1)+'%'],['OEE',fmt(O*100,1)+'%',O>=.85?'good':O>=.6?'warn':'bad']]));
    if(P>1)res.appendChild(verdict('Performance is above 100 percent, so the ideal cycle time is probably too slow or the stop time is under-recorded. Fix the data before reading the result.','warn'));
    var tl=st.p,al=st.d,pl=P<=1?run*(1-P):0,ql=P<=1?run*P*(1-Q):0,good=Math.max(0,tl-al-pl-ql);
    ch.innerHTML='';var S=svg(420,250),W=240,x0=100,rows=[['Planned time',tl,0,'mu'],['Stops',al,tl-al,'bd'],['Slow running',pl,tl-al-pl,'wn'],['Rejects',ql,tl-al-pl-ql,'wn'],['Fully productive',good,0,'gd']];
    rows.forEach(function(r,i){var y=16+i*40;S.appendChild(s('text',{x:x0-8,y:y+16,'text-anchor':'end'},r[0]));S.appendChild(s('rect',{x:x0+W*r[2]/tl,y:y,width:Math.max(1,W*r[1]/tl),height:24,'class':r[3]}));S.appendChild(s('text',{x:x0+W*(r[2]+r[1])/tl+6,y:y+16,'class':'lb'},fmt(r[1])+' min'))});
    S.appendChild(s('text',{x:x0,y:238,'class':'lb'},'Fully productive time / planned time = OEE '+fmt(O*100,1)+'%'));ch.appendChild(S);
    var big=[['Stops',al],['Slow running',pl],['Rejects',ql]].sort(function(a,b){return b[1]-a[1]})[0];
    res.appendChild(verdict('Biggest loss in this period: '+big[0].toLowerCase()+', about '+fmt(big[1])+' minutes of the '+fmt(tl)+' planned. Attack that one first.','warn'))}
  right.appendChild(res);right.appendChild(ch);cols.appendChild(left);cols.appendChild(right);b.appendChild(cols);calc()}};

T['fw-toc']={name:'Find the constraint',
init:function(){return {r:[['Cut to length',62],['Press',48],['Weld',33],['Inspect',55],['Pack',70]]}},
mount:function(b,st,upd){
  b.appendChild(sample());var cols=h('div',{'class':'cols'}),left=h('div',{'class':'scroll'}),right=h('div'),res=h('div'),ch=h('div');
  function table(){left.innerHTML='';var t=h('table'),tr=h('tr');['Step','Capacity (units/hr)',''].forEach(function(x){tr.appendChild(h('th',{text:x}))});t.appendChild(tr);
    st.r.forEach(function(r,i){var row=h('tr');[h('td',{},txtIn(r[0],function(v){r[0]=v;upd();calc()},'Step')),h('td',{},numIn(r[1],function(v){r[1]=Math.max(0,v);upd();calc()},{min:0,label:'Capacity'})),h('td',{},h('button',{'class':'x',type:'button','aria-label':'Remove',text:'\u00d7',onclick:function(){if(st.r.length>2){st.r.splice(i,1);upd();table();calc()}}}))].forEach(function(c){row.appendChild(c)});t.appendChild(row)});
    left.appendChild(t);left.appendChild(h('button',{'class':'btn2',type:'button',text:'Add a step',style:'margin-top:10px',onclick:function(){st.r.push(['New step',50]);upd();table();calc()}}))}
  function calc(){var caps=st.r.map(function(r){return r[1]}),m=Math.min.apply(null,caps),ci=caps.indexOf(m),mx=Math.max.apply(null,caps.concat([1]));
    res.innerHTML='';
    var up=st.r.map(function(r,i){var c=caps.slice();c[i]=c[i]*1.1;return Math.min.apply(null,c)}),gain=up[ci]-m;
    res.appendChild(out([['System throughput',fmt(m,1)+' /hr'],['Constraint',st.r[ci][0],'warn'],['Gain from +10% at the constraint','+'+fmt(gain,1)+' /hr','good'],['Gain from +10% anywhere else','0','bad']]));
    res.appendChild(verdict('Output cannot exceed '+fmt(m,1)+' units an hour until '+st.r[ci][0]+' improves. A 10 percent gain anywhere else adds nothing to output (it only adds idle time or inventory). Exploit the constraint first: no stops, no starving, no scrap.','warn'));
    ch.innerHTML='';var S=svg(420,40+st.r.length*34),W=250,x0=120;
    st.r.forEach(function(r,i){var y=14+i*34;S.appendChild(s('text',{x:x0-8,y:y+15,'text-anchor':'end'},r[0]));S.appendChild(s('rect',{x:x0,y:y,width:Math.max(1,W*r[1]/mx),height:22,'class':i===ci?'bd':'mu'}));S.appendChild(s('text',{x:x0+W*r[1]/mx+6,y:y+15,'class':'lb'},fmt(r[1],1)))});
    ch.appendChild(S)}
  right.appendChild(res);right.appendChild(ch);cols.appendChild(left);cols.appendChild(right);b.appendChild(cols);table();calc()}};

/* ---------- finance ---------- */
function irr(cf){var lo=-.9,hi=3,f=function(r){return cf.reduce(function(a,c,i){return a+c/Math.pow(1+r,i)},0)};if(f(lo)*f(hi)>0)return NaN;for(var i=0;i<80;i++){var m=(lo+hi)/2;if(f(lo)*f(m)<=0)hi=m;else lo=m}return (lo+hi)/2}
T['fw-dcf-eva']={name:'Value a project with discounted cash flow',
init:function(){return {inv:1200,cf:[300,380,420,420,380],w:9,g:0,tv:0}},
mount:function(b,st,upd){
  b.appendChild(sample());var cols=h('div',{'class':'cols'}),left=h('div'),right=h('div'),res=h('div'),ch=h('div');
  left.appendChild(h('div',{'class':'row'},field('Up-front investment (year 0)',numIn(st.inv,function(v){st.inv=v;upd();calc()},{label:'Investment'}))));
  var rw=h('div',{style:'display:grid;grid-template-columns:repeat(auto-fill,minmax(96px,1fr));gap:10px;margin:12px 0'});st.cf.forEach(function(c,i){rw.appendChild(field('Cash flow, year '+(i+1),numIn(c,function(v){st.cf[i]=v;upd();calc()},{label:'Cash flow year '+(i+1)})))});left.appendChild(rw);
  var tvc=h('input',{type:'checkbox','aria-label':'Include terminal value'});tvc.checked=!!st.tv;tvc.addEventListener('change',function(){st.tv=tvc.checked?1:0;upd();calc()});
  left.appendChild(h('div',{'class':'row'},field('Discount rate, WACC (%)',numIn(st.w,function(v){st.w=v;upd();calc()},{label:'WACC'})),field('Long-run growth after year 5 (%)',numIn(st.g,function(v){st.g=v;upd();calc()},{label:'Growth'})),h('label',{},tvc,' Include terminal value')));
  left.appendChild(h('p',{'class':'hint',text:'Enter free cash flow: operating cash less capital spending and working capital. Terminal value uses the growing-perpetuity formula on year 5 cash flow, and often dominates the answer, so look at the sensitivity table.'}));
  function tvOf(w,f){var r=w/100,n=st.cf.length;return r>st.g/100?st.cf[n-1]*f*(1+st.g/100)/(r-st.g/100)/Math.pow(1+r,n):NaN}
  function npv(w,f,tv){var r=w/100,tot=-st.inv;st.cf.forEach(function(c,i){tot+=c*f/Math.pow(1+r,i+1)});if(tv){var t=tvOf(w,f);if(isFinite(t))tot+=t}return tot}
  function calc(){var N=npv(st.w,1,st.tv),I=irr([-st.inv].concat(st.cf)),cum=-st.inv,pb=NaN,tvv=tvOf(st.w,1);st.cf.forEach(function(c,i){var prev=cum,d=c/Math.pow(1+st.w/100,i+1);cum+=d;if(isNaN(pb)&&cum>=0)pb=i+(-prev)/d});
    res.innerHTML='';res.appendChild(out([['Net present value',fmt(N),N>=0?'good':'bad'],['IRR (forecast years only)',isFinite(I)?fmt(I*100,1)+'%':'n/a'],['Discounted payback',isFinite(pb)?fmt(pb,1)+' yrs':'beyond forecast']]));
    var t=h('table'),tr=h('tr'),neg=0,pos=0;['NPV at','-20% cash','Base','+20% cash'].forEach(function(x){tr.appendChild(h('th',{text:x}))});t.appendChild(tr);
    [st.w-2,st.w,st.w+2].forEach(function(w){var row=h('tr');row.appendChild(h('td',{text:'WACC '+fmt(w,1)+'%'}));[.8,1,1.2].forEach(function(f){var v=npv(w,f,st.tv);if(v<0)neg++;else pos++;row.appendChild(h('td',{'class':'num',style:'color:var(--'+(v>=0?'cf-good':'cf-bad')+')',text:fmt(v)}))});t.appendChild(row)});res.appendChild(t);
    var msg=N>=0?'At '+st.w+'% the project earns more than its cost of capital in this case. '+(neg?'The red cells in the table show where it would not: those are the assumptions that could change the decision.':'No cell in the table turns negative, so the decision holds across cash flows 20% lower and a WACC up to 2 points higher.'):'At '+st.w+'% the project does not cover its cost of capital in this case. '+(pos?'The green cells show what would have to be true for it to work; test whether that is believable.':'It stays negative in every cell of the table. Look for what must be true for it to work.');
    if(st.tv&&isFinite(tvv)){var pvIn=st.cf.reduce(function(q,c,i){return q+c/Math.pow(1+st.w/100,i+1)},0)+tvv;msg+=' Terminal value is '+fmt(pvIn?tvv/pvIn*100:0,0)+'% of the present value of all future cash, so test the growth rate.'}
    if(st.tv&&!isFinite(tvv))msg+=' Terminal value is left out because growth is not below the discount rate.';
    res.appendChild(verdict(msg,N>=0?'good':'bad'));
    var showTV=st.tv&&isFinite(tvv),vals=[-st.inv].concat(st.cf.map(function(c,i){return c/Math.pow(1+st.w/100,i+1)})),labs=vals.map(function(_,i){return 'Yr '+i});if(showTV){vals.push(tvv);labs.push('Terminal')}
    var run=0,pts=vals.map(function(v){run+=v;return run}),n=vals.length,W=460,H=300,L=44,Rr=16,top=30,bot=44,mx=Math.max.apply(null,vals.concat(pts).concat([1])),mn=Math.min.apply(null,vals.concat(pts).concat([-1])),pad=(mx-mn)*.08;mx+=pad;mn-=pad;
    var y=function(v){return top+(H-top-bot)*(mx-v)/(mx-mn)},step=(W-L-Rr)/n,bw=Math.min(46,step*.7),xc=function(i){return L+step*(i+.5)},S=svg(W,H);
    [mx,0,mn].forEach(function(v,k){if(k===1)return;S.appendChild(s('text',{x:L-6,y:y(v)+3,'text-anchor':'end','class':'lb'},fmt(v)))});
    S.appendChild(s('line',{x1:L,x2:W-Rr,y1:y(0),y2:y(0),'class':'ax',style:'stroke:var(--t2)'}));S.appendChild(s('text',{x:L-6,y:y(0)+3,'text-anchor':'end'},'0'));
    vals.forEach(function(v,i){var tvbar=showTV&&i===n-1;S.appendChild(s('rect',{x:xc(i)-bw/2,y:v>=0?y(v):y(0),width:bw,height:Math.max(1,Math.abs(y(v)-y(0))),'class':tvbar?'mu':(v>=0?'gd':'bd')}));
      S.appendChild(s('text',{x:xc(i),y:tvbar?y(v)+34:(v>=0?y(v)-5:y(v)+13),'text-anchor':'middle',style:tvbar?'fill:var(--cf-ink);font-weight:700':''},fmt(v)));S.appendChild(s('text',{x:xc(i),y:H-26,'text-anchor':'middle','class':'lb'},labs[i]))});
    S.appendChild(s('polyline',{points:pts.map(function(p,i){return xc(i)+','+y(p)}).join(' '),'class':'acs'}));pts.forEach(function(p,i){S.appendChild(s('circle',{cx:xc(i),cy:y(p),r:3.5,'class':'ac'}))});
    if(isFinite(pb)){var px=xc(0)+pb*step;S.appendChild(s('line',{x1:px,x2:px,y1:y(0),y2:y(0)+26,stroke:'var(--paper)','stroke-width':1.5,'stroke-dasharray':'3 3'}));S.appendChild(s('text',{x:px,y:y(0)+40,'text-anchor':'middle',style:'font-weight:700'},'Payback '+fmt(pb,1)+' yrs'))}
    S.appendChild(s('text',{x:showTV?xc(n-1)-bw/2-8:W-Rr,y:showTV?Math.max(14,y(pts[n-1])+4):y(pts[n-1])+(pts[n-1]>=0?-26:30),'text-anchor':'end',style:'font-weight:700;fill:var(--accent)'},'NPV '+fmt(pts[n-1])));
    S.appendChild(s('text',{x:W-Rr,y:H-6,'text-anchor':'end','class':'lb'},'Bars: discounted cash. Line: running total.'+(showTV?' Terminal value shown as its own bar.':(st.tv?'':' Terminal value not included.'))));
    ch.innerHTML='';ch.appendChild(S)}
  right.appendChild(res);right.appendChild(ch);cols.appendChild(left);cols.appendChild(right);b.appendChild(cols);calc()}};

/* ---------- marketing ---------- */
T['fw-pocket-price']={name:'Build a pocket price waterfall',
init:function(){return {lp:100,r:[['Invoice discount',8],['Volume rebate (off invoice)',3],['Freight allowance',2.5],['Payment terms (cost of 60 days credit)',1.2],['Co-op marketing money',.8]]}},
mount:function(b,st,upd){
  b.appendChild(sample());var cols=h('div',{'class':'cols'}),left=h('div',{'class':'scroll'}),right=h('div'),res=h('div'),ch=h('div');
  function table(){left.innerHTML='';left.appendChild(h('div',{'class':'row'},field('List price per unit',numIn(st.lp,function(v){st.lp=Math.max(.01,v);upd();calc()},{min:0,label:'List price'}))));
    var t=h('table'),tr=h('tr');['Leak','% of list price',''].forEach(function(x){tr.appendChild(h('th',{text:x}))});t.appendChild(tr);
    st.r.forEach(function(r,i){var row=h('tr');[h('td',{},txtIn(r[0],function(v){r[0]=v;upd();calc()},'Leak')),h('td',{},numIn(r[1],function(v){r[1]=v;upd();calc()},{label:'Percent of list'})),h('td',{},h('button',{'class':'x',type:'button','aria-label':'Remove',text:'\u00d7',onclick:function(){st.r.splice(i,1);upd();table();calc()}}))].forEach(function(c){row.appendChild(c)});t.appendChild(row)});
    left.appendChild(t);left.appendChild(h('button',{'class':'btn2',type:'button',text:'Add a leak',style:'margin-top:10px',onclick:function(){st.r.push(['New item',1]);upd();table();calc()}}));
    left.appendChild(h('p',{'class':'hint',text:'Include the off-invoice items: rebates, freight, payment terms, co-op money. Those are the ones nobody sees on the invoice.'}))}
  function calc(){var lp=st.lp,tot=st.r.reduce(function(a,r){return a+r[1]},0),pp=lp*(1-tot/100);res.innerHTML='';
    res.appendChild(out([['Pocket price',fmt(pp,2),tot>25?'bad':tot>12?'warn':'good'],['Leaked from list',fmt(tot,1)+'%'],['Biggest leak',(st.r.slice().sort(function(a,b){return b[1]-a[1]})[0]||['-'])[0]]]));
    ch.innerHTML='';var n=st.r.length+2,S=svg(520,80+n*30),W=260,x0=170,run=lp,y=10;
    function bar(l,a,b2,cls){S.appendChild(s('text',{x:x0-8,y:y+16,'text-anchor':'end'},l.length>26?l.slice(0,25)+'\u2026':l));S.appendChild(s('rect',{x:x0+W*a/lp,y:y,width:Math.max(1,W*(b2-a)/lp),height:22,'class':cls}));y+=30}
    bar('List price',0,lp,'mu');S.appendChild(s('text',{x:x0+W+6,y:y-14,'class':'lb'},fmt(lp,2)));st.r.forEach(function(r){var amt=lp*r[1]/100;run-=amt;bar(r[0],run,run+amt,'bd');S.appendChild(s('text',{x:x0+W*(run+amt)/lp+6,y:y-14,'class':'lb'},'-'+fmt(amt,2)))});
    bar('Pocket price',0,run,'gd');S.appendChild(s('text',{x:x0+W*run/lp+6,y:y-14,style:'font-weight:700'},fmt(run,2)));S.appendChild(s('text',{x:x0,y:y+12,'class':'lb'},'list price '+fmt(lp,2)+', pocket price '+fmt(run,2)+' ('+fmt(tot,1)+'% leaked)'));ch.appendChild(S)}
  right.appendChild(res);right.appendChild(ch);cols.appendChild(left);cols.appendChild(right);b.appendChild(cols);table();calc()}};

T['fw-nps']={name:'Work out your Net Promoter Score',
init:function(){return {c:[2,1,2,3,4,6,10,24,38,41,47]}},
mount:function(b,st,upd){
  b.appendChild(sample());var cols=h('div',{'class':'cols'}),left=h('div'),right=h('div'),res=h('div'),ch=h('div');
  left.appendChild(h('p',{'class':'hint',text:'How many customers gave each score from 0 to 10?'}));
  var g=h('div',{style:'display:grid;grid-template-columns:repeat(auto-fill,minmax(88px,1fr));gap:8px'});
  st.c.forEach(function(c,i){g.appendChild(field('Score '+i,numIn(c,function(v){st.c[i]=Math.max(0,Math.round(v));upd();calc()},{min:0,label:'Responses scoring '+i})))});left.appendChild(g);
  function calc(){var tot=st.c.reduce(function(a,c){return a+c},0),pr=st.c[9]+st.c[10],pa=st.c[7]+st.c[8],de=st.c.slice(0,7).reduce(function(a,c){return a+c},0),nps=tot?(pr-de)/tot*100:0;
    res.innerHTML='';res.appendChild(out([['NPS',fmt(nps),nps>=50?'good':nps>=0?'warn':'bad'],['Promoters (9-10)',fmt(tot?pr/tot*100:0,0)+'%'],['Detractors (0-6)',fmt(tot?de/tot*100:0,0)+'%'],['Responses',fmt(tot)]]));
    res.appendChild(verdict('The score only counts if someone calls the '+fmt(de)+' detractors back, asks why, and fixes what they say. Compare it with retention and share of wallet, not on its own.',''));
    ch.innerHTML='';var S=svg(420,196),mx=Math.max.apply(null,st.c.concat([1]));
    st.c.forEach(function(c,i){var x=14+i*37,hh=118*c/mx;S.appendChild(s('rect',{x:x,y:150-hh,width:30,height:Math.max(1,hh),'class':i>=9?'gd':i>=7?'mu':'bd'}));S.appendChild(s('text',{x:x+15,y:168,'text-anchor':'middle','class':'lb'},String(i)));S.appendChild(s('text',{x:x+15,y:144-hh,'text-anchor':'middle','class':'lb'},String(c)))});S.appendChild(s('text',{x:210,y:186,'text-anchor':'middle'},'Score given (0 to 10): responses at each score. Red 0-6, grey 7-8, green 9-10'));
    ch.appendChild(S)}
  right.appendChild(res);right.appendChild(ch);cols.appendChild(left);cols.appendChild(right);b.appendChild(cols);calc()}};

/* ---------- digital ---------- */
T['fw-innovation-ambition']={name:'Check your innovation split',
init:function(){return {r:[['Line speed upgrade',420,'Core'],['New coating grade',160,'Adjacent'],['Sensor-based monitoring service',90,'Adjacent'],['Hydrogen-ready product study',30,'Transformational'],['Packaging redesign',250,'Core']]}},
mount:function(b,st,upd){
  b.appendChild(sample());var holder=h('div',{'class':'scroll'}),res=h('div'),L=['Core','Adjacent','Transformational'];b.appendChild(holder);b.appendChild(res);
  function calc(){var tot=0,by={Core:0,Adjacent:0,Transformational:0};st.r.forEach(function(r){by[r[2]]+=r[1];tot+=r[1]});res.innerHTML='';
    var pct=L.map(function(k){return tot?by[k]/tot*100:0});
    res.appendChild(out(L.map(function(k,i){return [k,fmt(pct[i],0)+'%']})));
    var bar=h('div',{'class':'stack'});['mu','wn','bd'];[['var(--steel)',pct[0]],['var(--cf-warn)',pct[1]],['var(--cf-bad)',pct[2]]].forEach(function(p){bar.appendChild(h('i',{style:'width:'+p[1]+'%;background:'+p[0]}))});res.appendChild(bar);res.appendChild(h('p',{'class':'hint',text:'Bar: dark = core, amber = adjacent, red = transformational.'}));
    res.appendChild(verdict('A common starting split is about 70 core, 20 adjacent and 10 transformational. Yours is '+Math.round(pct[0])+' / '+Math.round(pct[1])+' / '+Math.round(pct[2])+'. Compare it with your growth ambition and industry before moving money, and give each level its own measures and leaders.',pct[0]>85?'warn':''))}
  function draw(){holder.innerHTML='';var t=h('table'),tr=h('tr');['Initiative','Budget','Level',''].forEach(function(x){tr.appendChild(h('th',{text:x}))});t.appendChild(tr);
    st.r.forEach(function(r,i){var row=h('tr');[h('td',{},txtIn(r[0],function(v){r[0]=v;upd()},'Initiative')),h('td',{},numIn(r[1],function(v){r[1]=Math.max(0,v);upd();calc()},{min:0,label:'Budget'})),h('td',{},sel(L,r[2],function(v){r[2]=v;upd();calc()},'Level')),h('td',{},h('button',{'class':'x',type:'button','aria-label':'Remove',text:'\u00d7',onclick:function(){st.r.splice(i,1);upd();draw();calc()}}))].forEach(function(c){row.appendChild(c)});t.appendChild(row)});
    holder.appendChild(t);holder.appendChild(h('button',{'class':'btn2',type:'button',text:'Add an initiative',style:'margin-top:10px',onclick:function(){st.r.push(['New initiative',50,'Core']);upd();draw();calc()}}))}
  draw();calc()}};

/* ---------- people ---------- */
T['fw-nine-box-talent']={name:'Place people on the nine-box',
init:function(){return {r:[['A. Singh',3,3],['B. Tremblay',3,2],['C. Okafor',2,3],['D. Lee',2,2],['E. Moreau',1,2]]}},
mount:function(b,st,upd){
  b.appendChild(sample());b.appendChild(h('p',{'class':'hint',text:'1 = low, 2 = medium, 3 = high. Use this-year results for performance and observable signs for potential. Calibrate in a group before anyone sees the grid.'}));
  var cols=h('div',{'class':'cols'}),left=h('div',{'class':'scroll'}),right=h('div'),grid=h('div');
  function table(){left.innerHTML='';var t=h('table'),tr=h('tr');['Person','Performance','Potential',''].forEach(function(x){tr.appendChild(h('th',{text:x}))});t.appendChild(tr);var o=[[1,'Low'],[2,'Medium'],[3,'High']];
    st.r.forEach(function(r,i){var row=h('tr');[h('td',{},txtIn(r[0],function(v){r[0]=v;upd();draw()},'Person')),h('td',{},sel(o,r[1],function(v){r[1]=+v;upd();draw()},'Performance')),h('td',{},sel(o,r[2],function(v){r[2]=+v;upd();draw()},'Potential')),h('td',{},h('button',{'class':'x',type:'button','aria-label':'Remove',text:'\u00d7',onclick:function(){st.r.splice(i,1);upd();table();draw()}}))].forEach(function(c){row.appendChild(c)});t.appendChild(row)});
    left.appendChild(t);left.appendChild(h('button',{'class':'btn2',type:'button',text:'Add a person',style:'margin-top:10px',onclick:function(){st.r.push(['New person',2,2]);upd();table();draw()}}))}
  function draw(){grid.innerHTML='';var nm=['Low','Medium','High'],box=h('div',{'class':'box9'});
    for(var pot=3;pot>=1;pot--)for(var pf=1;pf<=3;pf++){var c=h('div');c.appendChild(h('h5',{text:'Potential '+nm[pot-1]+' | Perf. '+nm[pf-1]}));st.r.filter(function(r){return r[1]===pf&&r[2]===pot}).forEach(function(r){c.appendChild(h('span',{text:r[0]}))});box.appendChild(c)}
    grid.appendChild(box);var hi=st.r.filter(function(r){return r[1]===3&&r[2]===3}).length;grid.appendChild(h('p',{'class':'hint',text:hi+' of '+st.r.length+' placed in the top-right box. If that share is very high or zero, challenge the ratings before acting on them. Then agree one action per person.'}))}
  right.appendChild(grid);cols.appendChild(left);cols.appendChild(right);b.appendChild(cols);table();draw()}};

/* ---------- change ---------- */
T['fw-adkar']={name:'Find the barrier point',
init:function(){return {who:'Operators on the new scheduling system',v:[5,4,2,2,1]}},
mount:function(b,st,upd){
  b.appendChild(h('p',{'class':'hint',text:'Score one group on each element from 1 to 5, through conversation with their managers. The barrier point is the first element scoring 3 or less. Fixing a later element first does not work.'}));
  var cols=h('div',{'class':'cols'}),left=h('div'),right=h('div'),res=h('div'),ch=h('div'),N=['Awareness','Desire','Knowledge','Ability','Reinforcement'],
  help=['Sponsors: explain why the change is needed and what happens if nothing changes.','Managers: talk to each person about what it means for them and what they are worried about.','Trainers: teach how to do it.','Coaching and practice time, in the real job, with someone who can correct them.','Recognition, feedback and accountability once it is live. Plan it before go-live.'];
  left.appendChild(field('Group being scored',txtIn(st.who,function(v){st.who=v;upd()},'Group')));
  N.forEach(function(n,i){var val=h('b',{text:st.v[i],style:'color:var(--accent);margin-left:8px'}),r=h('input',{type:'range',min:1,max:5,step:1,value:st.v[i],'aria-label':n});r.addEventListener('input',function(){st.v[i]=+r.value;val.textContent=r.value;upd();calc()});left.appendChild(h('div',{style:'margin:14px 0 0'},h('label',{text:n}),val,r))});
  function calc(){var bp=st.v.findIndex(function(x){return x<=3});res.innerHTML='';
    res.appendChild(out([['Barrier point',bp<0?'None':N[bp],bp<0?'good':'bad']]));
    res.appendChild(verdict(bp<0?'No element scores 3 or less. Keep reinforcing and re-score in a few weeks.':'Aim effort at '+N[bp].toLowerCase()+' first. '+help[bp],bp<0?'good':'bad'));
    ch.innerHTML='';var S=svg(420,200);N.forEach(function(n,i){var x=16+i*80,hh=130*st.v[i]/5;S.appendChild(s('rect',{x:x,y:160-hh,width:60,height:hh,'class':i===bp?'bd':st.v[i]<=3?'wn':'gd'}));S.appendChild(s('text',{x:x+30,y:178,'text-anchor':'middle','class':'lb'},n));S.appendChild(s('text',{x:x+30,y:154-hh,'text-anchor':'middle'},String(st.v[i])))});S.appendChild(s('line',{x1:10,x2:410,y1:160-130*3/5,y2:160-130*3/5,'class':'gr'}));
    ch.appendChild(S)}
  right.appendChild(res);right.appendChild(ch);cols.appendChild(left);cols.appendChild(right);b.appendChild(cols);calc()}};

T['fw-dice']={name:'Score change projects with DICE',
init:function(){return {r:[['New MES rollout',3,3,2,3,3],['Plant 2 reorganization',2,2,1,2,2],['Safety culture program',1,2,2,1,2]]}},
mount:function(b,st,upd){
  b.appendChild(sample());b.appendChild(h('p',{'class':'hint',text:'Score each factor 1 (best) to 4 (worst). D: time between formal reviews. I: team integrity (capability). C1: senior leader commitment. C2: commitment of the people affected. E: effort, as extra work on top of the day job. Score = D + 2I + 2C1 + C2 + E.'}));
  var holder=h('div',{'class':'scroll'}),res=h('div');b.appendChild(holder);b.appendChild(res);
  var Z=function(x){return x<=14?['Win','good']:x<=17?['Worry','warn']:['Woe','bad'];};
  function sc(r){return r[1]+2*r[2]+2*r[3]+r[4]+r[5]}
  function draw(){holder.innerHTML='';var t=h('table'),tr=h('tr');['Project','D','I','C1','C2','E','Score','Zone','Driver',''].forEach(function(x){tr.appendChild(h('th',{text:x}))});t.appendChild(tr);
    st.r.forEach(function(r,i){var row=h('tr'),sct=h('td',{'class':'num'}),zt=h('td'),dr=h('td');function f(){var v=sc(r),z=Z(v);sct.textContent=v;zt.innerHTML='';zt.appendChild(h('span',{'class':'pill '+z[1],text:z[0]}));var w=[r[1],2*r[2],2*r[3],r[4],r[5]],m=Math.max.apply(null,w),nm=['Duration','Integrity','Senior commitment','Staff commitment','Effort'];dr.textContent=v>14?nm[w.indexOf(m)]:''}
      row.appendChild(h('td',{},txtIn(r[0],function(v){r[0]=v;upd()},'Project')));for(var k=1;k<=5;k++)(function(k){row.appendChild(h('td',{},sel([1,2,3,4],r[k],function(v){r[k]=+v;upd();f()},['','Duration','Integrity','Senior commitment','Staff commitment','Effort'][k])))})(k);
      f();row.appendChild(sct);row.appendChild(zt);row.appendChild(dr);row.appendChild(h('td',{},h('button',{'class':'x',type:'button','aria-label':'Remove',text:'\u00d7',onclick:function(){st.r.splice(i,1);upd();draw()}})));t.appendChild(row)});
    holder.appendChild(t);holder.appendChild(h('button',{'class':'btn2',type:'button',text:'Add a project',style:'margin-top:10px',onclick:function(){st.r.push(['New project',2,2,2,2,2]);upd();draw()}}));
    res.innerHTML='';res.appendChild(verdict('Zones as published by the authors: Win 7 to 14, Worry above 14 up to 17, Woe above 17 up to 28. For a project in Worry or Woe, fix the driver shown: shorten the review gap, strengthen the team, make sponsorship visible, or take work off people.',''))}
  draw()}};

/* ---------- execution ---------- */
T['fw-okrs']={name:'Score your OKRs',
init:function(){return {o:'Cut unplanned downtime on the slab caster',k:[['Unplanned downtime hours per month',60,30,44,'Aspirational'],['Operator-led inspections completed per week',0,40,40,'Committed'],['Repeat failures on the top five assets',9,3,5,'Aspirational']]}},
mount:function(b,st,upd){
  b.appendChild(sample());b.appendChild(h('p',{'class':'hint',text:'Each key result is from X to Y by the end of the quarter, an outcome and not an activity. Progress is (now - start) / (target - start).'}));
  b.appendChild(field('Objective',txtIn(st.o,function(v){st.o=v;upd()},'Objective')));
  var holder=h('div',{'class':'scroll'}),res=h('div');b.appendChild(holder);b.appendChild(res);
  function pr(k){var d=k[2]-k[1];return d?clamp((k[3]-k[1])/d,0,1):0}
  function calc(){res.innerHTML='';var a=st.k.length?st.k.reduce(function(x,k){return x+pr(k)},0)/st.k.length:0,miss=st.k.filter(function(k){return k[4]==='Committed'&&pr(k)<1}).length;
    res.appendChild(out([['Objective score',fmt(a,2),a>=.7?'good':a>=.4?'warn':'bad'],['Committed key results not met',String(miss),miss?'bad':'good']]));
    res.appendChild(verdict('Aspirational key results are set to stretch, so landing short is expected. A committed key result that is not met is a plan problem to explain, not a stretch to celebrate.',''))}
  function draw(){holder.innerHTML='';var t=h('table'),tr=h('tr');['Key result','Start','Target','Now','Type','Progress',''].forEach(function(x){tr.appendChild(h('th',{text:x}))});t.appendChild(tr);
    st.k.forEach(function(k,i){var row=h('tr'),bar=h('td');function f(){var p=pr(k);bar.innerHTML='';bar.appendChild(h('div',{'class':'cfa-bar',style:'margin:0;min-width:80px'},h('i',{style:'width:'+Math.round(p*100)+'%'})))}f();
      [h('td',{},txtIn(k[0],function(v){k[0]=v;upd()},'Key result')),h('td',{},numIn(k[1],function(v){k[1]=v;upd();f();calc()},{label:'Start'})),h('td',{},numIn(k[2],function(v){k[2]=v;upd();f();calc()},{label:'Target'})),h('td',{},numIn(k[3],function(v){k[3]=v;upd();f();calc()},{label:'Now'})),h('td',{},sel(['Committed','Aspirational'],k[4],function(v){k[4]=v;upd();calc()},'Type')),bar,h('td',{},h('button',{'class':'x',type:'button','aria-label':'Remove',text:'\u00d7',onclick:function(){st.k.splice(i,1);upd();draw();calc()}}))].forEach(function(c){row.appendChild(c)});t.appendChild(row)});
    holder.appendChild(t);holder.appendChild(h('button',{'class':'btn2',type:'button',text:'Add a key result',style:'margin-top:10px',onclick:function(){st.k.push(['',0,100,0,'Aspirational']);upd();draw();calc()}}))}
  draw();calc()}};

/* ---------- risk ---------- */
T['fw-fmea']={name:'Rank failure modes by RPN',
init:function(){return {r:[['Seal leaks: coolant in the product',9,3,4],['Sensor drifts: wrong temperature accepted',7,5,7],['Operator skips torque check',6,6,5],['Label printed for the wrong part',5,3,3]]}},
mount:function(b,st,upd){
  b.appendChild(sample());b.appendChild(h('p',{'class':'hint',text:'Rate each failure mode 1 to 10 for Severity, Occurrence and Detection (10 = hardest to detect), using the scales your team has agreed. RPN = S x O x D. Check severity first: a high-severity failure needs action even when the RPN is low.'}));
  var holder=h('div',{'class':'scroll'}),res=h('div');b.appendChild(holder);b.appendChild(res);var o10=[1,2,3,4,5,6,7,8,9,10];
  function calc(){res.innerHTML='';var rs=st.r.map(function(r,i){return {r:r,i:i,rpn:r[1]*r[2]*r[3]}}).sort(function(a,b){return b.rpn-a.rpn}),mx=Math.max.apply(null,rs.map(function(x){return x.rpn}).concat([1]));
    var sev=st.r.filter(function(r){return r[1]>=9}).length;res.appendChild(out([['Highest RPN',rs.length?fmt(rs[0].rpn):'-',rs.length&&rs[0].rpn>=200?'bad':'warn'],['Severity 9 or 10',String(sev),sev?'bad':'good']]));
    var S=svg(460,20+rs.length*30),x0=190,W=220;rs.forEach(function(x,k){var y=8+k*30,nm=x.r[0]||'(blank)';S.appendChild(s('text',{x:x0-8,y:y+15,'text-anchor':'end'},nm.length>32?nm.slice(0,31)+'\u2026':nm));S.appendChild(s('rect',{x:x0,y:y,width:Math.max(1,W*x.rpn/mx),height:22,'class':x.r[1]>=9?'bd':x.rpn>=100?'wn':'mu'}));S.appendChild(s('text',{x:x0+W*x.rpn/mx+6,y:y+15,'class':'lb'},String(x.rpn)))});
    res.appendChild(S);res.appendChild(h('p',{'class':'hint',text:'Red bars have severity 9 or 10. Assign actions to the top of this list, then re-rate once they are in place.'}))}
  function draw(){holder.innerHTML='';var t=h('table'),tr=h('tr');['Failure mode and effect','S','O','D','RPN',''].forEach(function(x){tr.appendChild(h('th',{text:x}))});t.appendChild(tr);
    st.r.forEach(function(r,i){var row=h('tr'),rp=h('td',{'class':'num'});function f(){rp.textContent=r[1]*r[2]*r[3]}f();
      row.appendChild(h('td',{},txtIn(r[0],function(v){r[0]=v;upd();calc()},'Failure mode')));for(var k=1;k<=3;k++)(function(k){row.appendChild(h('td',{},sel(o10,r[k],function(v){r[k]=+v;upd();f();calc()},['','Severity','Occurrence','Detection'][k])))})(k);
      row.appendChild(rp);row.appendChild(h('td',{},h('button',{'class':'x',type:'button','aria-label':'Remove',text:'\u00d7',onclick:function(){st.r.splice(i,1);upd();draw();calc()}})));t.appendChild(row)});
    holder.appendChild(t);holder.appendChild(h('button',{'class':'btn2',type:'button',text:'Add a failure mode',style:'margin-top:10px',onclick:function(){st.r.push(['',5,5,5]);upd();draw();calc()}}))}
  draw();calc()}};

/* ---------- batch 2: strategy, execution, operations, change ---------- */
function rowTable(holder,heads,rows,mk,onAdd,addLabel,after){
  holder.innerHTML='';var t=h('table'),tr=h('tr');heads.concat(['']).forEach(function(x){tr.appendChild(h('th',{text:x}))});t.appendChild(tr);
  rows.forEach(function(r,i){var row=h('tr');mk(r,i).forEach(function(c){row.appendChild(c)});row.appendChild(h('td',{},h('button',{'class':'x',type:'button','aria-label':'Remove row',text:'\u00d7',onclick:function(){rows.splice(i,1);after(true)}})));t.appendChild(row)});
  holder.appendChild(t);if(onAdd)holder.appendChild(h('button',{'class':'btn2',type:'button',text:addLabel,style:'margin-top:10px',onclick:function(){onAdd();after(true)}}))}
function T2(id,o){T[id]=o}

T2('fw-pestel',{name:'Rate and sort the outside forces',
init:function(){return {r:[['Import duty change on steel','Political',5,2,'Reprice the import-exposed lines'],['Interest rates stay high','Economic',3,4,''],['Skilled trades shortage','Social',4,5,'Start the apprenticeship intake early'],['Remote monitoring spreads','Technological',3,4,''],['Carbon pricing tightens','Environmental',5,3,'Run a cost scenario']]}},
mount:function(b,st,upd){
  b.appendChild(sample());b.appendChild(h('p',{'class':'hint',text:'Rate impact (how much it would change a decision) and certainty (how sure you are it will happen), 1 to 5. High impact and high certainty means plan for it. High impact and low certainty means build a scenario and set a trigger. Low impact: delete it.'}));
  var C=['Political','Economic','Social','Technological','Environmental','Legal'],cols=h('div',{'class':'cols'}),left=h('div',{'class':'scroll'}),right=h('div'),chart=h('div'),lst=h('div');
  var cls=function(r){return r[2]>=4?(r[3]>=4?['Plan for it','bad']:['Scenario and trigger','warn']):['Delete','good']};
  function table(){rowTable(left,['Factor','Type','Impact','Certainty','So what'],st.r,function(r){return [h('td',{},txtIn(r[0],function(v){r[0]=v;upd();draw()},'Factor')),h('td',{},sel(C,r[1],function(v){r[1]=v;upd();draw()},'Type')),h('td',{},sel([1,2,3,4,5],r[2],function(v){r[2]=+v;upd();draw()},'Impact')),h('td',{},sel([1,2,3,4,5],r[3],function(v){r[3]=+v;upd();draw()},'Certainty')),h('td',{},txtIn(r[4],function(v){r[4]=v;upd();draw()},'So what'))]},function(){st.r.push(['New factor','Economic',3,3,''])},'Add a factor',function(re){table();draw()})}
  function draw(){chart.innerHTML='';var S=svg(300,300),o=34,c=52;
    for(var i=1;i<=5;i++)for(var k=1;k<=5;k++)S.appendChild(s('rect',{x:o+(i-1)*c,y:8+(5-k)*c,width:c,height:c,'class':k>=4?(i>=4?'bd':'wn'):'gd','fill-opacity':.18,stroke:'var(--line)'}));
    var cnt={};st.r.forEach(function(r,i){var key=r[3]+'_'+r[2],n=cnt[key]=(cnt[key]||0)+1;n--;var x=o+(r[3]-1)*c+14+(n%3)*12,y=8+(5-r[2])*c+14+Math.floor(n/3)*14;S.appendChild(s('circle',{cx:x,cy:y,r:8,'class':'ac'}));S.appendChild(s('text',{x:x,y:y+4,'text-anchor':'middle',style:'fill:var(--cf-ink);font-weight:700;font-size:10px'},r[1].charAt(0)==='E'&&r[1]==='Environmental'?'En':r[1].charAt(0)))});
    S.appendChild(s('text',{x:o+2.5*c,y:292,'text-anchor':'middle'},'Certainty'));S.appendChild(s('text',{x:10,y:8+2.5*c,'text-anchor':'middle',transform:'rotate(-90 10 '+(8+2.5*c)+')'},'Impact'));chart.appendChild(S);
    lst.innerHTML='';var keep=st.r.filter(function(r){return cls(r)[1]!=='good'}).sort(function(a,b){return b[2]*b[3]-a[2]*a[3]});
    lst.appendChild(out([['Factors kept',keep.length+' of '+st.r.length],['Plan for',String(st.r.filter(function(r){return cls(r)[0]==='Plan for it'}).length),'bad']]));
    keep.forEach(function(r){lst.appendChild(verdict(r[0]+' ('+r[1]+'): '+cls(r)[0].toLowerCase()+(r[4]?'. So what: '+r[4]:'. So what: not written yet. Write it before you keep this factor.'),cls(r)[1]))})}
  right.appendChild(chart);right.appendChild(lst);cols.appendChild(left);cols.appendChild(right);b.appendChild(cols);table();draw()}});

T2('fw-blue-ocean',{name:'Draw your strategy canvas',
init:function(){return {r:[['Price',4,3],['Product range',5,2],['Custom sizes',4,1],['Lead time',3,5],['Technical support',2,4],['Online ordering',1,5]]}},
mount:function(b,st,upd){
  b.appendChild(sample());b.appendChild(h('p',{'class':'hint',text:'List the factors the industry competes on. Score the industry average and your new offer from 0 (none) to 5 (high). The tool reads the four actions from the gap: eliminate, reduce, raise, create.'}));
  var cols=h('div',{'class':'cols'}),left=h('div',{'class':'scroll'}),right=h('div'),chart=h('div'),res=h('div');
  var act=function(r){var i=r[1],n=r[2];return n===i?['Keep','']:(n===0&&i>0)?['Eliminate','bad']:(i===0&&n>0)?['Create','good']:n<i?['Reduce','warn']:['Raise','good']};
  function table(){rowTable(left,['Factor','Industry','New offer','Action'],st.r,function(r){var at=h('td');function f(){var a=act(r);at.innerHTML='';at.appendChild(h('span',{'class':'pill '+a[1],text:a[0]}))}f();return [h('td',{},txtIn(r[0],function(v){r[0]=v;upd();draw()},'Factor')),h('td',{},sel([0,1,2,3,4,5],r[1],function(v){r[1]=+v;upd();f();draw()},'Industry score')),h('td',{},sel([0,1,2,3,4,5],r[2],function(v){r[2]=+v;upd();f();draw()},'New offer score')),at]},function(){st.r.push(['New factor',3,3])},'Add a factor',function(){table();draw()})}
  function draw(){chart.innerHTML='';var n=st.r.length,W=460,H=260,L=36,Rr=14,S=svg(W,H),x=function(i){return n>1?L+(W-L-Rr)*i/(n-1):W/2},y=function(v){return 36+(H-92)*(1-v/5)};
    S.appendChild(s('line',{x1:L,y1:y(0),x2:W-Rr,y2:y(0),'class':'ax'}));[0,5].forEach(function(v){S.appendChild(s('text',{x:L-6,y:y(v)+3,'text-anchor':'end','class':'lb'},v?'5 high':'0 none'))});
    [['mu',1],['acs',2]].forEach(function(p){var pts=st.r.map(function(r,i){return x(i)+','+y(r[p[1]])}).join(' ');S.appendChild(s('polyline',{points:pts,'class':p[0]==='acs'?'acs':'',fill:'none',stroke:p[0]==='mu'?'var(--steel)':'',style:p[0]==='mu'?'stroke-width:2;stroke-dasharray:5 4':''}))});
    st.r.forEach(function(r,i){S.appendChild(s('circle',{cx:x(i),cy:y(r[2]),r:4,'class':'ac'}));S.appendChild(s('text',{x:x(i),y:y(r[2])-8,'text-anchor':'middle','class':'lb'},String(r[2])));var t=s('text',{x:x(i),y:H-40,'text-anchor':'end',transform:'rotate(-30 '+x(i)+' '+(H-40)+')'},r[0].length>16?r[0].slice(0,15)+'\u2026':r[0]);S.appendChild(t)});
    S.appendChild(s('text',{x:W-Rr,y:12,'text-anchor':'end','class':'lb'},'dashed: industry average | solid: new curve'));chart.appendChild(S);
    var ch=st.r.filter(function(r){return r[1]!==r[2]}).length,big=st.r.filter(function(r){return Math.abs(r[1]-r[2])>=2}).length;res.innerHTML='';
    res.appendChild(out([['Factors changed',ch+' of '+n],['Changed by 2 or more',String(big),big?'good':'warn']]));
    res.appendChild(verdict(big<2?'The new curve is close to the industry curve. A real blue ocean usually shows a few bold moves, not many small ones, and a shape that is clearly different.':'The curve breaks from the industry pattern in '+big+' places. Check it has focus (a few factors), divergence from rivals, and a tagline you can say in one line. Then test whether rivals could copy it.',big<2?'warn':'good'))}
  right.appendChild(chart);right.appendChild(res);cols.appendChild(left);cols.appendChild(right);b.appendChild(cols);table();draw()}});

T2('fw-ten-tests',{name:'Score a draft strategy against the ten tests',
init:function(){return {r:['Will it beat the market?','Does it tap a true source of advantage?','Is it granular about where to compete?','Does it put you ahead of trends?','Does it rest on privileged insights?','Does it embrace uncertainty?','Does it balance commitment and flexibility?','Is it contaminated by bias?','Is there conviction to act?','Has it been translated into an action plan?'].map(function(q,i){return [q,[1,0,0,1,0,0,1,1,1,1][i]===1?'Pass':'Partial','']})}},
mount:function(b,st,upd){
  b.appendChild(h('p',{'class':'hint',text:'Have someone who did not write the strategy score it: pass, partial or fail, with a one-line reason. For the bias test, pass means the draft is NOT contaminated by bias. The pre-filled scores are an invented example.'}));
  var holder=h('div',{'class':'scroll'}),res=h('div');b.appendChild(holder);b.appendChild(res);
  function calc(){res.innerHTML='';var p=st.r.filter(function(r){return r[1]==='Pass'}).length,pa=st.r.filter(function(r){return r[1]==='Partial'}).length,f=st.r.filter(function(r){return r[1]==='Fail'}).length;
    res.appendChild(out([['Pass',String(p),'good'],['Partial',String(pa),'warn'],['Fail',String(f),f?'bad':'good']]));
    st.r.forEach(function(r,i){if(r[1]!=='Pass')res.appendChild(verdict((i+1)+'. '+r[0]+' '+r[1].toLowerCase()+'. '+(r[2]||'Write what analysis or decision would fix it.'),r[1]==='Fail'?'bad':'warn'))});
    res.appendChild(h('p',{'class':'hint',text:'Fix the fails before the board meeting, or state them openly as known gaps. Use the tests as a review, not as a template to write to.'}))}
  var t=h('table'),tr=h('tr');['#','Test','Score','Reason'].forEach(function(x){tr.appendChild(h('th',{text:x}))});t.appendChild(tr);
  st.r.forEach(function(r,i){var row=h('tr');[h('td',{text:String(i+1)}),h('td',{text:r[0]}),h('td',{},sel(['Pass','Partial','Fail'],r[1],function(v){r[1]=v;upd();calc()},'Score for test '+(i+1))),h('td',{},txtIn(r[2],function(v){r[2]=v;upd();calc()},'Reason'))].forEach(function(c){row.appendChild(c)});t.appendChild(row)});
  holder.appendChild(t);calc()}});

T2('fw-four-dx',{name:'Keep a compelling scoreboard',
init:function(){return {start:60,target:30,weeks:12,lead:'Preventive work orders on the five worst assets, done',lag:'Breakdown hours a month',w:[[58,70],[55,80],[56,90],[52,100],[50,100]]}},
mount:function(b,st,upd){
  b.appendChild(sample());b.appendChild(h('p',{'class':'hint',text:'Write the wildly important goal as from X to Y by when. Each week enter the lag measure (the result) and the lead measure (what the team did, as a percent of its commitment). If the lead measure is near 100 percent and the result is not moving, change the lead measure.'}));
  var cols=h('div',{'class':'cols'}),left=h('div'),right=h('div'),res=h('div'),ch=h('div'),holder=h('div',{'class':'scroll'});
  left.appendChild(field('Lag measure',txtIn(st.lag,function(v){st.lag=v;upd()},'Lag measure')));
  left.appendChild(h('div',{'class':'row'},field('From',numIn(st.start,function(v){st.start=v;upd();calc()},{label:'Start'})),field('To',numIn(st.target,function(v){st.target=v;upd();calc()},{label:'Target'})),field('Weeks to deadline',numIn(st.weeks,function(v){st.weeks=Math.max(2,Math.round(v));upd();calc()},{min:2,label:'Weeks'}))));
  left.appendChild(field('Lead measure',txtIn(st.lead,function(v){st.lead=v;upd()},'Lead measure')));left.appendChild(holder);
  function tab(){rowTable(holder,['Week','Result (lag)','Lead measure %'],st.w,function(r,i){return [h('td',{text:String(i+1)}),h('td',{},numIn(r[0],function(v){r[0]=v;upd();calc()},{label:'Result week '+(i+1)})),h('td',{},numIn(r[1],function(v){r[1]=v;upd();calc()},{min:0,max:100,label:'Lead week '+(i+1)}))]},function(){var l=st.w[st.w.length-1]||[st.start,100];st.w.push([l[0],l[1]])},'Add a week',function(){tab();calc()})}
  function calc(){var n=st.w.length,last=n?st.w[n-1][0]:st.start,pace=st.start+(st.target-st.start)*Math.min(1,n/st.weeks),dir=st.target<st.start?-1:1,ahead=dir*(last-pace)>=0,prog=(last-st.start)/((st.target-st.start)||1),leadAvg=n?st.w.reduce(function(a,w){return a+w[1]},0)/n:0;
    res.innerHTML='';res.appendChild(out([['Latest result',fmt(last,1)],['Where the pace line is',fmt(pace,1),ahead?'good':'bad'],['Progress to goal',fmt(clamp(prog,-1,2)*100,0)+'%'],['Lead measure, average',fmt(leadAvg,0)+'%']]));
    var stuck=n>=3&&leadAvg>=90&&prog<0.5*Math.min(1,n/st.weeks);
    res.appendChild(verdict(stuck?'The team is hitting its lead measure ('+fmt(leadAvg,0)+'%) but the result is behind the pace line. The lead measure probably does not predict the result. Look at where the result is actually coming from and choose a new one.':ahead?'On or ahead of the pace line. Keep the weekly commitments going.':'Behind the pace line. Look at last week\u2019s commitments: were they made, kept, and aimed at the right place?',stuck?'bad':ahead?'good':'warn'));
    ch.innerHTML='';var S=svg(460,230),W=460,L=40,Rr=16,x=function(i){return L+(W-L-Rr)*i/st.weeks},lo=Math.min(st.start,st.target,last)-2,hi=Math.max(st.start,st.target,last)+2,y=function(v){return 16+150*(hi-v)/(hi-lo||1)};
    S.appendChild(s('line',{x1:x(0),y1:y(st.start),x2:x(st.weeks),y2:y(st.target),'class':'gr',style:'stroke-dasharray:6 5;stroke:var(--steel)'}));
    st.w.forEach(function(w,i){S.appendChild(s('rect',{x:x(i+1)-6,y:200-30*w[1]/100,width:12,height:30*w[1]/100,'class':'mu','fill-opacity':.5}))});
    S.appendChild(s('polyline',{points:[[0,st.start]].concat(st.w.map(function(w,i){return [i+1,w[0]]})).map(function(p){return x(p[0])+','+y(p[1])}).join(' '),'class':'acs'}));
    st.w.forEach(function(w,i){S.appendChild(s('circle',{cx:x(i+1),cy:y(w[0]),r:4,'class':'ac'}))});
    S.appendChild(s('text',{x:L-6,y:y(st.start)+3,'text-anchor':'end','class':'lb'},fmt(st.start)));S.appendChild(s('text',{x:W-Rr,y:y(st.target)+14,'text-anchor':'end','class':'lb'},'goal '+fmt(st.target)));st.w.forEach(function(w,i){S.appendChild(s('text',{x:x(i+1),y:y(w[0])-8,'text-anchor':'middle','class':'lb'},fmt(w[0])))});S.appendChild(s('text',{x:x(0),y:222,'class':'lb'},'Week 0'));S.appendChild(s('text',{x:x(st.weeks),y:222,'text-anchor':'end','class':'lb'},'Week '+st.weeks));S.appendChild(s('text',{x:W-Rr,y:12,'text-anchor':'end','class':'lb'},'dashed: pace line | line: result | bars: lead measure'));
    ch.appendChild(S)}
  right.appendChild(res);right.appendChild(ch);cols.appendChild(left);cols.appendChild(right);b.appendChild(cols);tab();calc()}});

T2('fw-execution-myths',{name:'Test priority agreement',
init:function(){return {m:[['Cut cost','Safety','Delivery'],['Safety','Cut cost','New grade launch'],['Delivery','Digital rollout','Cut cost'],['Cut cost','Safety','Delivery'],['Quality','Safety','Cut cost']]}},
mount:function(b,st,upd){
  b.appendChild(sample());b.appendChild(h('p',{'class':'hint',text:'Ask managers two levels down to name the company\u2019s top three priorities, without a prompt. Enter their answers using the same wording for the same priority. If the answers differ, the problem is understanding, not tracking.'}));
  var holder=h('div',{'class':'scroll'}),res=h('div');b.appendChild(holder);b.appendChild(res);
  function calc(){res.innerHTML='';var cnt={},n=st.m.length;st.m.forEach(function(m){var seen={};m.forEach(function(p){var k=p.trim().toLowerCase();if(k&&!seen[k]){seen[k]=1;cnt[k]=(cnt[k]||0)+1}})});
    var ks=Object.keys(cnt).sort(function(a,b2){return cnt[b2]-cnt[a]}),top3=ks.slice(0,3).reduce(function(a,k){return a+cnt[k]},0),ag=n?top3/(3*n)*100:0;
    res.appendChild(out([['Managers asked',String(n)],['Different priorities named',String(ks.length),ks.length>5?'bad':'warn'],['Agreement on the top three',fmt(ag,0)+'%',ag>=80?'good':ag>=50?'warn':'bad']]));
    var S=svg(460,20+ks.slice(0,8).length*26);ks.slice(0,8).forEach(function(k,i){var y=8+i*26;S.appendChild(s('text',{x:150,y:y+14,'text-anchor':'end'},k.length>22?k.slice(0,21)+'\u2026':k));S.appendChild(s('rect',{x:158,y:y,width:Math.max(2,250*cnt[k]/n),height:18,'class':i<3?'gd':'mu'}));S.appendChild(s('text',{x:158+250*cnt[k]/n+6,y:y+14,'class':'lb'},cnt[k]+' of '+n))});res.appendChild(S);
    res.appendChild(verdict(ag>=80?'Managers largely name the same priorities. Look next at handoffs between units and whether resources moved last year.':'Managers name different priorities. Fix understanding first: cut the list to a few named priorities before buying another tracking tool.',ag>=80?'good':'warn'))}
  function tab(){rowTable(holder,['Manager','Priority 1','Priority 2','Priority 3'],st.m,function(m,i){return [h('td',{text:'Manager '+(i+1)}),h('td',{},txtIn(m[0],function(v){m[0]=v;upd();calc()},'Priority 1')),h('td',{},txtIn(m[1],function(v){m[1]=v;upd();calc()},'Priority 2')),h('td',{},txtIn(m[2],function(v){m[2]=v;upd();calc()},'Priority 3'))]},function(){st.m.push(['','',''])},'Add a manager',function(){tab();calc()})}
  tab();calc()}});

T2('fw-vsm',{name:'Lead time and process cycle efficiency',
init:function(){return {r:[['Slitting',0.5,2.0],['Tube mill',0.8,3.0],['Cut and face',0.3,1.5],['Hydrotest',0.4,2.5],['Inspection',0.3,1.0],['Bundling',0.2,1.0]],tk:8}},
mount:function(b,st,upd){
  b.appendChild(sample());b.appendChild(h('p',{'class':'hint',text:'For one product family, enter the value-adding time at each step and the time the work waits before it (inventory days, in elapsed days). Value-added time is converted from hours. Use mapped, counted numbers, not estimates.'}));
  var cols=h('div',{'class':'cols'}),left=h('div',{'class':'scroll'}),right=h('div'),res=h('div'),ch=h('div');
  function table(){rowTable(left,['Step','Value-added time (hours)','Wait before it (days)'],st.r,function(r){return [h('td',{},txtIn(r[0],function(v){r[0]=v;upd();calc()},'Step')),h('td',{},numIn(r[1],function(v){r[1]=Math.max(0,v);upd();calc()},{min:0,label:'Value-added hours'})),h('td',{},numIn(r[2],function(v){r[2]=Math.max(0,v);upd();calc()},{min:0,label:'Wait days'}))]},function(){st.r.push(['New step',0.5,1])},'Add a step',function(){table();calc()});
    left.appendChild(h('div',{'class':'row'},field('Hours in a working day',numIn(st.tk,function(v){st.tk=Math.max(1,v);upd();calc()},{min:1,label:'Hours per day'}))))}
  function calc(){var va=st.r.reduce(function(a,r){return a+r[1]},0),wd=st.r.reduce(function(a,r){return a+r[2]},0),lt=wd*st.tk+va,pce=lt?va/lt*100:0;
    res.innerHTML='';res.appendChild(out([['Lead time',fmt(wd+va/st.tk,1)+' days'],['Value-added time',fmt(va,1)+' h'],['Process cycle efficiency',fmt(pce,1)+'%',pce<10?'bad':'warn']]));
    var big=st.r.slice().sort(function(a,b2){return b2[2]-a[2]})[0];
    res.appendChild(verdict(big?'Most of the lead time is waiting, not working. The longest wait is before '+big[0]+' ('+fmt(big[2],1)+' days). Ask why the work sits there: batch size, changeover, schedule or a bottleneck downstream.':'',pce<10?'warn':''));
    ch.innerHTML='';var S=svg(540,40+st.r.length*34),W=250,x0=120,mx=Math.max.apply(null,st.r.map(function(r){return r[2]*st.tk+r[1]}).concat([1]));
    st.r.forEach(function(r,i){var y=10+i*34,w1=W*r[2]*st.tk/mx,w2=W*r[1]/mx;S.appendChild(s('text',{x:x0-8,y:y+15,'text-anchor':'end'},r[0].length>16?r[0].slice(0,15)+'\u2026':r[0]));S.appendChild(s('rect',{x:x0,y:y,width:Math.max(1,w1),height:22,'class':'wn'}));S.appendChild(s('rect',{x:x0+w1,y:y,width:Math.max(2,w2),height:22,'class':'gd'}));S.appendChild(s('text',{x:x0+w1+Math.max(2,w2)+6,y:y+15,'class':'lb'},fmt(r[2],1)+' d wait, '+fmt(r[1],1)+' h work'))});
    S.appendChild(s('text',{x:x0,y:34*st.r.length+26,'class':'lb'},'amber: waiting | green: value-added time'));ch.appendChild(S)}
  right.appendChild(res);right.appendChild(ch);cols.appendChild(left);cols.appendChild(right);b.appendChild(cols);table();calc()}});

T2('fw-dmaic',{name:'Convert defects to DPMO and sigma level',
init:function(){return {d:310,u:5000,o:4}},
mount:function(b,st,upd){
  b.appendChild(sample());var cols=h('div',{'class':'cols'}),left=h('div'),right=h('div'),res=h('div');
  [['Defects found','d'],['Units checked','u'],['Defect opportunities per unit','o']].forEach(function(f){left.appendChild(h('div',{style:'margin:0 0 10px'},field(f[0],numIn(st[f[1]],function(v){st[f[1]]=Math.max(0,v);upd();calc()},{min:0,label:f[0]}))))});
  left.appendChild(h('p',{'class':'hint',text:'An opportunity is a distinct way the unit could be wrong that you actually check. Count them the same way every time, or the number cannot be compared. The sigma level uses the common 1.5 sigma shift convention and the standard approximation formula; for baselines in a charter, check it against your own tables.'}));
  function calc(){var dpmo=(st.u&&st.o)?st.d/(st.u*st.o)*1e6:0,sg=dpmo>0&&dpmo<1e6?0.8406+Math.sqrt(29.37-2.221*Math.log(dpmo)):NaN,dpu=st.u?st.d/st.u:0,y=Math.exp(-dpu)*100;
    res.innerHTML='';res.appendChild(out([['DPMO',fmt(dpmo)],['Sigma level (short term)',isFinite(sg)?fmt(sg,2):'-'],['Defects per unit',fmt(dpu,3)],['First-pass yield (Poisson)',fmt(y,1)+'%']]));
    res.appendChild(verdict('This is the Measure baseline. Before relying on it, check the measurement system (gauge R and R). The number only matters if finance agrees what each defect costs.',''))}
  right.appendChild(res);cols.appendChild(left);cols.appendChild(right);b.appendChild(cols);calc()}});

T2('fw-kraljic',{name:'Place purchase categories on the matrix',
init:function(){return {r:[['Coil and plate',9,6],['Alloy additives',6,9],['Refractory',7,8],['Office supplies',1,2],['Electricity',8,4],['Safety consumables',3,2]]}},
mount:function(b,st,upd){
  b.appendChild(sample());b.appendChild(h('p',{'class':'hint',text:'Score each category 1 to 10 on profit impact (spend, effect on quality and cost) and on supply risk (few suppliers, long lead time, no substitutes). The cut-off between low and high is 5.5. Then set a strategy for each quadrant.'}));
  var cols=h('div',{'class':'cols'}),left=h('div',{'class':'scroll'}),right=h('div'),chart=h('div'),res=h('div');
  var Q=function(r){var hi=r[1]>5.5,rk=r[2]>5.5;return hi?(rk?['Strategic','Partner and plan jointly']:['Leverage','Use buying power and bid']):(rk?['Bottleneck','Secure supply, find alternatives']:['Non-critical','Simplify and automate buying'])};
  function table(){rowTable(left,['Category','Profit impact','Supply risk','Quadrant'],st.r,function(r){var qt=h('td');function f(){qt.innerHTML='';qt.appendChild(h('span',{'class':'pill',text:Q(r)[0]}))}f();return [h('td',{},txtIn(r[0],function(v){r[0]=v;upd();draw()},'Category')),h('td',{},sel([1,2,3,4,5,6,7,8,9,10],r[1],function(v){r[1]=+v;upd();f();draw()},'Profit impact')),h('td',{},sel([1,2,3,4,5,6,7,8,9,10],r[2],function(v){r[2]=+v;upd();f();draw()},'Supply risk')),qt]},function(){st.r.push(['New category',5,5])},'Add a category',function(){table();draw()})}
  function draw(){chart.innerHTML='';var S=svg(380,340),L=40,T0=14,W=330,H=270,x=function(v){return L+W*v/10.5},y=function(v){return T0+H*(1-v/10.5)};
    S.appendChild(s('rect',{x:L,y:T0,width:W,height:H,'class':'ax'}));S.appendChild(s('line',{x1:x(5.5),y1:T0,x2:x(5.5),y2:T0+H,'class':'gr'}));S.appendChild(s('line',{x1:L,y1:y(5.5),x2:L+W,y2:y(5.5),'class':'gr'}));
    [['Bottleneck',L+6,T0+14],['Strategic',L+W-6,T0+14,'end'],['Non-critical',L+6,T0+H-8],['Leverage',L+W-6,T0+H-8,'end']].forEach(function(q){S.appendChild(s('text',{x:q[1],y:q[2],'class':'lb','text-anchor':q[3]||'start'},q[0]))});
    var placed=[];st.r.forEach(function(r){S.appendChild(s('circle',{cx:x(r[1]),cy:y(r[2]),r:6,'class':'ac'}))});
    st.r.forEach(function(r){var nm=r[0].length>18?r[0].slice(0,17)+'\u2026':r[0],w=nm.length*6.4+4,cx=x(r[1]),cy=y(r[2]);
      var tries=[[cx,cy-10,'middle'],[cx,cy+19,'middle'],[cx+10,cy+4,'start'],[cx-10,cy+4,'end'],[cx,cy-24,'middle'],[cx,cy+33,'middle']],pick=tries[0];
      for(var q=0;q<tries.length;q++){var t=tries[q],x1=t[2]==='middle'?t[0]-w/2:t[2]==='start'?t[0]:t[0]-w,y1=t[1]-11,ok=x1>=L-2&&x1+w<=L+W+2&&y1>=T0-2&&t[1]<=T0+H;
        for(var k=0;k<placed.length&&ok;k++){var p=placed[k];if(x1<p[0]+p[2]&&x1+w>p[0]&&y1<p[1]+13&&y1+13>p[1])ok=false}
        st.r.forEach(function(o){if(o===r)return;var dx=x(o[1]),dy=y(o[2]);if(dx>x1-7&&dx<x1+w+7&&dy>y1-7&&dy<y1+20)ok=false});
        if(ok){pick=t;break}}
      var x1b=pick[2]==='middle'?pick[0]-w/2:pick[2]==='start'?pick[0]:pick[0]-w;placed.push([x1b,pick[1]-11,w]);S.appendChild(s('text',{x:pick[0],y:pick[1],'text-anchor':pick[2]},nm))});
    S.appendChild(s('text',{x:L+W/2,y:T0+H+24,'text-anchor':'middle'},'Profit impact (low to high)'));S.appendChild(s('text',{x:12,y:T0+H/2,'text-anchor':'middle',transform:'rotate(-90 12 '+(T0+H/2)+')'},'Supply risk'));chart.appendChild(S);
    res.innerHTML='';['Strategic','Leverage','Bottleneck','Non-critical'].forEach(function(q){var items=st.r.filter(function(r){return Q(r)[0]===q});if(items.length)res.appendChild(verdict(q+': '+items.map(function(r){return r[0]}).join(', ')+'. Strategy: '+Q(items[0])[1]+'.',''))})}
  right.appendChild(chart);right.appendChild(res);cols.appendChild(left);cols.appendChild(right);b.appendChild(cols);table();draw()}});

T2('fw-kotter',{name:'Check for skipped steps',
init:function(){return {s:['Done','Done','Partial','Not started','Not started','Done','Not started','Not started']}},
mount:function(b,st,upd){
  var N=['Create a sense of urgency','Build a guiding coalition','Form a strategic vision','Enlist a volunteer army','Enable action by removing barriers','Generate short-term wins','Sustain acceleration','Institute change'];
  b.appendChild(sample());b.appendChild(h('p',{'class':'hint',text:'Mark where your change stands on each step. The tool flags a later step marked done while an earlier one is not, which is the usual way big changes stall.'}));
  var holder=h('div',{'class':'scroll'}),res=h('div');b.appendChild(holder);b.appendChild(res);
  function calc(){res.innerHTML='';var gaps=[];st.s.forEach(function(v,i){if(v==='Done'){for(var k=0;k<i;k++)if(st.s[k]!=='Done'&&gaps.indexOf(k)<0)gaps.push(k)}});
    var done=st.s.filter(function(x){return x==='Done'}).length;res.appendChild(out([['Steps done',done+' of 8'],['Earlier steps skipped',String(gaps.length),gaps.length?'bad':'good']]));
    gaps.sort().forEach(function(k){res.appendChild(verdict('Step '+(k+1)+', '+N[k].toLowerCase()+', is '+st.s[k].toLowerCase()+' while a later step is marked done. Go back to it before pushing on.','bad'))});
    if(!gaps.length)res.appendChild(verdict('No later step is done ahead of an earlier one. Keep pushing after the first wins and do not declare victory early.','good'))}
  var t=h('table');N.forEach(function(n,i){var row=h('tr');row.appendChild(h('td',{text:(i+1)+'. '+n}));row.appendChild(h('td',{},sel(['Not started','Partial','Done'],st.s[i],function(v){st.s[i]=v;upd();calc()},n)));t.appendChild(row)});holder.appendChild(t);calc()}});

T2('fw-lewin',{name:'Draw the force field',
init:function(){return {goal:'Move from visual inspection to camera inspection',d:[['Customer complaints on surface defects',4],['Camera system is available',3],['Plant manager backing',4]],r:[['Operators trust their own eyes',4],['Fear the camera will blame crews',5],['No time to learn during runs',3]]}},
mount:function(b,st,upd){
  b.appendChild(sample());b.appendChild(field('Change',txtIn(st.goal,function(v){st.goal=v;upd()},'Change')));
  b.appendChild(h('p',{'class':'hint',text:'Rate each force 1 (weak) to 5 (strong). Reducing the strongest restraining force usually works better than pushing harder on the driving ones.'}));
  var cols=h('div',{'class':'cols'}),L=h('div',{'class':'scroll'}),R=h('div'),res=h('div'),ch=h('div');
  function tabs(){L.innerHTML='';var a=h('div'),c=h('div');L.appendChild(h('h5',{text:'Driving forces (for the change)',style:'margin:10px 0 0;color:var(--accent);font-size:.66rem;letter-spacing:.14em;text-transform:uppercase'}));L.appendChild(a);L.appendChild(h('h5',{text:'Restraining forces (against)',style:'margin:14px 0 0;color:var(--accent);font-size:.66rem;letter-spacing:.14em;text-transform:uppercase'}));L.appendChild(c);
    [[a,st.d,'driver'],[c,st.r,'restraint']].forEach(function(g){rowTable(g[0],['Force','Strength'],g[1],function(r){return [h('td',{},txtIn(r[0],function(v){r[0]=v;upd();calc()},'Force')),h('td',{},sel([1,2,3,4,5],r[1],function(v){r[1]=+v;upd();calc()},'Strength'))]},function(){g[1].push(['New force',3])},'Add a force',function(){tabs();calc()})})}
  function calc(){var sd=st.d.reduce(function(a,r){return a+r[1]},0),sr=st.r.reduce(function(a,r){return a+r[1]},0),top=st.r.slice().sort(function(a,b2){return b2[1]-a[1]})[0];
    res.innerHTML='';res.appendChild(out([['Driving, total',String(sd),'good'],['Restraining, total',String(sr),'bad']]));
    if(top)res.appendChild(verdict('Strongest restraint: '+top[0]+' ('+top[1]+'). Plan how to reduce it first, with the people affected, rather than adding pressure.','warn'));
    ch.innerHTML='';var rows=st.d.map(function(r){return [r,1]}).concat(st.r.map(function(r){return [r,-1]})),S=svg(640,20+Math.max(st.d.length,st.r.length)*30);
    st.d.forEach(function(r,i){var y=8+i*30;S.appendChild(s('rect',{x:315-r[1]*30,y:y,width:r[1]*30,height:20,'class':'gd'}));S.appendChild(s('text',{x:315-r[1]*30+r[1]*15,y:y+14,'text-anchor':'middle',style:'fill:var(--cf-ink);font-weight:700'},String(r[1])));S.appendChild(s('text',{x:315-r[1]*30-4,y:y+14,'text-anchor':'end','class':'lb'},r[0].length>20?r[0].slice(0,19)+'\u2026':r[0]))});
    st.r.forEach(function(r,i){var y=8+i*30;S.appendChild(s('rect',{x:325,y:y,width:r[1]*30,height:20,'class':'bd'}));S.appendChild(s('text',{x:325+r[1]*15,y:y+14,'text-anchor':'middle',style:'fill:var(--cf-ink);font-weight:700'},String(r[1])));S.appendChild(s('text',{x:325+r[1]*30+4,y:y+14,'class':'lb'},r[0].length>20?r[0].slice(0,19)+'\u2026':r[0]))});
    S.appendChild(s('line',{x1:320,x2:320,y1:0,y2:20+Math.max(st.d.length,st.r.length)*30,'class':'ax'}));ch.appendChild(S)}
  R.appendChild(res);R.appendChild(ch);cols.appendChild(L);cols.appendChild(R);b.appendChild(cols);tabs();calc()}});

T2('fw-value-capture',{name:'Track value from target to the P&L',
init:function(){return {r:[['Scrap reduction',3.0,2.6,1.8,1.2],['Energy per tonne',2.0,1.5,1.0,0.4],['Procurement savings',4.0,3.5,3.0,2.2],['Maintenance planning',1.5,1.0,0.5,0]]}},
mount:function(b,st,upd){
  b.appendChild(sample());b.appendChild(h('p',{'class':'hint',text:'Annual value in your currency units (for example $ million). Track each initiative through the stages: target, identified plan approved, delivered in operations, and visible in the P&L signed off by finance.'}));
  var holder=h('div',{'class':'scroll'}),res=h('div'),ch=h('div');b.appendChild(holder);b.appendChild(res);b.appendChild(ch);
  function calc(){var S=[0,1,2,3,4].map(function(k){return k?st.r.reduce(function(a,r){return a+r[k]},0):0});S.shift();var tg=S[0];
    res.innerHTML='';res.appendChild(out([['Target',fmt(S[0],1)],['Approved plan',fmt(S[1],1)],['Delivered',fmt(S[2],1)],['In the P&L',fmt(S[3],1),S[3]<S[0]*.6?'bad':'warn'],['Kept from target',fmt(tg?S[3]/tg*100:0,0)+'%']]));
    var L=[['target and approved plan',S[0]-S[1]],['approved plan and delivered',S[1]-S[2]],['delivered and the P&L',S[2]-S[3]]].sort(function(a,b2){return b2[1]-a[1]})[0];
    res.appendChild(verdict('The biggest leak is between '+L[0]+': '+fmt(L[1],1)+'. Ask what happens to value at that handoff, and who owns it.','warn'));
    ch.innerHTML='';var W=460,sv=svg(W,150),mx=Math.max.apply(null,S.concat([1]));['Target','Approved plan','Delivered','In the P&L'].forEach(function(n,i){var y=8+i*34;sv.appendChild(s('text',{x:112,y:y+15,'text-anchor':'end'},n));sv.appendChild(s('rect',{x:120,y:y,width:Math.max(1,300*S[i]/mx),height:22,'class':i===3?'gd':'mu'}));sv.appendChild(s('text',{x:120+300*S[i]/mx+6,y:y+15,'class':'lb'},fmt(S[i],1)))});ch.appendChild(sv)}
  function tab(){rowTable(holder,['Initiative','Target','Approved plan','Delivered','In the P&L'],st.r,function(r){return [h('td',{},txtIn(r[0],function(v){r[0]=v;upd()},'Initiative'))].concat([1,2,3,4].map(function(k){return h('td',{},numIn(r[k],function(v){r[k]=Math.max(0,v);upd();calc()},{min:0,label:['','Target','Approved plan','Delivered','In the P&L'][k]}))}))},function(){st.r.push(['New initiative',1,1,0,0])},'Add an initiative',function(){tab();calc()})}
  tab();calc()}});

/* ---------- batch 3: growth, finance, marketing, digital, people, organization, risk, problem solving ---------- */
function stagesOf(v){return v<2.34?0:v<3.67?1:2}
T2('fw-ge-nine-box',{name:'Score a business on the nine-box',
init:function(){return {a:[['Market growth',30,4],['Profit pool',25,3],['Cyclicality',20,2],['Regulatory risk',25,3]],c:[['Relative share',30,4],['Cost position',30,3],['Product quality',20,4],['Channel strength',20,2]]}},
mount:function(b,st,upd){
  b.appendChild(sample());b.appendChild(h('p',{'class':'hint',text:'Agree the factors and weights before scoring anything. Score each 1 to 5 with evidence. Weights are rescaled to 100 percent. The sensitivity check moves each weight by 10 percent and sees whether the business changes cell.'}));
  var cols=h('div',{'class':'cols'}),left=h('div',{'class':'scroll'}),right=h('div'),res=h('div'),grid=h('div'),ha=h('div'),hc=h('div');
  var stance=[['Harvest or divest','Harvest or divest','Selective investment'],['Harvest or divest','Selective investment','Invest and grow'],['Selective investment','Invest and grow','Invest and grow']]; /* [attractiveness 0..2][strength 0..2] */
  function wsum(L,mult){var tw=0,sc=0;L.forEach(function(r,i){var w=r[1]*(mult&&mult[0]===i?mult[1]:1);tw+=w;sc+=w*r[2]});return tw?sc/tw:0}
  function mk(box,L,label){rowTable(box,[label,'Weight','Score 1-5'],L,function(r){return [h('td',{},txtIn(r[0],function(v){r[0]=v;upd()},'Factor')),h('td',{},numIn(r[1],function(v){r[1]=Math.max(0,v);upd();calc()},{min:0,label:'Weight'})),h('td',{},sel([1,2,3,4,5],r[2],function(v){r[2]=+v;upd();calc()},'Score'))]},function(){L.push(['New factor',10,3])},'Add a factor',function(){mk(box,L,label);calc()})}
  function calc(){var A=wsum(st.a),C=wsum(st.c),cell=[stagesOf(A),stagesOf(C)],unstable=0,tests=0;
    [[st.a,0],[st.c,1]].forEach(function(g){g[0].forEach(function(_,i){[1.1,.9].forEach(function(m){tests++;var a2=g[1]===0?wsum(st.a,[i,m]):A,c2=g[1]===1?wsum(st.c,[i,m]):C;if(stagesOf(a2)!==cell[0]||stagesOf(c2)!==cell[1])unstable++})})});
    res.innerHTML='';res.appendChild(out([['Industry attractiveness',fmt(A,2)],['Competitive strength',fmt(C,2)],['Stance',stance[cell[0]][cell[1]],'warn']]));
    res.appendChild(verdict(unstable?'The cell changes under '+unstable+' of '+tests+' weight changes of 10 percent. Treat the stance as borderline and look at the evidence behind the scores nearest the cut-off.':'The cell holds under all '+tests+' weight changes of 10 percent, so the stance does not depend on the exact weights.',unstable?'warn':'good'));
    grid.innerHTML='';var nm=['Low','Medium','High'],nc=['Weak','Medium','Strong'],box=h('div',{'class':'box9'});
    for(var i=2;i>=0;i--)for(var k=0;k<3;k++){var c=h('div',{style:(i===cell[0]&&k===cell[1])?'border-color:var(--accent);border-width:2px':''});c.appendChild(h('h5',{text:'Attractiveness '+nm[i]+' | Strength '+nc[k]}));c.appendChild(h('span',{text:stance[i][k],style:'border-color:var(--line);font-size:.7rem'}));if(i===cell[0]&&k===cell[1])c.appendChild(h('span',{text:'\u25CF this business'}));box.appendChild(c)}
    grid.appendChild(box)}
  mk(ha,st.a,'Industry attractiveness factor');mk(hc,st.c,'Competitive strength factor');left.appendChild(ha);left.appendChild(hc);
  right.appendChild(res);right.appendChild(grid);cols.appendChild(left);cols.appendChild(right);b.appendChild(cols);calc()}});

T2('fw-experience-curve',{name:'Fit a learning rate and project cost',
init:function(){return {v1:1000,c1:100,v2:4000,c2:72,vt:32000,p:70}},
mount:function(b,st,upd){
  b.appendChild(sample());b.appendChild(h('p',{'class':'hint',text:'Use real unit cost, adjusted for inflation and raw material, at two points in cumulative volume. The slope on log-log axes gives the cost reduction per doubling. Two points are a sketch: fit more years before you rely on it.'}));
  var cols=h('div',{'class':'cols'}),left=h('div'),right=h('div'),res=h('div'),ch=h('div');
  [['Cumulative volume, earlier point','v1'],['Unit cost at that point','c1'],['Cumulative volume, later point','v2'],['Unit cost at that point','c2'],['Cumulative volume to project to','vt'],['Price per unit today','p']].forEach(function(f){left.appendChild(h('div',{style:'margin:0 0 8px'},field(f[0],numIn(st[f[1]],function(v){st[f[1]]=Math.max(.0001,v);upd();calc()},{min:0,label:f[0]}))))});
  function calc(){var bb=Math.log(st.c2/st.c1)/Math.log(st.v2/st.v1),rate=1-Math.pow(2,bb),ct=st.c2*Math.pow(st.vt/st.v2,bb),dbl=Math.log(st.vt/st.v2)/Math.log(2);
    res.innerHTML='';res.appendChild(out([['Cost falls per doubling',isFinite(rate)?fmt(rate*100,1)+'%':'-',rate>0?'good':'bad'],['Doublings to target',fmt(dbl,1)],['Projected unit cost',fmt(ct,1)],['Margin at today\u2019s price',fmt((st.p-ct)/st.p*100,0)+'%',ct<st.p?'good':'bad']]));
    res.appendChild(verdict(rate>0?'If the pattern holds, cost reaches about '+fmt(ct,1)+' at '+fmt(st.vt)+' units. Check where learning has stalled before you plan on it, and remember a new process starts a new curve.':'Cost is not falling with volume in these two points, so there is no curve to project. Check the cost data is real and adjusted for inflation.',rate>0?'':'warn'));
    ch.innerHTML='';var S=svg(420,230),L=44,W=360,xl=Math.log(st.v1*.7),xh=Math.log(Math.max(st.vt,st.v2)*1.3),all=[st.c1,st.c2,ct],yl=Math.log(Math.min.apply(null,all)*.85),yh=Math.log(Math.max.apply(null,all)*1.1),X=function(v){return L+W*(Math.log(v)-xl)/(xh-xl)},Y=function(c){return 14+170*(yh-Math.log(c))/(yh-yl)};
    S.appendChild(s('line',{x1:X(st.v1),y1:Y(st.c1),x2:X(st.vt),y2:Y(st.c2*Math.pow(st.vt/st.v2,bb)),'class':'acs',style:'stroke-dasharray:6 4'}));S.appendChild(s('line',{x1:X(st.v1),y1:Y(st.c1),x2:X(st.v2),y2:Y(st.c2),'class':'acs'}));
    S.appendChild(s('line',{x1:L,x2:L+W,y1:Y(st.p),y2:Y(st.p),'class':'gr'}));S.appendChild(s('text',{x:L+W,y:Y(st.p)-4,'text-anchor':'end','class':'lb'},'price'));
    [[st.v1,st.c1],[st.v2,st.c2],[st.vt,ct]].forEach(function(p){S.appendChild(s('circle',{cx:X(p[0]),cy:Y(p[1]),r:4,'class':'ac'}));S.appendChild(s('text',{x:X(p[0]),y:Y(p[1])-8,'text-anchor':'middle','class':'lb'},fmt(p[1],1)))});
    S.appendChild(s('text',{x:L+W/2,y:222,'text-anchor':'middle'},'Cumulative volume (log scale)'));S.appendChild(s('text',{x:12,y:100,'text-anchor':'middle',transform:'rotate(-90 12 100)'},'Unit cost (log)'));ch.appendChild(S)}
  right.appendChild(res);right.appendChild(ch);cols.appendChild(left);cols.appendChild(right);b.appendChild(cols);calc()}});

T2('fw-value-driver-tree',{name:'Rank the drivers of ROIC',
init:function(){return {vol:400000,price:900,mat:520,conv:210,fix:40000000,cap:300000000,tax:26}},
mount:function(b,st,upd){
  b.appendChild(sample());b.appendChild(h('p',{'class':'hint',text:'A simple operating model: ROIC = after-tax operating profit / invested capital. Enter this year\u2019s actuals for a product family or site. The table shows what a 1 percent improvement in each driver is worth, in percentage points of ROIC.'}));
  var cols=h('div',{'class':'cols'}),left=h('div'),right=h('div'),res=h('div');
  [['Volume sold (units)','vol'],['Price per unit','price'],['Material cost per unit','mat'],['Conversion cost per unit (variable)','conv'],['Fixed costs for the year','fix'],['Invested capital','cap'],['Tax rate (%)','tax']].forEach(function(f){left.appendChild(h('div',{style:'margin:0 0 8px'},field(f[0],numIn(st[f[1]],function(v){st[f[1]]=Math.max(0,v);upd();calc()},{min:0,label:f[0]}))))});
  function roic(o){var v=st.vol*(o.vol||1),p=st.price*(o.price||1),m=st.mat*(o.mat||1),c=st.conv*(o.conv||1),f=st.fix*(o.fix||1),k=st.cap*(o.cap||1),ebit=v*(p-m-c)-f;return {r:st.cap?ebit*(1-st.tax/100)/k*100:0,ebit:ebit,rev:v*p,k:k}}
  function calc(){var base=roic({}),dr=[['Price +1%',{price:1.01}],['Volume +1%',{vol:1.01}],['Material cost -1%',{mat:.99}],['Conversion cost -1%',{conv:.99}],['Fixed costs -1%',{fix:.99}],['Invested capital -1%',{cap:.99}]].map(function(d){return [d[0],roic(d[1]).r-base.r]}).sort(function(a,b2){return b2[1]-a[1]});
    res.innerHTML='';res.appendChild(out([['ROIC',fmt(base.r,1)+'%',base.r>0?'good':'bad'],['Operating margin',fmt(base.rev?base.ebit/base.rev*100:0,1)+'%'],['Capital turnover',fmt(st.cap?base.rev/st.cap:0,2)+'x']]));
    var t=h('table'),tr=h('tr');['Driver','ROIC gain, points'].forEach(function(x){tr.appendChild(h('th',{text:x}))});t.appendChild(tr);var mx=dr[0][1]||1;
    dr.forEach(function(d){var row=h('tr');row.appendChild(h('td',{text:d[0]}));row.appendChild(h('td',{},h('div',{style:'display:flex;gap:8px;align-items:center'},h('div',{'class':'cfa-bar',style:'margin:0;flex:1'},h('i',{style:'width:'+Math.max(0,100*d[1]/mx)+'%'})),h('span',{text:'+'+fmt(d[1],2)}))));t.appendChild(row)});res.appendChild(t);
    res.appendChild(verdict('Rank the drivers by value here and by how much the team can actually move them. The top of this list is where to look first, but volume gains assume fixed costs do not rise with it.',''))}
  right.appendChild(res);cols.appendChild(left);cols.appendChild(right);b.appendChild(cols);calc()}});

T2('fw-abc-tdabc',{name:'Cost products by the time they use',
init:function(){return {pool:1200000,mins:640000,a:[['Setup and changeover',90],['Inspection of a batch',25],['Order handling',15]],p:[['Grade A',50000,[1200,2400,9000]],['Grade B',8000,[1500,1200,6000]]]}},
mount:function(b,st,upd){
  b.appendChild(sample());b.appendChild(h('p',{'class':'hint',text:'Step 1: cost per minute of capacity = cost of the resource pool / practical capacity minutes. Step 2: minutes each activity takes. Step 3: how many times each product uses each activity in the year. The comparison is against spreading the same overhead evenly by unit.'}));
  var cols=h('div',{'class':'cols'}),left=h('div',{'class':'scroll'}),right=h('div'),res=h('div'),ha=h('div'),hp=h('div');
  left.appendChild(h('div',{'class':'row'},field('Cost of the resource pool for the year',numIn(st.pool,function(v){st.pool=Math.max(0,v);upd();calc()},{min:0,label:'Pool cost'})),field('Practical capacity (minutes)',numIn(st.mins,function(v){st.mins=Math.max(1,v);upd();calc()},{min:1,label:'Capacity minutes'}))));
  function acts(){rowTable(ha,['Activity','Minutes each time'],st.a,function(r){return [h('td',{},txtIn(r[0],function(v){r[0]=v;upd();prods()},'Activity')),h('td',{},numIn(r[1],function(v){r[1]=Math.max(0,v);upd();calc()},{min:0,label:'Minutes'}))]},function(){st.a.push(['New activity',10]);st.p.forEach(function(p){p[2].push(0)})},'Add an activity',function(rm){acts();prods();calc()})}
  function prods(){rowTable(hp,['Product','Units a year'].concat(st.a.map(function(a){return a[0]+' (times)'})),st.p,function(p){while(p[2].length<st.a.length)p[2].push(0);return [h('td',{},txtIn(p[0],function(v){p[0]=v;upd();calc()},'Product')),h('td',{},numIn(p[1],function(v){p[1]=Math.max(1,v);upd();calc()},{min:1,label:'Units'}))].concat(st.a.map(function(a,k){return h('td',{},numIn(p[2][k],function(v){p[2][k]=Math.max(0,v);upd();calc()},{min:0,label:a[0]+' times'}))}))},function(){st.p.push(['New product',1000,st.a.map(function(){return 0})])},'Add a product',function(){prods();calc()})}
  function calc(){var rate=st.pool/st.mins,tot=0,units=0,rows=st.p.map(function(p){var m=0;st.a.forEach(function(a,k){m+=a[1]*(p[2][k]||0)});tot+=m*rate;units+=p[1];return {n:p[0],c:m*rate,u:p[1]}}),vb=units?st.pool/units:0;
    res.innerHTML='';res.appendChild(out([['Cost per minute',fmt(rate,2)],['Capacity used',fmt(st.pool?tot/st.pool*100:0,0)+'%'],['Unused capacity cost',fmt(st.pool-tot),'warn']]));
    var t=h('table'),tr=h('tr');['Product','Time-driven per unit','Even spread per unit','Difference'].forEach(function(x){tr.appendChild(h('th',{text:x}))});t.appendChild(tr);
    rows.forEach(function(r){var tu=r.u?r.c/r.u:0,d=vb?(tu-vb)/vb*100:0,row=h('tr');row.appendChild(h('td',{text:r.n}));[fmt(tu,2),fmt(vb,2)].forEach(function(x){row.appendChild(h('td',{'class':'num',text:x}))});row.appendChild(h('td',{'class':'num',style:'color:var(--'+(d>5?'cf-bad':d<-5?'cf-good':'t2')+')',text:(d>0?'+':'')+fmt(d,0)+'%'}));t.appendChild(row)});res.appendChild(t);
    res.appendChild(verdict('A product costed higher than the even spread was being subsidised by the others. Use the result in pricing and mix decisions, and update the time estimates each year. Unused capacity is shown apart so it is not loaded onto products.',''))}
  left.appendChild(ha);left.appendChild(hp);right.appendChild(res);cols.appendChild(left);cols.appendChild(right);b.appendChild(cols);acts();prods();calc()}});

T2('fw-coq',{name:'Add up the cost of quality',
init:function(){return {sales:20000,now:[40,150,400,400],tgt:[140,120,200,140]}},
mount:function(b,st,upd){
  b.appendChild(sample());b.appendChild(h('p',{'class':'hint',text:'Agree the four buckets with finance, pull the costs from the ledger, scrap records, claims and inspection labour, then enter the annual amounts in one currency unit (for example thousands).'}));
  var N=['Prevention (training, design)','Appraisal (inspection)','Internal failure (scrap, rework)','External failure (returns, claims)'],cols=h('div',{'class':'cols'}),left=h('div'),right=h('div'),res=h('div');
  left.appendChild(field('Annual sales (same unit)',numIn(st.sales,function(v){st.sales=Math.max(1,v);upd();calc()},{min:1,label:'Sales'})));
  var t=h('table'),tr=h('tr');['Bucket','Now','Target'].forEach(function(x){tr.appendChild(h('th',{text:x}))});t.appendChild(tr);
  N.forEach(function(n,i){var row=h('tr');row.appendChild(h('td',{text:n}));row.appendChild(h('td',{},numIn(st.now[i],function(v){st.now[i]=Math.max(0,v);upd();calc()},{min:0,label:n+' now'})));row.appendChild(h('td',{},numIn(st.tgt[i],function(v){st.tgt[i]=Math.max(0,v);upd();calc()},{min:0,label:n+' target'})));t.appendChild(row)});left.appendChild(t);
  function calc(){var tn=st.now.reduce(function(a,c){return a+c},0),tg=st.tgt.reduce(function(a,c){return a+c},0),fail=st.now[2]+st.now[3];
    res.innerHTML='';res.appendChild(out([['Total cost of quality now',fmt(tn),'bad'],['Share of sales',fmt(tn/st.sales*100,1)+'%'],['Failure share of the total',fmt(tn?fail/tn*100:0,0)+'%'],['Saving at target',fmt(tn-tg),'good']]));
    var S=svg(460,120);[[st.now,'Now',8],[st.tgt,'Target',64]].forEach(function(g){var tot=g[0].reduce(function(a,c){return a+c},0)||1,x=70;S.appendChild(s('text',{x:62,y:g[2]+22,'text-anchor':'end'},g[1]));g[0].forEach(function(v,i){var w=330*v/Math.max(tn,tg,1);S.appendChild(s('rect',{x:x,y:g[2],width:Math.max(0,w),height:30,'class':['gd','mu','wn','bd'][i]}));if(w>26)S.appendChild(s('text',{x:x+w/2,y:g[2]+19,'text-anchor':'middle',style:'fill:var(--cf-ink);font-weight:600'},fmt(v)));x+=w});S.appendChild(s('text',{x:x+6,y:g[2]+19,style:'font-weight:700'},'total '+fmt(tot===1&&!g[0].some(Boolean)?0:tot)))});
    S.appendChild(s('text',{x:70,y:112,'class':'lb'},'green prevention | grey appraisal | amber internal failure | red external failure'));res.appendChild(S);
    res.appendChild(verdict('Choose prevention spending that targets the largest failure costs, then track the four buckets each quarter. Add lost orders to external failure where you can estimate them.',''))}
  right.appendChild(res);cols.appendChild(left);cols.appendChild(right);b.appendChild(cols);calc()}});

T2('fw-kano',{name:'Classify features from survey answers',
init:function(){return {r:[['Works with our existing system','Expect','Dislike'],['Faster delivery','Like','Dislike'],['Automatic order reminders','Like','Neutral'],['Printed manual','Neutral','Neutral'],['Custom colour','Like','Neutral']]}},
mount:function(b,st,upd){
  b.appendChild(sample());b.appendChild(h('p',{'class':'hint',text:'For each feature ask two questions: how would you feel if it were present (functional), and if it were absent (dysfunctional). The answer pair gives the category. Use the most common category across respondents, not one person\u2019s answer.'}));
  var A=['Like','Expect','Neutral','Live with','Dislike'],tbl=[['Q','A','A','A','O'],['R','I','I','I','M'],['R','I','I','I','M'],['R','I','I','I','M'],['R','R','R','R','Q']],NM={A:['Attractive (delighter)','good'],O:['Performance','warn'],M:['Must-be','bad'],I:['Indifferent',''],R:['Reverse',''],Q:['Questionable answer','']};
  var holder=h('div',{'class':'scroll'}),res=h('div');b.appendChild(holder);b.appendChild(res);
  function calc(){res.innerHTML='';var c={};st.r.forEach(function(r){var k=tbl[A.indexOf(r[1])][A.indexOf(r[2])];c[k]=(c[k]||0)+1});
    res.appendChild(out([['Must-be',String(c.M||0),'bad'],['Performance',String(c.O||0),'warn'],['Attractive',String(c.A||0),'good']]));
    res.appendChild(verdict('Make sure every must-be is fully met before investing elsewhere. Improve performance features where it pays and add one or two attractive features. Repeat as the market matures: delighters become basics.',''))}
  function tab(){rowTable(holder,['Feature','If present, I would feel','If absent, I would feel','Category'],st.r,function(r){var ct=h('td');function f(){var k=tbl[A.indexOf(r[1])][A.indexOf(r[2])];ct.innerHTML='';ct.appendChild(h('span',{'class':'pill '+NM[k][1],text:NM[k][0]}))}f();return [h('td',{},txtIn(r[0],function(v){r[0]=v;upd()},'Feature')),h('td',{},sel(A,r[1],function(v){r[1]=v;upd();f();calc()},'Functional answer')),h('td',{},sel(A,r[2],function(v){r[2]=v;upd();f();calc()},'Dysfunctional answer')),ct]},function(){st.r.push(['New feature','Like','Neutral'])},'Add a feature',function(){tab();calc()})}
  tab();calc()}});

T2('fw-stage-gate',{name:'Run a gate scorecard',
init:function(){return {thr:3.5,r:[['Strategic fit',20,4,1],['Market attractiveness',20,3,0],['Technical feasibility',20,4,1],['Competitive advantage',20,3,0],['Financial return',20,3,0]],gate:'Gate 3: business case'}},
mount:function(b,st,upd){
  b.appendChild(sample());b.appendChild(h('p',{'class':'hint',text:'Set the criteria before the meeting: must-meet items are pass or fail, should-meet items are scored 1 to 5 and weighted. The pass mark is yours to set for your own business; the example value is not a standard.'}));
  b.appendChild(h('div',{'class':'row'},field('Gate',txtIn(st.gate,function(v){st.gate=v;upd()},'Gate')),field('Pass mark for should-meet (1-5)',numIn(st.thr,function(v){st.thr=clamp(v,1,5);upd();calc()},{min:1,max:5,step:.1,label:'Pass mark'}))));
  var holder=h('div',{'class':'scroll'}),res=h('div');b.appendChild(holder);b.appendChild(res);
  function calc(){var tw=0,sc=0,fails=[];st.r.forEach(function(r){if(r[3]){if(r[2]<3)fails.push(r[0])}else{}});st.r.forEach(function(r){tw+=r[1];sc+=r[1]*r[2]});var avg=tw?sc/tw:0;
    res.innerHTML='';res.appendChild(out([['Weighted score',fmt(avg,2)+' / 5',avg>=st.thr?'good':'bad'],['Must-meet failed',String(fails.length),fails.length?'bad':'good']]));
    var dec=fails.length?'A must-meet criterion is below 3 ('+fails.join(', ')+'). The gate should not say go: decide between kill, hold and recycle, and record why.':avg>=st.thr?'All must-meets hold and the score clears the pass mark. The gatekeepers can decide go, with the reason written down.':'Must-meets hold but the score is under the pass mark. Hold or recycle with the specific gaps named.';
    res.appendChild(verdict(dec,fails.length?'bad':avg>=st.thr?'good':'warn'));res.appendChild(h('p',{'class':'hint',text:'Here a must-meet criterion fails when it scores below 3. The score informs the decision; gatekeepers with authority over resources make it.'}))}
  function tab(){rowTable(holder,['Criterion','Weight','Score 1-5','Must-meet'],st.r,function(r){var c=h('input',{type:'checkbox','aria-label':'Must-meet: '+r[0]});c.checked=!!r[3];c.addEventListener('change',function(){r[3]=c.checked?1:0;upd();calc()});return [h('td',{},txtIn(r[0],function(v){r[0]=v;upd()},'Criterion')),h('td',{},numIn(r[1],function(v){r[1]=Math.max(0,v);upd();calc()},{min:0,label:'Weight'})),h('td',{},sel([1,2,3,4,5],r[2],function(v){r[2]=+v;upd();calc()},'Score')),h('td',{style:'text-align:center'},c)]},function(){st.r.push(['New criterion',10,3,0])},'Add a criterion',function(){tab();calc()})}
  tab();calc()}});

T2('fw-lean-startup',{name:'Find the riskiest assumption',
init:function(){return {r:[['Plant managers will pay for remote condition monitoring',5,2,'6 of 10 interviewed ask for a pilot'],['We can read the sensors at the plant gateway',4,3,'Two weeks on one line'],['Maintenance will act on the alerts',5,1,'Five calls with supervisors']]}},
mount:function(b,st,upd){
  b.appendChild(sample());b.appendChild(h('p',{'class':'hint',text:'List the assumptions behind the idea. Rate impact if wrong (5 = the idea dies) and the evidence you have today (5 = measured behaviour, 1 = a guess). The riskiest is high impact with little evidence. Write it as a testable hypothesis with a pass mark.'}));
  var holder=h('div',{'class':'scroll'}),res=h('div');b.appendChild(holder);b.appendChild(res);
  function calc(){res.innerHTML='';var o=st.r.map(function(r,i){return {r:r,i:i,k:r[1]*(6-r[2])}}).sort(function(a,b2){return b2.k-a.k});if(!o.length)return;
    res.appendChild(verdict('Test first: '+o[0].r[0]+'. Build the smallest thing that tests it (a landing page, a manual service or a prototype), measure real behaviour, then persevere, pivot or stop.','warn'));
    o.slice(1,3).forEach(function(x,k){res.appendChild(verdict((k+2)+'. '+x.r[0],''))})}
  function tab(){rowTable(holder,['Assumption','Impact if wrong','Evidence today','Pass mark for the test'],st.r,function(r){if(r.length<4)r.push('');return [h('td',{},txtIn(r[0],function(v){r[0]=v;upd();calc()},'Assumption')),h('td',{},sel([1,2,3,4,5],r[1],function(v){r[1]=+v;upd();calc()},'Impact')),h('td',{},sel([1,2,3,4,5],r[2],function(v){r[2]=+v;upd();calc()},'Evidence')),h('td',{},txtIn(r[3],function(v){r[3]=v;upd()},'Pass mark'))]},function(){st.r.push(['New assumption',3,3,''])},'Add an assumption',function(){tab();calc()})}
  tab();calc()}});

T2('fw-seventy-twenty-ten',{name:'Check a development plan against 70-20-10',
init:function(){return {r:[['Lead the changeover improvement project',120,'Experience'],['Shadow the plant manager on site reviews',24,'Relationships'],['Quarterly mentoring sessions',16,'Relationships'],['Maintenance planning course',40,'Courses'],['Cover the superintendent role for a month',80,'Experience']]}},
mount:function(b,st,upd){
  b.appendChild(sample());var L=['Experience','Relationships','Courses'],holder=h('div',{'class':'scroll'}),res=h('div');b.appendChild(holder);b.appendChild(res);
  function calc(){var by={Experience:0,Relationships:0,Courses:0},tot=0;st.r.forEach(function(r){by[r[2]]+=r[1];tot+=r[1]});var p=L.map(function(k){return tot?by[k]/tot*100:0});res.innerHTML='';
    res.appendChild(out(L.map(function(k,i){return [k,fmt(p[i],0)+'%']})));var bar=h('div',{'class':'stack'});[['var(--steel)',p[0]],['var(--cf-warn)',p[1]],['var(--cf-bad)',p[2]]].forEach(function(x){bar.appendChild(h('i',{style:'width:'+x[1]+'%;background:'+x[0]}))});res.appendChild(bar);res.appendChild(h('p',{'class':'hint',text:'Bar: dark = experience, amber = relationships, red = courses.'}));
    res.appendChild(verdict('The model is a rough guide: build leaders mostly through work (about 70), then relationships (about 20), then courses (about 10). Yours is '+Math.round(p[0])+' / '+Math.round(p[1])+' / '+Math.round(p[2])+'. A plan that is mostly courses is the usual gap.',p[2]>40?'warn':''))}
  function tab(){rowTable(holder,['Activity','Hours','Type'],st.r,function(r){return [h('td',{},txtIn(r[0],function(v){r[0]=v;upd()},'Activity')),h('td',{},numIn(r[1],function(v){r[1]=Math.max(0,v);upd();calc()},{min:0,label:'Hours'})),h('td',{},sel(L,r[2],function(v){r[2]=v;upd();calc()},'Type'))]},function(){st.r.push(['New activity',10,'Experience'])},'Add an activity',function(){tab();calc()})}
  tab();calc()}});

T2('fw-rapid',{name:'Check decision rights',
init:function(){return {r:[['Approve the capital request','Plant manager, Finance','Corporate counsel','Maintenance lead','Operations lead','Plant manager'],['Change the production schedule','Planner','','Operations lead','Shift supervisors','Operations lead'],['Select the coil supplier','Purchasing','','Operations lead','Quality lead','Purchasing, Operations lead']]}},
mount:function(b,st,upd){
  b.appendChild(sample());b.appendChild(h('p',{'class':'hint',text:'For each decision, name who Recommends, who must Agree (formal veto only), who Performs, who gives Input, and the one person who Decides. Separate several names with commas.'}));
  var holder=h('div',{'class':'scroll'}),res=h('div');b.appendChild(holder);b.appendChild(res);var cnt=function(x){return x.split(',').map(function(s2){return s2.trim()}).filter(Boolean).length};
  function calc(){res.innerHTML='';var bad=0;st.r.forEach(function(r,i){var m=[];if(cnt(r[5])===0)m.push('no one decides');if(cnt(r[5])>1)m.push('more than one person decides');if(cnt(r[1])===0)m.push('no one recommends');if(cnt(r[2])>2)m.push('more than two Agree roles, which slows the decision');if(m.length){bad++;res.appendChild(verdict((r[0]||'Decision '+(i+1))+': '+m.join(', ')+'.','bad'))}});
    res.insertBefore(out([['Decisions with a problem',String(bad),bad?'bad':'good']]),res.firstChild);if(!bad)res.appendChild(verdict('Every decision has one decider and a recommender. Write the rights on one page, share them, and review after three months: are decisions faster and better?','good'))}
  function tab(){rowTable(holder,['Decision','Recommend','Agree','Perform','Input','Decide'],st.r,function(r){return [0,1,2,3,4,5].map(function(k){return h('td',{},txtIn(r[k],function(v){r[k]=v;upd();calc()},['Decision','Recommend','Agree','Perform','Input','Decide'][k]))})},function(){st.r.push(['New decision','','','','',''])},'Add a decision',function(){tab();calc()})}
  tab();calc()}});

T2('fw-iso-31000',{name:'Evaluate a risk register against your criteria',
init:function(){return {tol:9,r:[['Unplanned outage of the main furnace',3,5,'Maintenance manager'],['Key supplier insolvency',2,4,'Purchasing'],['Contractor injury at shutdown',3,5,'Safety lead'],['Software licence audit finding',2,2,'IT']]}},
mount:function(b,st,upd){
  b.appendChild(sample());b.appendChild(h('p',{'class':'hint',text:'Rate likelihood and consequence 1 to 5 with the best information you have. Set the level of risk you accept (the criteria) first: anything with a score above it is treated and gets an owner. The tolerance value in the example is invented; set yours.'}));
  b.appendChild(h('div',{'class':'row'},field('Accepted level (score up to)',numIn(st.tol,function(v){st.tol=clamp(v,1,25);upd();calc()},{min:1,max:25,label:'Accepted level'}))));
  var holder=h('div',{'class':'scroll'}),res=h('div');b.appendChild(holder);b.appendChild(res);
  function calc(){res.innerHTML='';var o=st.r.map(function(r){return {r:r,k:r[1]*r[2]}}).sort(function(a,b2){return b2.k-a.k}),ab=o.filter(function(x){return x.k>st.tol});
    res.appendChild(out([['Above the accepted level',String(ab.length),ab.length?'bad':'good'],['Highest score',o.length?String(o[0].k):'-']]));
    ab.forEach(function(x){res.appendChild(verdict('Treat: '+x.r[0]+' (score '+x.k+'). '+(x.r[3]?'Owner: '+x.r[3]+'.':'No owner yet. Assign one.'),'bad'))});res.appendChild(h('p',{'class':'hint',text:'Monitor, review and communicate on a set cadence, and re-rate after each treatment is in place.'}))}
  function tab(){rowTable(holder,['Risk','Likelihood','Consequence','Score','Owner'],st.r,function(r){var sc=h('td',{'class':'num'});function f(){sc.textContent=r[1]*r[2];sc.style.color='var(--'+(r[1]*r[2]>st.tol?'cf-bad':'t2')+')'}f();return [h('td',{},txtIn(r[0],function(v){r[0]=v;upd();calc()},'Risk')),h('td',{},sel([1,2,3,4,5],r[1],function(v){r[1]=+v;upd();f();calc()},'Likelihood')),h('td',{},sel([1,2,3,4,5],r[2],function(v){r[2]=+v;upd();f();calc()},'Consequence')),sc,h('td',{},txtIn(r[3],function(v){r[3]=v;upd();calc()},'Owner'))]},function(){st.r.push(['New risk',3,3,''])},'Add a risk',function(){tab();calc()})}
  tab();calc()}});

T2('fw-nist-csf',{name:'Profile the six functions',
init:function(){return {cur:[2,3,2,1,2,1],tgt:[3,3,3,3,3,3]}},
mount:function(b,st,upd){
  var N=['Govern','Identify','Protect','Detect','Respond','Recover'],TN=['','Partial','Risk Informed','Repeatable','Adaptive'];
  b.appendChild(sample());b.appendChild(h('p',{'class':'hint',text:'A self-rating of how well each function is run today, and the level your risk and business needs call for, using the four Tier names as a guide: 1 Partial, 2 Risk Informed, 3 Repeatable, 4 Adaptive. It is a conversation starter for the current and target profile, not an audit. Include plant control systems in scope.'}));
  var cols=h('div',{'class':'cols'}),left=h('div'),right=h('div'),res=h('div'),ch=h('div');
  var t=h('table'),tr=h('tr');['Function','Today','Target'].forEach(function(x){tr.appendChild(h('th',{text:x}))});t.appendChild(tr);
  N.forEach(function(n,i){var row=h('tr');row.appendChild(h('td',{text:n}));[['cur','Today'],['tgt','Target']].forEach(function(k){row.appendChild(h('td',{},sel([[1,'1 Partial'],[2,'2 Risk Informed'],[3,'3 Repeatable'],[4,'4 Adaptive']],st[k[0]][i],function(v){st[k[0]][i]=+v;upd();calc()},n+' '+k[1])))});t.appendChild(row)});left.appendChild(t);
  function calc(){var gaps=N.map(function(n,i){return [n,st.tgt[i]-st.cur[i]]}).filter(function(g){return g[1]>0}).sort(function(a,b2){return b2[1]-a[1]});
    res.innerHTML='';res.appendChild(out([['Functions with a gap',String(gaps.length),gaps.length?'warn':'good'],['Largest gap',gaps.length?gaps[0][0]+' ('+gaps[0][1]+')':'none']]));
    res.appendChild(verdict(gaps.length?'Rank the gaps, build a plan with owners and budget, and report progress to the board in the six-function structure. Pick a control catalogue underneath, such as NIST SP 800-53 or ISO/IEC 27001.':'No function sits below its target. Re-check the targets against current risk.',gaps.length?'warn':'good'));
    ch.innerHTML='';var S=svg(420,N.length*32+10);N.forEach(function(n,i){var y=6+i*32;S.appendChild(s('text',{x:80,y:y+14,'text-anchor':'end'},n));S.appendChild(s('rect',{x:88,y:y,width:60*st.tgt[i],height:20,fill:'none',stroke:'var(--accent)','stroke-dasharray':'4 3'}));S.appendChild(s('rect',{x:88,y:y+4,width:60*st.cur[i],height:12,'class':st.cur[i]<st.tgt[i]?'wn':'gd'}));S.appendChild(s('text',{x:88+60*Math.max(st.cur[i],st.tgt[i])+6,y:y+14,'class':'lb'},TN[st.cur[i]]+' to '+TN[st.tgt[i]]))});ch.appendChild(S)}
  right.appendChild(res);right.appendChild(ch);cols.appendChild(left);cols.appendChild(right);b.appendChild(cols);calc()}});

T2('fw-iso-22301',{name:'Compare recovery time with what the business can tolerate',
init:function(){return {r:[['Order entry and dispatch',8,12],['Hot end casting',24,18],['Quality lab release',48,24],['Payroll',72,48],['Customer service line',24,2]]}},
mount:function(b,st,upd){
  b.appendChild(sample());b.appendChild(h('p',{'class':'hint',text:'From the business impact analysis: the recovery time objective for each activity, and your honest estimate of how long recovery would take today. A positive gap means the plan does not meet the objective.'}));
  var cols=h('div',{'class':'cols'}),left=h('div',{'class':'scroll'}),right=h('div'),res=h('div'),ch=h('div');
  function tab(){rowTable(left,['Activity','Objective (hours)','Today (hours)','Gap'],st.r,function(r){var g=h('td',{'class':'num'});function f(){var d=r[2]-r[1];g.textContent=(d>0?'+':'')+fmt(d,0);g.style.color='var(--'+(d>0?'cf-bad':'cf-good')+')'}f();return [h('td',{},txtIn(r[0],function(v){r[0]=v;upd();calc()},'Activity')),h('td',{},numIn(r[1],function(v){r[1]=Math.max(0,v);upd();f();calc()},{min:0,label:'Objective'})),h('td',{},numIn(r[2],function(v){r[2]=Math.max(0,v);upd();f();calc()},{min:0,label:'Today'})),g]},function(){st.r.push(['New activity',24,24])},'Add an activity',function(){tab();calc()})}
  function calc(){var gaps=st.r.filter(function(r){return r[2]>r[1]}).sort(function(a,b2){return (b2[2]-b2[1])-(a[2]-a[1])});res.innerHTML='';
    res.appendChild(out([['Activities that miss their objective',gaps.length+' of '+st.r.length,gaps.length?'bad':'good']]));
    gaps.forEach(function(r){res.appendChild(verdict(r[0]+': recovery takes about '+fmt(r[2]-r[1],0)+' hours longer than the business can tolerate. Look at a continuity strategy: backup supplier, spare capacity, alternate site or a manual workaround.','bad'))});
    if(!gaps.length)res.appendChild(verdict('Every activity meets its objective on paper. Prove it with a realistic exercise at least once a year.','good'));
    ch.innerHTML='';var S=svg(480,st.r.length*34+10),mx=Math.max.apply(null,st.r.map(function(r){return Math.max(r[1],r[2])}).concat([1]))*1.15;st.r.forEach(function(r,i){var y=6+i*34;S.appendChild(s('text',{x:128,y:y+16,'text-anchor':'end'},r[0].length>20?r[0].slice(0,19)+'\u2026':r[0]));S.appendChild(s('rect',{x:136,y:y,width:Math.max(1,270*r[2]/mx),height:20,'class':r[2]>r[1]?'bd':'gd','fill-opacity':.8}));S.appendChild(s('line',{x1:136+270*r[1]/mx,x2:136+270*r[1]/mx,y1:y-3,y2:y+23,stroke:'var(--paper)','stroke-width':2}));S.appendChild(s('text',{x:Math.min(396,136+270*Math.max(r[1],r[2])/mx+6),y:y+14,'class':'lb'},fmt(r[2])+' h vs '+fmt(r[1])+' h'))});
    S.appendChild(s('text',{x:136,y:st.r.length*34+8,'class':'lb'},'bar: recovery today | line: objective'));ch.appendChild(S)}
  right.appendChild(res);right.appendChild(ch);cols.appendChild(left);cols.appendChild(right);b.appendChild(cols);tab();calc()}});

T2('fw-kepner-tregoe',{name:'Fill in the IS / IS NOT grid',
init:function(){return {p:'Weld cracks on 8 inch pipe',r:[['What','8 inch pipe','6 and 10 inch pipe','Thicker wall','New weld head'],['Where','Line 2 only','Line 1','Different weld head','Weld head installed on Line 2'],['When','Since March 3','Before March','Coil supplier changed','New coil supplier from March 1'],['Extent','4 percent of pipes','All pipes','Some coil lots only','']]}},
mount:function(b,st,upd){
  b.appendChild(sample());b.appendChild(field('Problem statement: the object and the defect',txtIn(st.p,function(v){st.p=v;upd()},'Problem statement')));
  var holder=h('div',{'class':'scroll'}),res=h('div');b.appendChild(holder);b.appendChild(res);
  function calc(){res.innerHTML='';var c=[];st.r.forEach(function(r){if(r[3]&&r[3].trim())c.push(r[0]+': '+r[3].trim());if(r[4]&&r[4].trim())c.push(r[0]+': '+r[4].trim())});
    res.appendChild(h('p',{'class':'hint',text:'Possible causes come from what is distinctive about each IS compared with its IS NOT, and what changed. Test each against every row: the true cause explains every IS and every IS NOT. Then verify it in practice.'}));
    c.forEach(function(x,i){res.appendChild(verdict((i+1)+'. '+x,''))});if(!c.length)res.appendChild(verdict('Fill the "What is distinctive" and "What changed" columns to list candidate causes.','warn'))}
  var t=h('table'),tr=h('tr');['','Problem IS','Could be but IS NOT','What is distinctive?','What changed?'].forEach(function(x){tr.appendChild(h('th',{text:x}))});t.appendChild(tr);
  st.r.forEach(function(r){var row=h('tr');row.appendChild(h('td',{text:r[0]}));for(var k=1;k<=4;k++)(function(k){row.appendChild(h('td',{},txtIn(r[k],function(v){r[k]=v;upd();calc()},r[0]+' '+['','IS','IS NOT','distinctive','changed'][k])))})(k);t.appendChild(row)});holder.appendChild(t);calc()}});

/* ---------- worksheet from steps ---------- */
function worksheet(art,id,count){
  var steps=[].slice.call(art.querySelectorAll('ol.steps li')),r=rec(id);if(!steps.length)return null;
  r.n=r.n||[];r.d=r.d||[];
  var det=h('details',{'class':'cfa cfw',id:'ws-'+id}),sum=h('summary',{},h('div',{},h('small',{text:'Apply it'}),h('b',{text:'Work the steps on your own case'})),h('span',{'class':'msg'})),inn=h('div',{'class':'cfa-in'});
  var title=art.querySelector('h3').textContent;
  inn.appendChild(h('p',{'class':'hint',text:'Write your own situation against each step. Notes stay in this browser only; nothing is sent anywhere.'}));
  var cs=h('input',{type:'text',value:r.c||'','aria-label':'The decision this will inform',placeholder:'The decision this will inform, in one sentence'});cs.addEventListener('input',function(){r.c=cs.value;save()});inn.appendChild(field('Decision to inform',cs));
  var bar=h('div',{'class':'cfa-bar'},h('i')),ol=h('ol');inn.appendChild(bar);
  function prog(){var n=r.d.filter(Boolean).length;bar.firstChild.style.width=(100*n/steps.length)+'%';sum.lastChild.textContent=n+' of '+steps.length+' steps';
    var chip=document.querySelector('.cf-chips a[href$="#'+id+'"]');if(chip)chip.classList.toggle('worked',n===steps.length);save();if(window.cfRefresh)window.cfRefresh()}
  steps.forEach(function(li,i){var cb=h('input',{type:'checkbox','aria-label':'Step '+(i+1)+' done'});cb.checked=!!r.d[i];
    var ta=h('textarea',{'aria-label':'Your notes for step '+(i+1),placeholder:'Your case: what you found, the numbers, who you asked'});ta.value=r.n[i]||'';
    var item=h('li',{'class':r.d[i]?'done':''},cb,h('div',{'class':'st',text:li.textContent}),ta);
    cb.addEventListener('change',function(){r.d[i]=cb.checked;item.classList.toggle('done',cb.checked);prog()});
    ta.addEventListener('input',function(){r.n[i]=ta.value;save()});ol.appendChild(item)});
  inn.appendChild(ol);
  var msg=h('span',{'class':'msg'});
  var tools=h('div',{'class':'cfa-tools'},
    h('button',{'class':'btn2',type:'button',text:'Copy as text',onclick:function(){var t=title+'\n'+(r.c?'Decision: '+r.c+'\n':'')+'\n'+steps.map(function(li,i){return (i+1)+'. '+li.textContent+'\n   '+(r.d[i]?'[done] ':'')+(r.n[i]||'')}).join('\n');
      (navigator.clipboard?navigator.clipboard.writeText(t):Promise.reject()).then(function(){msg.textContent='Copied.'},function(){msg.textContent='Copy not available here. Use Print.'})}}),
    h('button',{'class':'btn2',type:'button',text:'Print',onclick:function(){det.open=true;window.print()}}),
    h('button',{'class':'btn2',type:'button',text:'Clear this worksheet',onclick:function(){if(!confirm('Clear your notes for '+title+'?'))return;r.n=[];r.d=[];r.c='';save();ol.querySelectorAll('textarea').forEach(function(x){x.value=''});ol.querySelectorAll('input').forEach(function(x){x.checked=false});ol.querySelectorAll('li').forEach(function(x){x.classList.remove('done')});cs.value='';prog()}}),msg);
  inn.appendChild(tools);det.appendChild(sum);det.appendChild(inn);prog();return det}

function toolBox(id){
  var t=T[id];if(!t)return null;var r=rec(id);if(!r.t)r.t=t.init();
  var det=h('details',{'class':'cfa',id:'tool-'+id}),sum=h('summary',{},h('div',{},h('small',{text:'Try it'}),h('b',{text:t.name})),h('span',{'class':'msg',text:'Interactive'})),inn=h('div',{'class':'cfa-in'});
  var upd=function(){save()};
  try{t.mount(inn,r.t,upd)}catch(e){inn.appendChild(h('p',{'class':'hint',text:'This tool could not load.'}));if(window.console)console.error(e)}
  inn.appendChild(h('div',{'class':'cfa-tools'},h('button',{'class':'btn2',type:'button',text:'Reset to the example',onclick:function(){if(!confirm('Reset this tool to its example numbers?'))return;r.t=t.init();save();inn.innerHTML='';t.mount(inn,r.t,upd)}})));
  det.appendChild(sum);det.appendChild(inn);return det}

function refresh(){
  var chips=document.querySelectorAll('.cf-chips a'),n=0,tot=0;
  chips.forEach(function(a){var id=(a.getAttribute('href')||'').split('#')[1];if(!id)return;tot++;var r=DB[id];if(r&&r.d&&r.d.length&&r.d.filter(Boolean).length===document.querySelectorAll('#'+id+' ol.steps li').length)n++});
  var p=document.getElementById('cf-prog');if(p)p.innerHTML='<b>'+n+'</b> of '+tot+' worked through on your own case in this browser';}
window.cfRefresh=refresh;

function init(){
  var arts=document.querySelectorAll('article.fw');if(!arts.length)return;
  arts.forEach(function(a){var id=a.id,col=a.querySelector('.col2'),steps=a.querySelector('ol.steps');if(!col||!steps)return;
    var anchor=a.querySelector('.spread')||steps,tb=toolBox(id),ws=worksheet(a,id);
    var wrap=h('div',{'class':'cfwrap'});if(tb)wrap.appendChild(tb);if(ws)wrap.appendChild(ws);
    anchor.parentNode.insertBefore(wrap,anchor.nextSibling);
    if(tb){var chip=document.querySelector('.cf-chips a[href$="#'+id+'"]');if(chip)chip.classList.add('tool')}});
  var chips=document.querySelector('.cf-chips');
  if(chips){var key=h('p',{'class':'cf-key'});key.innerHTML='<span>\u25C6</span> has an interactive tool. Open any framework to try it and to work its steps on your own case.';chips.parentNode.insertBefore(key,chips.nextSibling);
    chips.parentNode.insertBefore(h('p',{'class':'cf-prog',id:'cf-prog'}),key.nextSibling);refresh()}
  if(location.hash){var t=document.querySelector(location.hash);if(t&&t.scrollIntoView)setTimeout(function(){t.scrollIntoView()},60)}
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();
