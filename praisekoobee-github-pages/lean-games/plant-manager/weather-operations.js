// Optional weather operational effects use the same deterministic fictional
// weather visible in the living factory. No real weather or driving safety
// recommendations are implied.
import {weatherFor} from './living-yard.js'
import {stamp} from './campaign.js'
export function configureWeather(g,enabled){
 if(g.elapsed||g.index>=g.limit)return false
 g.weatherOps={version:1,enabled:!!enabled,started:g.weatherOps?.started??g.index};return true
}
export function weatherPlan(g){
 if(!g.weatherOps?.enabled)return null
 const weather=weatherFor(stamp(g)),night=g.index%2===1
 // Training policy: heavy modeled snow restricts all scheduled material
 // carrier movements at night, partial regular receipts in daytime.
 const closed=weather==='Snow'&&night
 return {version:1,index:g.index,weather,night,closed,deliveryFactor:closed?0:weather==='Snow'?.5:1,slotReduction:closed?0:weather==='Snow'||weather==='Rain'?1:0,extraCost:weather==='Snow'?closed?350:650:weather==='Rain'?200:0,reason:closed?'Modeled night snow · carrier movements suspended':weather==='Snow'?'Modeled snow · partial receiving and one fewer loading slot':weather==='Rain'?'Modeled rain · one fewer loading slot':'Normal modeled logistics'}
}
