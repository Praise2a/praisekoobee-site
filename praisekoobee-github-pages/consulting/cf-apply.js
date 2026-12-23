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
    ch.innerHTML='';var S=svg(420,230),W=300,x0=100,rows=[['Planned time',tl,0,'mu'],['Stops',al,tl-al,'bd'],['Slow running',pl,tl-al-pl,'wn'],['Rejects',ql,tl-al-pl-ql,'wn'],['Fully productive',good,0,'gd']];
    rows.forEach(function(r,i){var y=16+i*40;S.appendChild(s('text',{x:x0-8,y:y+16,'text-anchor':'end'},r[0]));S.appendChild(s('rect',{x:x0+W*r[2]/tl,y:y,width:Math.max(1,W*r[1]/tl),height:24,'class':r[3]}));S.appendChild(s('text',{x:x0+W*(r[2]+r[1])/tl+6,y:y+16,'class':'lb'},fmt(r[1])+' min'))});
    ch.appendChild(S);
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
  var rw=h('div',{'class':'row'});st.cf.forEach(function(c,i){rw.appendChild(field('Cash flow, year '+(i+1),numIn(c,function(v){st.cf[i]=v;upd();calc()},{label:'Cash flow year '+(i+1)})))});left.appendChild(rw);
  var tvc=h('input',{type:'checkbox','aria-label':'Include terminal value'});tvc.checked=!!st.tv;tvc.addEventListener('change',function(){st.tv=tvc.checked?1:0;upd();calc()});
  left.appendChild(h('div',{'class':'row'},field('Discount rate, WACC (%)',numIn(st.w,function(v){st.w=v;upd();calc()},{label:'WACC'})),field('Long-run growth after year 5 (%)',numIn(st.g,function(v){st.g=v;upd();calc()},{label:'Growth'})),h('label',{},tvc,' Include terminal value')));
  left.appendChild(h('p',{'class':'hint',text:'Enter free cash flow: operating cash less capital spending and working capital. Terminal value uses the growing-perpetuity formula on year 5 cash flow, and often dominates the answer, so look at the sensitivity table.'}));
  function npv(w,f,tv){var r=w/100,tot=-st.inv;st.cf.forEach(function(c,i){tot+=c*f/Math.pow(1+r,i+1)});if(tv&&r>st.g/100){var n=st.cf.length;tot+=st.cf[n-1]*f*(1+st.g/100)/(r-st.g/100)/Math.pow(1+r,n)}return tot}
  function calc(){var N=npv(st.w,1,st.tv),I=irr([-st.inv].concat(st.cf)),cum=-st.inv,pb=NaN;st.cf.forEach(function(c,i){var prev=cum;cum+=c/Math.pow(1+st.w/100,i+1);if(isNaN(pb)&&cum>=0)pb=i+(-prev)/(c/Math.pow(1+st.w/100,i+1))});
    res.innerHTML='';res.appendChild(out([['Net present value',fmt(N),N>=0?'good':'bad'],['IRR (forecast years only)',isFinite(I)?fmt(I*100,1)+'%':'n/a'],['Discounted payback',isFinite(pb)?fmt(pb,1)+' yrs':'beyond forecast']]));
    var t=h('table'),tr=h('tr');['NPV at','-20% cash','Base','+20% cash'].forEach(function(x){tr.appendChild(h('th',{text:x}))});t.appendChild(tr);
    [st.w-2,st.w,st.w+2].forEach(function(w){var row=h('tr');row.appendChild(h('td',{text:'WACC '+fmt(w,1)+'%'}));[.8,1,1.2].forEach(function(f){var v=npv(w,f,st.tv);row.appendChild(h('td',{'class':'num',style:'color:var(--'+(v>=0?'cf-good':'cf-bad')+')',text:fmt(v)}))});t.appendChild(row)});res.appendChild(t);
    res.appendChild(verdict(N>=0?'At '+st.w+'% the project earns more than its cost of capital in this case. Check the red cells in the table: those are the assumptions that would change the decision.':'At '+st.w+'% the project does not cover its cost of capital in this case. Look for what must be true for it to work, then test whether that is believable.',N>=0?'good':'bad'));
    ch.innerHTML='';var S=svg(420,200),n=st.cf.length+1,vals=[-st.inv].concat(st.cf.map(function(c,i){return c/Math.pow(1+st.w/100,i+1)})),run=0,pts=vals.map(function(v){run+=v;return run}),mx=Math.max.apply(null,vals.concat(pts).concat([1])),mn=Math.min.apply(null,vals.concat(pts).concat([-1])),y=function(v){return 14+(172-14)*(mx-v)/(mx-mn)},bw=44,gap=(420-40-n*bw)/(n-1);
    S.appendChild(s('line',{x1:30,x2:410,y1:y(0),y2:y(0),'class':'ax'}));
    vals.forEach(function(v,i){var x=34+i*(bw+gap);S.appendChild(s('rect',{x:x,y:v>=0?y(v):y(0),width:bw,height:Math.max(1,Math.abs(y(v)-y(0))),'class':v>=0?'gd':'bd'}));S.appendChild(s('text',{x:x+bw/2,y:195,'text-anchor':'middle','class':'lb'},'Yr '+i))});
    S.appendChild(s('polyline',{points:pts.map(function(p,i){return (34+i*(bw+gap)+bw/2)+','+y(p)}).join(' '),'class':'acs'}));
    ch.innerHTML='';ch.appendChild(S);ch.appendChild(h('p',{'class':'hint',text:'Bars: discounted cash each year. Line: running total. The line crosses zero at discounted payback.'}))}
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
    ch.innerHTML='';var n=st.r.length+2,S=svg(460,60+n*30),W=260,x0=170,run=lp,y=10;
    function bar(l,a,b2,cls){S.appendChild(s('text',{x:x0-8,y:y+16,'text-anchor':'end'},l.length>26?l.slice(0,25)+'\u2026':l));S.appendChild(s('rect',{x:x0+W*a/lp,y:y,width:Math.max(1,W*(b2-a)/lp),height:22,'class':cls}));y+=30}
    bar('List price',0,lp,'mu');st.r.forEach(function(r){var amt=lp*r[1]/100;run-=amt;bar(r[0],run,run+amt,'bd');S.appendChild(s('text',{x:x0+W*(run+amt)/lp+6,y:y-14,'class':'lb'},'-'+fmt(amt,2)))});
    bar('Pocket price',0,run,'gd');ch.appendChild(S)}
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
    ch.innerHTML='';var S=svg(420,190),mx=Math.max.apply(null,st.c.concat([1]));
    st.c.forEach(function(c,i){var x=14+i*37,hh=140*c/mx;S.appendChild(s('rect',{x:x,y:150-hh,width:30,height:Math.max(1,hh),'class':i>=9?'gd':i>=7?'mu':'bd'}));S.appendChild(s('text',{x:x+15,y:168,'text-anchor':'middle','class':'lb'},String(i)))});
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
    var bar=h('div',{'class':'stack'});['mu','wn','bd'];[['var(--steel)',pct[0]],['var(--cf-warn)',pct[1]],['var(--cf-bad)',pct[2]]].forEach(function(p){bar.appendChild(h('i',{style:'width:'+p[1]+'%;background:'+p[0]}))});res.appendChild(bar);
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
