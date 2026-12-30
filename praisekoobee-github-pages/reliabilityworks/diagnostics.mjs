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
