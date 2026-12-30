export function fft(samples){
 const n=samples.length
 if(!n||(n&(n-1)))throw RangeError('Use a power-of-two sample count')
 const re=Float64Array.from(samples),im=new Float64Array(n)
 for(let i=1,j=0;i<n;i++){
  let bit=n>>1
  while(j&bit){j^=bit;bit>>=1}
  j^=bit
  if(i<j)[re[i],re[j]]=[re[j],re[i]]
 }
 for(let size=2;size<=n;size*=2){
  for(let i=0;i<n;i+=size)for(let j=0;j<size/2;j++){
   const r=i+j,p=r+size/2,angle=-2*Math.PI*j/size
   const u=Math.cos(angle),v=Math.sin(angle)
   const x=re[p]*u-im[p]*v,y=re[p]*v+im[p]*u
   re[p]=re[r]-x;im[p]=im[r]-y;re[r]+=x;im[r]+=y
  }
 }
 return Array.from({length:n/2+1},(_,i)=>Math.hypot(re[i],im[i])*(i&&i<n/2?2:1)/n)
}
export function statistics(arr){
 const n=arr.length
 const mean=arr.reduce((a,b)=>a+b,0)/n
 const rms=Math.sqrt(arr.reduce((s,x)=>s+x*x,0)/n)
 const peak=Math.max(...arr.map(Math.abs))
 const variance=arr.reduce((s,x)=>s+(x-mean)**2,0)/n
 return {mean,rms,peak,crest:rms?peak/rms:null,kurtosis:variance?arr.reduce((s,x)=>s+(x-mean)**4,0)/n/variance**2:null}
}
export const faults=['Healthy','Imbalance','Misalignment','Looseness','Bearing outer race','Bearing inner race','Resonance']
export function trace(rpm,mode,level=1,seed=1){
 const f=rpm/60,fs=4096,n=4096,bpfo=3*f,bpfi=5*f
 const wave=[],envelope=[],acceleration=[],displacement=[]
 const rand=()=>((seed=(1664525*seed+1013904223)>>>0)/4294967296)-.5
 const amp=mode===6?5/Math.sqrt(1+((f-30)/2)**2):0
 for(let i=0;i<n;i++){
  const t=i/fs,r=2*Math.PI*f*t
  const bearing=mode===4||mode===5
  const impulses=bearing?Math.exp(-11*((t*(mode===4?bpfo:bpfi))%1))*(mode===5?1+.55*Math.cos(r):1):0
  const v=.5*Math.sin(r)+.1*Math.sin(2*r)+.08*rand()+level*(
   (mode===1?5:mode===2?2:mode===3?1.6:amp)*Math.sin(r)+
   (mode===2?4:mode===3?1.3:0)*Math.sin(2*r)+
   (mode===3?1.2*Math.sin(3*r)+Math.sin(4*r)+.75*Math.sin(5*r):0)+
   8*impulses*Math.sin(2*Math.PI*960*t))
  wave.push(v)
 }
 const mean=statistics(wave).mean
 let d=0
 for(let i=0;i<n;i++){
  acceleration.push((wave[(i+1)%n]-wave[(i+n-1)%n])*fs/2000)
  displacement.push(d+=1000*(wave[i]-mean)/fs)
  let power=0
  for(let j=0;j<8;j++)power+=wave[(i+j)%n]**2
  envelope.push(Math.sqrt(power/8))
 }
 const center=statistics(displacement).mean
 const env=statistics(envelope).mean
 return {fs,f,bpfo,bpfi,wave,acceleration,displacement:displacement.map(x=>x-center),envelope:envelope.map(x=>x-env)}
}
export function instrumentsFor(s,a){
 const [b,d,sensor,seal,c]=a.wear
 const load=s.load/100,err=sensor*.04
 return [
 ['Ultrasound','Seal noise',25+seal*.52,'dB',55],
 ['Tachometer','Shaft speed',1800*load*(1-c*.0009),'rpm',null],
 ['Motor current','Phase imbalance',d*.085,'%',5],
 ['Pressure','Pressure loss',seal*.25,'%',12],
 ['Flow meter','Cooling flow loss',seal*.23,'%',15],
 ['Laser alignment','Offset',c*.004,'mm',.2],
 ['Borescope','Surface wear',b,'%',65],
 ['Reference gauge','Calibration error',err,'%',2],
 ['Oil viscosity','Change',b*.18,'%',12],
 ['Moisture','Water',60+3*b,'ppm',250],
 ['Iron','Fe',12+b*1.5,'ppm',100],['Copper','Cu',2+b*.35,'ppm',25],
 ['Oxidation','Index',4+b*.42,'AU',30],
 ['Acid number','TAN',.4+b*.026,'mg KOH/g',2],
 ['Base reserve','TBN loss · detergent oils only',b*.65,'%',50],
 ['Particle counter','≥4 μm / mL',Math.round(180*2**(b/16)),'count',3000]
 ]
}

