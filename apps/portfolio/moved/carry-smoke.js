// Two plans of the AI Coach Kit go in one file from claude.ai to the site, and from the site to claude.ai, in Chromium.
// moved/smoke.js runs this with its own server and made-up claude.ai. What goes in one way is compared with what comes out, part by
// part, in the browser and in the account. The newest notes of a person can be only in the account, and those go along too.
const fs = require("fs");
const path = require("path");
const site = require("../../site/build.js");
const real = require("../../site/site.json");
const { serve } = require("../../one-page/test-page.js");
const broken = require("./broken-smoke.js");
const board = require("./board-smoke.js");

const AT = "reinvention-kit/", ACCOUNT = `data/users/tester/${AT}own/`;
const main = (track, note) => ({ v: 2, startPicked: true, startDate: "2026-10-05", tracks: { ai: { checks2: { 1: { t0: true } }, notes: { 3: note }, hours: {} } }, track });
const PLANS = {
  "rs2.goal": "aen",
  "rs2.main": JSON.stringify(main("one", 'Ana said "go"\nthen left: año, 50 %, <b>')),
  "rs2.aen-main": JSON.stringify(main("two", "The second plan has its own words ✓")),
  "rs2.first90": JSON.stringify({ start: "2026-12-01", done: { "0-1": true, "2-3": true }, note: "Ask for the map" }),
  "rs2.aen-growth": JSON.stringify({ levels: {}, log: [] }),
};
const NEWER = { ...main("two", "Written on the phone, and only in the account"), at: 4102444800000 };

