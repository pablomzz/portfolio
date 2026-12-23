// node apps/one-page/move-smoke.js [folder for screenshots]
// Moves a made-up board from the Job Funnel to the page that holds both, with a file, in Chromium. apps/kit/smoke.js tests the way back. Each page has its own
// address and its own made-up account, as on claude.ai. It checks that each saved item arrives, that the kit's own
// data stays the same, that a load asks before it replaces data (also data that only the account holds), that changes
// on two devices both stay, and that a wrong file changes nothing.
const fs = require("fs");
const os = require("os");
const path = require("path");
const { chromium } = require("playwright");
const { build } = require("./build.js");
const { build: buildFunnel } = require("../job-funnel/build.js");
const { account, serve } = require("./test-page.js");

const T = Date.parse("2026-12-20T12:00:00Z");
const ME = "data/users/tester/";
const cv = (name, at) => ({ v: 1, updatedAt: at, basics: { name, headline: "Agile coach", location: "Rosario", summary: "Made-up summary." }, roles: [{ id: "r1", title: "Coach", company: "Contoso Example", start: "2020", end: "2024", bullets: [{ id: "b1", text: "Coached three made-up teams." }] }], lists: [], profiles: [], apps: [] });
const doc = (value, at = T) => ({ json: JSON.stringify(value), updatedAt: at });
const PROFILE = { v: 1, kind: "original" };
// The browser of the old page. Its account has the newer coach story, and a list that only the account holds.
const OLD_BROWSER = {
  "jf-profile": JSON.stringify(PROFILE), "jf-stage": '{"sample-2":"applied","sample-3":"short"}', "jf-notes": '{"sample-2":"Ask about the team"}',
  "jf-moved": '{"sample-2":"2026-12-18"}', "jf-next": '{"sample-2":"2026-12-28"}', "jf-star": '{"sample-1":{"t":"Head of AI Enablement","c":"Northwind Example","at":"2026-12-19"}}',
  "jf-chk": '{"sample-2":{"ap":"2026-12-18"}}', "jf-board-at": String(T), "jf-cvrec": JSON.stringify(cv("Ana Example", T)), "jf-grow-res": '{"t":"","done":{"https://example.com/a":1},"free":0}', "jf-secret-other": "stays here",
};
const OLD_ACCOUNT = {
  [ME + "profile"]: doc(PROFILE),
  [ME + "coach"]: doc({ v: 1, updatedAt: T, stories: [{ id: "s1", title: "A made-up story", s: "x", t: "x", a: "x", r: "x" }], narratives: [], sessions: [] }),
  [ME + "recruit"]: doc({ asof: "2026-12-20", picks: { "sample-4": { type: "Agency", why: "Made up", tier: "good" } } }),
};
const KIT_COACH = { data: "the kit's own board of coaches" };

