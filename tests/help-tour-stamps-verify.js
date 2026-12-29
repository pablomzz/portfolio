// v51: info buttons, tooltips, tour, stamps, quests, nudges, celebration, cohort stamps, both languages.
const { makeSim } = require("./simlib"); require("fs");
let bad = 0; const ok = (c, m) => { console.log((c ? "  ok " : "  FAIL ") + m); if (!c) bad++; };
(async () => {
  const counts = {};
  for (const lang of ["en"]) { // v60: English only
    const sim = await makeSim("reinvention-kit.html", "preview-v51" + lang + ".html", { a: "Nora" });
    await sim.ensurePage("a", "Nora", "2026-10-05"); const pg = sim.pages.a; await pg.setViewportSize({ width: 1280, height: 1000 });
    const P = (fn, arg) => sim.dbg("a", fn, arg), w = ms => pg.waitForTimeout(ms || 400);
    await P(l => { localStorage.setItem("rs2.lang", l); localStorage.setItem("rs2.welcome", "1"); localStorage.setItem("rs2.wl1", "1"); localStorage.setItem("rs2.wl2", "1"); }, lang);
    await sim.setFakeNow("a", new Date(2026, 9, 14, 12).getTime()); await w(2500);
    // tour appears once after the welcome card is done
    const tour = await P(() => { const t = document.querySelector("#tour"); return t && !t.hidden ? t.textContent : ""; });
    ok(/1/.test(tour) && tour.length > 40, lang + " tour shows on first visit");
    for (let i = 0; i < 8; i++) await P(() => { const t = document.querySelector("#tour"), b = t && !t.hidden && t.querySelector("[data-tour-next]"); if (b) b.click(); }); // v216: five steps now
    ok(await P(() => { const t = document.querySelector("#tour"); return t.hidden && localStorage.getItem("rs2.tour") === "1"; }), lang + " tour finishes and is remembered");
    // info buttons on each tab
    counts[lang] = {};
    for (const t of ["today", "path", "library", "skills", "field", "proof", "report", "change", "recall", "news", "how", "notes"]) {
      await P(t => document.querySelector('[data-tab="' + t + '"]').click(), t); await w(t === "cohort" ? 900 : (t === "news" ? 1200 : 450));
      if (t === "cohort") { await P(() => { const c = document.querySelector("#coh-on"); if (c && !c.checked) c.click(); }); await w(900); }
      counts[lang][t] = await P(t => document.querySelectorAll("#sec-" + t + " .ib").length, t);
    }
    ok(counts[lang].how === 0, lang + " no info buttons on How it works");
    ok(["today", "path", "skills", "field", "proof", "report", "change", "recall"].every(t => counts[lang][t] >= (t === "change" || t === "proof" ? 1 : 2)), /* v143: Change opens on the three-question flow, which has one heading. v160: Experiments has one info button */ lang + " info buttons on every main tab " + JSON.stringify(counts[lang]));
    ok(await P(() => [...document.querySelectorAll(".tab[data-tab]")].filter(b => b.title && b.title.length > 30).length >= 12), lang + " tab tooltips");
    // popover opens on click and closes on Escape
    await P(() => document.querySelector('[data-tab="today"]').click()); await w();
    const pop = await P(() => { const b = document.querySelector("#sec-today .ib"); b.click(); const p = document.querySelector("#ib-pop"); return { vis: !p.hidden, txt: p.textContent, exp: b.getAttribute("aria-expanded") }; });
    ok(pop.vis && pop.txt.length > 20 && pop.exp === "true", lang + " popover opens: " + pop.txt.slice(0, 50));
    await pg.keyboard.press("Escape"); await w(150);
    ok(await P(() => document.querySelector("#ib-pop").hidden), lang + " popover closes on Escape");
    const inSummary = await P(() => { const s = [...document.querySelectorAll("summary")].find(x => x.querySelector(".ib")); if (!s) return "none"; const d = s.parentElement, was = d.open; s.querySelector(".ib").click(); return d.open === was; });
    ok(inSummary === true || inSummary === "none", lang + " info button inside a summary does not toggle it");
    // stamps and quest
    const st = await P(() => ({ n: document.querySelectorAll("#sec-today .stp").length, on: document.querySelectorAll("#sec-today .stp.on").length, q: !!document.querySelector("[data-quest]") }));
    ok(st.n === 12 && st.on === 0 && st.q, lang + " 12 stamps, none earned, quest open");
    await P(() => document.querySelector("[data-quest]").click()); await w(300);
    ok(await P(() => document.querySelector("#play-toast.show") && !!document.querySelector("[data-quest-undo]")), lang + " quest done shows a toast");
    // earn a stamp by ticking a line: toast, then shown as earned
    await w(4200);
    await P(() => { const c = document.querySelector('#sec-today .checks input[type=checkbox]'); c.click(); }); await w(1600);
    const earned = await P(() => ({ toast: (document.querySelector("#play-toast") || {}).textContent || "", seen: JSON.parse(localStorage.getItem("rs2.main")).play.seen }));
    ok(earned.seen.indexOf("tick") >= 0 && earned.toast.length > 5, lang + " first tick earns a stamp: " + earned.toast);
    await P(() => document.querySelector('[data-tab="today"]').click()); await w();
    ok(await P(() => document.querySelectorAll("#sec-today .stp.on").length >= 1), lang + " earned stamp lights up");
    ok(await P(() => /1/.test(document.querySelector(".showup").textContent)), lang + " weeks shown up counts the week");
    // settings: stamps toggle and tour again
    await P(() => document.querySelector("#set-tg").click()); await w(200);
    ok(await P(() => !document.querySelector("#stamps-on") && !!document.querySelector("[data-tour=again]")), lang + " settings has the tour, and no cohort stamps switch (v216)");
    await P(() => document.querySelector("[data-tour=again]").click()); await w(200);
    ok(await P(() => !document.querySelector("#tour").hidden), lang + " tour starts again from settings");
    await P(() => document.querySelector("#tour [data-tour-skip]").click());
    // v216: the cohort card stamps checks were removed (solo only)
    await P(() => { const d = document.querySelector("[data-demo-off]"); if (d) d.click(); }); await w(400); // v58: nothing is written while demo mode is on
    await pg.screenshot({ path: "v51-" + lang + ".png", fullPage: false });
    const errs = sim.out.filter(l => /PAGEERROR|CONSOLE/.test(l)); ok(errs.length === 0, lang + " no page errors " + errs.slice(0, 3).join(" | "));
    await sim.close();
  }
  { // v52: three reviewers; from v141 the old four-row list is read as saved (the v52 migration is gone)
    const sim = await makeSim("reinvention-kit.html", "preview-v52.html", { a: "Nora" });
    await sim.ensurePage("a", "Nora", "2026-10-05"); const P = (fn, arg) => sim.dbg("a", fn, arg), pg = sim.pages.a;
    // 261226: the clock stays in week 2 of this plan. After its twelve weeks, Today no longer counts the reviewers.
    await sim.setFakeNow("a", new Date(2026, 9, 14, 12).getTime()); await pg.waitForTimeout(1500);
    const txt = await P(() => document.querySelector("#sec-today").textContent);
    ok(/Reviewers named: 0 of 3/.test(txt), "v52 Today counts three reviewers");
    const old = r => ({ reviewers: [{ role: "Staff engineer", name: "" }, { role: "Engineering leader", name: "" }, { role: "Coach peer", name: r }, { role: "Builder peer", name: "" }] });
    sim.priv.a = sim.priv.a || {}; sim.priv.a["data/users/me/growth"] = old("");
    await P(g => { localStorage.setItem("rs2.growth", JSON.stringify(g)); }, old("")); await sim.reloadKeep(pg); await pg.waitForTimeout(1500);
    const rv1 = await P(() => (document.querySelector("#sec-today").textContent.match(/Reviewers named[^.]*/) || [""])[0]);
    ok(/0 of 4/.test(rv1), "v141 an empty old Coach peer row stays: four rows, none named (page says: " + rv1 + ")");
    sim.priv.a["data/users/me/growth"] = old("Ana");
    await P(g => { localStorage.setItem("rs2.growth", JSON.stringify(g)); }, old("Ana")); await sim.reloadKeep(pg); await pg.waitForTimeout(1500);
    ok(/1 of 4/.test(await P(() => document.querySelector("#sec-today").textContent)), "v141 a filled Coach peer row is kept as saved");
    // v53: role pool, swap, past reviewers, mix hint
    await P(() => document.querySelector('[data-tab="field"]').click()); await pg.waitForTimeout(500);
    const f1 = await P(() => ({ opts: document.querySelectorAll("#rv-roles option").length, list: !!document.querySelector('[data-le="growth|reviewers|0|role"][list="rv-roles"]'), mix: (document.querySelector(".rv-mix") || {}).textContent || "" }));
    ok(f1.opts === 10 && f1.list && /Part 1 leans on people who read code/.test(f1.mix), "v53 role pool of ten, part hint shown");
    await P(() => { const i = document.querySelector('[data-le="growth|reviewers|1|name"]'); i.value = "Ana"; i.dispatchEvent(new Event("input", { bubbles: true })); i.dispatchEvent(new Event("change", { bubbles: true })); }); await pg.waitForTimeout(400);
    await P(() => document.querySelector('[data-tab="field"]').click()); await pg.waitForTimeout(400);
    await P(() => document.querySelector("[data-rv-swap]").click()); await pg.waitForTimeout(500);
    const f2 = await P(() => ({ g: JSON.parse(localStorage.getItem("rs2.growth")), past: (document.querySelector(".rv-past") || {}).textContent || "", foc: document.activeElement && document.activeElement.dataset.le }));
    ok(f2.g.revPast.length === 1 && f2.g.revPast[0].name === "Ana" && f2.g.reviewers[1].name === "" && /Ana/.test(f2.past) && f2.foc === "growth|reviewers|1|name", "v53 swap keeps Ana in past reviewers and empties the row");
    // v55: Under the hood
    await P(() => document.querySelector('[data-tab="notes"]').click()); await pg.waitForTimeout(500);
    const n1 = await P(() => ({ n: document.querySelectorAll("#sec-notes .rel li").length, first: (document.querySelector("#sec-notes .rel li") || {}).textContent || "", side: !!document.querySelector('#kit-foot [data-goto="notes"]') /* the public page opens it from the footer, not from the menu */ }));
    ok(await P(() => !document.querySelector("#sec-notes .tok")), "v59 token total block is no longer on Version history (removed in v116)");
    ok(n1.n >= 45 && /Version \d+/.test(n1.first) && n1.side, "v55 Under the hood lists every version, newest first");
    ok(await P(() => !document.querySelector("[data-listen],.ls-btn")), "v70 no Listen buttons anywhere");
    await sim.close();
  }
  if (counts.es) for (const t in counts.en) ok(counts.en[t] === counts.es[t], "same info buttons in both languages on " + t + " (" + counts.en[t] + "/" + counts.es[t] + ")");
  console.log(bad ? "FAILED " + bad : "ALL OK"); process.exit(bad ? 1 : 0);
})();
