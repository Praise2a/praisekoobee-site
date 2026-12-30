import {warehouse,trackedOnHand,warehouseScan,partSku,registerWarehouseSKU,registerSerial,transferSerial,serializeReserve,inspectCore,rebuildSerial,retireSKU,serializedAdjustment,warehouseCatalogTemplate,importWarehouseCatalog,catalogRequisition,decideCatalogPurchase,releaseCatalogReceipt,insuranceSpareStudy} from './inventory.mjs?v=rw6'
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';')
const box=(t,c)=>'<article><h3>'+esc(t)+'</h3>'+c+'</article>'
const btn=(t,a,v='')=>'<button type="button" data-a="coreWh'+a+'" data-v="'+esc(v)+'">'+esc(t)+'</button>'
const txt=(id,t,v='')=>'<label>'+esc(t)+'<input id="'+id+'" value="'+esc(v)+'" maxlength="240"></label>'
const field=(id,t,v=0,min=0,max=1e7)=>'<label>'+esc(t)+'<input type="number" id="'+id+'" value="'+v+'" min="'+min+'" max="'+max+'"></label>'
const sel=(id,t,items,v='')=>'<label>'+esc(t)+'<select id="'+id+'">'+items.map(([k,x])=>'<option value="'+esc(k)+'" '+(String(k)===String(v)?'selected':'')+'>'+esc(x)+'</option>').join('')+'</select></label>'
const row=(...v)=>'<div class="rw-editor-grid">'+v.join('')+'</div>'
const table=(head,rows)=>'<div class="scroll"><table><thead><tr>'+head.split('|').map(x=>'<th>'+esc(x)+'</th>').join('')+'</tr></thead><tbody>'+rows.map(r=>'<tr>'+r.map(x=>'<td>'+x+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>'
const families=['Bearing','Drive','Sensor','Seal','Coupling']
export function warehouseUI(s,sku){
 const w=warehouse(s),active=w.units.filter(u=>u.status==='Available'),codes=[...families.map((f,i)=>[partSku(i),partSku(i)+' · '+f]),...w.catalog.filter(x=>!x.obsolete).map(x=>[x.sku,x.sku+' · '+x.name])],orders=s.orders.filter(o=>o.state<3).map(o=>[o.id,'WO '+o.id])
 return box('Serialized warehouse and OEM SKU register',
 '<p>Identify individual units already included in the simulated on-hand quantities; tagging does not create new stock. Custom SKU, compatibility, price, lead and source come from your supplied data, not fabricated OEM purchase records. Generic family replenishment remains in Stores and Purchasing.</p>'+
 table('Family|Physical quantity|Identified on hand|Unidentified generic balance',families.map((x,j)=>[x,s.stock[j],trackedOnHand(s,j).length,Math.max(0,s.stock[j]-trackedOnHand(s,j).length)]))+
 '<details><summary>Register or import custom catalog</summary>'+row(txt('whSKU','SKU'),sel('whPart','Existing stock family',families.map((f,i)=>[i,f]),sku),txt('whName','Description'),txt('whManufacturer','Manufacturer'),txt('whModel','OEM part model / number'),txt('whAssetModel','Compatible equipment model (blank = generic)'),field('whPrice','Reference unit cost $',0),field('whLead','Lead hours',168,1,87600),txt('whBin','Primary bin','WH-A01-01'),txt('whSource','Catalog/document reference'))+
 '<label><input type="checkbox" id="whRepairable"> Repairable SKU</label>'+btn('Register custom SKU','Register')+btn('Download import template','Template')+'<label>Catalog JSON (64 KiB max)<input type="file" id="whImport" accept=".json,application/json"></label>'+btn('Import catalog','Import')+'</details>'+
 table('SKU|Family|Manufacturer / part number|Compatible asset model|Reference price|Bin|Source|Action',w.catalog.map(x=>[esc(x.sku),families[x.part],esc(x.manufacturer+' / '+x.model),esc(x.assetModel||'Generic family'),'$'+x.price.toLocaleString(),esc(x.bin),esc(x.source),x.obsolete?'Obsolete':btn('Obsolete SKU','Retire',x.sku)]))+
 '<h4>Identify on-hand stock</h4>'+row(sel('whTagSKU','SKU',codes,partSku(sku)),txt('whSerial','Actual / training serial identifier'),txt('whTagBin','Bin (blank = SKU default)'),txt('whSerialSource','Receipt, stock count or identification reference'))+btn('Identify existing serialized unit','Identify')+
 '<h4>Scan or enter barcode / serial</h4>'+row(txt('whScan','SKU or serial'))+btn('Look up barcode / serial','Scan')+'<p>A USB scanner operating as a keyboard may enter these identifiers; no hardware integration is assumed.</p>')+
 box('Individual unit movement and work reservation',
 row(sel('whUnit','Available registered unit',active.map(u=>[u.serial,u.serial+' · '+u.sku+' · '+u.bin])),txt('whMoveBin','Destination bin'),sel('whWO','Pending work order',orders),txt('whAdjustReason','Count discrepancy evidence'))+
 btn('Move unit','Transfer')+btn('Reserve / release unit on work order','Reserve')+btn('Adjust missing unit out of stock','Adjust')+
 table('Serial|SKU|Status|Bin|Work / reservation|Asset',w.units.slice(-250).reverse().map(u=>[esc(u.serial),esc(u.sku),esc(u.status),esc(u.bin),u.work??u.reservedFor??'—',u.asset??u.removedFrom??'—']))+
 table('Hour|Serial|Movement|Source|Destination',w.moves.slice(-100).reverse().map(m=>[m.h,esc(m.serial),esc(m.type),esc(m.from||''),esc(m.to||'')]))+
 '<p>Serialized issues, compatibility and assigned material are checked by the maintenance engine. Generic units are not assumed to be identified before issue.</p>')+
 box('Custom SKU procurement and serialized receiving',
 row(sel('whOrderSKU','Custom SKU',w.catalog.filter(x=>!x.obsolete).map(x=>[x.sku,x.sku+' · '+x.name])),field('whOrderQty','Quantity',1,1,200),txt('whRequester','Requested by','Stores planner'))+btn('Create simulated requisition','Requisition')+
 table('Req|SKU|Qty|Reference amount|Status|Approval / receiving',(w.purchaseRequests||[]).slice().reverse().map(r=>[r.id,esc(r.sku),r.qty,'$'+r.amount.toLocaleString(),esc(r.state),r.state==='Pending'?btn('Approve','ApprovePurchase',r.id)+btn('Decline','DeclinePurchase',r.id):r.state==='Quarantine'?field('whAccepted'+r.id,'Accepted qty',r.qty,0,r.qty)+txt('whReceiptEvidence'+r.id,'Inspection evidence')+btn('Release accepted units','ReleaseReceipt',r.id):esc(r.evidence||'')]))+
 '<p>Approved catalog orders reserve simulated budget, arrive in quarantine and require receiving inspection. Accepted units receive explicitly simulation-generated serial IDs and update the existing family quantity. Rejected receipts never become available stock.</p>')+
 box('Insurance spare decision study',
 row(field('whInsurancePrice','Spare value $',500),field('whInsuranceFailures','Expected annual failures',1,0,1000),field('whInsuranceLead','Lost hours per unavailable spare',72,0,87600),field('whInsuranceLoss','Lost contribution $/h',216),field('whInsuranceHolding','Annual carrying %',20,0,100))+btn('Compare annual exposure','Insurance')+'<div id="whInsuranceResult"></div><p>Illustrative expected loss without spare = annual failures × waiting hours × contribution per hour. Compare with holding cost; verify applicability and risk tolerances before setting stock policy.</p>')+
 box('Repairable unit lifecycle and core inspection',
 row(sel('whCore','Awaiting or inspected core',w.units.filter(u=>['Core awaiting inspection','Core approved for repair'].includes(u.status)).map(u=>[u.serial,u.serial+' · '+u.status])),sel('whDisposition','Core disposition',[['repair','Approve repair'],['scrap','Scrap'],['hold','Hold / further review']], 'repair'),txt('whEvidence','Inspection evidence'),field('whRepairHours','Rebuild lead hours',72,1,8760),field('whRepairCost','Rebuild cost $',100,0,1e7))+
 btn('Record core inspection','CoreInspect')+btn('Book approved serialized rebuild','CoreRebuild')+
 table('Serial|Status|Evidence|Rebuild return|Cost',w.units.filter(u=>u.source==='Modelled removed core'||u.removedFrom!=null||u.rebuildCost!=null||u.inspection).slice(-120).reverse().map(u=>[esc(u.serial),esc(u.status),esc(u.inspection||'—'),u.eta??'—',u.rebuildCost!=null?'$'+u.rebuildCost:'—']))+
 '<p>Rebuilds consume an existing worn core and maintenance budget; on the modeled receipt date the same serial returns to available stock. Scrapped cores are removed from the repairable balance. Compatibility and costs are training assumptions unless supplied by the learner.</p>')
}
export function handleWarehouse(s,a,v,ctx){
 if(!a.startsWith('coreWh'))return false
 const $=id=>document.getElementById(id),read=id=>$(id)?.value||'',num=id=>Number(read(id)),act=a.slice(6)
 let result=''
 switch(act){
 case 'Register':result=registerWarehouseSKU(s,{sku:read('whSKU'),part:num('whPart'),name:read('whName'),manufacturer:read('whManufacturer'),model:read('whModel'),assetModel:read('whAssetModel'),price:num('whPrice'),lead:num('whLead'),bin:read('whBin'),repairable:$('whRepairable').checked,source:read('whSource')});break
 case 'Template':ctx.download('warehouse-template.json',JSON.stringify(warehouseCatalogTemplate(),null,2),'application/json');return true
 case 'Import':{const file=$('whImport')?.files?.[0];if(!file||file.size>65536){ctx.note('Select a warehouse JSON file of at most 64 KiB.');return true}file.text().then(text=>{if(ctx.state()!==s)return;const err=importWarehouseCatalog(s,text);ctx.note(err||'Catalog imported atomically.');ctx.render()}).catch(()=>ctx.note('Cannot read catalog.'));return true}
 case 'Retire':if(!confirm('Mark the simulated SKU obsolete?'))return true;result=retireSKU(s,v);break
 case 'Identify':result=registerSerial(s,{sku:read('whTagSKU'),serial:read('whSerial'),bin:read('whTagBin'),source:read('whSerialSource')});break
 case 'Scan':{const hit=warehouseScan(s,read('whScan'));ctx.note(hit?hit.type==='Serial'?hit.unit.serial+' · '+hit.unit.status+' · '+hit.unit.bin:hit.sku.sku+' · '+hit.sku.name+' · '+hit.sku.bin:'Identifier not found.');return true}
 case 'Transfer':result=transferSerial(s,read('whUnit'),read('whMoveBin'));break
 case 'Reserve':result=serializeReserve(s,s.orders[num('whWO')-1],read('whUnit'));break
 case 'Adjust':if(!confirm('Record a simulated missing-unit discrepancy and reduce the on-hand count?'))return true;result=serializedAdjustment(s,read('whUnit'),read('whAdjustReason'));break
 case 'Requisition':result=catalogRequisition(s,read('whOrderSKU'),num('whOrderQty'),read('whRequester'));break
 case 'ApprovePurchase':case 'DeclinePurchase':result=decideCatalogPurchase(s,Number(v),act==='ApprovePurchase');break
 case 'ReleaseReceipt':result=releaseCatalogReceipt(s,Number(v),num('whAccepted'+v),read('whReceiptEvidence'+v));break
 case 'Insurance':try{const q=insuranceSpareStudy({price:num('whInsurancePrice'),annualFailures:num('whInsuranceFailures'),leadHours:num('whInsuranceLead'),lossHour:num('whInsuranceLoss'),carryingPercent:num('whInsuranceHolding')});$('whInsuranceResult').textContent='Expected annual no-spare exposure $'+q.noSpare.toLocaleString()+' · carrying cost $'+q.holding.toLocaleString()+' · break-even failures '+(q.breakEven==null?'—':q.breakEven.toFixed(3))+' per year.';return true}catch(e){ctx.note(e.message);return true}
 case 'CoreInspect':result=inspectCore(s,read('whCore'),read('whDisposition'),read('whEvidence'));break
 case 'CoreRebuild':result=rebuildSerial(s,read('whCore'),num('whRepairHours'),num('whRepairCost'));break
 default:return false
 }
 ctx.note(result||'Serialized warehouse record updated.');ctx.render();return true
}
