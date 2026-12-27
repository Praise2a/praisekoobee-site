/* Illustrative datasets for five cases and the capstone. All numbers are invented for teaching. */
(function (g) {
  var JD = g.JD = g.JD || {}, M = JD.vm, D = JD.vmData = {}, cache = {};
  var P = function (id, name, ct, co, up, ops, batch, scrap, va) { return ['P', id, name, ct, co, up, ops, batch, scrap, va]; };
  var defs = {};
  /* A: steel pipe */
  defs.A = { title: 'Steel pipe manufacturing', unit: 'joints', cust: 'Pipe distributor', avail: 840,
    cur: { name: 'Steel pipe (current state)', demand: 300, avail: 840, variants: 2, unit: 'joints', flow: ['form', 'weld', 'size'], sched: ['prep', 'form', 'insp', 'fin', 'ship'], schedLabel: 'Weekly schedule', custInfo: 'einfo', supInfo: 'info', control: 'Production planning', steps: [
      ['S', 'sup', 'Coil mill', ''], ['SH', 'shin', 0, '3 trucks a week'], P('rec', 'Coil receiving', 1.0, 0, 98, 2, 1, 0, 0), ['I', 'i1', 700], P('prep', 'Coil preparation', 1.8, 20, 92, 2, 120, 0, 0), ['I', 'i2', 180],
      P('form', 'Forming', 2.0, 90, 85, 1, 120, 0, 100), P('weld', 'Welding', 2.0, 0, 90, 1, 120, 0, 100), P('size', 'Sizing', 2.0, 30, 92, 1, 120, 0, 100), P('cut', 'Cutting', 2.0, 0, 93, 1, 120, 0, 100),
      ['I', 'i3', 420], P('insp', 'Inspection and test', 3.2, 0, 95, 2, 1, 3, 0), ['I', 'i4', 310], P('fin', 'Finishing', 3.6, 15, 92, 2, 60, 0, 100), ['I', 'i5', 260], P('ship', 'Shipping', 0.6, 0, 99, 2, 1, 0, 0), ['C', 'cust', 'Pipe distributor', 300]] },
    fut: { name: 'Steel pipe (future state, target)', demand: 300, avail: 840, variants: 2, unit: 'joints', pull: true, flow: ['form', 'weld', 'size'], sched: ['ship'], schedLabel: 'Daily ship schedule', custInfo: 'einfo', supInfo: 'einfo', control: 'Production planning',
      bursts: [['form', 'Forming changeover 90 to 40 min'], ['weld', 'Reduce weld defects'], ['size', 'Sizing changeover 30 to 15 min']], pk: { sm1: 'sup' }, level: 'form', levelFrom: 'sm2', steps: [
      ['S', 'sup', 'Coil mill', ''], ['SH', 'shin', 0, 'daily call-off'], P('rec', 'Coil receiving', 1.0, 0, 98, 2, 1, 0, 0), ['SM', 'sm1', 350, 420], P('prep', 'Coil preparation', 1.8, 10, 94, 2, 240, 0, 0), ['SM', 'sm3', 60, 120],
      Object.assign(P('form', 'Forming', 2.0, 40, 93, 1, 240, 0, 100)), P('weld', 'Welding', 2.0, 0, 94, 1, 240, 0, 100), P('size', 'Sizing', 2.0, 15, 95, 1, 240, 0, 100), P('cut', 'Cutting', 2.0, 0, 96, 1, 240, 0, 100),
      ['F', 'f2', 60, 80], P('insp', 'Inspection and test', 3.2, 0, 95, 2, 1, 2, 0), ['F', 'f3', 60, 90], P('fin', 'Finishing', 3.6, 8, 94, 2, 60, 0, 100), ['SM', 'sm2', 175, 245], P('ship', 'Shipping', 0.6, 0, 99, 2, 1, 0, 0), ['C', 'cust', 'Pipe distributor', 300]], pace: 'form' } };
  /* B: automotive seat assembly */
  defs.B = { title: 'Automotive seat assembly', unit: 'seat sets', cust: 'Vehicle assembly plant', avail: 900,
    cur: { name: 'Seat assembly (current state)', demand: 480, avail: 900, variants: 3, unit: 'seat sets', sched: ['sub', 'asm', 'insp', 'pack'], custInfo: 'einfo', supInfo: 'einfo', control: 'Material planning', steps: [
      ['S', 'sup', 'Seat frame supplier', 'daily truck'], P('recv', 'Component receiving', 0.6, 0, 98, 2, 1, 0, 0), ['I', 'i1', 960], P('sub', 'Sub-assembly', 3.0, 15, 94, 2, 40, 0, 100), ['I', 'i2', 720],
      P('asm', 'Final assembly', 6.0, 5, 93, 4, 25, 1, 100), ['I', 'i3', 240], P('insp', 'End-of-line inspection', 3.0, 0, 96, 2, 1, 2, 0), ['I', 'i4', 180], P('pack', 'Packaging', 1.4, 0, 97, 1, 1, 0, 0), ['I', 'i5', 300], ['SH', 'sh', 240, 'twice a day'], ['C', 'cust', 'Vehicle assembly plant', 480]] },
    fut: { name: 'Seat assembly (future state, target)', demand: 480, avail: 900, variants: 3, unit: 'seat sets', pull: true, flow: ['sub'], sched: ['asm'], custInfo: 'einfo', supInfo: 'einfo', control: 'Material planning',
      bursts: [['sub', 'Changeover 15 to 6 min'], ['insp', 'Inspect at the line']], kanban: [['sm1', 'withdrawal', 'sub'], ['sm2', 'withdrawal', 'pack']], steps: [
      ['S', 'sup', 'Seat frame supplier', 'twice a day'], P('recv', 'Component receiving', 0.6, 0, 98, 2, 1, 0, 0), ['SM', 'sm1', 240, 360], P('sub', 'Sub-assembly', 2.8, 6, 96, 2, 20, 0, 100), P('asm', 'Final assembly', 6.0, 5, 94, 4, 25, 1, 100), ['F', 'f1', 24, 36], P('insp', 'End-of-line inspection', 3.0, 0, 96, 2, 1, 1, 0), P('pack', 'Packaging', 1.4, 0, 97, 1, 1, 0, 0), ['SM', 'sm2', 120, 180], ['SH', 'sh', 240, 'twice a day'], ['C', 'cust', 'Vehicle assembly plant', 480]], pace: 'asm' } };
  /* C: packaging */
  defs.C = { title: 'Packaging operations', unit: 'cases', cust: 'Retail distribution centre', avail: 840,
    cur: { name: 'Packaging (current state)', demand: 600, avail: 840, variants: 3, unit: 'cases', sched: ['fill', 'seal', 'label', 'insp', 'pack'], custInfo: 'einfo', supInfo: 'info', control: 'Production planning', steps: [
      ['S', 'sup', 'Film and resin supplier', 'weekly'], P('recv', 'Material receiving', 0.8, 0, 98, 1, 1, 0, 0), ['I', 'i1', 1200], P('fill', 'Filling', 1.2, 35, 88, 1, 400, 1, 100), ['I', 'i2', 500], P('seal', 'Sealing', 1.0, 0, 92, 1, 1, 0, 100), ['I', 'i3', 300],
      P('label', 'Labeling', 1.0, 25, 94, 1, 300, 0, 100), ['I', 'i4', 450], P('insp', 'Inspection', 2.4, 0, 95, 2, 1, 2, 0), ['I', 'i5', 200], P('pack', 'Packing', 3.0, 0, 96, 3, 1, 0, 100), ['I', 'i6', 800], P('ship', 'Shipping', 0.8, 0, 99, 1, 1, 0, 0), ['C', 'cust', 'Retail distribution centre', 600]] },
    fut: { name: 'Packaging (future state, target)', demand: 600, avail: 840, variants: 3, unit: 'cases', pull: true, sched: ['fill'], custInfo: 'einfo', supInfo: 'einfo', control: 'Production planning',
      bursts: [['fill', 'Changeover 35 to 15 min'], ['label', 'Changeover 25 to 12 min']], kanban: [['sm2', 'withdrawal', 'ship']], steps: [
      ['S', 'sup', 'Film and resin supplier', 'twice a week'], P('recv', 'Material receiving', 0.8, 0, 98, 1, 1, 0, 0), ['SM', 'sm1', 600, 800], P('fill', 'Filling', 1.2, 15, 91, 1, 300, 1, 100), ['F', 'f0', 30, 60], P('seal', 'Sealing', 1.0, 0, 93, 1, 1, 0, 100), ['F', 'f1', 100, 150],
      P('label', 'Labeling', 1.0, 12, 95, 1, 200, 0, 100), P('insp', 'Inspection', 2.4, 0, 95, 2, 1, 1, 0), P('pack', 'Packing', 3.0, 0, 96, 3, 1, 0, 100), ['SM', 'sm2', 300, 400], P('ship', 'Shipping', 0.8, 0, 99, 1, 1, 0, 0), ['C', 'cust', 'Retail distribution centre', 600]], pace: 'label' } };
  /* D: steel processing */
  defs.D = { title: 'Steel processing', unit: 'bundles', cust: 'Fabrication customers', avail: 840,
    cur: { name: 'Steel processing (current state)', demand: 120, avail: 840, variants: 3, unit: 'bundles', sched: ['cut', 'proc', 'insp', 'bund'], custInfo: 'info', supInfo: 'info', control: 'Order desk', steps: [
      ['S', 'sup', 'Steel mill', 'weekly deliveries'], P('recv', 'Material receiving', 6, 0, 97, 2, 1, 0, 0), ['I', 'i1', 360], P('cut', 'Cutting', 5.5, 20, 90, 1, 15, 1.5, 100), ['I', 'i2', 300], P('proc', 'Processing', 9, 15, 91, 2, 20, 0, 100), ['I', 'i3', 280],
      P('insp', 'Inspection', 5, 0, 96, 1, 1, 1, 0), ['I', 'i4', 150], P('bund', 'Bundling', 4.5, 0, 97, 1, 1, 0, 0), ['I', 'i5', 120], P('disp', 'Dispatch', 2, 0, 98, 1, 1, 0, 0), ['C', 'cust', 'Fabrication customers', 120]] },
    fut: { name: 'Steel processing (future state, target)', demand: 120, avail: 840, variants: 3, unit: 'bundles', pull: true, sched: ['cut'], custInfo: 'einfo', supInfo: 'info', control: 'Order desk',
      bursts: [['cut', 'Changeover 20 to 12 min'], ['insp', 'Inspect at the process']], kanban: [['sm2', 'withdrawal', 'disp']], steps: [
      ['S', 'sup', 'Steel mill', 'twice a week'], P('recv', 'Material receiving', 6, 0, 97, 2, 1, 0, 0), ['SM', 'sm1', 240, 300], P('cut', 'Cutting', 5.5, 12, 92, 1, 30, 1, 100), ['F', 'f1', 40, 60], P('proc', 'Processing', 9, 10, 92, 2, 30, 0, 100), ['F', 'f2', 30, 45],
      P('insp', 'Inspection', 5, 0, 96, 1, 1, 1, 0), P('bund', 'Bundling', 4.5, 0, 97, 1, 1, 0, 0), ['SM', 'sm2', 60, 90], P('disp', 'Dispatch', 2, 0, 98, 1, 1, 0, 0), ['C', 'cust', 'Fabrication customers', 120]], pace: 'proc' } };
  /* E: warehouse */
  defs.E = { title: 'Warehouse and distribution', unit: 'orders', cust: 'Retail stores', avail: 900,
    cur: { name: 'Warehouse (current state)', demand: 900, avail: 900, variants: 2, unit: 'orders', sched: ['store', 'pick', 'pack'], custInfo: 'einfo', supInfo: 'einfo', control: 'Warehouse management system', steps: [
      ['S', 'sup', 'Suppliers', 'advance shipping notices'], P('recv', 'Receiving', 4, 0, 97, 5, 1, 0, 0), ['I', 'i1', 1800], P('store', 'Storage and put-away', 3, 0, 96, 4, 1, 0, 0), ['I', 'i2', 2700], P('pick', 'Order picking', 8, 0, 93, 8, 1, 0.5, 100),
      ['I', 'i3', 600], P('pack', 'Packing', 3.6, 0, 95, 4, 1, 0, 100), ['I', 'i4', 450], P('disp', 'Dispatch', 1.8, 0, 98, 2, 1, 0, 0), ['C', 'cust', 'Retail stores', 900]] },
    fut: { name: 'Warehouse (future state, target)', demand: 900, avail: 900, variants: 2, unit: 'orders', pull: true, flow: ['pick'], sched: ['pick'], custInfo: 'einfo', supInfo: 'einfo', control: 'Warehouse management system',
      bursts: [['pick', 'Cut walking time, wave size 600 to 150'], ['store', 'Slot fast movers near dispatch']], kanban: [['sm1', 'withdrawal', 'pick']], steps: [
      ['S', 'sup', 'Suppliers', 'advance shipping notices'], P('recv', 'Receiving', 4, 0, 97, 5, 1, 0, 0), ['F', 'f0', 450, 600], P('store', 'Storage and put-away', 3, 0, 96, 4, 1, 0, 0), ['SM', 'sm1', 1800, 2400], P('pick', 'Order picking', 7.2, 0, 94, 8, 1, 0.3, 100),
      P('pack', 'Packing', 3.6, 0, 95, 4, 1, 0, 100), ['F', 'f1', 150, 250], P('disp', 'Dispatch', 1.8, 0, 98, 2, 1, 0, 0), ['C', 'cust', 'Retail stores', 900]], pace: 'pick' } };
  /* Capstone: steel manufacturing facility */
  defs.K = { title: 'Capstone: structural tube mill', unit: 'tubes', cust: 'Fabricator', avail: 840,
    cur: { name: 'Structural tube mill (current state)', demand: 300, avail: 840, variants: 2, unit: 'tubes', flow: ['form', 'weld'], sched: ['slit', 'form', 'cut', 'insp', 'pack'], custInfo: 'info', supInfo: 'info', control: 'Production planning', steps: [
      ['S', 'sup', 'Coil supplier', 'weekly deliveries'], P('slit', 'Slitting', 1.2, 30, 91, 2, 100, 0.5, 100), ['I', 'i1', 900], P('form', 'Forming', 2.2, 75, 84, 1, 100, 0, 100), P('weld', 'Welding', 2.2, 0, 90, 1, 100, 1, 100), ['I', 'i2', 540], P('cut', 'Cut-off and straightening', 2.4, 20, 93, 1, 60, 0, 100),
      ['I', 'i3', 480], P('insp', 'Inspection', 3.6, 0, 95, 2, 1, 2, 0), ['I', 'i4', 330], P('pack', 'Bundling and packing', 4.0, 10, 96, 2, 50, 0, 0), ['I', 'i5', 390], ['SH', 'sh', 0, 'daily'], ['C', 'cust', 'Fabricator', 300]] },
    fut: { name: 'Structural tube mill (future state, target)', demand: 300, avail: 840, variants: 2, unit: 'tubes', pull: true, flow: ['form'], sched: ['form'], custInfo: 'einfo', supInfo: 'einfo', control: 'Production planning',
      bursts: [['form', 'Changeover 75 to 40 min'], ['insp', 'Weld defects']], kanban: [['sm2', 'withdrawal', 'pack']], steps: [
      ['S', 'sup', 'Coil supplier', 'twice a week'], P('slit', 'Slitting', 1.2, 15, 93, 2, 200, 0.5, 100), ['SM', 'sm1', 300, 400], P('form', 'Forming', 2.1, 35, 92, 1, 200, 0, 100), P('weld', 'Welding', 2.1, 0, 94, 1, 200, 0.5, 100), ['F', 'fw', 15, 30], P('cut', 'Cut-off and straightening', 2.4, 10, 94, 1, 100, 0, 100),
      ['F', 'f1', 60, 90], P('insp', 'Inspection', 3.6, 0, 95, 2, 1, 1, 0), ['F', 'f2', 40, 60], P('pack', 'Bundling and packing', 4.0, 6, 96, 2, 50, 0, 0), ['SM', 'sm2', 150, 210], ['SH', 'sh', 0, 'daily'], ['C', 'cust', 'Fabricator', 300]], pace: 'form' } };
  D.KEYS = ['A', 'B', 'C', 'D', 'E'];
  D.defs = defs;
  D.get = function (key, state) {
    var k = key + ':' + (state || 'current'); if (!cache[k]) {
      var d = defs[key], o = JSON.parse(JSON.stringify((state === 'future' ? d.fut : d.cur))); var m = M.build({ name: o.name, state: state === 'future' ? 'future' : 'current', avail: o.avail, variants: o.variants, unit: o.unit, steps: o.steps, flow: o.flow, pull: o.pull, sched: o.sched, custInfo: o.custInfo, supInfo: o.supInfo, control: o.control, bursts: o.bursts, kanban: o.kanban, pace: o.pace, schedLabel: o.schedLabel, pk: o.pk, level: o.level, levelFrom: o.levelFrom });
      if (o.pace) m.nodes.forEach(function (n) { if (n.id === o.pace) n.props.pace = true; });
      m.key = key; cache[k] = m; }
    return M.clone(cache[k]);
  };
  D.title = function (key) { return defs[key].title; };
  D.list = function () { var out = []; D.KEYS.concat(['K']).forEach(function (k) { out.push({ id: k + ':current', name: D.get(k, 'current').name, key: k, state: 'current' }); out.push({ id: k + ':future', name: D.get(k, 'future').name, key: k, state: 'future' }); }); return out; };
  D.blank = function () { return M.build({ name: 'New map', state: 'current', avail: 480, steps: [['S', 'sup', 'Supplier', ''], ['P', 'p1', 'Process 1', 1, 0, 95, 1, 1, 0, 100], ['I', 'i1', 0], ['P', 'p2', 'Process 2', 1, 0, 95, 1, 1, 0, 100], ['C', 'cust', 'Customer', 100]], sched: [] }); };
})(typeof window !== 'undefined' ? window : globalThis);
