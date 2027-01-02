// A part of smoke.js: what only happens around an open project. A test of the project alone passes, and the visitor meets the fault.
// Print, the first words on a slow connection, a wrong address, and what a person saved in this browser.
const fs = require("fs");
const path = require("path");

const pages = (pdf) => (pdf.toString("latin1").match(/\/Type\s*\/Page\b(?!s)/g) || []).length;

module.exports = async function around(browser, origin, root, ok, list) {
  const fresh = async (options = {}) => {
    const context = await browser.newContext({ viewport: { width: 1280, height: 720 }, serviceWorkers: "block", reducedMotion: "reduce", ...options });
    await context.route((u) => u.origin !== origin && u.protocol.startsWith("http"), (r) => r.abort());
    const page = await context.newPage(), errors = [];
    page.on("pageerror", (e) => errors.push(e.message));
    page.setDefaultTimeout(8000);
    return { context, page, errors };
  };
  const shown = (page) => page.waitForSelector("#frames iframe:not(.coming):not([hidden])");

  // An open project is whole on paper: as many pages as when it stands alone, give or take the last one.
  for (const [id, least] of [["ai-signals", 4], ["survival-kit--plan", 2]]) {
    const { context, page, errors } = await fresh();
    await page.goto(`${origin}/#${id}`); await shown(page); await page.waitForTimeout(400);
    const n = pages(await page.pdf({ format: "A4" })), bar = await page.evaluate(() => { const f = document.querySelector("#frames iframe:not([hidden])"); return f.style.height; });
    ok(`${id}: an open project prints whole, and the screen is as before`, n >= least && bar === "" && !errors.length, { n, bar, errors });
    await context.close();
  }

  // Print rules and folded parts make a page longer than it is on the screen. So the open project is compared with the project alone.
  // Alone, a card never breaks over two pages, and that leaves white space. So the open project can have up to a third fewer pages.
  for (const [id, at] of [["survival-kit", ""], ["survival-kit--escenarios", "#escenarios"], ["job-funnel", ""]]) {
    const { context, page, errors } = await fresh(), plain = id.split("--")[0];
    await page.goto(`${origin}/projects/${plain}/${at}`); await page.waitForTimeout(1200);
    const alone = pages(await page.pdf({ format: "A4" }));
    await page.goto(`${origin}/#${id}`); await shown(page); await page.waitForTimeout(1200);
    const inside = pages(await page.pdf({ format: "A4" }));
    ok(`${id}: it prints as many pages as alone`, alone > 1 && inside >= Math.floor(alone * 0.7) && inside <= alone + 1 && !errors.length, { alone, inside, errors });
    await context.close();
  }

  // The project shows at its first words, also when the rest of a large page is still on the way.
  {
    const { context, page } = await fresh();
    await page.goto(`${origin}/`);
    const wire = await context.newCDPSession(page);
    await wire.send("Network.emulateNetworkConditions", { offline: false, latency: 50, downloadThroughput: 900000, uploadThroughput: 900000 });
    await page.evaluate(() => { location.hash = "survival-kit"; });
    const from = Date.now(); await shown(page);
    const took = Date.now() - from;
    ok("a project shows at its first words, before its last file", took < 1500, took);
    await context.close();
  }

  // An address that does not exist has a page with the way to each project, in the language of the person.
  const lost = path.join(root, "404.html"), text = fs.existsSync(lost) ? fs.readFileSync(lost, "utf8") : "";
  ok("a wrong address has a page that names each project, in both languages", list.every((p) => text.includes(`#${p.id}"`) && text.includes(p.name)) && /lang="es/.test(text) && /noindex/.test(text), text.length);
  {
    const { context, page } = await fresh({ locale: "es-AR" });
    await page.goto(`${origin}/404.html`);
    ok("a wrong address speaks the language of the person, and only that one", await page.locator("h1").allTextContents().then((t) => t.join()) === "Esta página no está", await page.locator("h1").allTextContents());
    await page.goto(`${origin}/#museos`);
    await page.goto(`${origin}/#projects--museos`);
    ok("the short name of a project finds its slide too", await page.waitForFunction(() => /Museos/.test(document.querySelector(".names [aria-current]")?.textContent || "")).then(() => true, () => false), page.url());
    ok("the short name of a project opens it after the # too", await page.waitForFunction(() => document.querySelector("#frames iframe:not([hidden])")?.src.includes("noche-de-los-museos")).then(() => true, () => false), page.url());
    await context.close();
  }

  // What a person saved can go, one project at a time, after a question. The review key and the language stay, and so does every other project.
  {
    const { context, page, errors } = await fresh();
    await page.addInitScript(() => { if (sessionStorage.seeded) return; sessionStorage.seeded = 1; const s = { "survival-kit/plan-test": "{\"a\":1}", "survival-kit/portfolio-reviews": "{\"k\":1}", "noche-de-los-museos/ndlm2026-saved": "[1]", "portfolio/before/survival-kit": "{}", "portfolio/lang": "en" }; for (const [k, v] of Object.entries(s)) localStorage.setItem(k, v); });
    await page.goto(`${origin}/#your-data`);
    const row = page.locator("#kept li", { hasText: "Survival Kit" }), press = row.locator("button"), there = await row.count() === 1;
    ok("the page on the data lists the projects that keep something here", there && await page.locator("#kept li").count() === 2, await page.locator("#kept").allTextContents());
    if (there) {
      await press.dblclick();
      const twice = await page.evaluate(() => localStorage.getItem("survival-kit/plan-test"));
      ok("two quick taps do not delete", twice, twice);
      await page.waitForTimeout(600);
      const asked = await press.textContent(), still = await page.evaluate(() => localStorage.getItem("survival-kit/plan-test"));
      await press.click(); await page.waitForTimeout(150);
      const left = await page.evaluate(() => Object.keys(localStorage).sort().join());
      ok("the first press asks, and the second one deletes only that project", /back/.test(asked) && still && left === "noche-de-los-museos/ndlm2026-saved,portfolio/lang,portfolio/seen,survival-kit/portfolio-reviews" && !errors.length, { asked, left, errors });
      ok("the list is shorter, says so, and the focus stays in it", await page.locator("#kept li").count() === 1 && /Survival Kit/.test(await page.locator("#told").textContent()) && await page.evaluate(() => Boolean(document.activeElement.closest("#kept"))), await page.locator("#told").textContent());
    }
    await context.close();
  }
};
