// A board of the Job Funnel goes in one file from claude.ai to the site and back, in Chromium (carry-smoke.js gives the pages). Then wrong
// files and damaged saved boards: the page opens after each one, nothing in the file runs, and a file that is not whole changes nothing.
const AT = "job-funnel/", TAG = '"><img src=x onerror="top.ran=1"><script>top.ran=1</script>';
const role = (t) => ({ t, c: "Example & Sons", d: "2026-12-20" }), story = { id: "s1", title: "The day we cut the queue", s: "a", t: "b", a: "c", r: "d" };
const BOARD = {
  "jf-stage": { "real-1": "applied", "real-2": "interview" }, "jf-star": { "real-1": "2026-12-20" }, "jf-notes": { "real-1": 'Ana said "go"\nthen: año, 50 %, <b>' }, "jf-moved": { "real-1": "2026-12-21" },
  "jf-role": { "real-1": role("Coach of AI teams"), "real-2": role("Lead of enablement") }, "jf-profile": { v: 1, kind: "own", city: "Córdoba", name: "Ana", ba: false, accept: "hybrid", areas: ["AI Champion"], updatedAt: 1766000000000 },
  "jf-coach": { stories: [story], updatedAt: 1766000000000 }, "jf-compass": { updatedAt: 1766000000000, prof: { floor: 1000 } },
  "jf-cvrec": { v: 1, basics: { name: "Ana Example", headline: "Coach", summary: "Words of Ana", email: "ana@example.com", es: {} }, roles: [], lists: [], apps: [], profiles: [], updatedAt: 1766000000000 },
};
const marked = (v) => (typeof v === "string" ? TAG + v : Array.isArray(v) ? v.map(marked) : v && typeof v === "object" ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, marked(x)])) : v);
const texts = (store, f = (x) => x) => Object.fromEntries(Object.entries(store).map(([k, v]) => [k, JSON.stringify(f(v))]));
const file = (store, more = {}) => JSON.stringify({ app: "job-funnel", v: 1, at: "2027-01-01T00:00:00.000Z", store, docs: {}, ...more });
const swapTypes = (v) => Object.fromEntries(Object.entries(v).map(([k], i) => [k, [7, null, [null, 3, {}], { a: null }, true, "x"][i % 6]]));
const withIds = (v) => (v["real-1"] === undefined ? v : { ...v, [TAG]: v["real-1"] });

const CAN_OPEN = {
  "markup in every text and in an id": file(texts(BOARD, (v) => withIds(marked(v)))),
  "other kinds of values": file(texts(BOARD, swapTypes)),
  "the names of the language in its maps": file(Object.fromEntries(Object.entries(texts(BOARD)).map(([k, v]) => [k, v.replace("{", '{"__proto__":{"ran":1},"constructor":{"prototype":{"ran":1}},')]))),
  "addresses that are no addresses": file(texts({ ...BOARD, "jf-role": { "real-1": { ...role("x"), url: "javascript:top.ran=1" } }, "jf-cvrec": { ...BOARD["jf-cvrec"], basics: { ...BOARD["jf-cvrec"].basics, linkedin: "javascript:top.ran=1" }, roles: [{ id: "a", title: "b", company: "c", link: "javascript:top.ran=1", bullets: [] }] } })),
};
const REFUSED = {
  "a file that stops half way": file(texts(BOARD)).slice(0, 500),
  "a part that is damaged inside": file({ ...texts(BOARD), "jf-stage": '{"real-1":' }),
  "a part that is not a text": file({ ...texts(BOARD), "jf-stage": { "real-1": "offer" } }),
  "another version": file(texts(BOARD), { v: 2 }),
  "nothing that the board knows": file({ "other/name": "x", "rs2.goal": "ai" }),
};
const STORED = {
  "cut texts": Object.fromEntries(Object.entries(texts(BOARD)).map(([k, v]) => [k, v.slice(0, 12)])),
  "nothing, lists and numbers": Object.fromEntries(Object.keys(BOARD).map((k, i) => [k, ["null", "[]", "7", '"x"', "true"][i % 5]])),
  "other kinds of values": texts(BOARD, swapTypes),
  "markup": texts(BOARD, (v) => withIds(marked(v))),
};

