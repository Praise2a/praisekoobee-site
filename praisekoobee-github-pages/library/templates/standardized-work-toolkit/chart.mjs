/* Form 3: shared sequence, physical work locations and positioned standard WIP.
   Coordinates deliberately describe a normalized sketch, never actual distances. */
const clamp = (n, min, max) => Math.max(min, Math.min(max, n));
const finite = (a) => a !== '' && a != null && Number.isFinite(Number(a));
const amount = (n) => finite(n) ? Math.max(0, Math.floor(Number(n))) : 0;
const txt = (s) => String(s ?? '');
const round = (n, digits = 1) => Math.round(n * 10 ** digits) / 10 ** digits;
const fmt = (x) => Number.isFinite(x) ? String(round(x)) : '—';
const W = 940, H = 520, MX = 90, MY = 70;

export function normalizeCoordinate(value, fallback = 50) {
  return round(clamp(finite(value) ? Number(value) : fallback, 0, 100));
}

function defaultPosition(i, count) {
  const cols = Math.min(4, Math.max(1, count));
  const levels = Math.max(1, Math.ceil(count / cols));
  const line = Math.floor(i / cols), col = i % cols;
  return {
    x: cols < 2 ? 50 : ((line % 2 ? cols - 1 - col : col) / (cols - 1)) * 100,
    y: levels < 2 ? 50 : line / (levels - 1) * 100
  };
}

function checkpoints(row, kind) {
  return (Array.isArray(row?.keypoints) ? row.keypoints : []).filter(k => {
    return txt(k?.type).trim().toLowerCase() === kind && txt(k?.text).trim().length > 0;
  }).length;
}

/** Pure model: coordinates in percent of layout area, WIP at each step. */
export function chartModel(state) {
  const rows = Array.isArray(state?.rows) ? state.rows : [];
  const meta = state?.meta || {};
  const stations = rows.map((r, i) => {
    const fallback = defaultPosition(i, rows.length);
    return {
      index: i + 1, id: r.id ?? i, name: txt(r.name).trim() || 'Unnamed element',
      machine: txt(r.machine).trim(), x: normalizeCoordinate(r.x, fallback.x),
      y: normalizeCoordinate(r.y, fallback.y), wip: amount(r.wip),
      safety: checkpoints(r, 'safety'), quality: checkpoints(r, 'quality'),
      walk: finite(r.walk) ? Math.max(0, Number(r.walk)) : 0,
    };
  });
  const edges = [];
  for (let i = 0; i < stations.length - 1; i++) {
    edges.push({from: stations[i], to: stations[i+1], returning: false});
  }
  if (stations.length > 1) edges.push({from: stations.at(-1), to: stations[0], returning: true});
  const positionedWip = stations.reduce((sum, x) => sum + x.wip, 0);
  const targetWip = finite(meta.wip) ? amount(meta.wip) : null;
  const takt = finite(meta.shiftMinutes) && finite(meta.demand) && Number(meta.shiftMinutes) > 0 &&
    Number(meta.demand) > 0 ? Number(meta.shiftMinutes) * 60 / Number(meta.demand) : null;
  const warnings = [];
  if (!stations.length) warnings.push('Add at least one work element before positioning a station.');
  if (targetWip === null) warnings.push('Enter a planned standard WIP quantity in the shared project details if known.');
  if (targetWip !== null && targetWip !== positionedWip)
    warnings.push('Positioned WIP differs from the project’s standard WIP target. Assign the intended quantity to the appropriate stations or review the target.');
  const coincident = [];
  for (let i = 0; i < stations.length; i++) {
    for (let j = i+1; j < stations.length; j++) {
      const a = stations[i], b = stations[j];
      if (Math.abs(a.x-b.x) < 16 && Math.abs(a.y-b.y) < 20) coincident.push(a.index + ' & ' + b.index);
    }
  }
  if (coincident.length) warnings.push('Work locations overlap on the sketch (' + coincident.join(', ') + '). Spread the elements slightly to make their sequence and route readable.');
  return {
    stations, edges, positionedWip, targetWip, takt, warnings,
    safetyCount: stations.reduce((n,s) => n + s.safety, 0),
    qualityCount: stations.reduce((n,s) => n + s.quality, 0),
    walkingTime: stations.reduce((n,s) => n + s.walk, 0)
  };
}

