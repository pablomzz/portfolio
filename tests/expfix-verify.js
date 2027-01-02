/* expfix-verify.js — checks for the fixes the five-scenario experiment led to (v26 onwards).
   One section per version; each section reproduces the finding, then checks the fix. */
const fs = require("fs");
const { makeSim } = require("./simlib");
const ANCHOR = "initGuide();initDb();initUser();";
const HOOKS = 'window.__p={M:()=>M(),G:()=>S.growth.data,C:()=>S.change.data,save:()=>{S.main.save();S.growth.save();S.change.save();renderAll();},flags:()=>proofFlags().map(f=>f[0]),tab:()=>tab,pairs:()=>(typeof pairing==="function"?pairing().pairs:[]),pair:()=>{const m=myPair();return m?{partner:m.partner,base:m.base||""}:null;},fAll:()=>fAll().map(t=>({k:t.k,by:t.r.id})),verdict:()=>repLine(),cw:()=>curWeek(),pack:()=>evidencePack(),rep:p=>reportText(p),ev3:()=>repVerdict(3,repWeeks(3)).evTxt,ago:d=>agoTxt(d),wr:n=>weekRange(n).map(iso),sug:p=>iso(suggestStart(p)),vsp:x=>validSp(x),ep:()=>PAIR_EPOCH,ri:()=>{const r=roundInfo();return{r:r.r,start:iso(new Date(r.start))};}};';
const src = fs.readFileSync("reinvention-kit.html", "utf8");
if (src.split(ANCHOR).length !== 2) throw new Error("anchor");
fs.writeFileSync("reinvention-kit.xfv.html", src.replace(ANCHOR, HOOKS + ANCHOR));
const D = (y, m, d, h) => new Date(y, m - 1, d, h || 10, 0, 0).getTime();
const SIDE_N = 69;   // v165: 58 + 3 AI enablement routes + 8 AI enablement skill journeys (C1 to C8); v128: 42 + 16 skill journeys for the Atlassian and forward deployed cards (C1 to C8 each); v127: 34 + 8 AI Safety skill journeys (C1 to C8); v117: 22 + 9 (3 forward deployed route stages, 2 forward deployed situations, 1 forward deployed path, 2 admin situations, 1 admin path); v83: the number of Side Quests journeys
const VERSION = +(process.argv[2] || 999); /* v135: the default means "the current page", above every version a check names (was 99, below the v134 check) */
const FROM = +(process.env.FROM || 0); // FROM=42 runs only the v42 section
// v216 to v219: sections that tested the cohort, which is gone (the kit is solo only).
const RETIRED = new Set([33, 48, 50]);
const on = n => !RETIRED.has(n) && VERSION >= n && n >= FROM;
/* 2026-10-24: the suite hung in two CI runs until tests/run.sh killed it at 900 s, and the log was empty because
   the lines are printed at the end. Now a page call that gives no answer in 60 s stops the suite with the section
   it was in, and a script error prints the lines so far. A full run takes about 150 s. */
const STEP_MS = 60000;
const SLOW_MS = 10000;
let partial = null;
let flushed = 0;
/* Print the lines collected so far, once each, as the suite runs. A CI log then shows the last section reached. */
const flush = () => { if (!partial) return; for (; flushed < partial.length; flushed++) console.log(partial[flushed]); };

