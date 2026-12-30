# Facility state acceptance register — 18 items

Scope: the second independent review's industrial equipment and environment section. The earlier `facility-review.md` enumerates every model/area, including the 14 reference models and 33 departmental areas, and the model-by-model 70 inspection locations. This register extends that review to actual campaign-linked visuals and motion. All physical visuals are simulated instructional cues, not measurements or authorizations. A static screenshot alone is not a functional pass.

| Review item | Evidence and correction | Limits |
|---|---|---|
| Individual equipment realism | Each of 14 assemblies has separately selectable modeled geometry. Existing 33 department visuals include dedicated mechanical, instrument, electrical, production and utility props. Browser traversal covers all. | Schematic, not photorealistic or OEM-specific digital twins. |
| Mechanical component accuracy | Five selected components per model map to bearing/guide, drive/working interface, sensor, seal, coupling; different outer casing/drive geometry and teaching descriptions. | Generic conceptual geometry; not dimensions, materials, tolerances, certified component or real OEM manual. |
| Equipment rotation and inspection | Keyboard/drag orbit, zoom, dedicated rotate/reset, component selector and canvas point selection. Browser covers all part buttons, responsive expand/return. | Non-WebGL fallback uses readable component plan, no 3D rotation. |
| Exploded assembly views | Cutaway and isolated tray; assembly/operation mutually exclusive, practice must conceptually reassemble. | Conceptual placement and separation; not real physical disassembly procedure. |
| Internal equipment operation | Rotating and reciprocating demo for suitable reference assemblies; motion disabled for static exchanger/open assembly. New test compares actual rendered pixels over time. | Teaching animation, not speed/force or fluid simulation. |
| Maintenance technicians | PPE-clad walking staff; actual WO-dependent maintenance personnel, workshop craft labels use assigned technician trade. | Illustrative representation, not person-by-person tracking. |
| Forklifts and cranes | Dedicated lane, carrying fork bundle, moving crane hook/cable and coil load only during available running production. Campus receiving/dispatch/maintenance fork routes use actual order records. | Visual presentation, not real lifting plan, collision physics or materials transactions. |
| Material transportation | One-way ring, distinct truck slots, queue/dock staging, gate only near moving record. Test logistics route samples and real purchase/receipt/dispatch. | Visual animation; records represent completed or due movements, not GPS or exact road queue simulation. |
| Visible deterioration | Wear tint varies with actual maximum component wear; status panel and degraded cue. Browser default campaign has seeded degraded bearing. | Wear tint maps simulator scalar, not validated corrosion morphology. |
| Equipment breakdown animations | Actual instructor-injected simulated failure → persistent failed state, red flashing lamp, explicit STOPPED sign and stationary material/rolls. Browser asserts sign count and differing rendered image on actual fault. No-demand, changeover, calendar, utility and shutdown holds stop production motion too. | No fabricated smoke, sparks, fire, harm or specific physical failure mechanics. |
| Maintenance execution animations | Authorized/started WO → animated work team and barrier; awaiting verification → different marker and lamp; closed work removes team. Baseline workflow exercise. | Does not perform work, set permits or bypass authorization; exact task motion representative only. |
| Oil leakage and vibration effects | Oil puddle/drop size linked to seal-wear threshold; vibration motion linked to bearing/coupling wear, ceases during failure/work/hold. Projection test exercises independent low/high wear and failed cases. | Synthetic severity cues, not actual leak rate, fluid quantity or measured displacement; not definitive diagnosis. |
| Industrial sound effects | Opt-in native Web Audio generated motor, alarm, truck, intermittent handling and work tones, filtered weather noise; same read-only state projection in WebGL and fallback. Gain schedule verified by native AudioParam calls, mute and actual fault. No music or simulated human conversation claimed. | Synthetic tones rather than recorded location audio; device speaker/actual audibility and browser policy may vary. |
| Weather and lighting | Weather label and visible outdoor particles (rain/snow/severe-weather event) distinct from indoor state, yard and building light props emit at night. | Deterministic training weather and simple illumination; not geographic forecast, weather fluid dynamics or photometric modeling. |
| Day and night operations | Actual campaign clock drives shift label, ambient color, night light emission; browser advances 16 h from day to night and compares rendered pixels. Theme choice independent of scene time. | Simulated plant local shift; no actual astronomical model. |
| Utilities and infrastructure | Utility modeled health/status lamp, failed/offline status, actual utility-job personnel and line stop. Test actual utility interruption in previous practical regression. | Representative facility fixtures and state, no electrical/hydraulic network solution. |
| Physical maintenance workshops | Distinct lathe, motor bench and calibration bench, actual assigned craft-work record marker. | Workshop props not individual machine shop work instructions. |
| Warehouse operations | Warehouse rack occupancy bands tied to actual available finished tonnes and spare units, actual ledger totals and dispatch staging. No stock mutation by rendering. Browser checks against actual inventory and prior receipt/dispatch scenario. | Display bands are not individual count of physical bundles or inventory location-level digital twin. |

## Verification procedure

Run the following against the existing app served via HTTP. The browser tests run actual Chromium WebGL2 via SwiftShader, plus explicit WebGL-disabled fallback. The latest state browser test also checks dark/light theme, mobile expand & return, native Web Audio calls, actual instructor fault, warehouse data, day/night and moving-frame comparison. Previous tests cover all areas/models, practical CMMS request, simulated permit/authorization and verification, purchase, stock receipt, dispatch and utility fault.

```sh
node tests/facility-state.mjs
node tests/facility-logistics.mjs
python tests/facility-state-browser.py http://127.0.0.1:PORT/reliabilityworks/
python tests/facility-practical-browser.py http://127.0.0.1:PORT/reliabilityworks/
python tests/facility_browser.py http://127.0.0.1:PORT/reliabilityworks/
python tests/facility-review-browser.py http://127.0.0.1:PORT/reliabilityworks/
```

Interpret results as functional acceptance of a training representation only; independent engineering validation and realistic calibrated instrument models remain separate work.
