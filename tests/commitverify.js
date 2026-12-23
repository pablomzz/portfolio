/* COMMITVERIFY -- the weekly time is one setting: one hour a week for each card (one hour each weekday, 261025).
   Checks: the normal week is 1 hour; the split is 30, 3, 18, 6 and 3 minutes; the Path tab shows
   the fixed line and no picker; Today's loop shows the split; the choice is kept on reload.
   Single persona, kept deliberately light. */
const { makeSim } = require("./simlib");

(async () => {
  const NAMES = { u1: "Priya" };
  const sim = await makeSim("reinvention-kit.html", "preview-commitverify.html", NAMES);
  const { check, head } = sim;
  const p = await sim.ensurePage("u1", "Priya", "2026-09-21");
  await p.waitForTimeout(300);

  head("261025: one time commitment, one hour a week for each card");
  const commitment0 = await p.evaluate(() => window.__dbg.mainState().commitment);
  check("the commitment is 'light' (one hour a week)", commitment0 === "light", commitment0);
  const hours = await p.evaluate(() => window.__dbg.loopFor("light").reduce((a, L) => a + L[2], 0));
  check("the normal week is 1 hour", Math.abs(hours - 1) < 1e-9, hours);
  const mins = await p.evaluate(() => window.__dbg.loopFor("light").map(L => [L[0], Math.round(L[2] * 60)]));
  check("the split is practice 30, feedback 3, consume 18, retrieve 6, publish 3 minutes",
    JSON.stringify(mins) === JSON.stringify([["practice", 30], ["feedback", 3], ["consume", 18], ["retrieve", 6], ["publish", 3]]), mins);
  const unknown = await p.evaluate(() => JSON.stringify(window.__dbg.loopFor("medium")) === JSON.stringify(window.__dbg.loopFor("light")));
  check("a saved old level (minimum, medium, standard) reads as the one-hour week", unknown);

  head("Path shows the fixed line, not a picker");
  await p.evaluate(() => { const b = document.querySelector('[data-tab="path"]'); if (b) b.click(); });
  await p.waitForTimeout(400);
  const pickers = await p.evaluate(() => document.querySelectorAll("[data-commit-level]").length);
  check("there is no time picker on Path", pickers === 0, pickers);
  const line = await p.evaluate(() => { const el = Array.from(document.querySelectorAll(".startline")).find(x => /Weekly commitment/.test(x.innerText)); return el ? el.innerText : ""; });
  check("Path has no weekly commitment row", line === "", line.slice(0, 80));

  head("Today's loop shows the split");
  await p.evaluate(() => { const b = document.querySelector('[data-tab="today"]'); if (b) b.click(); });
  await p.waitForTimeout(400);
  const rows = await p.evaluate(() => Array.from(document.querySelectorAll(".loop-row")).map(r => r.querySelector(".lab").textContent + "=" + r.querySelector(".num").textContent));
  check("Today's loop shows Practise at 30 min and Consume at 18 min", rows.some(r => /^Practise=.*\/ 30 min$/.test(r)) && rows.some(r => /^Consume=.*\/ 18 min$/.test(r)), rows);

  head("The choice survives a reload");
  await p.waitForTimeout(1100);
  await p.reload();
  await p.waitForTimeout(500);
  const afterReload = await p.evaluate(() => window.__dbg.mainState().commitment);
  check("the commitment is still 'light' after a reload", afterReload === "light", afterReload);

  console.log(sim.out.join("\n"));
  console.log("\n=== COMMITVERIFY SUMMARY: " + (sim.fails === 0 ? "ALL PASS" : (sim.fails + " FAILURE(S)")) + " ===");
  await sim.close();
  process.exit(sim.fails === 0 ? 0 : 1);
})().catch(e => { console.error(e); process.exit(2); });
