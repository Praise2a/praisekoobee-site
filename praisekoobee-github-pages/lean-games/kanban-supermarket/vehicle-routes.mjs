/* Pure, distance-parameterized visual routes. No simulation state mutation. */
const L=-16,R=17,Z=5.25,RAD=1.375,W=R-L,ARC=Math.PI*RAD;
export const LOOP_LENGTH=2*(W+ARC), HOME=-4-L, STOP=12-L;
const wrap=(d)=>((d%LOOP_LENGTH)+LOOP_LENGTH)%LOOP_LENGTH;
export function loopPose(distance){
 let s=wrap(distance);
 if(s<W)return{x:L+s,z:Z,yaw:0};
 s-=W;
 if(s<ARC){const a=s/RAD;return{x:R+RAD*Math.sin(a),z:Z+RAD*(1-Math.cos(a)),yaw:-a}}
 s-=ARC;
 if(s<W)return{x:R-s,z:Z+2*RAD,yaw:-Math.PI};
 s-=W;
 const a=s/RAD;return{x:L-RAD*Math.sin(a),z:Z+RAD*(1+Math.cos(a)),yaw:-Math.PI-a};
}
const clamp=x=>Math.max(0,Math.min(1,x));
const ease=x=>{let t=clamp(x);return t*t*(3-2*t)};
export const TUG_DURATION=8400,FORK_DURATION=4100;
// Loading and unloading are stationary; whole train follows the same loop,
// including both U-turns, rather than the trailers pivoting as rigid geometry.
export function tugTrip(ms){
 const t=clamp(ms/TUG_DURATION);
 if(t<.10)return{distance:HOME,phase:'Loading',loaded:t>=.04};
 if(t<.37)return{distance:HOME+(STOP-HOME)*ease((t-.10)/.27),phase:'Delivering',loaded:true};
 if(t<.49)return{distance:STOP,phase:'Unloading',loaded:t<.43};
 if(t<.95)return{distance:STOP+(LOOP_LENGTH+HOME-STOP)*ease((t-.49)/.46),phase:'Returning',loaded:false};
 return{distance:HOME,phase:'Parked',loaded:false};
}
// Dedicated forklift aisle on the receiving side, forward loaded, stopped
// to set down, then controlled reverse out of the designated bay.
export function forkTrip(ms){
 const t=clamp(ms/FORK_DURATION),start=-13,end=-5.3,z=1.95;
 if(t<.12)return{x:start,z,yaw:0,phase:'Picking up',loaded:t>=.06};
 if(t<.48)return{x:start+(end-start)*ease((t-.12)/.36),z,yaw:0,phase:'Forward loaded',loaded:true};
 if(t<.64)return{x:end,z,yaw:0,phase:'Setting down',loaded:t<.56};
 if(t<.96)return{x:end+(start-end)*ease((t-.64)/.32),z,yaw:0,phase:'Reversing empty',loaded:false};
 return{x:start,z,yaw:0,phase:'Parked',loaded:false};
}
