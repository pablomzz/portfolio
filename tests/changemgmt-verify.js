/* CHANGEMGMT-VERIFY -- targeted verification for the two change-management
   improvements: (1) the Change tab intro names the full Ending/Neutral Zone/New
   Beginning arc, and (2) ADKAR scan history shows barrier movement, not just a flat
   list of numbers. Single persona, kept deliberately light. */
const { makeSim } = require("./simlib");

(async () => {
  const NAMES = { u1: "Renata" };
  const sim = await makeSim("reinvention-kit.html", "preview-changemgmt-verify.html", NAMES);
  const { check, head, out } = sim;
  const p = await sim.ensurePage("u1", "Renata", "2026-09-21");
  await p.waitForTimeout(300);
  await sim.gotoTab("u1", "change");
  // v143: Change opens on the three-question flow; these checks read the tools under "Optional tools"
  await p.evaluate(() => { const s = document.querySelector('#sec-change [data-goto="tools"]'); if (s) s.click(); }); await p.waitForTimeout(300);

  head("The Change tab intro names all three Bridges phases, not just the neutral zone");
  const introText = await p.evaluate(() => { const el = document.querySelector("#sec-change .sec-h"); return el ? el.innerText : ""; });
  check("intro still names weeks 5-8 as the neutral zone (unchanged)", /neutral zone/i.test(introText), introText);
  check("intro now names weeks 1-2 as the ending", /weeks 1 and 2 are the ending/i.test(introText), introText);
  check("intro now names weeks 9-12 as the new beginning", /weeks 9 to 12 are the new beginning/i.test(introText), introText);

  head("No scan yet: the trend area says so plainly, and the ADKAR block itself is unaffected");
  const trend0 = await p.evaluate(() => { const el = document.querySelector("#adkar-trend"); return el ? el.textContent : "MISSING"; });
  check("with zero scans, the trend line reads 'No scan saved yet.'", trend0 === "No scan saved yet.", trend0);
  const adkarRows = await p.evaluate(() => document.querySelectorAll(".ad-row").length);
  check("all five ADKAR rows still render (this change didn't touch the live scoring block)", adkarRows === 5, adkarRows);

  head("First scan: Ability scored low (2) -- the barrier -- gets named in the trend line");
  await p.evaluate(() => { const b = document.querySelector('[data-adkar="B:2"]'); if (b) b.click(); });
  await p.waitForTimeout(200);
  await p.evaluate(() => { const b = document.querySelector("#scan-save"); if (b) b.click(); });
  await p.waitForTimeout(300);
  const trend1 = await p.evaluate(() => { const el = document.querySelector("#adkar-trend"); return el ? el.textContent : "MISSING"; });
  check("the first scan's own barrier (Ability, score 2) is named", /Ability \(2\)/.test(trend1), trend1);
  check("with only one scan saved, there is no movement sentence yet", !/was the barrier at the first scan/.test(trend1), trend1);

  head("Second scan, same barrier element now higher (4): the trend line reports real movement");
  await p.evaluate(() => { const b = document.querySelector('[data-adkar="B:4"]'); if (b) b.click(); });
  await p.waitForTimeout(200);
  await p.evaluate(() => { const b = document.querySelector("#scan-save"); if (b) b.click(); });
  await p.waitForTimeout(300);
  const trend2 = await p.evaluate(() => { const el = document.querySelector("#adkar-trend"); return el ? el.textContent : "MISSING"; });
  check("both saved scans are listed", (trend2.match(/barrier:/g) || []).length === 2, trend2);
  check("the movement sentence correctly reports Ability moving from 2 to 4", /Ability was the barrier at the first scan \(2\) and is now at 4 — it is moving\./.test(trend2), trend2);

  head("Third scan, live score untouched since the second (still 4): confirms the FIRST scan stays the fixed anchor, not the most recent prior one");
  await p.evaluate(() => { const b = document.querySelector("#scan-save"); if (b) b.click(); });
  await p.waitForTimeout(300);
  const trend3 = await p.evaluate(() => { const el = document.querySelector("#adkar-trend"); return el ? el.textContent : "MISSING"; });
  check("three scans are now listed", (trend3.match(/barrier:/g) || []).length === 3, trend3);
  check("the movement sentence still compares against the FIRST scan (2), not the second (4), so it still reads as movement", /Ability was the barrier at the first scan \(2\) and is now at 4 — it is moving\./.test(trend3), trend3);

  console.log(out.join("\n"));
  console.log("\n" + (sim.fails ? sim.fails + " FAILURES" : "all checks passed"));
  await sim.close();
  process.exit(sim.fails ? 1 : 0);
})().catch(e => { console.error("CRASH:", e); process.exit(2); });
