/* 5S Workplace Transformation: scenario data. Maintenance workshop is the fully built scenario.
   Everything here is an illustrative teaching model, not a site standard. */
(function (root) {
  "use strict";
  const FS = root.FS = root.FS || {};

  FS.LEVELS = {
    1: { name: "Beginner", blurb: "Twelve items, one workstation. Every decision gets an immediate reason, hints stay on, and cleaning zones show where to look.", hints: true, immediate: true, reasons: true, markers: true },
    2: { name: "Intermediate", blurb: "Twenty-two items, a second station, a duplicate that is not a duplicate, and abnormalities you have to find. Verdicts are immediate, hints are limited to three.", hints: 3, immediate: true, reasons: true, markers: false },
    3: { name: "Advanced", blurb: "Thirty items with uncertain ownership, heavy and calibrated items competing for space, eight hidden abnormalities and no hints. Sort decisions are only checked when you submit them.", hints: 0, immediate: false, reasons: false, markers: false }
  };

  FS.ACTIONS = {
    keep: { name: "Keep", tip: "Needed here, in good condition." },
    relocate: { name: "Relocate", tip: "Needed, but not in the work area." },
    redtag: { name: "Red tag", tip: "Unclear need, ownership or identity. Hold for a decision." },
    repair: { name: "Request repair", tip: "Needed, but not safe or accurate as it is." },
    disposal: { name: "Request disposal", tip: "No use and no value. Authorised waste route." }
  };

  /* Locations. rect is the hotspot; cols/rows make the slot grid. dist = metres from the main workstation (assumption). */
  FS.LOCS = {
    bench:    { name: "Workbench top", short: "Bench", x: 285, y: 292, w: 360, h: 46, cols: 4, rows: 1, cap: 3, dist: 0.5, kind: "open", height: "waist", active: true },
    bdrawer:  { name: "Bench drawer (foam insert)", short: "Bench drawer", x: 478, y: 350, w: 160, h: 58, cols: 3, rows: 2, cap: 6, dist: 0.8, kind: "closed", height: "waist", active: true },
    sboard:   { name: "Shadow board", short: "Shadow board", x: 282, y: 108, w: 316, h: 176, cols: 2, rows: 4, cap: 8, dist: 1.2, kind: "board", height: "eye", active: true },
    cart:     { name: "Point-of-use cart", short: "Cart", x: 598, y: 466, w: 124, h: 70, cols: 2, rows: 2, cap: 4, dist: 2.5, kind: "open", height: "waist", active: true },
    cabinet:  { name: "Tool cabinet", short: "Tool cabinet", x: 52, y: 160, w: 172, h: 258, cols: 2, rows: 4, cap: 8, dist: 3.5, kind: "closed", height: "mixed", active: true },
    clean:    { name: "Cleaning station", short: "Cleaning station", x: 48, y: 470, w: 170, h: 64, cols: 3, rows: 1, cap: 3, dist: 4, kind: "open", height: "waist", active: true },
    bins:     { name: "Parts bins (top shelf)", short: "Parts bins", x: 690, y: 122, w: 240, h: 66, cols: 4, rows: 1, cap: 4, dist: 5, kind: "bin", height: "high", active: true },
    shelfMid: { name: "Spare parts shelf (mid)", short: "Mid shelf", x: 690, y: 214, w: 240, h: 92, cols: 3, rows: 2, cap: 6, dist: 5, kind: "open", height: "mid", active: true },
    shelfLow: { name: "Heavy rack (low)", short: "Heavy rack", x: 690, y: 336, w: 240, h: 86, cols: 2, rows: 2, cap: 4, dist: 5.5, kind: "open", height: "low", active: true },
    chem:     { name: "Chemical cabinet", short: "Chemical cabinet", x: 968, y: 222, w: 84, h: 196, cols: 1, rows: 4, cap: 4, dist: 8, kind: "closed", height: "mixed", active: true },
    rstore:   { name: "Stores room (25 m away)", short: "Stores room", x: 1076, y: 150, w: 112, h: 268, cols: 2, rows: 4, cap: 8, dist: 25, kind: "open", height: "mixed", active: false },
    redtag:   { name: "Red-tag holding area", short: "Red-tag area", x: 940, y: 500, w: 238, h: 190, cols: 4, rows: 3, cap: 12, dist: 7, kind: "hold", height: "low", active: false },
    waste:    { name: "Waste collection", short: "Waste", x: 268, y: 560, w: 132, h: 112, cols: 2, rows: 2, cap: 4, dist: 6, kind: "hold", height: "low", active: false },
    floor:    { name: "Floor", short: "Floor", x: 0, y: 0, w: 0, h: 0, cols: 1, rows: 1, cap: 99, dist: 3.5, kind: "none", height: "floor", active: true }
  };
  /* Locations the learner may use in Set in Order. */
  FS.HOMES = ["sboard", "bdrawer", "cabinet", "bins", "shelfMid", "shelfLow", "chem", "cart", "clean", "rstore", "bench"];

  /* Where the clutter starts. Rectangles in scene units. */
  FS.REGIONS = {
    bench: { x: 296, y: 296, w: 330, h: 26 },
    floor: { x: 250, y: 592, w: 150, h: 70, alt: [{ x: 740, y: 590, w: 150, h: 60 }, { x: 410, y: 612, w: 120, h: 60 }] },
    cabinet: { x: 70, y: 190, w: 140, h: 210 },
    shelfMid: { x: 700, y: 226, w: 220, h: 70 },
    cart: { x: 610, y: 478, w: 100, h: 44 }
  };

  /* Items. best = correct Stage 1 action. alt = acceptable but weaker. h = Stage 2 home quality (1 best). */
  const I = (o) => o;
  FS.ITEMS = [
    I({ id: "wrench13", name: "13 mm open-end wrench (Station A)", g: "wrench", cat: "hand", cond: "Good", freq: "daily", wt: 0.2, lvl: 1, reg: "bench", purpose: "Guard and housing fasteners at Station A, every shift.", best: "keep", alt: [], crit: false, why: "Used every shift and in good condition. It stays, and it needs one fixed home on the shadow board.", h: { sboard: 1, cart: 0.8, bdrawer: 0.7, cabinet: 0.5, bench: 0.3 } }),
    I({ id: "screwdrivers", name: "Screwdriver set (flat and Phillips)", g: "driver", cat: "hand", cond: "Good", freq: "daily", wt: 0.6, lvl: 1, reg: "bench", purpose: "Cover plates, terminals and guards.", best: "keep", alt: [], crit: false, why: "Daily use, good condition. Keep, and hang it where it is seen.", h: { sboard: 1, cart: 0.8, bdrawer: 0.7, cabinet: 0.5, bench: 0.3 } }),
    I({ id: "hammer", name: "Ball-peen hammer", g: "hammer", cat: "hand", cond: "Good", freq: "weekly", wt: 0.9, lvl: 1, reg: "bench", purpose: "Seating bearings and drifting pins.", best: "keep", alt: [], crit: false, why: "Used most weeks and sound. Keep it in the work area.", h: { sboard: 1, cart: 0.7, cabinet: 0.8, bdrawer: 0.5, bench: 0.3 } }),
    I({ id: "caliper", name: "Digital caliper, 150 mm", g: "caliper", cat: "prec", cond: "Good, calibrated", freq: "daily", wt: 0.3, lvl: 1, reg: "bench", purpose: "Shaft and bore checks on every repair.", best: "keep", alt: [], crit: false, why: "Calibrated and used daily. Keep it, but protect it from swarf and knocks. It does not belong loose on the bench.", h: { bdrawer: 1, cabinet: 0.8, cart: 0.45 } }),
    I({ id: "micrometer", name: "Micrometer 0-25 mm, frame bent", g: "micro", cat: "prec", cond: "Damaged", freq: "daily", wt: 0.4, lvl: 1, reg: "bench", purpose: "Normally used daily for shaft diameters. The frame is bent and the anvil does not close flush.", best: "repair", alt: ["redtag"], crit: true, why: "A damaged measuring instrument gives readings nobody can trust. Take it out of use and request an assessment (repair or calibration check). Binning it loses a tool you still need, and leaving it keeps a false reading in circulation.", h: {} }),
    I({ id: "oldgauge", name: "Pressure gauge, superseded model", g: "gauge", cat: "spare", cond: "Obsolete", freq: "never", wt: 0.5, lvl: 1, reg: "shelfMid", purpose: "Fits a pack that was replaced. No equipment on site uses it.", best: "redtag", alt: [], crit: false, why: "Obsolete, but it is a company asset. Red tag it so someone with authority approves the disposition (return, sell or scrap).", h: {} }),
    I({ id: "oilrag", name: "Oil-soaked rags", g: "rag", cat: "waste", cond: "Contaminated", freq: "never", wt: 0.8, lvl: 1, reg: "floor", purpose: "Left from the last repair.", best: "disposal", alt: [], crit: true, why: "No use, and a fire and slip hazard. Request disposal through the oily-waste route, not the general bin.", h: {} }),
    I({ id: "cardboard", name: "Flattened cardboard and packaging", g: "box", cat: "waste", cond: "Scrap", freq: "never", wt: 0.5, lvl: 1, reg: "floor", purpose: "Packaging from the last parts delivery.", best: "disposal", alt: [], crit: false, why: "Nothing to decide here: scrap packaging goes to waste collection.", h: {} }),
    I({ id: "glasses", name: "Safety glasses", g: "glasses", cat: "ppe", cond: "Good", freq: "daily", wt: 0.1, lvl: 1, reg: "bench", purpose: "Required for every task in this workshop.", best: "keep", alt: [], crit: false, why: "Required PPE, used all shift. Keep at the point of use.", h: { bdrawer: 1, cart: 0.9, cabinet: 0.5, bench: 0.3 } }),
    I({ id: "boltpile", name: "Loose bolts and nuts, mixed sizes", g: "bolts", cat: "fast", cond: "Good", freq: "weekly", wt: 1.5, lvl: 1, reg: "bench", purpose: "Replacement fasteners for guards and housings.", best: "keep", alt: [], crit: false, why: "Needed, but they must be sorted into bins. That is a Set in Order job, not a Sort job.", h: { bins: 1, cart: 0.6, cabinet: 0.5, bdrawer: 0.6 } }),
    I({ id: "oilcan", name: "Machine oil can, 1 L", g: "oilcan", cat: "chem", cond: "Good", freq: "weekly", wt: 1, lvl: 1, reg: "bench", purpose: "Lubricating the drill press quill and slide.", best: "keep", alt: [], crit: false, why: "Used most weeks. Keep it, but lubricants belong in the chemical cabinet.", h: { chem: 1 } }),
    I({ id: "sealkit", name: "Seal kit for hydraulic pack (spare)", g: "sealkit", cat: "spare", cond: "New", freq: "monthly", wt: 0.4, lvl: 1, reg: "bench", purpose: "Fitted at the monthly hydraulic service.", best: "relocate", alt: ["keep"], crit: false, why: "Needed, but fitted about once a month. It does not earn bench space. Move it to storage and bin it by part number.", h: { rstore: 1, bins: 0.9, shelfMid: 0.8, cabinet: 0.6 } }),

    I({ id: "torque1", name: "Torque wrench 20-100 N\u00B7m (Station A)", g: "torque", cat: "prec", cond: "Good, calibrated", freq: "daily", wt: 1.2, lvl: 2, reg: "bench", purpose: "Torque on pump housings at Station A, every shift.", best: "keep", alt: [], crit: false, why: "Calibrated and used every shift at Station A.", h: { bdrawer: 1, cabinet: 0.7, cart: 0.5 } }),
    I({ id: "torque2", name: "Torque wrench 20-100 N\u00B7m (second unit)", g: "torque", cat: "prec", cond: "Good, calibrated", freq: "daily", wt: 1.2, lvl: 2, reg: "cabinet", purpose: "Station B (the hydraulic pack stand) has no torque wrench of its own, and both stations torque housings every shift.", best: "keep", alt: [], crit: false, why: "It looks like a duplicate, but two stations each use one every shift. Check actual need before tagging a duplicate.", h: { cart: 1, cabinet: 0.6, bdrawer: 0.8 } }),
    I({ id: "wrench13s", name: "13 mm open-end wrench (Station B)", g: "wrench", cat: "hand", cond: "Good", freq: "daily", wt: 0.2, lvl: 2, reg: "cart", purpose: "Guard fasteners at the hydraulic pack stand.", best: "keep", alt: [], crit: false, why: "Station B's own wrench, used every shift.", h: { cart: 1, sboard: 0.8, bdrawer: 0.7, cabinet: 0.5, bench: 0.3 } }),
    I({ id: "wrench13c", name: "13 mm open-end wrench (extra copy)", g: "wrench", cat: "hand", cond: "Good", freq: "rare", wt: 0.2, lvl: 2, reg: "bench", purpose: "Station A and Station B each have their own 13 mm wrench. This one has no assigned user.", best: "redtag", alt: ["relocate"], crit: false, why: "Both stations are covered. This third copy has no user, so tag it and let someone decide whether it is redeployed or removed.", h: {} }),
    I({ id: "solvent", name: "Parts-wash solvent, 4 L", g: "jug", cat: "chem", cond: "Good, labelled", freq: "weekly", wt: 4.2, lvl: 2, reg: "shelfMid", purpose: "Degreasing bearings and housings.", best: "keep", alt: [], crit: false, why: "Used weekly. Keep it, in the chemical cabinet.", h: { chem: 1 } }),
    I({ id: "cord", name: "Extension lead, cracked insulation", g: "cord", cat: "elec", cond: "Damaged", freq: "weekly", wt: 0.8, lvl: 2, reg: "floor", purpose: "Powers the portable lamp.", best: "disposal", alt: ["redtag"], crit: true, why: "Cracked insulation exposes conductors. Take it out of service now; a damaged lead is scrapped, not patched.", h: {} }),
    I({ id: "filters", name: "Hydraulic filter elements, old model", g: "filters", cat: "spare", cond: "Obsolete", freq: "never", wt: 1.2, lvl: 2, reg: "shelfMid", purpose: "The pack was upgraded. These fit nothing on site.", best: "redtag", alt: [], crit: false, why: "They may have return or scrap value, so tag for an approved disposition rather than binning.", h: {} }),
    I({ id: "bearingbox", name: "Bearing 6205, box of four", g: "bearbox", cat: "spare", cond: "New", freq: "weekly", wt: 0.6, lvl: 2, reg: "shelfMid", purpose: "Replacement bearings for the drill press and pack.", best: "keep", alt: [], crit: false, why: "Used most weeks. Keep, and bin by part number.", h: { bins: 1, shelfMid: 0.9, cabinet: 0.6, cart: 0.5 } }),
    I({ id: "unknownjar", name: "Unlabelled jar, clear liquid", g: "jar", cat: "unknown", cond: "Unknown", freq: "never", wt: 0.5, lvl: 2, reg: "shelfMid", purpose: "Nobody can say what it is or whose it is.", best: "redtag", alt: [], crit: true, why: "Do not use it, smell it or pour it away. Red tag and quarantine it so the safety team can identify it and choose the route.", h: {} }),
    I({ id: "gloves", name: "Nitrile gloves, box", g: "gloves", cat: "ppe", cond: "Good", freq: "daily", wt: 0.3, lvl: 2, reg: "cart", purpose: "Handling oil and solvent.", best: "keep", alt: [], crit: false, why: "Required PPE for oil and solvent. Keep at the point of use.", h: { cart: 1, bdrawer: 0.9, cabinet: 0.5, bench: 0.3 } }),

    I({ id: "jack", name: "Hydraulic bottle jack, 5 t", g: "jack", cat: "heavy", cond: "Good", freq: "weekly", wt: 12, lvl: 3, reg: "floor", purpose: "Lifting the pack housing for seal changes.", best: "keep", alt: [], crit: false, why: "Used weekly. At 12 kg it must live low, not on a shelf you lift it down from.", h: { shelfLow: 1 } }),
    I({ id: "gearbox", name: "Spare gearbox, 22 kg", g: "gearbox", cat: "heavy", cond: "Good, critical spare", freq: "monthly", wt: 22, lvl: 3, reg: "floor", purpose: "Critical spare for the drill press. Lead time is long.", best: "keep", alt: ["relocate"], crit: false, why: "A critical spare, so it stays on site. It goes on the lowest rack because of its weight.", h: { shelfLow: 1, rstore: 0.7 } }),
    I({ id: "puller", name: "3-jaw bearing puller, one arm bent", g: "puller", cat: "hand", cond: "Damaged", freq: "weekly", wt: 2.4, lvl: 3, reg: "cabinet", purpose: "Pulling bearings off shafts.", best: "repair", alt: ["redtag"], crit: false, why: "Used weekly, so you still need one. A bent arm slips under load. Remove it and request repair or replacement.", h: {} }),
    I({ id: "grinder", name: "Angle grinder, guard missing", g: "grinder", cat: "power", cond: "Unsafe", freq: "weekly", wt: 2.1, lvl: 3, reg: "bench", purpose: "Cutting and deburring. The disc guard has been removed.", best: "repair", alt: ["redtag"], crit: true, why: "A grinder without its guard is an injury waiting for a Tuesday. Remove it from use and request the guard be restored.", h: {} }),
    I({ id: "multimeter", name: "Multimeter, calibration overdue", g: "meter", cat: "prec", cond: "Out of calibration", freq: "weekly", wt: 0.4, lvl: 3, reg: "cabinet", purpose: "Electrical checks. The calibration sticker date has passed.", best: "repair", alt: ["redtag"], crit: true, why: "An instrument past its calibration date cannot be trusted for safety checks. Remove from use and request calibration.", h: {} }),
    I({ id: "oldtools", name: "Box of worn hand tools, no owner", g: "toolbox", cat: "hand", cond: "Unknown ownership", freq: "rare", wt: 4, lvl: 3, reg: "floor", purpose: "Nobody on either shift claims it. It may belong to a contractor.", best: "redtag", alt: [], crit: false, why: "Ownership is uncertain, so neither keep nor bin it. Tag it with a date so the owner can claim it or the area can decide.", h: {} }),
    I({ id: "feeler", name: "Feeler gauge set", g: "feeler", cat: "prec", cond: "Good", freq: "weekly", wt: 0.1, lvl: 3, reg: "cabinet", purpose: "Setting clearances on the pack coupling.", best: "keep", alt: [], crit: false, why: "Used weekly and in good condition. Protect it in a drawer.", h: { cabinet: 1, bdrawer: 0.9, cart: 0.4 } }),
    I({ id: "greasegun", name: "Grease gun", g: "grease", cat: "lube", cond: "Good", freq: "daily", wt: 1.1, lvl: 3, reg: "cart", purpose: "Greasing bearings at both stations.", best: "keep", alt: [], crit: false, why: "Used every shift. Keep it near both stations.", h: { cart: 1, shelfMid: 0.6, cabinet: 0.5 } })
  ];

  FS.USES = { daily: 1.5, weekly: 0.4, monthly: 0.1, rare: 0.02, never: 0 };

  /* Cleaning zones, dirt spots and abnormalities. */
  FS.ZONES = {
    bench: { name: "Workbench", energized: false, x: 280, y: 296, w: 370, h: 130 },
    cabinet: { name: "Tool cabinet", energized: false, x: 40, y: 140, w: 195, h: 290 },
    shelves: { name: "Spare parts shelves", energized: false, x: 680, y: 100, w: 260, h: 330 },
    floor: { name: "Floor", energized: false, x: 0, y: 450, w: 1200, h: 270 },
    m01: { name: "Drill press (M-01)", energized: true, x: 420, y: 440, w: 160, h: 250 },
    m02: { name: "Hydraulic pack (M-02)", energized: true, x: 745, y: 460, w: 140, h: 230 }
  };
  /* kind: dust (cloth), oil (degreaser), debris (broom), residue (do not touch). lvl = lowest level that has it. */
  FS.SPOTS = [
    { id: "b1", z: "bench", x: 330, y: 342, r: 26, k: "dust", lvl: 1 }, { id: "b2", z: "bench", x: 440, y: 342, r: 30, k: "oil", lvl: 1 }, { id: "b3", z: "bench", x: 560, y: 342, r: 24, k: "debris", lvl: 2 }, { id: "b4", z: "bench", x: 610, y: 410, r: 22, k: "oil", lvl: 3 },
    { id: "c1", z: "cabinet", x: 110, y: 250, r: 28, k: "dust", lvl: 1 }, { id: "c2", z: "cabinet", x: 170, y: 340, r: 30, k: "oil", lvl: 1, ab: "tool" }, { id: "c3", z: "cabinet", x: 90, y: 395, r: 24, k: "debris", lvl: 2 },
    { id: "s1", z: "shelves", x: 760, y: 306, r: 28, k: "dust", lvl: 1 }, { id: "s2", z: "shelves", x: 880, y: 188, r: 26, k: "dust", lvl: 2 }, { id: "s3", z: "shelves", x: 800, y: 422, r: 30, k: "debris", lvl: 2 },
    { id: "f1", z: "floor", x: 330, y: 520, r: 36, k: "debris", lvl: 1 }, { id: "f2", z: "floor", x: 640, y: 600, r: 40, k: "debris", lvl: 1 }, { id: "f3", z: "floor", x: 950, y: 462, r: 34, k: "oil", lvl: 2 }, { id: "f4", z: "floor", x: 160, y: 640, r: 30, k: "residue", lvl: 1, ab: "residue" }, { id: "f5", z: "floor", x: 700, y: 690, r: 30, k: "debris", lvl: 3 },
    { id: "m1a", z: "m01", x: 545, y: 640, r: 30, k: "dust", lvl: 1 }, { id: "m1b", z: "m01", x: 501, y: 486, r: 30, k: "oil", lvl: 1, ab: "guard" }, { id: "m1c", z: "m01", x: 548, y: 508, r: 26, k: "dust", lvl: 1, ab: "belt" }, { id: "m1d", z: "m01", x: 520, y: 682, r: 28, k: "debris", lvl: 3 },
    { id: "m2a", z: "m02", x: 780, y: 622, r: 30, k: "dust", lvl: 1 }, { id: "m2b", z: "m02", x: 818, y: 606, r: 32, k: "oil", lvl: 1, ab: "leak" }, { id: "m2c", z: "m02", x: 772, y: 512, r: 24, k: "dust", lvl: 1, ab: "pm" }, { id: "m2d", z: "m02", x: 856, y: 676, r: 26, k: "oil", lvl: 3 },
    { id: "x1", z: "floor", x: 705, y: 640, r: 28, k: "dust", lvl: 3, ab: "floorcrack" }, { id: "x2", z: "cabinet", x: 100, y: 300, r: 26, k: "dust", lvl: 3, ab: "drawer" }
  ];
  /* Abnormalities. need = responses that must be chosen. wrong = never appropriate. unsafe = zone cannot be cleaned further until isolated. */
  FS.ABN = {
    leak: { name: "Hydraulic oil leak at hose fitting (M-02)", z: "m02", x: 818, y: 606, lvl: 1, crit: true, unsafe: true, need: ["report", "tag", "isolate", "maint"], wrong: [], why: "A pressurised hydraulic leak on powered equipment. It needs isolation through the authorised lock-out procedure, a tag, a report and a maintenance request. You do not tighten fittings yourself." },
    guard: { name: "Loose guard fastener on drill press belt guard (M-01)", z: "m01", x: 501, y: 486, lvl: 1, crit: true, unsafe: true, need: ["tag", "isolate", "maint"], wrong: [], why: "A guard that can shift exposes a moving belt. Isolate through the authorised procedure, tag it and request maintenance. Do not operate the machine and do not tighten it on a live machine." },
    tool: { name: "Cracked hex key set in cabinet", z: "cabinet", x: 170, y: 340, lvl: 1, crit: false, unsafe: false, need: ["report", "tag"], wrong: ["isolate"], why: "Remove it from use and tag it. There is no equipment to isolate, so an isolation request is the wrong tool." },
    residue: { name: "Unidentified residue on the floor", z: "floor", x: 160, y: 640, lvl: 1, crit: true, unsafe: false, need: ["report", "tag"], wrong: ["maint"], why: "Do not touch or wipe it. Report and tag it so the safety team identifies it. Maintenance cannot fix an unknown material." },
    belt: { name: "Drive belt cracking at M-01 (wear indication)", z: "m01", x: 548, y: 508, lvl: 1, crit: false, unsafe: false, need: ["report", "maint"], wrong: [], why: "A wear indication, not yet a failure. Report it and request maintenance before it fails in production." },
    pm: { name: "No inspection identification on M-02", z: "m02", x: 772, y: 512, lvl: 1, crit: false, unsafe: false, need: ["report", "maint"], wrong: ["isolate"], why: "The equipment has no PM tag, so nobody can tell when it was last inspected. Report it and request maintenance to inspect and tag it." },
    floorcrack: { name: "Broken floor edge near the aisle (trip hazard)", z: "floor", x: 705, y: 640, lvl: 3, crit: false, unsafe: false, need: ["report", "maint"], wrong: ["isolate"], why: "A trip hazard in the walkway. Report it and request a facilities repair. Cone it off until it is done." },
    drawer: { name: "Cabinet drawer stop broken", z: "cabinet", x: 100, y: 300, lvl: 3, crit: false, unsafe: false, need: ["tag", "maint"], wrong: ["isolate"], why: "The drawer can come out onto a foot. Tag it out of use and request maintenance." }
  };
  FS.RESP = { report: "Report", tag: "Tag", isolate: "Isolate through authorised procedure", maint: "Request maintenance" };
  FS.TOOLS = { cloth: { name: "Cloth", fits: "dust" }, degreaser: { name: "Degreaser", fits: "oil" }, broom: { name: "Broom and pan", fits: "debris" } };

  /* Stage 4 content. */
  FS.LABELS = {
    sboard: { text: "SHADOW BOARD - HAND TOOLS", opts: ["SHADOW BOARD - HAND TOOLS", "GENERAL STORAGE", "SPARE PARTS", "MISC"], sym: "tool" },
    bdrawer: { text: "BENCH DRAWER - INSTRUMENTS AND PPE", opts: ["BENCH DRAWER - INSTRUMENTS AND PPE", "OFFICE SUPPLIES", "SCRAP", "MISC"], sym: "prec" },
    cabinet: { text: "TOOL CABINET - TOOLS AND INSTRUMENTS", opts: ["TOOL CABINET - TOOLS AND INSTRUMENTS", "BREAK ROOM", "CLEANING", "MISC"], sym: "tool" },
    bins: { text: "PARTS BINS - FASTENERS AND BEARINGS", opts: ["PARTS BINS - FASTENERS AND BEARINGS", "CHEMICALS", "WASTE", "MISC"], sym: "spare" },
    shelfMid: { text: "SPARE PARTS SHELF", opts: ["SPARE PARTS SHELF", "HEAVY ITEMS", "FLAMMABLES", "MISC"], sym: "spare" },
    shelfLow: { text: "HEAVY ITEMS - LOW RACK", opts: ["HEAVY ITEMS - LOW RACK", "PPE", "SMALL PARTS", "MISC"], sym: "heavy" },
    chem: { text: "CHEMICAL CABINET - LUBRICANTS AND SOLVENTS", opts: ["CHEMICAL CABINET - LUBRICANTS AND SOLVENTS", "FIRST AID", "TOOLS", "MISC"], sym: "chem" },
    cart: { text: "POINT-OF-USE CART - STATION B", opts: ["POINT-OF-USE CART - STATION B", "SCRAP CART", "RED-TAG CART", "MISC"], sym: "tool" },
    clean: { text: "CLEANING STATION", opts: ["CLEANING STATION", "TOOL CRIB", "PARTS", "MISC"], sym: "clean" },
    rstore: { text: "STORES ROOM - INFREQUENT ITEMS", opts: ["STORES ROOM - INFREQUENT ITEMS", "DAILY TOOLS", "SCRAP", "MISC"], sym: "spare" }
  };
  FS.SYMBOLS = { tool: "Tool", prec: "Precision instrument", chem: "Chemical", heavy: "Heavy (lift low)", spare: "Spare part", clean: "Cleaning", ppe: "PPE" };
  FS.COLORS = { yellow: "#E8B923", white: "#ECE9E2", red: "#C8392B", blue: "#2F6FB5", green: "#2E8B57", hazard: "#E8B923", none: "" };
  FS.FLOORZ = {
    aisle: { name: "Main aisle and walkway", std: "yellow", rect: { x: 20, y: 698, w: 1160, h: 16 } },
    work: { name: "Bench work cell", std: "white", rect: { x: 266, y: 436, w: 330, h: 36 } },
    machines: { name: "Machine footprints (M-01, M-02)", std: "white", rect: { x: 430, y: 440, w: 470, h: 252 } },
    redtag: { name: "Red-tag holding area", std: "red", rect: { x: 930, y: 490, w: 258, h: 210 } },
    waste: { name: "Waste collection", std: "blue", rect: { x: 258, y: 552, w: 152, h: 130 } },
    chem: { name: "Chemical cabinet clearance", std: "hazard", rect: { x: 950, y: 430, w: 120, h: 50 } },
    cleaning: { name: "Cleaning station", std: "green", rect: { x: 36, y: 540, w: 196, h: 140 } }
  };
  FS.STD_LEGEND = [["yellow", "Aisles and walkways"], ["white", "Benches, equipment and work-cell footprints"], ["red", "Red-tag, quarantine and defective items"], ["blue", "Waste and scrap containers"], ["green", "Cleaning and housekeeping"], ["hazard", "Hazard clearance (yellow and black stripes)"]];

  FS.ROLES = ["Operator", "Maintenance technician", "Cleaning contractor", "Area supervisor"];
  FS.FREQS = ["Every shift", "Weekly", "Monthly"];
  FS.CLEAN = [
    { id: "bench", name: "Workbench and drawer", role: "Operator", freq: "Every shift" },
    { id: "cabinet", name: "Tool cabinet", role: "Operator", freq: "Weekly" },
    { id: "shelves", name: "Spare parts shelves", role: "Operator", freq: "Weekly" },
    { id: "floor", name: "Floor and aisles", role: "Cleaning contractor", freq: "Every shift" },
    { id: "wipe", name: "Equipment exterior wipe-down (machine stopped)", role: "Operator", freq: "Every shift" },
    { id: "deep", name: "Equipment internal cleaning, guards off (isolated)", role: "Maintenance technician", freq: "Weekly" }
  ];
  FS.INSPECT = [
    { id: "guards", name: "Guards fitted and fasteners tight", role: "Operator", freq: "Every shift" },
    { id: "leaks", name: "Hoses, fittings and oil leaks", role: "Operator", freq: "Every shift" },
    { id: "board", name: "Shadow board and drawers complete", role: "Operator", freq: "Every shift" },
    { id: "pm", name: "Equipment inspection tags current", role: "Maintenance technician", freq: "Monthly" },
    { id: "redtag", name: "Red-tag area: every tag has an owner and date", role: "Area supervisor", freq: "Weekly" },
    { id: "floor", name: "Floor markings and aisle edges", role: "Area supervisor", freq: "Weekly" }
  ];
  FS.CONDITION = [
    { t: "Every tool is on its outline or in its labelled location.", ok: true },
    { t: "The bench top is clear except for the current job.", ok: true },
    { t: "Floors are free of oil and debris and aisles are clear.", ok: true },
    { t: "Chemicals are in the chemical cabinet, labelled, door closed.", ok: true },
    { t: "Heavy items are on the lowest rack.", ok: true },
    { t: "Guards are fitted and fasteners are tight on all equipment.", ok: true },
    { t: "The red-tag area holds only tagged items, each with an owner and date.", ok: true },
    { t: "Spare tools may be kept on the bench for convenience.", ok: false },
    { t: "Items waiting for a decision can sit in the aisle.", ok: false },
    { t: "Absorbent pads can stay under a leak until the next audit.", ok: false }
  ];
  FS.ESC = [
    { id: "safety", name: "Safety hazard (missing guard, live leak)", who: "Team leader (stops the job)", when: "Immediately" },
    { id: "defect", name: "Equipment defect, no immediate hazard", who: "Maintenance", when: "Same shift" },
    { id: "unknown", name: "Unknown material", who: "Safety team", when: "Immediately" },
    { id: "house", name: "Housekeeping drift", who: "Operator corrects", when: "Same shift" }
  ];
  FS.ESC_WHO = ["Team leader (stops the job)", "Maintenance", "Safety team", "Operator corrects", "Area supervisor"];
  FS.ESC_WHEN = ["Immediately", "Same shift", "Within 1 week", "Next audit"];
  FS.RETURN = [
    { t: "Return every tool to its outline or location after each use.", ok: true },
    { t: "Count tools at shift handover against the shadow board.", ok: true },
    { t: "Report a missing tool to the team leader before leaving the shift.", ok: true },
    { t: "Log any tool that leaves the area.", ok: true },
    { t: "Tag and remove a damaged tool the moment it is found.", ok: true },
    { t: "Tools may stay on the bench between jobs on the same day.", ok: false },
    { t: "Personal duplicate tools can be kept in the bench drawer.", ok: false },
    { t: "The team leader returns stray tools at the end of the week.", ok: false }
  ];

  /* Stage 5: eight operating periods. Options: best / ok / poor. */
  FS.OPT = {
    coach: "Coach the person involved", standard: "Update the standard", ownership: "Clarify who owns it", visual: "Correct the visual control", training: "Improve training for the area", followup: "Assign a follow-up action with owner and date", audit: "Run a layered audit", investigate: "Investigate the recurring cause", ignore: "Leave it, production is busy", blame: "Reprimand the operator"
  };
  FS.EVENTS = [
    { k: "tool", title: "A tool is not returned", text: "End of the night shift: the 13 mm wrench is on the bench and its outline on the shadow board is empty. The day shift lost four minutes looking for it.", dev: "item", item: "wrench13", opts: { best: ["standard"], ok: ["coach", "visual"], poor: ["ignore", "blame"] }, list: ["standard", "coach", "visual", "ignore", "blame"], why: { standard: "The outline made the gap visible, but nothing in the standard says who counts tools at handover. Adding a shift-end count to the tool return standard stops it depending on memory.", coach: "Coaching fixes today. Without a standard step it relies on memory next week.", visual: "The outline already exists. The gap is a missing handover check, not a missing visual.", ignore: "The wrench is still out and the habit spreads.", blame: "A reprimand teaches people to hide missing tools." } },
    { k: "newhire", title: "A new employee uses the workstation", text: "A new technician from another site starts. By midday the hammer and pliers are in the wrong drawer and two bins are mixed.", dev: "items", items: ["hammer", "screwdrivers"], opts: { best: ["training"], ok: ["coach", "ownership"], poor: ["ignore", "blame"] }, list: ["training", "coach", "ownership", "ignore", "blame"], why: { training: "The standard exists, but nobody walked this person through it. A short on-the-job instruction on the five rules of this area closes the gap for every new starter.", coach: "Helpful today, but a one-off. The next new starter gets the same surprise.", ownership: "Naming an area owner helps, but it does not teach the new person the standard.", ignore: "The workstation drifts back within days.", blame: "They were never shown the standard." } },
    { k: "label", title: "A storage location becomes unclear", text: "The label on the parts bin has peeled and two bins now read the same. Seal kits keep ending up with the bearings.", dev: "label", opts: { best: ["visual"], ok: ["standard", "coach"], poor: ["ignore"] }, list: ["visual", "standard", "coach", "ignore"], why: { visual: "The fault is in the visual control. Fix the label so each bin reads differently and cannot be mistaken from a metre away.", standard: "Rewriting the standard does not repair a peeled label.", coach: "People are following a confusing label, so coaching misses the cause.", ignore: "Misplaced parts keep adding search time." } },
    { k: "clean", title: "A cleaning round is missed", text: "A shift change swallowed the end-of-shift clean. Swarf and oil are back on the bench and floor.", dev: "dirt", opts: { best: ["ownership"], ok: ["audit", "followup"], poor: ["ignore", "blame"] }, list: ["ownership", "audit", "followup", "ignore", "blame"], why: { ownership: "Nobody was clearly named for the handover clean. Naming the owner and the time on the cleaning schedule closes it.", audit: "An audit shows the gap but does not assign the clean.", followup: "A follow-up action helps once, but the owner for next time is still unclear.", ignore: "Dirt hides the next leak.", blame: "Without clear ownership, you are blaming whoever was nearest." } },
    { k: "material", title: "Material is placed in the wrong location", text: "A delivery of solvent is left on the open bench because the chemical cabinet looked full.", dev: "item", item: "solvent", opts: { best: ["visual"], ok: ["coach", "standard"], poor: ["ignore"] }, list: ["visual", "coach", "standard", "ignore"], why: { visual: "Mark the receiving and overflow positions for chemicals so a full cabinet has a clear next step. The bench is not an option.", coach: "Coaching says where not to put it, but not where to put it.", standard: "The standard already says chemicals go in the cabinet. It does not say what to do when full.", ignore: "Flammable liquid on an open bench is a safety finding, not a housekeeping one." } },
    { k: "recur", title: "The same oil leak is back", text: "The hydraulic pack is leaking again, and cleaning it is now a weekly job.", dev: "dirt2", opts: { best: ["investigate"], ok: ["followup"], poor: ["coach", "ignore", "visual"] }, list: ["investigate", "followup", "coach", "ignore", "visual"], why: { investigate: "A recurring leak is a symptom. Ask why it keeps returning (fitting, hose age, torque) with maintenance before wiping it again.", followup: "A follow-up is fine, but nobody has asked why it recurs.", coach: "Operators did nothing wrong here.", ignore: "Cleaning without asking why is the loop you cleaned your way out of.", visual: "A sign on a leak is not a fix." } },
    { k: "demand", title: "Production demand increases", text: "A rush order doubles pump repairs for three weeks. Temporary stock fills the bench and the aisle.", dev: "demand", opts: { best: ["standard"], ok: ["followup", "training"], poor: ["ignore"] }, list: ["standard", "followup", "training", "ignore"], why: { standard: "Higher volume changes what the area needs. Update the standard: add a staging position and a bin quantity so the extra stock has a home.", followup: "A follow-up helps, but the workplace needs its standard changed now.", training: "People know the standard. The standard no longer fits the demand.", ignore: "Without a home for the extra stock, the aisle becomes storage." } },
    { k: "findings", title: "Audit findings remain unresolved", text: "The last audit logged four findings. Three weeks later, two have no owner and nobody has looked at them.", dev: "findings", opts: { best: ["followup"], ok: ["audit", "ownership"], poor: ["ignore", "blame"] }, list: ["followup", "audit", "ownership", "ignore", "blame"], why: { followup: "A finding without an owner and a date is a note. Assign both and review progress at the next area meeting.", audit: "Another audit just adds findings to the pile.", ownership: "Naming ownership is needed, but it also needs due dates and a review.", ignore: "Findings that nobody reviews tell people that the audit does not matter.", blame: "Blame teaches people to avoid audits." } }
  ];

  /* Audit: five questions per category. ev(m) gives {frac, text}. crit marks safety-related questions. */
  FS.AUDIT = [
    { c: "Sort", id: "S1", q: "Unnecessary items are absent from the work areas.", crit: false },
    { c: "Sort", id: "S2", q: "Red-tagged items each have a recorded disposition request.", crit: false },
    { c: "Sort", id: "S3", q: "Damaged or out-of-calibration tools are out of service.", crit: true },
    { c: "Sort", id: "S4", q: "Chemicals and unknown materials are controlled.", crit: true },
    { c: "Sort", id: "S5", q: "Duplicates match actual need (no surplus copies).", crit: false },
    { c: "Set in Order", id: "O1", q: "Every necessary item has a designated location.", crit: false },
    { c: "Set in Order", id: "O2", q: "Items used every shift are within reach of the workstation.", crit: false },
    { c: "Set in Order", id: "O3", q: "Heavy items are stored low.", crit: true },
    { c: "Set in Order", id: "O4", q: "Instruments and chemicals are protected and stored correctly.", crit: true },
    { c: "Set in Order", id: "O5", q: "Items are where they belong right now.", crit: false },
    { c: "Shine", id: "H1", q: "Work surfaces and floors are clean.", crit: false },
    { c: "Shine", id: "H2", q: "Cleaning included inspection: abnormalities were found.", crit: false },
    { c: "Shine", id: "H3", q: "Abnormalities found were tagged and escalated.", crit: true },
    { c: "Shine", id: "H4", q: "Cleaning materials are at the cleaning station.", crit: false },
    { c: "Shine", id: "H5", q: "Sources of contamination are not recurring.", crit: false },
    { c: "Standardize", id: "Z1", q: "Locations carry labels and outlines.", crit: false },
    { c: "Standardize", id: "Z2", q: "Floor markings follow the site standard.", crit: false },
    { c: "Standardize", id: "Z3", q: "Cleaning and inspection responsibilities and frequencies are defined.", crit: false },
    { c: "Standardize", id: "Z4", q: "A standard condition (photo) exists.", crit: false },
    { c: "Standardize", id: "Z5", q: "Escalation and tool-return rules are defined.", crit: false },
    { c: "Sustain", id: "T1", q: "Audits are run on schedule.", crit: false },
    { c: "Sustain", id: "T2", q: "Corrective actions are assigned and followed up.", crit: false },
    { c: "Sustain", id: "T3", q: "New and changed staff are trained to the standard.", crit: false },
    { c: "Sustain", id: "T4", q: "Standards are updated when conditions change.", crit: false },
    { c: "Sustain", id: "T5", q: "Ownership is clear and recurring problems are investigated.", crit: false }
  ];
  FS.RUBRIC = ["Not in place", "Started, mostly not working", "Partly in place, clear gaps", "Mostly in place, minor gaps", "Fully in place and holding"];

  FS.STAGES = [
    { n: 1, jp: "Seiri", name: "Sort", set: "Sort", obj: "Remove what is not needed from the work area. Decide each item on its use and condition, not on how it looks." },
    { n: 2, jp: "Seiton", name: "Set in Order", set: "Set in Order", obj: "Give every necessary item one logical home near where it is used, safe to lift and easy to see." },
    { n: 3, jp: "Seiso", name: "Shine", set: "Shine", obj: "Clean as inspection. Find what dirt was hiding, and escalate unsafe conditions through the authorised procedure." },
    { n: 4, jp: "Seiketsu", name: "Standardize", set: "Standardize", obj: "Make the improved condition visible and repeatable: labels, outlines, floor markings, responsibilities and rules." },
    { n: 5, jp: "Shitsuke", name: "Sustain", set: "Sustain", obj: "Run eight operating periods and respond to what drifts. Then audit the workplace honestly and plan the follow-up." }
  ];
})(typeof window !== "undefined" ? window : globalThis);
