/*
 * Form 1 — Process Capacity Sheet.
 * Shared rows represent one produced part passing each operation once.
 * All time inputs are seconds, except net shift minutes.
 */
const text = value => String(value ?? '').trim();
const number = value => value === '' || value == null ? 0 : Number(value);
const finitePositive = n => Number.isFinite(n) && n > 0;
const finiteNonnegative = n => Number.isFinite(n) && n >= 0;
const wholeFloor = n => Number.isFinite(n) ? Math.floor(n + Math.min(1e-8, Math.abs(n) * Number.EPSILON * 4)) : null;
const format = n => n == null || !Number.isFinite(n) ? '—' : n.toLocaleString('en-CA', {maximumFractionDigits: 2});
const inputNumber = (value, fallback = '') => finiteNonnegative(number(value)) && value != null ? value : fallback;

function isActive(row) {
  return !!(text(row.name) || text(row.machine) ||
    ['manual', 'auto', 'change'].some(k => row[k] !== '' && row[k] != null && number(row[k]) !== 0));
}

/** Deterministic model; no application state mutations. */
export function calculateCapacity(state) {
  const meta = state?.meta || {};
  const shiftMinutes = number(meta.shiftMinutes), partsPerUnit = number(meta.partsPerUnit);
  const demand = number(meta.demand);
  const availableSeconds = finitePositive(shiftMinutes) && finitePositive(shiftMinutes * 60) ? shiftMinutes * 60 : null;
  const validParts = Number.isSafeInteger(partsPerUnit) && partsPerUnit > 0;
  const validDemand = Number.isSafeInteger(demand) && demand >= 0;
  const rows = (state?.rows || []).map((row, index) => {
    const active = isActive(row);
    const manual = number(row.manual), auto = number(row.auto);
    const lot = number(row.lot), change = number(row.change);
    let error = '';
    if (active) {
      if (!finiteNonnegative(manual) || !finiteNonnegative(auto)) error = 'Manual and automatic times must be finite and nonnegative.';
      else if (!finitePositive(manual + auto)) error = 'Enter a positive processing time.';
      else if (!Number.isSafeInteger(lot) || lot < 0 || !finiteNonnegative(change)) error = 'Tool-change lot must be a nonnegative whole count; change time must be nonnegative.';
      else if (change > 0 && lot === 0) error = 'Enter parts per tool change when change time is positive.';
    }
    const completion = active && !error ? manual + auto : null;
    const allowance = completion != null ? (change > 0 ? change / lot : 0) : null;
    const effective = completion != null ? completion + allowance : null;
    if (effective != null && !finitePositive(effective)) error = 'Effective processing time is outside the supported range.';
    const machine = text(row.machine);
    return {
      id: row.id, index, active, name: text(row.name) || ('Step ' + (index + 1)), machine,
      resourceKey: machine ? 'machine:' + machine.toLowerCase() : 'operation:' + index,
      manual, auto, lot, change, error,
      completion: error ? null : completion, allowance: error ? null : allowance,
      effective: error ? null : effective,
      capacityParts: !error && effective != null && availableSeconds != null ? wholeFloor(availableSeconds / effective) : null,
    };
  });
  // Repeated machine IDs are one resource, not independent parallel machines.
  // Each visit uses the machine for its full completion time + setup allowance.
  const resourcesByKey = new Map();
  for (const row of rows.filter(row => row.active)) {
    if (!resourcesByKey.has(row.resourceKey)) resourcesByKey.set(row.resourceKey, {
      key: row.resourceKey, machine: row.machine, steps: [], secondsPerPart: 0, valid: true
    });
    const resource = resourcesByKey.get(row.resourceKey);
    resource.steps.push(row);
    if (row.error) resource.valid = false;
    else resource.secondsPerPart += row.effective;
  }
  const resources = [...resourcesByKey.values()].map(resource => {
    const valid = resource.valid && finitePositive(resource.secondsPerPart);
    const partCapacity = valid && availableSeconds != null ? wholeFloor(availableSeconds / resource.secondsPerPart) : null;
    const unitCapacity = partCapacity != null && validParts ? wholeFloor(partCapacity / partsPerUnit) : null;
    return {
      ...resource, valid,
      label: resource.steps.length > 1 ? (resource.machine || 'Shared machine') + ' · ' + resource.steps.map(s => s.name).join(' + ') : resource.steps[0].name,
      secondsPerPart: valid ? resource.secondsPerPart : null,
      partCapacity, unitCapacity
    };
  });
  const allValid = resources.length > 0 && availableSeconds != null && validParts && resources.every(r => r.valid && r.unitCapacity != null);
  const lineCapacity = allValid ? Math.min(...resources.map(r => r.unitCapacity)) : null;
  const bottlenecks = lineCapacity != null ? resources.filter(r => r.unitCapacity === lineCapacity) : [];
  const highestCapacity = allValid ? Math.max(...resources.map(r => r.unitCapacity)) : null;
  const highest = highestCapacity != null ? resources.filter(r => r.unitCapacity === highestCapacity) : [];
  const manualPerPart = rows.filter(r => r.active).every(r => finiteNonnegative(r.manual)) ?
    rows.filter(r => r.active).reduce((sum, r) => sum + r.manual, 0) : null;
  return {
    rows, resources, availableSeconds, shiftMinutes, partsPerUnit, validParts, demand, validDemand,
    lineCapacity, highestCapacity, bottlenecks, highest, manualPerPart,
    activeRows: rows.filter(r => r.active).length,
    gap: lineCapacity != null && validDemand && demand > 0 ? lineCapacity - demand : null
  };
}