async function main(shots) {
  const base = fs.mkdtempSync(path.join(os.tmpdir(), "move-"));
  build(path.join(base, "one"));
  buildFunnel(path.join(base, "old"));
  if (shots) fs.mkdirSync(shots, { recursive: true });
  const servers = [await serve(path.join(base, "old")), await serve(path.join(base, "one"))];
  const [oldAt, oneAt] = servers.map((s) => "http://127.0.0.1:" + s.address().port + "/index.html");
  const browser = await chromium.launch();
  let bad = 0;
  const check = (name, ok, seen) => {
    console.log((ok ? "  ok " : "FAIL ") + name + (ok || seen === undefined ? "" : " " + JSON.stringify(seen)));
    if (!ok) bad += 1;
  };
  const open = async (url, saved) => {
    const context = await browser.newContext({ viewport: { width: 1280, height: 850 } });
    await context.route((u) => u.origin !== new URL(url).origin && u.protocol.startsWith("http"), (route) => route.abort());
    await context.addInitScript(account, saved);
    const page = await context.newPage();
    page.on("pageerror", (err) => check("script error: " + err.message, false));
    page.setDefaultTimeout(12000);
    await page.goto(url);
    return page;
  };
  const shot = (page, name) => (shots ? page.screenshot({ path: path.join(shots, `move-${name}.png`) }) : null);
  const stored = (page) => page.evaluate(() => ({ browser: Object.fromEntries(Object.entries(localStorage).filter(([k]) => k.startsWith("jf-"))), account: JSON.parse(localStorage.getItem("test.account")) }));
  const file = (text) => ({ name: "job-funnel-data.json", mimeType: "application/json", buffer: Buffer.from(text) });
  try {
    const old = await open(oldAt, { browser: OLD_BROWSER, docs: OLD_ACCOUNT });
    await old.waitForSelector(".card");
    await shot(old, "old-page");
    await old.click("#moreB");
    await old.click("#mvB");
    await old.click("#mvSave");
    const saved = await old.waitForFunction(() => window.saved).then((h) => h.jsonValue());
    const data = JSON.parse(saved.text);
    check("the old page saves one file", /^job-funnel-data-\d{4}-\d\d-\d\d\.json$/.test(saved.filename) && data.app === "job-funnel", saved.filename);
    check("the file has nothing outside its two lists", !saved.text.includes("stays here") && !saved.text.includes("test.account"));
    await old.context().close();

    const page = await open(oneAt, { browser: { "rs2.goal": "ai" }, docs: { [ME + "coach"]: KIT_COACH } });
    const go = (id) => page.evaluate((t) => document.querySelector(`[data-tab="${t}"]`).click(), id);
    const frame = async () => (await page.waitForSelector("#jobs-host iframe", { state: "visible" })).contentFrame();
    const inner = async (view) => (await (await frame()).waitForSelector(`iframe[src^="${view}.html"]`, { state: "visible" })).contentFrame();
    // After a load the frame opens again. A mark on the old window shows when the new one is there.
    const load = async (text) => {
      const board = await frame();
      await board.evaluate(() => { window.before = true; });
      if (text === null) await board.click("#mvYes");
      else await board.setInputFiles("#mvFile", file(text));
      await page.waitForFunction(() => { const w = document.querySelector("#jobs-host iframe").contentWindow; return !w.before && w.JFSHELL && w.document.querySelector(".card"); });
    };
    await page.waitForSelector("main section:not([hidden]) h2");
    await go("jf-board");
    let board = await frame();
    await board.waitForSelector(".card");
    await board.waitForSelector("#mvO", { state: "visible" });
    check("an empty board offers to bring the saved data", true);
    await shot(page, "new-page-offer");
    const before = await stored(page);
    for (const [name, text] of [["text", "hello"], ["another app", '{"app":"other","v":1}'], ["a broken part", JSON.stringify({ ...data, store: { "jf-stage": "{" } })]]) {
      await board.setInputFiles("#mvFile", file(text));
      await board.waitForFunction(() => /not a Job Funnel data file/.test(document.querySelector("#mvS").textContent));
      check(`a wrong file (${name}) changes nothing`, JSON.stringify(await stored(page)) === JSON.stringify(before));
      await board.evaluate(() => { document.querySelector("#mvS").textContent = ""; });
    }

    await load(saved.text);
    board = await frame();
    const after = await stored(page);
    const same = ["jf-stage", "jf-notes", "jf-moved", "jf-next", "jf-star", "jf-chk", "jf-grow-res"].filter((k) => after.browser[k] !== OLD_BROWSER[k]);
    check("stages, notes, dates, stars and ticks are the same after the move", !same.length, same.map((k) => [k, after.browser[k]]));
    const names = Object.keys(after.account).map((k) => k.slice(ME.length)).sort();
    check("the account has each part under its own name", ["jf-board", "jf-coach", "jf-cv", "jf-profile", "jf-recruit"].every((n) => names.includes(n)), names);
    check("the kit's own coach data did not change", JSON.stringify(after.account[ME + "coach"]) === JSON.stringify(KIT_COACH));
    check("the board shows the applied role and the star", (await board.locator('.col.applied .card[data-id="sample-2"]').count()) === 1 && (await board.textContent("#starN")) === "1");
    check("the recruiter view came along", await board.locator("#recF").isVisible());
    const arrived = await board.textContent("#mvS");
    check("the board says what arrived", /^Your data is here: 2 stages, 1 star, 1 note, 1 story, a CV\.$/.test(arrived), arrived);
    check("the offer is gone", await board.locator("#mvO").isHidden());
    await shot(page, "new-page-after");
    await go("jf-coach");
    await (await inner("coach")).waitForFunction(() => /A made-up story/.test(document.body.textContent) || JSON.parse(localStorage.getItem("jf-coach") || "{}").stories?.length === 1);
    check("the coach has the story that only the account had", true);
    await go("jf-cv");
    const editor = await inner("cv");
    await editor.waitForFunction(() => /Ana Example/.test(document.body.innerText) || [...document.querySelectorAll("input")].some((i) => i.value === "Ana Example"));
    check("the CV opens after the board opened again", (await page.getAttribute("#shell", "data-tab")) === "jf-cv");

    // The same file again. The CV view has an edit that is not saved yet at the moment of the load.
    await go("jf-board");
    board = await frame();
    await board.setInputFiles("#mvFile", file(saved.text));
    check("a second load asks first", await board.waitForSelector("#mvYes", { state: "visible" }).then(() => true));
    await shot(page, "new-page-asks");
    await editor.evaluate('state.basics.name = "Unsaved Edit"; touch()');
    await load(null);
    await page.waitForTimeout(1500);
    const last = await stored(page);
    check("an open edit does not write over the loaded CV", JSON.parse(last.browser["jf-cvrec"]).basics.name === "Ana Example" && JSON.parse(last.account[ME + "jf-cv"].json).basics.name === "Ana Example", JSON.parse(last.browser["jf-cvrec"]).basics.name);
    await go("jf-cv");
    check("the CV view opens again after the second load", (await inner("cv")) !== null);
    await go("jf-board");
    board = await frame();
    await board.click("#moreB");
    await board.click("#mvB");
    await board.click("#mvSave");
    const copy = await page.waitForFunction(() => window.saved).then((h) => h.jsonValue());
    check("the new page saves a copy too", JSON.parse(copy.text).store["jf-stage"] === OLD_BROWSER["jf-stage"]);
    await page.context().close();

    // A new browser of a person whose data is in the account only.
    const only = await open(oneAt, { browser: { "rs2.goal": "ai" }, docs: { [ME + "jf-cv"]: doc(cv("Account Only", T)) } });
    await only.waitForSelector("main section:not([hidden]) h2");
    await only.evaluate(() => document.querySelector('[data-tab="jf-board"]').click());
    const fresh = await (await only.waitForSelector("#jobs-host iframe", { state: "visible" })).contentFrame();
    await fresh.waitForSelector("#profd[open], .card");
    await fresh.setInputFiles("#mvFile", file(saved.text));
    await fresh.waitForSelector("#mvYes", { state: "visible" });
    check("data that only the account holds is not replaced without a question", /Account Only/.test((await stored(only)).account[ME + "jf-cv"].json));

    // Another device changes the board while this one is open. Both changes stay.
    await fresh.click('#mvX');
    await only.context().close();
    const two = await open(oneAt, { browser: { "rs2.goal": "ai", "jf-profile": JSON.stringify(PROFILE), "jf-stage": '{"sample-2":"applied"}', "jf-board-at": String(T) }, docs: { [ME + "jf-board"]: doc({ state: { "sample-2": "applied" }, notes: {}, moved: {}, nexts: {}, chk: {}, stars: {} }) } });
    await two.waitForSelector("main section:not([hidden]) h2");
    await two.evaluate(() => document.querySelector('[data-tab="jf-board"]').click());
    const here = await (await two.waitForSelector("#jobs-host iframe", { state: "visible" })).contentFrame();
    await here.waitForSelector(".card");
    await two.waitForTimeout(1200);
    await two.evaluate(([key, now]) => {
      const all = JSON.parse(localStorage.getItem("test.account")), board = JSON.parse(all[key].json);
      board.state["sample-3"] = "applied";
      all[key] = { json: JSON.stringify(board), updatedAt: now };
      localStorage.setItem("test.account", JSON.stringify(all));
    }, [ME + "jf-board", Date.now()]);
    await here.click('[data-star="sample-1"]');
    await two.waitForTimeout(2000);
    const both = JSON.parse((await stored(two)).account[ME + "jf-board"].json);
    check("changes on two devices both stay", both.state["sample-3"] === "applied" && both.state["sample-2"] === "applied" && Boolean(both.stars["sample-1"]), both);
    await two.context().close();
  } catch (err) {
    check(err.message.split("\n").slice(0, 3).join(" "), false);
  } finally {
    await browser.close();
    servers.forEach((s) => s.close());
    fs.rmSync(base, { recursive: true, force: true });
  }
  console.log(bad ? `move smoke: ${bad} failed` : "move smoke: ok");
  process.exitCode = bad ? 1 : 0;
}

main(process.argv[2]);
