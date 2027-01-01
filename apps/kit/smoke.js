// node apps/kit/smoke.js [folder for screenshots]
// Builds the kit as a project of its own and uses it in Chromium: the short menu, the one thing of the week, the link to the Job
// Funnel, the first 90 days, and the way over for a person whose board, stars and CV are still saved under the kit's address.
// It blocks requests to other sites, so it needs no network. CHROMIUM=<path> uses that browser.
const fs = require("fs");
const os = require("os");
const path = require("path");
const { chromium } = require("playwright");
const { build } = require("./build.js");
const { build: buildFunnel } = require("../job-funnel/build.js");
const { account, serve } = require("../one-page/test-page.js");

const ME = "data/users/tester/";
const T = Date.parse("2026-12-20T12:00:00Z");
const doc = (value) => ({ json: JSON.stringify(value), updatedAt: T });
// The board is in this browser. The CV and a story are only in the account, as after a visit from another device.
const LEFT = {
  browser: { "rs2.goal": "ai", "jf-profile": '{"v":1,"kind":"original"}', "jf-stage": '{"sample-2":"applied","sample-3":"short"}', "jf-notes": '{"sample-2":"Ask about the team"}', "jf-star": '{"sample-1":{"t":"Head of AI Enablement","c":"Northwind Example","at":"2026-12-19"}}', "jf-board-at": String(T), "jf-secret-other": "stays here" },
  docs: {
    [ME + "jf-cv"]: doc({ v: 1, updatedAt: T, basics: { name: "Ana Example", headline: "Agile coach" }, roles: [{ id: "r1", title: "Coach", company: "Contoso Example", start: "2020", end: "2024", bullets: [{ id: "b1", text: "Coached three made-up teams." }] }], lists: [], profiles: [], apps: [] }),
    [ME + "jf-coach"]: doc({ v: 1, updatedAt: T, stories: [{ id: "s1", title: "A made-up story", s: "x", t: "x", a: "x", r: "x" }], narratives: [], sessions: [] }),
    [ME + "main"]: { week: 1 },
  },
};