export const calculate = calculateCapacity;

const safeText = (ctx, value) => ctx.escape(String(value ?? ''));
const kpi = (label, value, sub = '') => `<div class="sw-kpi"><span>${label}</span><strong>${value}</strong><small>${sub}</small></div>`;

export function render(root, ctx) {
  const {meta, rows} = ctx.state;
  const result = calculateCapacity(ctx.state);
  const e = value => safeText(ctx, value);
  const marker = new Set(result.bottlenecks.map(r => r.key));
  const names = result.bottlenecks.map(r => r.label).join('; ');
  const highestNames = result.highest.map(r => r.label).join('; ');
  const maxCapacity = Math.max(1, ...result.resources.map(r => r.partCapacity ?? 0));
  const warnings = [];
  if (result.availableSeconds == null) warnings.push('Set a positive net available shift time.');
  if (!result.validParts) warnings.push('Set parts per finished unit to a positive whole number.');
  if (!result.validDemand) warnings.push('Set the demand to a nonnegative whole number of finished units per shift.');
  if (!result.activeRows) warnings.push('Enter the first process step and its manual and automatic processing times.');
  for (const r of result.rows) if (r.error) warnings.push('Step ' + (r.index + 1) + ' (' + r.name + '): ' + r.error);

  const body = result.rows.map(r => {
    const row = rows[r.index];
    const field = (key, label, options = {}) =>
      `<input class="sw-field" data-cap-row="${e(row.id)}" data-cap-key="${key}" aria-label="Step ${r.index + 1} ${label}" type="${options.numeric ? 'number' : 'text'}" ${options.numeric ? 'min="0" step="' + (options.integer ? '1' : 'any') + '" inputmode="decimal"' : ''} value="${e(options.numeric ? inputNumber(row[key]) : row[key])}" placeholder="${e(options.placeholder ?? '')}">`;
    return `<tr ${marker.has(r.resourceKey) ? 'style="background:color-mix(in srgb,#d97706 10%,transparent)"' : ''}>
      <th scope="row">${r.index + 1}</th><td>${field('name', 'operation name', {placeholder: 'e.g. Cut'})}</td><td>${field('machine', 'machine or resource ID', {placeholder: 'e.g. C100'})}</td>
      <td>${field('manual','manual time seconds',{numeric:true,placeholder:'s'})}</td><td>${field('auto','automatic time seconds',{numeric:true,placeholder:'s'})}</td>
      <td><output>${format(r.completion)}</output></td><td>${field('lot','parts per tool change',{numeric:true,integer:true,placeholder:'parts'})}</td><td>${field('change','tool change time seconds',{numeric:true,placeholder:'s'})}</td>
      <td><output>${format(r.effective)}</output></td><td><strong>${format(r.capacityParts)}</strong><br><small>${marker.has(r.resourceKey) ? '⚠ Bottleneck resource' : r.error ? 'Check inputs' : r.active && result.resources.find(g => g.key === r.resourceKey)?.steps.length > 1 ? 'Shared resource' : ''}</small></td>
      <td class="sw-no-print"><button type="button" class="sw-btn" data-cap-delete="${e(row.id)}" aria-label="Remove step ${r.index + 1}">×</button></td>
    </tr>`;
  }).join('');

  const bars = result.resources.map(r => {
    const bottleneck = marker.has(r.key);
    const percent = r.partCapacity == null ? 0 : r.partCapacity / maxCapacity * 100;
    return `<div style="display:grid;grid-template-columns:minmax(0,3fr) minmax(2rem,4fr) auto;gap:.5rem;align-items:center;margin:.65rem 0">
      <span style="overflow-wrap:anywhere"><strong>${e(r.label)}</strong>${r.machine ? '<br><small>' + e(r.machine) + (r.steps.length > 1 ? ' · ' + r.steps.length + ' visits' : '') + '</small>' : ''}${bottleneck ? '<br><small>⚠ Bottleneck</small>' : ''}</span>
      <div role="meter" aria-label="${e(r.label)} capacity in parts per shift" aria-valuemin="0" aria-valuemax="${maxCapacity}" aria-valuenow="${r.partCapacity ?? 0}" aria-valuetext="${r.partCapacity == null ? 'Not available' : e(format(r.partCapacity) + ' parts per shift')}" style="height:.85rem;border:1px solid currentColor;border-radius:.3rem;overflow:hidden;opacity:.92"><span style="display:block;width:${Math.max(0,Math.min(100,percent))}%;height:100%;background:${bottleneck?'#d97706':'#0d9488'}"></span></div>
      <strong>${format(r.partCapacity)} <small>parts</small></strong>
    </div>`;
  }).join('');

  root.innerHTML = `
    <section class="sw-card" aria-labelledby="cap-heading">
      <p class="sw-note"><strong>Form 1 · Determine machine capacity</strong> · Compare processing resources before sequencing the operator in Form 2.</p>
      <h2 id="cap-heading">Process Capacity Sheet</h2>
      <p>Measure a complete machine processing cycle for each operation. Enter manual loading or processing time, automatic machine time, and any tool change requirements. Enter all times in seconds. Net shift time, parts per finished unit, and demand come from the shared project information above.</p>
      <details><summary>How to use this form</summary><ol><li>Measure each operation; use a unique machine ID for each physical resource (repeat the same ID when multiple steps share it).</li><li>Enter net available minutes after planned breaks, and record the part quantity between tool changes and duration of each change.</li><li>Read the estimated bottleneck capacity and compare it with required units per shift. Review repeated machine visits in the resource chart.</li><li>Continue to the Standardized Work Combination Table to determine manual, automatic, walking and waiting relationships. Capacity alone does not prove the operator can achieve takt.</li></ol></details>
      <div class="sw-kpis" aria-label="Process capacity summary">
        ${kpi('Bottleneck capacity', format(result.lineCapacity) + ' units', e(names || 'Enter complete process data'))}
        ${kpi('Highest capacity', format(result.highestCapacity) + ' units', e(highestNames || 'Per shift'))}
        ${kpi('Manual work content', format(result.manualPerPart) + ' s', 'Per processed part')}
        ${kpi('Process steps', format(result.activeRows), format(result.resources.length) + ' resources')}
        ${kpi('Net shift', format(result.availableSeconds) + ' s', e(format(result.availableSeconds == null ? null : result.shiftMinutes) + ' min'))}
        ${kpi('Capacity vs demand', result.gap == null ? '—' : (result.gap > 0 ? '+' : '−'.repeat(result.gap < 0 ? 1 : 0)) + format(Math.abs(result.gap)), result.gap == null ? 'Enter demand above' : result.gap < 0 ? 'Unit shortfall / shift' : result.gap > 0 ? 'Unit surplus / shift' : 'Capacity matches demand')}
      </div>
      ${warnings.length ? '<div class="sw-note" role="status"><strong>Review:</strong><ul>' + warnings.map(w => '<li>' + e(w) + '</li>').join('') + '</ul></div>' : ''}
    </section>
    <section class="sw-card" aria-labelledby="cap-table-heading">
      <h3 id="cap-table-heading">Operation detail</h3>
      <p>Completion = manual + automatic. Effective time includes an amortized tool-change allowance. The capacity column shows estimated throughput if that operation ran alone; the chart combines shared machine IDs.</p>
      <div class="sw-table-wrap" tabindex="0" role="region" aria-label="Scrollable Process Capacity Sheet">
        <table class="sw-table"><colgroup><col style="width:3%"><col style="width:16%"><col style="width:13%"><col style="width:8%"><col style="width:8%"><col style="width:9%"><col style="width:9%"><col style="width:9%"><col style="width:9%"><col style="width:11%"><col style="width:5%"></colgroup><thead><tr><th scope="col">#</th><th scope="col">Step name</th><th scope="col">Machine ID</th><th scope="col">Manual (s)</th><th scope="col">Auto (s)</th><th scope="col" style="white-space:nowrap">Completion<br>(s)</th><th scope="col">Parts / change</th><th scope="col">Change (s)</th><th scope="col">Effective<br>(s/part)</th><th scope="col">Capacity<br>(parts/shift)</th><th scope="col" class="sw-no-print" style="white-space:nowrap">Remove</th></tr></thead>
        <tbody>${body}</tbody><tfoot><tr><th colspan="3" scope="row">Total manual work per part</th><td>${format(result.manualPerPart)} s</td><td colspan="7"></td></tr></tfoot></table>
      </div>
      <div class="sw-row-actions sw-no-print"><button type="button" class="sw-btn" id="cap-add">+ Add process step</button><span>Tab through the inputs; tool change time is in seconds (5 minutes = 300 seconds).</span></div>
    </section>
    <section class="sw-card" aria-labelledby="cap-chart">
      <h3 id="cap-chart">Processing capacity per shift</h3>
      ${bars || '<p>Enter operation times to build the chart.</p>'}
      <p class="sw-note">The graph uses parts per shift for direct machine comparison. The line bottleneck and demand comparison show finished units per shift after dividing by parts per finished unit.</p>
    </section>
    <section class="sw-card" aria-labelledby="cap-formulas">
      <h3 id="cap-formulas">Formula reference and assumptions</h3>
      <dl><dt><strong>Net time</strong></dt><dd>Available seconds = net shift minutes × 60.</dd>
      <dt><strong>No tool changes</strong></dt><dd>Completion time = manual + automatic processing time. Capacity = ⌊net seconds ÷ completion time⌋.</dd>
      <dt><strong>With tool changes</strong></dt><dd>Effective time per part = completion time + tool-change seconds ÷ lot size. Parts per shift = ⌊net seconds ÷ effective time⌋.</dd>
      <dt><strong>Shared resource</strong></dt><dd>Effective time = sum of the effective times of all operations on the same machine ID. Capacity = ⌊net seconds ÷ summed effective time⌋.</dd>
      <dt><strong>Finished-unit bottleneck</strong></dt><dd>Minimum machine capacity after dividing each resource's parts per shift by the parts required per finished unit and rounding down.</dd></dl>
      <p class="sw-note">Planning estimate assumes one visit per part to each row, stable times, dedicated resource availability, no scrap or unplanned losses, and averaged tool changes rather than an exact discrete schedule. Walking, operator interference, unattended overlap and actual cycle readiness are assessed in Form 2. Validate shift losses, multi-cavity tools, parallel resources, lot boundaries and product-mix allocation against real data before committing a production plan.</p>
    </section>`;

  root.querySelector('#cap-add')?.addEventListener('click', () => ctx.addRow());
  root.querySelectorAll('[data-cap-delete]').forEach(button => button.addEventListener('click', () => ctx.removeRow(button.dataset.capDelete)));
  root.querySelectorAll('[data-cap-key]').forEach(input => input.addEventListener('change', () => {
    const {capRow: id, capKey: key} = input.dataset;
    const value = input.type === 'number' ? (input.value === '' ? 0 : input.valueAsNumber) : input.value;
    if (input.type === 'number' && (!input.checkValidity() || !Number.isFinite(value) || value < 0)) {
      input.reportValidity();
      return;
    }
    ctx.update(state => {
      const row = state.rows.find(item => String(item.id) === id);
      if (row) row[key] = value;
    });
  }));
}

