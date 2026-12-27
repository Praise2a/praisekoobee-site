# Managed outbound logistics

Optional loading-dock and customer convoy planning builds on the canonical shared-clock order ledger, finished stock, quality holds, working capital and existing dispatch slots.

- **Activate:** choose Loading docks & truck appointments, activate, then choose one or two available docks. Each dock offers 12 modeled hours per shift, less a conservative safety-exercise restriction if applicable.
- **Book:** choose an actual released/upcoming customer order and current or future shared shift (up to 14 ahead). The model quotes illustrative 26-t trailer units, 0.5 modeled dock-hour per trailer and a fixed $180 plus $55 per trailer simulated freight. These values are fictional training assumptions, not real trailer capacities, loading times or safe transport specifications.
- One whole-order appointment can allocate consecutive trailer groups in one or both docks. The existing carrier convoy limit, workforce, safety, quality, weather and industrial restrictions still apply. An order must be completely rolled and, if managed finishing is enabled, packed at shift opening before loading; it must also pass the existing current-shift QA release.
- Appointments without available material, docks or convoy slots defer into subsequent shared shifts at no charge. Duplicate bookings are rejected. Opening eligible orders without a due appointment remain in finished stock. An order reassigned to another plant invalidates the prior plant's appointment without moving any finished inventory or charging freight.
- Close the shift to post actual dispatched quantity, customer invoice, dispatch genealogy and contract freight once. Actual customer convoy charges replace the standard extra carrier slot charge; original inbound and separate interplant transfer fees remain unchanged. Dock movements are planning evidence, not individually invoiced loads. No extra tonnage is created.
- The yard timeline follows the planned docking windows and depicts a representative truck per active convoy; individual truck entities do not claim to be actual physical fleet assets. Finished-yard inventory falls once all planned trailer windows for the complete order have ended; actual sales and inventory post only at shift close.
- Past campaign saves and the standard dispatch behavior are unchanged unless activated. Cancel pending reservations before deactivation. Portable backup validates the new appointment register and exact model quotes.

Validation:

`node tests/truck-scheduling.test.mjs` tests booking capacity, future reservation, holds, role authority, cancellation, actual dispatch/invoice/freight, transfer invalidation, visual windows and 750 paired shifts with managed finishing, quality, working capital, auxiliary SCADA, disruptions and prepared strip. The live Chrome browser smoke is `tests/truck-scheduling-browser.py`.
