import {factor,weld,mission,missions} from './missions.js'
export const strength=([a,b,c])=>540-18*(a-.5)**2-14*(b+.2)**2-10*(c-.2)**2+10*(a-.5)*(b+.2)
export const energy=([a,b])=>60*(180+10*a)/(20+2*b)
export const weldTruth='540 − 18(A − 0.5)² − 14(B + 0.2)² − 10(C − 0.2)² + 10(A − 0.5)(B + 0.2)'
const surface=(id,title,brief,ask,objective,budget,hours,stock,lesson,limits,mistake,next,question,answers)=>{
 const t=mission(id,title,'ERW mill',brief,ask,objective,'Tensile strength','MPa','≥ 525',530,weld.slice(0,3),budget,180,hours,stock,50,'m',22,1.5,'ABC',strength,weldTruth,lesson,limits,mistake,next,question,answers)
 return {...t,detail:id==='3A'?'Eight factorial corners establish the base. Add six axial runs and independent centers for a quadratic fit. The rotatable option extends to ±1.682. Face-centered stays at ±1.':'Twelve paired extremes with one factor at the center, plus independent centers. The eight corners are outside the tested region.',
 response2:'Specific energy',unit2:'kJ/m',goal2:'≤ 530 kJ/m',model2:energy,sd2:2,extraTruth:'Energy = 60 × power / speed + noise (σ 2 kJ/m). The fitted quadratic approximates this ratio.'}
}
const blend=(id,title,brief,ask,objective,budget,hours,stock,lesson,limits,mistake,next,question,answers)=>{
 const f=['Binder','Barrier additive','Carrier'].map((name,i)=>({...factor('scale'+i,name,'%',id==='4C'?15:0,id==='4C'?55:100,'bench'),fraction:true}))
 const t=mission(id,title,'Coatings lab',brief,ask,objective,'Coating score','pt','≥ 94',95,f,budget,90,hours,stock,1,'kg',20,.5,'ABC',
 ([x,y,z])=>96-90*((x-.5)**2+(y-.3)**2+(z-.2)**2),'96 − 90[(x − 0.5)² + (y − 0.3)² + (z − 0.2)²]',lesson,limits,mistake,next,question,answers)
 return {...t,detail:({'4A':'Ten degree-three lattice points plus two repeated recipes.','4B':'Three pure components, three equal pairs and three centroid trials.','4C':'Six feasible vertices, six edge midpoints and three centroid trials. Each component must stay between 15% and 55%.'})[id]+' Weigh 1 kg per trial. Percentages on the scales are rounded for display. The recipes use exact fractions.',
 response2:'Cost per kg',unit2:'$/kg',goal2:'≤ $4/kg',model2:([x,y,z])=>6*x+3*y+2*z,sd2:0,extraTruth:'Cost per kg = $6x + $3y + $2z exactly. A deterministic cost has no sampling interval.'}
}
missions.push(
surface('3A','Power at a price','The mill meets weld strength by running hot and slow. Energy overruns cost $9,000 last month. The team can extend its corner trials.','“Find the lowest energy setting that still pulls at least 525 MPa.”','Extend a factorial to estimate the strength and energy surfaces',5400,12,1500,
'Once screening has narrowed the field, add axial points and centers to the corner runs. Axial points let the model estimate each square.',
'Rotatable axial settings extend beyond the factorial levels. They require a wider validated envelope. Face-centered trials stay inside the original box.',
'Minimizing energy alone can leave a weak seam. Optimize under the strength constraint.',
'If a factorial already exists, reuse compatible runs and add axial points and centers. Check for a time block between campaigns.',
'What do the axial trials add?',['Information on individual quadratic terms','Insurance against every interaction','A guarantee that every corner is safe']),
surface('3B','Protect the thin-wall order','A $78,000 thin-wall contract is on hold. Running all three controls at extreme levels together would risk a burn-through.','“Stay away from the corners. How low can energy go?”','Optimize two responses without all-extreme trials',4500,10,1250,
'Three-factor Box–Behnken runs place two controls at extremes while a third stays central. The design estimates a quadratic without the corners.',
'All three extreme settings together lie beyond the support of these runs. Keep predictions inside the edge-midpoint hull.',
'Reading a rectangular contour as permission to run every corner ignores the actual experimental region.',
'A full central composite design can reuse corner runs only when those settings are safe. Here the edge design avoids that risk.',
'Which combination is outside the studied region?',['High power, high speed, high force','High power, low speed, central force','All three at the center']),
blend('4A','A lower-cost coating','The current coating costs $4.30 per kilogram. With 40 tonnes due next quarter, even small savings matter. The ingredients are approved across the full range.','“Can we cut cost while keeping a score of at least 94?”','Map a regular grid of blend proportions',1800,6,20,
'Use a simplex lattice to cover fixed increments in a blend. Increasing one component requires removing some of another.',
'Pure-component trials require approval. Use a constrained design if the vertices are infeasible.',
'An ordinary intercept plus all component fractions is singular because the fractions sum to one. Fit a Scheffé polynomial.',
'A centroid design needs fewer distinct blends if equal mixtures answer the first question.',
'Why omit the intercept?',['The proportions already sum to one','Every pure ingredient scores zero','Costs have no uncertainty']),
blend('4B','Nine batches before Friday','A rush job needs a cheaper protective film. Only nine one-kilogram batches fit the test oven schedule. A failed lot would cost $6,400.','“Start with the pure ingredients and equal blends.”','Compare pure, equal-pair and equal-three recipes',1350,5,15,
'A simplex centroid compares every nonempty subset mixed in equal proportions. For three ingredients, that gives seven unique points.',
'The design gives little information near a narrow optimum. Replicating the centroid estimates repeatability there.',
'An equal blend is an experimental point, not evidence of an optimum.',
'Run extra nearby blends if a promising interior recipe needs tighter precision.',
'How many distinct blends are on the three-component centroid?',['Seven','Nine','Three']),
blend('4C','Inside the formulation limits','Pure blends jam the spray head. A cleanup costs $3,700. Every component must stay between 15% and 55% while cost drops below the contract ceiling.','“Which feasible recipe should we send to the spray booth?”','Optimize inside upper and lower limits on every ingredient',2250,8,25,
'Use extreme vertices when mixture bounds trim the original triangle. Include edge midpoints and interior trials to estimate blending terms.',
'A pure blend is outside this region. A triangular plot still needs a mask for the actual feasible polygon.',
'Renormalizing an illegal recipe can violate a second bound. Check all three limits after adjusting.',
'Run local confirmation around the chosen recipe. Do not buy pure-component runs outside the approved range.',
'Is 55%, 35%, 10% a feasible recipe?',['No, one ingredient is below its minimum','Yes, it totals 100%','Yes, the largest fraction is within its bound'])
)
