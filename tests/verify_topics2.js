/* Targeted verification for the 2026-09-22 library addition: Liberating
   Structures (PLR-10), Art of Hosting (PLR-11), Sociocracy (PLR-12). Single
   persona -- this is a content-only addition, no cohort or concurrency
   logic touched. */
const { makeSim } = require("./simlib");

(async () => {
  const sim = await makeSim("reinvention-kit.html", "preview-topics2.html", { u1: "Priya" });
  const { check, head, info, dbg, out, findings, close, changeSel, gotoTab, pages } = sim;

  head("All three new cards render with the correct titles once the tier filter is widened to Everything");
  await sim.ensurePage("u1", "Priya");
  await gotoTab("u1", "library");
  await pages.u1.waitForTimeout(200);
  await changeSel("u1", "#f-tier", "3");
  await pages.u1.click('#tracks button[data-track="PLR"]');
  await pages.u1.waitForTimeout(300);

  head("The PLR shelf's item count grew from 9 to 12 (shown once tier is widened to Everything)");
  const plrBtnLabel = await dbg("u1", () => { const b = document.querySelector('#tracks button[data-track="PLR"]'); return b ? b.textContent : null; });
  check("PLR shelf button shows a count of 13 (PLR-13 added in v67)", /13/.test(plrBtnLabel || ""), plrBtnLabel);
  const titles = await dbg("u1", () => Array.from(document.querySelectorAll("#cards .card h3")).map(h => h.textContent.trim()));
  check("Liberating Structures card renders", titles.some(t => t.indexOf("Liberating Structures") >= 0), titles);
  check("Art of Hosting card renders", titles.some(t => t.indexOf("Art of Hosting") >= 0), titles);
  check("Sociocracy card renders", titles.some(t => t.indexOf("Sociocracy") >= 0), titles);
  check("Filtering to the PLR shelf at tier 3 shows exactly 13 cards", titles.length === 13, titles.length);

  head("Each new card's link resolves to its real, verified source");
  const links = await dbg("u1", () => Array.from(document.querySelectorAll("#cards .card h3 a")).map(a => a.href));
  check("Liberating Structures links to liberatingstructures.com", links.includes("https://www.liberatingstructures.com/"), links);
  check("Art of Hosting links to Chris Corrigan's article", links.includes("https://www.chriscorrigan.com/parkinglot/what-is-the-art-of-hosting/"), links);
  check("Sociocracy links to Sociocracy For All", links.includes("https://www.sociocracyforall.org/sociocracy/"), links);

  head("No console or page errors anywhere in the tour");
  info("fails: " + sim.fails);
  console.log(out.join("\n"));
  console.log("\n=== TOPICS2-VERIFY SUMMARY: " + (sim.fails === 0 ? "ALL PASS" : (sim.fails + " FAILURE(S)")) + " ===");
  if (findings.length) console.log("Findings:\n" + findings.join("\n"));
  await close();
  process.exit(sim.fails === 0 ? 0 : 1);
})().catch(e => { console.error("SCRIPT ERROR", e); process.exit(2); });
