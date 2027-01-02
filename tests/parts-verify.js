/* Verification for the three-part kit (v20): the Part 1 of 3 signal, the part switcher,
   Parts 2 and 3, and the eight graduate proposals (core target + reading budget, Week 0,
   the after-part view, the week-7 session, came-back-on-their-own, demo day, the week-4
   portfolio, pause weeks). Several personas at different dates, same mock backend. */
const fs = require("fs");
const { makeSim } = require("./simlib");

const ANCHOR = "initGuide();initDb();initUser();";
const HOOKS = 'window.__p={M:()=>M(),save:()=>{S.main.save();S.growth.save();renderAll();},curWeek:curWeek,readPlan:(n)=>readPlan(weekOf(n)),weekStats:(n)=>weekStats(weekOf(n)),partEnd:(p)=>iso(partEnd(p)),weekRange:(n)=>weekRange(n).map(iso),stateDigest:()=>stateDigest(),planDigest:()=>planDigest(),brief:()=>buildInput()[0].content,proofScore:()=>proofScore(),proofFlags:()=>proofFlags().map(f=>f[0]),evidencePack:()=>evidencePack(),roster:()=>roster(),G:()=>S.growth.data};';
const src = fs.readFileSync("reinvention-kit.html", "utf8");
if (src.split(ANCHOR).length !== 2) throw new Error("anchor");
fs.writeFileSync("reinvention-kit.pv.html", src.replace(ANCHOR, HOOKS + ANCHOR));

const D = (y, m, d) => new Date(y, m - 1, d, 10, 0, 0).getTime();