module.exports = async function carry({ browser, url, dir, check, openPage, frameOf, claudeAi }) {
  site.build(path.join(dir, "site"), { config: real });
  const server = await serve(path.join(dir, "site")), there = `http://127.0.0.1:${server.address().port}/index.html`;
  const parts = (page) => page.evaluate((at) => Object.fromEntries(Object.entries({ ...localStorage }).filter(([k]) => k.startsWith(at) && !k.endsWith(".dirty")).map(([k, v]) => [k.slice(at.length), v])), AT);
  const open = async (address, { who, seed = {}, locale, init, at = AT }, errors) => {
    const context = await browser.newContext({ viewport: { width: 390, height: 800 }, locale, acceptDownloads: true, serviceWorkers: "block" });
    if (who) await context.addInitScript(claudeAi, who);
    await context.addInitScript(([all, at]) => { if (window === window.top && !localStorage.getItem("test.seeded")) { for (const [k, v] of Object.entries(all)) localStorage.setItem(at + k, v); localStorage.setItem("test.seeded", "1"); } }, [seed, at]);
    if (init) await context.addInitScript(...init);
    return openPage(context, address, errors);
  };
  // The press that a person makes: the button at the end of the kit, and the file that it gives.
  const copyFrom = async (page, claude) => {
    const kit = await frameOf(page, "ai-coach-kit"), button = kit.locator('.kit-foot [data-file="backup"]');
    await button.waitFor();
    if (claude) { await button.click(); return (await page.waitForFunction(() => window.saved)).jsonValue(); }
    const [file] = await Promise.all([page.waitForEvent("download"), button.click()]);
    return { filename: file.suggestedFilename(), text: fs.readFileSync(await file.path(), "utf8") };
  };
  const bring = async (page, file) => {
    const kit = await frameOf(page, "ai-coach-kit");
    await kit.locator(".kit-foot [data-bring]").click();
    await choose(page, file);
  };
  // The file goes in, with a yes to the question. It waits for the link to the project, or for the words in "ends".
  const choose = async (page, file, ends) => {
    await page.evaluate(() => { location.hash = "#progress"; document.querySelector("#bring-open").replaceChildren(); document.querySelector("#bring-say").textContent = ""; });
    await page.waitForSelector("#bring-file", { state: "attached" });
    await page.setInputFiles("#bring-file", { name: file.filename, mimeType: "application/json", buffer: Buffer.from(file.text) });
    const end = (sign) => page.waitForFunction(([s, ask]) => ask && !document.querySelector("#bring-ask").hidden || (s ? new RegExp(s).test(document.querySelector("#bring-say").textContent) : document.querySelector("#bring-open a")), [ends?.source, sign]);
    await end(true);
    if (await page.isVisible("#bring-ask")) await page.click("#bring-yes");
    if (ends) return end(false);
    await page.waitForSelector('#bring-open a[href="#ai-coach-kit"]');
  };
  const notes = (store) => ["rs2.main", "rs2.aen-main"].map((k) => JSON.parse(store[k] || "{}").tracks?.ai?.notes?.[3]);

  const trip = async (locale, toClaude) => {
    const at = `a plan goes ${toClaude ? "to" : "from"} claude.ai, ${locale}: `, errors = [], who = { docs: toClaude ? {} : { [ACCOUNT + "aen-main"]: NEWER } };
    const from = await open((toClaude ? there : url) + "#ai-coach-kit", { who: toClaude ? null : who, seed: PLANS, locale }, errors);
    const file = await copyFrom(from, !toClaude), saved = JSON.parse(file.text).saved["ai-coach-kit"] || {}, first = JSON.parse(PLANS["rs2.main"]).tracks.ai.notes[3];
    const second = toClaude ? JSON.parse(PLANS["rs2.aen-main"]).tracks.ai.notes[3] : NEWER.tracks.ai.notes[3];
    check(at + "the file has both plans, with the newest words of each", notes(saved).join("|") === [first, second].join("|") && saved["rs2.goal"] === "aen" && JSON.parse(saved["rs2.first90"]).done["2-3"] === true && /^ai-coach-kit-backup-\d{4}-\d\d-\d\d\.json$/.test(file.filename), [file.filename, saved]);
    const into = await open((toClaude ? url : there) + "#ai-coach-kit", { who: toClaude ? who : null, locale }, errors);
    await bring(into, file);
    const got = await parts(into), lost = Object.keys(saved).filter((k) => got[k] !== saved[k]);
    check(at + "each saved part is there, letter by letter", !lost.length && Object.keys(saved).length >= 5, lost);
    await into.click('#bring-open a[href="#ai-coach-kit"]');
    const kit = await frameOf(into, "ai-coach-kit");
    await kit.locator(".kit-foot [data-bring]").waitFor();
    const after = await parts(into);
    check(at + "the kit opens with it, and keeps it", notes(after).join("|") === [first, second].join("|") && after["rs2.goal"] === "aen" && JSON.parse(after["rs2.first90"]).done["0-1"] === true, after);
    if (toClaude) check(at + "the account has it too", await into.waitForFunction(([p, words]) => JSON.parse(localStorage.getItem("test.account") || "{}")[p + "aen-main"]?.tracks?.ai?.notes?.[3] === words, [ACCOUNT, second], { timeout: 8000 }).then(() => true, () => false), await into.evaluate(() => Object.keys(JSON.parse(localStorage.getItem("test.account") || "{}"))));
    check(at + "no page errors", !errors.length, errors);
    await from.context().close();
    await into.context().close();
  };
  // The file of a kit from before has one plan. It comes in, and the other plan stays.
  const older = async () => {
    const at = "an older backup, with one plan: ", errors = [], page = await open(there + "#ai-coach-kit", { seed: PLANS, locale: "en-US" }, errors);
    await bring(page, { filename: "ai-coach-kit-backup-ai-2026-12-23.json", text: JSON.stringify({ kit: "ai-coach-kit-backup", goal: "ai", stores: { main: main("old", "From the older file") } }) });
    const got = await parts(page);
    check(at + "its plan comes in, and the other one stays", notes(got).join("|") === `From the older file|${JSON.parse(PLANS["rs2.aen-main"]).tracks.ai.notes[3]}`, got);
    check(at + "no page errors", !errors.length, errors);
    await page.context().close();
  };
  try { await Promise.all([trip("en-US", false), trip("es-AR", true), older()]); await Promise.all([trip("es-AR", false), trip("en-US", true)]);
    await broken({ open, fileFrom: copyFrom, choose, parts, notes, plans: PLANS, at: AT, account: ACCOUNT, there, url, check, frameOf });
    await board({ open, there, url, check, frameOf }); } finally { server.close(); }
};
