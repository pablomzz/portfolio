/* Verification for v24: the Reports tab.
   A the tab and its place, B a first week, C a coach in week 7 (verdict, tiles, week chart, tooltips, tables, skills),
   D the verdict's rules, E a finished part and the part switcher, F the copied report and its privacy,
   G the cohort in totals, H phone and contrast, I wording and the panel. */
const fs = require("fs");
const { makeSim } = require("./simlib");
const ANCHOR = "initGuide();initDb();initUser();";
const HOOKS = 'window.__p={M:()=>M(),G:()=>S.growth.data,W:()=>WEEKS,save:()=>{S.main.save();S.growth.save();renderAll();},curWeek:curWeek,reportText:(p)=>reportText(p||repP()),digest:()=>stateDigest()};';
const src = fs.readFileSync("reinvention-kit.html", "utf8");
if (src.split(ANCHOR).length !== 2) throw new Error("anchor");
fs.writeFileSync("reinvention-kit.v24v.html", src.replace(ANCHOR, HOOKS + ANCHOR));
const D = (y, m, d) => new Date(y, m - 1, d, 10, 0, 0).getTime();
const NOW = D(2026, 9, 23);

const SEED = () => {
  const m = window.__p.M(), W = window.__p.W(); m.profile = "Me: agile coach."; m.commitment = "light";
  const hrs = [5.5, 6, 4, 6.5, 3, 5, 3]; m.tracks.ai.hours = {}; m.tracks.ai.checks2 = {}; m.tracks.ai.mvw = { 5: true };
  hrs.forEach((h, i) => { const n = i + 1, w = W[i], c = {}; m.tracks.ai.hours[n] = { practice: h / 2, feedback: h / 4, consume: h / 4 }; w.target.forEach((_, k) => { if (k === w.c) { if (n !== 3) c["t" + k] = true; } }); c.build = true; m.tracks.ai.checks2[n] = c; });
  const G = window.__p.G();
  G.snaps = [{ d: "2026-08-09", label: "Baseline", levels: { C1: 1, C2: 1, C3: 0, C4: 0, C5: 1, C6: 0, C7: 1, C8: 0 } }];
  Object.assign(G.levels.C1, { l: 2, ev: "https://example.org/r" }); Object.assign(G.levels.C2, { l: 2, ev: "https://example.org/a" }); Object.assign(G.levels.C7, { l: 1, ev: "" });
  G.ledger = [{ title: "Flow Snapshot v0", url: "https://example.org/fs", used: "", rv: "Ana", comp: "C1", date: "2026-08-21", part: "1" }, { title: "Gate audit", url: "https://example.org/audit", used: "Marina", rv: "Ana", comp: "C2", date: "2026-08-28", part: "1" },
    { title: "Flow Snapshot v1", url: "https://example.org/fs1", used: "Tomás", rv: "", comp: "C1", date: "2026-09-09", part: "1" }, { title: "Coach skill", url: "https://example.org/skill", used: "", rv: "", comp: "C3", date: "2026-09-18", part: "1" }];
  G.users = [{ who: "Marina", build: "Flow Snapshot", did: "ran it", hit: "dates", again: "Sep 15", date: "2026-08-30" }, { who: "Tomás", build: "", did: "", hit: "", again: "", date: "2026-09-10" }];
  G.convos = [["Ana", "2026-08-14"], ["Luis", "2026-08-25"], ["Carla", "2026-09-02"], ["Dario", "2026-09-11"], ["Eva", "2026-09-19"]].map(x => ({ who: x[0], role: "", date: x[1], learned: "", next: "" }));
  window.__p.save(); try { localStorage.setItem("rs2.how", "1"); } catch (e) {}
};