const px = (s) => MX + s.x/100 * (W-2*MX);
const py = (s) => MY + s.y/100 * (H-2*MY);

/** Connector clipped to each station footprint. Return curves when direct route overlaps. */
export function connector(edge) {
  const x1=px(edge.from), y1=py(edge.from), x2=px(edge.to), y2=py(edge.to);
  const dx=x2-x1, dy=y2-y1, d=Math.hypot(dx,dy);
  if (d < 1) return null;
  // Intersection with the footprint's rectangle expanded by a little clearance.
  const clip = Math.min(d*.38, (dx ? 64/Math.abs(dx/d) : Infinity), (dy ? 33/Math.abs(dy/d) : Infinity));
  const ux=dx/d, uy=dy/d;
  const start=[x1+ux*clip,y1+uy*clip], end=[x2-ux*clip,y2-uy*clip];
  if (!edge.returning) return {d:'M '+start.join(' ')+' L '+end.join(' '), start, end};
  // Distinct curved return to the start; this indicates order, not a validated physical path.
  const bend=Math.min(64,d*.24);
  let cx=(x1+x2)/2 - uy*bend, cy=(y1+y2)/2 + ux*bend;
  if (cx<35||cx>W-35||cy<35||cy>H-35) {
    cx=(x1+x2)/2 + uy*bend; cy=(y1+y2)/2 - ux*bend;
  }
  return {d:'M '+start.join(' ')+' Q '+cx+' '+cy+' '+end.join(' '), start, end};
}

const css = `
.swc-wrap { --swc-bg:#132331;--swc-grid:#294658;--swc-node:#213747;--swc-node-edge:#658396;--swc-ink:#e8f1f8;--swc-muted:#b6c8d7;--swc-route:#4fd5c6;--swc-back:#9cb7ce;--swc-selection:#f5c66c; overflow:auto; width:100%; }
[data-theme="light"] .swc-wrap {--swc-bg:#f3f8fa;--swc-grid:#d1dfe6;--swc-node:#fff;--swc-node-edge:#52758a;--swc-ink:#17354a;--swc-muted:#456476;--swc-route:#007e78;--swc-back:#61798d;--swc-selection:#ad6300;}
.swc-svg {width:100%;min-width:680px;height:auto;display:block;touch-action:manipulation;background:var(--swc-bg);border:1px solid var(--swc-grid);border-radius:9px;}
.swc-svg text{font-family:inherit;fill:var(--swc-ink);font-size:13px;user-select:none;pointer-events:none;}
.swc-svg .swc-caption{fill:var(--swc-muted);font-size:11px;letter-spacing:.12em;font-weight:650;}
.swc-svg .swc-node{cursor:pointer;outline:none;}
.swc-svg .swc-box{fill:var(--swc-node);stroke:var(--swc-node-edge);stroke-width:1.5;}
.swc-svg [data-selected="true"] .swc-box,.swc-svg .swc-node:focus .swc-box{stroke:var(--swc-selection);stroke-width:3;}
.swc-svg .swc-main{font-weight:700;font-size:12px;}
.swc-svg .swc-machine{fill:var(--swc-muted);font-size:10px;}
.swc-svg .swc-route{stroke:var(--swc-route);stroke-width:3;fill:none;}
.swc-svg .swc-return{stroke:var(--swc-back);stroke-width:2;stroke-dasharray:8 5;fill:none;}
.swc-legend{display:flex;gap:8px 18px;flex-wrap:wrap;font-size:.85rem;align-items:center;margin:12px 0;}
.swc-legend span{white-space:normal;}
.swc-chip{font-weight:700;display:inline-block;min-width:1.35em;text-align:center;}
.swc-route-chip{color:#0aa79c}.swc-wip-chip{color:#bd8400}.swc-safety-chip{color:#e05256}.swc-quality-chip{color:#4387d0}
.swc-number{width:5.8rem;min-height:38px;}
.swc-board-table{min-width:760px;}
.swc-board-table th,.swc-board-table td {vertical-align:middle;}
.swc-board-table td:nth-child(2){min-width:180px;}
.swc-placement{display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;}
.swc-placement p{margin:0;}.swc-status{font-weight:600;}
@media print{
  .swc-wrap{--swc-bg:white;--swc-grid:#d3dee5;--swc-node:white;--swc-node-edge:#607b8d;--swc-ink:#1b3141;--swc-muted:#365363;--swc-route:#197d73;--swc-back:#526779;--swc-selection:#ad6300;overflow:visible;}
  .swc-svg{width:100%;min-width:0;max-height:145mm;border:1px solid #aab9c3;break-inside:avoid;}
  .swc-board-table{min-width:0!important;}
  .swc-placement,.swc-controls{display:none!important;}
}`;

