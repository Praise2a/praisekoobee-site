import {factor,mission,missions} from './missions.js'
export function makeRobust(dynamic){
 const id=dynamic?'5B':'5A'
 const factors=[factor('pressure','Atomizing pressure','bar',2,3,'coating'),factor('distance','Nozzle distance','mm',150,200,'coating'),dynamic?factor('gain','Pump gain','mL/m',9,11,'coating'):factor('flow','Pump flow','mL/min',90,110,'coating')]
 const data=dynamic?['Follow the line','When speed rises, coating delivery lags. One weekend of touch-ups cost $12,500. A fixed pump setting cannot track the speed signal.','“Can the pump deliver ten millilitres per metre at every line speed?”','Stabilize the response per unit of line speed','Pump output','mL/min','10 × speed ± 2%',300]:['Through heat and cold','Film thickness passes at setup but shifts when coils and crews change. Last month the booth consumed $14,000 of excess coating.','“Can we hold eighty microns across the whole shift?”','Reduce sensitivity to noise before centering the film','Film thickness','µm','80 ± 2',80]
 const model=([a,b,c],{noise:[u,v,w],signal})=>dynamic?signal*(10+c)*(1+(.02+.015*a)*u+(.010+.018*b*b)*v+.006*w):(80+8*c)*(1+(.025-.015*a)*u+(.01+.02*b*b)*v+.008*w)
 const truth=dynamic?'M(10+C)[1+(0.02+0.015A)u+(0.010+0.018B²)v+0.006w+ε]':'(80+8C)[1+(0.025−0.015A)u+(0.01+0.02B²)v+0.008w+ε]'
 const t=mission(id,data[0],'Coating line',...data.slice(1),factors,...(dynamic?[6000,20,16,300,1,'coupons',3]:[3600,36,10,100,1,'coupons',6]),.004,'ABC',model,truth,
 'Use an L9 inner array to compare controllable settings across a full eight-condition outer noise array. '+(dynamic?'Measure every challenge at three speeds. Seek a steady slope through zero.':'For a fixed nominal target, reduce relative scatter first, then center the response.'),
 'This additive model cannot isolate interactions among controls. All three controls need three levels. Signals are intentional inputs, not noise.',
 dynamic?'A high raw mean can simply reflect a fast line. Compare slope to target and residual error about the line.':'The strongest signal-to-noise ratio can leave the mean off target. Tune the level after stabilizing.',
 'Repeat the selected controls across the full noise array. If controls interact, add independent combinations to check the additive prediction.',
 dynamic?'What represents sensitivity to the speed command?':'After raising nominal-the-best S/N, what comes next?',
 dynamic?['The through-origin slope','The ordinary mean of all outputs','The first signal point only']:['Center the mean with a low-sensitivity adjustment','Ignore the location','Choose the highest film reading'])
 return {...t,target:dynamic?10:80,tolerance:dynamic?.2:2,unit:dynamic?'mL/min':'µm',
 detail:'Nine inner settings × eight noise challenges'+(dynamic?' × three speeds (20, 30 and 40 m/min)':'')+'. Recreate two thicknesses (2.8 and 3.2 mm), temperatures (15 and 35 °C) and operators. Three readings per coupon are subsamples. Confirm with three fresh complete cycles.',
 extraTruth:'u, v and w code coil thickness, temperature and operator at ±1. M is the line speed.'}
}
missions.push(makeRobust(false),makeRobust(true))
