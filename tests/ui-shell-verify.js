/* Verification for v22: the UI/UX pass.
   A first visit (setup card), B the week at a glance + compact loop, C page headers,
   D the shell (mark, part header in the sidebar, phone top bar, tab reveal, no sideways scroll),
   E cohort avatars, F library lozenges + empty state, G contrast in both themes, H no literal colours. */
const fs = require("fs");
const { makeSim } = require("./simlib");

const ANCHOR = "initGuide();initDb();initUser();";
const HOOKS = 'window.__p={M:()=>M(),G:()=>S.growth.data,save:()=>{S.main.save();S.growth.save();renderAll();},curWeek:curWeek,proofScore:()=>proofScore(),weekStats:(n)=>weekStats(weekOf(n)),render:()=>renderAll()};';
const src = fs.readFileSync("reinvention-kit.html", "utf8");
if (src.split(ANCHOR).length !== 2) throw new Error("anchor");
fs.writeFileSync("reinvention-kit.v22v.html", src.replace(ANCHOR, HOOKS + ANCHOR));
const D = (y, m, d) => new Date(y, m - 1, d, 10, 0, 0).getTime();
const NOW = D(2026, 9, 23);

(async () => {
  const sim = await makeSim("reinvention-kit.v22v.html", "preview-v22.html", { u1: "New coach", u2: "Priya", u3: "Marco" });
  const { check, head, out, close, gotoTab, pages, ensurePage, setFakeNow, dbg } = sim;
  const P = (pid, fn, arg) => dbg(pid, fn, arg);
  const wait = (pid, ms) => pages[pid].waitForTimeout(ms || 300);
  async function prep(pid, name, start) {
    await ensurePage(pid, name, start); await setFakeNow(pid, NOW);
    await P(pid, (s) => { const m = window.__p.M(); if (m.startDate !== s) { m.startDate = s; window.__p.save(); } }, start);
    await wait(pid, 1100);
  }

  // ---------------- A. first visit ----------------
  head("A. First visit: the setup card");
  await prep("u1", "New coach", "2026-09-21");
  await P("u1", () => { ["rs2.wl1", "rs2.wl2", "rs2.welcome", "rs2.how"].forEach(k => localStorage.removeItem(k)); });
  await gotoTab("u1", "path"); await gotoTab("u1", "today");
  const a1 = await P("u1", () => { const t = document.querySelector("#sec-today"), w = t.querySelector(".welcome");
    return { w: !!w, first: [...t.children].slice(0, 2).map(x => x.className).join(), h3: w && w.querySelector("h3").textContent, steps: w ? w.querySelectorAll(".wl-steps>li").length : 0,
      prog: w && w.querySelector(".wl-prog").textContent, lead: t.querySelector(".eyebrow").textContent, h2: t.querySelector("h2").textContent, eyebrowInCard: w ? w.querySelectorAll(".eyebrow,h2").length : -1,
      howLine: /New to this page\?/.test(t.innerText), btnInHeader: !!t.querySelector(".today-h [data-ask-week]"), askWeek: t.querySelectorAll("[data-ask-week]").length }; });
  check("the setup card comes right after the title of Today (the public page puts the title first)", a1.w && a1.first === "today-h,welcome", a1);
  check("it is titled 'Welcome to the AI Coach Kit' with two steps and 0 of 2 done (no time step: the loop is fixed at one hour)", a1.h3 === "Welcome to the AI Coach Kit" && a1.steps === 2 && /0 of 2 done/.test(a1.prog), a1);
  check("the week header is still the first eyebrow and first h2 on Today", /^Part 1 of 3 · this week · Sep 21/.test(a1.lead) && a1.h2 === "Week 1: Baseline and asks" && a1.eyebrowInCard === 0, a1);
  check("the card replaces the 'New to this page?' line, and the plan button sits in the header only", !a1.howLine && a1.btnInHeader && a1.askWeek === 1, a1);

  const a2 = await P("u1", () => ({ c: window.__p.M().commitment, noPicker: document.querySelectorAll("[data-welcome-level]").length === 0,
    pressed: "true",
    prac: Array.from(document.querySelectorAll("#sec-today .loop-row")).map(r => r.querySelector(".lab").textContent + "=" + r.querySelector(".num").textContent)[0],
    time: document.querySelectorAll("#sec-today .sumstrip .tile")[1].innerText }));
  check("the welcome card has no time picker; the loop is one hour a week: Practise 30 min, 1 h total", a2.c === "light" && a2.noPicker && a2.prac === "Practise=0 min / 30 min" && /of 1 h/.test(a2.time), a2);

  await P("u1", () => { const i = document.querySelector("#wl-start"); i.value = "2026-09-28"; i.dispatchEvent(new Event("change", { bubbles: true })); }); await wait("u1", 400);
  const a3 = await P("u1", () => ({ sd: window.__p.M().startDate, when: document.querySelector("#when").innerText, done1: document.querySelector(".wl-steps>li:nth-child(1)").classList.contains("done"), prog: document.querySelector(".wl-prog").textContent }));
  check("picking a start date in the card moves week 1 and ticks step 1 (1 of 2 done)", a3.sd === "2026-09-28" && /Part 1 of 3 · Week (0 of 12\s+Sep 21 – 25|1 of 12\s+Sep 28)/.test(a3.when) && a3.done1 && /1 of 2 done/.test(a3.prog), a3);
  await P("u1", () => { const i = document.querySelector("#wl-start"); i.value = "2026-09-21"; i.dispatchEvent(new Event("change", { bubbles: true })); }); await wait("u1", 400);

  const a4 = await P("u1", () => { document.querySelector("[data-profile-open]").click(); const k = document.querySelector("details.knows");
    return { open: k.open, focus: document.activeElement && document.activeElement.id, flag: !document.querySelector("#knows-flag").hidden, flagTxt: document.querySelector("#knows-flag").textContent }; });
  check("'Write your profile' opens the panel's profile box and focuses it; the box is flagged Not filled in", a4.open && a4.focus === "g-profile" && a4.flag && a4.flagTxt === "Not filled in", a4);
  await P("u1", () => { const g = document.querySelector("#g-profile"); g.value = "Me: agile coach, ten years. Goal: AI-native engineering enablement."; g.dispatchEvent(new Event("input", { bubbles: true })); g.dispatchEvent(new Event("change", { bubbles: true })); });
  await wait("u1", 300);
  const a5 = await P("u1", () => ({ p: window.__p.M().profile.slice(0, 3), card: !!document.querySelector("#sec-today .welcome"), rem: !!document.querySelector("#sec-today .tpl-note"), flag: document.querySelector("#knows-flag").hidden }));
  check("once the profile is written, the card and the flag go away", a5.p === "Me:" && !a5.card && !a5.rem && a5.flag === true, a5);

  await P("u1", () => { window.__p.M().profile = "Fill this in before you ask the panel anything."; window.__p.save(); }); await wait("u1", 300);
  await P("u1", () => document.querySelector("[data-welcome-hide]").click()); await wait("u1", 300);
  const a6 = await P("u1", () => { const t = document.querySelector("#sec-today"), cp = t.querySelector(".tpl-note");
    return { card: !!t.querySelector(".welcome"), cp: !!cp, btn: !!(cp && cp.querySelector("[data-profile-open]")), ls: localStorage.getItem("rs2.welcome"), how: /New to this page\?/.test(t.innerText) }; });
  check("hiding the card leaves a one-line reminder about the profile (with its button), (v75: the How it works line is gone from Today)", !a6.card && a6.cp && a6.btn && a6.ls === "1", a6);

  // ---------------- B. week at a glance ----------------
  head("B. The week at a glance, and the compact loop");
  await prep("u2", "Priya", "2026-09-07");
  await P("u2", () => { const m = window.__p.M(); m.commitment = "light"; m.tracks.ai.hours = { 3: { practice: 1.5 } }; window.__p.save(); try { localStorage.setItem("rs2.how", "1"); } catch (e) {} });
  await wait("u2", 1100); await gotoTab("u2", "path"); await gotoTab("u2", "today");
  const b1 = await P("u2", () => ({ labs: Array.from(document.querySelectorAll("#sec-today .sumstrip .t-lab")).map(x => x.textContent), wc: (document.querySelector('.sumstrip [data-wpc="3"]') || {}).textContent,
    time: document.querySelectorAll("#sec-today .sumstrip .tile")[1].innerText, counts: document.querySelectorAll("#sec-today details.more dl.counts dt").length }));
  check("four tiles: Done this week, Time logged, Recall, Experiments", JSON.stringify(b1.labs) === JSON.stringify(["Done this week", "Time logged", "Recall", "Experiments"]), b1.labs);
  check("time logged reads 1.5 h of 1 h (one hour a week); core starts as 'Core to do'", /1\.5 h\s*of 1 h/.test(b1.time) && b1.wc === "Core to do", b1);
  check("'What counts in each block' lists all five blocks", b1.counts === 5, b1.counts);
  await P("u2", () => { const i = document.querySelector("#sec-today .core-tag").closest("li").querySelector("input"); i.click(); }); await wait("u2", 300);
  const b2 = await P("u2", () => ({ wc: document.querySelector('.sumstrip [data-wpc="3"]').textContent, cls: document.querySelector('.sumstrip [data-wpc="3"]').className,
    strip: document.querySelector('.sumstrip [data-wp="3"]').textContent, block: document.querySelector('.block .wk-p[data-wp="3"]').textContent,
    w: document.querySelector('[data-wpm="3"]').style.getPropertyValue("--w"), pct: window.__p.weekStats(3).pct }));
  check("ticking the core target updates the strip live: Core done, the same count as Done means, the meter moves", b2.wc === "Core done" && /\bok\b/.test(b2.cls) && b2.strip === b2.block && String(b2.pct) === String(b2.w).trim() && b2.pct > 0, b2);
  await P("u2", () => document.querySelector('#sec-today [data-hr="3:feedback:0.5"]').click()); await wait("u2", 300);
  const b3 = await P("u2", () => ({ h: window.__p.M().tracks.ai.hours[3].feedback, time: document.querySelectorAll("#sec-today .sumstrip .tile")[1].innerText, lab: document.querySelector('#sec-today [data-hr="3:feedback:0.5"]').getAttribute("aria-label") }));
  check("+30m on Feedback logs half an hour and the tile shows 2 h", b3.h === 0.5 && /2 h\s*of 1 h/.test(b3.time) && b3.lab === "Add 30 minutes of feedback", b3);
  const b4 = await P("u2", () => { const r = document.querySelector("#sec-today .loop-row"); return r.getBoundingClientRect().height; });
  check("a loop row is compact (under 90 px tall, was about 140)", b4 < 90, b4);

  // ---------------- C. page headers ----------------
  head("C. Page headers: breadcrumbs, then a headline");
  // The groups of the public menu (apps/kit/build.js). How it works is in the footer, so it has no group.
  const expect = { path: ["Prepare", "Path"], library: ["Prepare", "Learn"], skills: ["Prepare", "Skills"], change: ["Daily", "Change"], field: ["Make the move", "Field"], proof: ["Make the move", "Experiments"], recall: ["Daily", "Recall"], news: ["Prepare", "News"], how: ["How it works"] };
  for (const t of Object.keys(expect)) {
    await gotoTab("u2", t);
    const c = await P("u2", (t) => { const h = document.querySelector("#sec-" + t + " .sec-h"); return h ? { cr: Array.from(h.querySelectorAll(".crumbs span")).map(x => x.textContent), h2: (h.querySelector("h2") || {}).textContent, eyebrow: !!h.querySelector(".eyebrow") } : null; }, t);
    check(t + ": crumbs " + expect[t].join(" / ") + ", a headline and no generic eyebrow", !!c && JSON.stringify(c.cr) === JSON.stringify(expect[t]) && !!c.h2 && !c.eyebrow, c);
  }
  await gotoTab("u2", "news");
  check("News is headed 'New items'", (await P("u2", () => document.querySelector("#sec-news .sec-h h2").textContent)) === "New items");
  await gotoTab("u2", "proof");
  const c2 = await P("u2", () => ({ add: !!document.querySelector("#sec-proof #exp-add"), tried: !!document.querySelector("#sec-proof #exp-tried"), ask: !!document.querySelector('#sec-proof [data-ask="proof"]') }));
  check("Experiments: the add form and the advisory board button are on the page", c2.add && c2.tried && c2.ask, c2);
  await gotoTab("u2", "path");
  const c3 = await P("u2", () => { const b = document.querySelector('.part-row [aria-pressed="true"]'); const cs = getComputedStyle(b, "::after"); return { part: b.dataset.viewPart, bar: cs.backgroundColor, bg: getComputedStyle(b).backgroundColor }; });
  check("Path's part switcher is a tab row: the selected part has an underline and no filled pill", c3.part === "1" && c3.bar !== "rgba(0, 0, 0, 0)" && c3.bg === "rgba(0, 0, 0, 0)", c3);

  // ---------------- D. shell ----------------
  head("D. The shell: mark, part header, phone top bar");
  const d1 = await P("u2", () => ({ mark: !!document.querySelector(".brand .mark svg"), tag: document.querySelector(".brand .tagline").textContent, ns: document.querySelector("#nav-space").innerText,
    sideBg: getComputedStyle(document.querySelector("#sidenav")).backgroundColor, sideH: document.querySelector("#sidenav").getBoundingClientRect().height, vh: innerHeight, topH: document.querySelector(".top").getBoundingClientRect().height }));
  check("the top bar carries the kit's own mark and the three-part tagline, and is 56 px tall", d1.mark && d1.tag.indexOf("in three parts: Build, Specialise, Lead") >= 0 && Math.round(d1.topH) <= 57, d1);
  check("the sidebar opens with the current part: 'Part 1 · Build', 'Week 3 of 12'", /Part 1 · Build/.test(d1.ns) && /Week 3 of 12/.test(d1.ns), d1.ns);
  check("the sidebar is a flush surface running the height of the window", d1.sideBg !== "rgba(0, 0, 0, 0)" && Math.abs(d1.sideH - (d1.vh - d1.topH)) < 4, d1);
  await gotoTab("u2", "today");
  await P("u2", () => document.querySelector("#nav-space").click()); await wait("u2", 300);
  check("clicking the part header opens that part on Path", await P("u2", () => document.querySelector("#sec-path").hidden === false && document.querySelector('.part-row [aria-pressed="true"]').dataset.viewPart === "1"));

  await pages.u2.setViewportSize({ width: 390, height: 844 }); await wait("u2", 400);
  const d2 = await P("u2", () => ({ pos: getComputedStyle(document.querySelector(".top")).position, head: getComputedStyle(document.documentElement).getPropertyValue("--head-h").trim(), tabTop: getComputedStyle(document.querySelector(".tabbar")).top }));
  check("on a phone the top bar scrolls away and the tab bar sticks to the top", d2.pos === "relative" && d2.head === "0px" && d2.tabTop === "0px", d2);
  const wide = [];
  for (const t of ["today", "path", "library", "skills", "field", "proof", "change", "recall", "news", "how", "guide"]) {
    await P("u2", (t) => { const b = document.querySelector('.tabbar [data-tab="' + t + '"]'); if (b) b.click(); }, t); await wait("u2", 250);
    const r = await P("u2", () => ({ sw: document.documentElement.scrollWidth, cw: document.documentElement.clientWidth }));
    if (r.sw > r.cw + 1) wide.push(t + ":" + r.sw);
  }
  check("no tab scrolls sideways at 390 px", wide.length === 0, wide);
  await P("u2", () => document.querySelector('.tabbar [data-tab="today"]').click()); await wait("u2", 250);
  await P("u2", () => { const b = Array.from(document.querySelectorAll('#sec-today [data-goto="proof"]'))[0]; if (b) b.click(); }); await wait("u2", 300);
  const d3 = await P("u2", () => { const b = document.querySelector('.tabbar .tab[aria-selected="true"]'), r = b.getBoundingClientRect(); return { tab: b.dataset.tab, l: Math.round(r.left), r: Math.round(r.right), w: innerWidth }; });
  check("jumping to a tab from the page scrolls it into view in the tab bar", d3.tab === "proof" && d3.l >= 0 && d3.r <= d3.w, d3);
  await pages.u2.setViewportSize({ width: 1280, height: 1000 }); await wait("u2", 300);

  /* v216: removed: the kit is solo only, and this part tested the cohort. */

  // ---------------- F. library ----------------
  head("F. Library: tier lozenges and an empty state");
  await gotoTab("u2", "library");
  const f1 = await P("u2", () => ({ loz: (document.querySelector('.card[data-card="BLD-16"] .card-h .stamp') || {}).textContent, cls: (document.querySelector('.card[data-card="BLD-16"] .card-h .stamp') || {}).className }));
  check("an essential item wears a blue Essential lozenge", f1.loz === "Essential" && /\binfo\b/.test(f1.cls), f1);
  await P("u2", () => { const q = document.querySelector("#q"); q.value = "zzqqxx nothing"; q.dispatchEvent(new Event("input", { bubbles: true })); }); await wait("u2", 300);
  check("a search with no match shows an empty state, not a bare line", await P("u2", () => { const e = document.querySelector("#cards .empty"); return !!e && /Nothing matches\./.test(e.innerText) && !!e.querySelector("svg"); }));
  await P("u2", () => { const q = document.querySelector("#q"); q.value = ""; q.dispatchEvent(new Event("input", { bubbles: true })); });

  // ---------------- G. contrast ----------------
  head("G. Contrast in both themes");
  const CONTRAST = () => {
    const parse = (c) => { const m = c.match(/rgba?\(([^)]+)\)/); if (!m) return null; const p = m[1].split(/[ ,/]+/).filter(Boolean).map(Number); return { r: p[0], g: p[1], b: p[2], a: p.length > 3 ? p[3] : 1 }; };
    const over = (top, bot) => ({ r: top.r * top.a + bot.r * (1 - top.a), g: top.g * top.a + bot.g * (1 - top.a), b: top.b * top.a + bot.b * (1 - top.a), a: 1 });
    const bgOf = (el) => { const layers = []; for (let e = el; e; e = e.parentElement) { const c = parse(getComputedStyle(e).backgroundColor); if (c && c.a > 0) { layers.push(c); if (c.a >= 1) break; } } let base = { r: 255, g: 255, b: 255, a: 1 }; for (let i = layers.length - 1; i >= 0; i--) base = over(layers[i], base); return base; };
    const lum = (c) => { const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }; return 0.2126 * f(c.r) + 0.7152 * f(c.g) + 0.0722 * f(c.b); };
    const ratio = (el) => { const fg = parse(getComputedStyle(el).color), bg = bgOf(el), f = over(fg, bg), a = lum(f), b = lum(bg); return Math.round(((Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05)) * 100) / 100; };
    const host = document.createElement("div"); host.className = "block"; host.innerHTML = '<span class="stamp ok">Ok</span><span class="stamp warn">Warn</span><span class="stamp info">Info</span><span class="stamp new">New</span><span class="stamp">Plain</span><button class="btn">Primary</button><div class="lvl-row"><button aria-pressed="true">On</button></div><span class="av" style="--av:var(--av-4)">AB</span><span class="av" style="--av:var(--av-2)">CD</span>';
    document.querySelector("main").prepend(host);
    const res = {};
    host.querySelectorAll(".stamp,.btn,.lvl-row button,.av").forEach((el, i) => { res[(el.className || "pressed") + "#" + i] = ratio(el); });
    [".brand .tagline", ".brand h1", "#nav-space small", ".crumbs span", ".sidenav .tab[aria-selected=true]"].forEach(s => { const el = document.querySelector(s); if (el) res[s] = ratio(el); });
    host.remove();
    return res;
  };
  await gotoTab("u2", "proof");
  const g1 = await P("u2", CONTRAST);
  const low1 = Object.keys(g1).filter(k => g1[k] < 4.5);
  check("light: lozenges, buttons, avatars, tagline, crumbs and the selected nav item all reach 4.5:1", low1.length === 0, g1);
  await P("u2", () => { if (document.documentElement.getAttribute("data-kit-theme") !== "dark") document.querySelector("#theme-tg").click(); }); /* v32: dark only by choice */ await wait("u2", 300);
  const g2 = await P("u2", CONTRAST);
  const low2 = Object.keys(g2).filter(k => g2[k] < 4.5);
  check("dark: the same set reaches 4.5:1 (primary buttons now use dark text on the lighter blue)", low2.length === 0, g2);
  await P("u2", () => { if (document.documentElement.getAttribute("data-kit-theme") === "dark") document.querySelector("#theme-tg").click(); });

  // ---------------- H. literal colours ----------------
  head("H. Colours come from tokens");
  const css = src.slice(src.indexOf("<style>\n/* ====="), src.indexOf("</style>", src.indexOf("<style>\n/* =====")));
  const rules = css.replace(/(html)?:root(\[data-(kit-)?theme="(dark|light)"\])?\{[^}]*\}/g, "").replace(/@media \(prefers-color-scheme:dark\)\{\s*:root:not\(\[data-theme="light"\]\)\{[^}]*\}\s*\}/g, "");
  const lits = (rules.match(/#[0-9A-Fa-f]{3,8}\b/g) || []).filter(x => x !== "#000");
  check("outside the token blocks the only literal is #000 inside the tab bar's fade mask", lits.length === 0, lits);
  check("the kit no longer paints literal white text on bold fills", css.indexOf("color:#fff") < 0);

  console.log(out.join("\n"));
  console.log("  (info) fails:", sim.fails);
  await close();
  process.exit(sim.fails ? 1 : 0);
})().catch(e => { console.error("SCRIPT ERROR", e); process.exit(2); });
