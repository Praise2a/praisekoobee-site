// node tests/engine.test.js : checks the Jidoka game engine for NaN, negatives, and the order of the three results.
const JG = require("../jg/jg-engine.js"); let n = 0, bad = [];
JG.INC.forEach((inc, i) => { for (const checks of [false, true]) for (const lagS of [0, 150, 600, 2000]) for (const wrong of [0, 3]) for (let stop = 0; stop < 3; stop++) for (let fix = 0; fix < 3; fix++) for (let restart = 0; restart < 2; restart++) for (let contain = 0; contain < 3; contain++) for (let cause = 0; cause < 3; cause++) for (let counter = 0; counter < 3; counter++) {
  const R = JG.resolve(i, { lagS, wrong, stop, fix, restart, contain, cause, counter }, { checks }); n++;
  for (const k in R) if (typeof R[k] === "number" && !isFinite(R[k])) bad.push([i, k]);
  if (R.escaped < 0 || R.defTotal < 0 || R.down < 0) bad.push([i, "negative"]);
} });
const B = JG.baseline(), best = JG.total(JG.best(), {}), worst = JG.total(JG.INC.map(() => ({ lagS: 900, stop: 0, fix: 1, restart: 1, contain: 0, cause: 1, counter: 1 })), {});
if (!(best.escaped < worst.escaped && best.escaped < B.escaped)) bad.push("order of escapes");
if (!(best.repeats === 0 && B.repeats === 3)) bad.push("repeats");
console.log(n + " combinations checked, problems: " + bad.length, bad.slice(0, 5)); process.exit(bad.length ? 1 : 0);