/** Actual numeric values in the shared Excel export; unknowns are blank. */
export function sheet(state) {
  const m = state.meta || {};
  const r = calculateCapacity(state);
  const b = n => Number.isFinite(n) ? n : '';
  return [
    ['Form 1 – Process Capacity Sheet'],
    ['Process', m.process || '', 'Product', m.product || '', 'Part', m.part || '', 'Area/line', m.area || ''],
    ['Prepared by', m.prepared || '', 'Approved by', m.approved || '', 'Date', m.date || '', 'Revision', m.revision || ''],
    ['Net shift (min)', b(r.availableSeconds == null ? null : r.shiftMinutes), 'Net shift (s)', b(r.availableSeconds), 'Parts/finished unit', r.validParts ? r.partsPerUnit : '', 'Demand units/shift', r.validDemand ? r.demand : ''],
    ['Bottleneck units/shift', b(r.lineCapacity), 'Capacity vs demand (units/shift)', b(r.gap), 'Bottleneck resource', r.bottlenecks.map(x => x.label).join('; ')],
    [],
    ['Step', 'Operation', 'Machine ID', 'Manual (s)', 'Automatic (s)', 'Completion (s)', 'Parts/change', 'Change (s)', 'Effective (s/part)', 'Individual capacity (parts/shift)', 'Validation'],
    ...r.rows.filter(x => x.active).map(x => [x.index+1,x.name,x.machine,b(x.manual),b(x.auto),b(x.completion),b(x.lot),b(x.change),b(x.effective),b(x.capacityParts),x.error]),
    ['Total manual work (s/part)', b(r.manualPerPart)],
    [],
    ['Resource','Operation(s)','Effective time (s/part)','Parts/shift','Finished units/shift','Constraint'],
    ...r.resources.map(x => [x.machine || x.label,x.steps.map(s=>s.name).join(' + '),b(x.secondsPerPart),b(x.partCapacity),b(x.unitCapacity),r.bottlenecks.some(g=>g.key===x.key)?'Bottleneck':'']),
    [],
    ['Formula','Completion = manual + auto; effective = completion + change/lot (or no allowance); repeated IDs are summed; floor capacity; minimum finished units/shift constrains the line.'],
    ['Assumptions','Stable times, one part visit per row, averaged tool-change allowance, no unplanned losses/scrap, independent unique machines; validate operator constraints in Form 2.']
  ];
}
