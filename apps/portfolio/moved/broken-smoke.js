// Broken files and broken saved plans of the AI Coach Kit, in Chromium: moved/smoke.js runs this. A person can choose the wrong
// file, a file can stop half way, a browser can have no room, and an account can stay silent. In each case the page opens afterwards,
// nothing in the file runs, and the earlier work is there or one button away.
const SAVED = require("../saved.js");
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

const BEFORE = "portfolio/before/reinvention-kit", TAG = '"><img src=x onerror="top.ran=1"><script>top.ran=1</script>';
const packed = (store, id = "ai-coach-kit") => JSON.stringify({ app: "portfolio-progress", v: 1, day: "2027-01-01", saved: { [id]: store } });
// Each text of the value becomes markup that would run, and each list and map keeps its form.
const marked = (v) => (typeof v === "string" ? TAG + v : Array.isArray(v) ? v.map(marked) : v && typeof v === "object" ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, marked(x)])) : v);
const row = { title: "a", url: "javascript:top.ran=1", link: "javascript:top.ran=1", name: "a", who: "a", what: "a", date: "2026-10-05", d: "2026-10-05", text: "a", t: "a", label: "a", role: "a", comp: "C1", part: "1", status: "a", levels: { C1: 1 }, scores: { a: 1 }, q: "a", a: "a", id: "a", src: "a", tag: "C1" };
const list = [row, row], FULL = {
  "rs2.goal": "aen",
  "rs2.aen-main": { v: 2, startPicked: true, startDate: "2026-10-05", track: "one", commitment: "a", starts: { aen: "2026-10-05" }, play: { off: "a" }, tracks: { aen: { checks2: { 1: { t0: true, [TAG]: true } }, notes: { 1: "a", [TAG]: "a" }, hours: { 1: 2 } }, [TAG]: {} }, kata: { log: list }, exps: list },
  "rs2.aen-growth": { levels: { C1: { l: 2, ev: "a", rv: "a" } }, snaps: list, ledger: list, teams: list, wo: list, certs: list, convos: list, outcomes: list, li: list, reviewers: list, users: list, piece: { what: "a", judge: "a", pass: "a", plain: "a" } },
  "rs2.change": { adkar: { A: { s: 2, e: "a" } }, scans: list, endings: list, keeping: "a", stake: list, ifthen: list, expect: list, role2: "a", kata: { challenge: "a", log: list }, jobst: { aen: "a" }, side: { [TAG]: true } },
  "rs2.aen-recall": { prog: { [TAG]: { s: 1, d: "2026-10-05", n: 1 } }, custom: list, day: { date: "2026-10-05", rev: 1, nw: 1 } },
  "rs2.aen-coach": { notes: list },
  "rs2.first90": { start: "2026-12-01", done: { "0-1": true, [TAG]: true }, note: "a" },
};
const texts = (store, f = (x) => x) => Object.fromEntries(Object.entries(store).map(([k, v]) => [k, typeof v === "string" ? v : JSON.stringify(f(v))]));
const badDates = JSON.parse(JSON.stringify(FULL).replaceAll("2026-10-05", "2026-99-99").replaceAll("2026-12-01", "9999-99-99")), words = JSON.parse(JSON.stringify(FULL).replaceAll("2026-10-05", "some day"));
const wrongTypes = Object.fromEntries(Object.entries(FULL).map(([k, v]) => [k, typeof v === "string" ? v : Object.fromEntries(Object.entries(v).map(([n, x], i) => [n, [7, null, "x", [null, 3, [], "x"], { a: null }, true][(i + (Array.isArray(x) ? 1 : 0)) % 6]]))]));

