/* Example datasets. ALL DATA IN THIS FILE IS ILLUSTRATIVE AND FICTIONAL. It was written for teaching and
   checked for internal consistency by tests/data.test.js. It does not describe any real plant or product. */
(function (g) {
  var LB = g.LB = g.LB || {};
  function mk(rows) { return rows.map(function (r) { return { id: r[0], name: r[1], time: r[2], pred: r[3] || [], allowed: r[4], exclude: r[5] }; }); }
  var D = LB.data = {};

  /* Level 3 worked example. Ten tasks, minutes, cycle time 10. */
  D.ex10 = { key: 'ex10', title: 'Worked example, ten tasks', unit: 'min', cycle: 10, stations: 5, avail: 400, demand: 40,
    tasks: mk([['A', 'Task A', 5], ['B', 'Task B', 3, ['A']], ['C', 'Task C', 4, ['A']], ['D', 'Task D', 6, ['B']], ['E', 'Task E', 2, ['B', 'C']], ['F', 'Task F', 5, ['C']], ['G', 'Task G', 4, ['D', 'E']], ['H', 'Task H', 3, ['E', 'F']], ['I', 'Task I', 6, ['G', 'H']], ['J', 'Task J', 2, ['I']]]) };

  /* Heuristics versus exact: total 39, Nmin 4, the heuristics give 5, the exact minimum is 4. */
  D.gap9 = { key: 'gap9', title: 'Heuristic versus exact, nine tasks', unit: 'min', cycle: 10, stations: 5, avail: 400, demand: 40,
    tasks: mk([['A', 'Task A', 2], ['B', 'Task B', 6], ['C', 'Task C', 5], ['D', 'Task D', 2, ['C']], ['E', 'Task E', 3, ['B', 'C', 'D']], ['F', 'Task F', 2], ['G', 'Task G', 5], ['H', 'Task H', 8, ['D', 'E']], ['I', 'Task I', 6]]) };

  /* Case B. Instrument panel sub-assembly, seconds. Takt 120 s: 450 min net per shift x 60 / 225 units. */
  D.caseB = { key: 'caseB', title: 'Case B: instrument panel sub-assembly (fictional)', unit: 's', cycle: 120, stations: 5, avail: 27000, demand: 225,
    tasks: mk([['1', 'Position instrument panel carrier', 40], ['2', 'Fit wiring harness', 55, ['1']], ['3', 'Route HVAC duct', 35, ['1']], ['4', 'Mount steering column brace', 45, ['1']], ['5', 'Clip harness to carrier', 30, ['2']], ['6', 'Install HVAC module', 50, ['3']], ['7', 'Connect duct to module', 25, ['6']], ['8', 'Fit glove box assembly', 28, ['1']], ['9', 'Install centre stack', 42, ['5', '7']], ['10', 'Torque brace fasteners', 20, ['4']], ['11', 'Connect airbag connectors', 18, ['5', '10']], ['12', 'Fit instrument cluster', 22, ['5']], ['13', 'Electrical continuity test', 36, ['9', '11', '12']], ['14', 'Final visual check and label', 15, ['13', '8']]]) };

  /* Case E. Control panel build, minutes. Takt 8.0 min: 400 net minutes / 50 panels. Six stations available. */
  D.caseE = { key: 'caseE', title: 'Case E: control panel build (fictional)', unit: 'min', cycle: 8, stations: 6, avail: 400, demand: 50, maxStations: 6,
    tasks: mk([['A', 'Mount DIN rail', 2.5], ['B', 'Mount breaker block', 3, ['A']], ['C', 'Mount contactors', 3.5, ['A']], ['D', 'Cut and label wires', 4], ['E', 'Wire power side', 5.5, ['B', 'D']], ['F', 'Wire control side', 6, ['C', 'D']], ['G', 'Fit terminal strip', 2, ['A']], ['H', 'Connect field terminals', 4.5, ['G', 'E', 'F']], ['I', 'Continuity test', 3, ['H']], ['J', 'Fit door and labels', 3.5], ['K', 'Final inspection and pack', 2, ['I', 'J']]]),
    /* Unbalanced starting layout used in the exercise (hand-made, six stations). */
    start: { A: 1, B: 1, C: 1, D: 2, G: 2, E: 3, F: 4, J: 4, H: 5, I: 5, K: 6 } };

  /* Capstone. Welded frame line, minutes. Takt 5.0 = 450 net minutes / 90 frames. Nine operators available. */
  D.capstone = { key: 'capstone', title: 'Capstone: welded frame line (fictional)', unit: 'min', cycle: 5, stations: 8, avail: 450, demand: 90, operators: 9, wipNow: 64,
    tasks: mk([['1', 'Load blanks to jig', 1.2], ['2', 'Fit-up frame', 2.8, ['1']], ['3', 'Tack weld', 2.4, ['2']], ['4', 'Weld seam A', 4.6, ['3'], [3, 4]], ['5', 'Weld seam B', 4.2, ['3'], [3, 4]], ['6', 'Grind welds', 3.4, ['4', '5'], undefined, ['11']], ['7', 'Drill mounting holes', 2.2, ['3'], [2, 3, 4, 5]], ['8', 'Deburr', 1.4, ['7']], ['9', 'Fit bushings', 1.8, ['6', '8']], ['10', 'Dimensional check', 2.0, ['9']], ['11', 'Prime and mask', 3.6, ['10'], [7, 8, 9], ['6']], ['12', 'Fit hardware kit', 2.6, ['10']], ['13', 'Torque fasteners', 1.6, ['12']], ['14', 'Label and final inspect', 2.4, ['11', '13']], ['15', 'Pack', 1.4, ['14']]]),
    start: { 1: 1, 2: 1, 3: 2, 7: 2, 4: 3, 5: 4, 6: 4, 8: 5, 9: 5, 10: 5, 12: 6, 13: 6, 11: 7, 14: 7, 15: 8 },
    risks: [
      { t: 'Weld booth is a fixed asset: seams A and B can only run at stations 3 and 4, so those two stations cannot be re-split freely.', ok: true },
      { t: 'Moving tasks changes operator skills: a welder cannot be assumed to run the paint booth.', ok: true },
      { t: 'The new layout needs standard work sheets and operator training before the takt is committed.', ok: true },
      { t: 'Time studies behind the task times may be old: verify before committing to a 5.0 minute cycle.', ok: true },
      { t: 'The ninth operator may be needed as a floater for absence and rework, not only as a station.', ok: true },
      { t: 'Because the new cycle is shorter, scrap and rework are no longer a concern.', ok: false },
      { t: 'The theoretical rate guarantees 90 frames a shift once the tasks are moved.', ok: false },
      { t: 'No buffer is needed because the stations are balanced on paper.', ok: false }
    ] };

  /* Equipment-stage datasets (not task balancing). */
  D.pipe = { key: 'pipe', title: 'Case A: ERW pipe mill (fictional)', unit: 'pipes/h', odmm: 219.1, wallmm: 6.35, lengthm: 12, speedmpm: 20,
    stages: [
      { name: 'Coil preparation and uncoiling', cap: 108, note: 'Strip joining on coil change; accumulator covers the stop.' },
      { name: 'Forming, welding and sizing', cap: 100, note: 'Linked to line speed: 20 m/min x 60 / 12 m = 100 pipes/h.' },
      { name: 'Flying cut-off', cap: 120, note: 'Tracks the strip; not a limit while the mill runs.' },
      { name: 'Hydrostatic test (one tester)', cap: 65.5, note: '55 s per pipe including load, fill, hold and drain.' },
      { name: 'End facing and bevel (two machines)', cap: 96, note: '48 pipes/h per machine.' },
      { name: 'Final inspection and marking', cap: 120, note: 'Three inspection positions at 40 pipes/h.' },
      { name: 'Bundling and packaging', cap: 110, note: 'One bundling crew.' }
    ] };
  D.pack = { key: 'pack', title: 'Case C: packaging line (fictional)', unit: 'cartons/min',
    stages: [
      { name: 'Product feeding', rate: 60 }, { name: 'Filling', rate: 48 }, { name: 'Sealing', rate: 55 }, { name: 'Labeling', rate: 52 },
      { name: 'Inspection', rate: 58 }, { name: 'Packing (3 operators, 15/min each)', rate: 45 }, { name: 'Palletizing', rate: 50 }
    ] };
  D.steelproc = { key: 'steelproc', title: 'Case D: steel processing cell (fictional)', unit: 'pieces/h', operatorsAvailable: 8,
    stages: [
      { name: 'Material handling (one crane)', machine: 0.9, labour: 0.9, ops: 1, fixedOps: true },
      { name: 'Cutting (band saw)', machine: 1.6, labour: 0.8, ops: 1 },
      { name: 'Processing (drill line)', machine: 1.2, labour: 1.8, ops: 1 },
      { name: 'Inspection', machine: 0, labour: 1.0, ops: 1 },
      { name: 'Bundling', machine: 0, labour: 2.4, ops: 1 },
      { name: 'Dispatch preparation', machine: 0, labour: 1.1, ops: 1 }
    ] };
  D.level1 = { title: 'Level 1 practice: five stations', unit: 'min', times: [2.0, 3.5, 2.5, 4.5, 3.0], names: ['Prep', 'Fit', 'Fasten', 'Wire', 'Test'] };
})(typeof window !== 'undefined' ? window : globalThis);
