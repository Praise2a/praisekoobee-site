# Enterprise extension — optional advanced simulator releases
2026-12-27, integrated after the verified QA release.

| Area | Implemented training behavior |
| --- | --- |
| Multi-line manufacturing | Recommission up to two independent ERW lines per plant, with separate staffed crews, pace, product assignment, shared strip reservation, wear, PM and faults. All three lines share the same customer orders, physical genealogy, inspection, finishing and dispatch ledger. Recommissioning is actual modeled capital expenditure, and line-hours aggregate into plant OEE. |
| Advanced metallurgy | Assay known fictional heat IDs using the common modeled grade envelope, retain nonconforming material in quarantine, authorize paid process assurance and record exact batch exposure. No untracked opening material or genuine mill certificate is invented. |
| Logistics | Schedule customer convoy appointments, reserve loading dock hours, respect actual whole-order readiness and operational holds, and recognize freight and invoices only on dispatch. |
| Corporate strategy | Authorize funded utility projects, retain commissioning lead times and observe actual metered savings; compete for exclusive regional tenders and fulfil named orders in the same production ledger. |
| 3D facility | Detailed exterior machinery/fixtures, coil saddles and racks, crane carriage and hoist, interior sample stations, guarded work spaces, job-linked crew poses and camera refresh. Core SCADA and rendered main ERW interior represent Line A; B/C have their own line portfolio controls and closed records. |
| Final QA | Existing regression suite, feature-specific browser tests, combined enterprise stress and long campaign archive/restore. |

## Run the integrated operational stress test
`ENTERPRISE_SHIFTS=750 node tests/enterprise-extension.test.mjs`

All five new areas plus existing managed flow, quality, finishing, credit, supplier contracts, weather, disruption, interlocks, HSE, predictive and auxiliary equipment, and treasury are exercised in the same campaign. The test validates lineage, plant and consolidated accounts, actual dock capacity, line hours and denied shared restrictions. An extended full-year run passed 750 paired shifts with 677 simultaneous three-line plant-shifts, 133,126.6 t additional-line gross, 214,120 t assayed material, 44 quarantined heat dispositions, 563 actual convoys, $561,085 actual dispatch freight and reconciled accounts. One funded expansion and realized utility savings also posted; additional independent strategy tests verified recurring market tenders and both funded project classes.

All numbers, operating decisions, line costs, material specifications and industrial controls are fictional training parameters. No real certification, financial transaction, industrial procedure or safety authorization is implied. Existing campaigns retain their default single-line behavior and all previously recorded history; opt-in modes can be used independently. The Engineering Lab URL migration remains excluded.
