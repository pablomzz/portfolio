// node apps/one-page/smoke.js [folder for screenshots]
// Builds the one page with the made-up jobs, serves it on this computer and uses it in Chromium: the eight steps, each
// job view in the kit's menu, the links between plans and roles, the first 90 days, dark mode, phone widths and the
// contrast of the text. It blocks requests to other sites, so it needs no network.
const fs = require("fs");
const http = require("http");
const os = require("os");
const path = require("path");
const { chromium } = require("playwright");
const { build } = require("./build.js");

const TYPES = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".json": "application/json", ".woff2": "font/woff2", ".ttf": "font/ttf" };
const OWNER = { "jf-profile": JSON.stringify({ v: 1, kind: "original" }), "rs2.goal": "ai" };

function serve(dir) {
  const server = http.createServer((req, res) => {
    const file = path.join(dir, path.normalize(decodeURIComponent(new URL(req.url, "http://x").pathname)));
    if (!file.startsWith(dir) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) return res.writeHead(404).end();
    res.writeHead(200, { "content-type": TYPES[path.extname(file)] || "application/octet-stream" });
    return fs.createReadStream(file).pipe(res);
  });
  return new Promise((done) => server.listen(0, "127.0.0.1", () => done(server)));
}

// Read in a page: the text whose contrast with the nearest solid background is under 4.5 (3 for large text).
const lowContrast = () => {
  const rgb = (c) => { const m = c.match(/^rgba?\(([\d.]+), ([\d.]+), ([\d.]+)(?:, ([\d.]+))?\)$/); return m ? [+m[1], +m[2], +m[3], m[4] === undefined ? 1 : +m[4]] : null; };
  const light = ([r, g, b]) => [r, g, b].map((v) => v / 255).map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)).reduce((sum, v, i) => sum + v * [0.2126, 0.7152, 0.0722][i], 0);
  const bad = new Set();
  for (const el of document.querySelectorAll("body *")) {
    if (![...el.childNodes].some((n) => n.nodeType === 3 && n.data.trim()) || !el.checkVisibility({ checkOpacity: true }) || el.closest(".vh,.sr,[disabled]")) continue;
    const box = el.getBoundingClientRect();
    if (box.width < 2 || box.height < 2) continue;
    const style = getComputedStyle(el), ink = rgb(style.color);
    let at = el, ground = null, sure = true;
    while (at && !ground) {
      const s = getComputedStyle(at), c = rgb(s.backgroundColor);
      if (s.backgroundImage !== "none" || !c || (c[3] > 0 && c[3] < 1)) { sure = false; break; }
      if (c[3] === 1) ground = c;
      at = at.parentElement;
    }
    if (!ink || ink[3] < 1 || !sure || !ground) continue;
    const [a, b] = [light(ink), light(ground)].sort((x, y) => y - x), ratio = (a + 0.05) / (b + 0.05);
    const large = parseFloat(style.fontSize) >= 24 || (parseFloat(style.fontSize) >= 18.6 && +style.fontWeight >= 700);
    if (ratio < (large ? 3 : 4.5)) bad.add(`${el.tagName.toLowerCase()}.${String(el.className).split(" ")[0]} ${ratio.toFixed(1)}`);
  }
  return [...bad];
};