async function main(shots) {
  const base = fs.mkdtempSync(path.join(os.tmpdir(), "kit-"));
  build(path.join(base, "kit"), { full: true });
  buildFunnel(path.join(base, "funnel"));
  if (shots) fs.mkdirSync(shots, { recursive: true });
  const servers = [await serve(path.join(base, "kit")), await serve(path.join(base, "funnel"))];
  const [kitAt, funnelAt] = servers.map((s) => "http://127.0.0.1:" + s.address().port + "/index.html");
  const browser = await chromium.launch(process.env.CHROMIUM ? { executablePath: process.env.CHROMIUM, args: ["--no-sandbox"] } : {});
  let bad = 0;
  const check = (name, ok, seen) => {
    console.log((ok ? "  ok " : "FAIL ") + name + (ok || seen === undefined ? "" : " " + JSON.stringify(seen)));
    if (!ok) bad += 1;
  };
  const open = async (url, saved, width = 1280) => {
    const context = await browser.newContext({ viewport: { width, height: 850 } });
    await context.route((u) => u.origin !== new URL(url).origin && u.protocol.startsWith("http"), (route) => route.abort());
    if (saved) await context.addInitScript(account, saved);
    const page = await context.newPage();
    page.setDefaultTimeout(12000);
    page.on("pageerror", (err) => check("script error: " + err.message, false));
    await page.goto(url);
    return page;
  };
  const shot = (page, name) => (shots ? page.screenshot({ path: path.join(shots, `kit-${name}.png`) }) : null);
  const go = (page, id) => page.evaluate((t) => document.querySelector(`[data-tab="${t}"]`).click(), id);
  try {
    const page = await open(kitAt, { browser: { "rs2.goal": "ai" }, docs: {} });
    await page.waitForSelector("main section:not([hidden]) h2");
    await go(page, "overview");
    const menu = await page.$$eval("#sidenav [data-tab]", (all) => all.filter((b) => b.checkVisibility()).map((b) => b.dataset.tab));
    check("the menu has eight views, and none of them is a job view", menu.length === 8 && !menu.some((id) => id.startsWith("jf-")), menu);
    check("the Overview has one main button and no steps to choose", (await page.locator("#sec-overview .btn:visible").count()) === 1 && (await page.locator("#sec-overview [aria-pressed]").count()) === 0);
    check("the other four plans are in one closed line", (await page.locator("#sec-overview .ov-more:not([open]) .pick-card").count()) === 4);
    await page.click("#sec-overview .nx-a .btn");
    check("the main button opens Today", await page.locator("#sec-today").isVisible());
    for (const id of ["careers", "change"]) {
      await go(page, "overview");
      await page.click(`.nx-d [data-one-go="${id}"]`);
      check(`a link on the Overview opens ${id}`, await page.locator(`#sec-${id}`).isVisible());
    }
    await go(page, "overview");
    const link = await page.getAttribute(".nx-d a", "href");
    check("the Overview links to the plan's roles in the Job Funnel", link === "https://claude.ai/artifact/SVMVBfwgqjdJdidkzrJXEm#engineering-enabler", link);
    check("a person who never used the job views reads nothing about a move", await page.locator("#jf-left").isHidden());
    await shot(page, "overview");
    await go(page, "first90");
    await page.check('[data-f90="0-1"]');
    await page.reload();
    await page.waitForSelector("main section:not([hidden]) h2", { state: "attached" });
    await go(page, "first90");
    check("the first 90 days keep a tick", await page.isChecked('[data-f90="0-1"]'));
    await page.context().close();

    const first = await open(kitAt, { browser: {}, docs: {} });
    // The kit treats an automated browser as no first visit, so this one says that it is a person's.
    await first.addInitScript(() => Object.defineProperty(navigator, "webdriver", { get: () => false }));
    await first.reload();
    await first.waitForSelector("main section:not([hidden]) h2");
    check("a first visit starts on the Overview, with an example week", /example is week 1 of the plan/.test(await first.textContent("#sec-overview .sec-h")));
    await first.click("#sec-overview .nx-a .btn");
    await first.click('#sec-today [data-one-go="overview"]');
    check("the link to the plans on Today opens the line with all five", (await first.locator("#sec-overview .ov-more[open] .pick-card:visible").count()) === 5);
    check("a first visit has no plan saved", await first.evaluate(() => !localStorage.getItem("rs2.goal")));
    await first.click('#sec-overview .pick-card[data-goal="aen"]');
    await first.waitForFunction(() => localStorage.getItem("rs2.goal") === "aen" && document.querySelector("main section:not([hidden]) h2"));
    await go(first, "overview");
    check("a plan from the line becomes the plan of the Overview", /^Team Champion · /.test(await first.textContent("#sec-overview .eyebrow")));
    await first.context().close();

    const phone = await open(kitAt, { browser: { "rs2.goal": "ai" }, docs: {} }, 390);
    await phone.waitForSelector("main section:not([hidden]) h2");
    await go(phone, "overview");
    const over = await phone.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    check("a phone shows the Overview without a sideways scroll", over <= 0, over);
    await phone.context().close();

    const old = await open(kitAt, { ...LEFT, browser: { ...LEFT.browser, "rs2.tab": "jf-board" } });
    await old.waitForSelector("main section:not([hidden]) h2");
    check("a person who left on a job view starts at the note about the move", await old.locator("#sec-overview").isVisible());
    await old.waitForSelector("#jf-left", { state: "visible" });
    await shot(old, "way-over");
    await old.click("#jf-save");
    const saved = await old.waitForFunction(() => window.saved).then((h) => h.jsonValue());
    check("the kit saves the job data in one file, and nothing else", /^job-funnel-data-/.test(saved.filename) && !/stays here|"week"/.test(saved.text), saved.filename);
    check("the kit keeps its copy", await old.evaluate(() => localStorage.getItem("jf-stage") !== null));
    await old.click("#jf-done");
    await old.reload();
    await old.waitForSelector("#jf-left", { state: "attached" });
    await old.waitForTimeout(500);
    check("the note stays away after a person hides it", await old.locator("#jf-left").isHidden());
    await old.context().close();

    const board = await open(funnelAt, { browser: { "jf-profile": '{"v":1,"kind":"original"}' }, docs: {} });
    await board.waitForSelector(".card");
    await board.evaluate(() => { window.before = true; });
    await board.setInputFiles("#mvFile", { name: saved.filename, mimeType: "application/json", buffer: Buffer.from(saved.text) });
    await board.waitForFunction(() => !window.before && document.querySelector(".card"));
    const said = await board.textContent("#mvS");
    check("the Job Funnel has the board, the star, the note, the story and the CV", /^Your data is here: 2 stages, 1 star, 1 note, 1 story, a CV\.$/.test(said), said);
    check("the applied role is in its list", (await board.locator('.col.applied .card[data-id="sample-2"]').count()) === 1);
    await board.context().close();
  } catch (err) {
    check(err.message.split("\n").slice(0, 3).join(" "), false);
  } finally {
    await browser.close();
    servers.forEach((s) => s.close());
    fs.rmSync(base, { recursive: true, force: true });
  }
  console.log(bad ? `kit smoke: ${bad} failed` : "kit smoke: ok");
  process.exitCode = bad ? 1 : 0;
}

main(process.argv[2]);