const CAN_OPEN = {   // files that are whole, with strange things in them
  "markup in every text, id, track name and address": packed({ ...texts(FULL, marked), "rs2.goal": TAG, ["rs2." + "a".repeat(300)]: TAG }),
  "dates that are no dates": packed(texts(badDates)),
  "words where a date should be": packed(texts(words)),
  "numbers, lists and nothing where a text should be": packed(texts(wrongTypes)),
  "the names of the language in its maps": packed(texts(FULL, (v) => JSON.parse(JSON.stringify(v).replace("{", '{"__proto__":{"ran":1},"constructor":{"prototype":{"ran":1}},')))),
};
const good = texts(FULL);
const REFUSED = {
  "a file that stops half way": packed(good).slice(0, 700),
  "a part that is damaged inside": packed({ ...good, "rs2.aen-main": good["rs2.aen-main"].slice(0, 90) }),
  "a part that is a list": packed({ ...good, "rs2.aen-main": "[1,2]" }),
  "a name of another project": packed({ ...good, "jf-cv": "x" }),
  "a name with a path in it": packed({ ...good, "rs2.../../coreuta/coreuta.state": "x" }),
  "a project that is not here": packed(good, "no-such-project"),
  "a project named as the language names things": packed(good).replace('"ai-coach-kit"', '"__proto__"'),
  "a part that is not a text": packed({ ...good, "rs2.goal": { a: 1 } }),
  "a file with more than it can have": packed({ ...good, "rs2.change": JSON.stringify({ keeping: "x".repeat(5.1e6) }) }),
  "a picture": "\u0089PNG\r\n\u0000\u0001",
  "a list": "[]",
  "a backup of the kit, which no page loads": JSON.stringify({ kit: "ai-coach-kit-backup", goal: "aen", stores: { main: {} } }),
};
const STORED = {   // what a browser can have under the kit's names
  "cut texts": { "rs2.goal": "aen", "rs2.aen-main": '{"v":2,', "rs2.change": "{", "rs2.first90": '{"start":' },
  "nothing, lists and numbers": { "rs2.goal": "[]", "rs2.main": "null", "rs2.growth": "[]", "rs2.change": "7", "rs2.recall": '"x"', "rs2.coach": "true", "rs2.first90": "null" },
  "wrong types": texts(wrongTypes),
  "dates that are no dates": texts(badDates),
  "words where a date should be": texts(words),
  "markup": texts(FULL, marked),
};

