# ReliabilityWorks — financial engineering acceptance

Independent training-model verification following the remaining-work checklist, section 10 and long-duration section 13. Not GAAP/IFRS certification, field-data validation or a real financial forecast.

| Factor | Verification evidence | Result |
|---|---|---|
| Cost allocation | Actual contractor maintenance job, recruitment, consumables, tooling, freight, supplier PO and capital project; monthly ledger category sum equals campaign costs and annual total | Pass |
| Inventory valuation | Opening standard family quantity × price equals balance; actual PO prepayment clears on accepted receipt, standard valuation reconciles; material issue booked separately | Pass (standard-cost training model, not actual SKU-level FIFO) |
| Contractor expenditure | Actual contractor paid 1.6 × $42/hour; each crew member's cost recorded, contractor/overtime subsets and utility service separated; legacy mixed crew not fabricated | Pass |
| Production losses | Nominal planned line tonnes reconcile to prime tonnes plus unplanned, planned service, deliberate idle, throughput/mix and non-prime loss | Pass |
| Quality losses | Actual non-prime tonnes and positive product-specific standard conversion expense in GL | Pass |
| Annual budget transfers | $900k / $600k year-two allocations, $100k site transfer, resulting $800k / $700k, consolidated cash/equity unchanged, year-one appropriation unchanged | Pass |
| Capital expenditure | $18k lubrication capital, $8k recruitment expense, $12.5k outsourced service expense; new replacement proposal records estimate but posts no duplicate cost; execution charged by CMMS | Pass (legacy already-booked project history preserved) |
| Depreciation | 10% straight-line training assumption; one-year gross asset base × 10% reconciles to cents within asset rounding | Pass |
| NPV | Independent explicit discounted cash-flow sum, five years at 8% | Pass |
| IRR | Reinsert solved IRR into independent NPV formula; reject nonconventional streams | Pass |
| ROI | Lifetime net benefit / acquisition + installation; independent arithmetic | Pass |
| Payback | Initial capital / annual net operating savings; unrecovered within horizon shown unavailable | Pass |
| Life-cycle cost | Purchase + install + operating + maintenance + disposal − residual, independently recomputed | Pass |
| TCO | Same undiscounted ownership cost, explicitly distinguished from discounted ownership PV and equivalent annual cost | Pass |
| Replacement economics | Common-horizon keep/replace PV, immediate old asset trade-in, annual costs, terminal residuals, EAC and incremental NPV compared against independent cash flows | Pass |
| Financial reconciliation | Opening, receipts, inventory, labor, scrap, capital and transfers reconcile zero trial balance and zero balance/cash-flow differences | Pass |

## Actual engine duration evidence

`node tests/finance-acceptance.mjs` uses a live simulated contractor WO, purchase/release, project decisions, customer shipments, production and recurring spending; real `step` advances every hour. At 31 days: 12,253.73 good tonnes, 105.76 non-prime tonnes, $40,194.80 total maintenance spend, 24 shipments. At 90 days: 19,795.55 good tonnes, 282.85 non-prime tonnes, $40,594.80 spend, 24 shipments. Both periods: financial statement reconciliation, dated expenditure and JSON backup validation/restoration passed.

`node tests/review-multiyear.mjs 10 --active` advanced 87,600 actual engine hours, automatic PM enabled, monthly $1,250 additional simulated maintenance expenditure, annual appraisals and alternating budget renewals.

| Year | Approved budget | Actual maintenance spend | Serialized campaign |
|---|---:|---:|---:|
| 1 | 1,500,000 | 38,307 | 2.73 MB |
| 2 | 900,000 | 15,000 | 4.36 MB |
| 3 | 800,000 | 15,000 | 5.95 MB |
| 4 | 900,000 | 15,000 | 7.46 MB |
| 5 | 800,000 | 15,000 | 9.05 MB |
| 6 | 900,000 | 15,000 | 10.56 MB |
| 7 | 800,000 | 16,250 | 12.15 MB |
| 8 | 900,000 | 15,000 | 13.74 MB |
| 9 | 800,000 | 15,000 | 15.25 MB |
| 10 | 900,000 | 15,000 | 16.83 MB |

Every year: exact annual scorecard expenditure and allocation, PM and labor classification equality, accounting reconciliation, annual statement coverage, JSON serialize/validate and restored annual funding passed. This is an unattended long-duration case: failed lines can eventually remain stopped; nonzero annual maintenance spending does **not** establish continuous production over ten years. Sustained production and transaction workflows were independently exercised in the one-month and one-quarter case. Core migration and browser persistence have separate tests; 16.83 MB exceeds normal localStorage capacity and is evidence for the IndexedDB large-save path, not proof every browser can store that file.

## UI acceptance

`finance_acceptance_browser.py` loaded actual app at 1440×900 and 390×844, opened Finance, ran investment and keep-vs-replace calculations, approved a zero-posting replacement proposal, checked responsive document width and no page errors. Both passed.

Remaining evidence limits: modeled prices, rates, replacement economics and valuation are educational scenario assumptions; formal accounting and equipment engineering validation require field data and appropriately qualified review.