function renderDiagram(model, esc, active) {
  const shorten=(s,n)=>s.length>n?s.slice(0,n-1)+'…':s;
  const paths = model.edges.map(e => {
    const c=connector(e);
    if (!c) return '';
    return '<path d="'+c.d+'" class="'+(e.returning?'swc-return':'swc-route')+'" marker-end="url(#'+(e.returning?'swc-arrow-back':'swc-arrow-flow')+')" />';
  }).join('');
  const nodes = model.stations.map(s => {
    const index = s.index-1, x=px(s), y=py(s), name=esc(shorten(s.name,18)), machine=esc(shorten(s.machine||'Work location',20));
    const status = s.name+', sequence '+s.index+', '+s.wip+' WIP, '+s.safety+' safety, '+s.quality+' quality key points';
    return `<g class="swc-node" data-chart-node="${index}" data-selected="${index===active}" role="button" tabindex="0" aria-label="${esc('Select '+status+' to move it')}" transform="translate(${x},${y})">
      <title>${esc(status)}</title>
      <rect x="-60" y="-27" width="120" height="55" rx="7" class="swc-box"/>
      <circle cx="-50" cy="-27" r="12" fill="#087d77" stroke="var(--swc-bg)" stroke-width="1.5"/>
      <text x="-50" y="-23" text-anchor="middle" style="fill:white;font-weight:700;font-size:11px">${s.index}</text>
      <text x="0" y="-5" text-anchor="middle" class="swc-main">${name}</text>
      <text x="0" y="13" text-anchor="middle" class="swc-machine">${machine}</text>
      ${s.index===1?'<text x="0" y="-39" text-anchor="middle" class="swc-caption">CYCLE START</text>':''}
      ${s.wip?'<g transform="translate(-42,38)"><circle r="10.5" fill="#eabb54" stroke="#916c23" stroke-width="1"/><text y="3.6" text-anchor="middle" style="fill:#292017;font-size:10px;font-weight:700">'+(s.wip>999?'999+':s.wip)+'</text></g>':''}
      ${s.safety?'<g transform="translate(0,38)"><path d="M 0 -11 L 11 9 L -11 9 Z" fill="#b84048"/><text y="5" text-anchor="middle" style="fill:white;font-size:12px;font-weight:700">!</text></g>':''}
      ${s.quality?'<g transform="translate(42,38)"><path d="M 0 -11 L 11 0 L 0 11 L -11 0 Z" fill="#236cb0"/><text y="4" text-anchor="middle" style="fill:white;font-size:10px;font-weight:700">Q</text></g>':''}
    </g>`;
  }).join('');
  return `<svg class="swc-svg" data-chart-board viewBox="0 0 ${W} ${H}" aria-label="Editable top-down standardized work route diagram">
  <title>Standardized work chart</title>
  <desc>Numbered work elements in the shared work sequence. Arrows connect each element, and a dashed arrow marks the return to cycle start. Select a location, then click on the sketch to place it, or use the coordinate inputs below.</desc>
  <defs>
    <pattern id="swc-grid" width="25" height="25" patternUnits="userSpaceOnUse"><path d="M 25 0 L 0 0 0 25" fill="none" stroke="var(--swc-grid)" stroke-width=".7"/></pattern>
    <marker id="swc-arrow-flow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M 0 0 L 10 5 L 0 10 Z" fill="var(--swc-route)"/></marker>
    <marker id="swc-arrow-back" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M 0 0 L 10 5 L 0 10 Z" fill="var(--swc-back)"/></marker>
  </defs>
  <rect x="0" y="0" width="${W}" height="${H}" fill="var(--swc-bg)"/>
  <rect width="${W}" height="${H}" fill="url(#swc-grid)"/>
  <rect x="24" y="24" width="${W-48}" height="${H-48}" fill="none" stroke="var(--swc-grid)" stroke-width="2" stroke-dasharray="5 6" rx="10"/>
  <text x="42" y="18" class="swc-caption">CELL LAYOUT · NOT TO SCALE</text>
  <text x="${W-42}" y="18" class="swc-caption" text-anchor="end">WORK SEQUENCE →</text>
  ${paths}${nodes}
  ${!model.stations.length?'<text x="470" y="265" text-anchor="middle">Add a work element below to begin your layout.</text>':''}
  <text x="42" y="${H-14}" class="swc-caption">Illustrative route · confirm actual clearances, movement and safe access on site</text>
  </svg>`;
}