module.exports = async function broken({ browser, url, check, openPage, frameOf, claudeAi }) {
  const plans = PLANS, account = ACCOUNT;
  const parts = (page) => page.evaluate((at) => Object.fromEntries(Object.entries({ ...localStorage }).filter(([k]) => k.startsWith(at) && !k.endsWith(".dirty")).map(([k, v]) => [k.slice(at.length), v])), AT);
  const open = async (address, { who, seed = {}, locale, init, at = AT }, errors) => {
    const context = await browser.newContext({ viewport: { width: 390, height: 800 }, locale, acceptDownloads: true, serviceWorkers: "block" });
    if (who) await context.addInitScript(claudeAi, who);
    await context.addInitScript(([all, at]) => { if (window === window.top && !localStorage.getItem("test.seeded")) { for (const [k, v] of Object.entries(all)) localStorage.setItem(at + k, v); localStorage.setItem("test.seeded", "1"); } }, [seed, at]);
    if (init) await context.addInitScript(...init);
    return openPage(context, address, errors);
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

  const main = Object.keys(plans), file = (text) => ({ filename: "plan.json", text });
  const ran = async (page) => (await Promise.all([page.evaluate(() => top.ran || Object.prototype.ran || 0), ...page.frames().map((f) => f.evaluate(() => window.ran || Object.prototype.ran || 0).catch(() => 0))])).some(Boolean);
  const said = (page) => page.textContent("#bring-say");
  const same = (a, b) => main.every((k) => a[k] === b[k]);
  // Every view of the kit, one after the other. Each one shows a title.
  const walk = async (page) => {
    await page.evaluate(() => { location.hash = "#ai-coach-kit"; });
    const kit = await frameOf(page, "ai-coach-kit");
    await kit.waitForFunction(() => document.querySelector("main section:not([hidden]) h2"), null, { timeout: 10000 });
    return kit.evaluate(async () => {
      const empty = [], tabs = [...document.querySelectorAll(".tab[data-tab]")];
      for (const b of tabs) {
        b.click();
        await new Promise((ok) => setTimeout(ok, 60));
        const s = document.getElementById("sec-" + b.dataset.tab) || document.getElementById(b.dataset.tab);
        if (!s || !s.getClientRects().length || !s.querySelector("h2")) empty.push(b.dataset.tab);
      }
      return tabs.length > 12 ? empty : ["only " + tabs.length + " views"];
    });
  };
  const files = async () => {
    for (const [name, text] of Object.entries(CAN_OPEN)) {
      const at = `a file with ${name}: `, errors = [], page = await open(url + "#ai-coach-kit", { seed: plans, locale: "en-US" }, errors), was = await parts(page);
      await choose(page, file(text));
      const empty = await walk(page);
      check(at + "nothing in it runs, and each view of the kit opens", !await ran(page) && !empty.length && !errors.length, [empty, errors]);
      await page.evaluate(() => { location.hash = "#progress"; });
      await page.click("#bring-undo button");
      await page.waitForSelector('#bring-open a[href="#ai-coach-kit"]');
      check(at + "one button brings the earlier work back, letter by letter", same(await parts(page), was), await said(page));
      await page.context().close();
    }
  };
  const refused = async () => {
    const errors = [], page = await open(url + "#ai-coach-kit", { seed: plans, locale: "en-US" }, errors), was = JSON.stringify(await parts(page));
    await page.evaluate(() => { location.hash = "#progress"; });
    for (const [name, text] of Object.entries(REFUSED)) {
      await page.evaluate(() => { document.querySelector("#bring-say").textContent = ""; });
      await page.setInputFiles("#bring-file", { name: "plan.json", mimeType: "application/json", buffer: Buffer.from(text) });
      await page.waitForFunction(() => document.querySelector("#bring-say").textContent && !/Looking/.test(document.querySelector("#bring-say").textContent));
      check(`${name}: the page says that nothing changed, and nothing did`, /not the whole text/.test(await said(page)) && await page.isHidden("#bring-ask") && JSON.stringify(await parts(page)) === was && await page.evaluate((b) => localStorage.getItem(b), BEFORE) === null, await said(page));
    }
    check("after the wrong files: each view of the kit opens, and no page errors", !(await walk(page)).length && !await ran(page) && !errors.length, errors);
    await page.context().close();
  };
  const stored = async () => {
    for (const [name, seed] of Object.entries(STORED)) {
      const at = `a saved plan with ${name}: `, errors = [], page = await open(url + "#ai-coach-kit", { seed, locale: "es-AR" }, errors), empty = await walk(page);
      check(at + "each view of the kit opens, and nothing runs", !empty.length && !errors.length && !await ran(page), [empty, errors]);
      await choose(page, file(packed(plans)));
      await walk(page);
      check(at + "a good file still comes in", notes(await parts(page)).join("|") === notes(plans).join("|") && !errors.length, [await parts(page), errors]);
      await page.context().close();
    }
  };
  const other = { ...plans, "rs2.main": plans["rs2.main"].replace("then left", "then stayed") };
  const buttons = (page) => page.$$eval("#bring-undo button", (all) => all.length);
  const twice = async () => {
    const at = "the same file twice: ", errors = [], page = await open(url + "#ai-coach-kit", { seed: plans, locale: "en-US" }, errors), was = await parts(page);
    await choose(page, file(packed(other)));
    const first = await page.evaluate((b) => localStorage.getItem(b), BEFORE);
    await choose(page, file(packed(other)));
    check(at + "the copy of before stays", first && first === await page.evaluate((b) => localStorage.getItem(b), BEFORE) && await buttons(page) === 1, await said(page));
    for (const n of [1, 2, 3, 4]) await choose(page, file(packed({ ...other, "rs2.goal": ["ai", "atl", "fdpm", "safety"][n - 1] })));
    check("five files: the last three copies of before stay, each with its day", await buttons(page) === 3 && await page.$$eval("#bring-undo button", (all) => all.every((b) => /\(.*\d/.test(b.textContent))), await page.textContent("#bring-undo"));
    // A person writes in another tab while the question waits.
    await page.evaluate((a) => localStorage.setItem(a + "rs2.first90", '{"start":"","done":{},"note":"Written while the question waits"}'), AT);
    await page.setInputFiles("#bring-file", { name: "p.json", mimeType: "application/json", buffer: Buffer.from(packed(was)) });
    await page.waitForSelector("#bring-ask:not([hidden])");
    await page.evaluate((a) => localStorage.setItem(a + "rs2.first90", '{"start":"","done":{},"note":"Written after the question"}'), AT);
    await page.click("#bring-yes");
    await page.waitForSelector('#bring-open a[href="#ai-coach-kit"]');
    check("words from the time of the question are in the copy of before", /Written after the question/.test(await page.evaluate((b) => localStorage.getItem(b), BEFORE)) && !errors.length, errors);
    await page.context().close();
  };
  // A browser with no room for one name. "sign" is in the text that it refuses.
  const noRoom = ([name, sign]) => { const real = Storage.prototype.setItem; Storage.prototype.setItem = function (k, v) { if (k.endsWith(name) && String(v).includes(sign)) throw new DOMException("no room", "QuotaExceededError"); real.call(this, k, v); }; };
  // The note of the first 90 days, as a person writes it.
  const write = async (page, words) => {
    const kit = await frameOf(page, "ai-coach-kit");
    await kit.locator("#tab-first90").evaluate((b) => b.click());
    await kit.locator("#f90-note").fill(words);
  };
  const room = async () => {
    const errors = [];
    const next = await open(url + "#ai-coach-kit", { seed: plans, locale: "en-US", init: [noRoom, ["rs2.first90", "Ask for a tour"]] }, errors), was = JSON.stringify(await parts(next));
    await choose(next, file(packed({ ...plans, "rs2.first90": plans["rs2.first90"].replace("the map", "a tour") })), /no room/);
    check("no room for what comes: everything is as it was, and the page says it", JSON.stringify(await parts(next)) === was && await buttons(next) === 0 && !errors.length, [await said(next), errors]);
    await next.context().close();
  };
  // The account is there and then goes away, or it stays silent.
  const gone = (how) => {
    if (window !== window.top) return;
    const use = window.claude.use;
    window.claude.use = async (what) => {
      const x = await use(what);
      if (what !== "db" || !x) return x;
      // Another object, because the parts of the made-up claude.ai do not change.
      return {
        doc: (p) => { const d = x.doc(p), on = d.onSnapshot.bind(d); d.onSnapshot = (ok, no) => { if (how !== "lost") return on(ok, no); setTimeout(() => { window.lost = (window.lost || 0) + 1; if (no) no(Object.assign(new Error("gone"), { code: "unavailable" })); }, 400); return on(ok, no); }; return d; },
        collection: (p) => { const c = x.collection(p); if (how === "silent" && p.endsWith("/own")) c.get = async () => { throw Object.assign(new Error("no answer"), { code: "unavailable" }); }; return c; },
      };
    };
  };
  const away = async () => {
    const errors = [], docs = { [account + "first90"]: { start: "", done: {}, note: "An older note", at: 1 } };
    const lost = await open(url + "#ai-coach-kit", { who: { docs }, seed: plans, locale: "en-US", init: [gone, "lost"] }, errors);
    await frameOf(lost, "ai-coach-kit"); await lost.waitForFunction(() => window.lost > 4); await lost.waitForTimeout(300);
    await write(lost, "Written after the account went away");
    await lost.waitForFunction((a) => /Written after the account went away/.test(localStorage.getItem(a + "rs2.first90") || ""), AT);
    check("the account went away: the browser has the newest words, and the next visit sends them", (await lost.evaluate((a) => localStorage.getItem(a + "rs2.first90.dirty"), AT)) === "1", null);
    await lost.context().close();
    const silent = await open(url + "#ai-coach-kit", { who: { docs }, seed: plans, locale: "en-US", init: [gone, "silent"] }, errors); await frameOf(silent, "ai-coach-kit"); const was = JSON.stringify(await parts(silent));
    await choose(silent, file(packed(other)), /did not answer/);
    check("a silent account: a file changes nothing", JSON.stringify(await parts(silent)) === was && await buttons(silent) === 0 && !errors.length, [await said(silent), errors]);
    await silent.context().close();
  };
  for (const [name, text] of Object.entries(REFUSED)) check(`${name}: saved.js refuses it`, SAVED.unpack(text) === null, null);
  await Promise.all([files(), refused()]);
  await Promise.all([stored(), twice()]);
  await Promise.all([room(), away()]);
  await board({ open, url, check, frameOf });
};