// Dedicated instrument bench: configurable sensor orientation and bearing geometry.
// Educational signals, not real diagnostic thresholds.
function transform(re,im,inverse=false){
 const n=re.length
 for(let i=1,j=0;i<n;i++){let bit=n>>1;while(j&bit){j^=bit;bit>>=1}j^=bit;if(i<j){[re[i],re[j]]=[re[j],re[i]];[im[i],im[j]]=[im[j],im[i]]}}
 for(let size=2;size<=n;size*=2)for(let i=0;i<n;i+=size)for(let j=0;j<size/2;j++){let r=i+j,p=r+size/2,a=(inverse?2:-2)*Math.PI*j/size,c=Math.cos(a),s=Math.sin(a),x=re[p]*c-im[p]*s,y=re[p]*s+im[p]*c;re[p]=re[r]-x;im[p]=im[r]-y;re[r]+=x;im[r]+=y}
 if(inverse)for(let i=0;i<n;i++){re[i]/=n;im[i]/=n}
}
export function advancedTrace({rpm,mode,fs=4096,n=4096,elements=8,ratio=.25,angle=0,axis=0,mount=0,location=0,seed=247}){
 if(![rpm,mode,fs,n,elements,ratio,angle,axis,mount,location,seed].every(Number.isFinite)||rpm<60||rpm>36000||!Number.isInteger(mode)||mode<0||mode>=faults.length||![1024,2048,4096,8192].includes(fs)||![1024,2048,4096,8192].includes(n)||!Number.isInteger(elements)||elements<3||elements>40||ratio<=0||ratio>=1||angle<0||angle>80||![0,1,2].includes(axis)||![0,1,2].includes(mount)||![0,1,2].includes(location))throw Error('Check analyzer settings and bearing geometry.')
 let shaft=rpm/60,k=ratio*Math.cos(angle*Math.PI/180),bpfo=elements/2*shaft*(1-k),bpfi=elements/2*shaft*(1+k),bsf=shaft/(2*ratio)*(1-k*k),ftf=shaft/2*(1-k)
 if(Math.max(bpfo,bpfi,shaft*6)>fs/2)throw Error('Sample frequency is too low for the modeled defect orders; raise it or reduce RPM.')
 let wave=[],carrier=.24*fs,rand=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296)-.5
 for(let i=0;i<n;i++){let t=i/fs,r=2*Math.PI*shaft*t,hit=mode===4||mode===5?Math.exp(-8*((t*(mode===4?bpfo:bpfi))%1)):0,radial=axis===2?.55:1,vertical=axis===1?.8:1,mis=axis===2?1.4:.8,atten=[1,.8,.4][location],mountNoise=[.04,.1,.3][mount],res=mode===6?6/Math.sqrt(1+((shaft-30)/2)**2):0
 let v=radial*vertical*(.5+(mode===1?5:mode===3?1.8:res))*Math.sin(r)+(mode===2?mis*4:.1)*Math.sin(r*2)+(mode===3?Math.sin(r*3)+.8*Math.sin(r*4)+.5*Math.sin(r*5):0)+8*hit*(mode===5?1+.55*Math.cos(r):1)*Math.sin(2*Math.PI*carrier*t)
 wave.push(v*atten*[1,.96,.76][mount]+mountNoise*rand())
 }
 const mean=statistics(wave).mean,acceleration=[],displacement=[];let d=0
 for(let i=0;i<n;i++){acceleration.push((wave[(i+1)%n]-wave[(i+n-1)%n])*fs/2000);displacement.push(d+=1000*(wave[i]-mean)/fs)}
 const dc=statistics(displacement).mean
 // Analytic signal: band-limited FFT, retain doubled positive frequencies then invert.
 let re=Float64Array.from(wave),im=new Float64Array(n);transform(re,im);for(let i=0;i<n;i++){let hz=i*fs/n;if(hz<.14*fs||hz>.40*fs){re[i]=0;im[i]=0}else{re[i]*=2;im[i]*=2}}transform(re,im,true)
 let envelope=Array.from(re,(v,i)=>Math.hypot(v,im[i])),em=statistics(envelope).mean;envelope=envelope.map(x=>x-em)
 return {fs,n,f:shaft,bpfo,bpfi,bsf,ftf,wave,acceleration,displacement:displacement.map(v=>v-dc),envelope,carrier}
}
export const thermalTypes=['Electric motor','Gearbox','Transformer','Electrical panel','Bearing','Pump','Heat exchanger','Hydraulic unit']
export function thermogram(wear,type,x,y,{ambient=25,reflected=25,emissivity=.95,assumed=.95}={}){
 if(![ambient,reflected,emissivity,assumed,x,y,type].every(Number.isFinite)||ambient<0||ambient>70||reflected<0||reflected>100||emissivity<.1||emissivity>1||assumed<.1||assumed>1||type<0||type>=thermalTypes.length)throw Error('Check temperature and emissivity settings.')
 const spots=[[[.25,.5],[.75,.5]],[[.35,.4],[.65,.6]],[[.2,.3],[.5,.5],[.8,.3]],[[.3,.25],[.5,.5],[.7,.75]],[[.5,.5]],[[.42,.6],[.72,.45]],[[.2,.5],[.8,.5]],[[.3,.65],[.68,.35]]][type]
 let actual=ambient+6+spots.reduce((sum,[a,b],i)=>sum+(12+(wear[Math.min(i,wear.length-1)]||0)*.48)*Math.exp(-((x-a)**2*31+(y-b)**2*22)),0)
 const K=c=>c+273.15,refl=K(reflected)**4,radiance=emissivity*K(actual)**4+(1-emissivity)*refl
 const apparent=Math.max(0,(radiance-(1-assumed)*refl)/assumed)**.25-273.15
 return {actual,apparent}
}
// ISO 4406 code bands: powers-of-two per mL. Codes below 1 are noted rather than asserted.
export function cleanlinessCode(n){if(!Number.isFinite(n)||n<0)throw Error('A nonnegative count per mL is required.');if(n<=.01)return '<1';const upper=[.02,.04,.08,.16,.32,.64,1.3,2.5,5,10,20,40,80,160,320,640,1300,2500,5000,10000,20000,40000,80000,160000,320000,640000,1300000,2500000];const j=upper.findIndex(v=>n<=v);return j<0?'>28':j+1}
export function oilReview(wear,contamination,viscosity,moisture,particles4,particles6,particles14){
 if(![wear,contamination,viscosity,moisture,particles4,particles6,particles14].every(Number.isFinite)||[wear,contamination,moisture,particles4,particles6,particles14].some(x=>x<0)||particles4<particles6||particles6<particles14)throw Error('Use nonnegative cumulative particle counts ≥4, ≥6, ≥14 μm.')
 const iso=[particles4,particles6,particles14].map(cleanlinessCode).join('/'),flags=[Math.abs(viscosity)>12?'viscosity outside illustrative ±12%':null,moisture>250?'moisture above illustrative 250 ppm':null,particles4>3000?'particle count above teaching limit':null,wear>70?'elevated wear debris':null,contamination>150?'possible ingress':null].filter(Boolean)
 return {iso,flags,advice:flags.length?'Quarantine sample for confirmation; investigate seals, filtration, lubricant compatibility and ingress. Compare with machine-specific manufacturer limits before changing oil.':'Record the sample and trend under consistent operating conditions. Review manufacturer limits.'}
}
