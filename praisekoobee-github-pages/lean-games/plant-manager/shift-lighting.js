// One visual lighting profile for all views. The input is simulated local hour,
// never the computer's time. Fixed dawn/dusk are illustrative shift assumptions.
const clamp=(n,a=0,b=1)=>Math.max(a,Math.min(b,n))
const smooth=n=>{n=clamp(n);return n*n*(3-2*n)}
export function shiftLighting(hour=12,weather='Clear'){
 const h=((Number.isFinite(hour)?hour:12)%24+24)%24
 // Sunrise: 05:30–07:00. Dusk: 17:30–19:00.
 const light=smooth((h-5.5)/1.5)*smooth((19-h)/1.5)
 const darkness=1-light,twilight=4*light*darkness
 const cloud=weather==='Rain'?.52:weather==='Overcast'?.68:weather==='Snow'?.75:1
 const phase=h>=7&&h<17.5?'Daylight':h>=5.5&&h<7?'Dawn':h>=17.5&&h<19?'Dusk':'Night'
 const angle=clamp((h-6)/12)*Math.PI,elevation=.24+.76*Math.sin(angle)
 return {hour:h,light,darkness,twilight,weather,cloud,phase,artificial:smooth(darkness*1.25),sunX:-Math.cos(angle)*43,sunY:12+38*elevation,sunZ:18,
  sunIntensity:3.45*light*cloud,skyIntensity:.38+light*(1.43+.24*(1-cloud)),interiorSun:3.2*light*cloud+.08,
  interiorFill:1.15+darkness*.72,interiorAmbient:.65+light*.34,flatNightOpacity:.52*darkness}
}
export function lightingLabel(profile){const minutes=Math.floor(profile.hour*60+1e-6)%1440;return profile.phase+' · '+String(Math.floor(minutes/60)).padStart(2,'0')+':'+String(minutes%60).padStart(2,'0')}