async function main(shots) {
  const dir = path.join(fs.mkdtempSync(path.join(os.tmpdir(), "one-page-")), "page");
  build(dir);
  build(path.join(dir, "everyone"), path.join(dir, "jobs"));
  if (shots) fs.mkdirSync(shots, { recursive: true });
  const server = await serve(dir);
  const origin = "http://127.0.0.1:" + server.address().port;
  const browser = await chromium.launch();
  let bad = 0;
  const check = (name, ok, seen) => {
    console.log((ok ? "  ok " : "FAIL ") + name + (ok || seen === undefined ? "" : " " + JSON.stringify(seen)));
    if (!ok) bad += 1;
  };
  const open = async (width, height = 850) => {
    const context = await browser.newContext({ viewport: { width, height } });
    await context.route((u) => u.origin !== origin && u.protocol.startsWith("http"), (route) => route.abort());
    await context.addInitScript((data) => {
      if (localStorage.getItem("one-page")) return;
      localStorage.setItem("one-page", "1");
      for (const [key, value] of Object.entries(data)) localStorage.setItem(key, value);
    }, OWNER);
    const page = await context.newPage();
    page.on("pageerror", (err) => check("script error: " + err.message, false));
    await page.goto(origin + "/index.html");
    await page.waitForSelector("main section:not([hidden]) h2");
    return page;
  };
  const go = (page, id) => page.evaluate((t) => document.querySelector(`[data-tab="${t}"]`).click(), id);
  const jobs = async (page) => (await page.waitForSelector("#jobs-host iframe", { state: "visible" })).contentFrame();
  const sideways = (page) => page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  const shot = (page, name) => (shots ? page.screenshot({ path: path.join(shots, `one-page-${name}.png`) }) : null);
  try {
    const page = await open(1280);
    await go(page, "overview");
    check("the Overview has eight steps", (await page.locator("[data-jn]").count()) === 8);
    await page.click('[data-jn="6"]');
    await page.reload();
    await page.waitForSelector("[data-jn]");
    check("the Overview remembers the step", (await page.getAttribute('[data-jn="6"]', "aria-pressed")) === "true" && (await page.locator('.jn-b [data-one-go="jf-board"]').count()) === 1);
    const plans = await page.evaluate(() => document.querySelector(".ov-grid").getBoundingClientRect().top);
    check("the plans start on the first screen", plans < 650, plans);
    const shownPlans = await page.$$eval("#sec-overview .pick-card", (all) => all.filter((c) => c.checkVisibility()).map((c) => c.dataset.goal));
    check("the two plans for AI enablement come first, and three more are one click away", shownPlans.join() === "aen,ai" && (await page.locator(".ov-more .pick-card").count()) === 3, shownPlans);
    const menu = await page.evaluate(() => { const n = document.querySelector("#sidenav"); return [n.scrollHeight, n.clientHeight]; });
    check("the whole menu fits a screen 850 high", menu[0] <= menu[1], menu);
    const quiet = await page.evaluate(() => ["recall", "first90", "change", "side", "careers", "how"].filter((id) => [...document.querySelectorAll(`#sidenav [data-tab="${id}"], .tabbar [data-tab="${id}"]`)].some((b) => b.checkVisibility())));
    check("the menu keeps only the views for each week", !quiet.length, quiet);
    await page.locator("footer button", { hasText: "How it works" }).click();
    check("the footer opens How it works", (await page.getAttribute("#shell", "data-tab")) === "how");
    check("no project selector is left", (await page.locator("nav.projects").count()) === 0);
    await shot(page, "overview");

    await go(page, "jf-board");
    const board = await jobs(page);
    await board.waitForSelector(".card");
    const all = 8, focus = await board.locator(".card").count();
    check("the board opens on the AI enablement roles", focus > 0 && focus < all && (await board.getAttribute("#focB", "aria-pressed")) === "true", focus);
    await board.click("#focB");
    await board.waitForFunction((n) => document.querySelectorAll(".card").length === n, all);
    check("the board shows its eight roles in the kit's look", (await board.locator(".card").count()) === all && (await board.evaluate(() => document.documentElement.classList.contains("one"))));
    check("the board has no menu of its own", await board.locator(".vsw").isHidden());
    check("the board's text has enough contrast in light mode", !(await board.evaluate(lowContrast)).length, await board.evaluate(lowContrast));
    await shot(page, "board");
    await go(page, "overview");
    await page.click(".jn-b [data-one-roles]");
    await board.waitForSelector("#actv", { state: "visible" });
    check("step 7 opens the roles of the open plan", (await page.getAttribute("#shell", "data-tab")) === "jf-board" && (await board.getAttribute("#focB", "aria-pressed")) === "false");
    for (const view of ["compass", "cv", "coach", "grow"]) {
      await go(page, "jf-" + view);
      const inner = await board.waitForSelector(`iframe[src^="${view}.html"]`, { state: "visible" }).then((el) => el.contentFrame());
      await inner.waitForFunction(() => document.body && document.body.innerText.trim().length > 80 && document.documentElement.classList.contains("one"));
      const low = await inner.evaluate(lowContrast);
      check(`the ${view} view opens, with enough contrast`, !low.length, low);
      await shot(page, view);
    }
    await page.click("#theme-tg");
    await board.waitForFunction(() => document.documentElement.dataset.theme === "dark");
    await go(page, "jf-board");
    const dark = await board.evaluate(lowContrast);
    check("the board follows dark mode, with enough contrast", !dark.length, dark);
    await shot(page, "board-dark");
    await page.click("#theme-tg");

    await go(page, "careers");
    await page.click('#sec-careers [data-cr-card="atl"]');
    await page.click("#sec-careers .cr-more button");
    await board.waitForFunction(() => document.querySelectorAll(".card").length === 1, null, { timeout: 5000 }).catch(() => null);
    check("Careers opens the roles of one plan on the Board", (await board.locator(".card .ttl").allInnerTexts()).join() === "Jira Administrator" && (await page.getAttribute("#shell", "data-tab")) === "jf-board");

    await go(page, "first90");
    await page.check('[data-f90="0-1"]');
    await page.fill("#f90-start", "2027-02-01");
    await page.reload();
    await go(page, "first90");
    check("the first 90 days keep a tick and the start date", (await page.isChecked('[data-f90="0-1"]')) && (await page.inputValue("#f90-start")) === "2027-02-01");
    await shot(page, "first-90-days");

    await go(page, "proof");
    await page.fill("#exp-tried", "A made-up test");
    await page.click("#exp-add");
    await page.locator("[data-exp-del]").first().click();
    await page.click("#one-undo button");
    check("a removed experiment comes back with Undo", (await page.locator("[data-exp-del]").count()) === 1);

    await go(page, "jf-grow");
    const again = await jobs(page);
    const grow = await again.waitForSelector('iframe[src^="grow.html"]', { state: "visible" }).then((el) => el.contentFrame());
    await grow.waitForSelector(".kitp a");
    await grow.click('.kitp a[href$="#team-champion"]');
    const plan = await page.waitForFunction(() => document.title.includes("Team Champion") && !document.querySelector("#sec-path").hidden, null, { timeout: 8000 }).catch(() => null);
    check("Grow opens a plan in the same page", Boolean(plan));
    await page.close();

    for (const width of [320, 390]) {
      const phone = await open(width, 800);
      const order = await phone.$$eval(".tabbar .tab:not([hidden])", (all) => all.map((b) => b.dataset.tab));
      check("the phone's tabs have the jobs and leave out the extra views", order[0] === "overview" && order.includes("jf-board") && !order.includes("change"), order);
      for (const id of ["overview", "first90", "jf-board"]) {
        await go(phone, id);
        if (id === "jf-board") await (await jobs(phone)).waitForSelector(".card");
        const [outer, inner] = [await sideways(phone), id === "jf-board" ? await sideways(await jobs(phone)) : 0];
        check(`${id} fits a phone ${width} wide`, outer <= 1 && inner <= 1, [outer, inner]);
        if (id === "jf-board") {
          const first = await (await jobs(phone)).evaluate(() => document.querySelector(".card").getBoundingClientRect().top + window.frameElement.getBoundingClientRect().top);
          check(`a role shows on the first screen of a phone ${width} wide`, first < 640, first);
        }
        await shot(phone, `${id}-${width}`);
      }
      await phone.close();
    }

    // The page for everyone, built from the same job files. It ignores the profile that shows one person's scores.
    const everyone = await browser.newContext({ viewport: { width: 1280, height: 850 } });
    await everyone.route((u) => u.origin !== origin && u.protocol.startsWith("http"), (route) => route.abort());
    await everyone.addInitScript((data) => Object.entries(data).forEach(([k, v]) => localStorage.getItem(k) === null && localStorage.setItem(k, v)), OWNER);
    const open4all = await everyone.newPage();
    open4all.on("pageerror", (err) => check("script error on the page for everyone: " + err.message, false));
    await open4all.goto(origin + "/everyone/index.html");
    await open4all.waitForSelector("main section:not([hidden]) h2");
    await go(open4all, "jf-board");
    const theirs = await jobs(open4all);
    await theirs.waitForSelector("#profd[open]", { timeout: 25000 });
    await theirs.fill("#pfcity", "Rosario");
    await theirs.click('[data-pf="later"]');
    await theirs.waitForFunction(() => document.querySelector("#profd:not([open])") && document.querySelector(".card"), null, { timeout: 25000 });
    const fits = await (await jobs(open4all)).$$eval(".card .fit", (all) => all.map((e) => e.textContent.trim()));
    check("the page for everyone shows no score before a visitor adds a CV", fits.length > 0 && fits.every((t) => /Not ranked yet/.test(t)), fits);
    await shot(open4all, "for-everyone");
    await everyone.close();
  } catch (err) {
    check(err.message.split("\n")[0], false);
  } finally {
    await browser.close();
    server.close();
    fs.rmSync(path.dirname(dir), { recursive: true, force: true });
  }
  console.log(bad ? `one page smoke: ${bad} failed` : "one page smoke: ok");
  process.exitCode = bad ? 1 : 0;
}

main(process.argv[2]);
