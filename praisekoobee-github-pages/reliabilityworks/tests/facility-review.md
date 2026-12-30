# ReliabilityWorks physical environment acceptance review

## Method and limits

This review responds to the independent review (sections 3 and 5, priority 7). The browser test `facility-review-browser.py` traverses all 33 areas, the 14 teaching models (5 inspection points each), both assembled and exploded state, operating controls, canvas scene state, and expanded/return controls at 1024, 390 and 320 px. Two Chromium configurations cover WebGL2 (software rendering) and a no-WebGL fallback. Optional contact sheets record the actual rendered scenes; these support visual inspection but do not establish engineering certification. The practical browser regression exercises actual CMMS, receipt/dispatch, and utilities; the logistics unit regression verifies ring geometry, spacing, gate proximity and non-mutating projection.

All geometry is a schematic teaching representation, not photorealistic OEM CAD. The campus and production line are visual projections of campaign records, not a collision physics, CAD or physical maintenance execution system. Inspection and alert models are synthetic training signals, not calibrated field instruments. A manual review of operating procedures by qualified engineers remains necessary before professional instruction.

## Model-by-model review

| Model | Visual/functional review & correction |
|---|---|
| Electric motor | Finned shell, shaft/rotor, coupling, terminal gasket and labeled inspection points |
| Gearbox | Two rotating gears, output bearing/seal/coupling; inspect both complete and cutaway |
| Centrifugal pump | Impeller/volute and suction/discharge; selected part glow and point marker |
| Air compressor | Distinct twin rotating compressor elements, enclosure, discharge connection; no longer simple motor duplicate |
| Hydraulic cylinder | Linear piston/rod, guides, seal and clevis; operation guarded while exploded |
| Hydraulic power unit | Reservoir, motor/drive, plumbing and pressure point; rotation added |
| Conveyor | Two pulley locations, belt surface, moving drums; operation added |
| Centrifugal fan | Wider fan housing, discharge duct, intake guard; distinguishes blower from pump |
| Rolling mill stand | Two operating rolls, chock points, spindle and position marker |
| Heat exchanger | Stationary tube bundle and shell, support, pipe connection and gasket; motion control intentionally unavailable (static teaching assembly) |
| Transformer | Windings and core, cooling fan motion, terminal bushing and tank gasket |
| Pneumatic system | Piston/rod, guide/seal, air tubing and valve block; differs from hydraulic |
| CNC machine | Enclosure, spindle and tool movement, position sensor and tool holder |
| Industrial robot | Base and articulated arm demo, joint bearing, end-tool representation; rotation added |

For every row: assert exact model selection heading, all 5 inspection-location selections, instrument recommendation, reference-reading guard, cutaway/restore. For moving equipment: operation toggle test. A persistent practical cannot demonstrate operation while a virtual component remains removed; real approval and execution remain within CMMS.

## Department-by-department review

| Area | Distinguishing visual evidence / refinement |
|---|---|
| Raw material receiving | Ground-level coil cradles, incoming coil layer and forklift; replaced elevated coil shelving |
| Slitting line | Cutting disks and separate slit strips |
| Coil preparation | Straightening rollers, operator panel |
| Forming section | Forming roll stack and guide rolls |
| Welding section | HF weld unit, seam point, control equipment |
| Sizing section | Sizing roll pairs and panel |
| Cutting section | Saw and guards, outfeed rollers |
| Finishing section | Hooded inspection/finishing stations |
| Testing section | Long test tube and end fixtures |
| Packaging section | Bundle racks, strapping area and bundle staging |
| Material handling | Roller transfer, overhead hoist and forklift |
| Finished goods warehouse | Pipe bundle storage on elevated rack shelves (fixed stacked-at-floor rendering) |
| Electrical distribution | Switchgear cabinet banks and circuit fittings |
| Compressed air | Horizontal receivers and compressor assemblies |
| Water treatment | Tanks, process pipes and settling compartment |
| Cooling systems | Heat-rejection towers and transfer pipes |
| Hydraulic systems | Hydraulic units, valves, reservoirs and gauges |
| Ventilation | Wall fan housings and ductwork |
| Emergency power | Separate standby generator cases, exhaust, panel |
| Fire protection | Red water tanks and fire pump arrangement |
| Buildings | Door/structural fabric representation |
| Mechanical workshop | Lathe and service bench |
| Electrical workshop | Motor bench and test equipment |
| Instrumentation workshop | Calibration gauges and bench |
| Lubrication room | Lubricant drums and desk |
| Spare parts warehouse | Rack stock and receiving |
| Tool crib | Tool silhouette control racks |
| Maintenance planning office | Schedule board, desks and seats |
| Reliability engineering office | Trend board and desks |
| Maintenance control room | Display console and coordination desks |
| Contractor staging area | Laydown crates and contractor station |
| Safety and permit office | Permit station and safety storage |
| Training center | Classroom seating and teaching station |

Every area is selectable by name from the facility map, with an area-matched heading and scene selector; fallback opens an accessible readable plan. Production and utility views show linked campaign status where modeled; illustrative offices do not claim fabricated work records. Labels moved above structural beams to avoid obscuring area names.

## Industrial animation review

- Existing live ledger-derived receiving, dispatch, and material transfers remain read-only. Ring trucks use fixed one-way slots, half a ring apart, and the gate opens only near a moving truck. Unit test samples 5,000+ route points and checks minimum separation and closed empty gate.
- Walking operators now have articulated legs, boots, sleeves, safety vests, hard hats, and glasses. Walking and paused positions follow local visual clock, avoiding wall-clock jumps when pausing.
- Production roll material animation stops while the campaign is paused or line is blocked; line vehicle positions remain tied to the visual clock. Dedicated walk lane separated from forklift lane.
- Actual work-order and utility record status remains visible. The practical's simulated probe and removal tray remain teaching-only.
- Reference operation cannot play on exploded assemblies, removed virtual parts, or static exchanger. Context-appropriate controls are available for keyboard and fallback.
- Dynamic geometry and text textures from prior model/department views are released during replacement, and the renderer is resized only on actual dimension change.

## Reproduction

From the site checkout, serve the existing GitHub Pages directory using an HTTP server. Run:

```sh
node reliabilityworks/tests/facility-logistics.mjs
CHROMIUM=/path/to/chromium python reliabilityworks/tests/facility-review-browser.py http://127.0.0.1:PORT/reliabilityworks/
CHROMIUM=/path/to/chromium python reliabilityworks/tests/facility-practical-browser.py http://127.0.0.1:PORT/reliabilityworks/
CHROMIUM=/path/to/chromium python reliabilityworks/tests/facility_browser.py http://127.0.0.1:PORT/reliabilityworks/
```

Set `FACILITY_REVIEW_PREVIEW` to an existing output directory to export both WebGL contact sheets.