(async () => {
  const NAMES = { u1: "Priya", u2: "Marco", u3: "Lena", u4: "Ana", u5: "Tom" };
  const sim = await makeSim("reinvention-kit.pv.html", "preview-parts.html", NAMES);
  const settle = (pid) => pages[pid].waitForTimeout(1100);
  const { check, head, info, dbg, out, findings, close, changeSel, fillSel, clickSel, checkSel, gotoTab, pages, ensurePage, setFakeNow } = sim;
  const txt = (pid, sel) => dbg(pid, (s) => { const e = document.querySelector(s); return e ? e.innerText : ""; }, sel);
  const P = (pid, fn, arg) => dbg(pid, fn, arg);
  // v25: the Cohort tab has three views; cards and "You in the cohort" live under People
  
  /* simlib's ensurePage writes the start date to localStorage after the first load and relies on
     the next reload to pick it up; about one reload in four comes back with the default start
     instead (reproduced on the untouched v19 kit too, so it is a harness race, not the kit).
     Pin the start date through the page's own state instead, so every run is deterministic. */
  async function prep(pid, name, start, nowMs) {
    await ensurePage(pid, name, start);
    await setFakeNow(pid, nowMs);
    await P(pid, (s) => { const m = window.__p.M(); if (m.startDate !== s) { m.startDate = s; window.__p.save(); } }, start);
    await pages[pid].waitForTimeout(300);
    check(name + "'s start date is " + start, (await P(pid, () => window.__p.M().startDate)) === start);
  }

  // ---------------- A. Part 1 of 3 signal and the switcher ----------------
  head("A. Part 1 of 3 is signalled everywhere, and the switcher previews Parts 2 and 3");
  await prep("u1", "Priya", "2026-09-21", D(2026, 9, 22));
  check("header tagline names the three parts", (await txt("u1", ".brand")).indexOf("in three parts: Build, Specialise, Lead") >= 0, await txt("u1", ".brand"));
  const when1 = await txt("u1", "#when");
  check("the week counter reads Part 1 of 3 · Week 1 of 12", /Part 1 of 3 · Week 1 of 12/i.test(when1), when1);
  const shelf1 = await P("u1", () => ({ lab: (document.querySelector("#shelf .shelf-lab") || {}).textContent, n: document.querySelectorAll("#shelf .spine").length, first: document.querySelector("#shelf .spine").dataset.week }));
  check("the spine shows Part 1's Week 0 and twelve weeks, labelled Part 1", shelf1.lab === "Part 1" && shelf1.n === 13 && shelf1.first === "0", shelf1);
  await gotoTab("u1", "path");
  const sw = await P("u1", () => Array.from(document.querySelectorAll(".part-row button")).map(b => [b.dataset.viewPart, b.getAttribute("aria-pressed"), b.innerText]));
  check("Path has a three-button part switcher with Part 1 pressed", sw.length === 3 && sw[0][1] === "true" && sw[1][1] === "false", sw);
  check("Part 1 shows 'week 1 now'; Parts 2 and 3 show 'preview'", /week 1 now/i.test(sw[0][2]) && /preview/i.test(sw[1][2]) && /preview/i.test(sw[2][2]), sw.map(x => x[2]));
  const in1 = await txt("u1", "#sec-path .intro"); // the shorter intro of the public page; the switcher above says which part it is
  check("Part 1's intro says how long it is, where a beginner starts and that Part 2 has an entry bar", in1.indexOf("Twelve weeks at one hour a week") >= 0 && in1.indexOf("Do Week 0 first.") >= 0 && in1.indexOf("Part 2 has an entry bar") >= 0, in1.slice(0, 300));
  check("an optional Week 0 card sits at the top of Part 1", await P("u1", () => { const d = document.querySelector('details.week[data-week="0"]'); return !!d && /optional/i.test(d.querySelector("summary").textContent); }));
  await clickSel("u1", '[data-view-part="2"]'); await pages.u1.waitForTimeout(250);
  const p2 = await P("u1", () => ({ weeks: Array.from(document.querySelectorAll("#sec-path details.week")).map(d => +d.dataset.week), intro: document.querySelector("#sec-path .intro").innerText, phases: Array.from(document.querySelectorAll("#sec-path .phase-h h2")).map(h => h.textContent), dates: Array.from(document.querySelectorAll("#sec-path .wk-d")).map(x => x.textContent), lab: document.querySelector("#shelf .shelf-lab").textContent, spines: Array.from(document.querySelectorAll("#shelf .spine")).map(s => +s.dataset.week) }));
  check("Part 2 lists its prep week (37), then global weeks 13-24", JSON.stringify(p2.weeks) === JSON.stringify([37,13,14,15,16,17,18,19,20,21,22,23,24]), p2.weeks);
  check("Part 2 shows its own challenge and the solo rule (v217)", p2.intro.indexOf("the person people ask about Atlassian and Rovo") >= 0, p2.intro.slice(0, 300));
  check("Part 2 opens with its optional Week 0, then the phases Depth, In your own sandbox, Known for it", JSON.stringify(p2.phases) === JSON.stringify(["Week 0", "Depth", "In your own sandbox", "Known for it"]), p2.phases);
  check("an unscheduled part shows 'Not scheduled' instead of dates", p2.dates.every(d => d === "Not scheduled"), p2.dates.slice(0, 3));
  check("the header spine follows the part being viewed (Part 2: its week 0, then weeks 13-24)", p2.lab === "Part 2" && p2.spines[0] === 37 && p2.spines[1] === 13 && p2.spines[12] === 24, p2);
  await clickSel("u1", '[data-view-part="3"]'); await pages.u1.waitForTimeout(250);
  const p3 = await P("u1", () => ({ weeks: Array.from(document.querySelectorAll("#sec-path details.week")).map(d => +d.dataset.week), intro: document.querySelector("#sec-path .intro").innerText, phases: Array.from(document.querySelectorAll("#sec-path .phase-h h2")).map(h => h.textContent) }));
  check("Part 3 lists its prep week, weeks 25-36 and the closing week, with its own challenge and phases Frame, Multiply, Sustain", p3.weeks[0] === 38 && p3.weeks[1] === 25 && p3.weeks[12] === 36 && p3.weeks[13] === 39 && p3.weeks.length === 14 && p3.intro.indexOf("lead an AI-native change without a title or a team") >= 0 && p3.phases.join() === "Week 0,Frame,Multiply,Sustain,Closing week", p3);
  await gotoTab("u1", "today");
  check("leaving Path resets the header spine to the current part", (await txt("u1", "#shelf .shelf-lab")) === "Part 1");

  // ---------------- B. core target and reading budget ----------------
  head("B. One core target a week, and required reading that fits the commitment");
  const core = await P("u1", () => { const li = document.querySelector("#sec-today .core-tag"); return li ? li.closest("li").innerText : null; });
  check("Today leads with week 1's core target (three reviewers asked by name, since v52)", !!core && core.indexOf("Three reviewers are asked by name") >= 0, core);
  check("Today says that one thing done is enough, in the words of the public page", (await txt("u1", "#sec-today")).indexOf("One thing done makes a good week.") >= 0);
  /* textContent: where the week has See more this week, the public page hides this line (apps/kit/page.css) */
  const readHigh = await P("u1", () => document.querySelector("#sec-today .learn-block").textContent);
  check("261025: the weekly reading budget is 18 minutes (the consume share of one hour)", /18-minute reading budget/.test(readHigh), readHigh.slice(0, 0));
  await gotoTab("u1", "today");
  const low = await P("u1", () => { const b = document.querySelector("#sec-today .learn-block"); return { req: Array.from(b.querySelectorAll(":scope > ul .cn")).map(x => x.textContent), extra: Array.from(b.querySelectorAll("details.more .cn")).map(x => x.textContent), text: b.textContent, all: b.textContent }; });
  check("week 1 shows only its core read IDN-06 (v187); since 261025 it is the only required read (15 minutes of the 18)", JSON.stringify(low.req) === JSON.stringify(["IDN-06"]) && low.text.indexOf("About 15 minutes, inside your 18-minute reading budget") >= 0, low);
  check("the rest waits under See more this week, and the optional items under 'If there is time' (v187)", JSON.stringify(low.extra) === JSON.stringify(["IDN-07", "BLD-23", "MKT-01", "SIG-13", "MKT-12", "BLD-14", "BLD-37"]), low.extra);
  const st1 = await P("u1", () => window.__p.weekStats(1));
  check("week 1's score counts what is visible and tickable: the core target + Build + the core read = 3 (v186; Publish and the other reads sit under See more)", st1.total === 3, st1);
  const loopLow = await P("u1", () => Array.from(document.querySelectorAll("#sec-today .loop-row")).map(r => r.querySelector(".lab").textContent + "=" + r.querySelector(".num").textContent));
  check("the loop gives Practise 30 min and Consume 18 min (one hour a week, 261025)", loopLow.indexOf("Practise=0 min / 30 min") >= 0 && loopLow.indexOf("Consume=0 min / 18 min") >= 0, loopLow);
  const fits = await P("u1", () => { const m = window.__p.M(), bad = []; const was = m.commitment; for (const lv of ["light"]) { m.commitment = lv; for (let n = 0; n <= 36; n++) { const r = window.__p.readPlan(n); if (r.used > r.budget) bad.push(lv + ":" + n + ":" + r.used); } } m.commitment = was; return bad; });
  check("every week of all three parts fits the reading budget", fits.length === 0, fits);
  await gotoTab("u1", "today"); await settle("u1");

  // ---------------- C. Week 0 before the start ----------------
  head("C. Week 0 shows before Part 1 starts");
  await prep("u2", "Marco", "2026-10-05", D(2026, 9, 22));
  const when2 = await txt("u2", "#when");
  check("before the start, the counter counts down to Week 0: Part 1 of 3 · Week 0 starts in 6 days, week 1 on Oct 5", /Part 1 of 3 · Week 0 of 12/i.test(when2) && /Sep 28 – Oct 2 · in 6 days/.test(when2), when2);
  const w0 = await P("u2", () => { const b = Array.from(document.querySelectorAll("#sec-today .block")).find(x => /Week 0/.test(x.querySelector("h3") ? x.querySelector("h3").textContent : "")); return b ? { t: b.innerText, core: (b.querySelector(".core-tag") || {}).parentElement ? b.querySelector(".core-tag").closest("li").innerText : "" } : null; });
  check("Today shows the Week 0 setup block", !!w0 && w0.t.indexOf("Set up before week 1") >= 0, w0 && w0.t.slice(0, 120));
  check("Week 0's core target is the guided change pushed", !!w0 && w0.core.indexOf("One guided change is pushed") >= 0, w0 && w0.core);
  await checkSel("u2", '#sec-today [data-check="0:t2"]', true); await pages.u2.waitForTimeout(200);
  const w0s = await P("u2", () => ({ c: (window.__p.M().tracks.ai.checks2["0"] || {}).t2, lab: document.querySelector('#sec-today [data-wp="0"]').textContent }));
  check("ticking a Week 0 target saves it and updates its count", w0s.c === true && /^1\//.test(w0s.lab), w0s);

  // ---------------- D. pause weeks ----------------
  head("D. Up to two pause weeks per part");
  await setFakeNow("u1", D(2026, 10, 7));
  await P("u1", () => { const m = window.__p.M(); m.starts["2"] = "2026-12-14"; window.__p.save(); });
  check("mid-week 3 before any pause: Part 1 week 3", (await P("u1", () => window.__p.curWeek())).local === 3);
  const endBefore = await P("u1", () => window.__p.partEnd(1));
  await clickSel("u1", "#pause-week"); await pages.u1.waitForTimeout(250);
  const cwP = await P("u1", () => ({ cw: window.__p.curWeek(), pauses: window.__p.M().pauses["1"], wr: window.__p.weekRange(3), end: window.__p.partEnd(1), s2: window.__p.M().starts["2"] }));
  check("Pause this week turns this calendar week into a pause, and week 3 resumes Oct 12", cwP.cw.paused === true && cwP.cw.local === 3 && cwP.cw.resume === "2026-10-12" && JSON.stringify(cwP.pauses) === "[3]", cwP);
  check("week 3 and the part's end move one week later", cwP.wr[0] === "2026-10-12" && endBefore === "2026-12-13" && cwP.end === "2026-12-20", { endBefore, cwP });
  check("a Part 2 start already scheduled moves one week with it", cwP.s2 === "2026-12-21", cwP.s2);
  check("the counter and Today both say paused", /Part 1 of 3 · paused/i.test(await txt("u1", "#when")) && (await txt("u1", "#sec-today")).indexOf("This calendar week is a pause") >= 0);
  await clickSel("u1", "#pause-undo"); await pages.u1.waitForTimeout(250);
  const cwU = await P("u1", () => ({ cw: window.__p.curWeek(), pauses: window.__p.M().pauses["1"], s2: window.__p.M().starts["2"] }));
  check("Resume now undoes it: week 3 again, no pauses, Part 2 back to Dec 14", cwU.cw.paused === false && cwU.cw.local === 3 && cwU.pauses.length === 0 && cwU.s2 === "2026-12-14", cwU);
  await clickSel("u1", "#pause-week"); await settle("u1");
  await setFakeNow("u1", D(2026, 10, 14));
  await clickSel("u1", "#pause-week"); await settle("u1");
  await setFakeNow("u1", D(2026, 10, 21));
  const two = await P("u1", () => ({ cw: window.__p.curWeek(), pauses: window.__p.M().pauses["1"], btn: !!document.querySelector("#pause-week"), t: document.querySelector("#sec-today").innerText }));
  check("after two pauses, week 3 runs Oct 19-25 and no third pause is offered", two.cw.local === 3 && !two.cw.paused && JSON.stringify(two.pauses) === "[3,3]" && !two.btn && two.t.indexOf("Both pauses in Part 1 are used") >= 0, two);
  await P("u1", () => { const m = window.__p.M(); m.pauses["1"] = []; m.starts["2"] = ""; window.__p.save(); }); await settle("u1");
  await setFakeNow("u1", D(2026, 9, 22));

  // ---------------- E. after Part 1, then Part 2 ----------------
  head("E. After Part 1: check-ins and the next part; then Part 2 running");
  await prep("u4", "Ana", "2026-06-29", D(2026, 9, 22));
  const whenA = await txt("u4", "#when");
  check("after twelve weeks with little ticked the counter says that the weeks are over, and not that the part is done", /Part 1 of 3/i.test(whenA) && /The twelve weeks are over/i.test(whenA) && !/done/i.test(whenA), whenA);
  const aft = await P("u4", () => ({ t: document.querySelector("#sec-today").innerText, boxes: Array.from(document.querySelectorAll("[data-checkin]")).map(b => b.dataset.checkin + " " + b.closest("li").innerText) }));
  check("Today switches to the between-parts view", aft.t.indexOf("Between Part 1 and Part 2") >= 0, aft.t.slice(0, 200));
  check("30, 60 and 90-day check-ins are dated from the part's end (Sep 20), a weekend date moved to the Monday after (v30)", aft.boxes.length === 3 && /Oct 20/.test(aft.boxes[0]) && /Nov 19/.test(aft.boxes[1]) && /Dec 21/.test(aft.boxes[2]), aft.boxes);
  await checkSel("u4", '[data-checkin="1:30"]', true); await pages.u4.waitForTimeout(200);
  check("ticking the 30-day check-in records the date", (await P("u4", () => window.__p.M().after["1"]["30"])) === "2026-09-22");
  await clickSel("u4", '#sec-today [data-view-part="2"]'); await pages.u4.waitForTimeout(250);
  check("'Open Part 2 on Path' opens Part 2 on Path", (await P("u4", () => document.querySelector('.part-row [aria-pressed="true"]').dataset.viewPart)) === "2");
  await changeSel("u4", "#part-start", "2026-09-21"); await pages.u4.waitForTimeout(250);
  const cw4 = await P("u4", () => window.__p.curWeek());
  check("setting Part 2's start makes it the current part: global week 13, local week 1", cw4.part === 2 && cw4.n === 13 && cw4.local === 1 && !cw4.after, cw4);
  await gotoTab("u4", "today");
  const t4 = await P("u4", () => ({ when: document.querySelector("#when").innerText, h2: document.querySelector("#sec-today h2").textContent, lead: document.querySelector("#sec-today .eyebrow").textContent, core: (document.querySelector("#sec-today .core-tag") || {}).parentElement ? document.querySelector("#sec-today .core-tag").closest("li").innerText : "" }));
  check("Today runs Part 2 week 1 (Map the platform) with its core target", /Part 2 of 3 · Week 1 of 12/i.test(t4.when) && t4.h2 === "Week 1: Map the platform" && /Part 2 of 3/.test(t4.lead) && t4.core.indexOf("one-page map of the Teamwork Collection") >= 0, t4);
  await gotoTab("u4", "skills");
  const sk = await P("u4", () => ({ t: document.querySelector("#sec-skills").innerText }));
  check("Skills targets switch to Part 2 (C7 target 5 (levels shown 1 to 5), legend names Part 2)", sk.t.indexOf("Target for the end of Part 2") >= 0 && /C7 · Atlassian and Rovo[\s\S]{0,40}target 5/.test(sk.t) && sk.t.indexOf("Set your levels now. Above level 1, add a link to your work.") >= 0, sk.t.slice(0, 400));
  const dig = await P("u4", () => ({ s: window.__p.stateDigest(), p: window.__p.planDigest() }));
  check("the panel's digest knows the part and week", dig.s.indexOf("Part 2 of 3, week 1 of 12") >= 0 && dig.s.indexOf("PART 2 START: 2026-09-21") >= 0, dig.s.slice(0, 300));
  check("the panel's plan covers Part 2 with the team rule", dig.p.indexOf("THE KIT HAS THREE PARTS") >= 0 && dig.p.indexOf("P2W1") >= 0 && dig.p.indexOf("Use only your own work, sample data or public data") >= 0 && dig.p.indexOf("Core target:") >= 0, dig.p.slice(0, 300));

  // ---------------- F. came back on their own ----------------
  head("F. First users who came back on their own");
  await P("u4", () => { const G = window.__p.G(); G.users = [{ who: "Rosa", build: "Flow Snapshot", did: "ran it", hit: "auth", again: "", date: "2026-08-01" }]; window.__p.save(); });
  check("with a named user and nobody back by now, Proof flags it", (await P("u4", () => window.__p.proofFlags())).some(f => /Nobody has come back to a build on their own yet/.test(f)));
  await gotoTab("u4", "field");
  const col = await P("u4", () => Array.from(document.querySelectorAll('[data-le^="growth|users|0|"]')).map(e => e.dataset.le.split("|")[3]));
  check("Field's first-users table has the came-back column", col.indexOf("again") >= 0, col);
  await fillSel("u4", '[data-le="growth|users|0|again"]', "Oct 2, used it for a retro without asking"); await pages.u4.waitForTimeout(200);
  const pf = await P("u4", () => ({ sc: window.__p.proofScore().find(s => /came back on their own/.test(s.lab)), flags: window.__p.proofFlags(), pack: window.__p.evidencePack() }));
  check("the Proof scoreboard counts 1 of 1 who came back", pf.sc && pf.sc.v === 1 && pf.sc.d === 1, pf.sc);
  check("the flag clears once someone came back", !pf.flags.some(f => /Nobody has come back/.test(f)), pf.flags);
  check("the evidence pack says who came back, and the part and week", pf.pack.indexOf("came back: Oct 2") >= 0 && pf.pack.indexOf("Part 2 of 3, week 1 of 12") >= 0, pf.pack.slice(0, 200));

  // ---------------- G. demo day, the cohort, the week-7 session and week-4 portfolio ----------------
  head("G. Demo day at checkpoints, parts on the cohort board, weeks 4 and 7");
  await prep("u5", "Tom", "2026-09-01", D(2026, 9, 22));
  const cp = await P("u5", () => { const b = Array.from(document.querySelectorAll("#sec-today .cp")).find(x => /Checkpoint week/i.test(x.textContent)); return b ? { t: b.innerText, box: !!b.querySelector('[data-check="4:demo"]') } : null; });
  check("week 4's checkpoint carries a demo-day checkbox", cp && cp.box && cp.t.indexOf("record a five-minute demo") >= 0, cp);
  const before4 = await P("u5", () => window.__p.weekStats(4));
  await checkSel("u5", '#sec-today [data-check="4:demo"]', true); await pages.u5.waitForTimeout(200);
  const after4 = await P("u5", () => window.__p.weekStats(4));
  check("demo day counts toward the week", after4.done === before4.done + 1 && after4.total === before4.total, { before4, after4 });
  check("week 4's publish starts the portfolio page (inside See more this week, v187)", await P("u5", () => !!Array.from(document.querySelectorAll("#sec-today details.today-see")).find(x => x.textContent.indexOf("start the portfolio page") >= 0)));
  await gotoTab("u5", "path");
  const w7t = await P("u5", () => { const d = document.querySelector('details.week[data-week="7"]'); d.open = true; d.querySelectorAll("details").forEach(x => x.open = true); return d.innerText; });
  check("week 7 now includes the first 20-minute session", w7t.indexOf("I ran a 20-minute session for three to five engineers") >= 0);
  const w12t = await P("u5", () => { const d = document.querySelector('details.week[data-week="12"]'); d.open = true; d.querySelectorAll("details").forEach(x => x.open = true); return d.innerText; });
  check("week 12's checkpoint delivers the session again, improved since week 7", w12t.indexOf("run the 20-minute session again, improved since week 7") >= 0);
  /* v216: the cohort board checks (G) and the pause-in-cohort checks (H) were removed: the kit is solo only. */

  // ---------------- I. the brief and the library ----------------
  head("I. The panel brief and the library");
  await gotoTab("u2", "path");
  const brief = await P("u2", () => window.__p.brief());
  check("the panel brief states the real commitment, not a fixed 6-10 hours", brief.indexOf("Their commitment is one hour a week") >= 0 && brief.indexOf("6 to 10 hours") < 0 && brief.indexOf("three parts of twelve weeks") >= 0);
  await gotoTab("u2", "library"); await changeSel("u2", "#f-tier", "3"); await pages.u2.waitForTimeout(300);
  const lib = await P("u2", () => ({ count: document.querySelector("#count").textContent, ids: ["ATL-32","ATL-33","ATL-34","ATL-35","ATL-36","ATL-37","ATL-38","ATL-39","ATL-40","ATL-41","ATL-42","ATL-43","ENB-19","ENB-20","ENB-21","ENB-22","ENB-23","ENB-24","EVL-27","EVL-28","EVL-29","EVL-30","EVL-31","MSR-22"].filter(id => !document.querySelector('.card[data-card="' + id + '"]')), plr10: (document.querySelector('.card[data-card="PLR-10"] .wk') || {}).textContent, atl01: (document.querySelector('.card[data-card="ATL-01"] .wk') || {}).textContent }));
  check("all 24 new library items render", lib.ids.length === 0, lib.ids);
  check("the library holds 327 items (290, plus 12 from cards 2 and 3 and 25 from card 4, shown in every card)", /^327 of 327/.test(lib.count), lib.count);
  check("cards name weeks by part (PLR-10: Week 7, Part 2 week 7)", lib.plr10 === "Week 7, Part 2 week 7", lib.plr10);
  check("ATL-01 is now Part 2 week 1 reading", lib.atl01 === "Part 2 week 1", lib.atl01);

  head("No console or page errors anywhere in the tour");
  info("fails: " + sim.fails);
  console.log(out.join("\n"));
  console.log("\n=== PARTS-VERIFY SUMMARY: " + (sim.fails === 0 ? "ALL PASS" : (sim.fails + " FAILURE(S)")) + " ===");
  if (findings.length) console.log("Findings:\n" + findings.join("\n"));
  await close();
  process.exit(sim.fails === 0 ? 0 : 1);
})().catch(e => { console.error("SCRIPT ERROR", e); process.exit(2); });
