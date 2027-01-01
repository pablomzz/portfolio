// The way from an old address into the portfolio, in Chromium: apps/portfolio/smoke.js runs this with its own server and made-up claude.ai.
//   - each old page says that it moved, in two languages, on a small phone, in light and in dark, and its button names the same part;
//   - what a person saved on an old page goes along as a copy, and the project opens in the portfolio with it;
//   - work that is in the portfolio already is never lost: the view asks, keeps a copy, and brings it back;
//   - a wrong text changes nothing.
const fs = require("fs");
const path = require("path");
const { build, older } = require("./build.js");
const { HUB } = require("../build.js");
const { serve } = require("../../one-page/test-page.js");
const carry = require("./carry-smoke.js");

module.exports = async function moved({ browser, url, projects, dir, check, openPage, frameOf, claudeAi, AXE, shots }) {
  build(path.join(dir, "moved"));
  const server = await serve(path.join(dir, "moved")), old = (id) => `http://127.0.0.1:${server.address().port}/${id}/index.html`;
  const axe = async (page) => { await page.addScriptTag({ content: AXE }); return page.evaluate(async () => (await window.axe.run(document, { runOnly: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa", "best-practice"] })).violations.map((v) => `${v.id} ${v.nodes[0].target}`)); };
  // What a person saved on an old page: names and texts, as the project writes them.
  const seed = (store) => [(all) => { if (window === window.top && !localStorage.getItem("test.seeded")) { for (const [k, v] of Object.entries(all)) localStorage.setItem(k, v); localStorage.setItem("test.seeded", "1"); } }, store];

  async function looks({ width, colorScheme, locale }) {
    const es = locale.startsWith("es"), at = `the old address, ${width}, ${es ? "Spanish" : "English"}: `, errors = [];
    const context = await browser.newContext({ viewport: { width, height: 760 }, colorScheme, locale });
    await context.addInitScript(...seed({ "rs2.main": '{"goal":"aen"}', "prepCba_plan": '{"a":"b"}' }));
    for (const p of older(projects)) {
      const page = await openPage(context, old(p.id) + "#some-part", errors), name = es ? p.es.name : p.name, has = ["ai-coach-kit", "survival-kit"].includes(p.id);
      const seen = await page.evaluate(() => ({ h1: document.querySelector("h1").textContent, text: document.body.innerText, to: document.querySelector("#open").href, card: document.querySelector("#mine").checkVisibility(), sideways: document.documentElement.scrollWidth - innerWidth, low: [...document.querySelectorAll("a,button")].filter((b) => b.checkVisibility() && b.getBoundingClientRect().height < 44).length, open: document.querySelector("#open").getBoundingClientRect().bottom, help: document.querySelector(".help")?.getBoundingClientRect().bottom || 0, mine: document.querySelector("#mine").getBoundingClientRect().top }));
      check(at + p.name, seen.h1 === name && seen.to === `${HUB}#${p.id}--some-part` && seen.card === has && seen.sideways <= 0 && !seen.low && seen.text.includes(es ? "Esta página se mudó" : "This page moved") && !/undefined|[{}]/.test(seen.text) && (has || seen.open <= 760), seen);
      if (p.id === "survival-kit") check(at + "the emergency numbers come first, on the first screen", seen.help > 0 && seen.help <= 760 && seen.help <= seen.mine && ["911", "107", "100", "103"].every((n) => seen.text.includes(n)), seen);
      check(at + p.name + ": axe finds nothing", ...(([bad]) => [!bad.length, bad])([await axe(page)]));
      if (shots) await page.screenshot({ path: path.join(shots, `moved-${p.id}-${width}-${colorScheme}.png`), fullPage: true });
      await page.close();
    }
    check(at + "no page errors", !errors.length, errors);
    await context.close();
  }

  // The copy of an old page, as the person gets it.
  async function copyOf(id, store, { clipboard = true } = {}) {
    const errors = [], context = await browser.newContext({ viewport: { width: 390, height: 760 }, locale: "en-US", ...(clipboard ? { permissions: ["clipboard-read", "clipboard-write"] } : {}) });
    await context.addInitScript(...seed(store));
    if (!clipboard) await context.addInitScript(() => { Object.defineProperty(navigator, "clipboard", { value: { writeText: async () => { throw new Error("no"); } } }); });
    const page = await openPage(context, old(id), errors);
    await page.click("#copy");
    await page.waitForFunction(() => document.querySelector("#told").textContent);
    const got = await page.evaluate(async (by) => ({ text: by ? await navigator.clipboard.readText() : document.querySelector("#text").value, what: document.querySelector("#mine-what").textContent, told: document.querySelector("#told").textContent, still: Object.keys(localStorage).length }), clipboard);
    check(`the old page of ${id}: no page errors, and it keeps what it had`, !errors.length && got.still === Object.keys(store).length + 1, { errors, got });
    await context.close();
    return got;
  }

  const paste = async (page, text) => { await page.fill("#bring-text", text); await page.click("#bring-take"); };
  const says = (page, re) => page.waitForFunction((s) => new RegExp(s).test(document.querySelector("#bring-say").textContent), re.source).then(() => true, () => page.innerText("#bring-say"));

  async function along(who) {
    const at = who.out ? "with no account: " : "with an account: ", errors = [];
    const kit = await copyOf("ai-coach-kit", { "rs2.goal": "aen", "rs2.first90": '{"done":{"0-1":true}}', "jf-stage": '{"sample-2":"applied"}', "jf-star": '{"sample-3":{"t":"A","c":"B"}}', "rs2.demo": "1", other: "x" }, { clipboard: !who.out });
    check(at + "the old page says what the person saved, and gives a copy", /first|notes|plan/.test(kit.what) && /board/.test(kit.what) && !/rs2\.demo|other/.test(kit.text) && (who.out ? /yourself/ : /^Copied/).test(kit.told), kit);
    const context = await browser.newContext({ viewport: { width: 390, height: 800 }, locale: "en-US" });
    await context.addInitScript(claudeAi, who);
    const page = await openPage(context, url + "#progress", errors);
    check(at + "the portfolio opens the place for it", await page.isVisible("#bring-text") && /Bring your work/.test(await page.title()), await page.title());
    const wrong = [];
    for (const t of ["", "hello", kit.text.slice(0, -4)]) { await paste(page, t); if (await says(page, /Copy|copy/) !== true || await page.isVisible("#bring-ask")) wrong.push(t.slice(0, 20)); }
    check(at + "a wrong text changes nothing", !wrong.length && await page.evaluate(() => !Object.keys(localStorage).some((k) => /^(reinvention-kit|job-funnel)\//.test(k))), wrong);
    await paste(page, kit.text);
    check(at + "what was saved arrives", await says(page, /loads your board/) === true, await page.innerText("#bring-say"));
    await page.click('#bring-open a[href="#ai-coach-kit"]');
    let f = await frameOf(page, "ai-coach-kit");
    check(at + "the kit has it", await f.evaluate(() => localStorage.getItem("rs2.goal") === "aen" && JSON.parse(localStorage.getItem("rs2.first90")).done["0-1"] === true), await f.evaluate(() => JSON.stringify(localStorage)));
    await page.evaluate(() => { location.hash = "job-funnel"; });
    await frameOf(page, "job-funnel");
    const board = await page.waitForFunction(() => /"sample-2":"applied"/.test(localStorage.getItem("job-funnel/jf-stage") || "")).then(() => true, () => false);
    check(at + "the Job Funnel loads its board from the same copy", board, await page.evaluate(() => Object.keys(localStorage)));

    // Other work for the same project: the view asks first, and the first one comes back.
    const other = await copyOf("lo-justo", { "lojusto.v1": '{"people":["Ana","Leo"],"items":[1]}' }), first = '{"people":["Sol"],"items":[2]}';
    await page.evaluate((v) => { localStorage.setItem("lo-justo/lojusto.v1", v); location.hash = "progress"; }, first);
    const bill = () => page.evaluate(() => localStorage.getItem("lo-justo/lojusto.v1"));
    await paste(page, other.text);
    check(at + "work that is here already makes the view ask", await says(page, /already has something here: your bill/) === true && await page.isVisible("#bring-yes") && (await bill()) === first, await page.innerText("#bring-say"));
    await page.click("#bring-no");
    check(at + "No changes nothing", (await bill()) === first && !await page.isVisible("#bring-ask"));
    await paste(page, other.text);
    await page.click("#bring-yes");
    await says(page, /It is here/);
    check(at + "Yes puts the new one in its place", /Ana/.test(await bill()), await bill());
    await page.click("#bring-undo button");
    await page.waitForFunction((v) => localStorage.getItem("lo-justo/lojusto.v1") === v, first).catch(() => {});
    check(at + "the one that was here comes back", (await bill()) === first, await bill());
    if (!who.out) {
      // A copy in the account is work too, also when this browser has none. After the yes, the new one wins there.
      const voice = await copyOf("coreuta", { "coreuta.state": '{"at":5,"range":[50,60]}' });
      await page.evaluate(() => { const all = JSON.parse(localStorage.getItem("test.account") || "{}"); all["data/users/tester/coreuta/own/state"] = { at: 9, range: [40, 70] }; localStorage.setItem("test.account", JSON.stringify(all)); });
      await paste(page, voice.text);
      check(at + "work in the account makes the view ask too", await says(page, /Coreuta already has something here/) === true, await page.innerText("#bring-say"));
      await page.click("#bring-yes");
      await says(page, /It is here/);
      const now = await page.evaluate(() => ({ now: JSON.parse(localStorage.getItem("coreuta/coreuta.state")), was: JSON.parse(localStorage.getItem("portfolio/before/coreuta")) }));
      check(at + "the new one is newer than the account, and the other one is kept", now.now.range[0] === 50 && now.now.at > 9 && JSON.parse(now.was["coreuta.state"]).range[0] === 40, now);
    }
    // The same through a file, and the look of the view.
    await page.setInputFiles("#bring-file", { name: "x.json", mimeType: "application/json", buffer: Buffer.from(other.text) });
    check(at + "a file works too", await says(page, /already has something|It is here/) === true, await page.innerText("#bring-say"));
    const bad = await axe(page), wide = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
    check(at + "axe finds nothing in the view", !bad.length && wide <= 0, { bad, wide });
    if (shots) await page.screenshot({ path: path.join(shots, `progress-${who.out ? "out" : "in"}.png`), fullPage: true });
    await page.click('#stories [data-of="progress"] .tongue');
    check(at + "the view changes its language in place", /^Traé lo tuyo/.test(await page.title()) && /ya tiene algo|Ya está/.test(await page.innerText("#bring-say")), await page.innerText("#bring-say"));
    check(at + "no page errors", !errors.length, errors);
    await context.close();
  }

  // The address of a part of a project, and a link that a person copies.
  async function parts() {
    const errors = [], context = await browser.newContext({ viewport: { width: 1280, height: 800 }, locale: "en-US" });
    await context.addInitScript(claudeAi);
    const page = await openPage(context, url + "#ai-coach-kit--team-champion", errors), f = await frameOf(page, "ai-coach-kit");
    check("the address of a part opens that part", await f.waitForFunction(() => location.hash === "#team-champion" || localStorage.getItem("rs2.goal")).then(() => true, () => false), await f.evaluate(() => location.href));
    await page.evaluate(() => { location.hash = "survival-kit--cap-02"; });
    const guide = await frameOf(page, "survival-kit");
    check("the address of a chapter opens the guide", await guide.evaluate(() => location.hash) === "#cap-02" || await page.evaluate(() => document.querySelector(".names [aria-current=true]").getAttribute("aria-controls")) === "survival-kit");
    const link = await guide.evaluate((u) => { const a = document.createElement("a"); a.href = u + "#compass"; document.body.append(a); a.dispatchEvent(new PointerEvent("pointerdown", { bubbles: true })); return a.href; }, projects.find((p) => p.id === "job-funnel").url);
    check("a link to an old address becomes its place in the portfolio", link === `${HUB}#job-funnel--compass`, link);
    check("the address of a part: no page errors", !errors.length, errors);
    await context.close();
  }

  try {
    if (shots) fs.mkdirSync(shots, { recursive: true });
    await Promise.all([looks({ width: 320, colorScheme: "dark", locale: "es-AR" }), looks({ width: 390, colorScheme: "light", locale: "en-US" }), looks({ width: 1280, colorScheme: "light", locale: "es-AR" })]);
    await Promise.all([along({}), along({ out: true }), parts()]);
    await carry({ browser, url, dir, check, openPage, frameOf, claudeAi });
  } finally { server.close(); }
};