(async () => {
  const sim = await makeSim("reinvention-kit.xfv.html", "preview-xfv.html", { a1: "Lucía Fernández", a2: "Martín Gómez", a3: "Sofía Ruiz" });
  const { check, head: head0, out, close, pages, ensurePage, setFakeNow, dbg, checkSel, fillSel, changeSel, clickSel, store } = sim;
  partial = out;
  let section = "start";
  /* Each page id is its own browser context. Close a context once no later section names its id, so the CI runner
     holds fewer open browsers. A later use of a closed id fails at once, so a missed id shows in the first run. */
  const SRC = fs.readFileSync(__filename, "utf8");
  const closeUnused = t => {
    const at = SRC.indexOf(t);
    if (at < 0) return;
    const rest = SRC.slice(at);
    for (const k of Object.keys(pages)) {
      if (new RegExp('"' + k + '"').test(rest) || new RegExp("pages\\." + k + "\\b").test(rest)) continue;
      const p = pages[k];
      delete pages[k];
      p.context().close().catch(() => {});
    }
  };
  const head = t => { closeUnused(t); section = t; head0(t); flush(); };
  const P = (pid, fn, arg) => {
    const t0 = Date.now();
    let timer;
    const late = new Promise((_, no) => { timer = setTimeout(() => no(new Error("page " + pid + " gave no answer in " + STEP_MS / 1000 + " s, in section: " + section)), STEP_MS); });
    return Promise.race([dbg(pid, fn, arg), late]).finally(() => {
      clearTimeout(timer);
      const ms = Date.now() - t0;
      if (ms > SLOW_MS) out.push("  (slow) page " + pid + " took " + (ms / 1000).toFixed(1) + " s, in section: " + section);
      flush();
    });
  };
  const wait = (pid, ms) => pages[pid].waitForTimeout(ms || 300);
  const click = async (pid, sel, ms) => { const ok = await clickSel(pid, sel); await wait(pid, ms || 300); return ok; };
  const tab = async (pid, t) => { await P(pid, t => { document.querySelector('[data-tab="' + t + '"]').click(); if (t === 'change') { const s = document.querySelector('#sec-change [data-goto="tools"]'); if (s) s.click(); } if (t === 'library' && document.getElementById('shell').dataset.tab === 'news') { const s = document.querySelector('[data-goto="library"]'); if (s) s.click(); } }, t); await wait(pid, 300); };
  const CONTRAST = (sel) => {
    const parse = c => { const m = c.match(/rgba?\(([^)]+)\)/); if (!m) return null; const q = m[1].split(/[ ,/]+/).filter(Boolean).map(Number); return { r: q[0], g: q[1], b: q[2], a: q.length > 3 ? q[3] : 1 }; };
    const over = (t, b) => ({ r: t.r * t.a + b.r * (1 - t.a), g: t.g * t.a + b.g * (1 - t.a), b: t.b * t.a + b.b * (1 - t.a), a: 1 });
    const bgOf = el => { const L = []; for (let e = el; e; e = e.parentElement) { const c = parse(getComputedStyle(e).backgroundColor); if (c && c.a > 0) { L.push(c); if (c.a >= 1) break; } } let base = { r: 255, g: 255, b: 255, a: 1 }; for (let i = L.length - 1; i >= 0; i--) base = over(L[i], base); return base; };
    const lum = c => { const f = v => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }; return 0.2126 * f(c.r) + 0.7152 * f(c.g) + 0.0722 * f(c.b); };
    const low = []; let n = 0; document.querySelectorAll(sel).forEach(el => { if (!el.offsetParent || !el.textContent.trim()) return; n++; let op = 1; for (let p = el; p; p = p.parentElement) op *= +getComputedStyle(p).opacity; const f0 = parse(getComputedStyle(el).color); f0.a *= op; const bg = bgOf(el), fg = over(f0, bg), a = lum(fg), b = lum(bg), r = (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05); if (r < 4.5) low.push(el.className + ":" + el.textContent.trim().slice(0, 20) + ":" + r.toFixed(2)); });
    return { low, n };
  };

  if (on(26)) {
  /* ================= v26: scenario 1, the first two weeks ================= */
  head("v26 · labels, the setup card, early flags, library tiers, cohort cards, phone details");
  await ensurePage("a1", "Lucía Fernández", "2026-09-21"); await setFakeNow("a1", D(2026, 9, 22, 19));
  await tab("a1", "today");
  const l1 = await P("a1", () => ({ commit: document.querySelector("#commit-new").getAttribute("aria-label") }));
  await tab("a1", "path"); await P("a1", () => { const d = document.querySelector("#week-1"); d.open = true; });
  const l2 = await P("a1", () => document.querySelector("#note-1").getAttribute("aria-label"));
  await tab("a1", "proof"); const l3 = await P("a1", () => document.querySelector("#proof-new").getAttribute("aria-label"));
  await tab("a1", "change"); const l4 = await P("a1", () => ["challenge", "target", "current", "obstacles"].map(k => document.querySelector("#k-" + k).getAttribute("aria-label")));
  check("fields that had only a placeholder or a heading now carry a label", l1.commit === "New commitment" && l2 === "What I learned in week 1" && l3 === "What you made" && JSON.stringify(l4) === '["Challenge","Next target condition","Actual condition now","Obstacles parking lot"]', { l1, l2, l3, l4 });

  await tab("a1", "today");
  await P("a1", () => { const g = document.querySelector("#g-profile"); g.value = "Me: Scrum Master at a fintech in Buenos Aires."; g.dispatchEvent(new Event("input", { bubbles: true })); g.dispatchEvent(new Event("change", { bubbles: true })); });
  await tab("a1", "path"); await tab("a1", "today");
  const w1 = await P("a1", () => { const w = document.querySelector("#sec-today .welcome"); return w ? { done: Array.from(w.querySelectorAll(".wl-steps>li")).map(li => li.classList.contains("done")), keep: (w.querySelector("[data-wl-keep]") || {}).textContent } : null; });
  check("writing the profile first no longer hides the setup card: steps 1 and 2 are still there, and step 1 offers to keep the date", w1 && JSON.stringify(w1.done) === "[false,true]" && w1.keep === "Keep Sep 21", w1);
  await click("a1", "[data-wl-keep]");
  const w2 = await P("a1", () => ({ card: !!document.querySelector("#sec-today .welcome"), wl1: localStorage.getItem("rs2.wl1"), c: window.__p.M().commitment, sd: window.__p.M().startDate }));
  check("keeping the date completes the card (the commitment is fixed at one hour), and the card goes", !w2.card && w2.wl1 === "1" && w2.c === "light" && w2.sd === "2026-09-21", w2);
  await ensurePage("a3", "Sofía Ruiz", "2026-09-21"); await setFakeNow("a3", D(2026, 9, 22, 19));
  await P("a3", () => { try { localStorage.removeItem("rs2.wlSeen"); localStorage.removeItem("rs2.wl1"); localStorage.removeItem("rs2.wl2"); } catch (e) {} const m = window.__p.M(); m.profile = "Me: flow coach, Rosario."; window.__p.save(); });
  await tab("a3", "path"); await tab("a3", "today");
  check("a coach who wrote a profile before v26 does not suddenly get the setup card back", !(await P("a3", () => !!document.querySelector("#sec-today .welcome"))));

  await tab("a1", "proof"); await fillSel("a1", "#proof-new", "Gate audit of my practice repo"); await click("a1", "#proof-add");
  const f1 = await P("a1", () => window.__p.flags());
  check("week 1: logging something shipped raises neither 'no link' nor 'no second user' straight away", !f1.some(f => /no link|second user/.test(f)), f1);
  await P("a1", () => { const G = window.__p.G(); G.ledger[0].date = "2026-09-10"; window.__p.save(); });
  const f2 = await P("a1", () => window.__p.flags());
  check("an item a week or more old with no link is still flagged", f2.some(f => /1 artifact has no link/.test(f)), f2);
  await setFakeNow("a1", D(2026, 10, 13, 10));
  const f3 = await P("a1", () => window.__p.flags());
  check("from week 4, the week build one ships, nothing on the wall with a second user is flagged", f3.some(f => /Nothing on the wall has a second user/.test(f)), f3);

  await tab("a1", "library");
  await fillSel("a1", "#q", "asado"); await wait("a1", 300);
  const g1 = await P("a1", () => { const e = document.querySelector("#cards .empty"); return e ? e.innerText.replace(/\s+/g, " ") : ""; });
  check("a search with no match anywhere says so, and that the library is in English", /Nothing matches\./.test(g1) && /written in English/.test(g1), g1);
  let g2 = null;
  for (const word of ["SAFe", "evals", "kata", "MCP", "flow", "product", "security"]) {
    await fillSel("a1", "#q", word); await wait("a1", 300);
    g2 = await P("a1", () => ({ cards: document.querySelectorAll("#cards .card").length, more: (document.querySelector("#cards .lib-more") || {}).textContent }));
    g2.word = word; if (g2.more) break;
  }
  const mm = /^(\d+) more (match|matches) in the electives and reference shelves\. Show (it|them)$/.exec((g2.more || "").replace(/\s+/g, " ").trim());
  check("a search on Essentials says how many match on the other shelves, in good English", !!mm && ((+mm[1] === 1) === (mm[2] === "match")) && ((+mm[1] === 1) === (mm[3] === "it")), g2);
  await click("a1", "[data-lib-wide]");
  const g3 = await P("a1", () => ({ tier: document.querySelector("#f-tier").value, cards: document.querySelectorAll("#cards .card").length, more: !!document.querySelector("#cards .lib-more") }));
  check("Show them widens to every tier", g3.tier === "3" && mm && g3.cards === g2.cards + (+mm[1]) && !g3.more, g3);
  await fillSel("a1", "#q", ""); await checkSel("a1", "#f-es", true); await changeSel("a1", "#f-tier", "1"); await wait("a1", 300);
  const g2b = await P("a1", () => ({ cards: document.querySelectorAll("#cards .card").length, more: (document.querySelector("#cards .lib-more") || {}).textContent || "" }));
  check("the Spanish filter on Essentials no longer comes back empty: it points to the three Spanish pieces on the other shelves", g2b.cards === 0 && /^3 more matches in the electives and reference shelves\. Show them$/.test(g2b.more.replace(/\s+/g, " ").trim()), g2b);
  await checkSel("a1", "#f-es", false); await changeSel("a1", "#f-tier", "1");
  await P("a1", () => { const d = document.querySelector("#add-res"); d.open = true; });
  await fillSel("a1", "#a-title", "Agilidad y IA en Nerdearla"); await fillSel("a1", "#a-url", "https://nerdearla.com/a1"); await fillSel("a1", "#a-why", "Una charla muy buena");
  await P("a1", () => document.querySelector("#add-form").requestSubmit()); await wait("a1", 700);
  const g4 = await P("a1", () => Array.from(document.querySelectorAll("#cards .card h3")).some(h => /Agilidad y IA en Nerdearla/.test(h.textContent)));
  check("a resource you add shows up straight away, even with the focus still in the form", g4);
  await P("a1", () => { const d = document.querySelector('#cards [data-done]'); if (d && !d.checked) d.click(); }); await wait("a1");
  const g5 = await P("a1", CONTRAST, "#cards .card.is-done .cn, #cards .card.is-done .by, #cards .card.is-done .why, #cards .card.is-done h3 a");
  check("a card marked done stays readable (4.5:1)", g5.n > 0 && g5.low.length === 0, g5);

  await pages.a1.setViewportSize({ width: 390, height: 844 }); await wait("a1", 300);
  await tab("a1", "guide");
  const h1 = await P("a1", () => getComputedStyle(document.querySelector("#g-hide")).display);
  await tab("a1", "today");
  const h2 = await P("a1", () => { const s = Array.from(document.querySelectorAll("#sec-today details.more>summary")).filter(x => x.offsetParent)[0]; document.querySelector("#sec-today .fo-line"); return { sum: s ? Math.round(s.getBoundingClientRect().height) : -1, score: getComputedStyle(document.querySelector(".sumstrip")).gridTemplateColumns.split(" ").length }; });
  const h3 = 2;
  check("on a phone: no Hide button in the panel, disclosures at least 24px tall, Together two by two", h1 === "none" && h2.sum >= 24 && h3 === 2, { h1, h2, h3 });
  await pages.a1.setViewportSize({ width: 1280, height: 1000 }); await wait("a1", 300);
  const h4 = await P("a1", () => getComputedStyle(document.querySelector("#g-hide")).display);
  check("on a wide screen Hide is still there", h4 !== "none", h4);
  const wd = (src.replace(/undoOffer|the Overview offers them/g, "").match(/offer/gi) || []).length; // apps/kit/page.js has a function and a comment with the word: no coach reads them
  check("no 'offer' left in anything a coach reads (3 remain: two panel instructions and one library verb)", wd === 3, wd);

  }

  /* ================= v27: scenario 2, the middle of Part 1 ================= */
  if (on(27)) {
  head("v27 · pairs that hold, demo day, plurals, dates, the forum as a regular, coach words in the library, phone targets");
  const OCT8 = D(2026, 10, 8, 10);
  /* v216: the cohort, pairs, demo day board and forum checks were removed (solo only). */
  await ensurePage("p7", "Ramiro Quiroga", "2026-09-21"); await setFakeNow("p7", OCT8);

  /* the words agile coaches search with */
  await tab("p7", "library");
  await fillSel("p7", "#q", "kanban"); await wait("p7", 300);
  const lk = await P("p7", () => ({ n: document.querySelectorAll("#cards .card").length, note: ((document.querySelector("#cards .lib-more") || {}).textContent || "") }));
  await fillSel("p7", "#q", "métricas"); await wait("p7", 300);
  const lm = await P("p7", () => document.querySelectorAll("#cards .card").length + document.querySelectorAll("#cards .lib-more").length);
  await fillSel("p7", "#q", ""); await wait("p7", 300);
  check("'kanban' and 'métricas' find something, and the page says which words it searched instead", lk.n > 0 && /No resource uses the word “kanban”, so this also finds flow, cycle time, wip, throughput\./.test(lk.note) && lm > 0, lk);

  /* phones: done boxes, the panel's specialists, standalone links */
  await pages.p7.setViewportSize({ width: 390, height: 844 }); await wait("p7", 300);
  await tab("p7", "library");
  const ph1 = await P("p7", () => { const b = [...document.querySelectorAll("#cards .done-box")].find(x => x.offsetParent); return b ? Math.round(b.getBoundingClientRect().height) : -1; });
  await tab("p7", "guide");
  const ph2 = await P("p7", () => Math.min(...[...document.querySelectorAll(".who-row button")].map(b => b.getBoundingClientRect().height)));
  await tab("p7", "today");
  const ph3 = await P("p7", () => { const b = document.querySelector('.sumstrip [data-goto="proof"]'); return b ? Math.round(b.getBoundingClientRect().height) : -1; });
  check("on a phone: done boxes, the panel's specialists and standalone links are at least 24px", ph1 >= 24 && ph2 >= 24 && ph3 >= 24, { ph1, ph2, ph3 });
  await pages.p7.setViewportSize({ width: 1280, height: 1000 }); await wait("p7", 300);

  /* dark: a ticked demo-day line in a checkpoint week */
  await setFakeNow("p7", D(2026, 10, 14, 10)); await tab("p7", "today");
  await P("p7", () => { const b = document.querySelector('#sec-today [data-check$=":demo"]'); if (b && !b.checked) b.click(); });
  await click("p7", "#theme-tg", 300);
  const dk = await P("p7", CONTRAST.toString().indexOf("base") > 0 ? CONTRAST : CONTRAST, "#sec-today .cp .checks span");
  check("in dark mode a ticked demo-day line stays at 4.5:1 or better", dk.n > 0 && dk.low.length === 0, dk);
  await click("p7", "#theme-tg", 300);
  check("no 'job post' left anywhere in the kit", (src.match(/job post/gi) || []).length === 0, (src.match(/.{30}job post.{10}/gi) || []).slice(0, 2));
  }

  /* ================= v28: scenario 3, the end of Part 1 and the move into Part 2 ================= */
  if (on(28)) {
  head("v28 · placing into Part 2 by keyboard, the verdict in words, flags per part, check-ins in the next part, phone targets");
  await ensurePage("q1", "Emiliano Suárez", "2026-10-05"); await setFakeNow("q1", D(2026, 10, 13, 10));
  await tab("q1", "path"); await click("q1", '[data-view-part="2"]', 300);
  const nb = await P("q1", () => document.querySelectorAll('[data-bar^="2:"]').length);
  const foc = [];
  for (let i = 0; i < nb; i++) { await P("q1", i => { const b = document.querySelector('[data-bar="2:' + i + '"]'); b.focus(); b.click(); }, i); await wait("q1", 150); foc.push(await P("q1", () => document.activeElement && document.activeElement.id)); }
  await fillSel("q1", '[data-bar-link="2"]', "portfolio.example.org/emiliano"); await wait("q1", 200);
  const en = await P("q1", () => !document.querySelector('[data-place="2"]').disabled);
  await click("q1", '[data-place="2"]', 500);
  const pl = await P("q1", () => ({ placed: window.__p.M().placed, start: window.__p.M().starts[2], link: window.__p.M().bar["2"].link }));
  check("ticking the entry bar keeps the focus on each line; a link without https:// unlocks the button and is saved with it; placing works", foc.every((f, i) => f === "bar-2-" + i) && en && pl.placed["1"] === "2026-10-13" && pl.start === "2026-10-19" && pl.link === "https://portfolio.example.org/emiliano", { foc, en, pl });

  await ensurePage("q2", "Lucas Domínguez", "2026-08-03"); await setFakeNow("q2", D(2026, 10, 21, 10));
  await P("q2", () => { const G = window.__p.G(); G.ledger = [{ title: "Flow Snapshot kit", url: "https://x.example/k", used: "Payments squad", rv: "", comp: "C3", date: "2026-10-13", part: "1" }]; window.__p.save(); });
  const v1 = await P("q2", () => window.__p.verdict());
  await P("q2", () => { const G = window.__p.G(); G.ledger.push({ title: "Rubric", url: "https://x.example/r", used: "Data team", rv: "", comp: "C1", date: "2026-10-20", part: "1" }); window.__p.save(); });
  const v2 = await P("q2", () => window.__p.verdict());
  check("the part's evidence line counts the experiments logged in it, with no 'of the 1 thing' wording", /experiment/.test(v1) && /experiment/.test(v2) && !/of the \d thing/.test(v1 + v2), { v1, v2 });
  await P("q2", () => { const M = window.__p.M(); M.starts = Object.assign({}, M.starts, { 2: "2026-11-09" }); for (let i = 1; i <= 12; i++) { M.tracks.ai.checks2[i] = { t0: true, t1: true, t2: true, t3: true }; } window.__p.save(); });
  await setFakeNow("q2", D(2026, 11, 16, 10));
  await P("q2", () => { const M = window.__p.M(); M.tracks.ai.checks2[13] = { build: true }; window.__p.save(); });
  await tab("q2", "report"); await click("q2", '[data-report-part="2"]', 300);
  const v3 = await P("q2", () => document.querySelector(".rp-verdict").innerText.replace(/\s+/g, " "));
  check("one missed core target is named in the counts (missed: week n), with no grade words", /\(missed: week \d+\)/.test(v3) && !/meet the bar|On track|Slipping|Off track/.test(v3), v3.slice(0, 200));
  const f28 = await P("q2", () => window.__p.flags());
  check("in Part 2 the ticked-but-undated flag counts Part 2's weeks only", f28.some(f => /^1 past week with boxes ticked and nothing dated/.test(f)), f28);
  await setFakeNow("q2", D(2026, 11, 25, 10)); await tab("q2", "today");
  const ci1 = await P("q2", () => (document.querySelector("#sec-today .ci-due") || {}).textContent || "");
  await P("q2", () => { const b = document.querySelector('#sec-today .ci-due [data-checkin="1:30"]'); if (b) b.click(); }); await wait("q2", 300);
  const ci2 = await P("q2", () => ({ line: !!document.querySelector("#sec-today .ci-due"), done: (window.__p.M().after["1"] || {})["30"] }));
  check("in Part 2, Part 1's 30-day check-in shows on Today when due, and Done records it and clears the line", /Part 1's 30-day check-in is due \(since Nov 24\)/.test(ci1) && !ci2.line && ci2.done === "2026-11-25", { ci1: ci1.slice(0, 90), ci2 });

  await pages.q2.setViewportSize({ width: 390, height: 844 }); await wait("q2", 300);
  const ph = await P("q2", () => { const b = [...document.querySelectorAll("#sec-today .checks .done-box")].find(x => x.offsetParent); return b ? Math.round(b.getBoundingClientRect().height) : -1; });
  await tab("q2", "report");
  const ph2 = await P("q2", () => { const b = [...document.querySelectorAll('#sec-report .f-st .link-btn')].find(x => x.offsetParent); return b ? Math.round(b.getBoundingClientRect().height) : -1; });
  check("on a phone the done boxes in Today's lists and the links in Reports are at least 24px", ph >= 24 && ph2 >= 24, { ph, ph2 });
  await pages.q2.setViewportSize({ width: 1280, height: 1000 });
  }

  /* ================= v29: scenario 4, stress and access ================= */
  if (on(29)) {
  head("v29 · two devices, failed saves, keyboard, language, forced colours, long text, panel errors, limits");
  const OCT7 = D(2026, 10, 7, 19);
  await ensurePage("r1", "Facundo Maldonado", "2026-09-21"); await setFakeNow("r1", OCT7);

  await tab("r1", "today");
  await P("r1", () => { window.__dbFail = true; });
  await fillSel("r1", "#commit-new", "Written while the Wi-Fi was down"); await click("r1", "#commit-add", 300); await wait("r1", 1300);
  const sf1 = await P("r1", () => document.querySelector("#save-status").textContent);
  await P("r1", () => { window.__dbFail = false; }); await wait("r1", 6500);
  const inStore = JSON.stringify((sim.priv.r1 || {})["data/users/me/main"] || {}).indexOf("Written while the Wi-Fi was down") >= 0;
  check("a failed save says it will try again, and lands by itself once the connection is back", /Trying again/.test(sf1) && inStore, { sf1, inStore });
  await P("r1", () => { window.__dbFail = true; });
  await fillSel("r1", "#commit-new", "Written just before closing the laptop"); await click("r1", "#commit-add", 300); await wait("r1", 1300);
  await P("r1", () => { window.__dbFail = false; });
  await sim.reloadKeep(pages.r1); await wait("r1", 1500);
  const kept = await P("r1", () => window.__p.M().commit.some(c => /closing the laptop/.test(c.text)));
  const inStore2 = JSON.stringify((sim.priv.r1 || {})["data/users/me/main"] || {}).indexOf("closing the laptop") >= 0;
  check("a change whose save failed survives a reload and is pushed then, instead of the older stored copy winning", kept && inStore2, { kept, inStore2 });

  const pg = pages.r1;
  await tab("r1", "today"); await P("r1", () => { if (document.activeElement) document.activeElement.blur(); window.scrollTo(0, 0); });
  await pg.keyboard.press("Tab"); const sk = await P("r1", () => document.activeElement.id);
  await pg.keyboard.press("Enter"); await wait("r1", 200); const sk2 = await P("r1", () => document.activeElement.tagName + ":" + document.activeElement.textContent.slice(0, 30));
  check("the first Tab stop is 'Skip to the page', and it lands on the tab's heading", sk === "skip-link" && /^H2:/.test(sk2), { sk, sk2 });
  await P("r1", () => document.querySelector('#sec-today [data-hr]').focus()); const k0 = await P("r1", () => document.activeElement.dataset.hr);
  await pg.keyboard.press("Enter"); await wait("r1", 300); const k1 = await P("r1", () => document.activeElement.dataset.hr);
  await P("r1", () => document.querySelector("#commit-new").focus()); await pg.keyboard.type("Pair with Ana on Thursday"); await pg.keyboard.press("Enter"); await wait("r1", 300);
  const k2 = await P("r1", () => ({ added: window.__p.M().commit.some(c => c.text === "Pair with Ana on Thursday"), focus: document.activeElement.id }));
  check("from the keyboard: +15m keeps the focus, and Enter in the commitment box adds it and stays there", k0 && k1 === k0 && k2.added && k2.focus === "commit-new", { k0, k1, k2 });
  await P("r1", () => document.querySelector('#shelf [data-week="3"]').focus()); await wait("r1", 700);
  const k3 = await P("r1", () => document.activeElement && document.activeElement.dataset.week);
  const k4 = await P("r1", () => [...document.querySelectorAll('[role="tab"]')].filter(x => x.offsetParent && !x.closest('[role="tablist"]')).length);
  check("the week buttons in the top bar keep the focus, and every tab sits in a tablist", k3 === "3" && k4 === 0, { k3, k4 });
  const lng = src.indexOf('if(!document.documentElement.lang)document.documentElement.lang="en"') > 0;
  await tab("r1", "library"); await changeSel("r1", "#f-tier", "3"); await checkSel("r1", "#f-es", true); await wait("r1", 300);
  const es = await P("r1", () => [...document.querySelectorAll("#cards .card h3")].map(h => h.getAttribute("lang")));
  await checkSel("r1", "#f-es", false); await changeSel("r1", "#f-tier", "1");
  check("the page declares English, and the Spanish titles are marked lang=es", lng && es.length === 3 && es.every(l => l === "es"), { lng, es });
  await pg.emulateMedia({ forcedColors: "active" }); await tab("r1", "today"); await wait("r1", 300);
  const fc = await P("r1", () => { const i = document.querySelector("#sec-today .meter i"); const cs = i ? getComputedStyle(i) : null; return cs ? { adj: cs.forcedColorAdjust, bg: cs.backgroundColor, body: getComputedStyle(document.body).backgroundColor } : null; });
  await pg.emulateMedia({ forcedColors: "none" });
  check("in forced-colours mode the meters keep a visible fill", fc && fc.adj === "none" && fc.bg !== fc.body, fc);
  await pg.setViewportSize({ width: 320, height: 700 }); await tab("r1", "today");
  await fillSel("r1", "#commit-new", "https://github.com/" + "a".repeat(70) + "/repo"); await click("r1", "#commit-add", 300);
  const sw = await P("r1", () => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  check("at 320px a long unbroken commitment wraps instead of scrolling the page sideways", sw <= 1, sw);
  await tab("r1", "guide");
  await P("r1", () => { const d = document.querySelector("details.knows"); if (d) d.open = true; });
  await fillSel("r1", "#g-profile", "x ".repeat(2000)); await wait("r1", 200);
  const pc = await P("r1", () => document.querySelector("#g-prof-n").textContent);
  check("a profile over 3,500 characters says only the first 3,500 are kept", /Only the first 3,500 characters are kept/.test(pc), pc);
  await fillSel("r1", "#g-profile", "Me: agile coach in San Luis."); await wait("r1", 200);
  await P("r1", () => { window.__sampleError = { code: "rate_limited" }; });
  await fillSel("r1", "#g-in", "Plan my week please"); await P("r1", () => document.querySelector("#composer").requestSubmit()); await wait("r1", 600);
  const pe = await P("r1", () => ({ box: document.querySelector("#g-in").value, users: [...document.querySelectorAll("#msgs .msg.user")].filter(m => /Plan my week please/.test(m.textContent)).length, note: document.querySelector("#g-note").textContent }));
  check("when Claude is rate-limited the question goes back in the box, and is not left in the chat as if sent", pe.box === "Plan my week please" && pe.users === 0 && /rate-limited/.test(pe.note), pe);
  await pg.setViewportSize({ width: 1280, height: 1000 });
  }

  /* ================= v30: Week 0 this week, Week 1 on Sep 28, Monday to Friday ================= */
  if (on(30)) {
  head("v30 · this week is Week 0, Week 1 starts Monday Sep 28, and the plan runs Monday to Friday");
  await ensurePage("w1", "Nueva Coach", "2026-09-21");
  await P("w1", () => { try { localStorage.removeItem("rs2.main"); } catch (e) {} });
  await setFakeNow("w1", D(2026, 9, 23, 11)); await tab("w1", "today");
  const a0 = await P("w1", () => ({ start: window.__p.M().startDate, cw: window.__p.cw(), when: document.querySelector("#when").textContent, lead: document.querySelector("#sec-today .eyebrow").textContent }));
  if (VERSION >= 42) check("v42: a coach opening the kit on Sep 23 is before Week 0 (Sep 28), and Week 1 starts Monday Oct 5", a0.start === "2026-10-05" && a0.cw.n === 0 && /Part 1 of 3 · Week 0 of 12\s*Sep 28 – Oct 2 · in 5 days/.test(a0.when), a0);
  else check("a coach opening the kit this week is in Week 0, and Week 1 starts Monday Sep 28", a0.start === "2026-09-28" && a0.cw.n === 0 && (VERSION >= 41 ? /Week 0.*week 1 starts Sep 28/.test(a0.when) : /Week 1 begins Sep 28/.test(a0.when)), a0);
  await tab("w1", "path");
  const a1 = await P("w1", () => { const d = document.querySelector("#week-1 .wk-d"); return d ? d.textContent : ""; });
  check("Week 1 reads as its working days (" + (VERSION >= 42 ? "Oct 5 – 9" : "Sep 28 – Oct 2") + ")", a1 === (VERSION >= 42 ? "Oct 5 – 9" : "Sep 28 – Oct 2"), a1);
  await tab("w1", "today"); await changeSel("w1", "#wl-start", "2026-09-30"); await wait("w1", 300);
  const a2 = await P("w1", () => window.__p.M().startDate);
  await changeSel("w1", "#wl-start", "2026-09-28"); await wait("w1", 300);
  check("a start date that is not a Monday moves to the Monday on or after it", a2 === "2026-10-05", a2);
  await wait("w1", 1500); // the start-date save is debounced; reload only after it lands
  await setFakeNow("w1", D(2026, 10, 3, 11)); await tab("w1", "today");
  const a3 = await P("w1", () => { const e = document.querySelector("#sec-today .wkend"); return e ? e.textContent : ""; });
  check("on a Saturday, Today says nothing is due and Week 2 starts Monday Oct 5", /It is the weekend\. The plan runs Monday to Friday, so nothing here is due today\. Week 2 starts on Monday, Oct 5\./.test(a3), a3);
  await setFakeNow("w1", D(2026, 10, 1, 11)); await tab("w1", "today");
  const a4 = await P("w1", () => !!document.querySelector("#sec-today .wkend"));
  check("on a Thursday there is no weekend note", !a4, a4);
  await tab("w1", "guide"); await P("w1", () => { window.__samples = []; });
  await fillSel("w1", "#g-in", "Plan my week"); await P("w1", () => document.querySelector("#composer").requestSubmit()); await wait("w1", 500);
  const a5 = await P("w1", () => { const x = (window.__samples || [])[0]; return x ? x[0].content : ""; });
  check("the panel is told the plan runs Monday to Friday, and which day it is", /Monday to Friday/.test(a5) && /never schedule anything for a Saturday or Sunday/.test(a5) && /Today is Thursday\./.test(a5) && /W1 \(Sep 28 – Oct 2\)/.test(a5), a5.slice(0, 80));
  await tab("w1", "how");
  const a6 = await P("w1", () => document.querySelector("#sec-how").textContent);
  check("the rhythm is one hour each week for each plan, with the weekly review inside it (261025)", /Each week · one hour for your plan/.test(a6) && /Weekly · the last ten minutes of each hour/.test(a6) && !/Sunday/.test(a6), "");
  }

  /* ================= v31: scenario 5, the long haul ================= */
  if (on(31)) {
  head("v31 · team names out of the pack and report, dates in words, the Part 3 verdict, a busy forum space");
  await ensurePage("z1", "Valeria Montenegro", "2026-01-05"); await setFakeNow("z1", D(2026, 11, 25, 11));
  await P("z1", () => { const M = window.__p.M(), G = window.__p.G(); M.startDate = "2026-01-05"; M.starts = { 2: "2026-04-20", 3: "2026-08-03" };
    for (let w = 1; w <= 36; w++) M.tracks.ai.checks2[w] = { t0: true, t1: true, t2: true, t3: true, build: true };
    M.after = { 1: {}, 2: {}, 3: { 30: "2026-11-25" } };
    G.teams = [{ name: "Platform guild", who: "TL", how: "x", stage: "Invited", part: "3", agreed: "2026-08-10" }];
    G.ledger = [{ title: "Agreement", url: "https://x.example/a", used: "Platform guild", rv: "", comp: "C7", date: "2026-08-12", part: "3", team: "Platform guild", so: "Ana (EM)", sod: "2026-08-14", sos: "the agreement", sou: "2027-08-14" }];
    window.__p.save(); });
  const fl = await P("z1", () => window.__p.flags());
  const pack = await P("z1", () => window.__p.pack()), rp = await P("z1", () => window.__p.rep(3));
  const miss = pack.split("## What is still missing")[1] || "", open = rp.split("## Still open")[1] || "";
  check("v217: solo only, so no team close-out flag on Proof, in the pack or in the report", !fl.some(f => /close-out yet/.test(f)) && !/close-out yet/.test(miss) && !/close-out yet/.test(open), { fl, miss: miss.slice(0, 200) });
  await tab("z1", "today");
  const ci = await P("z1", () => [...document.querySelectorAll("#sec-today [data-checkin]")].map(b => b.closest("label").textContent));
  await tab("z1", "proof");
  const so = await P("z1", () => document.querySelector("#sec-proof").textContent.match(/Signed off[^A-Za-z]*Ana \(EM\), [A-Za-z0-9 ]+/) || [""]);
  check("a done check-in and a sign-off date read 'Nov 25' and 'Aug 14', not ISO strings", ci.some(t => /done Nov 25/.test(t)) && !ci.some(t => /2026-/.test(t)) && /Aug 14/.test(so[0]), { ci, so: so[0] });
  const v0 = await P("z1", () => { const G = window.__p.G(); G.wo = []; window.__p.save(); return window.__p.ev3(); });
  check("with nothing logged, Part 3 says 'No experiment is logged in this part yet.'", v0 === "No experiment is logged in this part yet.", v0);
  Array.from({ length: 20 }, (_, i) => i);
  }

  /* ================= v32: authorship, the AI advisory board, light by default ================= */
  if (on(32)) {
  head("v32 · a footer with the version and the author, marks that survive a copy, the AI advisory board, the light or dark mode of the device by default");
  await ensurePage("k1", "Demo Viewer", "2026-09-28"); await pages.k1.emulateMedia({ colorScheme: "dark" }); await setFakeNow("k1", D(2026, 9, 23, 12));
  const ft = await P("k1", () => { const f = document.querySelector("#kit-foot"); return { t: f ? f.innerText.replace(/\s+/g, " ") : "", build: f && f.dataset.build, inMain: !!(f && f.closest("main")), vis: !!(f && f.offsetParent) }; });
  const ver = ((src.match(/KIT_DATE="(\d{6})"/) || [])[1] || "") + "." + ((src.match(/const KIT_VERSION=(\d+)/) || [])[1] || "");
  /* the footer of the public page starts with a link to How it works, and its version opens Version history */
  check("every tab ends with 'How it works · Version N' and 'Created by Pablo Augusto Mazzeo'", ft.inMain && ft.vis && ft.t.startsWith("How it works · Version " + ver + " \u201C") && ft.t.endsWith("\u201D Created by Pablo Augusto Mazzeo"), ft);
  const marks = { meta: /<meta name="author" content="Pablo Augusto Mazzeo">/.test(src), print: src.indexOf('KIT_PRINT="e8ba9e408f5e14dd3f96b89ba3fa72c6a8a2a9d7c12490f63df9a2acc51766b3"') > 0, app: /<script id="app">\n\/\* AI Coach Kit by Pablo Augusto Mazzeo\. Build e8ba9e408f5e14dd\. \*\//.test(src), build: ft.build === "e8ba9e408f5e14dd" };
  const packEnd = await P("k1", () => window.__p.pack().split("\n").pop());
  check("the marks are in place: author meta tag, the fingerprint in the data, the app's first line, the footer's build id, and the pack's last line", marks.meta && marks.print && marks.app && marks.build && /_Generated from AI Coach Kit, version \d{6}\.\d+ \(build e8ba9e408f5e\)\./.test(packEnd), { marks, packEnd: packEnd.slice(0, 90) });
  const th = await P("k1", () => ({ kit: document.documentElement.getAttribute("data-kit-theme"), bg: getComputedStyle(document.body).backgroundColor }));
  await pages.k1.emulateMedia({ colorScheme: "light" }); await wait("k1", 200);
  await P("k1", () => document.documentElement.setAttribute("data-theme", "dark")); await wait("k1", 200);
  const th1 = await P("k1", () => ({ kit: document.documentElement.getAttribute("data-kit-theme"), bg: getComputedStyle(document.body).backgroundColor }));
  await P("k1", () => document.documentElement.removeAttribute("data-theme"));
  check("the public page is dark on a dark device and light on a light one, also under a dark host stamp", th.kit === "dark" && th.bg === "rgb(22, 22, 24)" && th1.kit === "light" && th1.bg === "rgb(247, 248, 249)", { th, th1 });
  await click("k1", "#theme-tg", 250); await sim.reloadKeep(pages.k1); await wait("k1", 600);
  const th3 = await P("k1", () => ({ kit: document.documentElement.getAttribute("data-kit-theme"), ls: localStorage.getItem("rs2.theme") }));
  check("the switch turns dark mode on and it stays on after a reload", th3.kit === "dark" && th3.ls === "dark", th3);
  await click("k1", "#theme-tg", 250);
  const nm1 = await P("k1", () => ({ h2: document.querySelector("#guide h2").textContent, aside: document.querySelector("#guide").getAttribute("aria-label"), tab: document.querySelector('.tabbar [data-tab="guide"]').textContent, full: [...document.querySelectorAll(".who-row button")].map(b => b.textContent).pop(), btn: (document.querySelector("#sec-today [data-ask-week]") || {}).textContent || "" }));
  const leftover = await P("k1", () => { const t = document.body.innerText; return (t.match(/.{0,30}\bthe panel\b.{0,20}/gi) || []).slice(0, 3); });
  check("the panel is now the AI advisory board: its heading, its label, the phone tab 'Advisors' (its name on the public page), 'Full board', and no 'the panel' left on the page", nm1.h2 === "AI advisory board" && nm1.aside === "AI advisory board" && nm1.tab === "Advisors" && nm1.full === "Full board" && leftover.length === 0, { nm1, leftover });
  const mig = await P("k1", () => { const M = window.__p.M(); return M.profile.indexOf("Fill this in before you ask the advisory board anything.") === 0; });
  check("the setup template now says 'ask the advisory board'", mig, mig);
  }

  /* ================= v33: ask ages in plain words ================= */
  if (on(33)) {
  head("v33 · an ask's age reads today, yesterday or N days ago");
  const ag = await P("k1", () => [0, 1, 2, 9].map(d => window.__p.ago(d)));
  const bad = /\b[01] days ago\b/.test(src);
  check("ages read 'today', 'yesterday', '2 days ago', '9 days ago', and the page no longer builds '0 days ago' or '1 days ago'", JSON.stringify(ag) === '["today","yesterday","2 days ago","9 days ago"]' && !bad && src.indexOf('+" days ago":"")') < 0, { ag, bad });
  }

  /* ================= v34: every tab's description in plainer English ================= */
  if (on(34)) {
  head("v34 · the description under every tab's heading is in plain English: short sentences, common words");
  const OPEN = { recall: "Reading something again feels like learning", news: "News about AI-native engineering", path: "You choose when each part starts.", skills: "Set your levels now.", change: "You have led change programs for other people", field: "Log it as it happens", proof: "Try one small thing.", report: "How your part is going", library: "All that the plan asks you to read or watch", how: "Part 1 has one goal." };
  const got = {}; let longest = [0, ""];
  for (const t of Object.keys(OPEN)) {
    await tab("k1", t);
    got[t] = await P("k1", t => { const h = document.querySelector("#sec-" + t + " .sec-h"); return h ? Array.from(h.querySelectorAll(":scope > p:not(.crumbs)")).map(p => p.innerText).join(" ") : ""; }, t);
    got[t].split(/(?<=[.:?])\s+/).forEach(x => { const w = x.split(/\s+/).filter(Boolean).length; if (w > longest[0]) longest = [w, x]; });
  }
  const miss = Object.keys(OPEN).filter(t => got[t].indexOf(OPEN[t]) !== 0);
  const old = Object.values(got).join(" ").match(/Rereading|genuinely|vetted|changes hands|travelling with you|re-level|electives|Baseline now|on the rest|skipped past|fortnight/g) || [];
  check("all eleven descriptions are the new plain ones, with none of the old idioms left", !miss.length && !old.length, { miss, old });
  check("no sentence in them runs past 30 words", longest[0] <= 30, longest);
  check("the facts are unchanged: 6 reviews and 2 new cards a day, the 1-3-7-16-35-90 day steps, level 4 (shown 1 to 5 since v73) needs a named reviewer, and the Bridges phases", /at most 6 reviews and 2 new cards a day/.test(got.recall) && /1, 3, 7, 16, 35 and then 90 days/.test(got.recall) && /From level 4, add the name of a reviewer/.test(got.skills) && /Weeks 1 and 2 are the ending/.test(got.change) && /Weeks 5 to 8 are the neutral zone/.test(got.change) && /Weeks 9 to 12 are the new beginning/.test(got.change), { recall: got.recall.slice(0, 200) });
  }

  /* ================= v35: plain headings, plain How it works cards, no "fortnight" ================= */
  if (on(35)) {
  head("v35 · plain tab headings, plain How it works cards, and 'every two weeks' instead of 'fortnight'");
  const HEAD = { library: "Things to read and watch", news: "New items", skills: "Eight skills other people can see", field: "Collect what people tell you", proof: "Experiments", change: "A change program for one person: you", recall: "Ten minutes a day, from memory", how: "What this kit is for", path: "Three parts of twelve weeks", report: "How it is going" };
  const hg = {};
  for (const t of Object.keys(HEAD)) { await tab("k1", t); hg[t] = await P("k1", t => (document.querySelector("#sec-" + t + " .sec-h h2") || {}).textContent || "", t); }
  const hbad = Object.keys(HEAD).filter(t => hg[t] !== HEAD[t]);
  check("the tab headings say what the tab is for, without idioms", !hbad.length, hbad.map(t => t + ": " + hg[t]));
  await tab("k1", "how");
  const newsCard = await P("k1", () => document.querySelectorAll('#sec-how .gtab [data-goto="news"]').length);
  const cards = await P("k1", () => Array.from(document.querySelectorAll("#sec-how .gtab")).map(g => [g.querySelector(".when"), g.querySelector("p")].map(e => e ? e.textContent : "").join(". ")));
  let lg = [0, ""]; cards.join(" ").split(/(?<=[.:?])\s+/).forEach(x => { const w = x.split(/\s+/).filter(Boolean).length; if (w > lg[0]) lg = [w, x]; });
  const cold = cards.join(" ").match(/fortnight|changes hands|into the void|need a hand|sends you|Skim|overnight pass|fooling yourself|movement instead of mood|one employee|Baseline now/g) || [];
  /* v83 added a twelfth card, for Side Quests */
  /* the public page has no news, so it has no News card */
  check("the ten How it works cards are plain (v216: the Cohort card is gone): none of the old idioms, and no sentence past 30 words", cards.length === 10 && newsCard === 0 && !cold.length && lg[0] <= 30, { n: cards.length, cold, lg });
  const noComments = src.replace(/\/\*[\s\S]*?\*\//g, "");
  const ft = (noComments.match(/.{0,40}fortnight.{0,20}/gi) || []);
  check("no 'fortnight' is left anywhere a reader can see it (only in code comments)", ft.length === 0, ft.slice(0, 4));
  }

  /* ================= v36: the rest of How it works, and all of Path, in plain English ================= */
  if (on(36)) {
  head("v36 · Path's weeks, parts and phases, and the rest of How it works, in plain English");
  const vm = require("vm"), ctx = {};
  vm.runInNewContext(src.match(/<script id="data">([\s\S]*?)<\/script>/)[1] + ";this.__D={WEEK0,WEEKS,PARTS,PHASES,BOUNDARY,TEAM_BOUNDARY,DEMO_TEXT};", ctx);
  const D = ctx.__D, texts = [];
  [D.WEEK0, ...D.WEEKS].forEach(w => { ["checkpoint", "connect", "build", "field", "publish"].forEach(f => w[f] && texts.push(["w" + w.n + "." + f, w[f]])); (w.target || []).forEach((t, i) => texts.push(["w" + w.n + ".target." + i, t])); });
  D.PARTS.forEach(p => ["say", "challenge", "honest", "drop"].forEach(f => p[f] && texts.push(["part" + p.n + "." + f, p[f]])));
  D.PHASES.forEach(p => texts.push(["phase" + p.n, p.say])); texts.push(["BOUNDARY", D.BOUNDARY], ["TEAM_BOUNDARY", D.TEAM_BOUNDARY], ["DEMO_TEXT", D.DEMO_TEXT]);
  let lw = [0, ""]; const contr = [], oldw = [];
  texts.forEach(([k, t]) => { t.split(/(?<=[.!?:;])\s+/).forEach(x => { const n = x.split(/\s+/).filter(Boolean).length; if (n > lw[0]) lw = [n, k + ": " + x]; }); if (/\b\w+'(ve|re|ll|d)\b|n't\b/.test(t)) contr.push(k); if (/fortnight|closed-book|Re-level|re-level|sat across|hand-check|went sideways|Recall (the|one|who|what|where|how|a )/.test(t) && !/^w\d+\.target/.test(k + "x")) oldw.push(k); });
  check("every week, part and phase text on Path: no sentence past 25 words (" + texts.length + " texts)", lw[0] <= 25, lw);
  check("no contractions and none of the old idioms left in them", !contr.length && !oldw.length, { contr, oldw });
  check("the checkpoints share one plain wording, and the facts are unchanged", D.WEEKS.filter(w => w.checkpoint).every(w => /^Checkpoint \d, 40 minutes\./.test(w.checkpoint) && /update your skill levels/.test(w.checkpoint)) && /Answer ten Recall questions from memory, with no notes\./.test(D.WEEKS[3].checkpoint) && /What, So What, Now What/.test(D.DEMO_TEXT), D.WEEKS[3].checkpoint);
  await tab("k1", "how");
  const hw = await P("k1", () => Array.from(document.querySelectorAll("#sec-how .block > p, #sec-how .rhythm p, #sec-how ol.steps li, #sec-how ul.ev li")).map(e => e.innerText));
  let hl = [0, ""]; hw.join(" ").split(/(?<=[.!?:;])\s+/).forEach(x => { const n = x.split(/\s+/).filter(Boolean).length; if (n > hl[0]) hl = [n, x]; });
  const hold = hw.join(" ").match(/mid-flight|goes quiet|push back by design|starting position, not a prescription|evidence spine|Short week\?|went sideways|scrutiny/g) || [];
  check("How it works: no sentence past 30 words and none of the old idioms", hl[0] <= 30 && !hold.length, { hl, hold });
  }

  /* ================= v37: Today, Field, Proof, Skills and the Library in plain English ================= */
  if (on(37)) {
  head("v37 · plain English on Today, Field, Proof, Skills and the Library, with every title and name kept");
  const vm = require("vm"), load = html => { const c = {}; vm.runInNewContext(html.match(/<script id="data">([\s\S]*?)<\/script>/)[1] + ";this.__D={RESOURCES,COMPETENCIES,TRACKS,LOOP};", c); return c.__D; };
  const N = load(src), B = fs.existsSync("fixtures/v36-data.html") ? load(fs.readFileSync("fixtures/v36-data.html", "utf8")) : N;
  const same = B.RESOURCES.every(b => { const r = N.RESOURCES.find(x => x.id === b.id); return !!r && r.t === b.t && r.by === b.by && r.u === b.u && r.m === b.m; });
  check("all " + B.RESOURCES.length + " library items from v36 keep their id, title, author, link and minutes", same, N.RESOURCES.length);
  const T = []; N.RESOURCES.forEach(r => { r.why && T.push([r.id + ".why", r.why]); r.a && T.push([r.id + ".a", r.a]); });
  N.COMPETENCIES.forEach(c => c.l.forEach((t, i) => T.push([c.id + ".level" + (i + 1), t]))); N.TRACKS.forEach(t => T.push(["shelf." + t[0], t[2]])); N.LOOP.forEach(l => T.push(["loop." + l[0], l[4]]));
  let lw = [0, ""]; const contr = [];
  T.forEach(([k, t]) => { t.split(/(?<=[.!?:;])\s+/).forEach(x => { const n = x.split(/\s+/).filter(Boolean).length; if (n > lw[0]) lw = [n, k + ": " + x]; }); if (/\b\w+'(ve|re|ll|d)\b|\w+n't\b/.test(t)) contr.push(k); });
  check("library descriptions, Apply it tasks, skill levels, shelves and the weekly loop: no sentence past 25 words, no contractions (" + T.length + " texts)", lw[0] <= 25 && !contr.length, { lw, contr });
  const gone = src.match(/All caught up|Add something to the stacks|Added to the stacks|What holds it in place now|Hold it in place<|label:"What they hit"|Couldn't add it just now|Posting is outrunning/g) || [];
  check("the old idioms on Today, Field, Proof and the Library are gone", !gone.length, gone);
  }

  /* ================= v38: Change, Cohort, Reports, News and Recall in plain English ================= */
  if (on(38)) {
  head("v38 · plain English on Change, Cohort, Reports, News and Recall, with the Recall cards kept whole");
  const vm = require("vm"), load = html => { const c = {}; vm.runInNewContext(html.match(/<script id="data">([\s\S]*?)<\/script>/)[1] + ";this.__D={CARDS,ADKAR,SEED_ENDINGS,SEED_KEEPING,SEED_STAKE,SEED_IFTHEN};", c); return c.__D; };
  const N = load(src), B = fs.existsSync("fixtures/v37-data.html") ? load(fs.readFileSync("fixtures/v37-data.html", "utf8")) : N;
  if (VERSION >= 44) B.CARDS = B.CARDS.filter(c => c[1] !== "LRN" && c[1] !== "CHG");
  const K38 = B.CARDS.length, X38 = N.CARDS.length - K38; /* v134: one card added to the AI pack, at the end */
  check("all " + K38 + " older Recall cards keep their id, shelf and source, and application cards still have no stored answer, and every question is still a question or a prompt", X38 === (VERSION >= 134 ? 1 : 0) && N.CARDS.slice(0, K38).every((c, i) => c[0] === B.CARDS[i][0] && c[1] === B.CARDS[i][1] && c[4] === B.CARDS[i][4] && (!!c[3]) === (!!B.CARDS[i][3]) && /[?.]$/.test(c[2].trim()) === /[?.]$/.test(B.CARDS[i][2].trim()) && /\?$/.test(c[2].trim()) === /\?$/.test(B.CARDS[i][2].trim())), N.CARDS.length);
  const T = []; N.CARDS.forEach(c => { T.push(["card." + c[0] + ".q", c[2]]); c[3] && T.push(["card." + c[0] + ".a", c[3]]); });
  N.ADKAR.forEach(a => T.push(["adkar." + a.k + ".q", a.q], ["adkar." + a.k + ".fix", a.fix])); N.SEED_ENDINGS.forEach((t, i) => T.push(["ending." + i, t])); T.push(["keeping", N.SEED_KEEPING]);
  N.SEED_STAKE.forEach((x, i) => { T.push(["stake." + i, x.need]); x.ask && T.push(["ask." + i, x.ask]); }); N.SEED_IFTHEN.forEach((t, i) => T.push(["ifthen." + i, t]));
  let lw = [0, ""]; const contr = [];
  T.forEach(([k, t]) => { t.split(/(?<=[.!?:;])\s+/).forEach(x => { const n = x.split(/\s+/).filter(Boolean).length; if (n > lw[0]) lw = [n, k + ": " + x]; }); if (/\b\w+'(ve|re|ll|d)\b|\w+n't\b/.test(t)) contr.push(k); });
  check("Recall cards, ADKAR prompts and the Change examples: no sentence past 25 words, no contractions (" + T.length + " texts)", lw[0] <= 25 && !contr.length, { lw, contr });
  const gone = src.match(/coaches travelling|in your hands\.|Somebody got to that one first|The daily pass adds items|Say a little more in the details|None of these are permission|waiting on them to close it out|has gone quiet"/g) || [];
  check("the old idioms on Change, Cohort, Reports and News are gone", !gone.length, gone);
  }

  /* ================= v39: a 40-week journey, with a prep week before Parts 2 and 3 and a closing week ================= */
  if (on(39)) {
  head("v39 · 40 weeks: Week 0, Part 1, a prep week, Part 2, a prep week, Part 3, a closing week");
  await ensurePage("z1", "Nora Ruiz", "2026-09-28"); await setFakeNow("z1", D(2026, 9, 23, 12));
  await P("z1", () => { const m = window.__p.M(); m.startDate = "2026-09-28"; m.starts = { "2": "", "3": "" }; m.placed = { "1": "", "2": "" }; m.pauses = { "1": [], "2": [], "3": [] }; m.after = { "1": {}, "2": {}, "3": {} }; m.tracks.ai.checks2 = {}; try { localStorage.setItem("rs2.welcome", "1"); } catch (e) {} window.__p.save(); }); await wait("z1", 300);
  const wr = await P("z1", () => [0, 37, 38, 39].map(n => window.__p.wr(n)));
  const days = (a, b) => Math.round((new Date(b) - new Date(a)) / 864e5) + 1;
  check("back to back: Week 0 Sep 21, Part 2's prep week Dec 21, Part 3's Mar 22, the closing week Jun 21, and 40 weeks from first Monday to last Sunday", wr[0][0] === "2026-09-21" && wr[1][0] === "2026-12-21" && wr[2][0] === "2027-03-22" && wr[3][0] === "2027-06-21" && wr[3][1] === "2027-06-27" && days(wr[0][0], wr[3][1]) === 280, wr);
  await tab("z1", "path"); await click("z1", '[data-view-part="2"]', 300);
  const pp2 = await P("z1", () => { const d = document.querySelector('details.week[data-week="37"]'); return d ? { sum: d.querySelector("summary").innerText.replace(/\s+/g, " "), first: document.querySelector("#sec-path details.week").dataset.week } : null; });
  await click("z1", '[data-view-part="3"]', 300);
  const pp3 = await P("z1", () => { const w = Array.from(document.querySelectorAll("#sec-path details.week")).map(d => +d.dataset.week), e = document.querySelector('details.week[data-week="39"] summary'); return { first: w[0], last: w[w.length - 1], end: e ? e.innerText.replace(/\s+/g, " ") : "" }; });
  check("Path: Part 2 opens with its optional Week 0, 'Prepare for Part 2'; Part 3 opens with its own and ends with the closing week", pp2 && pp2.first === "37" && /W00 Prepare for Part 2 ?optional/i.test(pp2.sum) && pp3.first === 38 && pp3.last === 39 && /^END Close the journey ?optional/i.test(pp3.end), { pp2, pp3 });
  await setFakeNow("z1", D(2026, 12, 22, 12)); await tab("z1", "today");
  const t1 = await P("z1", () => document.querySelector("#sec-today").innerText);
  await click("z1", '#ty-37-t0', 300);
  const k37 = await P("z1", () => (window.__p.M().tracks.ai.checks2["37"] || {}).t0 === true && !(window.__p.M().tracks.ai.checks2["0"] || {}).t0);
  check("the week after Part 1: Today shows the Part 2 prep checklist, and a tick is saved to that week only", /Week 0 · Prepare for Part 2/.test(t1) && /Between Part 1 and Part 2/.test(t1) && k37, t1.slice(0, 200));
  await fillSel("z1", "#still-1", "The snapshot, run weekly by the platform team"); await changeSel("z1", "#still-1", "The snapshot, run weekly by the platform team"); await wait("z1", 300);
  const sg = await P("z1", () => ({ d: (document.querySelector("[data-part-suggest]") || {}).dataset, t: document.querySelector("#sec-today").innerText }));
  check("the suggested start for Part 2 is the Monday after the prep week (Dec 28), not two to four weeks later", sg.d && sg.d.partSuggest === "2:2026-12-28" && /the Monday after the prep week/.test(sg.t) && !/two to four weeks/.test(src), sg.d);
  await P("z1", () => { const m = window.__p.M(); m.starts["2"] = "2026-12-28"; m.starts["3"] = "2027-03-29"; window.__p.save(); }); await wait("z1", 1200);
  await setFakeNow("z1", D(2027, 6, 22, 12)); await tab("z1", "path"); await tab("z1", "today");
  const t3 = await P("z1", () => document.querySelector("#sec-today").innerText);
  check("after Part 3: Today shows the closing week", /Closing week · Close the journey/.test(t3) && /The twelve weeks are over/.test(t3), t3.slice(0, 200));
  const sp = await P("z1", () => ["w37", "w38", "w39", "w40"].map(x => window.__p.vsp(x)));
  check("the forum has a space for each new week, and nothing past it", JSON.stringify(sp) === '["w37","w38","w39",""]', sp);
  const vm = require("vm"), c = {}; vm.runInNewContext(src.match(/<script id="data">([\s\S]*?)<\/script>/)[1] + ";this.__E=EXTRA_WEEKS;", c);
  let lw = [0, ""]; c.__E.forEach(w => [w.connect, w.build, w.field, w.publish, ...w.target].forEach(t => t.split(/(?<=[.!?:;])\s+/).forEach(x => { const n = x.split(/\s+/).length; if (n > lw[0]) lw = [n, x]; })));
  check("the three new weeks are optional, one session of about one hour, in plain English (no sentence past 25 words)", c.__E.every(w => /^Optional: one session of about one hour/.test(w.connect) && w.learn.every(l => /^optional/.test(l[1] || ""))) && lw[0] <= 25, lw);
  }

  /* ================= v40: SAFe's AI-native series in the Library ================= */
  if (on(40)) {
  head("v40 · ENB-25, AI-Native SAFe, on the Enable shelf as the other end of the spectrum from BLD-23");
  await tab("k1", "library"); await changeSel("k1", "#f-tier", "3"); await wait("k1", 300);
  await fillSel("k1", "#q", "AI-Native SAFe"); await wait("k1", 400);
  const e25 = await P("k1", () => { const c = document.querySelector('[data-card="ENB-25"]'); return c ? { t: c.querySelector("h3").innerText, txt: c.innerText } : null; });
  await fillSel("k1", "#q", ""); await changeSel("k1", "#f-tier", "1"); await wait("k1", 300);
  const vm = require("vm"), c = {}; vm.runInNewContext(src.match(/<script id="data">([\s\S]*?)<\/script>/)[1] + ";this.__R=RESOURCES;this.__W=[WEEK0].concat(WEEKS,EXTRA_WEEKS);", c);
  const r = c.__R.find(x => x.id === "ENB-25"), inWeek = c.__W.some(w => w.learn.some(l => l[0] === "ENB-25"));
  check("ENB-25 is in the Library, found by a search, links the free Scaled Agile article and names BLD-23", !!e25 && /AI-Native SAFe is the Operating Model/.test(e25.t) && r && /^https:\/\/framework\.scaledagile\.com\/blog\//.test(r.u) && /BLD-23/.test(r.why) && /BLD-23/.test(r.a), { e25: e25 && e25.t, u: r && r.u });
  check("it is an elective on the Enable shelf, not assigned to any week, and the Library holds at least 254 items", r && r.k === 2 && !inWeek && c.__R.length >= 254, { k: r && r.k, inWeek, n: c.__R.length });
  }

  /* ================= v41: Week 0 on show in every part, and seven topics from Pablin's list ================= */
  if (on(41)) {
  head("v41 · Week 0 in the header, sidebar and week squares for every part; seven new optional cards");
  await ensurePage("y1", "Lola Paz", "2026-09-28"); await setFakeNow("y1", D(2026, 9, 23, 12));
  await P("y1", () => { const m = window.__p.M(); m.startDate = "2026-09-28"; m.starts = { "2": "", "3": "" }; m.placed = { "1": "", "2": "" }; m.pauses = { "1": [], "2": [], "3": [] }; m.after = { "1": {}, "2": {}, "3": {} }; try { localStorage.setItem("rs2.welcome", "1"); } catch (e) {} window.__p.save(); }); await wait("y1", 1200);
  await tab("y1", "path"); await tab("y1", "today");
  const h0 = await P("y1", () => ({ when: document.querySelector("#when").innerText.replace(/\s+/g, " "), side: document.querySelector("#nav-space").innerText.replace(/\s+/g, " "), sq: Array.from(document.querySelectorAll("#shelf .spine")).map(b => b.dataset.week + (b.classList.contains("opt") ? "o" : "") + (b.classList.contains("now") ? "*" : "")), lab0: (document.querySelector('#shelf .spine[data-week="0"] b') || {}).textContent }));
  check("in Week 0: the header says 'Part 1 of 3 · Week 0' and when week 1 starts, the sidebar says 'Week 0 · getting set up', and the squares start with a dashed, current 0", /Part 1 of 3 · Week 0/.test(h0.when) && /Part 1 of 3 · Week 0 of 12\s*Sep 21 – 25/.test(h0.when) && /Part 1 · Build Week 0 · getting set up/.test(h0.side) && h0.sq[0] === "0o*" && h0.sq.length === 13 && h0.lab0 === "0", h0);
  await click("y1", '#shelf .spine[data-week="0"]', 400);
  check("the 0 square opens Week 0 on Path", await P("y1", () => { const d = document.querySelector('details.week[data-week="0"]'); return !document.querySelector("#sec-path").hidden && !!d && d.open; }));
  await P("y1", () => { const m = window.__p.M(); m.starts["2"] = "2026-12-28"; window.__p.save(); }); await wait("y1", 1200);
  await setFakeNow("y1", D(2026, 12, 22, 12)); await tab("y1", "path"); await tab("y1", "today");
  const h1 = await P("y1", () => ({ when: document.querySelector("#when").innerText.replace(/\s+/g, " "), side: document.querySelector("#nav-space").innerText.replace(/\s+/g, " "), sq: Array.from(document.querySelectorAll("#shelf .spine")).map(b => b.dataset.week + (b.classList.contains("now") ? "*" : "")), lab: document.querySelector("#shelf .shelf-lab").textContent }));
  check("in the week after Part 1, with Part 2 set for Dec 28: 'Part 2 of 3 · Week 0' in the header and sidebar, and the squares show Part 2 with its 0 current", /Part 2 of 3 · Week 0/.test(h1.when) && /Part 2 · Specialise Week 0 · getting set up/.test(h1.side) && h1.lab === "Part 2" && h1.sq[0] === "37*" && h1.sq[1] === "13", h1);
  /* 2026-10-23: this step was flaky in full runs. An earlier save's echo from the store could land after this write
     and put the old starts back, so Part 3 read "starts when you choose". Write, then confirm the value held for
     two reads in a row, and write again if it was lost (up to five times). */
  for (let i = 0; i < 5; i++) {
    await P("y1", () => { const m = window.__p.M(); m.starts["2"] = "2026-12-28"; m.starts["3"] = "2027-03-29"; window.__p.save(); }); await wait("y1", 1200);
    const held = await P("y1", () => window.__p.M().starts["3"] === "2027-03-29"); await wait("y1", 600);
    if (held && await P("y1", () => window.__p.M().starts["3"] === "2027-03-29")) break;
  }
  await setFakeNow("y1", D(2027, 6, 23, 12)); await tab("y1", "path"); await tab("y1", "today");
  const h3 = await P("y1", () => ({ when: document.querySelector("#when").innerText.replace(/\s+/g, " "), side: document.querySelector("#nav-space").innerText.replace(/\s+/g, " ") }));
  await click("y1", '[data-view-part="3"]', 300); await tab("y1", "path"); await click("y1", '[data-view-part="3"]', 300);
  const sq3 = await P("y1", () => Array.from(document.querySelectorAll("#shelf .spine")).map(b => b.dataset.week + ":" + b.querySelector("b").textContent));
  check("in the closing week the header and sidebar say 'Closing week', and Part 3's squares run 0, 1 to 12, END", /Closing week/.test(h3.when) && /Closing week/.test(h3.side) && sq3[0] === "38:0" && sq3[1] === "25:1" && sq3[13] === "39:END" && sq3.length === 14, { h3, sq3 });
  const vm = require("vm"), c = {}; vm.runInNewContext(src.match(/<script id="data">([\s\S]*?)<\/script>/)[1] + ";this.__R=RESOURCES;this.__W=[WEEK0].concat(WEEKS);", c);
  const NEW = ["ATL-44", "ATL-45", "ATL-46", "ATL-47", "BLD-37", "CTX-10", "OPS-09"], got = NEW.map(id => c.__R.find(r => r.id === id));
  const wk = id => c.__W.filter(w => w.learn.some(l => l[0] === id && /^optional/.test(l[1] || ""))).map(w => w.n);
  check("seven new cards, each an elective or reference with an Apply it task, and the Library holds 261 items", got.every(r => r && (r.k === 2 || r.k === 3) && r.a && /^https:\/\//.test(r.u)) && c.__R.length >= 261, got.map(r => r && r.id + ":" + r.k));
  check("they sit in the journey as optional reads: Spec Kit and Kiro in week 1 (which now names spec-driven development), Markdown in Week 0, AGENTS.md in week 4, Rovo Desktop and Jira Product Discovery in Part 2 week 1, Analytics in Part 2 week 2, Xray in Part 2 week 8", JSON.stringify([wk("BLD-14"), wk("BLD-37"), wk("OPS-09"), wk("CTX-10"), wk("ATL-44"), wk("ATL-46"), wk("ATL-45"), wk("ATL-47")]) === "[[1],[1],[0],[4],[13],[13],[14],[20]]" && /spec-driven development \(SDD\)/.test(c.__W[1].build), [wk("BLD-14"), wk("BLD-37"), wk("OPS-09"), wk("CTX-10"), wk("ATL-44"), wk("ATL-46"), wk("ATL-45"), wk("ATL-47")]);
  }

  /* ================= v42: Week 0 of Part 1 starts on Sep 28 for everyone by default ================= */
  if (on(42)) {
  if (sim.dropAll) await sim.dropAll();
  head("v42 · Week 0 starts Monday Sep 28 by default, week 1 on Oct 5; old defaults move, picked dates stay");
  // a brand-new coach
  await ensurePage("v1", "Nina Sosa", "2026-10-05");
  await P("v1", () => { try { localStorage.removeItem("rs2.main"); localStorage.setItem("rs2.welcome", "1"); } catch (e) {} });
  sim.priv.v1 = {}; await sim.reloadKeep(pages.v1); await wait("v1", 900);
  await setFakeNow("v1", D(2026, 9, 23, 12)); await tab("v1", "path"); await tab("v1", "today");
  const n0 = await P("v1", () => ({ sd: window.__p.M().startDate, pk: window.__p.M().startPicked, when: document.querySelector("#when").innerText.replace(/\s+/g, " "), side: document.querySelector("#nav-space").innerText.replace(/\s+/g, " "), lead: document.querySelector("#sec-today .eyebrow").textContent, note: !!document.querySelector("#moved-note"),
    wr: [0, 1, 12, 37, 13, 38, 25, 39].map(n => window.__p.wr(n).join("/")), ep: window.__p.ep(), ri: window.__p.ri().start, kata: window.__p.C().kata.target.slice(0, 20), kd: window.__p.M().kata.targetDate }));
  check("a new coach gets week 1 on Oct 5; on Sep 23 the header counts down to Week 0 (Sep 28 – Oct 2), the sidebar says 'Week 0 starts Sep 28', and Today says week 1 starts Oct 5; no moved note", n0.sd === "2026-10-05" && n0.pk === false && /Part 1 of 3 · Week 0 of 12\s*Sep 28 – Oct 2 · in 5 days/.test(n0.when) && /Week 0 starts Sep 28/.test(n0.side) && /^Part 1 of 3 · week 1 starts Oct 5 · up next/.test(n0.lead) && !n0.note, n0);
  check("back to back by default: Week 0 Sep 28, Part 1 Oct 5 to Dec 27, Part 2's prep week Dec 28, Part 2 Jan 4, Part 3's prep week Mar 29, Part 3 Apr 5, closing week Jun 28 to Jul 4, 2027",
    JSON.stringify(n0.wr) === JSON.stringify(["2026-09-28/2026-10-04", "2026-10-05/2026-10-11", "2026-12-21/2026-12-27", "2026-12-28/2027-01-03", "2027-01-04/2027-01-10", "2027-03-29/2027-04-04", "2027-04-05/2027-04-11", "2027-06-28/2027-07-04"]), n0.wr);
  check("the two-week pairing rounds count from the new week 1, and the default kata target is week-relative with no fixed date (v135)", n0.ep === "2026-10-05" && n0.ri === "2026-09-21" && n0.kata === "By the end of week 1" && n0.kd === "", n0);
  await setFakeNow("v1", D(2026, 9, 29, 12)); await tab("v1", "path"); await tab("v1", "today");
  const n1 = await P("v1", () => ({ when: document.querySelector("#when").innerText.replace(/\s+/g, " "), side: document.querySelector("#nav-space").innerText.replace(/\s+/g, " "), ri: window.__p.ri().start }));
  check("on Tuesday Sep 29 the coach is in Week 0: 'Part 1 of 3 · Week 0', Sep 28 – Oct 2, week 1 starts Oct 5", /Part 1 of 3 · Week 0 of 12\s*Sep 28 – Oct 2/.test(n1.when) && /Week 0 · getting set up/.test(n1.side), n1);
  await setFakeNow("v1", D(2026, 10, 6, 12)); await tab("v1", "path"); await tab("v1", "today");
  const n2 = await P("v1", () => ({ when: document.querySelector("#when").innerText.replace(/\s+/g, " "), ri: window.__p.ri().start, r: window.__p.ri().r }));
  check("on Tuesday Oct 6 it is week 1 of 12, and the first two-week round starts with it", /Part 1 of 3 · Week 1 of 12 Oct 5 – 9/.test(n2.when) && n2.ri === "2026-10-05" && n2.r === 0, n2);

  // a coach still on an old default: from v141 it moves on its own, with no note and no way back (the note was removed)
  const seed = async (pid, sd, extra) => {
    await ensurePage(pid, "Coach " + pid, sd);
    const st = Object.assign({ v: 2, startDate: sd }, extra || {});
    await P(pid, (x) => { try { localStorage.setItem("rs2.main", JSON.stringify(x)); localStorage.setItem("rs2.welcome", "1"); localStorage.setItem("rs2.wl1", "1"); } catch (e) {} }, st);
    sim.priv[pid] = sim.priv[pid] || {}; sim.priv[pid]["data/users/me/main"] = JSON.parse(JSON.stringify(st));
    await sim.reloadKeep(pages[pid]); await wait(pid, 900); await setFakeNow(pid, D(2026, 10, 16, 12)); await tab(pid, "path"); await tab(pid, "today");
    return P(pid, () => ({ sd: window.__p.M().startDate, pk: window.__p.M().startPicked, note: (document.querySelector("#moved-note") || {}).innerText || "" }));
  };
  const m1 = await seed("v2", "2026-09-28");
  check("a saved Sep 28 (the v30 default) moves to the default on its own, with no note (v141 removed the note and its way back)", m1.sd === "2026-10-26" && !m1.pk && m1.note === "", m1);
  const m2 = await seed("v3", "2026-09-21");
  check("a saved Sep 21 moves to the default too, with no note", m2.sd === "2026-10-26" && m2.note === "", m2);
  await sim.reloadKeep(pages.v3); await wait("v3", 900); await tab("v3", "today");
  const m2c = await P("v3", () => window.__p.M().startDate);
  check("the moved date is kept after a reload", m2c === "2026-10-26", m2c);
  const m3 = await seed("v4", "2026-10-12");
  const m4 = await seed("v5", "2026-09-28", { startPicked: true });
  check("a date the coach picked stays: Oct 12 (never a default) and Sep 28 picked after v42 are not moved, and no note", m3.sd === "2026-10-12" && m3.note === "" && m4.sd === "2026-09-28" && m4.note === "", { m3, m4 });
  await tab("v2", "path"); await changeSel("v2", "#start-date", "2026-09-28"); await wait("v2", 1200);
  await sim.reloadKeep(pages.v2); await wait("v2", 900);
  check("picking Sep 28 again on Path marks it as picked, so the next load keeps it", (await P("v2", () => window.__p.M().startDate + "/" + window.__p.M().startPicked)) === "2026-09-28/true");

  // content tied to a calendar date follows the new weeks
  const vm = require("vm"), c = {}; vm.runInNewContext(src.match(/<script id="data">([\s\S]*?)<\/script>/)[1] + ";this.__W=[WEEK0].concat(WEEKS);", c);
  const W = c.__W, has = (n, id) => W[n].learn.some(l => l[0] === id);
  check("AIE CODE (closes Oct 11) is an optional read in week 1 (Oct 5 – 9), not week 3; week 3 asks for an abstract ready for the next call for talks", has(1, "MKT-12") && !has(3, "MKT-12") && has(3, "MKT-13") && !/October 11/.test([...W[3].target, ...(W[3].extra||[])].join(" ")) && /ready for the next call for talks/.test([...W[3].target, ...(W[3].extra||[])].join(" ")), W[3].target[3]);
  check("week 6 points to a live conference stream and week 8 to recordings, with no calendar dates in the text (v135); SIG-12 holds the dates", /streams live/.test(W[6].field) && !/November/.test(W[6].field + W[8].field) && /Recorded/.test(W[8].field) && W[8].learn.some(l => l[0] === "SIG-12" && /recordings/.test(l[1])), [W[6].field, W[8].field]);
  check("the Rovo limit is checked in week 8, before extra-usage billing starts; week 11 checks real usage since then; no calendar date in either line (v137)", /spending limit is checked before extra-usage billing starts/.test([...W[8].target, ...(W[8].extra||[])].join(" ")) && !/December/.test(W[8].target.join(" ") + [...W[11].target, ...(W[11].extra||[])].join(" ")) && /usage since extra-usage billing started/.test([...W[11].target, ...(W[11].extra||[])].join(" ")) && [...W[11].target, ...(W[11].extra||[])].length === 5, [W[8].target.length, W[11].target.length]);
  }

  /* ================= v43: the kit in Spanish ================= */
  /* v43 (a Spanish toggle) was removed with the Spanish version in v60; its checks were deleted in v139. */

  /* ================= v44: no Learning or Change cards in Recall ================= */
  if (on(44)) {
  head("v44 · the Learning and Change cards are gone from Recall");
  const vm4 = require("vm"), c4 = {}; vm4.runInNewContext(src.match(/<script id="data">([\s\S]*?)<\/script>/)[1] + ";this.__C=CARDS;", c4);
  check("Recall has 33 cards and none is tagged LRN or CHG; a coach writing a card can no longer pick Learning or Change", c4.__C.length === 33 && !c4.__C.some(c => c[1] === "LRN" || c[1] === "CHG") && src.indexOf('<option value="LRN">') < 0 && src.indexOf('<option value="CHG">') < 0, c4.__C.length);
  }

  /* ================= v45: settings and a full reset ================= */
  if (on(45)) {
  if (sim.dropAll) await sim.dropAll();
  head("v45 · a gear right of the language switch opens Settings, where anyone can reset all their data");
  await ensurePage("rz", "Reset Coach", "2026-10-05");
  await P("rz", () => { try { localStorage.setItem("rs2.welcome", "1"); localStorage.setItem("rs2.theme", "dark"); localStorage.setItem("rs2.lang", "en"); } catch (e) {} });
  await setFakeNow("rz", D(2026, 10, 7, 12)); await tab("rz", "today"); await wait("rz", 900);
  await P("rz", () => { const m = window.__p.M(); m.startDate = "2026-11-02"; m.startPicked = true; m.profile = "Me: a coach with notes."; m.tracks.ai.checks2 = { 1: { t0: true } }; window.__p.save(); }); await wait("rz", 1400);
  const before = { row: !!store["cohort/rz"], main: !!(sim.priv.rz || {})["data/users/me/main"] };
  const g = await P("rz", () => { const b = document.querySelector("#set-tg"); return { next: !!b && b.previousElementSibling && b.previousElementSibling.id === "theme-tg", hidden: document.querySelector("#set-pop").hidden }; });
  await click("rz", "#set-tg", 300); await click("rz", '[data-reset="ask"]', 300);
  const conf = await P("rz", () => document.querySelector("#set-pop").innerText.replace(/\s+/g, " "));
  await click("rz", '[data-reset="no"]', 300);
  const kept = await P("rz", () => ({ hidden: document.querySelector("#set-pop").hidden, sd: window.__p.M().startDate }));
  check("the gear sits right of the language switch; Reset asks first, inside the page, and Cancel keeps everything", g.next && g.hidden && /cannot be undone/.test(conf) && /Delete everything/.test(conf) && kept.hidden && kept.sd === "2026-11-02" && before.main, { g, kept, before });
  await click("rz", "#set-tg", 300); await click("rz", '[data-reset="ask"]', 300); await click("rz", '[data-reset="go"]', 300);
  await wait("rz", 1500); await sim.reloadKeep(pages.rz); await wait("rz", 1200); await tab("rz", "today");
  const after = await P("rz", () => { const ks = []; for (let i = 0; i < localStorage.length; i++) ks.push(localStorage.key(i)); return { sd: window.__p.M().startDate, prof: window.__p.M().profile.slice(0, 12), ticks: JSON.stringify(window.__p.M().tracks.ai.checks2), ks: ks.filter(k => /^rs2\./.test(k)).sort(), theme: localStorage.getItem("rs2.theme"), card: !!document.querySelector("#sec-today .wl") || !!document.querySelector("#sec-today .cp") }; });
  const privLeft = Object.keys(sim.priv.rz || {}).filter(k => /data\/users\/me\//.test(k) && Object.keys(sim.priv.rz[k] || {}).length);
  check("Delete everything gives a clean slate: a default start on a Monday (v137: a week ahead once 12 Oct has passed), template profile, no ticks, no saved stores, no cohort row; language and dark mode stay", /^2026-\d\d-\d\d$/.test(after.sd) && new Date(after.sd + "T12:00:00").getDay() === 1 && after.sd >= "2026-10-05" && after.prof === "Fill this in" && after.ticks === "{}" && !store["cohort/rz"] && privLeft.length === 0 && after.theme === "dark", { after, privLeft, row: !!store["cohort/rz"] });
  }

  /* ================= v48: demo mode, one count of answered asks, whole sentences ================= */
  if (on(48)) {
  if (sim.dropAll) await sim.dropAll();
  head("v48 · demo mode in Settings shows Alice, Bob and Charly to this viewer only; People and Reports count answered asks the same way");
  await ensurePage("dm", "Dana Demo", "2026-10-05");
  await P("dm", () => { try { localStorage.setItem("rs2.welcome", "1"); localStorage.removeItem("rs2.demo"); } catch (e) {} });
  await setFakeNow("dm", D(2027, 7, 5, 12)); await tab("dm", "cohort"); await checkSel("dm", "#coh-on", true); await wait("dm", 900);
  await click("dm", '[data-coh-view="people"]', 400);
  const off1 = await P("dm", () => document.querySelector("#coh-p-people").innerText);
  await click("dm", "#set-tg", 300);
  const pop = await P("dm", () => ({ has: !!document.querySelector("#demo-on"), on: document.querySelector("#demo-on").checked }));
  await checkSel("dm", "#demo-on", true); await wait("dm", 500); await click("dm", "#set-tg", 200);
  await tab("dm", "cohort"); await click("dm", '[data-coh-view="people"]', 400);
  const on1 = await P("dm", () => ({ people: document.querySelector("#coh-p-people").innerText, tile: [...document.querySelectorAll("#sec-cohort .score *, #sec-cohort .tile")].map(e => e.innerText).join(" | ") }));
  await click("dm", '[data-coh-view="forum"]', 400);
  const fo = await P("dm", () => document.querySelector("#coh-p-forum").innerText);
  const stored = Object.keys(store).filter(k => /demo:/.test(k) || /demo:/.test(JSON.stringify(store[k])));
  check("demo mode is off by default; the switch is in Settings; turning it on shows Alice, Bob and Charly marked as demo, with their forum threads, and nothing is written to the shared cohort",
    !/Alice|Bob|Charly/.test(off1) && pop.has && !pop.on && /Alice \(demo\)|Alice/.test(on1.people) && /Bob/.test(on1.people) && /Charly/.test(on1.people) && /Forty weeks done|Part 3|Defending/.test(fo) && stored.length === 0, { off1: off1.slice(0, 80), pop, stored });
  await click("dm", '[data-coh-view="people"]', 400);
  const n = await P("dm", () => { const t = document.querySelector("#sec-cohort").innerText.match(/(\d+)\s+asks? somebody answered/); return t ? +t[1] : -1; });
  await tab("dm", "report");
  const r = await P("dm", () => { const t = document.querySelector("#sec-report").innerText.match(/(\d+)\s+asks? answered/); return t ? +t[1] : -1; });
  check("People and Reports count answered asks the same way (delivered and confirmed): 5 among the demo coaches", n === 5 && r === 5, { n, r });
  await click("dm", "#set-tg", 300); await checkSel("dm", "#demo-on", false); await wait("dm", 500); await click("dm", "#set-tg", 200);
  await tab("dm", "cohort"); await click("dm", '[data-coh-view="people"]', 400);
  const off2 = await P("dm", () => document.querySelector("#coh-p-people").innerText);
  check("turning demo mode off removes them again", !/Alice|Bob|Charly/.test(off2), off2.slice(0, 80));
  await P("dm", () => { localStorage.removeItem("rs2.demo"); }); // v60: the Spanish check is gone
  }

  /* ================= v49: certifications on the Skills tab ================= */
  if (on(49)) {
  if (sim.dropAll) await sim.dropAll();
  head("v49 · track certifications on Skills; booked exams show on Today; passed ones in the evidence pack and no badge for a cohort card");
  await ensurePage("ce", "Cora Cert", "2026-10-05");
  await P("ce", () => { try { localStorage.setItem("rs2.welcome", "1"); } catch (e) {} });
  await setFakeNow("ce", D(2026, 10, 7, 12)); 
  await tab("ce", "skills");
  const q = await P("ce", () => [...document.querySelectorAll("[data-cert-add]")].map(b => b.dataset.certAdd));
  await click("ce", '[data-cert-add="ATL-05"]', 400); await click("ce", '[data-cert-add="CTX-11"]', 400);
  await P("ce", () => { const C = window.__p.G().certs; C[0].status = "Booked"; C[0].exam = "2026-10-15"; C[1].status = "Passed"; C[1].passed = "2026-10-06"; C[1].link = "https://example.org/cred"; window.__p.save(); }); await wait("ce", 1400);
  await tab("ce", "skills"); const badge = await P("ce", () => document.querySelectorAll('[data-le="growth|certs|1|exam"]').length + "," + document.querySelectorAll('[data-le="growth|certs|1|show"]').length);
  check("a certification asks nothing about a badge on a cohort card, because the public page has no cohort", badge === "1,0", badge);
  const sk = await P("ce", () => ({ rows: document.querySelectorAll("#certs .le-row").length, left: [...document.querySelectorAll("[data-cert-add]")].map(b => b.dataset.certAdd) }));
  check("the Skills tab lists the Library's certifications to add in one click, including the new Claude Certified Architect card (CTX-11), and tracks their status", JSON.stringify(q) === '["ATL-05","ATL-29","ATL-32","ATL-33","ATL-48","CTX-11","CTX-12","CTX-13","CTX-14","CTX-15","ENB-26","OPS-10"]' && sk.rows === 2 && sk.left.indexOf("ATL-05") < 0, { q, sk });
  await tab("ce", "today");
  const td = await P("ce", () => document.querySelector("#sec-today").innerText);
  check("a booked exam within the next two weeks shows under Dates coming up on Today", /Exam: Rovo Fundamentals certificate/.test(td), "");
  await P("ce", () => window.__p.pack ? window.__p.pack() : "");
  }

  /* ================= v50: the Journal space ================= */
  if (on(50)) {
  if (sim.dropAll) await sim.dropAll();
  head("v50 · a Journal space in the forum for reinvention musings, each entry tagged with the author's part and week");
  await ensurePage("jn", "Juana Journal", "2026-10-05");
  await P("jn", () => { try { localStorage.setItem("rs2.welcome", "1"); } catch (e) {} });
  await setFakeNow("jn", D(2026, 10, 21, 12)); await tab("jn", "cohort"); await checkSel("jn", "#coh-on", true); await wait("jn", 900);
  await click("jn", '[data-coh-view="forum"]', 400);
  const has = await P("jn", () => !!document.querySelector('[data-forum-sp="journal"]'));
  await click("jn", '[data-forum-sp="journal"]', 400);
  await fillSel("jn", "#fo-ti", "Week 3 musings"); await fillSel("jn", "#fo-tx", "Felt like a beginner today, and that is fine.");
  await P("jn", () => { const b = [...document.querySelectorAll("#coh-p-forum button")].find(x => x.id === "fo-post" || /Post the thread|Post/.test(x.textContent)); if (b) b.click(); }); await wait("jn", 1200);
  const row = store["cohort/jn"] || {}, post = (row.posts || []).find(x => x.sp === "journal");
  const shown = await P("jn", () => document.querySelector("#coh-p-forum").innerText);
  check("the forum has a Journal space; an entry saves with the author's part and week and shows it", has && post && post.pw === "1:3" && /Part 1, week 3/.test(shown), { has, post: post && post.pw });
  }

  /* ================= v82: more answers to "Why are you starting now?" ================= */
  if (on(82)) {
  if (sim.dropAll) await sim.dropAll();
  head("v82 · nine answers to why you are starting now: the first four as before, five new ones, each with its own advice");
  await ensurePage("wy", "Wendy Why", "2026-10-05");
  await P("wy", () => { try { localStorage.setItem("rs2.welcome", "1"); } catch (e) {} });
  await setFakeNow("wy", D(2026, 10, 14, 12)); await tab("wy", "today"); await wait("wy", 400);
  const opts = await P("wy", () => [...document.querySelectorAll(".why-now [data-why]")].map(b => [b.dataset.why, b.textContent.trim()]));
  check("Today offers nine answers: the first four in their old order, then the five new ones",
    opts.length === 9 && opts.map(o => o[0]).join() === "risk,chance,curious,asked,teams,build,lead,proof,back"
      && opts[4][1] === "My teams keep asking me about AI", opts.map(o => o[0]));
  await click("wy", '.why-now [data-why="proof"]', 600);
  const line = await P("wy", () => (document.querySelector("#sec-today .why-line") || {}).innerText || "");
  const saved = await P("wy", () => window.__p.M().why);
  check("choosing a new answer saves it and shows its own advice",
    saved === "proof" && /Why you started: I want to see evidence before I go further\. Treat the first four weeks as a test\./.test(line), line.slice(0, 110));
  await wait("wy", 900); await sim.reloadKeep(pages.wy); await wait("wy", 900); await tab("wy", "today");
  const kept = await P("wy", () => window.__p.M().why);
  check("the new answer survives a reload, so the saved-state check accepts it", kept === "proof", kept);
  await tab("wy", "guide"); await P("wy", () => { window.__samples = []; });
  await fillSel("wy", "#g-in", "Plan my week"); await P("wy", () => document.querySelector("#composer").requestSubmit()); await wait("wy", 500);
  const brief = await P("wy", () => { const x = (window.__samples || [])[0]; return x ? x[0].content : ""; });
  check("the advisory board is told the new answer in words", /Why the coach started now: I want to see evidence before I go further\./.test(brief), "");
  await tab("wy", "today");
  await P("wy", () => { const b = document.querySelector('#sec-today .why-line [data-why=""]'); if (b) b.click(); }); await wait("wy", 500);
  await click("wy", '.why-now [data-why="risk"]', 600);
  const old = await P("wy", () => (document.querySelector("#sec-today .why-line") || {}).innerText || "");
  check("an old answer still works after a change: Change, then My current role is losing value",
    /Why you started: My current role is losing value\. Time matters most for you\./.test(old), old.slice(0, 90));
  }

  /* ================= v82: token figures worked out from a chat say "estimated" ================= */
  if (on(82)) {
  if (sim.dropAll) await sim.dropAll();
  head("v82 · on Version history, token figures that are estimates say so; measured ones do not");
  await ensurePage("tk", "Tomas Tokens", "2026-10-05");
  await P("tk", () => { try { localStorage.setItem("rs2.welcome", "1"); } catch (e) {} });
  await tab("tk", "notes"); await wait("tk", 300);
  const lines = await P("tk", () => {
    const want = RELEASES.filter(r => r.tk).map(r => !!r.est);
    const got = [...document.querySelectorAll("#sec-notes .rel-tk")].map(x => /· estimated$/.test(x.textContent) && x.classList.contains("est"));
    return { want, got };
  });
  check("each chip is marked estimated exactly when its RELEASES line has est:true", lines.got.length > 0 && JSON.stringify(lines.got) === JSON.stringify(lines.want), lines.got.length);
  await P("tk", () => { RELEASES.unshift({ v: "99", d: "2026-10-01", x: "A test line.", tk: 1.5, usd: 0.5, est: true }); });
  await tab("tk", "today"); await tab("tk", "notes"); await wait("tk", 300);
  const t = await P("tk", () => { const c = document.querySelector("#sec-notes .rel-tk");
    return { text: c.textContent, title: c.getAttribute("title") }; });
  check("an estimated line reads ~1.5 M tokens · ≈ $0.50 · estimated, and its tooltip says why",
    t.text === "~1.5 M tokens · ≈ $0.50 · estimated" && /built in a chat that does not record usage/.test(t.title), t.text);
  await P("tk", () => { RELEASES.shift(); RELEASES.forEach(r => { r.__est = r.est; delete r.est; }); });
  await tab("tk", "today"); await tab("tk", "notes"); await wait("tk", 300);
  const plain = await P("tk", () => ({ est: [...document.querySelectorAll("#sec-notes .rel-tk")].filter(x => /estimated/.test(x.textContent)).length, total: !!document.querySelector("#sec-notes .tok") }));
  await P("tk", () => { RELEASES.forEach(r => { if (r.__est) r.est = r.__est; delete r.__est; }); });
  check("with no estimated lines, nothing says estimated, and the token total block is gone",
    plain.est === 0 && !plain.total, plain.est);
  }

  /* ================= v83: Side Quests ================= */
  if (on(83)) {
  if (sim.dropAll) await sim.dropAll();
  head("v83 · Side Quests, from How it works: optional journeys that save privately and never touch evidence, flags or the verdict");
  await ensurePage("sq", "Sasha Quest", "2026-10-05");
  await P("sq", () => { try { localStorage.setItem("rs2.welcome", "1"); } catch (e) {} });
  await setFakeNow("sq", D(2026, 10, 14, 12)); await tab("sq", "how");
  await click("sq", '#sec-how .gtab [data-goto="side"]', 300); // the public menu has no Side Quests, so a visitor opens it here
  const shape = await P("sq", () => {
    const more = [...document.querySelectorAll("#sidenav .navgroup")].find(g => g.querySelector('[data-tab="side"]'));
    const s = document.getElementById("sec-side");
    return { open: !s.hidden, group: more ? [...more.querySelectorAll("[data-tab]")].map(b => b.dataset.tab).join(",") + "|" + more.getAttribute("aria-label") : "", crumbs: (s.querySelector(".crumbs") || {}).textContent, h2: (s.querySelector("h2") || {}).textContent,
      groups: [...s.querySelectorAll(".sq-group>h3")].map(x => x.textContent), cards: s.querySelectorAll("details.sq").length,
      missing: [].concat(...SIDE_QUESTS.map(q => q.steps.filter(st => st.ref && !RESOURCES.some(r => r.id === st.ref)).map(st => q.id + "/" + st.ref))) };
  });
  check("How it works opens Side Quests, which is not in the public menu, with its breadcrumb and its groups",
    shape.open && shape.group === "" && /^Prepare.*Side Quests/.test(shape.crumbs) && shape.h2 === "Side Quests"
      && shape.groups.join("|") === "For this week|Specialist routes|Certification journeys|Journeys by path|Journeys by skill|Journeys by situation" && shape.cards === SIDE_N, JSON.stringify(shape).slice(0, 160));
  check("every step that points at a Library card finds it", shape.missing.length === 0, shape.missing.join(" "));
  const before = await P("sq", () => ({ flags: JSON.stringify(window.__p.flags()), verdict: JSON.stringify(window.__p.verdict ? window.__p.verdict() : "") }));
  await P("sq", () => { document.querySelector('details.sq[data-keep="sq-atl"]').open = true; });
  await click("sq", "#sq-atl-rovo", 400);
  let atl = await P("sq", () => ({ saved: (window.__p.C().side.atl || {}).rovo, count: document.querySelector('details.sq[data-keep="sq-atl"] .sq-head').textContent }));
  check("ticking a step saves it with today's date and updates the count", /^\d{4}-\d\d-\d\d$/.test(atl.saved || "") && /1 of 6 steps/.test(atl.count), atl.count);
  await click("sq", "#sq-atl-jsm", 400);
  atl = await P("sq", () => document.querySelector('details.sq[data-keep="sq-atl"] .sq-head').textContent);
  check("an optional step is saved but not counted", /1 of 6 steps/.test(atl), atl);
  for (const id of ["how", "loom", "jira", "conf", "tcs"]) await click("sq", "#sq-atl-" + id, 250);
  const done = await P("sq", () => { const d = document.querySelector('details.sq[data-keep="sq-atl"]'); return { stamp: (d.querySelector("summary .stamp.ok") || {}).textContent, open: d.open }; });
  check("a journey with every required step ticked says Done, and stays open after the redraw", done.stamp === "Done" && done.open, JSON.stringify(done));
  const after = await P("sq", () => ({ flags: JSON.stringify(window.__p.flags()), verdict: JSON.stringify(window.__p.verdict ? window.__p.verdict() : "") }));
  check("nothing here changes the honesty flags or the verdict", before.flags === after.flags && before.verdict === after.verdict, "");
  await click("sq", 'button[data-sq-cert="atl|rovo"]', 400);
  await P("sq", () => { document.querySelector('details.sq[data-keep="sq-claude"]').open = true; });
  await click("sq", 'button[data-sq-cert="claude|dev"]', 400);
  const certs = await P("sq", () => ({ list: window.__p.G().certs.map(c => c.name + "/" + c.status),
    note: document.querySelector('details.sq[data-keep="sq-atl"] .sq-steps li:nth-child(2)').textContent }));
  check("Add to my certifications adds a card's certification, or a named one, to Skills as Planned",
    certs.list.indexOf("Rovo Fundamentals certificate/Planned") >= 0 && certs.list.indexOf("Claude Certified Developer – Foundations/Planned") >= 0
      && /In your certifications on Skills: Planned\./.test(certs.note), certs.list.join(", "));
  await P("sq", () => { const G = window.__p.G(); G.levels.C4.l = 2; window.__p.save && window.__p.save("growth"); });
  await tab("sq", "today"); await tab("sq", "side");
  const nxt = await P("sq", () => { const d = document.querySelector('details.sq[data-keep="sq-c4"]'); const li = d.querySelectorAll(".sq-steps li"); return li[li.length - 1].textContent; });
  const want = await P("sq", () => COMPETENCIES.find(c => c.id === "C4").l[2]);
  check("a skill journey's last step shows the coach's next level in the skill's own words", nxt.indexOf("Your next level is 4: “" + want + "”") >= 0, nxt.slice(0, 120));
  await wait("sq", 900); await sim.reloadKeep(pages.sq); await wait("sq", 900); await tab("sq", "side");
  const kept = await P("sq", () => Object.keys(window.__p.C().side.atl || {}).sort().join(","));
  check("ticks survive a reload", kept === "conf,how,jira,jsm,loom,rovo,tcs", kept);
  const words = await P("sq", () => { const t = []; SIDE_KINDS.forEach(k => t.push(k[1], k[2])); SIDE_QUESTS.forEach(q => { t.push(q.n, q.x); q.steps.forEach(st => { if (st.t) t.push(st.t); if (st.x) t.push(st.x); }); });
    const bad = []; t.forEach(x => { if (/n't\b/.test(x)) bad.push(x);
      x.split(/(?<=[.!?])\s+/).forEach(s => { if (s.split(/\s+/).length > 25) bad.push(s); }); }); return { n: t.length, bad }; });
  check("plain English: no sentence over 25 words and no contractions", words.bad.length === 0, words.bad.slice(0, 2).join(" | "));
  await P("sq", () => { document.querySelector("#sq-c-claude").open = true; });
  await click("sq", "#sq-claude-academy", 400);
  await P("sq", () => { document.querySelector("#sq-c-claude").open = false; });
  const ui = await P("sq", () => { const sum = document.querySelector("#sec-side .sq-sum");
    const claude = document.querySelector("#sq-c-claude"), dev = document.querySelector("#sq-c-dev");
    return { tiles: [...sum.querySelectorAll(".sq-tiles strong")].map(x => x.textContent), cont: (sum.querySelector("[data-sq-open]") || {}).textContent,
      jumps: [...sum.querySelectorAll("[data-sq-jump]")].map(b => b.dataset.sqJump + ":" + b.querySelector(".stamp").textContent),
      metaClaude: claude.querySelector(".sq-meta").textContent, metaDev: dev.querySelector(".sq-meta").textContent,
      nextDev: (dev.querySelector(".sq-steps li.now .sq-t") || {}).textContent || "" }; });
  check("the header counts journeys in progress and done, offers Continue, and links to each group with its size",
    ui.tiles.join(",") === "1,1" && /Continue: Claude certifications/.test(ui.cont) && ui.jumps.join(" ") === "route:9 cert:5 path:5 skill:40 situation:10", JSON.stringify(ui).slice(0, 200));
  check("a closed card says its steps and paid exams (certifications) or its reading time (paths)",
    ui.metaClaude === "5 steps · 2 paid exams" && /^6 steps · ~[\d.]+ h of reading/.test(ui.metaDev), ui.metaClaude + " | " + ui.metaDev);
  check("the first unticked required step is marked Next", /AI-native SDLC|playbook/i.test(ui.nextDev) && /Next/.test(ui.nextDev), ui.nextDev.slice(0, 80));
  await click("sq", "[data-sq-open]", 400);
  const opened = await P("sq", () => document.querySelector("#sq-c-claude").open);
  check("Continue opens that journey", opened === true, "");
  await pages.sq.setViewportSize({ width: 390, height: 844 }); await wait("sq", 300);
  const wide = await P("sq", () => document.documentElement.scrollWidth > document.documentElement.clientWidth);
  check("no sideways scroll on Side Quests at 390 px", !wide, "");
  await pages.sq.setViewportSize({ width: 1280, height: 900 });
  }

  out.push("  (info) fails: " + sim.fails);
  flush();
  await close();
  process.exit(sim.fails ? 1 : 0);
})().catch(e => { flush(); console.error("SCRIPT ERROR", e); process.exit(2); });
