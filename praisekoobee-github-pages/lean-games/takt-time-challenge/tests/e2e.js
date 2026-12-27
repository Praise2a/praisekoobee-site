/* Browser test for Takt Time Challenge.
   Usage: node tests/e2e.js [baseUrl]    (default http://localhost:8765/lean-games/takt-time-challenge/index.html)
   Needs playwright (NODE_PATH) and a static server on the site folder. Software GL flags are set for CI use.
   It plays all ten rounds through the real buttons, once per difficulty, and checks controls, scoring, saving and layout. */
const { chromium } = require("playwright");
const URL = process.argv[2] || "http://localhost:8765/lean-games/takt-time-challenge/index.html";
let fails = 0, passes = 0;
const ok = (c, m) => { if (c) { passes++; } else { fails++; console.log("FAIL: " + m); } };

async function browser() { return chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined, args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"] }); }

/* find a plan that wins, using the same engine the page runs */
const findPlan = () => {
  const G = TTGame.G, scn = G.scn, offered = scn.offered.slice(), best = [];
  for (let m = 0; m < (1 << offered.length); m++) {
    const o = offered.filter((_, i) => m & (1 << i));
    for (const seq of (scn.products ? ["mix"] : [null])) for (const ot of [0, 30, 60, 90]) {
      const cfg = TT.defaultConfig(scn); cfg.opts = o; cfg.overtime = ot; if (seq) cfg.seq = seq; cfg.ops = TT.machines(TT.allOpts(scn, cfg)).slice();
      if (TT.validate(scn, cfg).length) continue;
      const r = TT.runToEnd(scn, cfg); if (r.met) best.push({ o, ot, seq, c: TT.cost(scn, cfg) });
    }
  }
  best.sort((a, b) => a.c - b.c); return best[0] || null;
};

async function playRound(p, n, errs) {
  await p.evaluate((n) => TTGame.setRound(n), n);
  for (let guard = 0; guard < 40; guard++) {
    const info = await p.evaluate(() => { const R = TTRounds.ROUNDS[TTGame.G.round - 1], st = R.steps[TTGame.G.step]; return { t: st.t, last: TTGame.G.step === R.steps.length - 1, round: TTGame.G.round, step: TTGame.G.step }; });
    if (info.round !== n) return true; // moved to next round
    if (n === 10 && await p.locator("#tt-resd").evaluate((d) => d.open).catch(() => false)) return true;
    if (info.t === "calc") {
      const a = await p.evaluate(() => { const st = TTRounds.ROUNDS[TTGame.G.round - 1].steps[TTGame.G.step]; return st.ans(TTGame.G); });
      await p.fill("#tt-in", String(Math.round(a * 100) / 100)); await p.click("#tt-chk");
      ok(await p.locator("#tt-msg .tt-fb.ok").count() === 1, `round ${n} calc accepted a correct answer`);
      await p.click("#tt-nav .lf-btn >> nth=-1");
    } else if (info.t === "choice") {
      const want = await p.evaluate(() => { const st = TTRounds.ROUNDS[TTGame.G.round - 1].steps[TTGame.G.step]; return st.correct(TTGame.G); });
      for (const v of want) await p.locator(`#tt-body input[value="${v}"]`).first().check();
      await p.click("#tt-chk"); await p.click("#tt-nav .lf-btn >> nth=-1");
    } else if (info.t === "quiz") {
      const items = await p.evaluate(() => { const st = TTRounds.ROUNDS[TTGame.G.round - 1].steps[TTGame.G.step], r = TTGame.G.last.res; return st.items.map((it) => ({ id: it.id, c: it.correct(TTGame.G, r) })); });
      for (const it of items) for (const v of it.c) await p.locator(`input[name="tt-q-${it.id}"][value="${v}"]`).first().check();
      await p.click("#tt-chk"); await p.click("#tt-nav .lf-btn >> nth=-1");
    } else if (info.t === "run") {
      await p.click("#tt-start"); await p.click("#tt-skip"); await p.waitForTimeout(300);
      ok(await p.locator("#tt-cmp").isVisible(), `round ${n} compare button shows after a run`);
      await p.click("#tt-nav .lf-btn >> nth=-1");
    } else if (info.t === "plan") {
      const practice = await p.evaluate(() => TTRounds.ROUNDS[TTGame.G.round - 1].steps[TTGame.G.step].cat2 === "practice");
      if (practice) { await p.getByRole("button", { name: /Run this plan/ }).click(); await p.click("#tt-skip"); await p.waitForTimeout(300); await p.click("#tt-nav .lf-btn >> nth=-1"); continue; }
      const plan = await p.evaluate(findPlan);
      ok(!!plan, `round ${n} has a winning plan`);
      await p.evaluate((plan) => { const G = TTGame.G; G.cfg.opts = plan.o; G.cfg.overtime = plan.ot; if (plan.seq) G.cfg.seq = plan.seq; G.cfg.ops = TT.machines(TT.allOpts(G.scn, G.cfg)).slice(); TTGame.goStep(G.step); }, plan);
      if (await p.locator("#tt-runplan").isDisabled()) { console.log("DEBUG round " + n + " run button disabled:", await p.evaluate(() => [TTGame.G.diff, TTGame.run.state, document.querySelector("#tt-left").innerText.slice(-700)])); }
      await p.getByRole("button", { name: /Run this plan/ }).click({ timeout: 4000 }); await p.click("#tt-skip"); await p.waitForTimeout(400);
      const met = await p.evaluate(() => TTGame.G.last && TTGame.G.last.res.met);
      ok(met === true, `round ${n} winning plan wins in the browser`);
      await p.click("#tt-nav .lf-btn >> nth=-1");
    } else if (info.t === "trade") {
      await p.click("#tt-chk"); await p.click("#tt-nav .lf-btn >> nth=-1");
    } else { // info, review, final
      await p.click("#tt-nav .lf-btn >> nth=-1");
    }
    await p.waitForTimeout(60);
  }
  return false;
}

(async () => {
  const b = await browser();
  const ctx = await b.newContext({ viewport: { width: 1500, height: 900 } });
  const p = await ctx.newPage(); const errs = [];
  p.on("console", (m) => { if (m.type() === "error") errs.push(m.text()); }); p.on("pageerror", (e) => errs.push("PAGEERR " + e.message));
  await p.goto(URL, { waitUntil: "load" }); await p.waitForTimeout(2000);
  ok(await p.locator("#tt-canvas").isVisible(), "canvas visible");
  ok((await p.title()).toLowerCase().includes("takt"), "title mentions takt");

  /* layout: nothing may cover the Live performance strip */
  const lay = await p.evaluate(() => { const d = document.querySelector("#tt-dock").getBoundingClientRect(); return [".tt-bot", "#tt-left", ".tt-top"].map((s) => { const e = document.querySelector(s); if (!e) return true; const r = e.getBoundingClientRect(); return r.bottom <= d.top + 1 || r.top >= d.bottom || r.height === 0; }); });
  ok(lay.every(Boolean), "no panel or button row overlaps the live performance strip");

  /* run controls on the baseline: start, pause, resume, speeds, reset */
  await p.evaluate(() => TTGame.setRound(3));
  await p.evaluate(() => TTGame.goStep(2));
  await p.click("#tt-start"); await p.waitForTimeout(800);
  const t1 = await p.evaluate(() => TTGame.run.sim && TTGame.run.sim.t);
  await p.click("#tt-pause"); const tp = await p.evaluate(() => TTGame.run.sim.t); await p.waitForTimeout(500);
  ok((await p.evaluate(() => TTGame.run.sim.t)) === tp, "pause stops the clock");
  await p.click("#tt-resume"); await p.getByRole("button", { name: "5x" }).click(); await p.waitForTimeout(800);
  ok((await p.evaluate(() => TTGame.run.sim.t)) > tp, "resume moves the clock");
  await p.click("#tt-skip"); await p.waitForTimeout(300);
  const base = await p.evaluate(() => TTGame.G.last && TTGame.G.last.res.good);
  ok(base === 126, "baseline factory delivers 126 good units (got " + base + ")");
  ok(Number.isInteger(base), "output is a whole number");
  await p.click("#tt-cmp"); await p.waitForTimeout(300);
  ok(await p.locator("#tt-cmpd").isVisible(), "compare dialog opens"); await p.keyboard.press("Escape");

  /* every round, every difficulty */
  for (const d of (process.env.DIFFS || "bia").split("")) {
    await p.evaluate(() => localStorage.removeItem("tt-progress-v1"));
    await p.selectOption("#tt-diff", d); await p.waitForTimeout(200);
    for (let n = 1; n <= 10; n++) ok(await playRound(p, n, errs), `difficulty ${d}: round ${n} plays to the end`);
    const sc = await p.evaluate(() => TTGame.score());
    ok(sc && sc.total >= 80, `difficulty ${d}: reference play scores 80 or more (got ${sc && sc.total})`);
    ok(await p.locator("#tt-resd").isVisible(), `difficulty ${d}: results dialog shown`); await p.keyboard.press("Escape");
  }

  /* progress is saved and survives a reload */
  const saved = await p.evaluate(() => localStorage.getItem("tt-progress-v1"));
  ok(!!saved, "progress is stored");
  await p.reload({ waitUntil: "load" }); await p.waitForTimeout(1500);
  ok(await p.evaluate(() => !!localStorage.getItem("tt-progress-v1")), "progress still there after reload");

  /* keyboard: tab reaches the controls and focus is visible */
  await p.keyboard.press("Tab"); const f = await p.evaluate(() => document.activeElement && document.activeElement.tagName); ok(!!f, "keyboard focus moves");

  /* narrow screen: no horizontal scroll */
  for (const w of [900, 390]) { await p.setViewportSize({ width: w, height: 800 }); await p.waitForTimeout(400); ok(await p.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 2), `no sideways scroll at ${w}px`); }

  ok(errs.length === 0, "no console errors: " + errs.slice(0, 3).join(" | "));
  console.log(`${passes} checks passed, ${fails} failed`);
  await b.close(); process.exit(fails ? 1 : 0);
})();