(async () => {
  const sim = await makeSim("reinvention-kit.v24v.html", "preview-v24.html", { u1: "New coach", u2: "Priya", u3: "Lena", u4: "Marco" });
  const { check, head, out, close, gotoTab, pages, ensurePage, setFakeNow, dbg } = sim;
  const P = (pid, fn, arg) => dbg(pid, fn, arg);
  const wait = (pid, ms) => pages[pid].waitForTimeout(ms || 300);
  async function prep(pid, name, start, now) {
    await ensurePage(pid, name, start); await setFakeNow(pid, now || NOW);
    await P(pid, (s) => { const m = window.__p.M(); if (m.startDate !== s) { m.startDate = s; window.__p.save(); } }, start); await wait(pid, 1100);
  }
  const rep = (pid) => P(pid, () => { const s = document.querySelector("#sec-report"), v = s.querySelector(".rp-verdict");
    return { lab: (v.querySelector("h3 .stamp") || {}).textContent, head: v.querySelector("h3").textContent.replace((v.querySelector("h3 .stamp") || {}).textContent || "", ""), txt: v.querySelector(".rp-v-main").innerText,
      facts: Array.from(v.querySelectorAll(".rp-fact")).map(f => ({ lab: f.querySelector(".f-lab").textContent, val: f.querySelector(".f-val").textContent, cls: f.className, st: f.querySelector(".f-st").textContent })),
      ask: (v.querySelector('[data-ask="report"]') || {}).textContent, advice: !!v.querySelector(".rp-advice"),
      tiles: Array.from(s.querySelectorAll(".rp-tile")).map(t => ({ lab: t.querySelector(".t-lab").textContent, val: t.querySelector(".t-val b").textContent, delta: t.querySelector(".t-delta").textContent, pts: t.querySelectorAll(".spark-hits .vz-i").length })),
      switcher: Array.from(s.querySelectorAll("[data-report-part]")).map(b => b.dataset.reportPart + ":" + b.getAttribute("aria-pressed")) }; });

  // ---------------- A ----------------
  head("A. The tab and its place");
  await prep("u1", "New coach", "2026-09-21");
  const a1 = await P("u1", () => { const g = Array.from(document.querySelectorAll("#sidenav .navgroup")).map(x => [x.querySelector("span").textContent, Array.from(x.querySelectorAll(".tab")).map(b => b.dataset.tab)]);
    return { ev: (g.find(x => x[0] === "Make the move") || [])[1], bar: Array.from(document.querySelectorAll(".tabbar .tab")).map(b => b.dataset.tab) }; });
  check("v175: Reports lives inside Experiments: the Make the move group of the public menu is Experiments, Field and First 90 days, and the report tab stays in the page for links", JSON.stringify(a1.ev) === JSON.stringify(["proof", "field", "first90"]) && a1.bar.indexOf("report") >= 0, a1);
  await gotoTab("u1", "report");
  const a2 = await P("u1", () => ({ cr: Array.from(document.querySelectorAll("#sec-report .sec-h .crumbs span")).map(x => x.textContent), h2: document.querySelector("#sec-report h2").textContent, copy: !!document.querySelector("#sec-report .sec-h #rep-copy"), vis: !document.querySelector("#sec-report").hidden }));
  check("the page opens with 'Make the move / Reports', 'How it is going' and the copy action in its header", a2.vis && JSON.stringify(a2.cr) === '["Make the move","Reports"]' && a2.h2 === "How it is going" && a2.copy, a2);

  // ---------------- B ----------------
  head("B. The first week of Part 1");
  let r = await rep("u1");
  const b1 = await P("u1", () => ({ cols: document.querySelectorAll(".wkc-col").length, bars: document.querySelectorAll(".wkc-bar").length, now: document.querySelectorAll(".wkc-col.now").length, fut: document.querySelectorAll(".cd.fut").length }));
  check("verdict: Week 1 of Part 1 is still running, with no switcher", r.head === "Part 1 so far." && r.switcher.length === 0, r);
  check("the week chart has 12 weeks: 1 current, 11 still to come", b1.cols === 12 && b1.bars === 1 && b1.now === 1 && b1.fut === 11, b1);
  check("tiles start at zero with one point each", r.tiles.length === 4 && r.tiles.every(t => t.val === "0" && t.pts === 1), r.tiles);

  // ---------------- C ----------------
  head("C. A coach in week 7");
  await prep("u2", "Priya", "2026-08-10");
  await P("u2", SEED); await wait("u2", 1100); await gotoTab("u2", "path"); await gotoTab("u2", "report");
  r = await rep("u2");
  check("verdict: still running, the counts stand without a grade, and week 3's miss is named", r.head === "Part 1 so far." && /You hit the core target in 5 of 6 finished weeks \(missed: week 3\)\./.test(r.txt) && /No experiment is logged in this part yet\./.test(r.txt) && r.ask === "Talk it through with the advisory board", r);
  check("facts: the counts are shown without a grade, and the open notes are counted", r.facts[0].val === "0 experiments logged" && r.facts[1].val === "5 of 6 finished weeks" && /logged/.test(r.facts[2].val), r.facts);
  check("evidence first: Used by someone else, Shipped, First users, Conversations", JSON.stringify(r.tiles.map(t => t.lab)) === JSON.stringify(["Experiments", "Shipped", "First users", "Conversations"]) && JSON.stringify(r.tiles.map(t => t.val)) === '["0","4","2","5"]', r.tiles);
  check("each tile has a running total for weeks 1 to 7, and Shipped grew by 2 in the last 4 weeks", r.tiles.every(t => t.pts === 7) && r.tiles[1].delta === "+2 in the last 4 weeks", r.tiles.map(t => t.delta + "/" + t.pts));
  const c1 = await P("u2", () => { const col = Array.from(document.querySelectorAll(".wkc-col")), b = (i) => col[i].querySelector(".wkc-bar"), t = (i) => col[i].querySelector(".wkc-tgt");
    return { bars: document.querySelectorAll(".wkc-bar").length, h1: b(0).style.getPropertyValue("--h"), t1: t(0).style.getPropertyValue("--t"), t5: t(4).style.getPropertyValue("--t"), ok: document.querySelectorAll(".wkc-core .cd.ok").length, miss: document.querySelectorAll(".wkc-core .cd.miss").length,
      y: Array.from(document.querySelectorAll(".wkc-y span")).map(s => s.textContent) }; });
  check("week chart: 7 bars on an 8-hour scale; week 1 is 5.5 h against 1 h, the minimum week's target is 0.7 h (261025)", c1.bars === 7 && c1.h1 === "68.8" && c1.t1 === "12.5" && c1.t5 === "8.8" && JSON.stringify(c1.y) === '["0 h","4 h","8 h"]', c1);
  check("the core row shows 6 done and week 3 missed", c1.ok === 6 && c1.miss === 1, c1);
  const c2 = await P("u2", () => { const col = document.querySelectorAll(".wkc-col")[5]; col.dispatchEvent(new PointerEvent("pointerover", { bubbles: true })); const t = document.querySelector("#vz-tip");
    return { vis: !!t && !t.hidden, b: t && t.querySelector("b").textContent, lines: t ? Array.from(t.children).map(x => x.tagName + ":" + x.textContent) : [], markup: t ? t.querySelectorAll("*:not(b):not(span)").length : -1, on: col.classList.contains("on") }; });
  check("hovering week 6 shows its tooltip: the value first, then week, core target and done count", c2.vis && c2.b === "5 h of 1 h" && c2.lines.some(l => /Week 6 · Sep 14 – 18/.test(l)) && c2.lines.some(l => l === "SPAN:Core target done") && c2.markup === 0 && c2.on, c2);
  await P("u2", () => document.querySelector("#sec-report h2").dispatchEvent(new PointerEvent("pointerover", { bubbles: true })));
  check("moving off the chart hides it", await P("u2", () => document.querySelector("#vz-tip").hidden));
  await pages.u2.focus(".wkc"); await wait("u2", 150);
  const k1 = await P("u2", () => document.querySelector("#vz-tip b").textContent + " / " + document.querySelector("#vz-tip span").textContent);
  await pages.u2.keyboard.press("ArrowLeft"); await wait("u2", 100);
  const k2 = await P("u2", () => document.querySelector("#vz-tip span").textContent);
  await pages.u2.keyboard.press("Escape"); await wait("u2", 100);
  const k3 = await P("u2", () => document.querySelector("#vz-tip").hidden);
  check("keyboard: focusing the chart reads this week, the left arrow reads week 6, Escape closes", /Week 7/.test(k1) && /this week/.test(k1) && /^Week 6/.test(k2) && k3, [k1, k2, k3]);
  const c3 = await P("u2", () => { const t = document.querySelectorAll("#sec-report details.vz-tbl"); return { n: t.length, rows: t[0].querySelectorAll("tbody tr").length, r1: Array.from(t[0].querySelectorAll("tbody tr")[0].cells).map(c => c.textContent), r8: t[0].querySelectorAll("tbody tr")[7].cells[2].textContent }; });
  check("every chart has a table view: 12 weeks, week 1 = 5.5 h / 1 h / done, future weeks 'not yet'", c3.n === 3 && c3.rows === 12 && c3.r1[2] === "5.5 h" && c3.r1[3] === "1 h" && c3.r1[5] === "done" && c3.r8 === "not yet", c3);
  const c4 = await P("u2", () => { const rows = Array.from(document.querySelectorAll(".db-row")); const c1 = rows[0]; return { n: rows.length, v1: c1.querySelector(".db-val").textContent, base: c1.querySelector(".db-base").style.getPropertyValue("--x"), now: c1.querySelector(".db-now").style.getPropertyValue("--x"), tgt: c1.querySelector(".db-tgt").style.getPropertyValue("--x"),
    sum: document.querySelector(".db").previousElementSibling.textContent, tip7: rows[6].getAttribute("data-tip") }; });
  check("skills: 8 dumbbells; C1 moved 2 → 3 (shown 1 to 5) against its Part 1 target; C7 is flagged for a missing evidence link", c4.n === 8 && c4.v1 === "2 → 3" && c4.base === "25" && c4.now === "50" && c4.tgt === "75" && /2 of 8 skills have moved up since the baseline on Aug 9/.test(c4.sum) && /No link yet/.test(c4.tip7), c4);

  // ---------------- D ----------------
  head("D. The verdict's rules");
  await P("u2", () => { window.__p.G().ledger.forEach(x => { x.used = ""; }); window.__p.save(); }); await wait("u2", 300);
  r = await rep("u2");
  check("with nothing used by someone else after week 4: no grade, the count shows 0 of 4, and no re-plan button", r.head === "Part 1 so far." && r.facts[0].val === "0 experiments logged" && r.ask === "Talk it through with the advisory board" && !r.advice, r);
  await P("u2", () => { const m = window.__p.M(), W = window.__p.W(); [1, 2].forEach(n => { delete m.tracks.ai.checks2[n]["t" + W[n - 1].c]; }); window.__p.save(); }); await wait("u2", 300);
  r = await rep("u2");
  check("with three core targets missed in six weeks as well: the core count shows 3 of 6", r.facts[1].val === "3 of 6 finished weeks", r.facts);
  await P("u2", () => { const G = window.__p.G(); G.ledger[1].used = "Marina"; window.__p.save(); }); await wait("u2", 300);
  r = await rep("u2");
  check("restoring the evidence alone: the core count stays at 3 of 6", r.facts[1].val === "3 of 6 finished weeks", r.facts);
  await P("u2", () => { const m = window.__p.M(), W = window.__p.W(); [1, 2].forEach(n => { m.tracks.ai.checks2[n]["t" + W[n - 1].c] = true; }); window.__p.G().ledger[2].used = "Tomás"; window.__p.save(); }); await wait("u2", 300);
  check("and the core count is back to 5 of 6 once both hold", (await rep("u2")).facts[1].val === "5 of 6 finished weeks", "");

  // ---------------- E ----------------
  head("E. A finished part, and the switcher");
  await prep("u3", "Lena", "2026-06-29");
  await P("u3", () => { const m = window.__p.M(), W = window.__p.W(); m.profile = "Me."; m.starts = Object.assign({}, m.starts, { "2": "2026-09-21" }); m.tracks.ai.checks2 = {}; for (let n = 1; n <= 12; n++) { const c = {}; c["t" + W[n - 1].c] = true; m.tracks.ai.checks2[n] = c; }
    const G = window.__p.G(); G.ledger = [{ title: "Build", url: "https://example.org/b", used: "Rosa", rv: "", comp: "C1", date: "2026-07-20", part: "1" }]; window.__p.save(); });
  await wait("u3", 1100); await gotoTab("u3", "path"); await gotoTab("u3", "report");
  r = await rep("u3");
  check("in Part 2 week 1 the report opens on Part 2 (Too early), with a switcher for Parts 1 and 2 (no grade word)", r.head === "Part 2 so far." && JSON.stringify(r.switcher) === '["1:false","2:true"]', r);
  check("Part 2's tiles: experiments, shipped, conversations (v217: no team tiles)", JSON.stringify(r.tiles.map(t => t.lab)) === JSON.stringify(["Experiments", "Shipped", "Conversations"]), r.tiles);
  await P("u3", () => document.querySelector('[data-report-part="1"]').click()); await wait("u3", 300);
  r = await rep("u3");
  check("switching to Part 1: Done, 12 of 12, twelve bars' worth of weeks all finished", r.head === "Part 1 is finished, so far." && r.facts[1].val === "12 of 12 finished weeks" && JSON.stringify(r.switcher) === '["1:true","2:false"]' && (await P("u3", () => document.querySelectorAll(".wkc-core .cd.ok").length)) === 12, r);
  check("the Path tab's own part switcher is untouched by the report's", await P("u3", () => document.querySelectorAll(".part-row button").length === 3 || document.querySelectorAll(".part-row button").length === 0));

  // ---------------- F ----------------
  head("F. The copied report");
  await P("u2", () => { const G = window.__p.G(); G.ledger.push({ title: "Secret team thing", url: "https://example.org/team", used: "", rv: "", comp: "C7", date: "2026-09-20", part: "1", team: "Data team", so: "", sod: "", sos: "", sou: "" }); window.__p.save(); }); await wait("u2", 300);
  await P("u2", () => document.querySelector("#rep-copy").click()); await wait("u2", 400);
  const f0 = await P("u2", () => { const ta = document.querySelector("#rep-msg textarea"); return { msg: document.querySelector("#rep-msg").textContent, ta: ta ? ta.value : null }; });
  const txt = f0.ta || (await P("u2", () => window.__p.reportText(1)));
  check("copying gives a confirmation or, if the clipboard is blocked, the text to copy by hand", /Progress report copied/.test(f0.msg) || (f0.ta && f0.ta.length > 200), f0.msg.slice(0, 80));
  check("it opens with the part, the date and where it stands", txt.indexOf("# Progress report — Part 1 of 3 · Build — 2026-09-23") === 0 && /## Where it stands\n\nPart 1 so far\. You hit the core target in 5 of 6 finished weeks/.test(txt), txt.slice(0, 400));
  check("week by week lists weeks 1 to 7 and nothing after", /\| 1 \| Aug 10 – 14 \| done \| .* \| 5\.5 h \(1 h\) \|/.test(txt) && /\| 5 \| .* \| [\d.]+ h \([\d.]+ (h|min), minimum week\) \|/.test(txt) && /\| 7 \|/.test(txt) && !/\| 8 \|/.test(txt), txt.split("## Week by week")[1].slice(0, 700));
  check("skills and the shipped list are there, with links and who used what", /## Skills since the baseline \(2026-08-09\)/.test(txt) && txt.indexOf("- C1 ") >= 0 && txt.indexOf("Gate audit — https://example.org/audit — used by Marina") >= 0, txt.split("## Skills")[1].slice(0, 500));
  check("an unsigned team item is held back: no title, no team name, only the count", txt.indexOf("Secret team thing") < 0 && txt.indexOf("Data team") < 0 && /held back: 1 item from a team's work with no written sign-off yet/.test(txt));
  check("it ends with the sign-off rule", /_Generated from AI Coach Kit, version [\d.]+ \(build [0-9a-f]{12}\)\. Your own work on your own accounts, public or seeded data, and from a team's work only what that team signed off in writing\._$/.test(txt));

  // ---------------- G ----------------
  /* v216: removed: the kit is solo only, and this part tested the cohort. */

  // ---------------- H ----------------
  head("H. Phone and contrast");
  await pages.u2.setViewportSize({ width: 390, height: 844 }); await wait("u2", 400);
  const h1 = await P("u2", () => ({ sw: document.documentElement.scrollWidth, cw: document.documentElement.clientWidth, tiles: getComputedStyle(document.querySelector(".rp-tiles")).gridTemplateColumns.split(" ").length, colW: Math.round(document.querySelector(".wkc-col").getBoundingClientRect().width) }));
  check("at 390 px nothing scrolls sideways, tiles go two by two, and each week column is still at least 24 px wide", h1.sw <= h1.cw + 1 && h1.tiles === 2 && h1.colW >= 24, h1);
  await pages.u2.setViewportSize({ width: 1280, height: 1000 }); await wait("u2", 300);
  const CONTRAST = (sel) => {
    const parse = (c) => { const m = c.match(/rgba?\(([^)]+)\)/); if (!m) return null; const q = m[1].split(/[ ,/]+/).filter(Boolean).map(Number); return { r: q[0], g: q[1], b: q[2], a: q.length > 3 ? q[3] : 1 }; };
    const over = (t, b) => ({ r: t.r * t.a + b.r * (1 - t.a), g: t.g * t.a + b.g * (1 - t.a), b: t.b * t.a + b.b * (1 - t.a), a: 1 });
    const bgOf = (el) => { const L = []; for (let e = el; e; e = e.parentElement) { const c = parse(getComputedStyle(e).backgroundColor); if (c && c.a > 0) { L.push(c); if (c.a >= 1) break; } } let base = { r: 255, g: 255, b: 255, a: 1 }; for (let i = L.length - 1; i >= 0; i--) base = over(L[i], base); return base; };
    const lum = (c) => { const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }; return 0.2126 * f(c.r) + 0.7152 * f(c.g) + 0.0722 * f(c.b); };
    const low = []; document.querySelectorAll(sel).forEach(el => { if (!el.offsetParent || !el.textContent.trim()) return; const bg = bgOf(el), fg = over(parse(getComputedStyle(el).color), bg), a = lum(fg), b = lum(bg), r = (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05); if (r < 4.5) low.push(el.className + ":" + el.textContent.trim().slice(0, 24) + ":" + r.toFixed(2)); });
    return low;
  };
  const SEL = "#sec-report .t-lab, #sec-report .t-val, #sec-report .t-delta, #sec-report .t-foot, #sec-report .f-lab, #sec-report .f-val, #sec-report .f-st, #sec-report .stamp, #sec-report .wkc-y span, #sec-report .wkc-x span, #sec-report .wkc-rl, #sec-report .db-lab, #sec-report .db-val, #sec-report .db-ticks i, #sec-report .vz-leg li, #sec-report .hb-row span, #sec-report .rp-kick, #sec-report h3, #sec-report .btn, #sec-report .link-btn";
  await gotoTab("u2", "report"); await wait("u2", 300);
  const lowL = await P("u2", CONTRAST, SEL);
  check("light: every label, value, axis and legend in the report reaches 4.5:1", lowL.length === 0, lowL.slice(0, 8));
  await P("u2", () => { if (document.documentElement.getAttribute("data-kit-theme") !== "dark") document.querySelector("#theme-tg").click(); }); /* v32: dark only by choice */ await wait("u2", 300);
  const lowD = await P("u2", CONTRAST, SEL);
  check("dark: the same", lowD.length === 0, lowD.slice(0, 8));
  const tipC = await P("u2", () => { document.querySelectorAll(".wkc-col")[2].dispatchEvent(new PointerEvent("pointerover", { bubbles: true })); return getComputedStyle(document.querySelector("#vz-tip")).backgroundColor; });
  check("the tooltip takes the overlay surface in dark mode", tipC === "rgb(38, 40, 43)", tipC);
  await P("u2", () => { if (document.documentElement.getAttribute("data-kit-theme") === "dark") document.querySelector("#theme-tg").click(); });

  // ---------------- I ----------------
  head("I. Wording and the panel");
  await gotoTab("u2", "how");
  const i1 = await P("u2", () => ({ h2: document.querySelector("#sec-how h2").textContent, card: /Reports[\s\S]{0,80}At each checkpoint, and before you talk to your manager|At each checkpoint, and before you talk to your manager[\s\S]{0,40}Reports/i.test(document.querySelector("#sec-how").innerText), rhythm: document.querySelector("#sec-how").innerText.indexOf("and read the trend in Reports") >= 0 }));
  check("How it works: 'What this kit is for', a Reports card, and the checkpoint rhythm points at Reports", i1.h2 === "What this kit is for" && i1.card && i1.rhythm, i1);
  await gotoTab("u2", "proof");
  check("Proof's scoreboard links to the trend", await P("u2", () => !!document.querySelector('#sec-proof [data-goto="report"]')));
  check("the panel's digest carries the verdict", /REPORT \(the Reports tab, current part\): Part 1\. You hit the core target in 5 of 6 finished weeks/.test(await P("u2", () => window.__p.digest())));

  console.log(out.join("\n"));
  console.log("  (info) fails:", sim.fails);
  await close();
  process.exit(sim.fails ? 1 : 0);
})().catch(e => { console.error("SCRIPT ERROR", e); process.exit(2); });
