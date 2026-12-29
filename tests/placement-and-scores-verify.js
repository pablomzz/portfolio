/* Verification for v21: the eight proposals from someone who finished all three parts.
   A placement, B gap between parts, C teams list (invitations + close-out), D sign-offs,
   E a proof score per part, F people who finish stay in the cohort with a job,
   G checked dates in the library, H wording. Several personas, same mock backend. */
const fs = require("fs");
const { makeSim } = require("./simlib");

const ANCHOR = "initGuide();initDb();initUser();";
const HOOKS = 'window.__p={M:()=>M(),G:()=>S.growth.data,save:()=>{S.main.save();S.growth.save();renderAll();},curWeek:curWeek,stateDigest:()=>stateDigest(),brief:()=>buildInput()[0].content,proofScore:()=>proofScore(),proofFlags:()=>proofFlags().map(f=>f[0]),evidencePack:()=>evidencePack(),furtherAlong:()=>furtherAlong(),myPair:()=>myPair(),demoHost:()=>demoHost(),cohortStats:()=>cohortStats(),me:()=>meId,mine:()=>myCohort(),ck:(id)=>{const r=findRes(id);return r?{ck:ckOf(r),stale:staleRes(r),chg:changedRes(r)}:null;}};';
const src = fs.readFileSync("reinvention-kit.html", "utf8");
if (src.split(ANCHOR).length !== 2) throw new Error("anchor");
fs.writeFileSync("reinvention-kit.v21v.html", src.replace(ANCHOR, HOOKS + ANCHOR));

const D = (y, m, d) => new Date(y, m - 1, d, 10, 0, 0).getTime();

