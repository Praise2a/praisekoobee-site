// All values are illustrative. Inputs on the floor use engineering units, analysis uses coded levels.
export const letter=i=>"ABCDEFGHIJK"[i]
export const factor=(key,name,unit,low,high,machine,mid=(low+high)/2)=>({key,name,unit,levels:[low,mid,high],machine})
export const weld=[
 factor('power','Weld power','kW',170,190,'welder'),
 factor('speed','Line speed','m/min',18,22,'forming'),
 factor('force','Squeeze force','kN',36,44,'squeeze'),
 factor('angle','Vee angle','°',3,5,'forming'),
 factor('flow','Cooling flow','L/min',30,50,'cooling'),
 factor('freq','HF frequency','kHz',200,300,'welder'),
 factor('tension','Strip tension','kN',12,18,'uncoiler'),
 factor('position','Impeder offset','mm',20,30,'welder'),
 factor('gap','Guide gap','mm',1,2,'forming'),
 factor('temp','Anneal setting','°C',850,900,'annealer'),
 factor('length','Cut length','m',5,7,'saw')
]
export const families={
 '1A':'Plackett–Burman','1B':'Definitive screening','2A':'2-level full factorial','2B':'2-level fractional factorial','2C':'2-level split-plot','2D':'General full factorial',
 '3A':'Central composite','3B':'Box–Behnken','4A':'Simplex lattice','4B':'Simplex centroid','4C':'Extreme vertices','5A':'Taguchi static','5B':'Taguchi dynamic'
}
export const groups=['Design Advisor','Screening','Factorial','Response surface','Mixture','Taguchi','Final challenge']
export function mission(id,title,area,brief,ask,objective,response,unit,goal,reference,factors,budget,cost,hours,material,per,stock,minutes,sd,active,model,truth,why,caution,mistake,alternative,question,choices){
 return {id,title,area,brief,ask,objective,response,unit,goal,reference,factors,budget,cost,hours,material,per,stock,minutes,sd,active,model,truth,why,caution,mistake,alternative,question,choices}
}
const weldResponse=['Ultrasonic severity','points','< 25',40]
const cut=[factor('rpm','Spindle speed','rpm',400,600,'lathe'),factor('feed','Feed','mm/rev',.15,.25,'lathe',.20),factor('flow','Coolant','L/min',6,12,'lathe')]
export const missions=[
mission('1A','Weld defects on Line 2','ERW mill',
'Last week, 4.8% of the pipe on Line 2 failed weld inspection. Rework cost $18,600. The next order ships Friday.',
'“We have one shift. Which settings should the crew change first?”',
'Screen the suspected causes of high weld severity',...weldResponse,weld,3600,120,8,1500,50,'m',15,2,'ABC',
([a,b,c])=>46-9*a+7*b-5*c+6*a*b,'46 − 9A + 7B − 5C + 6AB',
'Screen many suspects with few runs when large interactions seem unlikely. Twelve runs can separate up to eleven main effects from each other.',
'Do not treat this as an optimization study. An interaction can appear as changes in several unrelated main effects.',
'With eleven columns and an intercept there is no residual error estimate in twelve runs. Fold all signs to separate mains from pairs.',
'Confirm the largest suspects in a smaller factorial. A mirrored second screen separates main effects from two-factor interactions.',
'Why might a quiet control look important in the first screen?',
['An interaction projects onto its column','The main effects all share the same column','Randomization changes the true effect']),
mission('1B','A narrow welding window','ERW mill',
'Both low and high heat settings have produced rejects. The night crew scrapped $8,200 in tube. Six settings are still under suspicion.',
'“Can the middle of a range work better than either end?”','Screen six controls for curvature','Ultrasonic severity','points','≤ 33',40,weld.slice(0,6),3000,120,7,1250,50,'m',15,1.5,'ABCD',
([a,b,c,d])=>42-7*a+6*b-4*c+9*a*a+6*d*d,'42 − 7A + 6B − 4C + 9A² + 6D²',
'Use three levels to screen continuous factors when bending is plausible. Opposite pairs protect linear contrasts from second-order terms.',
'Thirteen observations cannot estimate a full quadratic in six variables. Predeclare power and angle squares based on welding history.',
'Adding every possible square and pair leaves more terms than observations.',
'Follow with a response surface on the active controls. A two-level screen alone would miss the bend.',
'What does a small linear coefficient rule out?',
['Very little about curvature','Any factor effect','A large squared effect']),
mission('2A','Rough threads at final cut','Threading cell',
'Threads pass the size check but feel rough near the shoulder. Sorting 400 blanks has already cost $4,000. Feed and speed may work together.',
'“Can we rescue this order without a new tool?”','Test speed, feed and coolant together','Surface roughness Ra','µm','≤ 2.60',3,cut,2400,100,6,120,5,'blanks',14,.08,'ABC',
([a,b,c])=>3+.45*a+.4*b-.30*c+.55*a*b+.45*b*b,'3 + 0.45A + 0.40B − 0.30C + 0.55AB + 0.45B²',
'Run all eight corners to see whether one control changes the effect of another. Repeat the middle setting to estimate pure error and test overall curvature.',
'The center contrast cannot identify which individual factor bends. A full response surface needs more locations.',
'Three readings on one part cannot replace independent resets at the center.',
'If the center and corner means differ, add axial runs to locate the curvature before choosing an interior setting.',
'What does the center contrast test?',
['The center mean against the mean of all corners','Which individual variable has a quadratic effect','Whether the gauge is calibrated']),
mission('2B','Coating that peels','Coating line',
'Coating flakes off during handling. A customer has put $32,000 of product on hold. Four settings may interact. Only eight panels can be tested in the first window.',
'“Can we tell which pair is responsible before we release the hold?”','Separate competing causes of low adhesion','Pull-off adhesion','MPa','≥ 10.5',10,
[factor('prep','Surface preparation','index',40,60,'coating'),factor('speed','Application speed','m/min',10,16,'coating'),factor('temp','Coating temperature','°C',20,30,'coating'),factor('pressure','Spray pressure','bar',2,4,'coating')],
3000,125,8,120,5,'panels',16,.15,'ABCD',([a,b,c,d])=>8+a-.8*b+.7*c+1.6*a*b-.45*c*d,'8 + A − 0.8B + 0.7C + 1.60AB − 0.45CD',
'Start with half the combinations to protect main effects from two-factor interactions. Use the next window to resolve competing explanations.',
'In resolution IV, pairs share columns. With D = ABC, the AB estimate also contains CD.',
'Reversing all four signs repeats the same fraction. Reverse D alone for the complementary half.',
'A complementary fraction separates the pairs. If the first screen were enough, stopping early would save eight trials.',
'Which second fraction separates AB from CD?',
['D = −ABC','D = ABC again','Reverse every sign in the first fraction']),
mission('2C','The furnace bottleneck','Heat treatment',
'Hardness is drifting beyond the customer window. Each furnace reset takes a production slot. A full reheat costs $7,500.',
'“We can give you six heats. How do we make them count?”','Test a hard-to-change furnace setting','Vickers hardness','HV','205 ± 6',205,
[factor('temp','Furnace temperature','°C',850,900,'annealer'),factor('speed','Conveyor speed','m/min',8,12,'annealer'),factor('flow','Quench flow','L/min',20,40,'cooling')],
5400,150,16,180,5,'blanks',25,1.8,'ABC',([a,b,c])=>210-12*a+6*b+5*c+4*a*b,'210 − 12A + 6B + 5C + 4AB + heat offset (σ 3)',
'Randomize six furnace resets, three at each temperature. Within each heat, randomize all four speed and flow combinations.',
'Four parts sharing a heat also share its temperature error. Use whole-plot error for temperature and subplot error within heats.',
'Using all 24 parts as independent temperature trials overstates precision.',
'More independent heats improve precision on temperature. More coupons in one heat cannot do that.',
'Which error tests furnace temperature?',
['Differences between reset heats at the same temperature','Within-heat differences','The spread of three gauge readings']),
mission('2D','The supplier dispute','Threading cell',
'Two shifts disagree about which steel is marking the finish. Switching suppliers could add $46,000 a year. Three dies are in use.',
'“Give purchasing a comparison they can defend.”','Compare three suppliers and three dies across shifts','Surface roughness Ra','µm','≤ 3.20',3,
[factor('vendor','Supplier','', 'North','West','coil','Central'),factor('die','Die type','','Standard','Premium','lathe','Coated'),factor('shift','Shift','','Day','Night','inspection','—')],
6400,100,24,320,5,'blanks',20,.1,'ABC',([a,b,c])=>3.8+.2*a-.5*b+.1*c+(a===b?.4:-.2),'3.8 + 0.2A − 0.5B + 0.1C + (0.4 if A = B, else −0.2) + window offset (σ 0.12)',
'Cross every supplier with each die on both shifts. Repeat the nine combinations in three separate windows per shift.',
'Shift is an observed condition. Differences could also reflect the crew or time of day. Treat windows as whole plots.',
'Coding a category with one slope may hide important differences. Use two contrasts for each three-level factor.',
'Follow up the strongest supplier and die combinations on fresh lots. Do not claim that shift causes the difference.',
'How should a difference between shifts be described?',
['An association across observed windows','Proof that the night crew causes defects','Nine independent shift changes per window'])
]
export function path(id,action='Create'){
 const family=({'1B':'Screening',3:'Response Surface',4:'Mixture',5:'Taguchi'})[id==='1B'?id:id[0]]||'Factorial'
 return 'Stat › DOE › '+family+' › '+action+' '+family+' Design'
}
export function actual(f,z){
 if(f.fraction)return +(z*100).toFixed(4)
 const [low,mid,high]=f.levels
 return typeof low==='number'?+(mid+z*(high-low)/2).toFixed(5):f.levels[z+1]
}
export const meets=(m,y,y2)=>m.final?y>=525&&y2<=530:m.id[0]==='5'?Math.abs(y-m.target)<=m.tolerance:m.id==='2C'?Math.abs(y-205)<=6:m.id==='1A'?y<25:m.id==='2B'?y>=10.5:m.id[0]==='3'?y>=525&&y2<=530:m.id[0]==='4'?y>=94&&y2<=4+1e-9:y<=Number(m.goal.slice(2))
export function random(seed){
 let s=seed
 // Mulberry32. Mix each substream before taking the first uniform variate.
 return ()=>{
 let z=s=(s+0x6D2B79F5)|0
 z=Math.imul(z^z>>>15,z|1)
 z^=z+Math.imul(z^z>>>7,z|61)
 return (((z^z>>>14)>>>0)+.5)/4294967296
 }
}
export const gaussian=r=>Math.sqrt(-2*Math.log(r()))*Math.cos(2*Math.PI*r())
export function shuffle(list,seed){
 const a=list.slice(),r=random(seed)
 for(let i=a.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]]}
 return a
}
