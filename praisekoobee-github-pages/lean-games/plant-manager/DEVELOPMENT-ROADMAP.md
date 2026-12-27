# Plant Manager Simulator — development roadmap

This roadmap records the twelve original functional areas and the seven-release order. A release is not marked complete solely because a screen or visual representation exists. Data and decisions must share the authoritative campaign state and be verified in the browser.

| Release | Objective | Current implementation / remaining acceptance criteria |
| --- | --- | --- |
| 1. Unified simulation | One clock, persistent plant operations | Shared day/night clock, two atomic plant closes, migrated orders/stock/wear/cash/actions, dated reporting, explicit auto/manual policy. Still to connect every original management and engineering workflow to the canonical history; scalable multi-year storage needed. |
| 2. Living complex | Physical facility and role-based operations | Time-driven yard preview, representative inbound/dispatch trucks, coil crane, forklift routes, operator handover, maintenance and QA activity, cameras, day/night and weather visualization; first phase. Remaining: individual material IDs, actual loading queues, walkable departmental interactions, workforce conversations tied to decisions, interior welding/cooling and physical queue animation, weather operational effects, incident responses and interactive meeting room. |
| 3. Industrial SCADA | Shared equipment status, alarms and control | Initial integrated SCADA: 19 process/utility tags, three actual modeled asset condition histories, estimated auxiliary duty states, shift sample trends, recorded alarms and acknowledgement, station camera links, production hold and dispatch restriction connected to the campaign. Separate component failure models, independently modeled pressure/current, individual forming stands, alarm escalation and deeper permissives remain. |
| 4. Integrated labs | Common production and improvement evidence | All nine labs now have plant- and absolute-shift-scoped evidence, closed-shift CSV export, and manager-reviewed proposals recorded in the canonical campaign. MSA controls a distinct inspection restriction, DOE funds a persistent weld-trial effect, SPC/inference enable quality checks, reliability books an asset, supply chain funds express supply, Monte Carlo selects conservative pace, and RCA creates a handover investigation. Remaining: actual dimensional/gauge subgroup measurements, validated process parameter effects, reliability component data, verified RCA prevention, and dedicated empirical analysis inputs inside each specialist lab. |
| 5. ERP and CMMS | Detailed production, assets and resources | First enterprise operations phase: optional managed consigned coil POs with supplier lead times, delayed receipts, cancellation and actual stock/forecast linkage; scheduled preventive work orders with due shifts, regular/specialist resources, actual kit usage, duration, cost and completed PM/CM history; closed-shift customer production lot register. Remaining: coil/heat/batch genealogy, detailed contracts/specs/WIP, MRP material BOM, multi-line scheduling, component-level parts hierarchy, procurement lead times for spares, inspections, condition-triggered work orders and cross-plant transfers. |
| 6. Enterprise finance | Decisions become real financial consequences | Existing revenue/cost/cash, ROI, NPV and break-even. Add integrated department budgets, variance, balance sheet, payables, credit/collections, borrowing, interest, tax/depreciation assumptions, cost of poor quality and long-term capital effects. Reconcile plant and corporate statements. |
| 7. Executive career | Long-term strategy and responsibility | Existing eight positions and certificates. Add role-specific authority and spending limits, promotion interviews, appraisals, objectives, competing capex, corporate targets and multi-year career history. Ensure both plants remain synchronized. |

## Twelve-domain acceptance checklist
- **Physical facility:** warehouse, slitting, pipe mill, quality laboratory, workshop, finished yard, shipping, control room, management, utilities and security gate; location-specific decisions must affect the same materials and orders.
- **Living factory:** activities use scheduled work and modeled process quantities; visual detail alone does not define a new production event. Weather is visual only until modeled explicitly.
- **SCADA:** named equipment, data, alarms, and safe simulation-only decisions share the campaign timeline.
- **ERP:** orders, production and procurement traceability with actual lead times and WIP status.
- **CMMS:** asset/component history, parts and qualified resources; recorded failures feed reliability.
- **Safety:** incident investigation, training verification, observations, emergency accountability and effectiveness records; no real-world authorization implied.
- **Finance:** consistent cash, inventory, budgets and statement reconciliation.
- **Engineering Labs:** all nine read common history and write explicitly approved training improvements.
- **Production meetings:** production, maintenance, quality, safety, logistics, finance and HR report from the same state; actions persist and close with evidence.
- **Industrial events:** multiple concurrent events, longer disruptions, seasonality and consequences that depend on earlier decisions.
- **Clock:** 07:00/19:00 shifts, adjustable speed and stop conditions; no independent plant clock.
- **Career:** role authority, performance, investment competition and long-term management record.

## Review and deployment
Isolate each release in its own branch, retain legacy saves, test the engine and browser, and review before merging into production. Mark incomplete features accurately. The ultimate goal is one continuous simulated operating day in which activity, intervention, quality, logistics, finance and handover are linked, not seven disconnected mini-games.
