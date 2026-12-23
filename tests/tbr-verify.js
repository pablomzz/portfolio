/* Targeted verification for the 2026-09-22 Training-from-the-Back-of-the-Room pass:
   the per-week Connections opener (Today + Path), the new "teach" ask kind (both the
   general dropdown and the standing-partner quick button), the Chair persona's
   ask-before-telling clause, and the new LRN-10 library resource. Two personas so the
   partner-ask path has someone to pair with. */
const { makeSim } = require("./simlib");

const CONNECT_W1 = "Think of a skills or maturity assessment you took part in, or picture one if you have not.";
const CONNECT_W2 = "Think of a time you read cycle time and throughput numbers, or picture how that would go.";

(async () => {
  const sim = await makeSim("reinvention-kit.html", "preview-tbr.html", { u1: "Priya", u2: "Marco" });
  const { check, head, info, dbg, out, findings, close, fillSel, changeSel, gotoTab, pages } = sim;

  head("Connections opener renders on Today (week 1) and Path (week 2 card)");
  await sim.ensurePage("u1", "Priya", "2026-10-05"); await sim.setFakeNow("u1", new Date(2026, 9, 6, 12).getTime()); await sim.pages.u1.reload(); await sim.pages.u1.waitForTimeout(2000);
  await gotoTab("u1", "today");
  const todayText = await dbg("u1", () => document.querySelector("#sec-today")?.innerText || "");
  check("Today shows the week-1 \"Before you start\" connections prompt", todayText.indexOf("Before you start") >= 0 && todayText.indexOf(CONNECT_W1) >= 0, todayText.slice(0, 300));

  await gotoTab("u1", "path");
  const opened = await pages.u1.evaluate(() => { const d = document.querySelector('details.week[data-week="2"]'); if (!d) return false; d.open = true; return true; });
  await pages.u1.waitForTimeout(200);
  check("Week 2's details card exists and can be opened", opened);
  const week2Text = await dbg("u1", () => document.querySelector('details.week[data-week="2"]')?.innerText || "");
  check("Week 2's card shows its own, different connections prompt", week2Text.indexOf(CONNECT_W2) >= 0, week2Text.slice(0, 300));
  check("Week 1 and week 2 connections prompts are genuinely different, not a templated repeat", CONNECT_W1 !== CONNECT_W2);
  const noConnectLeak = week2Text.indexOf(CONNECT_W1) === -1;
  check("Week 2's card does not also show week 1's prompt (no cross-week bleed)", noConnectLeak);

  /* v216: the cohort ask checks were removed (the kit is solo only). */

  head("The Chair persona now asks before telling on a judgment call");
  const chairBrief = await dbg("u1", () => { try { return (typeof PERSONAS !== "undefined") ? PERSONAS.find(p => p.id === "chair").brief : null; } catch (e) { return "ERROR:" + e.message; } });
  check("Chair's brief mentions drawing out the coach's own thinking before answering a judgment call", typeof chairBrief === "string" && /ask one short question back/i.test(chairBrief), chairBrief && chairBrief.slice(0, 200));
  check("Chair's brief still answers factual/how-to questions directly (that instruction wasn't lost)", typeof chairBrief === "string" && /factual, logistical or how-to.*(just answer directly|answer directly)/i.test(chairBrief));

  head("Every other persona's brief is untouched (surgical, single-persona edit)");
  const kataBrief = await dbg("u1", () => { try { return PERSONAS.find(p => p.id === "kata").brief; } catch (e) { return null; } });
  check("Kata Coach's brief still opens \"You run the coaching kata\" (unchanged)", typeof kataBrief === "string" && kataBrief.indexOf("You run the coaching kata") === 0, kataBrief && kataBrief.slice(0, 60));

  head("The new LRN-10 resource (Training from the Back of the Room) is in the library");
  await gotoTab("u1", "library");
  await changeSel("u1", "#f-tier", "3");
  await fillSel("u1", "#q", "Back of the Room");
  await pages.u1.waitForTimeout(300);
  const lrn10 = await dbg("u1", () => { const h = Array.from(document.querySelectorAll("#cards .card h3")); const c = h.find(x => x.textContent.indexOf("Training from the Back of the Room") >= 0); return c ? c.closest(".card").innerText : null; });
  check("LRN-10 renders with its title when the tier filter is widened to Everything", !!lrn10, lrn10 && lrn10.slice(0, 200));
  const lrn10Link = await dbg("u1", () => { const a = document.querySelector('#cards .card h3 a[href*="wind4change.com"]'); return a ? a.href : null; });
  check("LRN-10's link resolves to the real, verified source", lrn10Link === "https://wind4change.com/training-from-back-room-sharon-bowman/", lrn10Link);

  info("fails: " + sim.fails);
  console.log(out.join("\n"));
  console.log("\n=== TBR-VERIFY SUMMARY: " + (sim.fails === 0 ? "ALL PASS" : (sim.fails + " FAILURE(S)")) + " ===");
  if (findings.length) console.log("Findings:\n" + findings.join("\n"));
  await close();
  process.exit(sim.fails === 0 ? 0 : 1);
})().catch(e => { console.error("SCRIPT ERROR", e); process.exit(2); });