module.exports = async function board({ open, there, url, check, frameOf }) {
  const parts = (page) => page.evaluate((at) => Object.fromEntries(Object.entries({ ...localStorage }).filter(([k]) => k.startsWith(at)).map(([k, v]) => [k.slice(at.length), v])), AT);
  const own = ({ "jf-board-at": a, "jf-board-base": b, ...rest }) => JSON.stringify(Object.entries(rest).sort());
  const ran = async (page) => (await Promise.all(page.frames().map((f) => f.evaluate(() => top.ran || window.ran || Object.prototype.ran || 0).catch(() => 0)))).some(Boolean);
  // The file goes in at "Bring your work", and the board takes it when it opens, with a yes to its question.
  const choose = async (page, text, yes = true) => {
    await page.evaluate(() => { location.hash = "#progress"; document.querySelector("#bring-say").textContent = ""; document.querySelector("#bring-open").replaceChildren(); });
    await page.setInputFiles("#bring-file", { name: "board.json", mimeType: "application/json", buffer: Buffer.from(text) });
    await page.waitForFunction(() => document.querySelector("#bring-open a") || /not a whole copy/.test(document.querySelector("#bring-say").textContent));
    if (!await page.locator("#bring-open a").count()) return "refused";
    await page.evaluate(() => { location.hash = "#job-funnel"; });
    const frame = await frameOf(page, "job-funnel"), said = async () => (await frameOf(page, "job-funnel")).evaluate(() => [document.querySelector("#mvS").textContent, !document.querySelector("#mvYes").hidden]).catch(() => ["", false]);
    for (let i = 0; i < 60; i++) {
      const [words, asks] = await said();
      if (asks && yes) { await frame.evaluate(() => document.querySelector("#mvYes").click()).catch(() => {}); yes = false; }
      else if (/Your data is here|not a Job Funnel data file|not loaded/.test(words)) return words;
      await page.waitForTimeout(150);
    }
    return "no end";
  };
  // The board and its four other views, one after the other. Each one shows words.
  const walk = async (page) => {
    await page.evaluate(() => { location.hash = "#job-funnel"; });
    const frame = await frameOf(page, "job-funnel"), empty = [];
    await frame.evaluate(() => document.querySelector("#profd").open && document.querySelector("#profd").close());
    for (const view of ["compass", "cv", "coach", "grow"]) {
      await frame.evaluate((v) => document.querySelector(`.vsw [data-v="${v}"]`).click(), view);
      const inside = await (await frame.waitForSelector(`iframe[src^="${view}.html"]`, { state: "attached" })).contentFrame();
      if (!await inside.waitForFunction(() => document.body && document.querySelector("main")?.innerText.trim().length > 60, null, { timeout: 8000 }).then(() => true, () => false)) empty.push(view);
    }
    await frame.evaluate(() => document.querySelector('.vsw [data-v="board"]').click());
    if (!await frame.waitForSelector(".card", { state: "attached", timeout: 5000 }).then(() => true, () => false)) empty.push("board");
    return empty;
  };
  const trip = async (toClaude) => {
    const at = `a board goes ${toClaude ? "to" : "from"} claude.ai: `, errors = [], from = await open((toClaude ? there : url) + "#job-funnel", { who: toClaude ? null : {}, seed: texts(BOARD), at: AT, locale: "en-US" }, errors);
    const frame = await frameOf(from, "job-funnel");
    await frame.evaluate(() => document.querySelector("#mvB").click());
    let text;
    if (toClaude) { const [d] = await Promise.all([from.waitForEvent("download"), frame.click("#mvSave")]); text = require("fs").readFileSync(await d.path(), "utf8"); }
    else { await frame.click("#mvSave"); text = (await (await from.waitForFunction(() => window.saved)).jsonValue()).text; }
    const into = await open((toClaude ? url : there) + "#job-funnel", { who: toClaude ? {} : null, at: AT, locale: "en-US" }, errors), end = await choose(into, text), got = await parts(into), was = texts(BOARD);
    const words = (s) => ["jf-stage", "jf-star", "jf-notes", "jf-role", "jf-moved"].map((k) => JSON.stringify(Object.entries(JSON.parse(s[k] || "{}")).sort())).join("|");
    check(at + "stages, stars, notes and titles come along, letter by letter", /Your data is here/.test(end) && words(got) === words(was), [end, got]);
    check(at + "the CV, the stories and the answers come along", JSON.parse(got["jf-cvrec"]).basics.summary === "Words of Ana" && JSON.parse(got["jf-coach"]).stories[0].title === story.title && JSON.parse(got["jf-profile"]).name === "Ana", got);
    check(at + "a role that the list there does not have still shows with its title", await (await frameOf(into, "job-funnel")).waitForFunction(() => /Coach of AI teams/.test(document.querySelector("#board").textContent)).then(() => true, () => false), null);
    check(at + "no page errors", !errors.length, errors);
    await from.context().close(); await into.context().close();
  };
  const files = async () => {
    for (const [name, text] of Object.entries(CAN_OPEN)) {
      const at = `a board file with ${name}: `, errors = [], page = await open(there + "#job-funnel", { seed: texts(BOARD), at: AT, locale: "en-US" }, errors), end = await choose(page, text), empty = await walk(page);
      check(at + "nothing in it runs, and each view opens", !empty.length && !errors.length && !await ran(page), [end, empty, errors]);
      await choose(page, file(texts(BOARD)));
      check(at + "a good file still comes in after it", /Ana said/.test((await parts(page))["jf-notes"]) && !(await walk(page)).length && !errors.length, errors);
      await page.context().close();
    }
  };
  const refused = async () => {
    const errors = [], page = await open(there + "#job-funnel", { seed: texts(BOARD), at: AT, locale: "en-US" }, errors);
    await walk(page); const was = own(await parts(page));
    for (const [name, text] of Object.entries(REFUSED)) {
      const end = await choose(page, text, false);
      check(`${name}: the board says so, and keeps what is here`, /refused|not a Job Funnel data file/.test(end) && own(await parts(page)) === was, [end, await parts(page)]);
    }
    check("after the wrong files each view opens", !(await walk(page)).length && !await ran(page) && !errors.length, errors);
    await page.context().close();
  };
  const stored = async () => {
    for (const [name, seed] of Object.entries(STORED)) {
      const at = `a saved board with ${name}: `, errors = [], page = await open(there + "#job-funnel", { seed, at: AT, locale: "es-AR" }, errors), empty = await walk(page);
      check(at + "each view opens, and nothing runs", !empty.length && !errors.length && !await ran(page), [empty, errors]);
      await page.context().close();
    }
  };
  await Promise.all([trip(false), trip(true)]);
  await Promise.all([files(), refused(), stored()]);
};
