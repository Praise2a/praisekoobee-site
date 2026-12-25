"""Worked FMEA rows (simulated, Prairie Works) for the Yellow, Green and Black lessons. Scores match the lesson text and workbooks."""
def R(step, mode, effect, s, cause, o, prev, det, d, action, owner, date, taken='', s2=None, o2=None, d2=None):
    return dict(step=step, mode=mode, effect=effect, s=s, cause=cause, o=o, prev=prev, det=det, d=d, action=action, owner=owner, date=date, taken=taken, s2=s2, o2=o2, d2=d2)

BLACK = [
 R('Winding', 'Roll jam at winder', 'Line stops 40 minutes; film damaged', 8, 'Core slips on the shaft', 6, 'Monthly shaft inspection', 'Operator sees tension alarm late', 4, 'Fit guide sensor and a locking collar', 'Maintenance lead', '2027-02-12', 'Sensor and collars fitted 2027-02-10', 8, 3, 2),
 R('Coating', 'Coating weight drift', 'Out-of-spec weight; customer rejects the lot', 7, 'Pump speed wanders with temperature', 7, 'Weight check every 2 hours', 'Offline scale', 5, 'Add inline weight gauge with a control chart', 'Process engineer', '2027-03-05'),
 R('Labelling', 'Label misprint', 'Wrong lot number on the pack', 4, 'Template loaded from the wrong folder', 5, 'Template locked by recipe', 'Operator reads the first label', 3, 'Scan the label against the order before release', 'Supervisor', '2027-02-26'),
 R('Line control', 'Sensor false stop', 'Nuisance stop; lost minutes, no defect', 5, 'Dust on the optical sensor', 8, 'Weekly lens cleaning', 'Line stop alarm', 6, 'Air purge on the sensor housing', 'Maintenance lead', '2027-03-12'),
 R('Welding', 'Weld seam crack', 'Seal fails in use; safety complaint', 10, 'Heater bar worn', 2, 'Bar replaced by hours run', 'Peel test each shift', 6, 'Add inline seam inspection and a replacement limit', 'Quality lead', '2027-03-19'),
 R('Packing', 'Operator miskey', 'Wrong count on the carton', 6, 'Manual entry of the count', 4, 'Second-person check on large orders', 'Count mismatch at shipping', 7, 'Replace keying with a scanned count', 'Supervisor', '2027-03-26'),
]
YELLOW = [
 R('Seam welding', 'Weld seam sensor drifts', 'Seams off-centre; rework', 8, 'Sensor reading creeps with temperature', 6, 'Calibration each month', 'Operator spots wander', 5, 'Calibrate weekly and log the offset', 'Maintenance lead', '2027-02-05'),
 R('Forming', 'Guide roll jams', 'Line stops; scrap at the jam', 7, 'Bearing seizes', 8, 'Greased on the weekly round', 'Motor current alarm', 3, 'Change bearings on a fixed interval', 'Maintenance lead', '2027-02-12'),
 R('Coil loading', 'Coil splice fails', 'Strip breaks; long restart', 9, 'Poor weld on the splice', 3, 'Splice procedure card', 'Visual check by the operator', 6, 'Splice test piece before loading', 'Supervisor', '2027-02-19'),
 R('Cooling', 'Cooling water low', 'Tube warps; scrap', 6, 'Leak or blocked strainer', 4, 'Daily level check', 'Low-flow alarm', 7, 'Add a flow switch tied to the line stop', 'Maintenance lead', '2027-02-26'),
 R('Cut-off', 'Cut-off saw blade dull', 'Burrs; rework', 4, 'Blade past its life', 7, 'Change on a schedule', 'Operator sees burr', 4, 'Change by cut count, not by date', 'Operator lead', '2027-02-12'),
 R('Length check', 'Operator skips length check', 'Out-of-length tubes ship; customer claim', 7, 'Check is manual and easy to skip', 5, 'Written procedure', 'Audit of the check sheet', 8, 'Interlock: the saw cannot restart until the gauge reading is logged', 'Process engineer', '2027-03-05', 'Interlock fitted', 7, 2, 2),
]
GREEN = [
 R('Printing', 'Wrong label printed', 'Wrong product label; customer claim', 9, 'Template picked by hand', 4, 'Work instruction', 'Operator checks the first label', 3, 'Barcode scan must match the order before print', 'Supervisor', '2027-02-12', 'Scan interlock fitted', 9, 1, 2),
 R('Slitting', 'Missing edge guard', 'Edge damage; rework', 7, 'Guard left off after a change', 6, 'Changeover checklist', 'Operator sees the damage', 4, 'Fixture that holds the knife set only with the guard fitted', 'Process engineer', '2027-02-19', 'Fixture fitted', 7, 1, 2),
 R('Loading', 'Reversed coil', 'Coating on the wrong side; scrap', 8, 'Coil fed backwards', 3, 'Arrow on the core', 'Found at the first inspection', 6, 'Keyed core adaptor that fits one way only', 'Maintenance lead', '2027-02-26', 'Adaptor fitted', 8, 1, 2),
]
