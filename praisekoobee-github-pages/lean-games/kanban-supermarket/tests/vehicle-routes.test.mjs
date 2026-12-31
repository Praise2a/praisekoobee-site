import assert from 'node:assert/strict';
import {loopPose,LOOP_LENGTH,HOME,STOP,tugTrip,forkTrip,TUG_DURATION,FORK_DURATION} from '../vehicle-routes.mjs';
const close=(a,b,t=1e-6)=>assert.ok(Math.abs(a-b)<t,[a,b]);
const norm=a=>Math.atan2(Math.sin(a),Math.cos(a));
let samples=0;
// Tangent heading, continuous distance, all carts within marked floor.
for(let s=-LOOP_LENGTH;s<2*LOOP_LENGTH;s+=.035){
 const p=loopPose(s),q=loopPose(s+.001);
 close(Math.hypot(q.x-p.x,q.z-p.z),.001,1e-6);
 assert.ok(Math.abs(norm(p.yaw+Math.atan2(q.z-p.z,q.x-p.x)))<.002);
 assert.ok(p.x>=-17.376&&p.x<=18.376&&p.z>=5.249&&p.z<=8.001);
 for(const offset of [0,2.2,4.05]){const c=loopPose(s-offset);assert.ok(c.x>=-17.376&&c.x<=18.376&&c.z>=5.249&&c.z<=8.001)}
 samples++;
}
let previous=null;
for(let ms=0;ms<=TUG_DURATION;ms+=2){
 const p=tugTrip(ms),v=loopPose(p.distance);
 if(previous)assert.ok(Math.hypot(v.x-previous.x,v.z-previous.z)<.05);
 if(p.phase==='Returning'||p.phase==='Parked')assert.equal(p.loaded,false);
 previous=v;samples++;
}
close(tugTrip(0).distance,HOME);close(tugTrip(TUG_DURATION).distance,HOME);
close(tugTrip(TUG_DURATION*.4).distance,STOP);
previous=null;
for(let ms=0;ms<=FORK_DURATION;ms+=2){
 const p=forkTrip(ms);assert.ok(p.x>=-13.0001&&p.x<=-5.2999);close(p.z,1.95);close(p.yaw,0);
 if(previous)assert.ok(Math.abs(p.x-previous.x)<.03);
 if(p.phase==='Reversing empty'||p.phase==='Parked')assert.equal(p.loaded,false);
 previous=p;samples++;
}
close(forkTrip(0).x,forkTrip(FORK_DURATION).x);
console.log('PASS',samples,'route, heading, stationary loading, smooth returns and clearance checks');
