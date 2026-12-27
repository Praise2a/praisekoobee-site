/* Poka-Yoke: The Error-Proofing Factory. Manufacturing data: stations, failure modes, toolbox, missions, concepts.
   No DOM, no three.js. Every number is an illustrative training assumption, not data from a real plant. */
(function (root) {
  "use strict";
  const D = {};
  D.VERSION = 1;
  D.UNIT_VALUE = 120;      // illustrative value of one finished assembly, $
  D.LINE_RATE = 38;        // illustrative cost of a stopped line, $ per minute
  D.HOLD_COST = 6;         // handling cost of one false alarm hold, $
  D.WHERE_MULT = { source: 0.5, self: 1, succ: 1.5, final: 2.5 };   // rework cost grows the later an error is found
  D.LEAK_MANUAL = 0.03;    // share of flagged units that slip past manual quarantine
  D.LEAK_AUTO = 0.003;     // same with an automated rejection mechanism at the detection point
  D.TAKT_S = 54;           // base cycle time per unit, seconds
  D.SHIFT_MIN = 480;

  D.STATIONS = [
    { n: 1, id: "mat", name: "Material identification", short: "Material ID" },
    { n: 2, id: "ori", name: "Component orientation", short: "Orientation" },
    { n: 3, id: "asm", name: "Assembly", short: "Assembly" },
    { n: 4, id: "fas", name: "Fastener installation", short: "Fasteners" },
    { n: 5, id: "mac", name: "Machine processing", short: "Machining" },
    { n: 6, id: "ins", name: "Inspection", short: "Inspection" },
    { n: 7, id: "pkg", name: "Packaging and labeling", short: "Packaging" },
    { n: 8, id: "shp", name: "Shipping", short: "Shipping" }
  ];

  /* ---------- failure modes (one per mission, all seven live in mission 8) ---------- */
  D.FM = {
    wrongPart: {
      id: "wrongPart", st: 3, name: "Wrong component selected", rate: 0.035, finalDet: 0.55,
      rework: 14, scrap: 85, scrapShare: 0.25, escape: 620, critical: null,
      err: "An operator picks part 38-B instead of 38-A from the bins and builds it into the assembly.",
      why: "The two parts have the same finish and differ by 2 mm in length. Their bins sit side by side with look-alike labels, and nothing in the process makes the wrong part impossible to use.",
      real: "Look-alike parts in adjacent bins are one of the most common sources of assembly mix-ups. The strongest fixes change the parts or the holder so the wrong one cannot be used. Labels and warnings only ask the operator to be careful.",
      evidence: [
        "Part 38-A is 38 mm long and 38-B is 40 mm long. Both are zinc-plated with the same finish.",
        "The two bins are next to each other and carry labels in the same font and size.",
        "Wrong picks show up on every operator and on both shifts in the replay.",
        "The final visual check catches only about half of the wrong parts, because the difference is small."
      ],
      causes: [
        { t: "Nothing in the bin or the fixture stops the wrong part being used. The parts look alike and sit side by side.", v: 20, why: "Right. The error opportunity comes from the design of the process, so the lasting fix is to change the process." },
        { t: "The labels are small and hard to read in the aisle. Better labels would reduce the problem.", v: 10, why: "Partly right. Poor labels contribute, but a label still depends on the operator reading it every time." },
        { t: "Operators are not careful enough and need retraining.", v: 0, why: "The errors are spread across operators and shifts, which points at the process, not at one person. Retraining helps for a while and does not change what the process allows." },
        { t: "The supplier delivers the wrong parts.", v: 0, why: "The parts in the bins match their labels. The mix-up happens at the pick." }
      ],
      candidates: [
        { t: "Bins 3 and 4 hold look-alike parts side by side", yes: true, why: "This is the error opportunity: two similar parts, close together." },
        { t: "The operator picks from memory and never checks the work order", yes: true, why: "Nothing makes the operator confirm the part before it is used." },
        { t: "The assembly fixture accepts either part", yes: true, why: "The fixture could have refused the wrong part and does not." },
        { t: "The forklift aisle runs along the bins", yes: false, why: "The aisle is a traffic matter. It does not cause a wrong selection." },
        { t: "The packaging printer is out of ink", yes: false, why: "That affects labels at Station 7, not part selection." }
      ]
    },
    orient: {
      id: "orient", st: 2, name: "Component loaded in the wrong orientation", rate: 0.030, finalDet: 0.35,
      rework: 9, scrap: 70, scrapShare: 0.20, escape: 540, critical: null,
      err: "Bracket B-12 is loaded turned 180 degrees, so the weld flange faces the wrong way.",
      why: "The outline of the bracket is almost symmetric and the fixture seats it in either direction. Only a small flange shows which way is right.",
      real: "Parts that can be loaded two ways will eventually be loaded the wrong way. A physical feature that lets the part fit one way only is a contact method and removes the choice.",
      evidence: [
        "The bracket outline is nearly the same when turned 180 degrees. Only a 6 mm flange differs.",
        "The fixture has a flat plate and two round locating holes, placed symmetrically.",
        "Wrong-way loads are not noticed at the station and show up as a poor fit later.",
        "A final inspection catches about one in three because the error is hard to see once assembled."
      ],
      causes: [
        { t: "The fixture and the part are both nearly symmetric, so the part fits in two orientations.", v: 20, why: "Right. The geometry allows the error. Change the geometry or the fixture and the error cannot happen." },
        { t: "The operator has no visual cue showing which side is up.", v: 10, why: "Partly right. A cue helps, but it still relies on the operator looking at it each time." },
        { t: "The operators are rushing because the takt time is too short.", v: 0, why: "Pace may add to errors, but the line runs at a normal rate and the part still fits both ways. Slowing down does not remove the opportunity." },
        { t: "The bracket is made incorrectly by the supplier.", v: 0, why: "The brackets are made to drawing. The error is in how they are loaded." }
      ],
      candidates: [
        { t: "The bracket fits the fixture in two orientations", yes: true, why: "That is the error opportunity." },
        { t: "The locating holes are placed symmetrically", yes: true, why: "Symmetric holes let the part seat both ways." },
        { t: "Only a small flange shows the correct side", yes: true, why: "The only cue is easy to miss." },
        { t: "The fixture base is painted grey", yes: false, why: "Colour of the base has no bearing on orientation." },
        { t: "The bin for brackets is on the left", yes: false, why: "Where the bin sits is not what causes the wrong turn." }
      ]
    },
    missFast: {
      id: "missFast", st: 4, name: "Missing fastener", rate: 0.025, finalDet: 0.30,
      rework: 6, scrap: 60, scrapShare: 0.02, escape: 780, critical: null,
      err: "The assembly needs four fasteners and an operator installs three.",
      why: "Fasteners come from an open tray with no fixed quantity. After an interruption the operator cannot tell from the part whether the fourth bolt went in.",
      real: "When a step needs an exact number of items, a fixed-value method makes the count visible or enforced: a kit with exactly the right number, a counter, or a sensor on each position.",
      evidence: [
        "Fasteners are taken from a loose tray of about 200. The operator takes them by hand.",
        "Missing fasteners happen right after an interruption: a call for materials or a quality check.",
        "A missing fastener is not visible from the front of the part.",
        "Final inspection finds very few of them, because the cover hides the fastener positions."
      ],
      causes: [
        { t: "The process has no fixed quantity or count. The operator must remember how many were fitted.", v: 20, why: "Right. With no fixed quantity, the process depends on memory." },
        { t: "The tray is placed too far from the work position.", v: 10, why: "Partly. Distance adds interruptions and so adds to the risk, but a closer tray would still not confirm a count." },
        { t: "Operators lack training on the torque procedure.", v: 0, why: "The error is a missing item, not a wrong torque. Training does not give the process any way to confirm a count." },
        { t: "The fasteners are the wrong size.", v: 0, why: "The sizes are correct. The fourth one is not installed." }
      ],
      candidates: [
        { t: "Fasteners are taken from a loose tray with no set count", yes: true, why: "That is the opportunity: nothing counts them." },
        { t: "Interruptions happen in the middle of the fastening step", yes: true, why: "Interruption is the usual trigger for a skipped item." },
        { t: "The cover hides the fastener positions after assembly", yes: true, why: "The error cannot be seen later, so it stays hidden." },
        { t: "The torque tool is calibrated monthly", yes: false, why: "Calibration affects torque, not quantity." },
        { t: "Shipping uses wooden pallets", yes: false, why: "Not related to the fastening step." }
      ]
    },
    seqSkip: {
      id: "seqSkip", st: 3, name: "Operation skipped or done out of sequence", rate: 0.030, finalDet: 0.25,
      rework: 18, scrap: 90, scrapShare: 0.30, escape: 700, critical: null,
      err: "The seal is not fitted before the shaft goes in, or a step is done out of order.",
      why: "Five steps must happen in a set order. The seal sits behind the shaft once it is in, so a skipped seal cannot be seen or fixed without taking the unit apart.",
      real: "A motion-step method checks that each step has been done, in order, before the next step can start. It works where a skipped step cannot be seen afterwards.",
      evidence: [
        "The sequence is: place housing, fit seal, insert shaft, fit retaining ring, torque cover.",
        "The work instruction is a paper sheet on the wall, behind the operator.",
        "The seal is hidden once the shaft is inserted.",
        "Skipped steps happen more often on the late shift and during changeovers between product variants."
      ],
      causes: [
        { t: "Nothing in the process confirms that a step is done before the next one can begin.", v: 20, why: "Right. The process lets the operator move on with a step missing." },
        { t: "The work instruction is out of sight and hard to follow.", v: 10, why: "Partly. A clearer instruction helps, but it relies on the operator reading it at every cycle." },
        { t: "The late-shift operators are less experienced.", v: 0, why: "Experience varies, but the process allows the error for anyone. Fixing the process protects every operator." },
        { t: "The seal is not available at the station.", v: 0, why: "The seal is at the station. The error is in the order of work." }
      ],
      candidates: [
        { t: "No step confirmation before the next step", yes: true, why: "The process lets work move on with a step missing." },
        { t: "The seal is hidden once the shaft is inserted", yes: true, why: "The skipped step cannot be seen later." },
        { t: "The work instruction is a paper sheet behind the operator", yes: true, why: "A cue that is out of sight is not a control." },
        { t: "The workbench height is adjustable", yes: false, why: "A good ergonomic feature that does not cause sequence errors." },
        { t: "Parts arrive on a conveyor", yes: false, why: "How parts arrive does not decide the order of work." }
      ],
      steps: ["Place housing", "Fit seal", "Insert shaft", "Fit retaining ring", "Torque cover bolts"]
    },
    wrongMat: {
      id: "wrongMat", st: 1, name: "Wrong material grade released to production", rate: 0.025, finalDet: 0.20,
      rework: 0, scrap: 95, scrapShare: 0.9, escape: 4200, critical: "quality",
      err: "A bundle of S235 steel plate is issued for a job that needs S355.",
      why: "Both grades look the same. The grade is on a stamped tag and on the mill certificate, and the issue depends on someone reading the tag and the heat number and matching them to the job.",
      real: "Material grade is a quality-critical characteristic. A wrong grade can look fine and still fail in service, so it needs identification that does not rely on one person reading a tag. Verification and traceability controls must never be bypassed.",
      evidence: [
        "S235 and S355 plate are painted the same colour. The grade is on a stamped tag and on the mill certificate.",
        "Issue is by hand: the store person matches the heat number on the tag with the job sheet.",
        "A mix-up cannot be seen on the shop floor. It shows up at customer testing, if at all.",
        "The records of which heat went into which job are kept on paper, and take hours to search."
      ],
      causes: [
        { t: "Identification depends on a person reading a tag. Nothing verifies the grade against the job, and the records cannot be traced quickly.", v: 20, why: "Right. The control is a person, and there is no independent check or fast traceability." },
        { t: "The tags are hard to read because they are stamped, not printed.", v: 10, why: "Partly. Readable tags help, but reading still depends on a person." },
        { t: "The store staff are careless.", v: 0, why: "A manual match with no verification will fail now and then for anyone. This is a process weakness." },
        { t: "The steel mill ships the wrong grade.", v: 0, why: "The certificates match the material. The mix-up happens during issue." }
      ],
      candidates: [
        { t: "Grade is identified only by a stamped tag and a paper certificate", yes: true, why: "That is a single manual control." },
        { t: "Issue to the job depends on one person's match of heat number", yes: true, why: "No independent verification." },
        { t: "Records are on paper and slow to search", yes: true, why: "A weak traceability record makes containment slow and costly." },
        { t: "Plates are stored outdoors", yes: false, why: "Storage conditions matter for corrosion, not for identification." },
        { t: "The crane has a weight limit", yes: false, why: "A safety limit, unrelated to grade identification." }
      ]
    },
    wrongLabel: {
      id: "wrongLabel", st: 7, name: "Wrong product label applied", rate: 0.025, finalDet: 0.15,
      rework: 5, scrap: 0, scrapShare: 0, escape: 900, critical: null,
      err: "A label for variant V2 is put on a variant V3 carton.",
      why: "Three variants run on one line with labels printed in batches. The operator picks a label from the roll and applies it, and nothing checks the label against the product in the carton.",
      real: "Packaging errors reach the customer, because no downstream step checks the content. Matching the label to the product by scan is a control. A camera that reads the label after the fact is detection.",
      evidence: [
        "Three variants, V1 to V3, share the packaging station. Labels are on three rolls beside the table.",
        "Label rolls look identical except for a small variant code.",
        "The carton is closed after labeling. Nothing looks inside it before shipping.",
        "The shipping check counts cartons and does not read labels."
      ],
      causes: [
        { t: "Nothing compares the label with the product before it is applied or shipped.", v: 20, why: "Right. The process has no match between the label and the product." },
        { t: "Label rolls are too similar to tell apart.", v: 10, why: "Partly. Distinct rolls help, but depend on the operator looking." },
        { t: "The line runs too fast for the packers.", v: 0, why: "Speed adds pressure, but a check that always runs does not depend on speed." },
        { t: "The label printer prints the wrong code.", v: 0, why: "The printer prints what it is sent. The error is in which label gets applied." }
      ],
      candidates: [
        { t: "Three variants share one packaging station", yes: true, why: "Variety on one station creates the opportunity." },
        { t: "Nothing compares the label to the carton content", yes: true, why: "No match check exists." },
        { t: "Shipping counts cartons and does not read labels", yes: true, why: "The last chance to catch it is not used." },
        { t: "The floor at Station 7 is epoxy coated", yes: false, why: "Floor finish does not affect labels." },
        { t: "The cartons are blue", yes: false, why: "Colour of the carton is not part of the error." }
      ]
    },
    badParam: {
      id: "badParam", st: 5, name: "Process parameter set outside the approved range", rate: 0.025, finalDet: 0.50,
      rework: 30, scrap: 110, scrapShare: 0.50, escape: 1500, critical: "safety",
      err: "A setup person enters a clamp pressure or feed setting outside the approved recipe.",
      why: "Settings are typed in by hand at each changeover. The control accepts any value in its range, including values above the safe limit for the fixture.",
      real: "Settings that affect safety and quality should be limited by the system, not by memory. A setting above the safe limit has to be stopped by a hard control. An alarm that the operator can silence is not enough, and bypassing a safety function is never an option.",
      evidence: [
        "Approved recipe R-45: spindle 1,800 rpm, feed 0.20 mm/rev, clamp pressure 150 to 170 bar (scenario values).",
        "The machine accepts clamp pressure up to 250 bar. The fixture is rated safe to 180 bar.",
        "Settings are typed in by hand at every changeover.",
        "A wrong setting often gives parts that pass a quick look and fail later."
      ],
      causes: [
        { t: "The control accepts any value in its range, and nothing compares the entry with the approved recipe.", v: 20, why: "Right. The system allows an unapproved or unsafe value." },
        { t: "Setup people are rushed at changeover.", v: 10, why: "Partly. Time pressure adds errors, but a control that checks the recipe works however rushed the setup is." },
        { t: "The recipe sheet is too long to read.", v: 0, why: "A shorter sheet does not stop a wrong entry. A control that checks the value does." },
        { t: "The machine is old and drifts.", v: 0, why: "Drift is a separate issue. This error is a wrong entry." }
      ],
      candidates: [
        { t: "Settings are typed by hand at every changeover", yes: true, why: "Manual entry is the opportunity." },
        { t: "The machine accepts values above the fixture's safe limit", yes: true, why: "The system itself allows an unsafe entry." },
        { t: "Nothing compares the entry with the approved recipe", yes: true, why: "No verification exists." },
        { t: "The operator panel is on the left side", yes: false, why: "Panel location does not cause wrong values." },
        { t: "The coolant tank is refilled weekly", yes: false, why: "Coolant maintenance is not related to settings." }
      ]
    }
  };
  D.FM_ORDER = ["wrongPart", "orient", "missFast", "seqSkip", "wrongMat", "wrongLabel", "badParam"];

  /* ---------- toolbox ----------
     k: P = prevents (error cannot happen or the process is stopped before it does), D = detects after the error has happened,
     W = warns or guides (depends on the operator). p = effectiveness, fp = false alarm rate on good units, w = where it catches (D only). */
  const T = [];
  function tool(o) { T.push(o); }
  tool({ id: "keyed", name: "Keyed fixture", kind: "Prevention, contact method", cost: 4500, cycle: 0, stop: 0,
    purpose: "A fixture with a shape that lets the part seat only one way.", application: "Orientation and part selection at the load point.",
    eff: "Blocks 99% of wrong orientations and 90% of wrong parts at the fixture it is made for.", limit: "Protects only the feature it is keyed to. A worn or damaged key loses its effect.",
    fx: { orient: { k: "P", p: 0.99 }, wrongPart: { k: "P", p: 0.90 } } });
  tool({ id: "pins", name: "Locating pins", kind: "Prevention, contact method", cost: 2200, cycle: 0, stop: 0,
    purpose: "Pins placed asymmetrically so the part locates in one orientation.", application: "Orientation at a fixture.",
    eff: "Blocks 93% of wrong orientations.", limit: "A part that is nearly symmetric can sometimes be forced onto the pins.",
    fx: { orient: { k: "P", p: 0.93 } } });
  tool({ id: "guide", name: "Component orientation guide", kind: "Prevention, contact method", cost: 1200, cycle: 0, stop: 0,
    purpose: "A rail or chamfered guide that only lets the part slide in the correct way.", application: "Loading a part into a nest or a feeder.",
    eff: "Blocks 80% of wrong orientations.", limit: "A determined or hurried operator can force the part past a simple guide.",
    fx: { orient: { k: "P", p: 0.80 } } });
  tool({ id: "presence", name: "Presence sensor", kind: "Detection, fixed-value method", cost: 6000, cycle: 0.5, stop: 1.5,
    purpose: "A photoelectric or proximity sensor that checks that an item is there.", application: "Checks each fastener position, or the presence and attitude of a part.",
    eff: "Detects 97% of missing fasteners and 85% of wrong orientations. About 0.6% to 2% false alarms.", limit: "It checks presence, not torque or the correct item. It detects after the error and does not prevent it.",
    fx: { missFast: { k: "D", p: 0.97, fp: 0.006, w: "self" }, orient: { k: "D", p: 0.85, fp: 0.02, w: "self" } } });
  tool({ id: "counter", name: "Part counter", kind: "Detection, fixed-value method", cost: 3000, cycle: 0.3, stop: 1.5,
    purpose: "Counts the items dispensed or the tool cycles and compares with the required number.", application: "Fasteners per assembly, or tool cycles per joint.",
    eff: "Detects 93% of wrong counts. About 1% false alarms.", limit: "It counts what was dispensed or the tool cycles, not what is installed.",
    fx: { missFast: { k: "D", p: 0.93, fp: 0.01, w: "self" } } });
  tool({ id: "barcode", name: "Barcode verification", kind: "Control, scan and match", cost: 7500, cycle: 2, stop: 1.0, cfg: "rule",
    purpose: "Scans a code and compares it with what the work order requires before the step can proceed.", application: "Part selection, material release, label match.",
    eff: "Stops 92% to 97% of mismatches, depending on the step. About 1% false stops from damaged codes. Adds about 2 s per unit.", limit: "It verifies only what is scanned. A mislabelled part with the right code gets through, and the match rule has to be set correctly.",
    fx: { wrongMat: { k: "P", p: 0.97, fp: 0.008 }, wrongPart: { k: "P", p: 0.92, fp: 0.01 }, wrongLabel: { k: "P", p: 0.96, fp: 0.01 } } });
  tool({ id: "vision", name: "Vision inspection", kind: "Detection, camera", cost: 18000, cycle: 2, stop: 1.5,
    purpose: "A camera and software that compare the part or label with a reference.", application: "Orientation, part type, fastener presence, label content.",
    eff: "Detects 88% to 94% depending on the error. About 2.5% to 3% false alarms.", limit: "It finds the error after it has happened. Lighting and part variation cause false alarms and misses, and it cannot see inside a closed part.",
    fx: { orient: { k: "D", p: 0.88, fp: 0.03, w: "succ" }, wrongPart: { k: "D", p: 0.90, fp: 0.025, w: "succ" }, missFast: { k: "D", p: 0.92, fp: 0.03, w: "succ" }, wrongLabel: { k: "D", p: 0.94, fp: 0.03, w: "self" } } });
  tool({ id: "seqv", name: "Sequence verification", kind: "Control, motion-step method", cost: 9000, cycle: 0.5, stop: 1.0, cfg: "sequence",
    purpose: "Unlocks each step only after the previous step is confirmed, in the defined order.", application: "Multi-step assembly where a skipped step cannot be seen later.",
    eff: "Stops 95% of skipped or out-of-order steps and 80% of missing fasteners when the fastening count is part of the sequence. About 1% false stops.", limit: "The sequence must be defined correctly. It confirms that a step was signalled, not that the work was done well.",
    fx: { seqSkip: { k: "P", p: 0.95, fp: 0.01 }, missFast: { k: "P", p: 0.80, fp: 0.01 } } });
  tool({ id: "warn", name: "Warning indicator", kind: "Warning", cost: 1500, cycle: 0, stop: 0,
    purpose: "A light or sound that signals the operator at the point of the risk.", application: "Any step where attention is the control.",
    eff: "Reduces errors by 20% to 35%. It relies on the operator noticing and acting.", limit: "Operators get used to warnings and stop seeing them. A warning does not stop the error.",
    fx: { wrongPart: { k: "W", p: 0.30 }, orient: { k: "W", p: 0.25 }, missFast: { k: "W", p: 0.30 }, seqSkip: { k: "W", p: 0.35 }, wrongLabel: { k: "W", p: 0.25 }, badParam: { k: "W", p: 0.35 }, wrongMat: { k: "W", p: 0.20 } } });
  tool({ id: "interlock", name: "Process interlock", kind: "Control, hard stop", cost: 8000, cycle: 0.2, stop: 1.5,
    purpose: "Stops the next operation unless the required conditions are met.", application: "Sequence, process settings, release of material or labels.",
    eff: "Stops 85% to 97% depending on the condition it is wired to. About 0.5% to 0.8% false stops.", limit: "It can only block on conditions that have a signal. It stops the process, and a stopped line costs downtime. A safety interlock is never bypassed.",
    fx: { seqSkip: { k: "P", p: 0.97, fp: 0.005 }, badParam: { k: "P", p: 0.93, fp: 0.006 }, wrongMat: { k: "P", p: 0.85, fp: 0.008 }, wrongLabel: { k: "P", p: 0.85, fp: 0.008 }, missFast: { k: "P", p: 0.60, fp: 0.005 } } });
  tool({ id: "holder", name: "Component-specific holder", kind: "Prevention, contact method", cost: 3500, cycle: 0, stop: 0,
    purpose: "Bins or trays shaped to the part so that only the correct part sits in its pocket.", application: "Part selection at the bins.",
    eff: "Prevents 97% of wrong part selections.", limit: "Parts can still be put into the wrong holder when stock is replenished, and the holder is specific to one part set.",
    fx: { wrongPart: { k: "P", p: 0.97 } } });
  tool({ id: "checklist", name: "Digital checklist", kind: "Warning, guided work", cost: 2500, cycle: 10, stop: 0,
    purpose: "Step-by-step prompts on a tablet that the operator confirms.", application: "Sequences, quantities, settings and checks.",
    eff: "Reduces errors by 30% to 55%. It adds about 10 s per unit.", limit: "Operators can confirm without checking. It adds cycle time and still relies on the person.",
    fx: { seqSkip: { k: "W", p: 0.55 }, missFast: { k: "W", p: 0.50 }, wrongPart: { k: "W", p: 0.40 }, badParam: { k: "W", p: 0.45 }, wrongMat: { k: "W", p: 0.35 }, wrongLabel: { k: "W", p: 0.40 }, orient: { k: "W", p: 0.30 } } });
  tool({ id: "prodid", name: "Product identification control", kind: "Control, identification at release", cost: 12000, cycle: 3, stop: 1.0, cfg: "rule",
    purpose: "Reads the identity of the product or material at release and links it to the order and to its traceability record.", application: "Material release, labeling, part selection.",
    eff: "Stops 88% to 93% of mismatches and records the traceability. About 1.2% false stops.", limit: "It controls identity as read. An item tagged wrongly at source is not caught.",
    fx: { wrongLabel: { k: "P", p: 0.93, fp: 0.012 }, wrongMat: { k: "P", p: 0.90, fp: 0.012 }, wrongPart: { k: "P", p: 0.70, fp: 0.01 } } });
  tool({ id: "recipe", name: "Recipe verification", kind: "Control, parameter check", cost: 5000, cycle: 1, stop: 1.0, cfg: "window",
    purpose: "Compares the entered settings with the approved recipe for the product, and blocks the run if they differ.", application: "Process settings at changeover.",
    eff: "Stops 96% of out-of-range entries with the correct window. About 0.8% false stops.", limit: "It checks the setting, not whether the machine achieved it. The allowed window must be set correctly.",
    fx: { badParam: { k: "P", p: 0.96, fp: 0.008 } } });
  tool({ id: "autorej", name: "Automated rejection mechanism", kind: "Containment", cost: 9000, cycle: 0, stop: 0,
    purpose: "A diverter or gate that removes a flagged unit from the flow and holds it.", application: "At any station that detects errors.",
    eff: "Cuts the share of flagged units that slip past quarantine from 3% to 0.3%.", limit: "It does not find errors. It only contains what a detector has already flagged.",
    fx: {} });
  tool({ id: "visual", name: "Visual aids and labeling", kind: "Warning", cost: 400, cycle: 0, stop: 0,
    purpose: "Colour coding, clearer labels and posted instructions.", application: "Any step. Low cost.",
    eff: "Reduces errors by 15% to 25%.", limit: "Relies entirely on the operator seeing and following it. Weakest of the options.",
    fx: { wrongPart: { k: "W", p: 0.25 }, orient: { k: "W", p: 0.15 }, wrongLabel: { k: "W", p: 0.20 }, seqSkip: { k: "W", p: 0.20 }, missFast: { k: "W", p: 0.20 }, wrongMat: { k: "W", p: 0.15 }, badParam: { k: "W", p: 0.20 } } });
  tool({ id: "pmv", name: "Positive material verification", kind: "Detection, source inspection", cost: 22000, cycle: 3, stop: 2.0,
    purpose: "A handheld analyser that checks the composition of the material against the grade required.", application: "Material identification, before the material is used.",
    eff: "Detects 98.5% of wrong grades before use. About 1% false alarms.", limit: "Detects, does not prevent: a miss, or a flagged bundle that is not quarantined, still reaches production. Slow: it adds about 3 s per unit on average because lots are sampled, and the instrument needs calibration.",
    fx: { wrongMat: { k: "D", p: 0.985, fp: 0.01, w: "source" } } });
  tool({ id: "monitor", name: "Process parameter monitor", kind: "Detection, monitoring", cost: 7000, cycle: 0.3, stop: 1.5,
    purpose: "Watches running values against limits and raises an alarm that stops the cycle at the end.", application: "Process settings during the run.",
    eff: "Detects 90% of out-of-range runs. About 2% false alarms.", limit: "It detects after the setting has been used. By then a part, or a hazard, already exists.",
    fx: { badParam: { k: "D", p: 0.90, fp: 0.02, w: "self" } } });
  D.TOOLS = T;
  D.TOOL = {}; T.forEach((t) => { D.TOOL[t.id] = t; });
  D.TOOL_CORE = ["keyed", "pins", "guide", "presence", "counter", "barcode", "vision", "seqv", "warn", "interlock", "holder", "checklist", "prodid", "recipe", "autorej"];

  /* ---------- configuration choices that change how a tool behaves ---------- */
  D.CFG = {
    rule: {
      title: "Set the matching rule",
      q: "What must the scan match before the step can proceed?",
      opts: [
        { id: "order", t: "The code on the item must equal the code on today's work order.", mul: 1, fpAdd: 0, why: "Correct. The item is compared with what the job needs." },
        { id: "last", t: "The code must equal the last item scanned.", mul: 0.35, fpAdd: 0.01, why: "This only checks that the same item was scanned twice. It does not compare with the job, so it misses most wrong picks." },
        { id: "any", t: "Accept any valid code in the database.", mul: 0.05, fpAdd: 0, why: "Any real code passes, so the wrong item gets through. This control does almost nothing." }
      ], right: "order"
    },
    sequence: {
      title: "Define the required sequence",
      q: "Click the steps in the order they must be done.",
      opts: null, right: null
    },
    window: {
      title: "Set the allowed clamp pressure window",
      q: "The approved recipe allows 150 to 170 bar. The fixture is rated safe to 180 bar. Which window does the check use?",
      opts: [
        { id: "recipe", t: "150 to 170 bar, the approved recipe.", mul: 1, fpAdd: 0, why: "Correct. The window equals the approved recipe." },
        { id: "wide", t: "130 to 200 bar, to avoid nuisance stops.", mul: 0.55, fpAdd: -0.004, unsafe: true, why: "Values from 180 to 200 bar are above the fixture's safe limit and would be accepted. That is a safety violation." },
        { id: "narrow", t: "159 to 161 bar, as tight as possible.", mul: 1, fpAdd: 0.12, why: "Tight windows reject good settings. Many false stops would hold up the line." }
      ], right: "recipe"
    }
  };

  /* ---------- missions ---------- */
  D.MISSIONS = [
    { n: 1, id: "m1", title: "Wrong component selection", fm: ["wrongPart"], st: [3], units: 360, budget: { b: 20000, i: 14000, a: 14000 }, target: { b: 0.010, i: 0.005, a: 0.004 },
      scenario: "An operator at Station 3 builds housings from two look-alike parts, 38-A and 38-B. Now and then the wrong one is used.",
      learn: "Visual guidance asks the operator to be careful. Detection finds the wrong part after it is used. Physical prevention makes the wrong part impossible to use.",
      concepts: ["error-defect", "prevention", "contact", "visual"],
      aliases: { holder: "Physical part differentiation", visual: "Improved labeling", barcode: "Barcode verification", keyed: "Component-specific fixture", warn: "Visual warning" }, offer: ["visual", "holder", "barcode", "keyed", "warn", "vision", "checklist", "interlock", "autorej"] },
    { n: 2, id: "m2", title: "Incorrect component orientation", fm: ["orient"], st: [2], units: 360, budget: { b: 20000, i: 14000, a: 11000 }, target: { b: 0.010, i: 0.005, a: 0.004 },
      scenario: "Bracket B-12 can be loaded into the fixture turned 180 degrees. A wrong-way bracket gives a nonconforming assembly.",
      learn: "A contact method uses the shape of the part and the fixture so that only the correct orientation fits.",
      concepts: ["contact", "prevention", "physical"],
      aliases: { pins: "Asymmetric locating feature", keyed: "Keyed fixture", presence: "Orientation sensor", visual: "Visual instruction", guide: "Alignment guide" }, offer: ["pins", "keyed", "presence", "visual", "guide", "vision", "warn", "checklist", "autorej"] },
    { n: 3, id: "m3", title: "Missing fastener", fm: ["missFast"], st: [4], units: 360, budget: { b: 20000, i: 14000, a: 14000 }, target: { b: 0.010, i: 0.005, a: 0.004 },
      scenario: "Each product needs four fasteners. Sometimes an operator installs only three.",
      learn: "A fixed-value method makes the required number the rule: count them, sense them, or deliver exactly that many.",
      concepts: ["fixed", "prevention", "self"],
      aliases: { counter: "Fastener counting and tool cycle counting", presence: "Presence sensing", seqv: "Assembly sequence verification", checklist: "Visual checklist" }, offer: ["counter", "presence", "seqv", "checklist", "vision", "warn", "visual", "interlock", "autorej"] },
    { n: 4, id: "m4", title: "Incorrect assembly sequence", fm: ["seqSkip"], st: [3], units: 360, budget: { b: 20000, i: 14000, a: 16000 }, target: { b: 0.010, i: 0.005, a: 0.004 },
      scenario: "A product needs five steps in a set order. The seal is sometimes skipped, and it cannot be seen once the shaft is in.",
      learn: "A motion-step method confirms each step in order before the next can start.",
      concepts: ["motion", "control", "interlock"],
      aliases: { seqv: "Step confirmation and sequence sensors", checklist: "Guided work instructions", interlock: "Process interlock", counter: "Completion verification" }, offer: ["seqv", "interlock", "checklist", "warn", "visual", "counter", "vision", "autorej"] },
    { n: 5, id: "m5", title: "Incorrect material identification", fm: ["wrongMat"], st: [1], units: 360, budget: { b: 50000, i: 40000, a: 26000 }, target: { b: 0.005, i: 0.003, a: 0.004 },
      scenario: "The plant processes S235 and S355 steel plate. A wrong grade looks the same and may fail in service.",
      learn: "Material identity is quality-critical. One control is not enough, detection is only as good as containment, and verification and traceability are never bypassed.",
      concepts: ["source", "traceability", "layered", "containment"],
      aliases: { barcode: "Barcode verification", checklist: "Material identification checks", prodid: "Electronic traceability", pmv: "Positive material verification", interlock: "Authorized release controls" }, offer: ["barcode", "checklist", "prodid", "pmv", "interlock", "autorej", "warn", "visual", "vision"] },
    { n: 6, id: "m6", title: "Incorrect product label", fm: ["wrongLabel"], st: [7], units: 360, budget: { b: 40000, i: 30000, a: 16000 }, target: { b: 0.008, i: 0.004, a: 0.004 },
      scenario: "Three variants share one packaging line. Sometimes the wrong label goes on a carton, and the customer gets the wrong product identity.",
      learn: "Matching the label to the product before release prevents. A camera that reads the label afterwards detects, and the unit must still be contained.",
      concepts: ["prevention", "verification", "containment"],
      aliases: { barcode: "Barcode matching", vision: "Label verification and automated inspection", prodid: "Product identification", interlock: "Label release authorization" }, offer: ["barcode", "vision", "prodid", "interlock", "warn", "visual", "checklist", "autorej"] },
    { n: 7, id: "m7", title: "Process parameter error", fm: ["badParam"], st: [5], units: 360, budget: { b: 30000, i: 22000, a: 18000 }, target: { b: 0.008, i: 0.004, a: 0.004 },
      scenario: "A machining cell runs on a recipe. A wrong clamp pressure or feed can give bad parts, and a pressure over 180 bar is unsafe for the fixture.",
      learn: "Settings that affect safety must be limited by the system. A warning the operator can silence is not a safeguard.",
      concepts: ["control", "safety", "false"],
      aliases: { recipe: "Recipe verification and parameter validation", interlock: "Authorized setting controls", monitor: "Automated monitoring", warn: "Alarm and escalation" }, offer: ["recipe", "interlock", "monitor", "warn", "checklist", "visual", "autorej"] },
    { n: 8, id: "m8", title: "The complete Poka-Yoke factory challenge", fm: ["wrongMat", "orient", "wrongPart", "seqSkip", "missFast", "badParam", "wrongLabel"], st: [1, 2, 3, 4, 5, 7], units: 400, final: true,
      budget: { b: 90000, i: 62000, a: 52000 }, target: { b: 0.010, i: 0.009, a: 0.009 },
      scenario: "A full line with seven different error types, one budget, and a shift target of 400 units. Safety and capacity must hold.",
      learn: "Rank the risks, spend where the money buys most, layer controls where the stakes are high, and check what is left.",
      concepts: ["prioritize", "layered", "tradeoff", "jidoka"],
      aliases: {}, offer: null }
  ];

  // Advanced difficulty adds a second error type to missions 1 to 7, so the line is never a single-error exercise.
  D.EXTRA_FM = { m1: "wrongLabel", m2: "wrongPart", m3: "orient", m4: "missFast", m5: "wrongLabel", m6: "wrongPart", m7: "seqSkip" };

  D.DIFF = {
    b: { name: "Beginner", rateMul: 1, sensMul: 1, fpMul: 1, warnMul: 1, drift: 0, extra: false, hints: true, showAll: false, seed: 11 },
    i: { name: "Intermediate", rateMul: 1, sensMul: 1, fpMul: 1, warnMul: 1, drift: 0, extra: false, hints: false, showAll: true, seed: 23 },
    a: { name: "Advanced", rateMul: 1.15, sensMul: 0.94, fpMul: 1.4, warnMul: 0.8, drift: 0.35, extra: true, hints: false, showAll: true, seed: 37 }
  };

  /* ---------- concepts (the 25 principles of the brief) ---------- */
  D.CONCEPTS = [
    { id: "definition", t: "Definition of Poka-Yoke", x: "Poka-yoke means mistake-proofing. Poka is an inadvertent mistake and yokeru is to avoid. It is a design of the process or the equipment that makes a mistake impossible, or makes it obvious at once." },
    { id: "origin", t: "Origins and Shigeo Shingo", x: "The idea was developed by Shigeo Shingo as part of the Toyota Production System in the 1960s. It was first called baka-yoke, fool-proofing, and renamed poka-yoke because the first name insulted workers. His book Zero Quality Control: Source Inspection and the Poka-Yoke System (Productivity Press, 1986) sets out the method." },
    { id: "error-defect", t: "Human error versus product defect", x: "An error is something that goes wrong in the work: a wrong pick, a skipped step. A defect is the nonconforming product that results. Errors are unavoidable in a manual process. Defects are avoidable, if the error is stopped or caught before it becomes a defect that leaves." },
    { id: "prevention", t: "Prevention versus detection", x: "Prevention stops the error from happening. Detection finds it after it has happened. A detected error is not a prevented error, and the unit is still nonconforming until it is reworked or scrapped." },
    { id: "source", t: "Quality at the source and source inspection", x: "Source inspection checks the conditions that create the error before the process step, so the defect is never made. It is the strongest kind of inspection because it works on the cause." },
    { id: "self", t: "Self-inspection", x: "The operator checks their own work at once, aided by a device. Feedback is fast, but the check still depends on a person, unless a device does it." },
    { id: "successive", t: "Successive inspection", x: "The next station checks the work of the previous one. It finds errors soon after they occur, but the error has already been made and some value has been added." },
    { id: "contact", t: "Contact methods", x: "A contact method uses the shape, size or other physical property of the part. A part that does not fit does not go in. Keyed fixtures, locating pins and guides are examples." },
    { id: "fixed", t: "Fixed-value methods", x: "A fixed-value method checks that a set number of movements or items happen: a kit with exactly four fasteners, a counter, or a sensor on each position." },
    { id: "motion", t: "Motion-step methods", x: "A motion-step method checks that the steps of a process happen in the right order, and stops the next step if one is missing." },
    { id: "visual", t: "Visual error-proofing", x: "Colour coding, labels and posted instructions help the operator. They are the weakest form, because they depend on the person looking and following." },
    { id: "warning", t: "Warning mechanisms", x: "A warning tells the operator something is wrong and leaves the operator to act. It is useful where stopping the process is not possible. Operators get used to warnings." },
    { id: "control", t: "Control mechanisms", x: "A control stops the process, or refuses the next step, when an error is about to happen or has happened. It does not depend on the operator reacting." },
    { id: "interlock", t: "Interlocks", x: "An interlock links two conditions so that one cannot happen unless the other is in place. Safety interlocks are never bypassed." },
    { id: "physical", t: "Physical error-proofing", x: "Using geometry and mechanics, such as a key, a pin or a shaped pocket, rather than information. Usually the cheapest and the most reliable option." },
    { id: "sensor", t: "Sensor-based error-proofing", x: "Using presence, position or vision sensors to check a condition. Effective, but a sensor has a detection rate below 100%, and false alarms." },
    { id: "sequence", t: "Process sequence verification", x: "Confirming that steps happen in order, in a way the operator cannot skip." },
    { id: "effectiveness", t: "Error-proofing effectiveness", x: "Effectiveness is measured by results: errors prevented, errors detected, defects that escape, first-pass yield and the cost of poor quality. An installed device is not the same as an effective one." },
    { id: "false", t: "False positives and false negatives", x: "A false positive stops or holds a good unit: wasted time, and operators begin to distrust the device. A false negative lets an error through. Tighter settings trade one for the other." },
    { id: "fma", t: "Failure mode analysis", x: "List the ways a step can go wrong, how often, what it costs and how it could be detected. Work on the risks that matter most first." },
    { id: "verification", t: "Error-proofing verification", x: "Test the device with known bad units and watch it work, then check again after it has been in use. A device that has never been challenged may have stopped working." },
    { id: "containment", t: "Defect containment", x: "When an abnormality is found, the unit must be isolated so it cannot continue. Detection without reliable containment still lets defects ship." },
    { id: "jidoka", t: "Poka-yoke and Jidoka", x: "Jidoka is stopping the line when an abnormality occurs, so people see the problem. Poka-yoke devices often provide the signal. Together they stop errors becoming defects and make the cause visible." },
    { id: "layered", t: "Layered controls", x: "For serious risks, one control is not enough. Prevention first, a second control behind it, and reliable containment. Each layer catches what the one before it missed." },
    { id: "limits", t: "Limits of Poka-Yoke", x: "Poka-yoke handles known errors at known points. It does not replace design for manufacturability, training, maintenance or a culture that looks for causes. Every device needs checking, and some errors will find a way around it." },
    { id: "traceability", t: "Traceability", x: "A record linking each unit to its material, settings and checks, so a problem can be contained to the affected units." },
    { id: "prioritize", t: "Prioritizing by risk", x: "Rank error types by how often they occur and what they cost when they escape. Fix the biggest risks first." },
    { id: "tradeoff", t: "Operational tradeoffs", x: "Every control costs money and cycle time, and may stop good units. The right set is the one that is proportionate to the risk." },
    { id: "safety", t: "Safety-critical settings", x: "Where a wrong setting can hurt someone, only a hard control is acceptable. An alarm that can be silenced is not." }
  ];

  D.INSPECT_NOTE = "Final inspection at Station 6 already exists on every line. It is a judgment inspection: it sorts good from bad after the fact, and its detection rate depends on how visible the error is.";

  if (typeof module !== "undefined" && module.exports) module.exports = D; else root.PYD = D;
})(typeof self !== "undefined" ? self : this);
