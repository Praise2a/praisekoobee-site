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
for (const n2 of [1,2,3,4,5,6]) for (const checks of [false,true]) for (const stop of ["station","plant","none"]) for (const verify of [false,true]) for (const contain of [false,true]) for (const prevent of [false,true]) for (const jd of [false,true]) { const tl = JG.timeline({ n: n2, checks, stop, verify, contain, prevent, resp: 3 }, jd); for (let m = 0; m <= 480; m += 10) { const M = JG.at(tl, m); for (const k in M) if (typeof M[k] === "number" && !isFinite(M[k])) bad.push(["tl", k]); if (M.bad < -1e-6 || M.escaped < -1e-6) bad.push("tl neg"); } }
const A = JG.at(JG.timeline({}, false), 480), Bj = JG.at(JG.timeline({}, true), 480); if (!(Bj.escaped < A.escaped && Bj.bad < A.bad)) bad.push("sim order");
console.log(n + " combinations checked, problems: " + bad.length, bad.slice(0, 5)); process.exit(bad.length ? 1 : 0);
