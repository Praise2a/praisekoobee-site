"""Independent NumPy/SciPy diagnostic bench reference; no field calibration claimed."""
import json,subprocess,math
import numpy as np
from scipy import stats,signal
R=lambda cmd:json.loads(subprocess.check_output(['node','--input-type=module','-e',cmd]))
C=lambda a,b,rtol=1e-9,atol=1e-10:np.testing.assert_allclose(a,b,rtol=rtol,atol=atol)
r=R("""import {advancedTrace,fft,statistics,thermogram,oilReview,assessInstrument,instrumentsFor,motorCurrentSignature} from './diagnostics.mjs';import {detectionStudy,combinedDetectionStudy,remainingLifeTrend} from './detection.mjs';let cat=instrumentsFor({load:85},{i:9,wear:[70,50,30,60,45]}),o={pf:120,spread:20,sensitivity:90,falseAlarm:3,lead:24,check:32,repair:2850,failure:14500,seed:247,intervals:[4,24,72,168]};let d=[0,1,2,3,4,5,6].map(mode=>{let t=advancedTrace({rpm:1800,fs:4096,n:4096,elements:8,ratio:.25,angle:30,mode,seed:123});return {t,fft:fft(t.wave),stats:statistics(t.wave)}});let b=[0,2,5,3,4,7,16].map((index,i)=>assessInstrument({catalog:cat,assetType:9,index,location:[0,2,0,2,2,3,3][i],referenceError:2,sigmaCalibration:1.5,sigmaRepeatability:.8,resolution:.02}));console.log(JSON.stringify({d,b,motor:motorCurrentSignature({driveWear:50}),therm:Array.from({length:8},(_,type)=>thermogram([70,50,30,60,45],type,.4,.5,{ambient:30,reflected:45,emissivity:.8,assumed:.9})),oil:oilReview(80,180,15,300,3300,1000,100),pf:detectionStudy(o),combined:combinedDetectionStudy({...o,methods:[{interval:24,sensitivity:100,falseAlarm:0,check:32}],spread:0,lead:24}),rul:remainingLifeTrend([[0,90],[10,85],[20,80],[30,79],[40,72],[50,65]])}))""")
for d in r['d']:
 t=d['t'];w=np.array(t['wave']);n=t['n'];f=t['fs'];a=abs(np.fft.rfft(w))/n;a[1:-1]*=2
 C(d['fft'],a)
 C([d['stats']['mean'],d['stats']['rms'],d['stats']['peak'],d['stats']['kurtosis']],[w.mean(),np.sqrt(np.mean(w*w)),np.max(abs(w)),stats.kurtosis(w,fisher=False)])
 C(t['acceleration'],(np.roll(w,-1)-np.roll(w,1))*f/2000)
 disp=np.cumsum(1000*(w-w.mean())/f);C(t['displacement'],disp-disp.mean(),atol=2e-8)
 B=np.fft.rfft(w);freq=np.fft.rfftfreq(n,1/f);B[(freq<.14*f)|(freq>.4*f)]=0;env=abs(signal.hilbert(np.fft.irfft(B,n=n)));C(t['envelope'],env-env.mean())
 k=.25*math.cos(math.pi/6);C([t['bpfo'],t['bpfi'],t['bsf'],t['ftf']],[4*30*(1-k),4*30*(1+k),30/(2*.25)*(1-k*k),15*(1-k)])
for th in r['therm']:
 actual=th['actual'];expected=((.8*(actual+273.15)**4+.2*(45+273.15)**4-.1*(45+273.15)**4)/.9)**.25-273.15;C(th['apparent'],expected)
assert r['oil']['iso']=='19/17/14' and len(r['oil']['flags'])==5
for m in r['b']:
 raw=[x[1] for x in m['raw']];name=m['instrument']
 if name=='Ultrasound':value=20*np.log10(raw[0]/20e-6)
 elif name=='Motor current':value=100*max(abs(np.array(raw[:3])-np.mean(raw[:3])))/np.mean(raw[:3])
 elif name=='Laser alignment':value=abs(raw[0]);C(raw[3],1000*abs(raw[1]-raw[0])/raw[2])
 elif name=='Pulse-echo ultrasound':
  C(raw[3],raw[1]*raw[2]/1e6/2*1000);value=100*(raw[0]-raw[3])/raw[0]
 elif name in ['Pressure','Flow meter']:value=100*(raw[0]-raw[1])/raw[0]
 else:value=raw[0]
 obs=1.02*value;u=np.sqrt((.015*obs)**2+(.008*obs)**2+.02**2/12);C([m['target'],m['reading'],m['standard'],m['expanded'],m['low'],m['high']],[value,obs,u,2*u,obs-2*u,obs+2*u]);assert m['valid']
# Exact RNG-independent one-tech perfect detection and sufficient lead.
assert r['combined']['timely']==r['combined']['runs'] and r['combined']['missed']==0 and r['combined']['late']==0
# Independent episode simulation with uniform phase and same known random stream.
for pf in r['pf']:
 count=timely=alarms=checks=0;lead=0
 for j in range(500):
  state=(247+(j+1)*0x9e3779b1)%2**32
  def rng():
   global state
   state=(1664525*state+1013904223)%2**32;return (state+.5)/2**32
  end=168+120*(1+(2*rng()-1)*.2);h=rng()*pf['every']
  while h<end:
   checks+=1
   if h<168:
    if rng()<.03:alarms+=1
   elif rng()<.9:
    count+=1;lead+=end-h;timely+=int(end-h>=24);break
   h+=pf['every']
 C([pf['detected'],pf['timely'],pf['alarms'],pf['checks'],pf['margin'],pf['cost']],[count,timely,alarms,checks,lead/count,((checks+alarms)*32+timely*2850+(500-timely)*14500)/500])
x=np.array([0,10,20,30,40,50])-50;y=np.array([90,85,80,79,72,65]);s=stats.linregress(x,y);cross=(20-s.intercept)/s.slope;X=np.c_[np.ones(6),x];mse=np.sum((y-s.intercept-s.slope*x)**2)/4;cov=mse*np.linalg.inv(X.T@X);g=np.array([-1/s.slope,-(20-s.intercept)/s.slope**2]);half=stats.t.ppf(.975,4)*np.sqrt(g@cov@g)
C([r['rul']['slope'],r['rul']['health'],r['rul']['estimate']],[s.slope,s.intercept,cross]);C(r['rul']['interval'],[cross-half,cross+half])
print('PASS: all seven waveforms FFT amplitude, RMS/peak/kurtosis, finite-difference acceleration/integrated displacement, independent SciPy bandpass Hilbert envelope, geometry, eight thermal radiance cases, oil, cleanliness, five instrument-specific computations with uncertainty, P–F counts/cost, combined perfect detection, RUL trend and delta-method crossing CI.')

m=r['motor'];wave=np.array(m['samples']);hann=np.hanning(m['n']);sp=abs(np.fft.rfft(wave*hann))/m['n']/hann.mean();sp[1:-1]*=2;C(m['spectrum'],sp,atol=1e-8)
C([m['lower'],m['upper']],[57,63])
assert all(m['spectrum'][int(round(row[1]/m['df']))]>0 for row in m['peaks'])
print('PASS motor-current sideband frequency and Hann-corrected FFT reference.')