(async () => {
  const NAMES = { u1: "Priya", u2: "Marco", u3: "Lena", u4: "Ana", u5: "Tom", u6: "Ben", u7: "Iris" };
  const sim = await makeSim("reinvention-kit.v21v.html", "preview-v21.html", NAMES);
  const { check, head, info, dbg, out, findings, close, changeSel, fillSel, clickSel, checkSel, gotoTab, pages, ensurePage, setFakeNow, store } = sim;
  const P = (pid, fn, arg) => dbg(pid, fn, arg);
  // v25: the Cohort tab has three views; cards and "You in the cohort" live under People
  
  const txt = (pid, sel) => dbg(pid, (s) => { const e = document.querySelector(s); return e ? e.innerText : ""; }, sel);
  const wait = (pid, ms) => pages[pid].waitForTimeout(ms || 300);
  async function prep(pid, name, start, nowMs) {
    await ensurePage(pid, name, start);
    await setFakeNow(pid, nowMs);
    await P(pid, (s) => { const m = window.__p.M(); if (m.startDate !== s) { m.startDate = s; window.__p.save(); } }, start);
    await wait(pid, 1100);
    check(name + "'s start date is " + start, (await P(pid, () => window.__p.M().startDate)) === start);
  }
  /* The edit and the save run in one step. They used to be two page calls, and a stored copy arriving
     between them (the echo of the previous save) could overwrite the edit before it was saved. */
  async function setG(pid, fn) { await P(pid, src => { (0, eval)("(" + src + ")")(); window.__p.save(); }, fn.toString()); await wait(pid, 1100); }
  
  const pack = (pid) => P(pid, () => window.__p.evidencePack());
  

  // ---------------- A. placement ----------------
  head("A. Start where your evidence is: Part 2's entry bar");
  await prep("u1", "Priya", "2026-10-05", D(2026, 9, 22));
  await gotoTab("u1", "path"); await clickSel("u1", '[data-view-part="2"]'); await wait("u1");
  const bar0 = await P("u1", () => { const b = document.querySelector("#sec-path .place"); return b ? { n: b.querySelectorAll("[data-bar]").length, dis: b.querySelector('[data-place="2"]').disabled, t: b.innerText } : null; });
  check("Part 2 shows a 'Start here instead?' entry bar with five lines and a locked button", !!bar0 && bar0.n === 5 && bar0.dis === true && /Start here instead\?/.test(bar0.t), bar0);
  check("Part 1's intro points at Part 2's entry bar", await P("u1", () => { document.querySelector('[data-view-part="1"]').click(); return /has an entry bar/.test(document.querySelector("#sec-path .intro").innerText); }));
  await clickSel("u1", '[data-view-part="2"]'); await wait("u1");
  for (let i = 0; i < 5; i++) { await checkSel("u1", '[data-bar="2:' + i + '"]', true); await wait("u1", 120); }
  check("all five ticked but no link: still locked", await P("u1", () => document.querySelector('[data-place="2"]').disabled === true));
  await fillSel("u1", "#bar-link-2", "https://example.org/portfolio"); await wait("u1", 150);
  check("with a link a stranger could open, the button unlocks", await P("u1", () => document.querySelector('[data-place="2"]').disabled === false));
  await clickSel("u1", '[data-place="2"]'); await wait("u1", 400);
  const pl = await P("u1", () => ({ placed: window.__p.M().placed, s2: window.__p.M().starts["2"], sw: Array.from(document.querySelectorAll(".part-row button small")).map(x => x.textContent), when: document.querySelector("#when").innerText, block: (document.querySelector("#sec-path .block h3") || {}).textContent }));
  check("placing marks Part 1 placed today and schedules Part 2 for next Monday (Sep 28)", pl.placed["1"] === "2026-09-22" && pl.s2 === "2026-09-28", pl);
  check("the switcher shows Part 1 as placed", pl.sw[0] === "placed", pl.sw);
  check("six days before Part 2 starts, the counter reads Part 2 of 3 · Week 0, with week 1 starting Monday", /Part 2 of 3 · Week 0 of 12/i.test(pl.when) && /Sep 21 – 25/.test(pl.when), pl.when);
  check("Part 2's page now says Placed, with the evidence link", /Placed/.test(pl.block) && (await txt("u1", "#sec-path")).indexOf("https://example.org/portfolio") >= 0, pl.block);
  await gotoTab("u1", "today");
  const t1 = await P("u1", () => ({ lead: document.querySelector("#sec-today .eyebrow").textContent, h2: document.querySelector("#sec-today h2").textContent, w0: /Set up before week 1/.test(document.querySelector("#sec-today").innerText) }));
  check("Today shows Part 2 week 1 as up next, and no Week 0", /Part 2 of 3 · week 1 starts Sep 28 · up next/.test(t1.lead) && t1.h2 === "Week 1: Map the platform" && !t1.w0, t1);
  check("the evidence pack and the panel both know about the placement", (await pack("u1")).indexOf("Placed past Part 1 on this evidence: https://example.org/portfolio") >= 0 && (await P("u1", () => window.__p.stateDigest())).indexOf("PLACED PAST: Part 1 on 2026-09-22") >= 0);

  await setFakeNow("u1", D(2026, 10, 7));
  const cwP = await P("u1", () => window.__p.curWeek());
  check("after Part 1's own start date passes, the placed part stays skipped: Part 2 week 2", cwP.part === 2 && cwP.local === 2, cwP);
  await gotoTab("u1", "path"); await clickSel("u1", '[data-view-part="1"]'); await wait("u1");
  check("Part 1's page says it was placed past, with an undo", /You placed past Part 1/.test(await txt("u1", "#sec-path")));
  await clickSel("u1", '[data-place-undo="1"]'); await wait("u1", 300);
  check("undo clears the placement", (await P("u1", () => window.__p.M().placed["1"])) === "");

  // ---------------- B. the gap between parts ----------------
  head("B. Between parts: what is still running without you, then a suggested start");
  await prep("u2", "Marco", "2026-06-29", D(2026, 9, 22));
  const g0 = await P("u2", () => ({ t: document.querySelector("#sec-today").innerText, sug: !!document.querySelector("[data-part-suggest]") }));
  check("Today asks what from Part 1 is still running without you", g0.t.indexOf("What is still running without you?") >= 0 && !!(await P("u2", () => document.querySelector("#still-1"))), g0.t.slice(0, 300));
  check("a start date for the next part is suggested right away, before the question is answered (v137, idea 61)", g0.sug);
  await gotoTab("u2", "path"); await clickSel("u2", '[data-view-part="2"]'); await wait("u2");
  check("Path's Part 2 hint sends you to Today first", (await txt("u2", "#sec-path .startline")).indexOf("First answer the question on Today") >= 0, await txt("u2", "#sec-path .startline"));
  await gotoTab("u2", "today");
  await fillSel("u2", "#still-1", "Flow Snapshot, run weekly by two platform engineers"); await changeSel("u2", "#still-1", "Flow Snapshot, run weekly by two platform engineers"); await wait("u2", 300);
  const g1 = await P("u2", () => ({ still: window.__p.M().after["1"].still, sug: (document.querySelector("[data-part-suggest]") || {}).dataset, t: document.querySelector("#sec-today").innerText }));
  check("the answer is saved", g1.still === "Flow Snapshot, run weekly by two platform engineers", g1.still);
  check("once answered, Today suggests Sep 28, the Monday after the prep week that follows Part 1 (ended Sep 20)", g1.sug && g1.sug.partSuggest === "2:2026-09-28" && g1.t.indexOf("Suggested start: Sep 28") >= 0, g1.sug);
  await gotoTab("u2", "path"); await clickSel("u2", '[data-view-part="2"]'); await wait("u2");
  check("Path's Part 2 hint now shows the same suggestion", (await txt("u2", "#sec-path .startline")).indexOf("Suggested: Sep 28, the Monday after the prep week that follows Part 1.") >= 0);
  check("the panel hears what is still running", (await P("u2", () => window.__p.stateDigest())).indexOf("Still running without them: Flow Snapshot") >= 0);
  await gotoTab("u2", "today"); await clickSel("u2", "[data-part-suggest]"); await wait("u2", 300);
  check("one click schedules Part 2 on the suggested Monday", (await P("u2", () => window.__p.M().starts["2"])) === "2026-09-28" && (await txt("u2", "#sec-today")).indexOf("Starts Sep 28") >= 0);

  // ---------------- C. teams: invitations a part early, and an ending for every team ----------------
  /* v216: removed: the kit is solo only, and this part tested the cohort. */

  head("E. Part 3 is scored on what other people did without you");
  await setG("u2", () => { window.__p.M().starts["3"] = "2027-01-18"; });
  await setFakeNow("u2", D(2027, 3, 15));
  const e1 = await P("u2", () => ({ cw: window.__p.curWeek(), sc: window.__p.proofScore(), f: window.__p.proofFlags() }));
  check("Part 3 week 9: the first three rows are other people's actions", e1.cw.part === 3 && e1.cw.local === 9 && e1.sc[0].lab === "sessions someone else ran without you" && e1.sc[1].lab === "people using what you built without you" && e1.sc[2].lab === "decisions that changed because of the work", e1.sc.map(s => s.lab));
  check("three of Part 3's five rows count what other people did (v217: no team rows)", e1.sc.length === 5 && e1.sc.filter(s => /someone else|without you|decisions that changed/.test(s.lab)).length === 3);
  check("nothing logged by week 8 of Part 3 is flagged", e1.f.some(f => /Nothing is logged that someone did without you/.test(f)));
  await gotoTab("u2", "field");
  check("Field shows the What-others-did block in Part 3", (await txt("u2", "#sec-field")).indexOf("What others did without you") >= 0);
  await setG("u2", () => { window.__p.G().wo = [{ what: "Kim ran the golden-path session", kind: "A session someone else ran", who: "Kim", date: "2027-03-01", link: "" }, { what: "Second session by Kim", kind: "A session someone else ran", who: "Kim", date: "2027-03-08", link: "" }, { what: "Data team on the golden path", kind: "A team using it without me", who: "Data team", date: "2027-03-09", link: "" }, { what: "Security approved agents writing tickets", kind: "A decision that changed", who: "Head of security", date: "2027-03-10", link: "" }]; });
  const e2 = await P("u2", () => ({ sc: window.__p.proofScore().slice(0, 3).map(s => s.v + "/" + s.d), f: window.__p.proofFlags(), p: window.__p.evidencePack() }));
  check("logging them moves the scoreboard: 2/3 sessions, 1/3 teams, 1/2 decisions", JSON.stringify(e2.sc) === JSON.stringify(["2/3", "1/3", "1/2"]), e2.sc);
  check("the pack shows counts only", e2.p.indexOf("## What others did without you (4)") >= 0 && e2.p.indexOf("a session someone else ran: 2") >= 0 && e2.p.indexOf("Kim") < 0 && e2.p.indexOf("Scoreboard (Part 3)") >= 0);
  await gotoTab("u2", "proof");
  check("Proof is the experiment log, with its add form (v160)", /Experiments/.test(await txt("u2", "#sec-proof")) && /Log an experiment/.test(await txt("u2", "#sec-proof")));
  await gotoTab("u2", "path"); await clickSel("u2", '[data-view-part="3"]'); await wait("u2");
  const w3 = await P("u2", () => { const a = document.querySelector('details.week[data-week="25"]'), b = document.querySelector('details.week[data-week="28"]'), c = document.querySelector('details.week[data-week="36"]'); a.open = b.open = c.open = true; document.querySelectorAll("details.wk-extra, details.wk-more").forEach(x => x.open = true); return [a.innerText, b.innerText, c.innerText]; });
  check("Part 3 starts with two public projects and may add a third by week 4; week 12 closes every piece of work out (v217)", w3[0].indexOf("two open-source projects") >= 0 && w3[1].indexOf("A third project is in the sample") >= 0 && w3[2].indexOf("Every piece of work from this part is closed out") >= 0);

  /* v216: section F (the cohort) was removed: the kit is solo only. */

  // ---------------- G. checked dates in the library ----------------
  head("G. Every library item says when it was last checked");
  store["checks/ATL-01"] = { ck: "2027-03-30", ok: true };
  store["checks/ATL-33"] = { ck: "2027-03-30", ok: false, note: "The exam price changed." };
  await prep("u7", "Iris", "2026-09-21", D(2026, 9, 22));
  await gotoTab("u7", "library"); await changeSel("u7", "#f-tier", "3"); await wait("u7", 300);
  check("ATL-32 says Checked Sep 2026", (await txt("u7", '.card[data-card="ATL-32"] .ck')) === "Checked Sep 2026");
  store["checks/evil"] = { ck: "2027-01-01", ok: false, note: "<script>x</script>" };
  store["resources/agt20260922a"] = { t: "10 Lessons for Agentic Coding", u: "https://example.org/lessons", by: "Drew Breunig", track: "AGT", f: "article", m: 15, c: "free", code: 1, why: "why", a: "apply", k: 2 };
  await setFakeNow("u7", D(2027, 4, 1));
  await gotoTab("u7", "library"); await changeSel("u7", "#f-tier", "3");
  /* The check records reach the page through the mock database after the tab opens; a fixed wait lost that race under load
     (backlog: v21-verify Library re-checks). Poll for the last records we assert on, up to 8 seconds, then read. */
  for (let i = 0; i < 40; i++) {
    const landed = await P("u7", () => { const a = document.querySelector('.card[data-card="ATL-01"] .ck'), b = document.querySelector('.card[data-card="ATL-33"] .chg'); return !!(a && b); });
    if (landed) break;
    await wait("u7", 200);
  }
  await wait("u7", 300);
  const g1c = await P("u7", () => ({ a32: (document.querySelector('.card[data-card="ATL-32"] .ck') || {}).textContent, a01: (document.querySelector('.card[data-card="ATL-01"] .ck') || {}).textContent, chg: (document.querySelector('.card[data-card="ATL-33"] .chg') || {}).textContent, mine: Array.from(document.querySelectorAll(".card")).filter(c => /10 Lessons/.test(c.innerText)).map(c => (c.querySelector(".ck") || {}).textContent)[0], evil: document.body.innerHTML.indexOf("<script>x</script>") >= 0 }));
  /* A late check is work for the person who keeps the kit, so the public page has no label and no filter for it (apps/kit/texts.js). */
  check("six months on, ATL-32 still says when it was checked, with no reproach", g1c.a32 === "Checked Sep 2026", g1c.a32);
  check("a re-check from the daily job resets ATL-01 to Mar 2027, labelled Re-checked on its page", g1c.a01 === "Re-checked on its page Mar 2027", g1c.a01);
  check("a failed re-check shows what changed on ATL-33", g1c.chg === "Changed since it was addedThe exam price changed.", g1c.chg);
  check("a resource added through the collection takes its date from its id", g1c.mine === "Checked Sep 2026", g1c.mine);
  check("a check record with a malformed id is ignored", !g1c.evil && (await P("u7", () => { const k = window.__p.ck("ATL-32"); return k.stale === false && !k.chg; })));
  const due = await P("u7", () => ({ opts: Array.from(document.querySelectorAll("#f-status option")).map(o => o.value), said: /due a check/i.test(document.querySelector("#sec-library").textContent) }));
  check("the Library has no Due a check filter and does not say the words", JSON.stringify(due.opts) === '["","todo","saved","done"]' && !due.said, due);
  await gotoTab("u7", "path"); await clickSel("u7", '[data-view-part="1"]'); await wait("u7", 300);
  const rl = await P("u7", () => { const d = document.querySelector('details.week[data-week="1"]'); d.open = true; return Array.from(d.querySelectorAll(".rl small")).map(s => s.textContent); });
  check("reading lines on Path do not say due a check either", rl.length > 0 && !rl.some(s => /due a check/i.test(s)), rl.slice(0, 2));

  // ---------------- H. wording ----------------
  head("H. Wording");
  await gotoTab("u7", "how"); await wait("u7", 300);
  const how = await txt("u7", "#sec-how");
  check("How it works no longer mentions a morning brief", how.indexOf("morning brief") < 0 && how.indexOf("Open Today. It names today’s card and its core target. Do five minutes of Recall") >= 0);
  check("How it works explains the entry bar, the still-running question and sign-offs", how.indexOf("each have an entry bar on Path") >= 0 && how.indexOf("what from that part is still running without you") >= 0 && how.indexOf("counts only with that team's written sign-off") >= 0);
  check("the Today guide no longer promises a morning brief", how.indexOf("The morning brief written overnight") < 0);
  const br = await P("u7", () => window.__p.brief());
  check("the advisor brief no longer says 'new connections'", br.indexOf("new connections") < 0 && br.indexOf("sharper working relationships and a decision") >= 0);
  const bodyAll = await P("u7", () => document.body.innerText);
  check("no 'offer' crept into the visible page", !/\boffer(s|ed|ing)?\b/i.test(bodyAll.replace(/offering advice/g, "")), (bodyAll.match(/.{40}\boffer.{40}/i) || [""])[0]);

  head("No console or page errors anywhere in the tour");
  info("fails: " + sim.fails);
  console.log(out.join("\n"));
  console.log("\n=== V21-VERIFY SUMMARY: " + (sim.fails === 0 ? "ALL PASS" : (sim.fails + " FAILURE(S)")) + " ===");
  if (findings.length) console.log("Findings:\n" + findings.join("\n"));
  await close();
  process.exit(sim.fails === 0 ? 0 : 1);
})().catch(e => { console.error("SCRIPT ERROR", e); process.exit(2); });
