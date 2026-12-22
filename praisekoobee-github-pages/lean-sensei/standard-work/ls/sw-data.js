/* Illustrative datasets for the cases and the capstone. ALL DATA ARE FICTIONAL, chosen to teach. They do not describe a real plant.
   Element row: [id, name, type, minutes, operator index, after (id or ''), station]. Observed times are generated from the standard value
   by a fixed pattern so that the average equals the value; an 'o' flag adds one abnormal observation. */
(function (g) {
  var JD = g.JD = g.JD || {}, C = JD.calc, S = JD.sw, D = JD.swData = {};
  var PAT = [0.94, 1.04, 0.98, 1.06, 0.99, 1.01, 1.03, 0.95], PM = C.mean(PAT);
  function obsFor(t, n, outlier) { var o = []; for (var i = 0; i < n; i++) o.push(C.round(t * PAT[i % 8] / PM, 2)); if (outlier) o[2] = C.round(t * 1.7, 2); return o; }
  function mk(key, name, demand, avail, ops, cur, fut, o) {
    var f = function (rows, withObs) { return rows.map(function (r) { var e = { id: r[0], name: r[1], type: r[2], t: r[3], op: ops[r[4]], after: r[5] || '', st: r[6] || 'Station' }; if (withObs) { e.obs = obsFor(r[3], withObs, r[7]); e.rating = 100; e.allow = 0; } return e; }); };
    var cur_ = { name: name + ' (current)', demand: demand, avail: avail, ops: ops.slice(), els: f(cur, 6), note: '' }, fut_ = { name: name + ' (improved)', demand: demand, avail: avail, ops: ops.slice(), els: f(fut, 0), note: '' };
    D[key] = { key: key, name: name, current: cur_, future: fut_, hold: o.hold || 0, swipExtra: o.extra || 0, note: o.note, source: o.source || 'Illustrative dataset' };
  }
  /* A: steel pipe forming cell. Takt 450 / 150 = 3.00 min */
  mk('A', 'Steel pipe forming and finishing cell', 150, 450, ['Forming operator', 'Finishing operator'], [
    ['a1', 'Load coil strip into the accumulator', 'manual', 0.45, 0, '', 'Former'], ['a2', 'Forming and welding run', 'auto', 1.60, 0, '', 'Former'], ['a3', 'Check weld seam and bead', 'manual', 0.40, 0, '', 'Former'],
    ['a4', 'Gauge outside diameter', 'inspect', 0.50, 0, '', 'Former'], ['a5', 'Walk to the sizing stand', 'walk', 0.20, 0, '', 'Sizing'], ['a6', 'Move tube into sizing', 'handling', 0.35, 0, '', 'Sizing'],
    ['a7', 'Sizing run', 'auto', 0.80, 0, '', 'Sizing'], ['a8', 'Walk back to the former', 'walk', 0.20, 0, '', 'Former'], ['a9', 'Record the seam check on the sheet', 'manual', 0.30, 0, '', 'Former'], ['a10', 'Hand-cut tube to length', 'manual', 0.90, 0, '', 'Saw', true],
    ['b1', 'Wait for a tube at the saw table', 'wait', 0.35, 1, '', 'Saw'], ['b2', 'Take cut tube to inspection', 'handling', 0.30, 1, '', 'Inspection'], ['b3', 'Visual and dimensional inspection', 'inspect', 0.80, 1, '', 'Inspection'], ['b4', 'Deburr ends', 'manual', 0.55, 1, '', 'Inspection'], ['b5', 'Bundle and tag', 'handling', 0.45, 1, '', 'Bundling']
  ], [
    ['a1', 'Load coil strip into the accumulator', 'manual', 0.45, 0, '', 'Former'], ['a2', 'Forming and welding run', 'auto', 1.60, 0, '', 'Former'], ['a3', 'Check weld seam and bead', 'manual', 0.40, 0, '', 'Former'],
    ['a5', 'Walk to the sizing stand', 'walk', 0.20, 0, '', 'Sizing'], ['a6', 'Move tube into sizing', 'handling', 0.35, 0, '', 'Sizing'], ['a7', 'Sizing run', 'auto', 0.80, 0, '', 'Sizing'], ['a8', 'Walk back to the former', 'walk', 0.20, 0, '', 'Former'],
    ['a10', 'Hand-cut tube to length', 'manual', 0.90, 0, '', 'Saw'],
    ['b2', 'Take cut tube to inspection', 'handling', 0.30, 1, '', 'Inspection'], ['a4', 'Gauge outside diameter', 'inspect', 0.50, 1, '', 'Inspection'], ['b3', 'Visual and dimensional inspection', 'inspect', 0.80, 1, '', 'Inspection'], ['a9', 'Record the seam check on the sheet', 'manual', 0.30, 1, '', 'Inspection'], ['b4', 'Deburr ends', 'manual', 0.55, 1, '', 'Inspection'], ['b5', 'Bundle and tag', 'handling', 0.45, 1, '', 'Bundling']
  ], { hold: 0, extra: 0, note: 'Coil preparation, forming, welding, sizing, cutting, inspection and finishing. The finishing operator waits for tube while the forming operator is over takt.' });
  /* B: maintenance job preparation. Takt 420 / 14 = 30 min */
  mk('B', 'Maintenance workshop job preparation', 14, 420, ['Fitter', 'Planner assistant'], [
    ['a1', 'Read the work order and permit requirements', 'manual', 4, 0, '', 'Bench'], ['a2', 'Find the equipment drawing and last job record', 'manual', 7, 0, '', 'Office'], ['a3', 'Walk to the tool store', 'walk', 3, 0, '', 'Tool store'],
    ['a4', 'Pick tools and check for damage', 'manual', 8, 0, '', 'Tool store', true], ['a5', 'Walk to the spares store', 'walk', 3, 0, '', 'Spares store'], ['a6', 'Pick and check spares', 'handling', 5, 0, '', 'Spares store'], ['a7', 'Walk back to the bench', 'walk', 3, 0, '', 'Bench'],
    ['a8', 'Parts washer cycle for the replacement part', 'auto', 9, 0, '', 'Parts washer'], ['a9', 'Lay out tools on a job tray', 'manual', 4, 0, '', 'Bench'], ['a10', 'Wait for the washer to finish', 'wait', 2, 0, 'a8', 'Parts washer'], ['a11', 'Inspect the washed part', 'inspect', 3, 0, '', 'Bench'],
    ['b1', 'Check isolation points on the permit', 'inspect', 5, 1, '', 'Office'], ['b2', 'Print and complete the job pack', 'manual', 6, 1, '', 'Office']
  ], [
    ['a1', 'Read the work order and permit requirements', 'manual', 4, 0, '', 'Bench'], ['a8', 'Parts washer cycle for the replacement part', 'auto', 9, 0, '', 'Parts washer'], ['a3', 'Walk to the tool store', 'walk', 3, 0, '', 'Tool store'],
    ['a4', 'Pick tools and check for damage', 'manual', 5, 0, '', 'Tool store'], ['a5', 'Walk to the spares store', 'walk', 3, 0, '', 'Spares store'], ['a6', 'Pick and check spares', 'handling', 5, 0, '', 'Spares store'], ['a7', 'Walk back to the bench', 'walk', 3, 0, '', 'Bench'],
    ['a9', 'Lay out tools on a job tray', 'manual', 3, 0, '', 'Bench'], ['a11', 'Inspect the washed part', 'inspect', 3, 0, 'a8', 'Bench'],
    ['a2', 'Find the equipment drawing and last job record', 'manual', 7, 1, '', 'Office'], ['b1', 'Check isolation points on the permit', 'inspect', 5, 1, '', 'Office'], ['b2', 'Print and complete the job pack', 'manual', 6, 1, '', 'Office']
  ], { hold: 0, extra: 0, note: 'Standard job preparation: tools, equipment inspection, documentation and work sequencing before the job starts.' });
  /* C: automotive seat assembly. Takt 450 / 225 = 2.00 min */
  mk('C', 'Automotive seat assembly station group', 225, 450, ['Station 1', 'Station 2', 'Station 3'], [
    ['a1', 'Place frame on the fixture', 'handling', 0.25, 0, '', 'Station 1'], ['a2', 'Install rails and fasteners', 'manual', 0.80, 0, '', 'Station 1'], ['a3', 'Torque rail bolts (nutrunner)', 'auto', 0.40, 0, '', 'Station 1'], ['a4', 'Fit recliner mechanism', 'manual', 0.70, 0, '', 'Station 1'], ['a5', 'Walk to station 2 with the frame', 'walk', 0.15, 0, '', 'Station 1'],
    ['b1', 'Fit cushion and trim', 'manual', 0.95, 1, '', 'Station 2'], ['b2', 'Clip airbag connector', 'manual', 0.35, 1, '', 'Station 2'], ['b3', 'Continuity test', 'auto', 0.45, 1, '', 'Station 2'], ['b4', 'Read test result and mark', 'inspect', 0.20, 1, 'b3', 'Station 2'], ['b5', 'Walk to the label printer', 'walk', 0.15, 1, '', 'Station 2'],
    ['c1', 'Wait for the frame from station 2', 'wait', 0.50, 2, '', 'Station 3'], ['c2', 'Fit head restraint and covers', 'manual', 0.55, 2, '', 'Station 3'], ['c3', 'Final visual inspection', 'inspect', 0.55, 2, '', 'Station 3'], ['c4', 'Place in rack', 'handling', 0.25, 2, '', 'Station 3']
  ], [
    ['a1', 'Place frame on the fixture', 'handling', 0.25, 0, '', 'Station 1'], ['a2', 'Install rails and fasteners', 'manual', 0.80, 0, '', 'Station 1'], ['a3', 'Torque rail bolts (nutrunner)', 'auto', 0.40, 0, '', 'Station 1'], ['a4', 'Fit recliner mechanism', 'manual', 0.70, 0, '', 'Station 1'], ['a5', 'Walk to station 2 with the frame', 'walk', 0.15, 0, '', 'Station 1'],
    ['b1', 'Fit cushion and trim', 'manual', 0.95, 1, '', 'Station 2'], ['b2', 'Clip airbag connector', 'manual', 0.35, 1, '', 'Station 2'], ['b3', 'Continuity test', 'auto', 0.45, 1, '', 'Station 2'], ['b5', 'Walk to the label printer', 'walk', 0.15, 1, '', 'Station 2'], ['b4', 'Read test result and mark', 'inspect', 0.20, 1, 'b3', 'Station 2'],
    ['c2', 'Fit head restraint and covers', 'manual', 0.55, 2, '', 'Station 3'], ['c3', 'Final visual inspection', 'inspect', 0.55, 2, '', 'Station 3'], ['c4', 'Place in rack', 'handling', 0.25, 2, '', 'Station 3']
  ], { hold: 0, extra: 0, note: 'Manual assembly with automatic torque and test steps. Operator 2 is the constraint; operator 3 waits.' });
  /* D: packaging line. Takt 420 / 280 = 1.50 min */
  mk('D', 'Packaging line: load, pack, label, inspect, palletize', 280, 420, ['Loader', 'Packer', 'Palletizer'], [
    ['a1', 'Load film roll or cartons into the feeder', 'handling', 0.40, 0, '', 'Feeder'], ['a2', 'Walk to the infeed', 'walk', 0.15, 0, '', 'Infeed'], ['a3', 'Feed products to the packer', 'manual', 0.50, 0, '', 'Infeed'], ['a4', 'Fetch labels', 'walk', 0.25, 0, '', 'Label store'], ['a5', 'Load labels into the printer', 'manual', 0.20, 0, '', 'Labeler'],
    ['b1', 'Pack and seal carton', 'manual', 0.60, 1, '', 'Packer'], ['b2', 'Labeling run', 'auto', 0.45, 1, '', 'Labeler'], ['b3', 'Check label and carton seal', 'inspect', 0.40, 1, 'b2', 'Labeler'], ['b4', 'Move carton to the pallet station', 'handling', 0.50, 1, '', 'Palletizer'],
    ['c1', 'Stack carton on the pallet', 'manual', 0.55, 2, '', 'Palletizer'], ['c2', 'Walk for stretch wrap and tags', 'walk', 0.20, 2, '', 'Palletizer'], ['c3', 'Wrap full pallet (shared over 40 cartons)', 'manual', 0.10, 2, '', 'Palletizer'], ['c4', 'Wait for the carton', 'wait', 0.30, 2, '', 'Palletizer']
  ], [
    ['a1', 'Load film roll or cartons into the feeder', 'handling', 0.40, 0, '', 'Feeder'], ['a2', 'Walk to the infeed', 'walk', 0.15, 0, '', 'Infeed'], ['a3', 'Feed products to the packer', 'manual', 0.50, 0, '', 'Infeed'], ['a5', 'Load labels into the printer', 'manual', 0.20, 0, '', 'Labeler'],
    ['b1', 'Pack and seal carton', 'manual', 0.60, 1, '', 'Packer'], ['b2', 'Labeling run', 'auto', 0.45, 1, '', 'Labeler'], ['b3', 'Check label and carton seal', 'inspect', 0.40, 1, 'b2', 'Labeler'],
    ['b4', 'Move carton to the pallet station', 'handling', 0.30, 2, '', 'Palletizer'], ['c1', 'Stack carton on the pallet', 'manual', 0.55, 2, '', 'Palletizer'], ['c3', 'Wrap full pallet (shared over 40 cartons)', 'manual', 0.10, 2, '', 'Palletizer']
  ], { hold: 0, extra: 0, note: 'The packer is the constraint. Moving the carton to the pallet station and bringing labels to point of use rebalances the line.' });
  /* E: steel processing. Takt 450 / 90 = 5.00 min per bundle */
  mk('E', 'Steel processing: cut, inspect, bundle, dispatch', 90, 450, ['Cut operator', 'Dispatch operator'], [
    ['a1', 'Crane a bar lift to the saw', 'handling', 0.70, 0, '', 'Saw'], ['a2', 'Set stops and clamp', 'manual', 0.60, 0, '', 'Saw'], ['a3', 'Saw cuts the bundle (automatic)', 'auto', 2.80, 0, '', 'Saw'], ['a4', 'Measure first and last piece', 'inspect', 0.80, 0, '', 'Saw'], ['a5', 'Mark the heat number', 'manual', 0.50, 0, '', 'Saw'],
    ['a6', 'Walk to the bundling bay', 'walk', 0.40, 0, '', 'Bundling'], ['a7', 'Strap the bundle', 'manual', 1.10, 0, '', 'Bundling'], ['a8', 'Walk back to the saw', 'walk', 0.40, 0, '', 'Saw'], ['a9', 'Wait for the dispatch operator to clear the bay', 'wait', 0.80, 0, '', 'Saw', true],
    ['b1', 'Check the bundle against the order', 'inspect', 0.90, 1, '', 'Dispatch'], ['b2', 'Print and attach the tag', 'manual', 0.60, 1, '', 'Dispatch'], ['b3', 'Move the bundle to the dispatch bay', 'handling', 0.80, 1, '', 'Dispatch'], ['b4', 'Complete the dispatch sheet', 'manual', 0.70, 1, '', 'Dispatch']
  ], [
    ['a1', 'Crane a bar lift to the saw', 'handling', 0.70, 0, '', 'Saw'], ['a2', 'Set stops and clamp', 'manual', 0.60, 0, '', 'Saw'], ['a3', 'Saw cuts the bundle (automatic)', 'auto', 2.80, 0, '', 'Saw'], ['a4', 'Measure first and last piece', 'inspect', 0.80, 0, '', 'Saw'], ['a5', 'Mark the heat number', 'manual', 0.50, 0, '', 'Saw'], ['a6', 'Walk to the bundling bay', 'walk', 0.40, 0, '', 'Bundling'], ['a7', 'Strap the bundle', 'manual', 1.10, 0, '', 'Bundling'], ['a8', 'Walk back to the saw', 'walk', 0.40, 0, '', 'Saw'],
    ['b1', 'Check the bundle against the order', 'inspect', 0.90, 1, '', 'Dispatch'], ['b2', 'Print and attach the tag', 'manual', 0.60, 1, '', 'Dispatch'], ['b3', 'Move the bundle to the dispatch bay', 'handling', 0.80, 1, '', 'Dispatch'], ['b4', 'Complete the dispatch sheet', 'manual', 0.70, 1, '', 'Dispatch']
  ], { hold: 0, extra: 0, note: 'The saw run is automatic, so the cut operator can strap the last bundle while it runs.' });
  /* K: capstone, steel plant. Takt 480 / 240 = 2.00 min */
  mk('K', 'Structural tube cell (capstone)', 240, 480, ['Operator 1', 'Operator 2', 'Operator 3'], [
    ['a1', 'Load strip into the slitter', 'handling', 0.30, 0, '', 'Slitter'], ['a2', 'Slit and recoil (automatic)', 'auto', 0.90, 0, '', 'Slitter'], ['a3', 'Check width and edge', 'inspect', 0.30, 0, '', 'Slitter'], ['a4', 'Walk to the forming mill', 'walk', 0.15, 0, '', 'Mill'], ['a5', 'Thread strip into the mill', 'manual', 0.55, 0, '', 'Mill', true], ['a6', 'Set weld parameters on the screen', 'manual', 0.25, 0, '', 'Mill'],
    ['b1', 'Check weld seam visually', 'inspect', 0.40, 1, '', 'Mill'], ['b2', 'Run the cut-off saw (automatic)', 'auto', 0.70, 1, '', 'Saw'], ['b3', 'Take the tube to straightening', 'handling', 0.45, 1, '', 'Straightener'], ['b4', 'Straighten (automatic)', 'auto', 0.80, 1, '', 'Straightener'], ['b5', 'Measure straightness and length', 'inspect', 0.60, 1, 'b4', 'Straightener'], ['b6', 'Walk to bundling', 'walk', 0.20, 1, '', 'Bundling'], ['b7', 'Wait for a clear bundling spot', 'wait', 0.40, 1, '', 'Bundling'],
    ['c1', 'Wait for tubes from straightening', 'wait', 0.55, 2, '', 'Bundling'], ['c2', 'Stack tubes in the cradle', 'manual', 0.40, 2, '', 'Bundling'], ['c3', 'Strap and mark the bundle', 'manual', 0.60, 2, '', 'Bundling'], ['c4', 'Record the bundle on the sheet', 'manual', 0.25, 2, '', 'Bundling'], ['c5', 'Move bundle to dispatch', 'handling', 0.30, 2, '', 'Dispatch']
  ], [
    ['a1', 'Load strip into the slitter', 'handling', 0.30, 0, '', 'Slitter'], ['a2', 'Slit and recoil (automatic)', 'auto', 0.90, 0, '', 'Slitter'], ['a3', 'Check width and edge', 'inspect', 0.30, 0, '', 'Slitter'], ['a4', 'Walk to the forming mill', 'walk', 0.15, 0, '', 'Mill'], ['a5', 'Thread strip into the mill', 'manual', 0.55, 0, '', 'Mill'], ['a6', 'Set weld parameters on the screen', 'manual', 0.25, 0, '', 'Mill'],
    ['b1', 'Check weld seam visually', 'inspect', 0.40, 1, '', 'Mill'], ['b2', 'Run the cut-off saw (automatic)', 'auto', 0.70, 1, '', 'Saw'], ['b3', 'Take the tube to straightening', 'handling', 0.45, 1, '', 'Straightener'], ['b4', 'Straighten (automatic)', 'auto', 0.80, 1, '', 'Straightener'], ['b6', 'Walk to bundling', 'walk', 0.20, 1, '', 'Bundling'], ['c2', 'Stack tubes in the cradle', 'manual', 0.40, 1, '', 'Bundling'], ['b5', 'Measure straightness and length (go/no-go gauge)', 'inspect', 0.30, 1, 'b4', 'Straightener'],
    ['c3', 'Strap and mark the bundle', 'manual', 0.60, 2, '', 'Bundling'], ['c4', 'Record the bundle on the sheet', 'manual', 0.25, 2, '', 'Bundling'], ['c5', 'Move bundle to dispatch', 'handling', 0.30, 2, '', 'Dispatch']
  ], { hold: 0, extra: 0, note: 'The capstone dataset. Operator 2 is the constraint and carries long waiting, operator 3 waits for tubes, and threading time varies from cycle to cycle.' });
  D.KEYS = ['A', 'B', 'C', 'D', 'E', 'K'];
  D.get = function (k, state) { return S.clone(D[k][state || 'current']); };
})(typeof window !== 'undefined' ? window : globalThis);