let selectedId = null;
export function render(root, ctx) {
  const state=ctx.state, model=chartModel(state), esc=ctx.escape;
  const idx=model.stations.findIndex(s=>s.id===selectedId);
  const active=idx<0?null:idx;
  const activeStation=active===null ? null : model.stations[active];
  const diff=model.targetWip===null?null:model.positionedWip-model.targetWip;
  const wipText=diff===null?'Set a target to reconcile':diff===0?'Matches project target':diff>0?diff+' above project target':(-diff)+' below project target';
  const table = model.stations.map((s,i)=>{
    return `<tr>
      <th scope="row"><button type="button" class="sw-btn" data-chart-select="${i}" aria-label="Select location ${s.index}">${s.index}</button></th>
      <td><strong>${esc(s.name)}</strong><br><small>${esc(s.machine || 'No machine specified')}</small></td>
      <td><input class="swc-number" data-chart-index="${i}" data-chart-field="x" type="number" step="0.1" min="0" max="100" value="${s.x}" aria-label="Step ${s.index} horizontal position"></td>
      <td><input class="swc-number" data-chart-index="${i}" data-chart-field="y" type="number" step="0.1" min="0" max="100" value="${s.y}" aria-label="Step ${s.index} vertical position"></td>
      <td><input class="swc-number" data-chart-index="${i}" data-chart-field="wip" type="number" step="1" min="0" value="${s.wip}" aria-label="Step ${s.index} standard WIP pieces"></td>
      <td>${s.safety?'<span class="swc-safety-chip">▲</span> '+s.safety:'—'}</td>
      <td>${s.quality?'<span class="swc-quality-chip">◆</span> '+s.quality:'—'}</td>
      <td>${fmt(s.walk)} s</td></tr>`;
  }).join('');
  root.innerHTML = `<style>${css}</style>
    <section class="sw-card" aria-labelledby="sw-chart-title">
    <div><small>FORM 3 / STANDARDIZED WORK CHART</small><h2 id="sw-chart-title">Make the work sequence visible</h2>
    <p>Position work elements from the shared sequence on the cell sketch. Show the operator’s route, standard WIP and important safety and quality checks at their actual point of use.</p></div>
    <div class="sw-kpis">
      <div class="sw-kpi"><small>TAKT TIME</small><strong>${model.takt===null?'—':fmt(model.takt)+' s'}</strong><span>Demand-paced target</span></div>
      <div class="sw-kpi"><small>WORK ELEMENTS</small><strong>${model.stations.length}</strong><span>Ordered shared steps</span></div>
      <div class="sw-kpi"><small>STANDARD WIP POSITIONED</small><strong>${model.positionedWip}${model.targetWip===null?'':' / '+model.targetWip}</strong><span>${esc(wipText)}</span></div>
      <div class="sw-kpi"><small>WALKING TIME</small><strong>${fmt(model.walkingTime)} s</strong><span>From measured walk inputs</span></div>
    </div>
    <div class="swc-placement"><p class="swc-status" data-chart-status role="status" aria-live="polite">${activeStation?'Selected '+activeStation.index+': '+esc(activeStation.name)+'. Click any blank spot to place it.':'Select a numbered station, then click a blank spot to reposition it.'}</p>
      <button class="sw-btn" data-chart-deselect type="button">Clear selection</button></div>
    <div class="swc-wrap" tabindex="0" aria-label="Scrollable work layout">${renderDiagram(model,esc,active)}</div>
    <div class="swc-legend" aria-label="Work chart legend">
      <span><b class="swc-chip swc-route-chip">→</b> Operator sequence</span><span><b class="swc-chip">⇢</b> Return to start</span><span><b class="swc-chip swc-wip-chip">●</b> Standard WIP quantity</span>
      <span><b class="swc-chip swc-safety-chip">▲</b> Safety point</span><span><b class="swc-chip swc-quality-chip">◆</b> Quality point</span>
    </div>
    <p class="sw-note">Geometry is a sketch: X/Y are normalized layout positions (0–100), not coordinates in metres. Walking time is the sum of entered observations, not inferred from drawing length.</p>
    </section>
    <section class="sw-card" aria-labelledby="sw-chart-data-title">
      <h3 id="sw-chart-data-title">Layout coordinates &amp; standard WIP</h3>
      <p>Set X/Y directly using keyboard input as an alternative to clicking the diagram. Safety and quality points are shared with Form 4; change the instruction key points there. Edit sequence names and order in the shared work elements.</p>
      <div class="sw-table-wrap"><table class="sw-table swc-board-table"><thead><tr><th scope="col">Step</th><th scope="col">Work location</th><th scope="col">X (0–100)</th><th scope="col">Y (0–100)</th><th scope="col">WIP (pieces)</th><th scope="col">Safety points</th><th scope="col">Quality points</th><th scope="col">Walk time</th></tr></thead><tbody>${table||'<tr><td colspan="8">No work elements yet.</td></tr>'}</tbody></table></div>
      <div class="sw-row-actions swc-controls"><button type="button" class="sw-btn" data-chart-add>Add work element</button></div>
      <div class="sw-note"><strong>Layout review</strong><ul>${model.warnings.length?model.warnings.map(x=>'<li>'+esc(x)+'</li>').join(''):'<li>Positioned WIP reconciles to the stated target and the displayed work locations are separated.</li>'}
      <li>${model.safetyCount} safety key point${model.safetyCount===1?'':'s'} and ${model.qualityCount} quality key point${model.qualityCount===1?'':'s'} are documented across the sequence. Check site requirements and validate the route with operators.</li></ul></div>
    </section>
    <details class="sw-card"><summary><strong>Helper Guide: how to use the work chart</strong></summary>
      <ol><li>Review capacity first in Form 1. Define a sequence in Form 2 that can achieve takt safely.</li><li>Click a numbered work location and place it on the top-down map. Use arrow keys in the numeric coordinate fields to make precise adjustments.</li><li>Observe travel and waiting at the real work area; enter walking seconds in Form 2. Point-to-point lines only show the sequence and do not determine clearances or actual walking distance.</li><li>Set the minimum standard WIP needed to repeat the work sequence. Assign specific pieces to stations; reconcile those quantities to the shared target. Avoid treating standard WIP as a buffer target or assuming zero pieces is always possible.</li><li>Document the critical safety and quality key points with reasons in Form 4. Return here to check the marked locations. Confirm guarding, safe access, traffic separation and local worksite procedures before any real implementation.</li><li>Use the shared workbook export or print/PDF controls to retain the coordinates, sequence, WIP and key points. Review the drawing with operators when the method changes.</li></ol>
    </details>`;
  const select=(i)=>{
    const station=model.stations[i];
    selectedId=station?station.id:null;
    root.querySelectorAll('[data-chart-node]').forEach(n=>{
      const isSelected=!!station&&Number(n.dataset.chartNode)===i;
      n.dataset.selected=String(isSelected);
    });
    const status=root.querySelector('[data-chart-status]');
    status.textContent=station?'Selected '+station.index+': '+station.name+'. Click any blank spot to place it.':'Select a numbered station, then click a blank spot to reposition it.';
  };
  root.querySelectorAll('[data-chart-node]').forEach(el=>{
    const choose=(e)=>{e.stopPropagation();select(Number(el.dataset.chartNode));};
    el.addEventListener('click',choose);
    el.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();choose(e);}});
  });
  root.querySelectorAll('[data-chart-select]').forEach(el=>el.addEventListener('click',()=>select(Number(el.dataset.chartSelect))));
  root.querySelector('[data-chart-deselect]').addEventListener('click',()=>select(-1));
  const svg=root.querySelector('[data-chart-board]');
  svg.addEventListener('click',e=>{
    if(e.target.closest('[data-chart-node]'))return;
    const i=model.stations.findIndex(s=>s.id===selectedId);
    if(i<0)return;
    const screen=svg.getScreenCTM();
    if(!screen)return;
    const p=svg.createSVGPoint();p.x=e.clientX;p.y=e.clientY;
    const local=p.matrixTransform(screen.inverse());
    const x=normalizeCoordinate((local.x-MX)*100/(W-2*MX)), y=normalizeCoordinate((local.y-MY)*100/(H-2*MY));
    ctx.update(st=>{st.rows[i].x=x;st.rows[i].y=y;});
  });
  root.querySelectorAll('[data-chart-field]').forEach(el=>el.addEventListener('change',()=>{
    const i=Number(el.dataset.chartIndex), field=el.dataset.chartField;
    const value=field==='wip'?amount(el.value):normalizeCoordinate(el.value,model.stations[i][field]);
    ctx.update(st=>{st.rows[i][field]=value;});
  }));
  root.querySelector('[data-chart-add]').addEventListener('click',()=>ctx.addRow());
}

export function sheet(state) {
  const model=chartModel(state),m=state.meta||{};
  return [
    ['FORM 3 – STANDARDIZED WORK CHART'],
    ['Process',m.process||'', 'Product',m.product||'', 'Part',m.part||''],
    ['Area / line',m.area||'', 'Revision',m.revision||'', 'Date',m.date||''],
    ['Prepared',m.prepared||'', 'Approved',m.approved||''],
    ['Takt (seconds)',model.takt??'', 'Standard WIP target',model.targetWip??'', 'Positioned WIP',model.positionedWip],
    ['Coordinates in a 0–100 schematic layout, not measured distances. Return from last element to first.'],
    ['Step','Work element','Machine / station','X (0–100)','Y (0–100)','Standard WIP (pieces)','Safety key points','Quality key points','Walking (seconds)','Next step'],
    ...model.stations.map((s,i)=>[s.index,s.name,s.machine,s.x,s.y,s.wip,s.safety,s.quality,s.walk,i===model.stations.length-1?'Return to 1':i+2]),
    ['Total','','','','',model.positionedWip,model.safetyCount,model.qualityCount,model.walkingTime,'']
  ];
}
